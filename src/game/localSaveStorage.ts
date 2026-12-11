import { createStore, del, get, keys, set } from 'idb-keyval';
import type { ConstructionGameState } from './catalogTypes';
import {
  PROGRESS_STORAGE_KEY,
  STORAGE_KEY,
  parseSavedNeighborhood,
  serializeSavedNeighborhood,
} from './saveCodec';
import { computeSandboxMetrics } from './validation';
import type { GameMode } from './villageGameplay';

export const LOCAL_SLOT_IDS = ['slot:auto', 'slot:1', 'slot:2', 'slot:3'] as const;
export type LocalSlotId = (typeof LOCAL_SLOT_IDS)[number];

export interface LocalSaveSlotRecord {
  id: LocalSlotId;
  schemaVersion: 2;
  name: string;
  gameMode: GameMode;
  completedContractIds: string[];
  stateJson: string;
  houseCount: number;
  partsCount: number;
  footprintSqFt: number;
  maxStory: number;
  updatedAtMs: number;
}

const DEFAULT_SLOT_NAMES: Record<LocalSlotId, string> = {
  'slot:auto': 'Active Auto Draft',
  'slot:1': 'Local Slot 1',
  'slot:2': 'Local Slot 2',
  'slot:3': 'Local Slot 3',
};

let tmBuildsStore: ReturnType<typeof createStore> | null = null;
const memoryFallback = new Map<string, LocalSaveSlotRecord>();

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function getBuildsStore() {
  if (!tmBuildsStore) {
    tmBuildsStore = createStore('timber-mortar-db', 'tm-builds');
  }
  return tmBuildsStore;
}

async function idbGet(slotId: LocalSlotId): Promise<LocalSaveSlotRecord | undefined> {
  if (!hasIndexedDb()) return memoryFallback.get(slotId);
  try {
    return await get<LocalSaveSlotRecord>(slotId, getBuildsStore());
  } catch {
    return memoryFallback.get(slotId);
  }
}

async function idbSet(slotId: LocalSlotId, record: LocalSaveSlotRecord): Promise<void> {
  memoryFallback.set(slotId, record);
  if (!hasIndexedDb()) return;
  try {
    await set(slotId, record, getBuildsStore());
  } catch {
    // Keep memory fallback if IndexedDB is blocked
  }
}

async function idbDelete(slotId: LocalSlotId): Promise<void> {
  memoryFallback.delete(slotId);
  if (!hasIndexedDb()) return;
  try {
    await del(slotId, getBuildsStore());
  } catch {
    // Ignore storage errors
  }
}

export async function listLocalSaveSlots(): Promise<LocalSaveSlotRecord[]> {
  await migrateLegacyLocalStorage();
  const records: LocalSaveSlotRecord[] = [];
  if (hasIndexedDb()) {
    try {
      const store = getBuildsStore();
      const allKeys = await keys(store);
      for (const slotId of LOCAL_SLOT_IDS) {
        if (allKeys.includes(slotId)) {
          const item = await idbGet(slotId);
          if (item && item.partsCount > 0) {
            records.push(item);
          }
        }
      }
      return records;
    } catch {
      // Fallback below
    }
  }
  for (const slotId of LOCAL_SLOT_IDS) {
    const item = memoryFallback.get(slotId);
    if (item && item.partsCount > 0) records.push(item);
  }
  return records;
}

export async function readLocalSaveSlot(slotId: LocalSlotId): Promise<{
  record: LocalSaveSlotRecord;
  state: ConstructionGameState;
} | null> {
  await migrateLegacyLocalStorage();
  const record = await idbGet(slotId);
  if (!record) return null;
  const state = parseSavedNeighborhood(record.stateJson);
  if (!state) return null;
  return { record, state };
}

export async function writeLocalSaveSlot(
  slotId: LocalSlotId,
  params: {
    name?: string;
    state: ConstructionGameState;
    elapsedSeconds: number;
    gameMode: GameMode;
    completedContractIds: string[];
  },
): Promise<LocalSaveSlotRecord> {
  const metrics = computeSandboxMetrics(params.state.sandboxPlacements);
  const record: LocalSaveSlotRecord = {
    id: slotId,
    schemaVersion: 2,
    name: (params.name?.trim() || DEFAULT_SLOT_NAMES[slotId]).slice(0, 60),
    gameMode: params.gameMode,
    completedContractIds: [...params.completedContractIds],
    stateJson: serializeSavedNeighborhood({
      ...params.state,
      elapsedSeconds: params.elapsedSeconds,
    }),
    houseCount: metrics.houseCount,
    partsCount: metrics.totalParts,
    footprintSqFt: metrics.footprintSqFt,
    maxStory: metrics.stories,
    updatedAtMs: Date.now(),
  };
  await idbSet(slotId, record);
  return record;
}

export async function deleteLocalSaveSlot(slotId: LocalSlotId): Promise<void> {
  await idbDelete(slotId);
}

let legacyMigrationPromise: Promise<void> | null = null;

export function migrateLegacyLocalStorage(): Promise<void> {
  if (legacyMigrationPromise) return legacyMigrationPromise;
  legacyMigrationPromise = (async () => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const existingAuto = await idbGet('slot:auto');
      if (existingAuto && existingAuto.partsCount > 0) return;

      const rawState = window.localStorage.getItem(STORAGE_KEY);
      if (!rawState) return;
      const migratedState = parseSavedNeighborhood(rawState);
      if (!migratedState || migratedState.sandboxPlacements.length === 0) return;

      let mode: GameMode = migratedState.budget > 500000 ? 'sandbox' : 'career';
      let completedIds: string[] = [];
      const rawProgress = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (rawProgress) {
        const parsedProgress = JSON.parse(rawProgress) as {
          gameMode?: unknown;
          completedContractIds?: unknown;
        };
        if (parsedProgress.gameMode === 'sandbox' || parsedProgress.gameMode === 'career') {
          mode = parsedProgress.gameMode;
        }
        if (Array.isArray(parsedProgress.completedContractIds)) {
          completedIds = parsedProgress.completedContractIds.filter(
            (id): id is string => typeof id === 'string',
          );
        }
      }

      await writeLocalSaveSlot('slot:auto', {
        name: DEFAULT_SLOT_NAMES['slot:auto'],
        state: migratedState,
        elapsedSeconds: migratedState.elapsedSeconds,
        gameMode: mode,
        completedContractIds: completedIds,
      });

      // Upgrade legacy localStorage copy to schema v2 seamlessly without wiping timber_mortar_progress_v1
      window.localStorage.setItem(STORAGE_KEY, serializeSavedNeighborhood(migratedState));
    } catch {
      // Ignore storage/IndexedDB migration errors
    }
  })();
  return legacyMigrationPromise;
}

export function getDefaultSlotLabel(slotId: LocalSlotId): string {
  return DEFAULT_SLOT_NAMES[slotId];
}
