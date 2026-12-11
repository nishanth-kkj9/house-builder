import { useCallback, useRef, type MutableRefObject } from 'react';
import { recordAnalyticsEvent } from '../game/analytics';
import { constructionAudio } from '../game/audio';
import { simulateBatchPlacement } from '../game/blueprint';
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
  getPhaseParts,
  moveSandboxPlacement,
  redoSandboxPlacement,
  undoLastSandboxPlacement,
  type ActiveTool,
  type ExteriorStyleId,
  type PartType,
  type PhaseId,
  type PlotFocusId,
  type PlotId,
  type SandboxPlacement,
  type SandboxPresetId,
  type SandboxTarget,
  type StoryLevel,
} from '../game/constructionRules';
import { createRng } from '../game/rng';
import type { SimRuntimeState } from '../game/simEngine';
import { collectDemolishCascade } from '../game/supportGraph';
import {
  CAREER_STARTING_BUDGET,
  computeVillageSimulation,
  evaluatePlacementSynergy,
  evaluateVillageContracts,
  getPlotIdForCoord,
  getPlotRequiredRankTitle,
  isPlotUnlockedForMode,
  type VillageSimulationStats,
} from '../game/villageGameplay';
import { useGameStore, type BannerTone } from '../state/gameStore';
import { MAX_HISTORY_ENTRIES, pushCappedHistory } from '../state/settings';

export type ActionHistoryEntry =
  | { kind: 'place'; placement: SandboxPlacement }
  | { kind: 'batch'; placements: SandboxPlacement[] }
  | { kind: 'demolish_cascade'; placements: SandboxPlacement[]; refund: number }
  | { kind: 'move'; before: SandboxPlacement; after: SandboxPlacement };

