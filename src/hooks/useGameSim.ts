import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { WorldPopupAnchor } from '../components/HouseViewport';
import { constructionAudio } from '../game/audio';
import { villageAudio2 } from '../game/audio2';
import { computeProjectDigest } from '../game/cloudPersistence';
import {
  PART_DEFINITIONS,
  SANDBOX_BUDGET,
  computeInspectionReport,
  createInitialGameState,
  type ConstructionGameState,
} from '../game/constructionRules';
import {
  evaluateAchievements,
} from '../game/achievements';
import { recordAnalyticsEvent } from '../game/analytics';
import {
  generateDailyRequest,
  stepDailyRequests,
} from '../game/dailyRequests';
import type { EnclosedRoom } from '../game/rooms';
import { getSeasonForDay } from '../game/seasons';
import {
  advanceSimulationFixedStep,
  createInitialSimRuntimeState,
  type SimRuntimeState,
} from '../game/simEngine';
import {
  CAREER_STARTING_BUDGET,
  INCOME_INTERVAL_SECONDS,
  computeVillageSimulation,
  evaluateVillageContracts,
  pickCitizenThought,
  pickFireHazardCandidate,
  type GameMode,
} from '../game/villageGameplay';
import { useGameStore, type BannerTone } from '../state/gameStore';
import { useBuildActions } from './useBuildActions';

