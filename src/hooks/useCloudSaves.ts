import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { REOPEN_CLOUD_SAVES_KEY, useFirebaseAuth } from '../contexts/FirebaseContext';
import { getQuotaExceededHelpUrl, isQuotaExceededError } from '../firebase';
import {
  AUTOSAVE_PROJECT_ID,
  computeProjectDigest,
  createProjectSlotId,
  toConstructionGameState,
  type CloudProjectSummary,
} from '../game/cloudPersistence';
import {
  deleteCloudProject,
  listCloudProjects,
  loadCloudProject,
  renameCloudProject,
  saveAutosaveDraft,
  saveCloudProject,
} from '../game/firebaseStorage';
import { useGameStore, type BannerTone } from '../state/gameStore';
import { readLegacySavedNeighborhood, type LoadGameStateFn } from './usePersistence';

export function useCloudSaves(params: {
  elapsedRef: MutableRefObject<number>;
  lastCloudDigestRef: MutableRefObject<string>;
  applyLoadedGameState: LoadGameStateFn;
  showBanner: (text: string, tone: BannerTone, durationMs?: number) => void;
}) {
  const { elapsedRef, lastCloudDigestRef, applyLoadedGameState, showBanner } = params;

  const {
    authReady,
    user,
    authBusy,
    authError,
    isEmbeddedIframe,
    signInWithGoogle,
    signInWithGoogleRedirect,
    cancelSignIn,
    signOutUser,
    clearAuthError,
  } = useFirebaseAuth();

  const screenState = useGameStore((s) => s.screenState);
  const gameState = useGameStore((s) => s.gameState);
  const setHasSavedBuild = useGameStore((s) => s.setHasSavedBuild);

  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const [cloudProjects, setCloudProjects] = useState<CloudProjectSummary[]>([]);
  const [loadingCloudProjects, setLoadingCloudProjects] = useState(false);
  const [savingCloudProject, setSavingCloudProject] = useState(false);
  const [cloudActionError, setCloudActionError] = useState<string | null>(null);
  const autosaveTimerRef = useRef<number | null>(null);

  const formatCloudError = useCallback((err: unknown): string => {
    if (isQuotaExceededError(err)) {
      return `Daily Firestore free-tier quota exceeded (resets midnight Pacific). Manage quota: ${getQuotaExceededHelpUrl()}`;
    }
    const rawMsg = err instanceof Error ? err.message : String(err);
    let parsedError = rawMsg;
    try {
      const parsed = JSON.parse(rawMsg) as { error?: string; operationType?: string };
      if (parsed?.error) {
        parsedError = parsed.error;
      }
    } catch {
      // rawMsg is not JSON
    }
    if (/Missing or insufficient permissions|permission-denied/i.test(parsedError)) {
      return 'Cloud permission denied for this build. Try signing out and back in; your local browser draft is safe.';
    }
    if (/client is offline|unavailable|network/i.test(parsedError)) {
      return 'Cloud storage is currently unreachable (offline or network error). Your local browser draft is safe.';
    }
    return `Could not complete cloud sync (${parsedError}). Your local browser draft is safe.`;
  }, []);

  const refreshCloudProjects = useCallback(async () => {
    if (!authReady || !user) {
      setCloudProjects([]);
      return;
    }
    setLoadingCloudProjects(true);
    setCloudActionError(null);
    try {
      const list = await listCloudProjects(user.uid);
      setCloudProjects(list);
      if (list.some((item) => item.partsCount > 0)) {
        setHasSavedBuild(true);
      }
    } catch (err) {
      setCloudActionError(formatCloudError(err));
    } finally {
      setLoadingCloudProjects(false);
    }
  }, [authReady, user, formatCloudError, setHasSavedBuild]);

  useEffect(() => {
    if (!authReady) return;
    try {
      if (
        typeof window !== 'undefined' &&
        window.sessionStorage.getItem(REOPEN_CLOUD_SAVES_KEY) === '1'
      ) {
        window.sessionStorage.removeItem(REOPEN_CLOUD_SAVES_KEY);
        setCloudModalOpen(true);
      }
    } catch {
      // Ignore storage restrictions
    }
    if (!user) {
      setCloudProjects([]);
      lastCloudDigestRef.current = '';
      if (readLegacySavedNeighborhood()) {
        setHasSavedBuild(true);
      }
      return;
    }
    void refreshCloudProjects();
  }, [authReady, user, refreshCloudProjects, lastCloudDigestRef, setHasSavedBuild]);

  useEffect(() => {
    if (!authReady || !user || screenState !== 'playing') return;
    if (gameState.sandboxPlacements.length === 0) return;

    const digest = computeProjectDigest(gameState);
    if (digest === lastCloudDigestRef.current) return;

    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
    }

    autosaveTimerRef.current = window.setTimeout(() => {
      void saveAutosaveDraft(user, gameState, elapsedRef.current)
        .then((summary) => {
          lastCloudDigestRef.current = digest;
          setCloudActionError(null);
          setCloudProjects((prev) => {
            const rest = prev.filter((p) => p.id !== summary.id);
            return [summary, ...rest].sort((a, b) => b.updatedAtMs - a.updatedAtMs);
          });
        })
        .catch((err) => {
          setCloudActionError(formatCloudError(err));
        });
    }, 2500);

    return () => {
      if (autosaveTimerRef.current) {
        window.clearTimeout(autosaveTimerRef.current);
      }
    };
  }, [authReady, user, screenState, gameState, elapsedRef, lastCloudDigestRef, formatCloudError]);

  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current) {
        window.clearTimeout(autosaveTimerRef.current);
      }
    };
  }, []);

  const tryLoadLatestCloudBuild = useCallback(async (): Promise<boolean> => {
    if (!user) return false;
    const latestCloud = cloudProjects.find((p) => p.partsCount > 0);
    if (!latestCloud) return false;
    try {
      const record = await loadCloudProject(user.uid, latestCloud.id);
      if (!record) return false;
      applyLoadedGameState(
        toConstructionGameState(record),
        `Loaded cloud build "${record.name}".`,
      );
      setCloudModalOpen(false);
      return true;
    } catch (err) {
      setCloudActionError(formatCloudError(err));
      return false;
    }
  }, [user, cloudProjects, applyLoadedGameState, formatCloudError]);

  const handleSaveNewCloudProject = useCallback(
    async (name: string) => {
      if (!user) return;
      setSavingCloudProject(true);
      setCloudActionError(null);
      try {
        const slotId = createProjectSlotId();
        const current = useGameStore.getState().gameState;
        const summary = await saveCloudProject(user, {
          projectId: slotId,
          name,
          state: current,
          elapsedSeconds: elapsedRef.current,
          isAutosave: false,
        });
        setCloudProjects((prev) =>
          [summary, ...prev.filter((p) => p.id !== summary.id)].sort(
            (a, b) => b.updatedAtMs - a.updatedAtMs,
          ),
        );
        setHasSavedBuild(true);
        showBanner(`Saved "${summary.name}" to the cloud.`, 'success', 2600);
      } catch (err) {
        setCloudActionError(formatCloudError(err));
      } finally {
        setSavingCloudProject(false);
      }
    },
    [user, elapsedRef, formatCloudError, setHasSavedBuild, showBanner],
  );

  const handleOverwriteCloudProject = useCallback(
    async (project: CloudProjectSummary) => {
      if (!user) return;
      setSavingCloudProject(true);
      setCloudActionError(null);
      try {
        const current = useGameStore.getState().gameState;
        const summary = await saveCloudProject(user, {
          projectId: project.id,
          name: project.name,
          state: current,
          elapsedSeconds: elapsedRef.current,
          isAutosave: project.isAutosave,
        });
        setCloudProjects((prev) =>
          [summary, ...prev.filter((p) => p.id !== summary.id)].sort(
            (a, b) => b.updatedAtMs - a.updatedAtMs,
          ),
        );
        showBanner(`Updated "${summary.name}" in the cloud.`, 'success', 2600);
      } catch (err) {
        setCloudActionError(formatCloudError(err));
      } finally {
        setSavingCloudProject(false);
      }
    },
    [user, elapsedRef, formatCloudError, showBanner],
  );

  const handleLoadCloudProject = useCallback(
    async (projectId: string) => {
      if (!user) return;
      setSavingCloudProject(true);
      setCloudActionError(null);
      try {
        const record = await loadCloudProject(user.uid, projectId);
        if (!record) {
          setCloudActionError('This saved project could not be found.');
          return;
        }
        applyLoadedGameState(
          toConstructionGameState(record),
          `Loaded "${record.name}" from cloud storage.`,
        );
        setCloudModalOpen(false);
      } catch (err) {
        setCloudActionError(formatCloudError(err));
      } finally {
        setSavingCloudProject(false);
      }
    },
    [user, applyLoadedGameState, formatCloudError],
  );

  const handleRenameCloudProject = useCallback(
    async (projectId: string, newName: string) => {
      if (!user) return;
      setSavingCloudProject(true);
      setCloudActionError(null);
      try {
        const safeName = await renameCloudProject(user.uid, projectId, newName);
        setCloudProjects((prev) =>
          prev.map((p) => (p.id === projectId ? { ...p, name: safeName } : p)),
        );
      } catch (err) {
        setCloudActionError(formatCloudError(err));
      } finally {
        setSavingCloudProject(false);
      }
    },
    [user, formatCloudError],
  );

  const handleDeleteCloudProject = useCallback(
    async (projectId: string) => {
      if (!user) return;
      setSavingCloudProject(true);
      setCloudActionError(null);
      try {
        await deleteCloudProject(user.uid, projectId);
        if (projectId === AUTOSAVE_PROJECT_ID) {
          lastCloudDigestRef.current = '';
        }
        setCloudProjects((prev) => prev.filter((p) => p.id !== projectId));
      } catch (err) {
        setCloudActionError(formatCloudError(err));
      } finally {
        setSavingCloudProject(false);
      }
    },
    [user, lastCloudDigestRef, formatCloudError],
  );

  const openCloudSavesModal = useCallback(() => {
    clearAuthError();
    setCloudActionError(null);
    setCloudModalOpen(true);
    if (user) {
      void refreshCloudProjects();
    }
  }, [clearAuthError, user, refreshCloudProjects]);

  return {
    authReady,
    user,
    authBusy,
    authError,
    isEmbeddedIframe,
    signInWithGoogle,
    signInWithGoogleRedirect,
    cancelSignIn,
    signOutUser,
    cloudModalOpen,
    setCloudModalOpen,
    cloudProjects,
    loadingCloudProjects,
    savingCloudProject,
    cloudActionError,
    refreshCloudProjects,
    tryLoadLatestCloudBuild,
    handleSaveNewCloudProject,
    handleOverwriteCloudProject,
    handleLoadCloudProject,
    handleRenameCloudProject,
    handleDeleteCloudProject,
    openCloudSavesModal,
  };
}
