import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import {
  PROGRESS_STORAGE_KEY,
  STORAGE_KEY,
  parseSavedNeighborhood,
  serializeSavedNeighborhood,
  type ConstructionGameState,
} from '../game/constructionRules';
import {
  deleteLocalSaveSlot,
  listLocalSaveSlots,
  migrateLegacyLocalStorage,
  readLocalSaveSlot,
  writeLocalSaveSlot,
  type LocalSaveSlotRecord,
  type LocalSlotId,
} from '../game/localSaveStorage';
import type { GameMode } from '../game/villageGameplay';
import { useGameStore, type BannerTone } from '../state/gameStore';

export function readLegacySavedNeighborhood(): ConstructionGameState | null {
  try {
    return typeof window !== 'undefined'
      ? parseSavedNeighborhood(window.localStorage.getItem(STORAGE_KEY))
      : null;
  } catch {
    return null;
  }
}

export function readSavedProgress(): {
  gameMode: GameMode;
  completedContractIds: string[];
} | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      gameMode?: unknown;
      completedContractIds?: unknown;
    };
    const mode: GameMode = parsed.gameMode === 'sandbox' ? 'sandbox' : 'career';
    const ids = Array.isArray(parsed.completedContractIds)
      ? parsed.completedContractIds.filter((id): id is string => typeof id === 'string')
      : [];
    return { gameMode: mode, completedContractIds: ids };
  } catch {
    return null;
  }
}

export interface LoadGameStateFn {
  (
    loaded: ConstructionGameState,
    notice: string,
    options?: { mode?: GameMode; completedIds?: string[] },
  ): void;
}

export function usePersistence(params: {
  elapsedRef: MutableRefObject<number>;
  showBanner: (text: string, tone: BannerTone, durationMs?: number) => void;
}) {
  const { elapsedRef, showBanner } = params;
  const screenState = useGameStore((s) => s.screenState);
  const gameState = useGameStore((s) => s.gameState);
  const gameMode = useGameStore((s) => s.gameMode);
  const completedContractIds = useGameStore((s) => s.completedContractIds);
  const setHasSavedBuild = useGameStore((s) => s.setHasSavedBuild);

  const [localSlots, setLocalSlots] = useState<LocalSaveSlotRecord[]>([]);
  const [loadingLocalSlots, setLoadingLocalSlots] = useState(false);
  const localSlotsRef = useRef<LocalSaveSlotRecord[]>(localSlots);
  localSlotsRef.current = localSlots;
  const idbSyncTimerRef = useRef<number | null>(null);

  const refreshLocalSlots = useCallback(async () => {
    setLoadingLocalSlots(true);
    try {
      const slots = await listLocalSaveSlots();
      setLocalSlots(slots);
      if (slots.length > 0 || readLegacySavedNeighborhood()) {
        setHasSavedBuild(true);
      }
    } finally {
      setLoadingLocalSlots(false);
    }
  }, [setHasSavedBuild]);

  useEffect(() => {
    let active = true;
    void (async () => {
      await migrateLegacyLocalStorage();
      const slots = await listLocalSaveSlots();
      if (!active) return;
      setLocalSlots(slots);
      if (slots.length > 0 || readLegacySavedNeighborhood()) {
        setHasSavedBuild(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [setHasSavedBuild]);

  useEffect(() => {
    if (screenState !== 'playing') return;
    try {
      window.localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({ gameMode, completedContractIds }),
      );
      if (gameState.sandboxPlacements.length > 0) {
        window.localStorage.setItem(
          STORAGE_KEY,
          serializeSavedNeighborhood({ ...gameState, elapsedSeconds: elapsedRef.current }),
        );
        setHasSavedBuild(true);
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
        setHasSavedBuild(localSlotsRef.current.some((slot) => slot.id !== 'slot:auto'));
      }
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }

    if (idbSyncTimerRef.current) {
      window.clearTimeout(idbSyncTimerRef.current);
    }
    idbSyncTimerRef.current = window.setTimeout(() => {
      void (async () => {
        if (gameState.sandboxPlacements.length > 0) {
          await writeLocalSaveSlot('slot:auto', {
            state: gameState,
            elapsedSeconds: elapsedRef.current,
            gameMode,
            completedContractIds,
          });
        } else {
          await deleteLocalSaveSlot('slot:auto');
        }
        const slots = await listLocalSaveSlots();
        setLocalSlots(slots);
      })();
    }, 350);

    return () => {
      if (idbSyncTimerRef.current) {
        window.clearTimeout(idbSyncTimerRef.current);
      }
    };
  }, [
    screenState,
    gameState,
    gameMode,
    completedContractIds,
    elapsedRef,
    setHasSavedBuild,
  ]);

  const handleSaveLocalSlot = useCallback(
    async (slotId: LocalSlotId, name?: string) => {
      const state = useGameStore.getState();
      if (state.gameState.sandboxPlacements.length === 0) return;
      const saved = await writeLocalSaveSlot(slotId, {
        name,
        state: state.gameState,
        elapsedSeconds: elapsedRef.current,
        gameMode: state.gameMode,
        completedContractIds: state.completedContractIds,
      });
      await refreshLocalSlots();
      setHasSavedBuild(true);
      showBanner(`Saved "${saved.name}" to local storage.`, 'success', 2400);
    },
    [elapsedRef, refreshLocalSlots, setHasSavedBuild, showBanner],
  );

  const handleLoadLocalSlot = useCallback(
    async (slotId: LocalSlotId, applyLoadedGameState: LoadGameStateFn) => {
      const loaded = await readLocalSaveSlot(slotId);
      if (!loaded) {
        showBanner('This local save slot is empty or corrupted.', 'warn', 2400);
        return;
      }
      applyLoadedGameState(loaded.state, `Loaded local build "${loaded.record.name}".`, {
        mode: loaded.record.gameMode,
        completedIds: loaded.record.completedContractIds,
      });
    },
    [showBanner],
  );

  const handleDeleteLocalSlot = useCallback(
    async (slotId: LocalSlotId) => {
      await deleteLocalSaveSlot(slotId);
      const slots = await listLocalSaveSlots();
      setLocalSlots(slots);
      setHasSavedBuild(slots.length > 0 || Boolean(readLegacySavedNeighborhood()));
      showBanner('Deleted local save slot.', 'info', 2000);
    },
    [setHasSavedBuild, showBanner],
  );

  const readContinueLocal = useCallback(async (): Promise<{
    state: ConstructionGameState;
    mode?: GameMode;
    completedIds?: string[];
  } | null> => {
    const autoSlot = await readLocalSaveSlot('slot:auto');
    if (autoSlot) {
      return {
        state: autoSlot.state,
        mode: autoSlot.record.gameMode,
        completedIds: autoSlot.record.completedContractIds,
      };
    }
    const legacy = readLegacySavedNeighborhood();
    if (!legacy) return null;
    const progress = readSavedProgress();
    return {
      state: legacy,
      mode: progress?.gameMode,
      completedIds: progress?.completedContractIds,
    };
  }, []);

  return {
    localSlots,
    loadingLocalSlots,
    refreshLocalSlots,
    handleSaveLocalSlot,
    handleLoadLocalSlot,
    handleDeleteLocalSlot,
    readContinueLocal,
  };
}