export function useGameSim() {
  const screenState = useGameStore((s) => s.screenState);
  const gameMode = useGameStore((s) => s.gameMode);
  const gameState = useGameStore((s) => s.gameState);
  const completedContractIds = useGameStore((s) => s.completedContractIds);
  const dailyRequests = useGameStore((s) => s.dailyRequests);
  const activeBuff = useGameStore((s) => s.activeBuff);
  const agentHappinessDelta = useGameStore((s) => s.agentHappinessDelta);
  const stormRemainingSec = useGameStore((s) => s.stormRemainingSec);
  const villageDay = useGameStore((s) => s.villageDay);
  const lightingPreset = useGameStore((s) => s.lightingPreset);
  const settings = useGameStore((s) => s.settings);
  const charterVictoryOpen = useGameStore((s) => s.charterVictoryOpen);
  const charterVictoryDismissed = useGameStore((s) => s.charterVictoryDismissed);

  const setScreenState = useGameStore((s) => s.setScreenState);
  const setGameMode = useGameStore((s) => s.setGameMode);
  const setGameState = useGameStore((s) => s.setGameState);
  const setCompletedContractIds = useGameStore((s) => s.setCompletedContractIds);
  const setDailyRequests = useGameStore((s) => s.setDailyRequests);
  const setLightingPreset = useGameStore((s) => s.setLightingPreset);
  const setAutoCycleSky = useGameStore((s) => s.setAutoCycleSky);
  const setVillageDay = useGameStore((s) => s.setVillageDay);
  const setWalkMode = useGameStore((s) => s.setWalkMode);
  const setCutawayAbove = useGameStore((s) => s.setCutawayAbove);
  const setMuted = useGameStore((s) => s.setMuted);
  const setDockCollapsed = useGameStore((s) => s.setDockCollapsed);
  const setActivePlotFocus = useGameStore((s) => s.setActivePlotFocus);
  const bumpFocusTrigger = useGameStore((s) => s.bumpFocusTrigger);
  const bumpRendererEpoch = useGameStore((s) => s.bumpRendererEpoch);
  const setHoverInfo = useGameStore((s) => s.setHoverInfo);
  const setStatusBanner = useGameStore((s) => s.setStatusBanner);
  const setInspectionReport = useGameStore((s) => s.setInspectionReport);
  const setIsTouringCompletedHouse = useGameStore((s) => s.setIsTouringCompletedHouse);
  const setMovingPlacementId = useGameStore((s) => s.setMovingPlacementId);
  const setSimSpeed = useGameStore((s) => s.setSimSpeed);
  const setIncomeProgress = useGameStore((s) => s.setIncomeProgress);
  const setLastIncomePopup = useGameStore((s) => s.setLastIncomePopup);
  const setActiveBuff = useGameStore((s) => s.setActiveBuff);
  const setPendingDispatch = useGameStore((s) => s.setPendingDispatch);
  const setExpressTruckReady = useGameStore((s) => s.setExpressTruckReady);
  const setWorldPopups = useGameStore((s) => s.setWorldPopups);
  const setCharterVictoryOpen = useGameStore((s) => s.setCharterVictoryOpen);
  const setCharterVictoryDismissed = useGameStore((s) => s.setCharterVictoryDismissed);
  const bumpCelebrationTrigger = useGameStore((s) => s.bumpCelebrationTrigger);
  const setAgentHappinessDelta = useGameStore((s) => s.setAgentHappinessDelta);
  const setStormRemainingSec = useGameStore((s) => s.setStormRemainingSec);
  const setFireHazard = useGameStore((s) => s.setFireHazard);
  const setCharredPlacementIds = useGameStore((s) => s.setCharredPlacementIds);
  const incrementFiresExtinguished = useGameStore((s) => s.incrementFiresExtinguished);
  const setUnlockedAchievements = useGameStore((s) => s.setUnlockedAchievements);
  const firesExtinguished = useGameStore((s) => s.firesExtinguished);
  const inspectionReport = useGameStore((s) => s.inspectionReport);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);

  const bannerTimeoutRef = useRef<number | null>(null);
  const incomePopupTimeoutRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const lastCloudDigestRef = useRef('');
  const popupSeqRef = useRef(1);
  const incomePopupSeqRef = useRef(1);
  const simAccumulatorRef = useRef(0);
  const simRuntimeRef = useRef<SimRuntimeState>(
    createInitialSimRuntimeState({ simSeed: gameState.simSeed }),
  );

  const seasonInfo = useMemo(
    () => getSeasonForDay(villageDay, settings.seasonLock),
    [villageDay, settings.seasonLock],
  );

  const villageStats = useMemo(
    () =>
      computeVillageSimulation(gameState.sandboxPlacements, activeBuff, {
        agentHappinessDelta,
        isStorm: stormRemainingSec > 0,
        winterUpkeepMultiplier: seasonInfo.winterUpkeepMultiplier,
      }),
    [
      gameState.sandboxPlacements,
      activeBuff,
      agentHappinessDelta,
      stormRemainingSec,
      seasonInfo.winterUpkeepMultiplier,
    ],
  );
  const contractEval = useMemo(
    () => evaluateVillageContracts(villageStats, completedContractIds),
    [villageStats, completedContractIds],
  );

  const villageStatsRef = useRef(villageStats);
  villageStatsRef.current = villageStats;
  const prevRankLevelRef = useRef(villageStats.rank.level);

  const showBanner = useCallback(
    (text: string, tone: BannerTone, durationMs = 2600) => {
      setStatusBanner({ text, tone });
      if (bannerTimeoutRef.current) {
        window.clearTimeout(bannerTimeoutRef.current);
      }
      bannerTimeoutRef.current = window.setTimeout(() => {
        setStatusBanner(null);
      }, durationMs);
    },
    [setStatusBanner],
  );

  const buildActions = useBuildActions({
    villageStatsRef,
    prevRankLevelRef,
    simRuntimeRef,
    showBanner,
  });

  const handleFatalRenderError = useCallback(() => {
    bumpRendererEpoch();
    showBanner('Graphics restored — your build is safe.', 'success', 3600);
  }, [bumpRendererEpoch, showBanner]);

  useEffect(() => {
    return () => {
      if (bannerTimeoutRef.current) window.clearTimeout(bannerTimeoutRef.current);
      if (incomePopupTimeoutRef.current) window.clearTimeout(incomePopupTimeoutRef.current);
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
      const seq = popupSeqRef.current++;
      const id = `wp_${seq}`;
      setWorldPopups((prev) => [...prev.slice(-7), { id, worldX, worldY, worldZ, text, tone }]);
      window.setTimeout(() => {
        setWorldPopups((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
    },
    [setWorldPopups],
  );

  const handleRoomEnclosed = useCallback(
    (room: EnclosedRoom) => {
      constructionAudio.playHouseComplete();
      spawnWorldPopup(
        room.centerWorld.x,
        room.centerWorld.y,
        room.centerWorld.z,
        `Room enclosed! +${room.bays.length * 25} score`,
        'gold',
        2400,
      );
      showBanner(
        `Enclosed ${room.bays.length}-bay room on ${room.story}F${
          room.hasDoor && room.hasWindow ? ' (+Comfort Bonus)' : ''
        }!`,
        'success',
        2400,
      );
    },
    [showBanner, spawnWorldPopup],
  );

  useEffect(() => {
    document.body.dataset.state = screenState;
  }, [screenState]);

  useEffect(() => {
    villageAudio2.updateContext(lightingPreset, stormRemainingSec > 0);
  }, [lightingPreset, stormRemainingSec]);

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
      bumpCelebrationTrigger();
      recordAnalyticsEvent('contract_complete', { count: newlyIds.length });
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
          bumpCelebrationTrigger();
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

    // Evaluate active Daily Requests against latest placements
    if (dailyRequests.length > 0) {
      const vDay = useGameStore.getState().villageDay;
      const steppedReqs = stepDailyRequests(dailyRequests, vDay, villageStats);
      if (
        steppedReqs.newlyCompleted.length > 0 ||
        steppedReqs.expiredCount > 0 ||
        steppedReqs.nextRequests.length !== dailyRequests.length
      ) {
        setDailyRequests(steppedReqs.nextRequests);
        if (steppedReqs.newlyCompleted.length > 0) {
          if (gameMode === 'career' && steppedReqs.rewardCash > 0) {
            setGameState((prev) => ({
              ...prev,
              budget: prev.budget + steppedReqs.rewardCash,
            }));
          }
          constructionAudio.playContractComplete();
          const titles = steppedReqs.newlyCompleted.map((r) => r.title).join(', ');
          showBanner(
            `Citizen Request Complete: ${titles} (+$${steppedReqs.rewardCash.toLocaleString()})!`,
            'success',
            3200,
          );
        }
      }
    }
    // Evaluate Achievements
    const achEval = evaluateAchievements(
      {
        placements: gameState.sandboxPlacements,
        stats: villageStats,
        inspectedGrade: inspectionReport?.grade ?? null,
        firesExtinguished,
      },
      new Set(unlockedAchievements),
    );
    if (achEval.newlyUnlocked.length > 0) {
      setUnlockedAchievements(Array.from(achEval.nextUnlocked));
      recordAnalyticsEvent('achievement_unlocked', { count: achEval.newlyUnlocked.length });
      const names = achEval.newlyUnlocked.map((a) => `${a.badge} ${a.title}`).join(', ');
      if (!firedContractBanner) {
        constructionAudio.playContractComplete();
      }
      showBanner(`Achievement Unlocked: ${names}!`, 'success', 3400);
    }
  }, [
    screenState,
    gameMode,
    gameState.sandboxPlacements,
    contractEval.newlyCompleted,
    contractEval.rewardEarned,
    contractEval.completedCount,
    contractEval.contracts.length,
    charterVictoryDismissed,
    charterVictoryOpen,
    villageStats,
    dailyRequests,
    inspectionReport?.grade,
    firesExtinguished,
    unlockedAchievements,
    setUnlockedAchievements,
    setCompletedContractIds,
    setDailyRequests,
    setGameState,
    bumpCelebrationTrigger,
    setCharterVictoryOpen,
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
      buildActions.clearActionHistory();
      setMovingPlacementId(null);
      elapsedRef.current = loaded.elapsedSeconds;
      simAccumulatorRef.current = 0;
      simRuntimeRef.current = createInitialSimRuntimeState({
        simSeed: loaded.simSeed,
        elapsedSeconds: loaded.elapsedSeconds,
        expressTruckReady: true,
      });
      setIncomeProgress(0);
      setLastIncomePopup(null);
      setActiveBuff(null);
      setPendingDispatch(null);
      setExpressTruckReady(true);
      setWorldPopups([]);
      setDailyRequests([]);
      setStormRemainingSec(0);
      setFireHazard(null);
      setCharredPlacementIds([]);
      setAgentHappinessDelta(0);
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
      bumpFocusTrigger();
      setScreenState('playing');
      document.body.dataset.state = 'playing';
      villageAudio2.startMusicAndAmbience();
      showBanner(notice, 'success', 2600);
    },
    [
      buildActions,
      setMovingPlacementId,
      setIncomeProgress,
      setLastIncomePopup,
      setActiveBuff,
      setPendingDispatch,
      setExpressTruckReady,
      setWorldPopups,
      setDailyRequests,
      setStormRemainingSec,
      setFireHazard,
      setCharredPlacementIds,
      setAgentHappinessDelta,
      setCharterVictoryOpen,
      setCharterVictoryDismissed,
      setGameMode,
      setCompletedContractIds,
      setGameState,
      setInspectionReport,
      setIsTouringCompletedHouse,
      setWalkMode,
      setCutawayAbove,
      setHoverInfo,
      setDockCollapsed,
      setActivePlotFocus,
      bumpFocusTrigger,
      setScreenState,
      showBanner,
    ],
  );

  const startGame = useCallback(
    (mode: GameMode = 'career') => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      buildActions.clearActionHistory();
      setMovingPlacementId(null);
      elapsedRef.current = 0;
      simAccumulatorRef.current = 0;
      const initial = createInitialGameState();
      simRuntimeRef.current = createInitialSimRuntimeState({
        simSeed: initial.simSeed,
        expressTruckReady: mode === 'career',
      });
      setVillageDay(1);
      setLightingPreset('morning');
      setAutoCycleSky(false);
      setSimSpeed(1);
      setIncomeProgress(0);
      setLastIncomePopup(null);
      setActiveBuff(null);
      setPendingDispatch(null);
      setExpressTruckReady(mode === 'career');
      setWorldPopups([]);
      setDailyRequests([]);
      setStormRemainingSec(0);
      setFireHazard(null);
      setCharredPlacementIds([]);
      setAgentHappinessDelta(0);
      setCharterVictoryOpen(false);
      setCharterVictoryDismissed(false);
      prevRankLevelRef.current = 1;
      lastCloudDigestRef.current = '';
      const startingBudget = mode === 'sandbox' ? SANDBOX_BUDGET : CAREER_STARTING_BUDGET;
      setGameMode(mode);
      setCompletedContractIds([]);
      setGameState({
        ...initial,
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
      villageAudio2.startMusicAndAmbience();
      recordAnalyticsEvent('mode_start', { mode });
      showBanner(
        mode === 'career'
          ? 'Village Career Started ($65,000 Grant): Grow Center & Town Sq to unlock more districts!'
          : 'Free Sandbox ($5,000,000): All 6 districts unlocked — build freely or try presets.',
        'info',
        3800,
      );
    },
    [
      buildActions,
      setMovingPlacementId,
      setVillageDay,
      setLightingPreset,
      setAutoCycleSky,
      setSimSpeed,
      setIncomeProgress,
      setLastIncomePopup,
      setActiveBuff,
      setPendingDispatch,
      setExpressTruckReady,
      setWorldPopups,
      setDailyRequests,
      setStormRemainingSec,
      setFireHazard,
      setCharredPlacementIds,
      setAgentHappinessDelta,
      setCharterVictoryOpen,
      setCharterVictoryDismissed,
      setGameMode,
      setCompletedContractIds,
      setGameState,
      setInspectionReport,
      setIsTouringCompletedHouse,
      setWalkMode,
      setCutawayAbove,
      setHoverInfo,
      setDockCollapsed,
      setActivePlotFocus,
      setScreenState,
      showBanner,
    ],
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
  }, [setGameMode, setGameState, setScreenState, showBanner]);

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
  }, [setGameState, setInspectionReport, setScreenState]);

  const handleSimTick = useCallback(
    (dt: number) => {
      const store = useGameStore.getState();
      if (store.screenState !== 'playing') {
        elapsedRef.current += dt;
        return;
      }

      const prevSim = simRuntimeRef.current;
      const syncedInput: SimRuntimeState = {
        ...prevSim,
        simSeed: store.gameState.simSeed,
        lightingPreset: store.lightingPreset,
        autoCycleSky: store.autoCycleSky,
        villageDay: store.villageDay,
        activeBuff: store.activeBuff,
        pendingDispatch: store.pendingDispatch,
        expressTruckReady: store.expressTruckReady,
      };

      const stats = villageStatsRef.current;
      const stepped = advanceSimulationFixedStep(syncedInput, simAccumulatorRef.current, dt, {
        gameMode: store.gameMode,
        population: stats.population,
        incomePerCycle: stats.incomePerCycle,
        bakeryCount: stats.bakeryCount,
        stallCount: stats.stallCount,
        allowEventsInSandbox: store.settings.allowEventsInSandbox,
        hasActiveFire: Boolean(store.fireHazard),
      });

      const nextSim = stepped.sim;
      simRuntimeRef.current = nextSim;
      simAccumulatorRef.current = stepped.accumulatorSec;
      elapsedRef.current = nextSim.elapsedSeconds;

      const { effects } = stepped;
      if (effects.lightingChanged) {
        setLightingPreset(nextSim.lightingPreset);
      }
      if (effects.dayIncremented > 0) {
        setVillageDay(nextSim.villageDay);
        // Spawn a new deterministic Citizen Daily Request when population > 0
        if (stats.population > 0) {
          const generated = generateDailyRequest(
            nextSim.villageDay,
            nextSim.simSeed,
            stats,
            store.dailyRequests,
          );
          if (generated) {
            setDailyRequests((prev) => [...prev, generated]);
          }
        }
      }
      if (Math.abs(nextSim.stormRemainingSec - store.stormRemainingSec) >= 0.4 || (nextSim.stormRemainingSec === 0 && store.stormRemainingSec > 0)) {
        setStormRemainingSec(nextSim.stormRemainingSec);
      }
      if (effects.stormEnded) {
        showBanner('Storm cleared! Sunbeams lift village spirits.', 'success', 2400);
      }
      if (effects.fireTriggered && !store.fireHazard) {
        const candidate = pickFireHazardCandidate(
          store.gameState.sandboxPlacements,
          nextSim.simSeed,
          store.charredPlacementIds,
        );
        if (candidate) {
          const partName = PART_DEFINITIONS[candidate.partType].name;
          setFireHazard({
            placementId: candidate.id,
            partName,
            worldX: candidate.worldX,
            worldY: candidate.worldY + 1.4,
            worldZ: candidate.worldZ,
            clicksRemaining: 3,
            secondsRemaining: 25,
          });
          constructionAudio.playBlocked();
          showBanner(
            `Fire Hazard on ${partName}! Click flames 3x to douse (Fountains protect 6 tiles).`,
            'warn',
            4500,
          );
        }
      }
      if (store.fireHazard) {
        const rem = store.fireHazard.secondsRemaining - dt;
        if (rem <= 0) {
          const burned = store.fireHazard;
          setFireHazard(null);
          setCharredPlacementIds((prev) =>
            prev.includes(burned.placementId) ? prev : [...prev, burned.placementId],
          );
          showBanner(
            `${burned.partName} suffered char damage! Select it or click Repair in HUD.`,
            'warn',
            4200,
          );
        } else if (Math.floor(rem * 2) !== Math.floor(store.fireHazard.secondsRemaining * 2)) {
          setFireHazard((prev) => (prev ? { ...prev, secondsRemaining: rem } : null));
        }
      }
      for (const expiredLabel of effects.expiredBuffLabels) {
        showBanner(`${expiredLabel} festival wrapped up.`, 'info', 2200);
      }
      if (nextSim.activeBuff !== store.activeBuff) {
        setActiveBuff(nextSim.activeBuff);
      }
      if (effects.truckRespawned) {
        setExpressTruckReady(true);
      }
      if (effects.triggeredDispatches.length > 0 && nextSim.pendingDispatch) {
        setPendingDispatch(nextSim.pendingDispatch);
      }

      if (store.gameMode === 'career') {
        if (stats.incomePerCycle <= 0) {
          if (store.incomeProgress !== 0) {
            setIncomeProgress(0);
          }
        } else if (effects.incomePayouts.length > 0) {
          const totalPayout = effects.budgetDelta;
          setIncomeProgress(0);
          setGameState((prev) => ({
            ...prev,
            simSeed: nextSim.simSeed,
            budget: prev.budget + totalPayout,
          }));
          constructionAudio.playIncomeChime();

          const placements = store.gameState.sandboxPlacements;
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
          if (effects.caravanBonusTotal > 0) {
            showBanner(
              `High Street Caravan Trade Bonus: +$${effects.caravanBonusTotal.toLocaleString()}!`,
              'success',
              2600,
            );
          }
          setLastIncomePopup({ amount: totalPayout, key: incomePopupSeqRef.current++ });
          if (incomePopupTimeoutRef.current) {
            window.clearTimeout(incomePopupTimeoutRef.current);
          }
          incomePopupTimeoutRef.current = window.setTimeout(() => {
            setLastIncomePopup(null);
          }, 2200);
        } else {
          const nextProg = Math.min(1, nextSim.incomeTimer / INCOME_INTERVAL_SECONDS);
          if (Math.abs(nextProg - store.incomeProgress) >= 0.025) {
            setIncomeProgress(nextProg);
          }
          if (nextSim.simSeed !== store.gameState.simSeed) {
            setGameState((prev) => ({ ...prev, simSeed: nextSim.simSeed }));
          }
        }
      }
    },
    [
      setActiveBuff,
      setCharredPlacementIds,
      setDailyRequests,
      setExpressTruckReady,
      setFireHazard,
      setGameState,
      setIncomeProgress,
      setLastIncomePopup,
      setLightingPreset,
      setPendingDispatch,
      setStormRemainingSec,
      setVillageDay,
      showBanner,
      spawnWorldPopup,
    ],
  );

  const handleInteractActor = useCallback(
    (
      kind: 'truck' | 'citizen' | 'fire',
      actorIndex: number,
      worldPos: { x: number; y: number; z: number },
      thoughtOverride?: string,
    ) => {
      const store = useGameStore.getState();
      if (kind === 'fire') {
        const fire = store.fireHazard;
        if (!fire) return;
        const nextClicks = fire.clicksRemaining - 1;
        constructionAudio.playPlacement('plaza_fountain');
        if (nextClicks <= 0) {
          setFireHazard(null);
          incrementFiresExtinguished();
          constructionAudio.playHouseComplete();
          spawnWorldPopup(fire.worldX, fire.worldY + 0.6, fire.worldZ, 'Fire Extinguished!', 'gold', 2200);
          showBanner(`Bucket brigade extinguished the fire on ${fire.partName}!`, 'success', 2600);
        } else {
          setFireHazard({ ...fire, clicksRemaining: nextClicks });
          spawnWorldPopup(
            fire.worldX,
            fire.worldY + 0.5,
            fire.worldZ,
            `Splash! (${nextClicks} left)`,
            'info',
            1200,
          );
        }
        return;
      }

      if (kind === 'truck') {
        if (!store.expressTruckReady) return;
        const stats = villageStatsRef.current;
        const bonus = 800 + stats.rank.level * 350 + stats.bakeryCount * 250;
        simRuntimeRef.current.expressTruckReady = false;
        simRuntimeRef.current.truckCooldown = 0;
        setExpressTruckReady(false);
        if (store.gameMode === 'career') {
          setGameState((prev) => ({ ...prev, budget: prev.budget + bonus }));
        }
        constructionAudio.playTruckHorn();
        spawnWorldPopup(
          worldPos.x,
          worldPos.y + 0.6,
          worldPos.z,
          store.gameMode === 'career'
            ? `Express Cargo +$${bonus.toLocaleString()}!`
            : 'Express Supplies Delivered!',
          'gold',
          2400,
        );
        showBanner(
          store.gameMode === 'career'
            ? `Unloaded High Street Express Crate: +$${bonus.toLocaleString()}!`
            : 'Unloaded High Street Express Supply Truck!',
          'success',
          2500,
        );
        return;
      }

      const thought =
        thoughtOverride ||
        pickCitizenThought(
          villageStatsRef.current,
          actorIndex + store.villageDay,
          store.gameState.simSeed,
        );
      constructionAudio.playCitizenChirp();
      spawnWorldPopup(worldPos.x, worldPos.y + 0.4, worldPos.z, `"${thought}"`, 'thought', 2800);
    },
    [incrementFiresExtinguished, setExpressTruckReady, setFireHazard, setGameState, showBanner, spawnWorldPopup],
  );

  const handleRepairCharred = useCallback(() => {
    const store = useGameStore.getState();
    const ids = store.charredPlacementIds;
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    let totalRepairCost = 0;
    for (const p of store.gameState.sandboxPlacements) {
      if (idSet.has(p.id)) {
        totalRepairCost += Math.round(PART_DEFINITIONS[p.partType].cost * 0.25);
      }
    }
    if (store.gameMode === 'career' && store.gameState.budget < totalRepairCost) {
      constructionAudio.playBlocked();
      showBanner(`Need $${totalRepairCost.toLocaleString()} to repair charred timber.`, 'warn');
      return;
    }
    if (store.gameMode === 'career' && totalRepairCost > 0) {
      setGameState((prev) => ({ ...prev, budget: prev.budget - totalRepairCost }));
    }
    setCharredPlacementIds([]);
    constructionAudio.playPhaseComplete();
    showBanner(`Repaired scorched structures (-$${totalRepairCost.toLocaleString()}).`, 'success', 2600);
  }, [setCharredPlacementIds, setGameState, showBanner]);

  const handleResolveDispatch = useCallback(
    (choice: 'A' | 'B' | 'dismiss') => {
      const store = useGameStore.getState();
      const dispatch = store.pendingDispatch;
      if (!dispatch) return;
      simRuntimeRef.current.pendingDispatch = null;
      setPendingDispatch(null);
      if (choice === 'dismiss') return;

      const opt = choice === 'A' ? dispatch.optionA : dispatch.optionB;
      if (
        opt.cashDelta < 0 &&
        store.gameMode === 'career' &&
        store.gameState.budget + opt.cashDelta < 0
      ) {
        constructionAudio.playBlocked();
        showBanner('Insufficient budget for that event option.', 'warn');
        return;
      }
      if (store.gameMode === 'career' && opt.cashDelta !== 0) {
        setGameState((prev) => ({
          ...prev,
          budget: Math.max(0, prev.budget + opt.cashDelta),
        }));
      }
      if (opt.buff) {
        const buff = {
          id: opt.buff.id,
          label: opt.buff.label,
          incomeMultiplier: opt.buff.incomeMultiplier,
          happinessBonus: opt.buff.happinessBonus,
          remainingSeconds: opt.buff.durationSeconds,
        };
        simRuntimeRef.current.activeBuff = buff;
        simRuntimeRef.current.buffTimerSec = 0;
        setActiveBuff(buff);
      }
      if (opt.triggerStormSeconds && opt.triggerStormSeconds > 0) {
        simRuntimeRef.current.stormRemainingSec = opt.triggerStormSeconds;
        setStormRemainingSec(opt.triggerStormSeconds);
      }
      constructionAudio.playContractComplete();
      showBanner(`${dispatch.title}: ${opt.effectText}`, 'success', 3200);
    },
    [setActiveBuff, setGameState, setPendingDispatch, setStormRemainingSec, showBanner],
  );

  const handleCycleLighting = useCallback(() => {
    const store = useGameStore.getState();
    if (store.autoCycleSky) {
      setAutoCycleSky(false);
      setLightingPreset('morning');
      simRuntimeRef.current.autoCycleSky = false;
      simRuntimeRef.current.lightingPreset = 'morning';
      showBanner('Lighting: Daylight Sky (Locked)', 'info', 2000);
      return;
    }
    setLightingPreset((prev) => {
      if (prev === 'morning') {
        simRuntimeRef.current.lightingPreset = 'golden';
        showBanner('Lighting: Golden Hour Sunset', 'info', 2000);
        return 'golden';
      }
      if (prev === 'golden') {
        simRuntimeRef.current.lightingPreset = 'evening';
        showBanner('Lighting: Evening Glow (Interior & Streetlights On)', 'info', 2000);
        return 'evening';
      }
      simRuntimeRef.current.skyCycleTimer = 0;
      simRuntimeRef.current.autoCycleSky = true;
      simRuntimeRef.current.lightingPreset = 'morning';
      setAutoCycleSky(true);
      showBanner('Lighting: Auto Day/Night Cycle Enabled', 'success', 2200);
      return 'morning';
    });
  }, [setAutoCycleSky, setLightingPreset, showBanner]);

  const handleToggleCutaway = useCallback(() => {
    const activeStory = useGameStore.getState().gameState.activeStory;
    setCutawayAbove((prev) => {
      const next = !prev;
      showBanner(
        next
          ? `Cutaway View: Hiding floors above ${activeStory}F for easy interior building.`
          : 'Full Exterior View restored.',
        'info',
        2400,
      );
      return next;
    });
  }, [setCutawayAbove, showBanner]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      const st = useGameStore.getState().settings;
      constructionAudio.setMuted(next);
      villageAudio2.applySettings({
        master: st.master,
        music: st.music,
        sfx: st.sfx,
        ambience: st.ambience,
        muted: next,
      });
      return next;
    });
  }, [setMuted]);

  const handleToggleWalkMode = useCallback(() => {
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
  }, [setWalkMode, showBanner]);

  const handleFocusLot = useCallback(() => {
    setWalkMode(false);
    bumpFocusTrigger();
  }, [bumpFocusTrigger, setWalkMode]);

  const handleToggleDock = useCallback(() => {
    setDockCollapsed((prev) => !prev);
  }, [setDockCollapsed]);

  const handleTourHouse = useCallback(() => {
    setIsTouringCompletedHouse(true);
    setCutawayAbove(false);
    setGameState((prev) => ({ ...prev, activeStory: 1 }));
    setScreenState('playing');
    setWalkMode(true);
    setDockCollapsed(true);
  }, [
    setCutawayAbove,
    setDockCollapsed,
    setGameState,
    setIsTouringCompletedHouse,
    setScreenState,
    setWalkMode,
  ]);

  return {
    elapsedRef,
    lastCloudDigestRef,
    seasonInfo,
    villageStats,
    contractEval,
    showBanner,
    handleFatalRenderError,
    applyLoadedGameState,
    startGame,
    handleSwitchToSandbox,
    handleInspectSandbox,
    handleSimTick,
    handleInteractActor,
    handleResolveDispatch,
    handleCycleLighting,
    handleToggleCutaway,
    handleToggleMute,
    handleToggleWalkMode,
    handleFocusLot,
    handleToggleDock,
    handleTourHouse,
    handleRoomEnclosed,
    handleRepairCharred,
    ...buildActions,
  };
}
