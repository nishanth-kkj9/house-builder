import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {
  PART_DEFINITIONS,
  canPlaceSandboxPart,
  createInitialGameState,
  createSandboxPreset,
  resolveSandboxPlacementTarget,
} from './constructionRules';
import {
  INSTANCED_PART_TYPES,
  buildBvhPickTarget,
  getPartAccentColorHex,
  isInstancedPartType,
  resolveBvhHitPlacementId,
} from './instancedParts';
import {
  ACHIEVEMENTS,
  evaluateAchievements,
} from './achievements';
import { computeVillageSimulation } from './villageGameplay';

test('M5 T5.3: metal_roof is cataloged (#78), instanced, and obeys story & placement rules', () => {
  assert.equal(Object.keys(PART_DEFINITIONS).length, 78);
  assert.equal(PART_DEFINITIONS.metal_roof.phase, 3);
  assert.equal(PART_DEFINITIONS.metal_roof.cost, 1450);
  assert.equal(isInstancedPartType('metal_roof'), true);
  assert.equal(INSTANCED_PART_TYPES.has('metal_roof'), true);

  const state = createInitialGameState();
  const baseTarget = resolveSandboxPlacementTarget(0, 0, 'foundation_slab', 0, 1, []);
  state.sandboxPlacements.push({
    id: 'f_1',
    partType: 'foundation_slab',
    gx: baseTarget.gx,
    gz: baseTarget.gz,
    rotY: 0,
    worldX: baseTarget.worldX,
    worldY: baseTarget.worldY,
    worldZ: baseTarget.worldZ,
    story: 1,
  });

  const wallTarget = resolveSandboxPlacementTarget(0, -1, 'stud_wall', 0, 1, state.sandboxPlacements);
  state.sandboxPlacements.push({
    id: 'w_1',
    partType: 'stud_wall',
    gx: wallTarget.gx,
    gz: wallTarget.gz,
    edgeKey: wallTarget.edgeKey,
    rotY: wallTarget.rotY,
    worldX: wallTarget.worldX,
    worldY: wallTarget.worldY,
    worldZ: wallTarget.worldZ,
    story: 1,
  });

  const roofTarget = resolveSandboxPlacementTarget(0, 0, 'metal_roof', 0, 1, state.sandboxPlacements);
  assert.equal(roofTarget.worldY, 3.65);
  assert.equal(
    canPlaceSandboxPart(state, 'metal_roof', roofTarget.gx, roofTarget.gz, { story: 1 }).ok,
    true,
  );
  state.sandboxPlacements.push({
    id: 'r_1',
    partType: 'metal_roof',
    gx: roofTarget.gx,
    gz: roofTarget.gz,
    rotY: roofTarget.rotY,
    worldX: roofTarget.worldX,
    worldY: roofTarget.worldY,
    worldZ: roofTarget.worldZ,
    story: 1,
  });
  const stats = computeVillageSimulation(state.sandboxPlacements);
  assert.equal(stats.roofCount, 1);
});

test('M5 T5.1/T5.3: manor, farmstead, and stress1000 presets generate valid builds within Firestore cap', () => {
  const manor = createSandboxPreset('manor', 'center', 'linen');
  assert.ok(manor.placements.length >= 45);
  assert.ok(manor.placements.some((p) => p.partType === 'metal_roof'));

  const farmstead = createSandboxPreset('farmstead', 'center', 'linen');
  assert.ok(farmstead.placements.length >= 35);
  assert.ok(farmstead.placements.some((p) => p.partType === 'craft_barn'));
  assert.ok(farmstead.placements.some((p) => p.partType === 'village_windmill'));

  const stress = createSandboxPreset('stress1000', 'center', 'linen');
  assert.ok(stress.placements.length >= 950, `Expected >=950 parts, got ${stress.placements.length}`);
  assert.ok(stress.placements.length <= 2500, 'Must stay under 2500 Firestore placement limit');

  const instancedCount = stress.placements.filter((p) => isInstancedPartType(p.partType)).length;
  assert.ok(instancedCount / stress.placements.length >= 0.85);
});

test('M5 T5.1: BVH pick target accurately maps faceIndex back to placement ID', () => {
  const mat = new THREE.MeshBasicMaterial();
  const target = buildBvhPickTarget(
    [
      { id: 'part_alpha', w: 2, h: 2, d: 2, x: -4, y: 1, z: 0, rotY: 0 },
      { id: 'part_beta', w: 2, h: 2, d: 2, x: 4, y: 1, z: 0, rotY: 0 },
    ],
    mat,
  );
  assert.ok(target);

  const raycaster = new THREE.Raycaster(
    new THREE.Vector3(4, 1, 10),
    new THREE.Vector3(0, 0, -1),
  );
  const hits = raycaster.intersectObject(target.mesh, false);
  assert.ok(hits.length > 0);
  assert.equal(resolveBvhHitPlacementId(hits[0]), 'part_beta');
  assert.equal(typeof getPartAccentColorHex('metal_roof'), 'number');

  target.dispose();
  mat.dispose();
});

test('M5 T5.3: achievements evaluator unlocks milestones cleanly without duplicates', () => {
  const manor = createSandboxPreset('manor', 'center', 'linen');
  const stats = computeVillageSimulation(manor.placements);

  const firstPass = evaluateAchievements(
    {
      placements: manor.placements,
      stats,
      inspectedGrade: 'A+',
      firesExtinguished: 1,
    },
    new Set(),
  );

  assert.ok(firstPass.newlyUnlocked.some((a) => a.id === 'first_roof'));
  assert.ok(firstPass.newlyUnlocked.some((a) => a.id === 'grade_aplus'));
  assert.ok(firstPass.newlyUnlocked.some((a) => a.id === 'fire_brigade'));
  assert.equal(ACHIEVEMENTS.length, 8);

  const secondPass = evaluateAchievements(
    {
      placements: manor.placements,
      stats,
      inspectedGrade: 'A+',
      firesExtinguished: 1,
    },
    firstPass.nextUnlocked,
  );
  assert.equal(secondPass.newlyUnlocked.length, 0);
});
