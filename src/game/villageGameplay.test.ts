import assert from 'node:assert/strict';
import test from 'node:test';
import { applyPresetToPlot } from './constructionRules';
import {
  CAREER_STARTING_BUDGET,
  MAYOR_DISPATCH_EVENTS,
  computeVillageRank,
  computeVillageSimulation,
  evaluatePlacementSynergy,
  evaluateVillageContracts,
  getPlotIdForCoord,
  getPlotRequiredRankLevel,
  isPlotUnlockedForMode,
  pickCitizenThought,
} from './villageGameplay';

test('empty village has zero population, zero income, zero needs, and Open Clearing rank', () => {
  const stats = computeVillageSimulation([]);
  assert.equal(stats.population, 0);
  assert.equal(stats.grossIncomePerCycle, 0);
  assert.equal(stats.upkeepPerCycle, 0);
  assert.equal(stats.incomePerCycle, 0);
  assert.equal(stats.ambientWalkerCount, 0);
  assert.equal(stats.synergyIncomeBonus, 0);
  assert.equal(stats.needs.shelter, 0);
  assert.equal(stats.topDemand, null);
  assert.equal(stats.rank.level, 1);
  assert.equal(stats.rank.title, 'Open Clearing');

  const evalResult = evaluateVillageContracts(stats, []);
  assert.equal(evalResult.completedCount, 0);
  assert.equal(evalResult.newlyCompleted.length, 0);
  assert.equal(evalResult.activeContract?.id, 'break_ground');
});

test('cottage starter fits within Career starting budget and completes Break Ground contract', () => {
  const cottage = applyPresetToPlot([], 'cottage', 'center');
  assert.ok(cottage.spentBudget < CAREER_STARTING_BUDGET);

  const stats = computeVillageSimulation(cottage.placements);
  assert.ok(stats.slabCount >= 4);
  assert.ok(stats.wallCount >= 4);
  assert.ok(stats.population > 0);
  assert.ok(stats.grossIncomePerCycle > stats.upkeepPerCycle);
  assert.ok(stats.incomePerCycle >= 450);
  assert.ok(stats.happiness >= 45 && stats.happiness <= 100);
  assert.ok(stats.ambientWalkerCount >= 1 && stats.ambientWalkerCount <= 6);
  assert.ok(stats.needs.shelter > stats.needs.commerce);
  assert.ok(typeof stats.topDemand === 'string' && stats.topDemand.length > 0);

  const firstEval = evaluateVillageContracts(stats, []);
  assert.ok(firstEval.newlyCompleted.some((c) => c.id === 'break_ground'));
  assert.ok(firstEval.rewardEarned >= 12000);

  // Re-evaluating with completed IDs must not double-pay rewards
  const alreadyCompletedIds = firstEval.contracts
    .filter((c) => c.completed)
    .map((c) => c.id);
  const secondEval = evaluateVillageContracts(stats, alreadyCompletedIds);
  assert.equal(secondEval.newlyCompleted.length, 0);
  assert.equal(secondEval.rewardEarned, 0);
});

test('evaluatePlacementSynergy rewards placing shops/fountains near homes and stays 0 when isolated', () => {
  const cottage = applyPresetToPlot([], 'cottage', 'center');
  // Near Center cottage (gx: 0..2, gz: 0..2) -> Bakery at (3, 1) is within 6.5 tiles
  const nearbyBakery = evaluatePlacementSynergy(cottage.placements, 'bakery_cafe', 3, 1);
  assert.ok(nearbyBakery.auraRadiusTiles > 6);
  assert.ok(nearbyBakery.links >= 1);
  assert.ok(nearbyBakery.incomeBonus >= 160);
  assert.ok(nearbyBakery.summary && nearbyBakery.summary.includes('Boosts'));

  // Far away at Manor NW (-12, -10) -> distance > 12 tiles, zero nearby homes
  const farBakery = evaluatePlacementSynergy(cottage.placements, 'bakery_cafe', -12, -10);
  assert.equal(farBakery.links, 0);
  assert.equal(farBakery.incomeBonus, 0);
  assert.equal(farBakery.summary, null);
});

