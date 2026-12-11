import { PART_DEFINITIONS, createInitialGameState } from './catalog';
import {
  MAX_STORY,
  MIN_STORY,
  SANDBOX_BUDGET,
  type ConstructionGameState,
  type ExteriorStyleId,
  type SandboxPlacement,
} from './catalogTypes';
import { DEFAULT_SIM_SEED, normalizeSeed } from './rng';

export const SAVE_SCHEMA_VERSION = 2;
export const STORAGE_KEY = 'timber_mortar_neighborhood_v1';
export const PROGRESS_STORAGE_KEY = 'timber_mortar_progress_v1';

export interface SavedNeighborhoodPayloadV2 {
  schemaVersion: 2;
  version: 2;
  budget: number;
  startingBudget?: number;
  simSeed: number;
  sandboxPlacements: SandboxPlacement[];
  selectedStyle: ExteriorStyleId;
  activeStory: number;
  elapsedSeconds: number;
}

const VALID_STYLES = new Set<ExteriorStyleId>(['linen', 'sage', 'slate', 'terracotta']);

export function migrateSave(raw: unknown): SavedNeighborhoodPayloadV2 | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as {
    schemaVersion?: unknown;
    version?: unknown;
    budget?: unknown;
    startingBudget?: unknown;
    simSeed?: unknown;
    sandboxPlacements?: unknown;
    selectedStyle?: unknown;
    activeStory?: unknown;
    elapsedSeconds?: unknown;
  };

  if (!Array.isArray(candidate.sandboxPlacements) || candidate.sandboxPlacements.length === 0) {
    return null;
  }

  const rawSchema =
    typeof candidate.schemaVersion === 'number'
      ? candidate.schemaVersion
      : typeof candidate.version === 'number'
        ? candidate.version
        : 1;

  if (!Number.isFinite(rawSchema) || rawSchema < 1 || rawSchema > SAVE_SCHEMA_VERSION) {
    return null;
  }

  const validPlacements = candidate.sandboxPlacements.filter(
    (p): p is SandboxPlacement =>
      Boolean(p) &&
      typeof p === 'object' &&
      typeof (p as SandboxPlacement).id === 'string' &&
      typeof (p as SandboxPlacement).partType === 'string' &&
      (p as SandboxPlacement).partType in PART_DEFINITIONS &&
      typeof (p as SandboxPlacement).gx === 'number' &&
      typeof (p as SandboxPlacement).gz === 'number' &&
      typeof (p as SandboxPlacement).story === 'number',
  );
  if (validPlacements.length === 0) return null;

  const selectedStyle: ExteriorStyleId =
    typeof candidate.selectedStyle === 'string' &&
    VALID_STYLES.has(candidate.selectedStyle as ExteriorStyleId)
      ? (candidate.selectedStyle as ExteriorStyleId)
      : 'linen';
  const activeStory =
    typeof candidate.activeStory === 'number' && Number.isFinite(candidate.activeStory)
      ? Math.max(MIN_STORY, Math.min(MAX_STORY, Math.round(candidate.activeStory)))
      : 1;
  const budget =
    typeof candidate.budget === 'number' && Number.isFinite(candidate.budget)
      ? Math.max(0, candidate.budget)
      : SANDBOX_BUDGET;
  const startingBudget =
    typeof candidate.startingBudget === 'number' && Number.isFinite(candidate.startingBudget)
      ? Math.max(0, candidate.startingBudget)
      : undefined;
  const elapsedSeconds =
    typeof candidate.elapsedSeconds === 'number' && Number.isFinite(candidate.elapsedSeconds)
      ? Math.max(0, candidate.elapsedSeconds)
      : 0;
  const simSeed =
    typeof candidate.simSeed === 'number' && Number.isFinite(candidate.simSeed)
      ? normalizeSeed(candidate.simSeed)
      : DEFAULT_SIM_SEED;

  return {
    schemaVersion: 2,
    version: 2,
    budget,
    ...(startingBudget !== undefined ? { startingBudget } : {}),
    simSeed,
    sandboxPlacements: validPlacements,
    selectedStyle,
    activeStory,
    elapsedSeconds,
  };
}

export function serializeSavedNeighborhood(state: ConstructionGameState): string {
  const payload: SavedNeighborhoodPayloadV2 = {
    schemaVersion: SAVE_SCHEMA_VERSION,
    version: SAVE_SCHEMA_VERSION,
    budget: state.budget,
    startingBudget: state.startingBudget,
    simSeed: normalizeSeed(state.simSeed),
    sandboxPlacements: state.sandboxPlacements,
    selectedStyle: state.selectedStyle,
    activeStory: state.activeStory,
    elapsedSeconds: Math.round(state.elapsedSeconds),
  };
  return JSON.stringify(payload);
}

export function hydrateSavedNeighborhood(payload: SavedNeighborhoodPayloadV2): ConstructionGameState {
  const base = createInitialGameState();
  return {
    ...base,
    budget: payload.budget,
    startingBudget: payload.startingBudget ?? base.startingBudget,
    simSeed: payload.simSeed,
    sandboxPlacements: payload.sandboxPlacements,
    selectedStyle: payload.selectedStyle,
    activeStory: payload.activeStory,
    elapsedSeconds: payload.elapsedSeconds,
  };
}

export function parseSavedNeighborhood(raw: string | null): ConstructionGameState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    const migrated = migrateSave(parsed);
    return migrated ? hydrateSavedNeighborhood(migrated) : null;
  } catch {
    return null;
  }
}
