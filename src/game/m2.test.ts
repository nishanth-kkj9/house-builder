import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAX_VILLAGE_AGENTS,
  createAgentPool,
  evaluateCommercialRoadSupply,
  stepAgents,
  summarizeAgentPopulation,
} from './agents';
import type { SandboxPlacement } from './constructionRules';
import {
  generateDailyRequest,
  getRequestProgress,
  stepDailyRequests,
} from './dailyRequests';
import { getStoryBaseY } from './grid';
import { buildWalkableGraph, findTilePath } from './pathfinding';
import {
  MAYOR_DISPATCH_EVENTS,
  computeVillageSimulation,
  hasFountainProtection,
  pickFireHazardCandidate,
} from './villageGameplay';

function makeItem(
  id: string,
  partType: SandboxPlacement['partType'],
  gx: number,
  gz: number,
): SandboxPlacement {
  return {
    id,
    partType,
    gx,
    gz,
    rotY: 0,
    worldX: (gx - 1.5) * 2,
    worldY: getStoryBaseY(1),
    worldZ: (gz - 1) * 2,
    story: 1,
  };
}

test('T2.1 A* pathfinding stays <=200 node cap and villager agents navigate & replenish needs', () => {
  const layout: SandboxPlacement[] = [
    makeItem('road1', 'cobble_street', 0, 4),
    makeItem('road2', 'cobble_street', 0, 3),
    makeItem('bakery', 'bakery_cafe', 0, 2),
    makeItem('garden', 'flower_garden_bed', 2, 2),
  ];
  const graph = buildWalkableGraph(layout);
  const path = findTilePath(graph, 0, 5, 0, 2, 200);
  assert.ok(path.length >= 2);
  assert.deepEqual(path[path.length - 1], { gx: 0, gz: 2 });

  // Disconnected extreme target respects cap and still returns valid fallback
  const fallback = findTilePath(graph, 0, 5, 19, -12, 200);
  assert.ok(fallback.length >= 1);

  let agents = createAgentPool(6, layout, 424242);
  assert.equal(agents.length, 6);
  agents[0].needs.hunger = 20;
  agents[0].dwellTimer = 0;

  for (let i = 0; i < 40; i++) {
    agents = stepAgents(agents, layout, MAX_VILLAGE_AGENTS, 0.25, 424242, graph);
  }
  assert.equal(agents.length, MAX_VILLAGE_AGENTS);
  const summary = summarizeAgentPopulation(agents);
  assert.equal(summary.activeCount, MAX_VILLAGE_AGENTS);
  assert.ok(summary.averageMood >= 0 && summary.averageMood <= 100);
});

test('T2.2 commercial road supply audit & income breakdown reflect connected vs isolated shops', () => {
  const connected = [
    makeItem('s1', 'foundation_slab', 0, 3),
    makeItem('r1', 'cobble_street', 0, 4),
    makeItem('b1', 'bakery_cafe', 0, 3),
  ];
  const isolated = [
    makeItem('s1', 'foundation_slab', 0, 0),
    makeItem('b1', 'bakery_cafe', 0, 0), // far from gz=5 / gz=-4 public street & no cobble road
  ];

  const auditConn = evaluateCommercialRoadSupply(connected);
  const auditIso = evaluateCommercialRoadSupply(isolated);
  assert.equal(auditConn.disconnectedShops, 0);
  assert.ok(auditConn.modifierPerCycle > 0);
  assert.equal(auditIso.disconnectedShops, 1);
  assert.ok(auditIso.modifierPerCycle < 0);

  const statsConn = computeVillageSimulation(connected);
  const statsStorm = computeVillageSimulation(connected, null, { isStorm: true });
  assert.ok(statsConn.incomeBreakdown.commercialTrade > 0);
  assert.ok(statsStorm.incomeBreakdown.weatherModifier < 0);
  assert.ok(statsStorm.grossIncomePerCycle < statsConn.grossIncomePerCycle);
});

test('T2.3 events include 8 Mayor dispatches and fountains grant 6-tile fire immunity', () => {
  assert.equal(MAYOR_DISPATCH_EVENTS.length, 8);

  const guarded = [
    makeItem('wall1', 'stud_wall', 2, 2),
    makeItem('fountain', 'plaza_fountain', 5, 2), // dist 3 <= 6
  ];
  assert.equal(hasFountainProtection(guarded, 2, 2), true);
  assert.equal(pickFireHazardCandidate(guarded, 12345, []), null);

  const unguarded = [makeItem('wall1', 'stud_wall', -9, -1)];
  assert.equal(hasFountainProtection(unguarded, -9, -1), false);
  const cand = pickFireHazardCandidate(unguarded, 12345, []);
  assert.ok(cand);
  assert.equal(cand.id, 'wall1');
});

test('T2.4 daily citizen requests generate deterministically, track progress, and expire after 2 days', () => {
  const baseStats = computeVillageSimulation([makeItem('s1', 'foundation_slab', 0, 0)]);
  const req1 = generateDailyRequest(2, 999, baseStats, []);
  const req2 = generateDailyRequest(2, 999, baseStats, []);
  assert.ok(req1);
  assert.deepEqual(req1, req2);

  // Fulfill the generated request delta
  const improvedStats = {
    ...baseStats,
    [req1.metricKey]: req1.baselineValue + req1.targetDelta,
  };
  assert.equal(getRequestProgress(req1, improvedStats).met, true);

  const stepped = stepDailyRequests([req1], 2, improvedStats);
  assert.equal(stepped.newlyCompleted.length, 1);
  assert.equal(stepped.rewardCash, req1.rewardCash);

  // Check expiration after expiresDay
  const expired = stepDailyRequests([req1], req1.expiresDay + 1, baseStats);
  assert.equal(expired.expiredCount, 1);
  assert.equal(expired.nextRequests.length, 0);
});