test('hamlet village preset generates thriving population, spatial synergy, high needs, and Grand Charter', () => {
  const hamlet = applyPresetToPlot([], 'hamlet', 'center');
  const stats = computeVillageSimulation(hamlet.placements);

  assert.ok(stats.houseCount >= 3);
  assert.ok(stats.civicCount >= 5);
  assert.ok(stats.population >= 25);
  assert.ok(stats.happiness >= 80 && stats.happiness <= 100);
  assert.ok(stats.synergyIncomeBonus > 200);
  assert.ok(stats.synergyLinksCount >= 4);
  assert.ok(stats.needs.shelter >= 75);
  assert.ok(stats.needs.commerce >= 75);
  assert.ok(stats.needs.nature >= 70);
  assert.ok(stats.needs.civic >= 75);
  assert.ok(stats.upkeepPerCycle > 100);
  assert.equal(stats.incomePerCycle, Math.max(250, stats.grossIncomePerCycle - stats.upkeepPerCycle));
  assert.ok(stats.incomePerCycle > 3500);
  assert.equal(stats.ambientWalkerCount, 24);
  assert.ok(stats.rank.level >= 4);

  const evalResult = evaluateVillageContracts(stats, []);
  assert.ok(evalResult.completedCount >= 6);
  assert.equal(
    evalResult.contracts.find((c) => c.id === 'grand_charter')?.completed,
    true,
  );
});

test('active Mayor buff amplifies gross/net income and happiness', () => {
  const cottage = applyPresetToPlot([], 'cottage', 'center');
  const baseline = computeVillageSimulation(cottage.placements, null);
  const buffSpec = MAYOR_DISPATCH_EVENTS[0].optionA.buff!;
  const boosted = computeVillageSimulation(cottage.placements, {
    id: buffSpec.id,
    label: buffSpec.label,
    incomeMultiplier: buffSpec.incomeMultiplier,
    happinessBonus: buffSpec.happinessBonus,
    remainingSeconds: buffSpec.durationSeconds,
  });

  assert.ok(boosted.grossIncomePerCycle > baseline.grossIncomePerCycle);
  assert.ok(boosted.incomePerCycle > baseline.incomePerCycle);
  assert.ok(boosted.happiness >= baseline.happiness);
});

test('district unlocks gate Career districts by rank while Sandbox unlocks all districts', () => {
  assert.equal(getPlotIdForCoord(0, 0), 'center');
  assert.equal(getPlotIdForCoord(-6, 1), 'west');
  assert.equal(getPlotIdForCoord(9, -8), 'market_row');
  assert.equal(getPlotIdForCoord(0, -14), null);

  assert.equal(getPlotRequiredRankLevel('center'), 1);
  assert.equal(getPlotRequiredRankLevel('west'), 2);
  assert.equal(getPlotRequiredRankLevel('east'), 3);

  // Career rank 1: Center & Town Sq open, West & East locked
  assert.equal(isPlotUnlockedForMode('center', 1, 'career'), true);
  assert.equal(isPlotUnlockedForMode('town_square', 1, 'career'), true);
  assert.equal(isPlotUnlockedForMode('west', 1, 'career'), false);
  assert.equal(isPlotUnlockedForMode('market_row', 1, 'career'), false);
  assert.equal(isPlotUnlockedForMode('east', 1, 'career'), false);

  // Career rank 2 unlocks West & Market; rank 3 unlocks East & Manor NW
  assert.equal(isPlotUnlockedForMode('west', 2, 'career'), true);
  assert.equal(isPlotUnlockedForMode('market_row', 2, 'career'), true);
  assert.equal(isPlotUnlockedForMode('east', 2, 'career'), false);
  assert.equal(isPlotUnlockedForMode('east', 3, 'career'), true);
  assert.equal(isPlotUnlockedForMode('north_west', 3, 'career'), true);

  // Sandbox mode unlocks all districts immediately at rank 1
  assert.equal(isPlotUnlockedForMode('east', 1, 'sandbox'), true);
  assert.equal(isPlotUnlockedForMode('north_west', 1, 'sandbox'), true);
});