export function useBuildActions(params: {
  villageStatsRef: MutableRefObject<VillageSimulationStats>;
  prevRankLevelRef: MutableRefObject<number>;
  simRuntimeRef: MutableRefObject<SimRuntimeState>;
  showBanner: (text: string, tone: BannerTone, durationMs?: number) => void;
}) {
  const { villageStatsRef, prevRankLevelRef, simRuntimeRef, showBanner } = params;

  const activePlotFocus = useGameStore((s) => s.activePlotFocus);
  const setGameMode = useGameStore((s) => s.setGameMode);
  const setGameState = useGameStore((s) => s.setGameState);
  const setCompletedContractIds = useGameStore((s) => s.setCompletedContractIds);
  const setWalkMode = useGameStore((s) => s.setWalkMode);
  const setActivePlotFocus = useGameStore((s) => s.setActivePlotFocus);
  const bumpFocusTrigger = useGameStore((s) => s.bumpFocusTrigger);
  const setMovingPlacementId = useGameStore((s) => s.setMovingPlacementId);
  const setHistoryCount = useGameStore((s) => s.setHistoryCount);
  const setRedoCount = useGameStore((s) => s.setRedoCount);
  const setIncomeProgress = useGameStore((s) => s.setIncomeProgress);

  const historyStackRef = useRef<ActionHistoryEntry[]>([]);
  const redoStackRef = useRef<ActionHistoryEntry[]>([]);
  const placementSeqRef = useRef(1);

  const clearRedoStack = useCallback(() => {
    if (redoStackRef.current.length > 0) {
      redoStackRef.current = [];
      setRedoCount(0);
    }
  }, [setRedoCount]);

  const clearActionHistory = useCallback(() => {
    if (historyStackRef.current.length > 0) {
      historyStackRef.current = [];
      setHistoryCount(0);
    }
    clearRedoStack();
  }, [clearRedoStack, setHistoryCount]);

  const handleAttemptPlaceSandbox = useCallback(
    (target: SandboxTarget) => {
      const store = useGameStore.getState();
      const targetPlot = getPlotIdForCoord(target.gx, target.gz);
      if (
        targetPlot &&
        !isPlotUnlockedForMode(targetPlot, villageStatsRef.current.rank.level, store.gameMode)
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
        const rng = createRng(prev.simSeed);
        const token = rng.nextInt(999999).toString(36);
        const seq = placementSeqRef.current++;
        const placement: SandboxPlacement = {
          id: `sb_${seq}_${token}`,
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
          simSeed: rng.state(),
          budget: prev.budget - def.cost,
          sandboxPlacements: [...prev.sandboxPlacements, placement],
        };
      });
      if (placedOk) {
        historyStackRef.current = pushCappedHistory(
          historyStackRef.current,
          { kind: 'place', placement: placedOk },
          MAX_HISTORY_ENTRIES,
        );
        setHistoryCount(historyStackRef.current.length);
        clearRedoStack();
      }
    },
    [clearRedoStack, setGameState, setHistoryCount, showBanner, villageStatsRef],
  );

  const handleAttemptBatchPlace = useCallback(
    (
      entries: Array<{ partType: PartType; target: SandboxTarget; style?: ExteriorStyleId }>,
      label = 'Batch placement',
    ) => {
      if (entries.length === 0) return;
      const store = useGameStore.getState();
      const allowedEntries = entries.filter((entry) => {
        const plot = getPlotIdForCoord(entry.target.gx, entry.target.gz);
        return !plot || isPlotUnlockedForMode(plot, villageStatsRef.current.rank.level, store.gameMode);
      });
      if (allowedEntries.length === 0) {
        constructionAudio.playBlocked();
        showBanner('Target district is locked — raise Village Rank to build here.', 'warn', 2400);
        return;
      }

      let placedItems: SandboxPlacement[] = [];
      let skipped = 0;
      let spent = 0;

      setGameState((prev) => {
        const res = simulateBatchPlacement(prev, allowedEntries);
        placedItems = res.placed;
        skipped = res.skippedCount + (entries.length - allowedEntries.length);
        spent = res.totalCost;
        if (res.placed.length === 0) {
          return prev;
        }
        return res.nextState;
      });

      if (placedItems.length > 0) {
        historyStackRef.current = pushCappedHistory(
          historyStackRef.current,
          placedItems.length === 1
            ? { kind: 'place', placement: placedItems[0] }
            : { kind: 'batch', placements: placedItems },
          MAX_HISTORY_ENTRIES,
        );
        setHistoryCount(historyStackRef.current.length);
        clearRedoStack();
        constructionAudio.playPhaseComplete();
        showBanner(
          `${label}: placed ${placedItems.length} part${placedItems.length > 1 ? 's' : ''} (-$${spent.toLocaleString()})${
            skipped > 0 ? ` · ${skipped} skipped` : ''
          }`,
          'success',
          2600,
        );
      } else {
        constructionAudio.playBlocked();
        showBanner('No valid tiles in selection (check support or budget).', 'warn', 2400);
      }
    },
    [clearRedoStack, setGameState, setHistoryCount, showBanner, villageStatsRef],
  );

  const handleSelectMoveTarget = useCallback(
    (placementId: string) => {
      const found = useGameStore
        .getState()
        .gameState.sandboxPlacements.find((p) => p.id === placementId);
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
    [setGameState, setMovingPlacementId, showBanner],
  );

  const handleAttemptCompleteMove = useCallback(
    (placementId: string, target: SandboxTarget) => {
      const store = useGameStore.getState();
      const targetPlot = getPlotIdForCoord(target.gx, target.gz);
      if (
        targetPlot &&
        !isPlotUnlockedForMode(targetPlot, villageStatsRef.current.rank.level, store.gameMode)
      ) {
        constructionAudio.playBlocked();
        showBanner(
          `Reach ${getPlotRequiredRankTitle(targetPlot)} rank to unlock ${PLOT_CONFIGS[targetPlot].label}!`,
          'warn',
          2600,
        );
        return;
      }

      const result = moveSandboxPlacement(store.gameState, placementId, target);
      if (!result.ok || !result.moved || !result.previous) {
        constructionAudio.playBlocked();
        setGameState(result.nextState);
        showBanner(result.reason || 'Cannot move object here.', 'warn');
        return;
      }
      setGameState(result.nextState);
      setMovingPlacementId(null);
      historyStackRef.current = pushCappedHistory(
        historyStackRef.current,
        { kind: 'move', before: result.previous, after: result.moved },
        MAX_HISTORY_ENTRIES,
      );
      setHistoryCount(historyStackRef.current.length);
      clearRedoStack();
      constructionAudio.playPlacement(result.moved.partType);
      showBanner(`Moved ${PART_DEFINITIONS[result.moved.partType].name}.`, 'success', 2000);
    },
    [clearRedoStack, setGameState, setHistoryCount, setMovingPlacementId, showBanner, villageStatsRef],
  );

  const handleCancelMove = useCallback(() => {
    setMovingPlacementId(null);
    showBanner('Move cancelled — object kept in place.', 'info', 1800);
  }, [setMovingPlacementId, showBanner]);

  const handleAttemptDemolishSandbox = useCallback(
    (placementId: string) => {
      clearRedoStack();
      const initialTarget = useGameStore
        .getState()
        .gameState.sandboxPlacements.find((p) => p.id === placementId);
      let cascadeRemoved: SandboxPlacement[] = [];
      let cascadeRefund = 0;
      const rootPartType: PartType | null = initialTarget ? initialTarget.partType : null;

      setGameState((prev) => {
        const target = prev.sandboxPlacements.find((p) => p.id === placementId);
        if (!target) return prev;
        const cascade = collectDemolishCascade(prev.sandboxPlacements, placementId);
        cascadeRemoved = cascade.removedPlacements;
        cascadeRefund = cascade.totalRefund;
        const removedSet = new Set(cascade.removedIds);
        constructionAudio.playDemolish();
        return {
          ...prev,
          budget: prev.budget + cascade.totalRefund,
          sandboxPlacements: prev.sandboxPlacements.filter((p) => !removedSet.has(p.id)),
        };
      });

      if (cascadeRemoved.length > 0) {
        const removedIds = new Set(cascadeRemoved.map((p) => p.id));
        if (movingPlacementIdRefCheck(removedIds)) {
          setMovingPlacementId(null);
        }
        historyStackRef.current = pushCappedHistory(
          historyStackRef.current,
          { kind: 'demolish_cascade', placements: cascadeRemoved, refund: cascadeRefund },
          MAX_HISTORY_ENTRIES,
        );
        setHistoryCount(historyStackRef.current.length);
        if (cascadeRemoved.length > 1 && rootPartType) {
          showBanner(
            `Demolished ${PART_DEFINITIONS[rootPartType].name} + ${cascadeRemoved.length - 1} dependent part${
              cascadeRemoved.length > 2 ? 's' : ''
            } (+$${cascadeRefund.toLocaleString()})`,
            'info',
            2600,
          );
        }
      }
    },
    [clearRedoStack, setGameState, setHistoryCount, setMovingPlacementId, showBanner],
  );

  const handleUndoSandbox = useCallback(() => {
    const latest = useGameStore.getState().gameState;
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
          redoStackRef.current = pushCappedHistory(
            redoStackRef.current,
            entry,
            MAX_HISTORY_ENTRIES,
          );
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

      if (entry.kind === 'batch') {
        const idSet = new Set(entry.placements.map((p) => p.id));
        let refund = 0;
        for (const p of latest.sandboxPlacements) {
          if (idSet.has(p.id)) refund += PART_DEFINITIONS[p.partType].cost;
        }
        setGameState((prev) => ({
          ...prev,
          budget: prev.budget + refund,
          sandboxPlacements: prev.sandboxPlacements.filter((p) => !idSet.has(p.id)),
        }));
        redoStackRef.current = pushCappedHistory(
          redoStackRef.current,
          entry,
          MAX_HISTORY_ENTRIES,
        );
        setRedoCount(redoStackRef.current.length);
        constructionAudio.playDemolish();
        showBanner(
          `Undid batch (${entry.placements.length} parts, +$${refund.toLocaleString()})`,
          'info',
          2000,
        );
        return;
      }

      if (entry.kind === 'demolish_cascade') {
        setGameState((prev) => {
          const existingIds = new Set(prev.sandboxPlacements.map((p) => p.id));
          const toRestore = entry.placements.filter((p) => !existingIds.has(p.id));
          return {
            ...prev,
            budget: Math.max(0, prev.budget - entry.refund),
            sandboxPlacements: [...prev.sandboxPlacements, ...toRestore],
          };
        });
        redoStackRef.current = pushCappedHistory(
          redoStackRef.current,
          entry,
          MAX_HISTORY_ENTRIES,
        );
        setRedoCount(redoStackRef.current.length);
        constructionAudio.playPhaseComplete();
        showBanner(
          `Restored ${entry.placements.length} demolished part${entry.placements.length > 1 ? 's' : ''}`,
          'info',
          2000,
        );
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
        redoStackRef.current = pushCappedHistory(
          redoStackRef.current,
          { kind: 'place', placement: target },
          MAX_HISTORY_ENTRIES,
        );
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
    redoStackRef.current = pushCappedHistory(
      redoStackRef.current,
      { kind: 'place', placement: removed },
      MAX_HISTORY_ENTRIES,
    );
    setRedoCount(redoStackRef.current.length);
    setGameState(nextState);
    constructionAudio.playDemolish();
    showBanner(
      `Undid ${PART_DEFINITIONS[removed.partType].name} (+$${PART_DEFINITIONS[removed.partType].cost.toLocaleString()})`,
      'info',
      1800,
    );
  }, [setGameState, setHistoryCount, setMovingPlacementId, setRedoCount, showBanner]);

  const handleRedoSandbox = useCallback(() => {
    const stack = redoStackRef.current;
    if (stack.length === 0) return;
    const entry = stack[stack.length - 1];
    const latest = useGameStore.getState().gameState;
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
      historyStackRef.current = pushCappedHistory(
        historyStackRef.current,
        entry,
        MAX_HISTORY_ENTRIES,
      );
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

    if (entry.kind === 'batch') {
      const totalCost = entry.placements.reduce(
        (sum, p) => sum + PART_DEFINITIONS[p.partType].cost,
        0,
      );
      if (latest.budget < totalCost) {
        constructionAudio.playBlocked();
        showBanner('Not enough budget to redo batch placement.', 'warn');
        return;
      }
      redoStackRef.current = stack.slice(0, -1);
      setRedoCount(redoStackRef.current.length);
      historyStackRef.current = pushCappedHistory(
        historyStackRef.current,
        entry,
        MAX_HISTORY_ENTRIES,
      );
      setHistoryCount(historyStackRef.current.length);
      setGameState((prev) => {
        const existingIds = new Set(prev.sandboxPlacements.map((p) => p.id));
        const restored = entry.placements.filter((p) => !existingIds.has(p.id));
        return {
          ...prev,
          budget: prev.budget - totalCost,
          sandboxPlacements: [...prev.sandboxPlacements, ...restored],
        };
      });
      constructionAudio.playPhaseComplete();
      showBanner(`Redid batch (${entry.placements.length} parts)`, 'info', 1800);
      return;
    }

    if (entry.kind === 'demolish_cascade') {
      redoStackRef.current = stack.slice(0, -1);
      setRedoCount(redoStackRef.current.length);
      historyStackRef.current = pushCappedHistory(
        historyStackRef.current,
        entry,
        MAX_HISTORY_ENTRIES,
      );
      setHistoryCount(historyStackRef.current.length);
      const removedIds = new Set(entry.placements.map((p) => p.id));
      setGameState((prev) => ({
        ...prev,
        budget: prev.budget + entry.refund,
        sandboxPlacements: prev.sandboxPlacements.filter((p) => !removedIds.has(p.id)),
      }));
      constructionAudio.playDemolish();
      showBanner(`Redid demolish (${entry.placements.length} parts)`, 'info', 1800);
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
    historyStackRef.current = pushCappedHistory(
      historyStackRef.current,
      entry,
      MAX_HISTORY_ENTRIES,
    );
    setHistoryCount(historyStackRef.current.length);
    setGameState(nextState);
    constructionAudio.playPlacement(candidate.partType);
    showBanner(`Redid ${PART_DEFINITIONS[candidate.partType].name}`, 'info', 1800);
  }, [setGameState, setHistoryCount, setMovingPlacementId, setRedoCount, showBanner]);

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
    [setGameState, showBanner],
  );

  const handleSelectPlotFocus = useCallback(
    (plotFocus: PlotFocusId) => {
      setWalkMode(false);
      setActivePlotFocus(plotFocus);
      bumpFocusTrigger();
      if (plotFocus === 'all') {
        showBanner('Village Overview — view all districts, streets, and landmarks.', 'info', 2200);
        return;
      }
      const unlocked = isPlotUnlockedForMode(
        plotFocus,
        villageStatsRef.current.rank.level,
        useGameStore.getState().gameMode,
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
    [bumpFocusTrigger, setActivePlotFocus, setWalkMode, showBanner, villageStatsRef],
  );

  const handleApplySandboxPreset = useCallback(
    (preset: SandboxPresetId) => {
      const store = useGameStore.getState();
      const prevState = store.gameState;
      const mode = store.gameMode;
      const plotFocus = store.activePlotFocus;
      recordAnalyticsEvent('preset_applied', { preset });
      clearActionHistory();
      setMovingPlacementId(null);

      if (preset === 'empty') {
        const resetBudget = mode === 'sandbox' ? SANDBOX_BUDGET : CAREER_STARTING_BUDGET;
        setCompletedContractIds([]);
        prevRankLevelRef.current = 1;
        simRuntimeRef.current.incomeTimer = 0;
        simRuntimeRef.current.incomeCycleCount = 0;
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

      if (preset === 'hamlet' || preset === 'stress1000') {
        setWalkMode(false);
        setActivePlotFocus('all');
        bumpFocusTrigger();
        const generated = applyPresetToPlot([], preset, 'center', prevState.selectedStyle);
        const needsSandbox = mode === 'career' && generated.spentBudget > CAREER_STARTING_BUDGET;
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
          preset === 'stress1000'
            ? `1,000-Part Village Stress Test Loaded (${generated.placements.length} parts across 6 districts).`
            : needsSandbox
              ? 'Starter Village Built (Free Sandbox $5M enabled) — Homes, Plaza, Bakery & Villagers are live!'
              : 'Starter Village Built! Homes, Town Square, Bakery, Market Row, Barn & Villagers are live.',
          'success',
          3600,
        );
        return;
      }

      let targetPlot: PlotId = plotFocus === 'all' ? 'center' : plotFocus;
      if (plotFocus === 'all') {
        if (preset === 'market_plaza') {
          const civicPlots: PlotId[] = ['town_square', 'market_row', 'north_west', 'center'];
          const openCivic = civicPlots.find((pid) => {
            if (!isPlotUnlockedForMode(pid, villageStatsRef.current.rank.level, mode)) {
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
            if (!isPlotUnlockedForMode(pid, villageStatsRef.current.rank.level, mode)) {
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
        mode === 'career' &&
        !isPlotUnlockedForMode(targetPlot, villageStatsRef.current.rank.level, mode)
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
      if (mode === 'career' && nextBudget < 0) {
        setGameMode('sandbox');
        switchedToSandbox = true;
        nextBudget = Math.max(0, SANDBOX_BUDGET - spentBudget);
      } else if (mode === 'sandbox') {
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
        plotFocus === 'all'
          ? preset === 'market_plaza'
            ? 'Village Plaza'
            : 'next open district'
          : PLOT_CONFIGS[plotFocus].label;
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
    [
      bumpFocusTrigger,
      clearActionHistory,
      prevRankLevelRef,
      setActivePlotFocus,
      setCompletedContractIds,
      setGameMode,
      setGameState,
      setIncomeProgress,
      setMovingPlacementId,
      setWalkMode,
      showBanner,
      simRuntimeRef,
      villageStatsRef,
    ],
  );

  const handleSelectPhase = useCallback(
    (phase: PhaseId) => {
      setMovingPlacementId(null);
      setGameState((prev) => {
        const firstPart = getPhaseParts(phase)[0];
        return {
          ...prev,
          currentPhase: phase,
          selectedTool: firstPart ? firstPart.type : prev.selectedTool,
        };
      });
    },
    [setGameState, setMovingPlacementId],
  );

  const handleSelectTool = useCallback(
    (tool: ActiveTool) => {
      setMovingPlacementId(null);
      setGameState((prev) => {
        if (tool === 'move' && prev.selectedTool === 'move') {
          const fallback = getPhaseParts(prev.currentPhase)[0]?.type ?? 'foundation_slab';
          return { ...prev, selectedTool: fallback };
        }
        return { ...prev, selectedTool: tool };
      });
    },
    [setGameState, setMovingPlacementId],
  );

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
        showBanner(
          `Restyled ${repaintedCount} parts on ${scopeLabel} to ${styleLabel}.`,
          'success',
          2000,
        );
      }
    },
    [activePlotFocus, setGameState, showBanner],
  );

  const handleRotateTool = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      rotationSteps: (prev.rotationSteps + 1) % 4,
    }));
  }, [setGameState]);

  return {
    clearActionHistory,
    handleAttemptPlaceSandbox,
    handleAttemptBatchPlace,
    handleSelectMoveTarget,
    handleAttemptCompleteMove,
    handleCancelMove,
    handleAttemptDemolishSandbox,
    handleUndoSandbox,
    handleRedoSandbox,
    handleSelectStory,
    handleSelectPlotFocus,
    handleApplySandboxPreset,
    handleSelectPhase,
    handleSelectTool,
    handleSelectStyle,
    handleRotateTool,
  };
}

function movingPlacementIdRefCheck(removedIds: Set<string>): boolean {
  const cur = useGameStore.getState().movingPlacementId;
  return Boolean(cur && removedIds.has(cur));
}
