import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTOSAVE_PROJECT_ID,
  ID_PATTERN,
  MAX_CLOUD_PLACEMENTS,
  PROJECT_NAME_MAX_LENGTH,
  buildCloudProjectPayload,
  computeProjectDigest,
  createProjectSlotId,
  parseCloudProjectRecord,
  parseCloudProjectSummary,
  sanitizePlacementForCloud,
  sanitizeProjectId,
  sanitizeProjectName,
  toConstructionGameState,
} from './cloudPersistence';
import {
  SANDBOX_BUDGET,
  createInitialGameState,
  createSandboxPreset,
} from './constructionRules';

test('sanitizes project names and enforces length and fallback defaults', () => {
  assert.equal(sanitizeProjectName('   '), 'Untitled Neighborhood');
  assert.equal(sanitizeProjectName('Hillside\u0007 Villa'), 'Hillside Villa');
  const longName = 'A'.repeat(120);
  assert.equal(sanitizeProjectName(longName).length, PROJECT_NAME_MAX_LENGTH);
});

test('sanitizes project IDs to match strict Firestore path regex', () => {
  assert.equal(sanitizeProjectId('my build!@#'), 'my_build___');
  assert.equal(ID_PATTERN.test(createProjectSlotId()), true);
  assert.equal(ID_PATTERN.test(AUTOSAVE_PROJECT_ID), true);
});

test('buildCloudProjectPayload strips undefined optional fields and computes exact metrics', () => {
  const preset = createSandboxPreset('cottage', 'west', 'sage');
  const state = {
    ...createInitialGameState(),
    selectedStyle: 'sage' as const,
    activeStory: 1,
    budget: SANDBOX_BUDGET - preset.spentBudget,
    sandboxPlacements: preset.placements,
  };

  const payload = buildCloudProjectPayload({
    id: 'west_cottage_1',
    ownerId: 'user_abc_123',
    name: 'West Sage Cottage',
    state,
    elapsedSeconds: 42.7,
    isAutosave: false,
  });

  assert.equal(payload.id, 'west_cottage_1');
  assert.equal(payload.ownerId, 'user_abc_123');
  assert.equal(payload.selectedStyle, 'sage');
  assert.equal(payload.houseCount, 1);
  assert.equal(payload.partsCount, preset.placements.length);
  assert.equal(payload.elapsedSeconds, 43);
  assert.equal(payload.isAutosave, false);
  for (const item of payload.placements) {
    assert.equal('edgeKey' in item && item.edgeKey === undefined, false);
    assert.equal('variant' in item && item.variant === undefined, false);
    assert.equal('style' in item && item.style === undefined, false);
  }
});

test('buildCloudProjectPayload caps placements at MAX_CLOUD_PLACEMENTS', () => {
  const state = createInitialGameState();
  const base = sanitizePlacementForCloud({
    id: 's1',
    partType: 'foundation_slab',
    gx: 0,
    gz: 0,
    rotY: 0,
    worldX: -3,
    worldY: 0,
    worldZ: -2,
    story: 1,
  });
  state.sandboxPlacements = Array.from({ length: MAX_CLOUD_PLACEMENTS + 50 }, (_, i) => ({
    ...base,
    id: `s_${i}`,
  }));

  const payload = buildCloudProjectPayload({
    id: 'mega',
    ownerId: 'user_1',
    name: 'Mega Build',
    state,
    elapsedSeconds: 10,
    isAutosave: true,
  });

  assert.equal(payload.placements.length, MAX_CLOUD_PLACEMENTS);
  assert.equal(payload.partsCount, MAX_CLOUD_PLACEMENTS);
});

test('parseCloudProjectSummary and parseCloudProjectRecord round-trip safely and reject malformed docs', () => {
  assert.equal(parseCloudProjectSummary('bad', { ownerId: 'bad id with spaces' }), null);
  assert.equal(parseCloudProjectRecord('bad', { ownerId: 'user_1', placements: 'not-array' }), null);

  const preset = createSandboxPreset('l_villa', 'center', 'terracotta');
  const state = {
    ...createInitialGameState(),
    selectedStyle: 'terracotta' as const,
    activeStory: 2,
    budget: SANDBOX_BUDGET - preset.spentBudget,
    sandboxPlacements: preset.placements,
  };
  const payload = buildCloudProjectPayload({
    id: 'villa_slot',
    ownerId: 'uid_99',
    name: 'Terracotta Villa',
    state,
    elapsedSeconds: 120,
    isAutosave: false,
  });

  const parsed = parseCloudProjectRecord('villa_slot', {
    ...payload,
    updatedAt: { toMillis: () => 1700000000000 },
  });
  assert.ok(parsed);
  assert.equal(parsed.updatedAtMs, 1700000000000);
  assert.equal(parsed.placements.length, preset.placements.length);

  const restored = toConstructionGameState(parsed);
  assert.equal(restored.selectedStyle, 'terracotta');
  assert.equal(restored.activeStory, 2);
  assert.equal(restored.sandboxPlacements.length, preset.placements.length);
  assert.equal(computeProjectDigest(restored), computeProjectDigest(state));
});

test('sanitizes NaN and Infinity values cleanly before cloud serialization', () => {
  const dirtyPlacement = sanitizePlacementForCloud({
    id: 'dirty_1',
    partType: 'foundation_slab',
    gx: Number.NaN,
    gz: Number.POSITIVE_INFINITY,
    rotY: Number.NaN,
    worldX: Number.NEGATIVE_INFINITY,
    worldY: Number.NaN,
    worldZ: Number.POSITIVE_INFINITY,
    story: Number.NaN,
  });

  assert.equal(dirtyPlacement.gx, 0);
  assert.equal(dirtyPlacement.gz, 0);
  assert.equal(dirtyPlacement.rotY, 0);
  assert.equal(dirtyPlacement.worldX, 0);
  assert.equal(dirtyPlacement.worldY, 0);
  assert.equal(dirtyPlacement.worldZ, 0);
  assert.equal(dirtyPlacement.story, 1);

  const dirtyState = {
    ...createInitialGameState(),
    activeStory: Number.NaN,
    budget: Number.POSITIVE_INFINITY,
    sandboxPlacements: [dirtyPlacement],
  };

  const payload = buildCloudProjectPayload({
    id: 'clean_slot',
    ownerId: 'uid_clean',
    name: 'Sanitized Build',
    state: dirtyState,
    elapsedSeconds: Number.NaN,
    isAutosave: false,
  });

  assert.equal(payload.activeStory, 1);
  assert.equal(payload.budget, SANDBOX_BUDGET);
  assert.equal(payload.elapsedSeconds, 0);
  assert.equal(Number.isInteger(payload.houseCount), true);
  assert.equal(Number.isInteger(payload.partsCount), true);
  assert.equal(Number.isInteger(payload.footprintSqFt), true);
  assert.equal(Number.isInteger(payload.maxStory), true);
});

