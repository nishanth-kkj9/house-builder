import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CloudSavesModal } from './components/CloudSavesModal';
import { GameHud } from './components/GameHud';
import {
  HouseViewport,
  type HoverInfo,
  type WorldPopupAnchor,
} from './components/HouseViewport';
import { REOPEN_CLOUD_SAVES_KEY, useFirebaseAuth } from './contexts/FirebaseContext';
import { getQuotaExceededHelpUrl, isQuotaExceededError } from './firebase';
import { constructionAudio } from './game/audio';
import {
  AUTOSAVE_PROJECT_ID,
  computeProjectDigest,
  createProjectSlotId,
  toConstructionGameState,
  type CloudProjectSummary,
} from './game/cloudPersistence';
import {
  deleteCloudProject,
  listCloudProjects,
  loadCloudProject,
  renameCloudProject,
  saveAutosaveDraft,
  saveCloudProject,
} from './game/firebaseStorage';
import {
  EXTERIOR_STYLE_OPTIONS,
  MAX_STORY,
  MIN_STORY,
  PART_DEFINITIONS,
  PLOT_CONFIGS,
  SANDBOX_BUDGET,
  applyExteriorStyleToPlot,
  applyPresetToPlot,
  canPlaceSandboxPart,
  computeInspectionReport,
  createInitialGameState,
  getPhaseParts,
  moveSandboxPlacement,
  parseSavedNeighborhood,
  redoSandboxPlacement,
  serializeSavedNeighborhood,
  undoLastSandboxPlacement,
  type ActiveTool,
  type ConstructionGameState,
  type ExteriorStyleId,
  type GameScreenState,
  type InspectionReport,
  type LightingPreset,
  type PhaseId,
  type PlotFocusId,
  type PlotId,
  type SandboxPlacement,
  type SandboxPresetId,
  type SandboxTarget,
  type StoryLevel,
} from './game/constructionRules';
import {
  CAREER_STARTING_BUDGET,
  INCOME_INTERVAL_SECONDS,
  MAYOR_DISPATCH_EVENTS,
  computeVillageSimulation,
  evaluatePlacementSynergy,
  evaluateVillageContracts,
  getPlotIdForCoord,
  getPlotRequiredRankTitle,
  isPlotUnlockedForMode,
  pickCitizenThought,
  type ActiveMayorBuff,
  type GameMode,
  type MayorDispatchEvent,
  type SimSpeed,
} from './game/villageGameplay';

const STORAGE_KEY = 'timber_mortar_neighborhood_v1';
const PROGRESS_STORAGE_KEY = 'timber_mortar_progress_v1';

function readSavedNeighborhood(): ConstructionGameState | null {
  try {
    return typeof window !== 'undefined'
      ? parseSavedNeighborhood(window.localStorage.getItem(STORAGE_KEY))
      : null;
  } catch {
    return null;
  }
}

function readSavedProgress(): { gameMode: GameMode; completedContractIds: string[] } | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { gameMode?: unknown; completedContractIds?: unknown };
    const mode: GameMode = parsed.gameMode === 'sandbox' ? 'sandbox' : 'career';
    const ids = Array.isArray(parsed.completedContractIds)
      ? parsed.completedContractIds.filter((id): id is string => typeof id === 'string')
      : [];
    return { gameMode: mode, completedContractIds: ids };
  } catch {
    return null;
  }
}

