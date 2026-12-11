import assert from 'node:assert/strict';
import test from 'node:test';
import { computeDecorations, getAffectedAdjacencyIds } from './adjacency';
import {
  BUILTIN_BLUEPRINTS,
  computeDragTargets,
  exportSelectionAsSchematic,
  parseSchematicBlueprint,
  resolveSchematicEntries,
  simulateBatchPlacement,
} from './blueprint';
import { createInitialGameState, SANDBOX_BUDGET, type SandboxPlacement } from './constructionRules';
import { getStoryBaseY } from './grid';
import { detectEnclosedRooms, summarizeRooms } from './rooms';
import { collectDemolishCascade, computeSupportGraph } from './supportGraph';

function makeEdge(
  id: string,
  dir: 'H' | 'V',
  gx: number,
  gz: number,
  partType: SandboxPlacement['partType'] = 'stud_wall',
  story = 1,
): SandboxPlacement {
  return {
    id,
    partType,
    gx,
    gz,
    edgeKey: `${dir}:${gx}:${gz}`,
    rotY: dir === 'H' ? 0 : Math.PI / 2,
    worldX: dir === 'H' ? (gx - 1.5) * 2 : (gx - 2) * 2,
    worldY: getStoryBaseY(story) + 0.25,
    worldZ: dir === 'H' ? (gz - 1.5) * 2 : (gz - 1) * 2,
    story,
  };
}

function makeBay(
  id: string,
  gx: number,
  gz: number,
  partType: SandboxPlacement['partType'] = 'foundation_slab',
  story = 1,
  rotY = 0,
): SandboxPlacement {
  return {
    id,
    partType,
    gx,
    gz,
    rotY,
    worldX: (gx - 1.5) * 2,
    worldY: getStoryBaseY(story),
    worldZ: (gz - 1) * 2,
    story,
  };
}

test('T1.1 room detection handles 4 walls, missing wall, arch split, and L-shaped rooms', () => {
  const closedRing = [
    makeEdge('w1', 'H', 0, 0),
    makeEdge('w2', 'H', 0, 1, 'door_frame'),
    makeEdge('w3', 'V', 0, 0),
    makeEdge('w4', 'V', 1, 0, 'window_frame'),
  ];
  const rooms1 = detectEnclosedRooms(closedRing);
  assert.equal(rooms1.length, 1);
  assert.equal(rooms1[0].bays.length, 1);
  assert.equal(rooms1[0].hasDoor, true);
  assert.equal(rooms1[0].hasWindow, true);
  assert.equal(summarizeRooms(rooms1).comfortHappinessBonus, 2);

  // Removing 1 wall breaks enclosure -> 0 rooms
  const openRing = closedRing.slice(0, 3);
  assert.equal(detectEnclosedRooms(openRing).length, 0);

  // Arch opening between two adjacent 1x1 rings yields 2 enclosed rooms
  const twoRoomWithArch = [
    makeEdge('a1', 'H', 0, 0),
    makeEdge('a2', 'H', 0, 1),
    makeEdge('a3', 'V', 0, 0),
    makeEdge('arch', 'V', 1, 0, 'arch_opening'),
    makeEdge('b1', 'H', 1, 0),
    makeEdge('b2', 'H', 1, 1),
    makeEdge('b3', 'V', 2, 0),
  ];
  const rooms2 = detectEnclosedRooms(twoRoomWithArch);
  assert.equal(rooms2.length, 2);
  assert.equal(rooms2.every((r) => r.hasDoor), true);

  // L-shaped 3-bay room -> 1 room with 3 bays
  const lRoom = [
    makeEdge('l1', 'H', 0, 0),
    makeEdge('l2', 'H', 1, 0),
    makeEdge('l3', 'V', 2, 0),
    makeEdge('l4', 'H', 1, 1),
    makeEdge('l5', 'V', 1, 1),
    makeEdge('l6', 'H', 0, 2),
    makeEdge('l7', 'V', 0, 0),
    makeEdge('l8', 'V', 0, 1),
  ];
  const lDetected = detectEnclosedRooms(lRoom);
  assert.equal(lDetected.length, 1);
  assert.equal(lDetected[0].bays.length, 3);
});