test('pickCitizenThought returns context-sensitive villager dialogue', () => {
  const hamlet = applyPresetToPlot([], 'hamlet', 'center');
  const stats = computeVillageSimulation(hamlet.placements);
  const thought = pickCitizenThought(stats, 0);
  assert.ok(thought.length > 8);
});

test('computeVillageRank advances cleanly across all thresholds', () => {
  assert.equal(computeVillageRank(0).title, 'Open Clearing');
  assert.equal(computeVillageRank(100).title, 'Homestead');
  assert.equal(computeVillageRank(300).title, 'Timber Hamlet');
  assert.equal(computeVillageRank(650).title, 'Market Crossing');
  assert.equal(computeVillageRank(1150).title, 'Charter Town');
  assert.equal(computeVillageRank(1850).title, 'Grand Village');
  assert.equal(computeVillageRank(2500).nextTitle, null);
});

test('new realistic objects contribute commerce, civic, nature, and interior synergy rewards', () => {
  const cottage = applyPresetToPlot([], 'cottage', 'center');
  const baseStats = computeVillageSimulation(cottage.placements);

  const storeSyn = evaluatePlacementSynergy(cottage.placements, 'corner_general_store', 3, 1);
  assert.ok(storeSyn.links >= 1);
  assert.ok(storeSyn.incomeBonus >= 150);

  const windmillSyn = evaluatePlacementSynergy(cottage.placements, 'village_windmill', 3, 1);
  assert.ok(windmillSyn.links >= 1);
  assert.ok(windmillSyn.incomeBonus >= 120);

  const playgroundSyn = evaluatePlacementSynergy(cottage.placements, 'village_playground', 3, 1);
  assert.ok(playgroundSyn.links >= 1);
  assert.ok(playgroundSyn.incomeBonus >= 80);

  const transitSyn = evaluatePlacementSynergy(cottage.placements, 'transit_bike_shelter', 3, 1);
  assert.ok(transitSyn.links >= 1);
  assert.ok(transitSyn.incomeBonus >= 70);

  const enrichedPlacements = [
    ...cottage.placements,
    {
      id: 'piano_test',
      partType: 'grand_piano' as const,
      gx: 1,
      gz: 0,
      rotY: 0,
      worldX: 0,
      worldY: 0.315,
      worldZ: 0,
      story: 1,
    },
    {
      id: 'greenhouse_test',
      partType: 'glass_greenhouse' as const,
      gx: 4,
      gz: 2,
      rotY: 0,
      worldX: 5,
      worldY: 0,
      worldZ: 2,
      story: 1,
    },
    {
      id: 'store_test',
      partType: 'corner_general_store' as const,
      gx: 3,
      gz: 1,
      rotY: 0,
      worldX: 3,
      worldY: 0,
      worldZ: 0,
      story: 1,
    },
    {
      id: 'windmill_test',
      partType: 'village_windmill' as const,
      gx: 3,
      gz: 2,
      rotY: 0,
      worldX: 3,
      worldY: 0,
      worldZ: 2,
      story: 1,
    },
  ];
  const enrichedStats = computeVillageSimulation(enrichedPlacements);
  assert.ok(enrichedStats.incomePerCycle > baseStats.incomePerCycle);
  assert.ok(enrichedStats.needs.commerce > baseStats.needs.commerce);
  assert.ok(enrichedStats.needs.civic > baseStats.needs.civic);
  assert.ok(enrichedStats.needs.nature > baseStats.needs.nature);
  assert.ok(enrichedStats.population > baseStats.population);
});