export default function App() {
  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialAutostart = urlParams?.get('autostart') === '1';
  const initialModeParam = urlParams?.get('mode') === 'sandbox' ? 'sandbox' : 'career';

  const [screenState, setScreenState] = useState<GameScreenState>(
    initialAutostart ? 'playing' : 'title',
  );
  const [gameMode, setGameMode] = useState<GameMode>(initialModeParam);
  const [completedContractIds, setCompletedContractIds] = useState<string[]>([]);
  const [gameState, setGameState] = useState<ConstructionGameState>(() => ({
    ...createInitialGameState(),
    budget: initialModeParam === 'sandbox' ? SANDBOX_BUDGET : CAREER_STARTING_BUDGET,
    startingBudget: initialModeParam === 'sandbox' ? SANDBOX_BUDGET : CAREER_STARTING_BUDGET,
  }));
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>('morning');
  const [autoCycleSky, setAutoCycleSky] = useState(false);
  const [villageDay, setVillageDay] = useState(1);
  const [walkMode, setWalkMode] = useState(false);
  const [cutawayAbove, setCutawayAbove] = useState(false);
  const [muted, setMuted] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [hasSavedBuild, setHasSavedBuild] = useState<boolean>(() => Boolean(readSavedNeighborhood()));
  const [activePlotFocus, setActivePlotFocus] = useState<PlotFocusId>('center');
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [statusBanner, setStatusBanner] = useState<{
    text: string;
    tone: 'info' | 'warn' | 'success';
  } | null>(null);
  const [inspectionReport, setInspectionReport] = useState<InspectionReport | null>(null);
  const [isTouringCompletedHouse, setIsTouringCompletedHouse] = useState(false);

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
  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const [cloudProjects, setCloudProjects] = useState<CloudProjectSummary[]>([]);
  const [loadingCloudProjects, setLoadingCloudProjects] = useState(false);
  const [savingCloudProject, setSavingCloudProject] = useState(false);
  const [cloudActionError, setCloudActionError] = useState<string | null>(null);

  const [movingPlacementId, setMovingPlacementId] = useState<string | null>(null);
  const [historyCount, setHistoryCount] = useState(0);
  const [redoCount, setRedoCount] = useState(0);
  const [simSpeed, setSimSpeed] = useState<SimSpeed>(1);
  const [incomeProgress, setIncomeProgress] = useState(0);
  const [lastIncomePopup, setLastIncomePopup] = useState<{ amount: number; key: number } | null>(null);
  const [activeBuff, setActiveBuff] = useState<ActiveMayorBuff | null>(null);
  const [pendingDispatch, setPendingDispatch] = useState<MayorDispatchEvent | null>(null);
  const [expressTruckReady, setExpressTruckReady] = useState(true);
  const [worldPopups, setWorldPopups] = useState<WorldPopupAnchor[]>([]);
  const [charterVictoryOpen, setCharterVictoryOpen] = useState(false);
  const [charterVictoryDismissed, setCharterVictoryDismissed] = useState(false);
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);

  type ActionHistoryEntry =
    | { kind: 'place'; placement: SandboxPlacement }
    | { kind: 'move'; before: SandboxPlacement; after: SandboxPlacement };

  const bannerTimeoutRef = useRef<number | null>(null);
  const incomePopupTimeoutRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const incomeTimerRef = useRef(0);
  const incomeUiThrottleRef = useRef(0);
  const incomeCycleCountRef = useRef(0);
  const skyCycleTimerRef = useRef(0);
  const dispatchTimerRef = useRef(0);
  const dispatchCursorRef = useRef(0);
  const truckCooldownRef = useRef(0);
  const buffTimerSecRef = useRef(0);
  const autoCycleSkyRef = useRef(autoCycleSky);
  autoCycleSkyRef.current = autoCycleSky;
  const lastCloudDigestRef = useRef<string>('');
  const autosaveTimerRef = useRef<number | null>(null);
  const historyStackRef = useRef<ActionHistoryEntry[]>([]);
  const redoStackRef = useRef<ActionHistoryEntry[]>([]);
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;
  const gameModeRef = useRef(gameMode);
  gameModeRef.current = gameMode;
  const screenStateRef = useRef(screenState);
  screenStateRef.current = screenState;
  const activeBuffRef = useRef(activeBuff);
  activeBuffRef.current = activeBuff;
  const pendingDispatchRef = useRef(pendingDispatch);
  pendingDispatchRef.current = pendingDispatch;
  const expressTruckReadyRef = useRef(expressTruckReady);
  expressTruckReadyRef.current = expressTruckReady;

  const villageStats = useMemo(
    () => computeVillageSimulation(gameState.sandboxPlacements, activeBuff),
    [gameState.sandboxPlacements, activeBuff],
  );
  const contractEval = useMemo(
    () => evaluateVillageContracts(villageStats, completedContractIds),
    [villageStats, completedContractIds],
  );
  const liveIncomeRef = useRef(villageStats.incomePerCycle);
  liveIncomeRef.current = villageStats.incomePerCycle;
  const villageStatsRef = useRef(villageStats);
  villageStatsRef.current = villageStats;
  const caravanStatsRef = useRef({
    bakeryCount: villageStats.bakeryCount,
    stallCount: villageStats.stallCount,
  });
  caravanStatsRef.current = {
    bakeryCount: villageStats.bakeryCount,
    stallCount: villageStats.stallCount,
  };
  const prevRankLevelRef = useRef(villageStats.rank.level);

  const clearRedoStack = useCallback(() => {
    if (redoStackRef.current.length > 0) {
      redoStackRef.current = [];
      setRedoCount(0);
    }
  }, []);

  const clearActionHistory = useCallback(() => {
    if (historyStackRef.current.length > 0) {
      historyStackRef.current = [];
      setHistoryCount(0);
    }
    clearRedoStack();
  }, [clearRedoStack]);

  useEffect(() => {
    document.body.dataset.state = screenState;
  }, [screenState]);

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
        setHasSavedBuild(false);
      }
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }
  }, [screenState, gameState, gameMode, completedContractIds]);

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
  }, [authReady, user, formatCloudError]);

  useEffect(() => {
    if (!authReady) return;
    try {
      if (typeof window !== 'undefined' && window.sessionStorage.getItem(REOPEN_CLOUD_SAVES_KEY) === '1') {
        window.sessionStorage.removeItem(REOPEN_CLOUD_SAVES_KEY);
        setCloudModalOpen(true);
      }
    } catch {
      // Ignore storage restrictions
    }
    if (!user) {
      setCloudProjects([]);
      lastCloudDigestRef.current = '';
      setHasSavedBuild(Boolean(readSavedNeighborhood()));
      return;
    }
    void refreshCloudProjects();
  }, [authReady, user, refreshCloudProjects]);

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
  }, [authReady, user, screenState, gameState, formatCloudError]);

  const showBanner = useCallback(
    (text: string, tone: 'info' | 'warn' | 'success', durationMs = 2600) => {
      setStatusBanner({ text, tone });
      if (bannerTimeoutRef.current) {
        window.clearTimeout(bannerTimeoutRef.current);
      }
      bannerTimeoutRef.current = window.setTimeout(() => {
        setStatusBanner(null);
      }, durationMs);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (bannerTimeoutRef.current) window.clearTimeout(bannerTimeoutRef.current);
      if (incomePopupTimeoutRef.current) window.clearTimeout(incomePopupTimeoutRef.current);
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    };
  }, []);

  const spawnWorldPopup = useCallback(
    (
      worldX: number,
      worldY: number,
      worldZ: number,
      text: string,
      tone: WorldPopupAnchor['tone'] = 'gold',
      durationMs = 2300,
    ) => {
      const id = `wp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setWorldPopups((prev) => [...prev.slice(-7), { id, worldX, worldY, worldZ, text, tone }]);
      window.setTimeout(() => {
        setWorldPopups((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
    },
    [],
  );

  // Automatically award Mayor Contracts, District Unlocks & Grand Charter Victory
  useEffect(() => {
    if (screenState !== 'playing') {
      prevRankLevelRef.current = villageStats.rank.level;
      return;
    }

    let firedContractBanner = false;
    if (contractEval.newlyCompleted.length > 0) {
      firedContractBanner = true;
      const newlyIds = contractEval.newlyCompleted.map((c) => c.id);
      const reward = contractEval.rewardEarned;
      const titleSummary = contractEval.newlyCompleted.map((c) => c.title).join(' & ');

      setCompletedContractIds((prev) => Array.from(new Set([...prev, ...newlyIds])));
      if (gameMode === 'career' && reward > 0) {
        setGameState((prev) => ({
          ...prev,
          budget: prev.budget + reward,
        }));
      }
      constructionAudio.playContractComplete();
      setCelebrationTrigger((c) => c + 1);
      showBanner(
        gameMode === 'career'
          ? `Contract Complete: ${titleSummary} (+$${reward.toLocaleString()})!`
          : `Contract Complete: ${titleSummary}!`,
        'success',
        3600,
      );
    }

    if (
      gameMode === 'career' &&
      contractEval.completedCount >= contractEval.contracts.length &&
      !charterVictoryDismissed &&
      !charterVictoryOpen
    ) {
      setCharterVictoryOpen(true);
    }

    if (gameState.sandboxPlacements.length > 0 && villageStats.rank.level > prevRankLevelRef.current) {
      const newLevel = villageStats.rank.level;
      prevRankLevelRef.current = newLevel;
      const unlockNotice =
        gameMode === 'career' && newLevel === 2
          ? ' — West Lot & Market Row Unlocked!'
          : gameMode === 'career' && newLevel === 3
            ? ' — East Lot & Manor Hill Unlocked!'
            : '';
      if (!firedContractBanner || unlockNotice) {
        if (!firedContractBanner) {
          constructionAudio.playPhaseComplete();
          setCelebrationTrigger((c) => c + 1);
        }
        showBanner(
          `Village Promoted to ${villageStats.rank.title}${unlockNotice}`,
          'success',
          3600,
        );
      }
    } else if (gameState.sandboxPlacements.length === 0) {
      prevRankLevelRef.current = 1;
    }
  }, [
    screenState,
    gameMode,
    gameState.sandboxPlacements.length,
    contractEval.newlyCompleted,
    contractEval.rewardEarned,
    contractEval.completedCount,
    contractEval.contracts.length,
    charterVictoryDismissed,
    charterVictoryOpen,
    villageStats.rank.level,
    villageStats.rank.title,
    showBanner,
  ]);

  const applyLoadedGameState = useCallback(
    (
      loaded: ConstructionGameState,
      notice: string,
      options?: { mode?: GameMode; completedIds?: string[] },
    ) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      clearActionHistory();
      setMovingPlacementId(null);
      elapsedRef.current = loaded.elapsedSeconds;
      incomeTimerRef.current = 0;
      dispatchTimerRef.current = 0;
      truckCooldownRef.current = 0;
      setIncomeProgress(0);
      setLastIncomePopup(null);
      setActiveBuff(null);
      setPendingDispatch(null);
      setExpressTruckReady(true);
      setWorldPopups([]);
      setCharterVictoryOpen(false);
      setCharterVictoryDismissed(true);
      lastCloudDigestRef.current = computeProjectDigest(loaded);
      const inferredMode: GameMode =
        options?.mode ?? (loaded.budget > 500000 ? 'sandbox' : 'career');
      const loadedStats = computeVillageSimulation(loaded.sandboxPlacements);
      const preCompleted =
        options?.completedIds ??
        evaluateVillageContracts(loadedStats, []).contracts
          .filter((c) => c.completed)
          .map((c) => c.id);
      prevRankLevelRef.current = loadedStats.rank.level;
      setGameMode(inferredMode);
      setCompletedContractIds(preCompleted);
      setGameState(loaded);
      setInspectionReport(null);
      setIsTouringCompletedHouse(false);
      setWalkMode(false);
      setCutawayAbove(false);
      setHoverInfo(null);
      setDockCollapsed(false);
      setActivePlotFocus('all');
      setFocusTrigger((c) => c + 1);
      setCloudModalOpen(false);
      setScreenState('playing');
      document.body.dataset.state = 'playing';
      showBanner(notice, 'success', 2600);
    },
    [clearActionHistory, showBanner],
  );

  const startGame = useCallback(
    (mode: GameMode = 'career') => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      clearActionHistory();
      setMovingPlacementId(null);
      elapsedRef.current = 0;
      incomeTimerRef.current = 0;
      incomeCycleCountRef.current = 0;
      skyCycleTimerRef.current = 0;
      dispatchTimerRef.current = 0;
      truckCooldownRef.current = 0;
      setVillageDay(1);
      setSimSpeed(1);
      setIncomeProgress(0);
      setLastIncomePopup(null);
      setActiveBuff(null);
      setPendingDispatch(null);
      setExpressTruckReady(mode === 'career');
      setWorldPopups([]);
      setCharterVictoryOpen(false);
      setCharterVictoryDismissed(false);
      prevRankLevelRef.current = 1;
      lastCloudDigestRef.current = '';
      const startingBudget = mode === 'sandbox' ? SANDBOX_BUDGET : CAREER_STARTING_BUDGET;
      setGameMode(mode);
      setCompletedContractIds([]);
      setGameState({
        ...createInitialGameState(),
        budget: startingBudget,
        startingBudget,
      });
      setInspectionReport(null);
      setIsTouringCompletedHouse(false);
      setWalkMode(false);
      setCutawayAbove(false);
      setHoverInfo(null);
      setDockCollapsed(false);
      setActivePlotFocus('center');
      setScreenState('playing');
      document.body.dataset.state = 'playing';
      showBanner(
        mode === 'career'
          ? 'Village Career Started ($65,000 Grant): Grow Center & Town Sq to unlock more districts!'
          : 'Free Sandbox ($5,000,000): All 6 districts unlocked — build freely or try presets.',
        'info',
        3800,
      );
    },
    [clearActionHistory, showBanner],
  );

  const handleSwitchToSandbox = useCallback(() => {
    setGameMode('sandbox');
    setGameState((prev) => ({
      ...prev,
      budget: Math.max(prev.budget, SANDBOX_BUDGET),
      startingBudget: SANDBOX_BUDGET,
    }));
    setScreenState('playing');
    constructionAudio.playPhaseComplete();
    showBanner('Unlocked Free Sandbox ($5,000,000 Budget).', 'success', 2600);
  }, [showBanner]);

  const continueSavedGame = useCallback(async () => {
    if (user) {
      const latestCloud = cloudProjects.find((p) => p.partsCount > 0);
      if (latestCloud) {
        try {
          const record = await loadCloudProject(user.uid, latestCloud.id);
          if (record) {
            applyLoadedGameState(
              toConstructionGameState(record),
              `Loaded cloud build "${record.name}".`,
            );
            return;
          }
        } catch (err) {
          setCloudActionError(formatCloudError(err));
        }
      }
    }

    const saved = readSavedNeighborhood();
    if (!saved) {
      startGame('career');
      return;
    }
    const savedProgress = readSavedProgress();
    applyLoadedGameState(saved, 'Loaded your saved neighborhood build.', {
      mode: savedProgress?.gameMode,
      completedIds: savedProgress?.completedContractIds,
    });
  }, [user, cloudProjects, applyLoadedGameState, formatCloudError, startGame]);

  const handleSaveNewCloudProject = useCallback(
    async (name: string) => {
      if (!user) return;
      setSavingCloudProject(true);
      setCloudActionError(null);
      try {
        const slotId = createProjectSlotId();
        const summary = await saveCloudProject(user, {
          projectId: slotId,
          name,
          state: gameState,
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
    [user, gameState, formatCloudError, showBanner],
  );

  const handleOverwriteCloudProject = useCallback(
    async (project: CloudProjectSummary) => {
      if (!user) return;
      setSavingCloudProject(true);
      setCloudActionError(null);
      try {
        const summary = await saveCloudProject(user, {
          projectId: project.id,
          name: project.name,
          state: gameState,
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
    [user, gameState, formatCloudError, showBanner],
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
    [user, formatCloudError],
  );

  const handleAttemptPlaceSandbox = useCallback(
    (target: SandboxTarget) => {
      const targetPlot = getPlotIdForCoord(target.gx, target.gz);
      if (
        targetPlot &&
        !isPlotUnlockedForMode(targetPlot, villageStatsRef.current.rank.level, gameModeRef.current)
      ) {
        constructionAudio.playBlocked();
        showBanner(
          `Reach ${getPlotRequiredRankTitle(targetPlot)} rank to unlock ${PLOT_CONFIGS[targetPlot].label}!`,
          'warn',
          2600,
        );
        return;
      }

      let placedOk: SandboxPlacement | null = null;
      setGameState((prev) => {
        if (prev.selectedTool === 'demolish' || prev.selectedTool === 'move') return prev;
        const partType = prev.selectedTool;
        const check = canPlaceSandboxPart(prev, partType, target.gx, target.gz, {
          story: target.story,
          edgeKey: target.edgeKey,
        });
        if (!check.ok) {
          constructionAudio.playBlocked();
          showBanner(check.reason || 'Cannot place here.', 'warn');
          return { ...prev, mistakesPrevented: prev.mistakesPrevented + 1 };
        }

        const def = PART_DEFINITIONS[partType];
        const synergy = evaluatePlacementSynergy(
          prev.sandboxPlacements,
          partType,
          target.gx,
          target.gz,
        );
        const placement: SandboxPlacement = {
          id: `sb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          partType,
          gx: target.gx,
          gz: target.gz,
          edgeKey: target.edgeKey,
          rotY: target.rotY,
          worldX: target.worldX,
          worldY: target.worldY,
          worldZ: target.worldZ,
          story: target.story,
          variant: target.variant,
          style: prev.selectedStyle,
        };
        placedOk = placement;
        constructionAudio.playPlacement(partType, synergy.links);
        if (synergy.summary && synergy.incomeBonus >= 85) {
          showBanner(`${def.name}: ${synergy.summary}`, 'success', 2000);
        }
        return {
          ...prev,
          budget: prev.budget - def.cost,
          sandboxPlacements: [...prev.sandboxPlacements, placement],
        };
      });
      if (placedOk) {
        historyStackRef.current = [...historyStackRef.current, { kind: 'place', placement: placedOk }];
        setHistoryCount(historyStackRef.current.length);
        clearRedoStack();
      }
    },
    [clearRedoStack, showBanner],
  );

  const handleSelectMoveTarget = useCallback(
    (placementId: string) => {
      const found = gameStateRef.current.sandboxPlacements.find((p) => p.id === placementId);
      if (!found) return;
      const twoPi = Math.PI * 2;
      const norm = ((found.rotY % twoPi) + twoPi) % twoPi;
      const rotSteps = Math.round(norm / (Math.PI / 2)) % 4;
      setMovingPlacementId(placementId);
      setGameState((prev) => ({
        ...prev,
        activeStory: found.story,
        rotationSteps: rotSteps,
      }));
      constructionAudio.playPlacement(found.partType);
      showBanner(
        `Moving ${PART_DEFINITIONS[found.partType].name} — Click destination to place · [R] Rotate · [Esc] Cancel`,
        'info',
        3200,
      );
    },
    [showBanner],
  );

  const handleAttemptCompleteMove = useCallback(
    (placementId: string, target: SandboxTarget) => {
      const targetPlot = getPlotIdForCoord(target.gx, target.gz);
      if (
        targetPlot &&
        !isPlotUnlockedForMode(targetPlot, villageStatsRef.current.rank.level, gameModeRef.current)
      ) {
        constructionAudio.playBlocked();
        showBanner(
          `Reach ${getPlotRequiredRankTitle(targetPlot)} rank to unlock ${PLOT_CONFIGS[targetPlot].label}!`,
          'warn',
          2600,
        );
        return;
      }

      const latest = gameStateRef.current;
      const result = moveSandboxPlacement(latest, placementId, target);
      if (!result.ok || !result.moved || !result.previous) {
        constructionAudio.playBlocked();
        setGameState(result.nextState);
        showBanner(result.reason || 'Cannot move object here.', 'warn');
        return;
      }
      setGameState(result.nextState);
      setMovingPlacementId(null);
      historyStackRef.current = [
        ...historyStackRef.current,
        { kind: 'move', before: result.previous, after: result.moved },
      ];
      setHistoryCount(historyStackRef.current.length);
      clearRedoStack();
      constructionAudio.playPlacement(result.moved.partType);
      showBanner(`Moved ${PART_DEFINITIONS[result.moved.partType].name}.`, 'success', 2000);
    },
    [clearRedoStack, showBanner],
  );

  const handleCancelMove = useCallback(() => {
    setMovingPlacementId(null);
    showBanner('Move cancelled — object kept in place.', 'info', 1800);
  }, [showBanner]);

  const handleAttemptDemolishSandbox = useCallback(
    (placementId: string) => {
      clearRedoStack();
      historyStackRef.current = historyStackRef.current.filter((entry) =>
        entry.kind === 'place'
          ? entry.placement.id !== placementId
          : entry.before.id !== placementId,
      );
      setHistoryCount(historyStackRef.current.length);
      setMovingPlacementId((prev) => (prev === placementId ? null : prev));
      setGameState((prev) => {
        const target = prev.sandboxPlacements.find((p) => p.id === placementId);
        if (!target) return prev;
        constructionAudio.playDemolish();
        const refund = PART_DEFINITIONS[target.partType].refund;
        return {
          ...prev,
          budget: prev.budget + refund,
          sandboxPlacements: prev.sandboxPlacements.filter((p) => p.id !== placementId),
        };
      });
    },
    [clearRedoStack],
  );

  const handleUndoSandbox = useCallback(() => {
    const latest = gameStateRef.current;
    setMovingPlacementId(null);
    const stack = historyStackRef.current;
    if (stack.length > 0) {
      const entry = stack[stack.length - 1];
      historyStackRef.current = stack.slice(0, -1);
      setHistoryCount(historyStackRef.current.length);
      if (entry.kind === 'move') {
        const hasTarget = latest.sandboxPlacements.some((p) => p.id === entry.before.id);
        if (hasTarget) {
          setGameState((prev) => ({
            ...prev,
            sandboxPlacements: prev.sandboxPlacements.map((p) =>
              p.id === entry.before.id ? entry.before : p,
            ),
          }));
          redoStackRef.current = [...redoStackRef.current, entry];
          setRedoCount(redoStackRef.current.length);
          constructionAudio.playPlacement(entry.before.partType);
          showBanner(
            `Undid move of ${PART_DEFINITIONS[entry.before.partType].name}`,
            'info',
            1800,
          );
        }
        return;
      }

      const target = latest.sandboxPlacements.find((p) => p.id === entry.placement.id);
      if (target) {
        const refund = PART_DEFINITIONS[target.partType].cost;
        setGameState((prev) => ({
          ...prev,
          budget: prev.budget + refund,
          sandboxPlacements: prev.sandboxPlacements.filter((p) => p.id !== target.id),
        }));
        redoStackRef.current = [...redoStackRef.current, { kind: 'place', placement: target }];
        setRedoCount(redoStackRef.current.length);
        constructionAudio.playDemolish();
        showBanner(
          `Undid ${PART_DEFINITIONS[target.partType].name} (+$${refund.toLocaleString()})`,
          'info',
          1800,
        );
        return;
      }
    }

    if (latest.sandboxPlacements.length === 0) return;
    const { nextState, removed } = undoLastSandboxPlacement(latest);
    if (!removed) return;
    redoStackRef.current = [...redoStackRef.current, { kind: 'place', placement: removed }];
    setRedoCount(redoStackRef.current.length);
    setGameState(nextState);
    constructionAudio.playDemolish();
    showBanner(
      `Undid ${PART_DEFINITIONS[removed.partType].name} (+$${PART_DEFINITIONS[removed.partType].cost.toLocaleString()})`,
      'info',
      1800,
    );
  }, [showBanner]);

  const handleRedoSandbox = useCallback(() => {
    const stack = redoStackRef.current;
    if (stack.length === 0) return;
    const entry = stack[stack.length - 1];
    const latest = gameStateRef.current;
    setMovingPlacementId(null);

    if (entry.kind === 'move') {
      const hasTarget = latest.sandboxPlacements.some((p) => p.id === entry.after.id);
      if (!hasTarget) {
        redoStackRef.current = stack.slice(0, -1);
        setRedoCount(redoStackRef.current.length);
        return;
      }
      redoStackRef.current = stack.slice(0, -1);
      setRedoCount(redoStackRef.current.length);
      historyStackRef.current = [...historyStackRef.current, entry];
      setHistoryCount(historyStackRef.current.length);
      setGameState((prev) => ({
        ...prev,
        sandboxPlacements: prev.sandboxPlacements.map((p) =>
          p.id === entry.after.id ? entry.after : p,
        ),
      }));
      constructionAudio.playPlacement(entry.after.partType);
      showBanner(`Redid move of ${PART_DEFINITIONS[entry.after.partType].name}`, 'info', 1800);
      return;
    }

    const candidate = entry.placement;
    const { nextState, restored } = redoSandboxPlacement(latest, candidate);
    if (!restored) {
      constructionAudio.playBlocked();
      showBanner('Not enough budget to redo placement.', 'warn');
      return;
    }
    redoStackRef.current = stack.slice(0, -1);
    setRedoCount(redoStackRef.current.length);
    historyStackRef.current = [...historyStackRef.current, entry];
    setHistoryCount(historyStackRef.current.length);
    setGameState(nextState);
    constructionAudio.playPlacement(candidate.partType);
    showBanner(`Redid ${PART_DEFINITIONS[candidate.partType].name}`, 'info', 1800);
  }, [showBanner]);

  const handleSelectStory = useCallback(
    (story: StoryLevel) => {
      const clamped = Math.max(MIN_STORY, Math.min(MAX_STORY, story));
      setGameState((prev) => ({ ...prev, activeStory: clamped }));
      showBanner(
        clamped === 1
          ? 'Ground Floor (1F) active.'
          : `${clamped}F Level active — stack upper decks, walls, and roofs (up to ${MAX_STORY}F).`,
        'info',
        2000,
      );
    },
    [showBanner],
  );

  const handleSelectPlotFocus = useCallback(
    (plotFocus: PlotFocusId) => {
      setWalkMode(false);
      setActivePlotFocus(plotFocus);
      setFocusTrigger((c) => c + 1);
      if (plotFocus === 'all') {
        showBanner('Village Overview — view all districts, streets, and landmarks.', 'info', 2200);
        return;
      }
      const unlocked = isPlotUnlockedForMode(
        plotFocus,
        villageStatsRef.current.rank.level,
        gameModeRef.current,
      );
      if (!unlocked) {
        showBanner(
          `${PLOT_CONFIGS[plotFocus].label} locked — reach ${getPlotRequiredRankTitle(plotFocus)} rank to build here.`,
          'warn',
          2800,
        );
      } else {
        showBanner(
          `${PLOT_CONFIGS[plotFocus].label} focused — build freehand or add a starter preset here.`,
          'info',
          2200,
        );
      }
    },
    [showBanner],
  );

  const handleApplySandboxPreset = useCallback(
    (preset: SandboxPresetId) => {
      clearActionHistory();
      setMovingPlacementId(null);
      if (preset === 'empty') {
        const resetBudget =
          gameModeRef.current === 'sandbox' ? SANDBOX_BUDGET : CAREER_STARTING_BUDGET;
        setCompletedContractIds([]);
        prevRankLevelRef.current = 1;
        incomeTimerRef.current = 0;
        setIncomeProgress(0);
        setGameState((prev) => ({
          ...prev,
          budget: resetBudget,
          startingBudget: resetBudget,
          sandboxPlacements: [],
          activeStory: 1,
          currentPhase: 1,
          selectedTool: 'foundation_slab',
        }));
        constructionAudio.playPhaseComplete();
        showBanner('Village cleared — all 6 districts are open to build.', 'success', 2800);
        return;
      }

      if (preset === 'hamlet') {
        setWalkMode(false);
        setActivePlotFocus('all');
        setFocusTrigger((c) => c + 1);
        const generated = applyPresetToPlot([], 'hamlet', 'center', gameStateRef.current.selectedStyle);
        const needsSandbox =
          gameModeRef.current === 'career' && generated.spentBudget > CAREER_STARTING_BUDGET;
        if (needsSandbox) {
          setGameMode('sandbox');
        }
        const presetStats = computeVillageSimulation(generated.placements);
        const preDone = evaluateVillageContracts(presetStats, [])
          .contracts.filter((c) => c.completed)
          .map((c) => c.id);
        setCompletedContractIds(preDone);
        prevRankLevelRef.current = presetStats.rank.level;
        setGameState((prev) => ({
          ...prev,
          budget: Math.max(0, SANDBOX_BUDGET - generated.spentBudget),
          startingBudget: SANDBOX_BUDGET,
          sandboxPlacements: generated.placements,
          activeStory: generated.recommendedStory,
          currentPhase: 9,
          selectedTool: 'cobble_street',
        }));
        constructionAudio.playPhaseComplete();
        showBanner(
          needsSandbox
            ? 'Starter Village Built (Free Sandbox $5M enabled) — Homes, Plaza, Bakery & Villagers are live!'
            : 'Starter Village Built! Homes, Town Square, Bakery, Market Row, Barn & Villagers are live.',
          'success',
          3600,
        );
        return;
      }

      const prevState = gameStateRef.current;
      let targetPlot: PlotId = activePlotFocus === 'all' ? 'center' : activePlotFocus;
      if (activePlotFocus === 'all') {
        if (preset === 'market_plaza') {
          const civicPlots: PlotId[] = ['town_square', 'market_row', 'north_west', 'center'];
          const openCivic = civicPlots.find((pid) => {
            if (!isPlotUnlockedForMode(pid, villageStatsRef.current.rank.level, gameModeRef.current)) {
              return false;
            }
            const cfg = PLOT_CONFIGS[pid];
            return !prevState.sandboxPlacements.some(
              (p) => p.gx >= cfg.minGx && p.gx <= cfg.maxGx && p.gz >= cfg.minGz && p.gz <= cfg.maxGz,
            );
          });
          targetPlot = openCivic ?? 'town_square';
        } else {
          const plots: PlotId[] = [
            'center',
            'west',
            'east',
            'north_west',
            'town_square',
            'market_row',
          ];
          const emptyPlot = plots.find((pid) => {
            if (!isPlotUnlockedForMode(pid, villageStatsRef.current.rank.level, gameModeRef.current)) {
              return false;
            }
            const cfg = PLOT_CONFIGS[pid];
            return !prevState.sandboxPlacements.some(
              (p) => p.gx >= cfg.minGx && p.gx <= cfg.maxGx && p.gz >= cfg.minGz && p.gz <= cfg.maxGz,
            );
          });
          if (emptyPlot) targetPlot = emptyPlot;
        }
      } else if (
        gameModeRef.current === 'career' &&
        !isPlotUnlockedForMode(targetPlot, villageStatsRef.current.rank.level, gameModeRef.current)
      ) {
        constructionAudio.playBlocked();
        showBanner(
          `Reach ${getPlotRequiredRankTitle(targetPlot)} rank to unlock ${PLOT_CONFIGS[targetPlot].label}!`,
          'warn',
          2600,
        );
        return;
      }

      const { placements, spentBudget, recommendedStory } = applyPresetToPlot(
        prevState.sandboxPlacements,
        preset,
        targetPlot,
        prevState.selectedStyle,
      );
      const prevSpent = prevState.sandboxPlacements.reduce(
        (sum, p) => sum + PART_DEFINITIONS[p.partType].cost,
        0,
      );
      const deltaCost = spentBudget - prevSpent;
      let switchedToSandbox = false;
      let nextBudget = prevState.budget - deltaCost;
      if (gameModeRef.current === 'career' && nextBudget < 0) {
        setGameMode('sandbox');
        switchedToSandbox = true;
        nextBudget = Math.max(0, SANDBOX_BUDGET - spentBudget);
      } else if (gameModeRef.current === 'sandbox') {
        nextBudget = Math.max(0, SANDBOX_BUDGET - spentBudget);
      }

      setGameState((prev) => ({
        ...prev,
        budget: Math.max(0, nextBudget),
        startingBudget: switchedToSandbox ? SANDBOX_BUDGET : prev.startingBudget,
        sandboxPlacements: placements,
        activeStory: recommendedStory,
        currentPhase: preset === 'market_plaza' ? 9 : 3,
        selectedTool: preset === 'market_plaza' ? 'market_stall' : 'wall_cladding',
      }));

      constructionAudio.playPhaseComplete();
      const plotLabel =
        activePlotFocus === 'all'
          ? preset === 'market_plaza'
            ? 'Village Plaza'
            : 'next open district'
          : PLOT_CONFIGS[activePlotFocus].label;
      const suffix = switchedToSandbox ? ' (Switched to Free Sandbox $5M)' : '';
      const msg =
        preset === 'market_plaza'
          ? `Added Market Plaza on ${plotLabel}${suffix}.`
          : preset === 'cottage'
            ? `Added Cottage on ${plotLabel} — add cladding, windows & roof${suffix}.`
            : preset === 'l_villa'
              ? `Added 2F L-Villa on ${plotLabel}${suffix}.`
              : `Added 3F Townhouse on ${plotLabel}${suffix}.`;
      showBanner(msg, 'success', 3000);
    },
    [activePlotFocus, clearActionHistory, showBanner],
  );

  const handleInspectSandbox = useCallback(() => {
    setGameState((prev) => {
      const synced = { ...prev, elapsedSeconds: elapsedRef.current };
      const report = computeInspectionReport(synced);
      setInspectionReport(report);
      constructionAudio.playHouseComplete();
      document.exitPointerLock?.();
      setScreenState('gameover');
      return synced;
    });
  }, []);

  const handleSimTick = useCallback(
    (dt: number) => {
      elapsedRef.current += dt;
      if (screenStateRef.current !== 'playing') return;

      if (autoCycleSkyRef.current) {
        skyCycleTimerRef.current += dt;
        if (skyCycleTimerRef.current >= 20) {
          skyCycleTimerRef.current -= 20;
          setLightingPreset((prev) => {
            if (prev === 'morning') return 'golden';
            if (prev === 'golden') return 'evening';
            setVillageDay((d) => d + 1);
            return 'morning';
          });
        }
      }

      // Tick active Mayor Buff timer (~1Hz React update cadence)
      if (activeBuffRef.current) {
        buffTimerSecRef.current += dt;
        if (buffTimerSecRef.current >= 1) {
          const wholeStep = Math.floor(buffTimerSecRef.current);
          buffTimerSecRef.current -= wholeStep;
          setActiveBuff((prev) => {
            if (!prev) return null;
            const nextRem = prev.remainingSeconds - wholeStep;
            if (nextRem <= 0) {
              showBanner(`${prev.label} festival wrapped up.`, 'info', 2200);
              return null;
            }
            return { ...prev, remainingSeconds: nextRem };
          });
        }
      } else {
        buffTimerSecRef.current = 0;
      }

      if (gameModeRef.current !== 'career') return;

      // Respawn Express Supply Crate cooldown along High Street
      if (!expressTruckReadyRef.current) {
        truckCooldownRef.current += dt;
        if (truckCooldownRef.current >= 20) {
          truckCooldownRef.current = 0;
          setExpressTruckReady(true);
        }
      }

      // Periodic Mayor Dispatch Choices once village reaches 4+ citizens
      if (!pendingDispatchRef.current && villageStatsRef.current.population >= 4) {
        dispatchTimerRef.current += dt;
        if (dispatchTimerRef.current >= 26) {
          dispatchTimerRef.current = 0;
          const ev =
            MAYOR_DISPATCH_EVENTS[dispatchCursorRef.current % MAYOR_DISPATCH_EVENTS.length];
          dispatchCursorRef.current += 1;
          setPendingDispatch(ev);
        }
      }

      const income = liveIncomeRef.current;
      if (income <= 0) {
        if (incomeTimerRef.current !== 0) {
          incomeTimerRef.current = 0;
          setIncomeProgress(0);
        }
        return;
      }

      incomeTimerRef.current += dt;
      incomeUiThrottleRef.current += dt;

      if (incomeTimerRef.current >= INCOME_INTERVAL_SECONDS) {
        incomeTimerRef.current -= INCOME_INTERVAL_SECONDS;
        incomeUiThrottleRef.current = 0;
        incomeCycleCountRef.current += 1;
        if (incomeCycleCountRef.current % 3 === 0) {
          setVillageDay((d) => d + 1);
        }

        const { bakeryCount, stallCount } = caravanStatsRef.current;
        const caravanBonus =
          incomeCycleCountRef.current % 3 === 0 && bakeryCount + stallCount > 0
            ? bakeryCount * 450 + stallCount * 220
            : 0;
        const totalPayout = income + caravanBonus;

        setIncomeProgress(0);
        setGameState((prev) => ({
          ...prev,
          budget: prev.budget + totalPayout,
        }));
        constructionAudio.playIncomeChime();

        // Spawn a floating 3D world-space payout popup over an active building
        const placements = gameStateRef.current.sandboxPlacements;
        const anchor =
          placements.find((p) => p.partType === 'bakery_cafe' || p.partType === 'clock_tower') ??
          placements.find((p) => p.partType === 'roof_shingles' || p.partType === 'foundation_slab') ??
          placements[0];
        if (anchor) {
          spawnWorldPopup(
            anchor.worldX,
            anchor.worldY + 2.6,
            anchor.worldZ,
            `+$${totalPayout.toLocaleString()}`,
            'gold',
            2200,
          );
        }

        if (caravanBonus > 0) {
          showBanner(
            `High Street Caravan Trade Bonus: +$${caravanBonus.toLocaleString()}!`,
            'success',
            2600,
          );
        }
        setLastIncomePopup({ amount: totalPayout, key: Date.now() });
        if (incomePopupTimeoutRef.current) {
          window.clearTimeout(incomePopupTimeoutRef.current);
        }
        incomePopupTimeoutRef.current = window.setTimeout(() => {
          setLastIncomePopup(null);
        }, 2200);
      } else if (incomeUiThrottleRef.current >= 0.25) {
        incomeUiThrottleRef.current = 0;
        setIncomeProgress(Math.min(1, incomeTimerRef.current / INCOME_INTERVAL_SECONDS));
      }
    },
    [showBanner, spawnWorldPopup],
  );

  const handleInteractActor = useCallback(
    (
      kind: 'truck' | 'citizen',
      actorIndex: number,
      worldPos: { x: number; y: number; z: number },
    ) => {
      if (kind === 'truck') {
        if (!expressTruckReadyRef.current) return;
        const stats = villageStatsRef.current;
        const bonus = 800 + stats.rank.level * 350 + stats.bakeryCount * 250;
        setExpressTruckReady(false);
        truckCooldownRef.current = 0;
        if (gameModeRef.current === 'career') {
          setGameState((prev) => ({ ...prev, budget: prev.budget + bonus }));
        }
        constructionAudio.playTruckHorn();
        spawnWorldPopup(
          worldPos.x,
          worldPos.y + 0.6,
          worldPos.z,
          gameModeRef.current === 'career'
            ? `Express Cargo +$${bonus.toLocaleString()}!`
            : 'Express Supplies Delivered!',
          'gold',
          2400,
        );
        showBanner(
          gameModeRef.current === 'career'
            ? `Unloaded High Street Express Crate: +$${bonus.toLocaleString()}!`
            : 'Unloaded High Street Express Supply Truck!',
          'success',
          2500,
        );
        return;
      }

      const thought = pickCitizenThought(villageStatsRef.current, actorIndex + villageDay);
      constructionAudio.playCitizenChirp();
      spawnWorldPopup(worldPos.x, worldPos.y + 0.4, worldPos.z, `"${thought}"`, 'thought', 2800);
    },
    [showBanner, spawnWorldPopup, villageDay],
  );

  const handleResolveDispatch = useCallback(
    (choice: 'A' | 'B' | 'dismiss') => {
      const dispatch = pendingDispatchRef.current;
      if (!dispatch) return;
      setPendingDispatch(null);
      if (choice === 'dismiss') return;

      const opt = choice === 'A' ? dispatch.optionA : dispatch.optionB;
      if (
        opt.cashDelta < 0 &&
        gameModeRef.current === 'career' &&
        gameStateRef.current.budget + opt.cashDelta < 0
      ) {
        constructionAudio.playBlocked();
        showBanner('Insufficient budget for that event option.', 'warn');
        return;
      }
      if (gameModeRef.current === 'career' && opt.cashDelta !== 0) {
        setGameState((prev) => ({
          ...prev,
          budget: Math.max(0, prev.budget + opt.cashDelta),
        }));
      }
      if (opt.buff) {
        setActiveBuff({
          id: opt.buff.id,
          label: opt.buff.label,
          incomeMultiplier: opt.buff.incomeMultiplier,
          happinessBonus: opt.buff.happinessBonus,
          remainingSeconds: opt.buff.durationSeconds,
        });
      }
      constructionAudio.playContractComplete();
      showBanner(`${dispatch.title}: ${opt.effectText}`, 'success', 3200);
    },
    [showBanner],
  );

  const handleSelectPhase = useCallback((phase: PhaseId) => {
    setMovingPlacementId(null);
    setGameState((prev) => {
      const firstPart = getPhaseParts(phase)[0];
      return {
        ...prev,
        currentPhase: phase,
        selectedTool: firstPart ? firstPart.type : prev.selectedTool,
      };
    });
  }, []);

  const handleSelectTool = useCallback((tool: ActiveTool) => {
    setMovingPlacementId(null);
    setGameState((prev) => {
      if (tool === 'move' && prev.selectedTool === 'move') {
        const fallback = getPhaseParts(prev.currentPhase)[0]?.type ?? 'foundation_slab';
        return { ...prev, selectedTool: fallback };
      }
      return { ...prev, selectedTool: tool };
    });
  }, []);

  const handleSelectStyle = useCallback(
    (style: ExteriorStyleId) => {
      let repaintedCount = 0;
      setGameState((prev) => {
        const result = applyExteriorStyleToPlot(prev.sandboxPlacements, style, activePlotFocus);
        repaintedCount = result.updatedCount;
        return {
          ...prev,
          selectedStyle: style,
          sandboxPlacements: result.placements,
        };
      });
      if (repaintedCount > 0) {
        const styleLabel = EXTERIOR_STYLE_OPTIONS.find((s) => s.id === style)?.label ?? style;
        const scopeLabel =
          activePlotFocus === 'all' ? 'all lots' : PLOT_CONFIGS[activePlotFocus].label;
        showBanner(`Restyled ${repaintedCount} parts on ${scopeLabel} to ${styleLabel}.`, 'success', 2000);
      }
    },
    [activePlotFocus, showBanner],
  );

  const handleRotateTool = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      rotationSteps: (prev.rotationSteps + 1) % 4,
    }));
  }, []);

  const handleCycleLighting = useCallback(() => {
    if (autoCycleSkyRef.current) {
      setAutoCycleSky(false);
      setLightingPreset('morning');
      showBanner('Lighting: Daylight Sky (Locked)', 'info', 2000);
      return;
    }
    setLightingPreset((prev) => {
      if (prev === 'morning') {
        showBanner('Lighting: Golden Hour Sunset', 'info', 2000);
        return 'golden';
      }
      if (prev === 'golden') {
        showBanner('Lighting: Evening Glow (Interior & Streetlights On)', 'info', 2000);
        return 'evening';
      }
      skyCycleTimerRef.current = 0;
      setAutoCycleSky(true);
      showBanner('Lighting: Auto Day/Night Cycle Enabled', 'success', 2200);
      return 'morning';
    });
  }, [showBanner]);

  const handleToggleCutaway = useCallback(() => {
    setCutawayAbove((prev) => {
      const next = !prev;
      showBanner(
        next
          ? `Cutaway View: Hiding floors above ${gameState.activeStory}F for easy interior building.`
          : 'Full Exterior View restored.',
        'info',
        2400,
      );
      return next;
    });
  }, [gameState.activeStory, showBanner]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      constructionAudio.setMuted(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        if (e.code === 'Escape') {
          target.blur();
        }
        return;
      }

      if (cloudModalOpen) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setCloudModalOpen(false);
        }
        return;
      }

      if (screenState === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          startGame();
        }
        return;
      }

      if (e.code === 'Escape' && movingPlacementId && screenState === 'playing') {
        e.preventDefault();
        handleCancelMove();
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (screenState === 'playing') {
          setMovingPlacementId(null);
          document.exitPointerLock?.();
          setScreenState('paused');
        } else if (screenState === 'paused') {
          setScreenState('playing');
        }
        return;
      }

      if (screenState !== 'playing') return;

      if (e.code === 'KeyH') {
        setDockCollapsed((prev) => !prev);
      } else if (e.code === 'KeyM') {
        handleToggleMute();
      } else if (e.code === 'KeyL') {
        handleCycleLighting();
      } else if (e.code === 'KeyC') {
        handleToggleCutaway();
      } else if (e.code === 'KeyV') {
        setWalkMode((prev) => {
          const next = !prev;
          showBanner(
            next
              ? 'Walkthrough Mode: WASD walk · Drag look · V return to Orbit'
              : 'Orbit Builder Camera active.',
            'info',
            2600,
          );
          return next;
        });
      } else if (e.code === 'KeyF') {
        setWalkMode(false);
        setFocusTrigger((c) => c + 1);
      } else if (e.code === 'KeyG') {
        handleSelectTool('move');
      } else if (e.code === 'KeyX') {
        handleSelectTool('demolish');
      } else if (e.code === 'KeyR') {
        handleRotateTool();
      } else if (e.code === 'KeyZ') {
        e.preventDefault();
        if ((e.ctrlKey || e.metaKey) && e.shiftKey) {
          handleRedoSandbox();
        } else {
          handleUndoSandbox();
        }
      } else if (e.code === 'KeyY' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleRedoSandbox();
      } else if (e.code === 'BracketLeft') {
        const prevStory = Math.max(MIN_STORY, gameState.activeStory - 1);
        handleSelectStory(prevStory);
      } else if (e.code === 'BracketRight') {
        const nextStory = Math.min(MAX_STORY, gameState.activeStory + 1);
        handleSelectStory(nextStory);
      } else if (/^Digit[0-9]$/.test(e.code)) {
        const num = e.code.replace('Digit', '');
        const parts = getPhaseParts(gameState.currentPhase);
        const match = parts.find((p) => p.hotkey === num);
        if (match) handleSelectTool(match.type);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    cloudModalOpen,
    screenState,
    movingPlacementId,
    gameState.currentPhase,
    gameState.activeStory,
    startGame,
    handleCancelMove,
    handleToggleMute,
    handleCycleLighting,
    handleToggleCutaway,
    handleSelectTool,
    handleRotateTool,
    handleUndoSandbox,
    handleRedoSandbox,
    handleSelectStory,
    showBanner,
  ]);

  return (
    <main className="relative w-full h-full overflow-hidden">
      <HouseViewport
        screenState={screenState}
        gameMode={gameMode}
        rankLevel={villageStats.rank.level}
        simSpeed={simSpeed}
        expressTruckReady={expressTruckReady}
        worldPopups={worldPopups}
        gameState={gameState}
        lightingPreset={lightingPreset}
        walkMode={walkMode}
        cutawayAbove={cutawayAbove}
        activePlotFocus={activePlotFocus}
        focusTrigger={focusTrigger}
        movingPlacementId={movingPlacementId}
        ambientWalkerCount={villageStats.ambientWalkerCount}
        celebrationTrigger={celebrationTrigger}
        onAttemptPlaceSandbox={handleAttemptPlaceSandbox}
        onAttemptDemolishSandbox={handleAttemptDemolishSandbox}
        onSelectMoveTarget={handleSelectMoveTarget}
        onAttemptCompleteMove={handleAttemptCompleteMove}
        onInteractActor={handleInteractActor}
        onHoverChange={setHoverInfo}
        onSimTick={handleSimTick}
      />

      <GameHud
        screenState={screenState}
        gameMode={gameMode}
        simSpeed={simSpeed}
        gameState={gameState}
        villageStats={villageStats}
        contracts={contractEval.contracts}
        activeContract={contractEval.activeContract}
        completedContractCount={contractEval.completedCount}
        incomeProgress={incomeProgress}
        lastIncomePopup={lastIncomePopup}
        activeBuff={activeBuff}
        pendingDispatch={pendingDispatch}
        expressTruckReady={expressTruckReady}
        charterVictoryOpen={charterVictoryOpen}
        lightingPreset={lightingPreset}
        autoCycleSky={autoCycleSky}
        villageDay={villageDay}
        walkMode={walkMode}
        cutawayAbove={cutawayAbove}
        muted={muted}
        dockCollapsed={dockCollapsed}
        hasSavedBuild={hasSavedBuild}
        activePlotFocus={activePlotFocus}
        hoverInfo={hoverInfo}
        statusBanner={statusBanner}
        inspectionReport={inspectionReport}
        isTouringCompletedHouse={isTouringCompletedHouse}
        onStartCareer={() => startGame('career')}
        onStartSandbox={() => startGame('sandbox')}
        onSwitchToSandbox={handleSwitchToSandbox}
        onContinueSavedGame={continueSavedGame}
        onResumeGame={() => setScreenState('playing')}
        onPauseGame={() => {
          setMovingPlacementId(null);
          document.exitPointerLock?.();
          setScreenState('paused');
        }}
        onRestartGame={() => startGame(gameMode)}
        onReturnToTitle={() => {
          setMovingPlacementId(null);
          document.exitPointerLock?.();
          setWalkMode(false);
          setScreenState('title');
        }}
        onSelectPhase={handleSelectPhase}
        onSelectTool={handleSelectTool}
        onSelectStyle={handleSelectStyle}
        onRotateTool={handleRotateTool}
        onSelectStory={handleSelectStory}
        onSelectPlotFocus={handleSelectPlotFocus}
        onSelectSimSpeed={(spd) => setSimSpeed(spd)}
        onResolveDispatch={handleResolveDispatch}
        onContinueEndless={() => {
          setCharterVictoryOpen(false);
          setCharterVictoryDismissed(true);
          handleSwitchToSandbox();
        }}
        onDismissCharterVictory={() => {
          setCharterVictoryOpen(false);
          setCharterVictoryDismissed(true);
        }}
        onUndoSandbox={handleUndoSandbox}
        onRedoSandbox={handleRedoSandbox}
        undoAvailable={gameState.sandboxPlacements.length > 0 || historyCount > 0}
        redoAvailable={redoCount > 0}
        movingPlacementId={movingPlacementId}
        onCancelMove={handleCancelMove}
        onApplySandboxPreset={handleApplySandboxPreset}
        onInspectSandbox={handleInspectSandbox}
        onToggleLighting={handleCycleLighting}
        onToggleCutaway={handleToggleCutaway}
        onToggleWalkMode={() => {
          setWalkMode((prev) => {
            const next = !prev;
            showBanner(
              next
                ? 'Walkthrough Mode: WASD walk · Drag look · V return to Orbit'
                : 'Orbit Builder Camera active.',
              'info',
              2600,
            );
            return next;
          });
        }}
        onFocusLot={() => {
          setWalkMode(false);
          setFocusTrigger((c) => c + 1);
        }}
        onToggleMute={handleToggleMute}
        onToggleDock={() => setDockCollapsed((prev) => !prev)}
        onTourHouse={() => {
          setIsTouringCompletedHouse(true);
          setCutawayAbove(false);
          setGameState((prev) => ({ ...prev, activeStory: 1 }));
          setScreenState('playing');
          setWalkMode(true);
          setDockCollapsed(true);
        }}
        onOpenInspection={() => setScreenState('gameover')}
        cloudSignedIn={Boolean(user)}
        cloudProjectsCount={cloudProjects.length}
        onOpenCloudSaves={() => {
          clearAuthError();
          setCloudActionError(null);
          setCloudModalOpen(true);
          if (user) {
            void refreshCloudProjects();
          }
        }}
      />

      <CloudSavesModal
        open={cloudModalOpen}
        authReady={authReady}
        user={user}
        authBusy={authBusy}
        authError={authError}
        isEmbeddedIframe={isEmbeddedIframe}
        projects={cloudProjects}
        loadingProjects={loadingCloudProjects}
        savingProject={savingCloudProject}
        actionError={cloudActionError}
        currentPartsCount={gameState.sandboxPlacements.length}
        onClose={() => setCloudModalOpen(false)}
        onSignIn={() => void signInWithGoogle()}
        onSignInRedirect={() => void signInWithGoogleRedirect()}
        onCancelSignIn={cancelSignIn}
        onSignOut={() => void signOutUser()}
        onRefresh={() => void refreshCloudProjects()}
        onSaveNew={handleSaveNewCloudProject}
        onOverwrite={handleOverwriteCloudProject}
        onLoad={handleLoadCloudProject}
        onRename={handleRenameCloudProject}
        onDelete={handleDeleteCloudProject}
      />
    </main>
  );
}