test('T1.2 adjacency glue detects wall corners, truss end gables only, road joins, and local 9-cell invalidation', () => {
  const wallH = makeEdge('wh', 'H', 0, 0);
  const wallV = makeEdge('wv', 'V', 0, 0);
  const decH = computeDecorations(wallH, [wallH, wallV]);
  assert.equal(decH.cornerStart, true);

  const truss0 = makeBay('t0', 0, 0, 'roof_truss', 1, 0);
  const truss1 = makeBay('t1', 0, 1, 'roof_truss', 1, 0);
  const truss2 = makeBay('t2', 0, 2, 'roof_truss', 1, 0);
  const d0 = computeDecorations(truss0, [truss0, truss1, truss2]);
  const d1 = computeDecorations(truss1, [truss0, truss1, truss2]);
  const d2 = computeDecorations(truss2, [truss0, truss1, truss2]);
  assert.equal(d0.gableStart, true);
  assert.equal(d0.gableEnd, false);
  assert.equal(d1.gableStart, false);
  assert.equal(d1.gableEnd, false);
  assert.equal(d2.gableStart, false);
  assert.equal(d2.gableEnd, true);

  const affected = getAffectedAdjacencyIds(0, 1, 1, [truss0, truss1, truss2]);
  assert.equal(affected.size <= 9, true);
  assert.equal(affected.has('t1'), true);
});

test('T1.3 support graph detects dependent upper floors and cascades demolish refunds cleanly', () => {
  const stack: SandboxPlacement[] = [
    makeBay('s1', 0, 0, 'foundation_slab', 1),
    makeBay('s2', 0, 0, 'foundation_slab', 2),
    makeBay('f2', 0, 0, 'hardwood_floor', 2),
  ];
  const graph = computeSupportGraph(stack);
  const s1Node = graph.get('s1');
  assert.ok(s1Node);
  assert.equal(s1Node.dependents.includes('s2'), true);
  assert.equal(s1Node.dependents.includes('f2'), true);

  const cascade = collectDemolishCascade(stack, 's1');
  assert.equal(cascade.removedPlacements.length, 3);
  assert.ok(cascade.totalRefund > 0);
});

test('T1.4 blueprint drag-build and schematic round-trip validate and commit as batch', () => {
  const state = createInitialGameState();
  const dragTargets = computeDragTargets(0, 0, 2, 1, 'foundation_slab', 0, 1, []);
  assert.equal(dragTargets.length, 6);

  const batch = simulateBatchPlacement(
    state,
    dragTargets.map((target) => ({ partType: 'foundation_slab', target })),
  );
  assert.equal(batch.placed.length, 6);
  assert.equal(batch.skippedCount, 0);
  assert.equal(batch.nextState.budget, SANDBOX_BUDGET - batch.totalCost);

  const schematic = exportSelectionAsSchematic(batch.placed, 'Pad Grid');
  assert.ok(schematic);
  const parsed = parseSchematicBlueprint(JSON.stringify(schematic));
  assert.ok(parsed);
  assert.equal(parsed.parts.length, 6);

  const entries = resolveSchematicEntries(BUILTIN_BLUEPRINTS[0], 4, 2, 1, []);
  const cottageBatch = simulateBatchPlacement(state, entries);
  assert.equal(cottageBatch.placed.length, BUILTIN_BLUEPRINTS[0].parts.length);
});

test('T1.1b computeVillageSimulation exposes enclosed rooms and comfort bonus', async () => {
  const { computeVillageSimulation } = await import('./villageGameplay');
  const roomPlacements: SandboxPlacement[] = [
    makeBay('s1', 0, 0, 'foundation_slab', 1),
    makeEdge('w1', 'H', 0, 0),
    makeEdge('w2', 'H', 0, 1, 'door_frame'),
    makeEdge('w3', 'V', 0, 0),
    makeEdge('w4', 'V', 1, 0, 'window_frame'),
  ];
  const stats = computeVillageSimulation(roomPlacements);
  assert.equal(stats.enclosedRoomCount, 1);
  assert.equal(stats.comfortableRoomCount, 1);
  assert.equal(stats.enclosedBays, 1);
});
