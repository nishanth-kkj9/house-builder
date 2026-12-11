import { applyPresetToPlot, createSandboxPreset } from '../src/game/presets';
import { getSeasonForDay } from '../src/game/seasons';
import {
  advanceSimulationFixedStep,
  createInitialSimRuntimeState,
} from '../src/game/simEngine';
import {
  CAREER_STARTING_BUDGET,
  computeVillageSimulation,
  evaluateVillageContracts,
} from '../src/game/villageGameplay';
import type { SandboxPlacement } from '../src/game/catalogTypes';

interface StrategyResult {
  name: string;
  finalBudget: number;
  finalScore: number;
  rankTitle: string;
  population: number;
  incomePerCycle: number;
  contractsDone: number;
  totalContracts: number;
  dayReachedCharterTown: number | null;
  minBudget: number;
}

function runStrategy(
  name: string,
  buildSchedule: Array<{ day: number; preset: 'cottage' | 'l_villa' | 'market_plaza' | 'townhouse' | 'manor' | 'farmstead'; plot: 'center' | 'town_square' | 'west' | 'market_row' | 'east' | 'north_west' }>,
): StrategyResult {
  let placements: SandboxPlacement[] = [];
  let budget = CAREER_STARTING_BUDGET;
  let minBudget = budget;
  let completedIds: string[] = [];
  let dayReachedCharterTown: number | null = null;
  let sim = createInitialSimRuntimeState({ simSeed: 20261209, autoCycleSky: true });
  let acc = 0;

  // 1 village day in autoCycleSky = 3 * 20s = 60s. Simulate 30 days = 1800s in 1s increments.
  const SECONDS_PER_DAY = 60;
  const TOTAL_DAYS = 30;

  for (let day = 1; day <= TOTAL_DAYS; day++) {
    for (const step of buildSchedule) {
      if (step.day === day) {
        const res = applyPresetToPlot(placements, step.preset, step.plot, 'linen');
        const nextPlacements = res.placements;
        const addedCost = Math.max(
          0,
          nextPlacements.length > placements.length
            ? createSandboxPreset(step.preset, step.plot, 'linen').spentBudget
            : 0,
        );
        if (budget >= addedCost) {
          placements = nextPlacements;
          budget -= addedCost;
          minBudget = Math.min(minBudget, budget);
        }
      }
    }

    const season = getSeasonForDay(day);
    const stats = computeVillageSimulation(placements, sim.activeBuff, {
      isStorm: sim.stormRemainingSec > 0,
      winterUpkeepMultiplier: season.winterUpkeepMultiplier,
    });

    const contractEval = evaluateVillageContracts(stats, completedIds);
    if (contractEval.newlyCompleted.length > 0) {
      completedIds = Array.from(
        new Set([...completedIds, ...contractEval.newlyCompleted.map((c) => c.id)]),
      );
      budget += contractEval.rewardEarned;
    }

    if (dayReachedCharterTown === null && stats.rank.level >= 5) {
      dayReachedCharterTown = day;
    }

    for (let s = 0; s < SECONDS_PER_DAY; s++) {
      const stepped = advanceSimulationFixedStep(sim, acc, 1.0, {
        gameMode: 'career',
        population: stats.population,
        incomePerCycle: stats.incomePerCycle,
        bakeryCount: stats.bakeryCount,
        stallCount: stats.stallCount,
        hasActiveFire: false,
      });
      sim = stepped.sim;
      acc = stepped.accumulatorSec;
      budget += stepped.effects.budgetDelta;
      if (sim.pendingDispatch) {
        // Choose positive treasury or affordable festival
        const opt =
          sim.pendingDispatch.optionA.cashDelta >= 0 || budget >= Math.abs(sim.pendingDispatch.optionA.cashDelta)
            ? sim.pendingDispatch.optionA
            : sim.pendingDispatch.optionB;
        budget = Math.max(0, budget + opt.cashDelta);
        if (opt.buff) {
          sim.activeBuff = {
            id: opt.buff.id,
            label: opt.buff.label,
            incomeMultiplier: opt.buff.incomeMultiplier,
            happinessBonus: opt.buff.happinessBonus,
            remainingSeconds: opt.buff.durationSeconds,
          };
          sim.buffTimerSec = 0;
        }
        sim.pendingDispatch = null;
      }
    }
  }

  const finalStats = computeVillageSimulation(placements, sim.activeBuff);
  const finalContracts = evaluateVillageContracts(finalStats, completedIds);
  return {
    name,
    finalBudget: Math.round(budget),
    finalScore: finalStats.score,
    rankTitle: finalStats.rank.title,
    population: finalStats.population,
    incomePerCycle: finalStats.incomePerCycle,
    contractsDone: finalContracts.completedCount,
    totalContracts: finalContracts.contracts.length,
    dayReachedCharterTown,
    minBudget: Math.round(minBudget),
  };
}

const results: StrategyResult[] = [
  runStrategy('1. Passive Homestead (Slow)', [
    { day: 1, preset: 'cottage', plot: 'center' },
    { day: 6, preset: 'farmstead', plot: 'north_west' },
  ]),
  runStrategy('2. Aggressive Housing (Residential)', [
    { day: 1, preset: 'cottage', plot: 'center' },
    { day: 3, preset: 'l_villa', plot: 'west' },
    { day: 8, preset: 'townhouse', plot: 'east' },
    { day: 14, preset: 'manor', plot: 'north_west' },
  ]),
  runStrategy('3. Commercial & Synergy Rush', [
    { day: 1, preset: 'cottage', plot: 'center' },
    { day: 2, preset: 'market_plaza', plot: 'town_square' },
    { day: 6, preset: 'l_villa', plot: 'west' },
    { day: 10, preset: 'farmstead', plot: 'north_west' },
    { day: 14, preset: 'townhouse', plot: 'east' },
  ]),
];

console.log(JSON.stringify(results, null, 2));
