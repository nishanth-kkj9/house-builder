import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_STORY,
  SANDBOX_BUDGET,
  applyExteriorStyleToPlot,
  applyPresetToPlot,
  canPlaceSandboxPart,
  computeInspectionReport,
  computeSandboxMetrics,
  createInitialGameState,
  createSandboxPreset,
  createTitleShowcasePlacements,
  getPhaseParts,
  getStoryBaseY,
  moveSandboxPlacement,
  parseSavedNeighborhood,
  redoSandboxPlacement,
  resolveSandboxPlacementTarget,
  serializeSavedNeighborhood,
  undoLastSandboxPlacement,
} from './constructionRules';

test('initial state starts on an open neighborhood with 1F active and full budget', () => {
  const state = createInitialGameState();
  assert.equal(state.currentPhase, 1);
  assert.equal(state.activeStory, 1);
  assert.equal(state.budget, SANDBOX_BUDGET);
  assert.equal(state.sandboxPlacements.length, 0);
});

test('edge snapping aligns walls to grid edges and cuts window openings in cladding', () => {
  const frameTarget = resolveSandboxPlacementTarget(-1.0, -2.95, 'window_frame', 0, 1, []);
  assert.equal(frameTarget.edgeKey, 'H:1:0');
  assert.equal(frameTarget.rotY, 0);
  assert.equal(frameTarget.worldZ, -3);

  const existing = [
    {
      id: 'w1',
      partType: 'window_frame' as const,
      gx: frameTarget.gx,
      gz: frameTarget.gz,
      edgeKey: frameTarget.edgeKey,
      rotY: frameTarget.rotY,
      worldX: frameTarget.worldX,
      worldY: frameTarget.worldY,
      worldZ: frameTarget.worldZ,
      story: 1,
    },
  ];
  const cladTarget = resolveSandboxPlacementTarget(-1.0, -2.95, 'wall_cladding', 0, 1, existing);
  assert.equal(cladTarget.edgeKey, 'H:1:0');
  assert.equal(cladTarget.variant, 'window');
});

test('supports placing multiple separate houses across West, Center, and East plots', () => {
  const west = applyPresetToPlot([], 'cottage', 'west');
  const westAndEast = applyPresetToPlot(west.placements, 'townhouse', 'east');
  const allThree = applyPresetToPlot(westAndEast.placements, 'l_villa', 'center');

  const metricsTwo = computeSandboxMetrics(westAndEast.placements);
  assert.equal(metricsTwo.houseCount, 2);
  assert.ok(westAndEast.placements.some((p) => p.gx < -4));
  assert.ok(westAndEast.placements.some((p) => p.gx > 7));

  const metricsThree = computeSandboxMetrics(allThree.placements);
  assert.equal(metricsThree.houseCount, 3);
  assert.equal(metricsThree.stories, 4);
});

test('structural validation enforces lower-story support up to 8 floors and blocks above MAX_STORY', () => {
  assert.equal(MAX_STORY, 8);
  assert.equal(getStoryBaseY(5), 10.4);

  const state = createInitialGameState();
  const invalidRoof = canPlaceSandboxPart(state, 'roof_shingles', 1, 1, { story: 1 });
  assert.equal(invalidRoof.ok, false);

  const blocked5F = canPlaceSandboxPart(state, 'foundation_slab', 1, 1, { story: 5 });
  assert.equal(blocked5F.ok, false);
  assert.match(blocked5F.reason ?? '', /4F structure/i);

  const with4F = {
    ...state,
    sandboxPlacements: [
      {
        id: 'slab_4f',
        partType: 'foundation_slab' as const,
        gx: 1,
        gz: 1,
        rotY: 0,
        worldX: -1,
        worldY: getStoryBaseY(4),
        worldZ: 0,
        story: 4,
      },
    ],
  };
  const allowed5F = canPlaceSandboxPart(with4F, 'foundation_slab', 1, 1, { story: 5 });
  assert.equal(allowed5F.ok, true);

  const blocked9F = canPlaceSandboxPart(with4F, 'foundation_slab', 1, 1, { story: 9 });
  assert.equal(blocked9F.ok, false);
  assert.match(blocked9F.reason ?? '', /8F/i);
});

test('undo removes the last placed component and restores exact budget', () => {
  const cottage = createSandboxPreset('cottage', 'west');
  const initialState = {
    ...createInitialGameState(),
    budget: SANDBOX_BUDGET - cottage.spentBudget,
    sandboxPlacements: cottage.placements,
  };
  const { nextState, removed } = undoLastSandboxPlacement(initialState);
  assert.ok(removed);
  assert.equal(nextState.sandboxPlacements.length, cottage.placements.length - 1);
  assert.ok(nextState.budget > initialState.budget);
});

test('inspection report summarizes multi-house counts, floor area, and max stories', () => {
  const west = applyPresetToPlot([], 'cottage', 'west');
  const multi = applyPresetToPlot(west.placements, 'townhouse', 'east');
  const state = {
    ...createInitialGameState(),
    budget: SANDBOX_BUDGET - multi.spentBudget,
    sandboxPlacements: multi.placements,
    elapsedSeconds: 45,
  };
  const report = computeInspectionReport(state);
  assert.equal(report.houseCount, 2);
  assert.equal(report.stories, 4);
  assert.ok(report.footprintSqFt > 800);
  assert.equal(report.partsBuilt, multi.placements.length);
});

test('furniture phase offers 10 items, requires floor slabs, snaps flush to hardwood, and blocks duplicates', () => {
  const furnitureParts = getPhaseParts(5);
  assert.equal(furnitureParts.length, 10);

  const emptyState = createInitialGameState();
  const noSlab = canPlaceSandboxPart(emptyState, 'sofa_set', 1, 1, { story: 1 });
  assert.equal(noSlab.ok, false);
  assert.match(noSlab.reason ?? '', /slab/i);

  const cottage = createSandboxPreset('cottage', 'center');
  const furnishedState = {
    ...emptyState,
    sandboxPlacements: cottage.placements,
  };
  const validSofa = canPlaceSandboxPart(furnishedState, 'sofa_set', 1, 0, { story: 1 });
  assert.equal(validSofa.ok, true);

  const sofaTarget = resolveSandboxPlacementTarget(-1, -2, 'sofa_set', 1, 1, cottage.placements);
  assert.equal(sofaTarget.worldY, 0.315);

  const afterSofa = {
    ...furnishedState,
    sandboxPlacements: [
      ...cottage.placements,
      {
        id: 'sofa_1',
        partType: 'sofa_set' as const,
        gx: 1,
        gz: 0,
        rotY: sofaTarget.rotY,
        worldX: sofaTarget.worldX,
        worldY: sofaTarget.worldY,
        worldZ: sofaTarget.worldZ,
        story: 1,
      },
    ],
  };
  const overlap = canPlaceSandboxPart(afterSofa, 'dining_set', 1, 0, { story: 1 });
  assert.equal(overlap.ok, false);
  assert.match(overlap.reason ?? '', /already placed/i);
});

test('electronics phase offers 10 items, snaps onto hardwood/slabs, and shares bay exclusivity with furniture', () => {
  const electronicParts = getPhaseParts(6);
  assert.equal(electronicParts.length, 10);

  const emptyState = createInitialGameState();
  const noSlab = canPlaceSandboxPart(emptyState, 'tv_entertainment', 1, 1, { story: 1 });
  assert.equal(noSlab.ok, false);

  const cottage = createSandboxPreset('cottage', 'center');
  const houseState = {
    ...emptyState,
    sandboxPlacements: cottage.placements,
  };
  const validTv = canPlaceSandboxPart(houseState, 'tv_entertainment', 1, 0, { story: 1 });
  assert.equal(validTv.ok, true);

  const tvTarget = resolveSandboxPlacementTarget(-1, -2, 'tv_entertainment', 0, 1, cottage.placements);
  assert.equal(tvTarget.worldY, 0.315);

  const withTv = {
    ...houseState,
    sandboxPlacements: [
      ...cottage.placements,
      {
        id: 'tv_1',
        partType: 'tv_entertainment' as const,
        gx: 1,
        gz: 0,
        rotY: tvTarget.rotY,
        worldX: tvTarget.worldX,
        worldY: tvTarget.worldY,
        worldZ: tvTarget.worldZ,
        story: 1,
      },
    ],
  };
  const conflictWithFurniture = canPlaceSandboxPart(withTv, 'sofa_set', 1, 0, { story: 1 });
  assert.equal(conflictWithFurniture.ok, false);
  assert.match(conflictWithFurniture.reason ?? '', /already placed/i);
});

test('neighborhood save/load round-trips placements and rejects invalid saved payloads safely', () => {
  const preset = createSandboxPreset('l_villa', 'center', 'terracotta');
  const state = {
    ...createInitialGameState(),
    selectedStyle: 'terracotta' as const,
    activeStory: 2,
    budget: SANDBOX_BUDGET - preset.spentBudget,
    sandboxPlacements: preset.placements,
    elapsedSeconds: 88,
  };
  const json = serializeSavedNeighborhood(state);
  const loaded = parseSavedNeighborhood(json);
  assert.ok(loaded);
  assert.equal(loaded.selectedStyle, 'terracotta');
  assert.equal(loaded.activeStory, 2);
  assert.equal(loaded.sandboxPlacements.length, preset.placements.length);
  assert.equal(loaded.sandboxPlacements[0]?.style, 'terracotta');

  assert.equal(parseSavedNeighborhood(null), null);
  assert.equal(parseSavedNeighborhood('not-json'), null);
  assert.equal(parseSavedNeighborhood(JSON.stringify({ sandboxPlacements: [] })), null);
});

test('title showcase builds three occupied residential lots', () => {
  const showcase = createTitleShowcasePlacements();
  const metrics = computeSandboxMetrics(showcase);
  assert.equal(metrics.houseCount, 3);
  assert.equal(metrics.stories, 4);
});

test('plants phase offers 10 items, snaps potted plants to slabs/ground, and keeps yard trees on 1F', () => {
  const plantParts = getPhaseParts(7);
  assert.equal(plantParts.length, 10);

  const emptyState = createInitialGameState();
  // Potted plant works on 1F ground and blocks floating on 2F without a slab
  assert.equal(canPlaceSandboxPart(emptyState, 'potted_fiddle_fig', 1, 1, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(emptyState, 'potted_fiddle_fig', 1, 1, { story: 2 }).ok, false);
  assert.equal(canPlaceSandboxPart(emptyState, 'bamboo_planter', 1, 1, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(emptyState, 'bamboo_planter', 1, 1, { story: 2 }).ok, false);
  assert.equal(canPlaceSandboxPart(emptyState, 'japanese_maple', 1, 1, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(emptyState, 'japanese_maple', 1, 1, { story: 2 }).ok, false);
  assert.equal(canPlaceSandboxPart(emptyState, 'koi_water_garden', 1, 1, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(emptyState, 'koi_water_garden', 1, 1, { story: 2 }).ok, false);

  const cottage = createSandboxPreset('cottage', 'center');
  const houseState = {
    ...emptyState,
    sandboxPlacements: cottage.placements,
  };
  // Potted plants snap to hardwood (0.315) when inside cottage; outdoor beds/ponds are blocked on house slabs
  const indoorTarget = resolveSandboxPlacementTarget(-1, -2, 'monstera_planter', 0, 1, cottage.placements);
  assert.equal(indoorTarget.worldY, 0.315);
  const bambooTarget = resolveSandboxPlacementTarget(-1, -2, 'bamboo_planter', 0, 1, cottage.placements);
  assert.equal(bambooTarget.worldY, 0.315);
  assert.equal(canPlaceSandboxPart(houseState, 'flower_garden_bed', 1, 0, { story: 1 }).ok, false);
  assert.equal(canPlaceSandboxPart(houseState, 'flower_garden_bed', 4, 2, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(houseState, 'koi_water_garden', 1, 0, { story: 1 }).ok, false);
  assert.equal(canPlaceSandboxPart(houseState, 'koi_water_garden', 4, 2, { story: 1 }).ok, true);
});

test('expanded Structure parts cover Phases 1-4 rules (cantilever balcony, arch cutout, garage door, skylight, pergola, fence)', () => {
  assert.equal(getPhaseParts(1).length, 4);
  assert.equal(getPhaseParts(2).length, 7);
  assert.equal(getPhaseParts(3).length, 8);
  assert.equal(getPhaseParts(4).length, 8);

  const empty = createInitialGameState();

  // Driveway Apron (garage_slab) works on 1F and blocks 2F
  assert.equal(canPlaceSandboxPart(empty, 'garage_slab', 4, 2, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(empty, 'garage_slab', 4, 2, { story: 2 }).ok, false);

  // Balcony Cantilever on 2F can tie horizontally to an adjacent 2F bay without needing a slab directly below
  const twoStoryTieState = {
    ...empty,
    sandboxPlacements: [
      {
        id: 'slab_2f',
        partType: 'foundation_slab' as const,
        gx: 1,
        gz: 1,
        rotY: 0,
        worldX: -1,
        worldY: getStoryBaseY(2),
        worldZ: 0,
        story: 2,
      },
    ],
  };
  assert.equal(canPlaceSandboxPart(twoStoryTieState, 'balcony_deck', 2, 1, { story: 2 }).ok, true);
  assert.equal(canPlaceSandboxPart(twoStoryTieState, 'balcony_deck', 5, 4, { story: 2 }).ok, false);

  // Archway Frame triggers 'door' cutout on wall_cladding
  const archTarget = resolveSandboxPlacementTarget(-1.0, -2.95, 'arch_opening', 0, 1, []);
  const withArch = [
    {
      id: 'arch_1',
      partType: 'arch_opening' as const,
      gx: archTarget.gx,
      gz: archTarget.gz,
      edgeKey: archTarget.edgeKey,
      rotY: archTarget.rotY,
      worldX: archTarget.worldX,
      worldY: archTarget.worldY,
      worldZ: archTarget.worldZ,
      story: 1,
    },
  ];
  const cladOverArch = resolveSandboxPlacementTarget(-1.0, -2.95, 'wall_cladding', 0, 1, withArch);
  assert.equal(cladOverArch.variant, 'door');

  // Garage Door restricted to 1F
  assert.equal(canPlaceSandboxPart(empty, 'garage_door', 1, 0, { story: 1, edgeKey: 'H:1:0' }).ok, true);
  assert.equal(canPlaceSandboxPart(empty, 'garage_door', 1, 0, { story: 2, edgeKey: 'H:1:0' }).ok, false);

  // Skylight Roof requires nearby wall and snaps to roof plane
  assert.equal(canPlaceSandboxPart(empty, 'skylight_roof', 1, 1, { story: 1 }).ok, false);
  const withWallState = { ...empty, sandboxPlacements: withArch };
  assert.equal(canPlaceSandboxPart(withWallState, 'skylight_roof', 1, 0, { story: 1 }).ok, true);

  // Cedar Fence stays on 1F at ground level and prevents wall overlap
  const fenceTarget = resolveSandboxPlacementTarget(-1.0, -2.95, 'garden_fence', 0, 1, []);
  assert.equal(fenceTarget.worldY, 0);
  assert.equal(canPlaceSandboxPart(empty, 'garden_fence', 1, 0, { story: 2, edgeKey: 'H:1:0' }).ok, false);
  assert.equal(canPlaceSandboxPart(withWallState, 'garden_fence', archTarget.gx, archTarget.gz, { story: 1, edgeKey: archTarget.edgeKey }).ok, false);

  // Cedar Pergola allowed on open yard and blocked inside house slabs
  const cottage = createSandboxPreset('cottage', 'center');
  const houseState = { ...empty, sandboxPlacements: cottage.placements };
  assert.equal(canPlaceSandboxPart(houseState, 'pergola_patio', 1, 0, { story: 1 }).ok, false);
  assert.equal(canPlaceSandboxPart(houseState, 'pergola_patio', 4, 2, { story: 1 }).ok, true);
});

test('new interior and electronics parts (fireplace, vanity, cinema, EV charger) validate and snap accurately', () => {
  const cottage = createSandboxPreset('cottage', 'center');
  const houseState = {
    ...createInitialGameState(),
    sandboxPlacements: cottage.placements,
  };
  for (const part of ['fireplace_hearth', 'bathroom_vanity', 'home_theater_projector', 'ev_wall_charger'] as const) {
    assert.equal(canPlaceSandboxPart(houseState, part, 1, 0, { story: 1 }).ok, true);
    const target = resolveSandboxPlacementTarget(-1, -2, part, 0, 1, cottage.placements);
    assert.equal(target.worldY, 0.315);
  }
});

test('animals phase offers 7 items, enforces indoor/outdoor rules, bay exclusivity, and Firestore partType limits', () => {
  const animalParts = getPhaseParts(8);
  assert.equal(animalParts.length, 7);
  for (const p of animalParts) {
    assert.ok(p.type.length >= 1 && p.type.length <= 40, `partType ${p.type} exceeds 40 chars`);
  }

  const totalParts = ([1, 2, 3, 4, 5, 6, 7, 8] as const).reduce(
    (sum, pid) => sum + getPhaseParts(pid).length,
    0,
  );
  assert.equal(totalParts, 64);

  const emptyState = createInitialGameState();
  // Indoor animals allowed on 1F ground, blocked on 2F without a floor slab
  assert.equal(canPlaceSandboxPart(emptyState, 'golden_retriever', 1, 1, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(emptyState, 'golden_retriever', 1, 1, { story: 2 }).ok, false);
  assert.equal(canPlaceSandboxPart(emptyState, 'aquarium_fish_tank', 1, 1, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(emptyState, 'aquarium_fish_tank', 1, 1, { story: 2 }).ok, false);

  // Outdoor animal habitats allowed on 1F yard, blocked on 2F
  assert.equal(canPlaceSandboxPart(emptyState, 'backyard_chicken_coop', 4, 2, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(emptyState, 'backyard_chicken_coop', 4, 2, { story: 2 }).ok, false);
  assert.equal(canPlaceSandboxPart(emptyState, 'cottontail_bunny_hutch', 4, 2, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(emptyState, 'songbird_bath_feeder', 4, 2, { story: 2 }).ok, false);

  const cottage = createSandboxPreset('cottage', 'center');
  const houseState = {
    ...emptyState,
    sandboxPlacements: cottage.placements,
  };

  // Indoor animals snap flush to hardwood (0.315) inside cottage
  const catTarget = resolveSandboxPlacementTarget(-1, -2, 'tabby_cat_tree', 0, 1, cottage.placements);
  assert.equal(catTarget.worldY, 0.315);
  assert.equal(canPlaceSandboxPart(houseState, 'tabby_cat_tree', 1, 0, { story: 1 }).ok, true);

  // Outdoor animals blocked inside house slabs and allowed in open yard at ground level (0)
  assert.equal(canPlaceSandboxPart(houseState, 'backyard_chicken_coop', 1, 0, { story: 1 }).ok, false);
  assert.equal(canPlaceSandboxPart(houseState, 'backyard_chicken_coop', 4, 2, { story: 1 }).ok, true);
  const coopTarget = resolveSandboxPlacementTarget(5, 2, 'backyard_chicken_coop', 0, 1, cottage.placements);
  assert.equal(coopTarget.worldY, 0);

  // Bay exclusivity with furniture
  const withCat = {
    ...houseState,
    sandboxPlacements: [
      ...cottage.placements,
      {
        id: 'cat_1',
        partType: 'tabby_cat_tree' as const,
        gx: 1,
        gz: 0,
        rotY: catTarget.rotY,
        worldX: catTarget.worldX,
        worldY: catTarget.worldY,
        worldZ: catTarget.worldZ,
        story: 1,
      },
    ],
  };
  assert.equal(canPlaceSandboxPart(withCat, 'sofa_set', 1, 0, { story: 1 }).ok, false);

  // Title showcase includes animated animals
  const showcase = createTitleShowcasePlacements();
  assert.ok(showcase.some((p) => p.partType === 'golden_retriever'));
  assert.ok(showcase.some((p) => p.partType === 'backyard_chicken_coop'));
});

test('redo restores undone placement, deducts exact cost, and blocks when budget is insufficient', () => {
  const cottage = createSandboxPreset('cottage', 'west');
  const initialState = {
    ...createInitialGameState(),
    budget: SANDBOX_BUDGET - cottage.spentBudget,
    sandboxPlacements: cottage.placements,
  };
  const { nextState: afterUndo, removed } = undoLastSandboxPlacement(initialState);
  assert.ok(removed);
  const { nextState: afterRedo, restored } = redoSandboxPlacement(afterUndo, removed);
  assert.equal(restored, true);
  assert.equal(afterRedo.sandboxPlacements.length, initialState.sandboxPlacements.length);
  assert.equal(afterRedo.budget, initialState.budget);

  const broke = { ...afterUndo, budget: 0 };
  const blocked = redoSandboxPlacement(broke, removed);
  assert.equal(blocked.restored, false);
});

test('applyExteriorStyleToPlot repaints cladding & roofs on the targeted lot without touching neighbors', () => {
  const west = applyPresetToPlot([], 'l_villa', 'west', 'linen');
  const both = applyPresetToPlot(west.placements, 'l_villa', 'east', 'linen');
  const { placements: restyledWest, updatedCount } = applyExteriorStyleToPlot(
    both.placements,
    'sage',
    'west',
  );
  assert.ok(updatedCount > 0);
  const westExteriors = restyledWest.filter(
    (p) =>
      p.gx < -5 &&
      (p.partType === 'wall_cladding' || p.partType === 'roof_shingles' || p.partType === 'porch_roof'),
  );
  const eastExteriors = restyledWest.filter(
    (p) =>
      p.gx > 6 &&
      (p.partType === 'wall_cladding' || p.partType === 'roof_shingles' || p.partType === 'porch_roof'),
  );
  assert.ok(westExteriors.length > 0 && westExteriors.every((p) => p.style === 'sage'));
  assert.ok(eastExteriors.length > 0 && eastExteriors.every((p) => p.style === 'linen'));

  const { placements: restyledAll } = applyExteriorStyleToPlot(restyledWest, 'terracotta', 'all');
  const allExteriors = restyledAll.filter(
    (p) => p.partType === 'wall_cladding' || p.partType === 'roof_shingles',
  );
  assert.ok(allExteriors.every((p) => p.style === 'terracotta'));
});

test('inspection report grades include livabilityScore and decorCount from furniture, plants, and pets', () => {
  const showcase = createTitleShowcasePlacements();
  const report = computeInspectionReport({
    ...createInitialGameState(),
    sandboxPlacements: showcase,
    elapsedSeconds: 120,
  });
  assert.ok(report.decorCount >= 4);
  assert.ok(report.livabilityScore >= 85);
  assert.ok(['A+', 'A'].includes(report.grade));
});

test('village phase 9 offers 14 civic/street parts within 40-char Firestore limit and supports 77 total parts', () => {
  const villageParts = getPhaseParts(9);
  assert.equal(villageParts.length, 14);
  for (const p of villageParts) {
    assert.ok(p.type.length >= 1 && p.type.length <= 40, `partType ${p.type} exceeds 40 chars`);
  }
  const totalParts = ([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).reduce(
    (sum, pid) => sum + getPhaseParts(pid).length,
    0,
  );
  assert.equal(totalParts, 78);
});

test('village plaza rules allow cobble street base, snap plaza props on top at y=0.08, and block 2F civic props', () => {
  const empty = createInitialGameState();
  // Works on north district coordinates at 1F, blocked on 2F
  assert.equal(canPlaceSandboxPart(empty, 'cobble_street', 0, -9, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(empty, 'cobble_street', 0, -9, { story: 2 }).ok, false);
  assert.equal(canPlaceSandboxPart(empty, 'clock_tower', 1, -9, { story: 1 }).ok, true);
  assert.equal(canPlaceSandboxPart(empty, 'clock_tower', 1, -9, { story: 2 }).ok, false);

  // Snap plaza_fountain onto cobble_street at worldY === 0.08
  const cobbleTarget = resolveSandboxPlacementTarget(-1, -18, 'cobble_street', 0, 1, []);
  const withCobble = {
    ...empty,
    sandboxPlacements: [
      {
        id: 'cob_1',
        partType: 'cobble_street' as const,
        gx: cobbleTarget.gx,
        gz: cobbleTarget.gz,
        rotY: 0,
        worldX: cobbleTarget.worldX,
        worldY: cobbleTarget.worldY,
        worldZ: cobbleTarget.worldZ,
        story: 1,
      },
    ],
  };
  assert.equal(canPlaceSandboxPart(withCobble, 'plaza_fountain', cobbleTarget.gx, cobbleTarget.gz, { story: 1 }).ok, true);
  const fountainTarget = resolveSandboxPlacementTarget(-1, -18, 'plaza_fountain', 0, 1, withCobble.sandboxPlacements);
  assert.equal(fountainTarget.worldY, 0.08);

  // Cannot place house-slab overlapping civic buildings
  const cottage = createSandboxPreset('cottage', 'center');
  const withHouse = { ...empty, sandboxPlacements: cottage.placements };
  assert.equal(canPlaceSandboxPart(withHouse, 'bakery_cafe', 1, 0, { story: 1 }).ok, false);
});

test('hamlet and market_plaza presets build full multi-district village with houses, landmarks, roads, and villagers', () => {
  const plaza = applyPresetToPlot([], 'market_plaza', 'town_square');
  const plazaMetrics = computeSandboxMetrics(plaza.placements);
  assert.ok(plazaMetrics.roadCount >= 16);
  assert.ok(plazaMetrics.civicCount >= 4);
  assert.ok(plazaMetrics.villagerCount >= 2);

  const hamlet = applyPresetToPlot([], 'hamlet', 'center');
  const hamletMetrics = computeSandboxMetrics(hamlet.placements);
  assert.ok(hamletMetrics.houseCount >= 3);
  assert.ok(hamletMetrics.civicCount >= 8);
  assert.ok(hamletMetrics.villagerCount >= 4);
  assert.ok(hamletMetrics.roadCount >= 30);

  // Title showcase spans South and North village districts
  const showcase = createTitleShowcasePlacements();
  assert.ok(showcase.some((p) => p.gz < -4), 'showcase includes north village districts');
  assert.ok(showcase.some((p) => p.partType === 'clock_tower'));
});

test('moveSandboxPlacement relocates & rotates built objects at $0 cost and preserves rules', () => {
  const empty = createInitialGameState();
  const dogTarget1 = resolveSandboxPlacementTarget(-1, -2, 'golden_retriever', 0, 1, []);
  const stallTarget1 = resolveSandboxPlacementTarget(3, 0, 'market_stall', 0, 1, []);
  const stateWithItems = {
    ...empty,
    budget: 0, // Moving must succeed even with $0 remaining
    sandboxPlacements: [
      {
        id: 'dog_1',
        partType: 'golden_retriever' as const,
        gx: dogTarget1.gx,
        gz: dogTarget1.gz,
        rotY: dogTarget1.rotY,
        worldX: dogTarget1.worldX,
        worldY: dogTarget1.worldY,
        worldZ: dogTarget1.worldZ,
        story: 1,
        style: 'linen' as const,
      },
      {
        id: 'stall_1',
        partType: 'market_stall' as const,
        gx: stallTarget1.gx,
        gz: stallTarget1.gz,
        rotY: stallTarget1.rotY,
        worldX: stallTarget1.worldX,
        worldY: stallTarget1.worldY,
        worldZ: stallTarget1.worldZ,
        story: 1,
      },
    ],
  };

  // In-place rotation (same bay, new rotY) works because ignorePlacementId skips self-overlap
  const rotatedDogTarget = resolveSandboxPlacementTarget(
    dogTarget1.worldX,
    dogTarget1.worldZ,
    'golden_retriever',
    1,
    1,
    stateWithItems.sandboxPlacements.filter((p) => p.id !== 'dog_1'),
  );
  const rotated = moveSandboxPlacement(stateWithItems, 'dog_1', rotatedDogTarget);
  assert.equal(rotated.ok, true);
  assert.equal(rotated.nextState.budget, 0);
  assert.equal(rotated.moved?.id, 'dog_1');
  assert.equal(rotated.moved?.style, 'linen');
  assert.equal(rotated.moved?.rotY, Math.PI / 2);

  // Moving to another empty bay succeeds
  const newDogTarget = resolveSandboxPlacementTarget(7, 2, 'golden_retriever', 2, 1, rotated.nextState.sandboxPlacements);
  const movedAway = moveSandboxPlacement(rotated.nextState, 'dog_1', newDogTarget);
  assert.equal(movedAway.ok, true);
  assert.equal(movedAway.moved?.gx, newDogTarget.gx);
  assert.equal(movedAway.moved?.gz, newDogTarget.gz);
  assert.equal(movedAway.previous?.gx, dogTarget1.gx);

  // Moving onto an occupied bay fails cleanly without mutating the original item
  const conflictTarget = resolveSandboxPlacementTarget(
    stallTarget1.worldX,
    stallTarget1.worldZ,
    'golden_retriever',
    0,
    1,
    movedAway.nextState.sandboxPlacements,
  );
  const blocked = moveSandboxPlacement(movedAway.nextState, 'dog_1', conflictTarget);
  assert.equal(blocked.ok, false);
  const unchangedDog = blocked.nextState.sandboxPlacements.find((p) => p.id === 'dog_1');
  assert.equal(unchangedDog?.gx, newDogTarget.gx);

  // Moving sofa_set to 2F without a slab fails
  const cottage = createSandboxPreset('cottage', 'center');
  const sofaTarget1F = resolveSandboxPlacementTarget(-1, -2, 'sofa_set', 0, 1, cottage.placements);
  const withSofa = {
    ...empty,
    sandboxPlacements: [
      ...cottage.placements,
      {
        id: 'sofa_move_test',
        partType: 'sofa_set' as const,
        gx: sofaTarget1F.gx,
        gz: sofaTarget1F.gz,
        rotY: 0,
        worldX: sofaTarget1F.worldX,
        worldY: sofaTarget1F.worldY,
        worldZ: sofaTarget1F.worldZ,
        story: 1,
      },
    ],
  };
  const sofa2FTarget = resolveSandboxPlacementTarget(-1, -2, 'sofa_set', 0, 2, cottage.placements);
  const invalid2F = moveSandboxPlacement(withSofa, 'sofa_move_test', sofa2FTarget);
  assert.equal(invalid2F.ok, false);
  assert.match(invalid2F.reason ?? '', /slab/i);

  // Moving wall_cladding updates its cutout variant when moved from a window frame edge to a bare edge
  const winFrameTarget = resolveSandboxPlacementTarget(-1.0, -2.95, 'window_frame', 0, 1, []);
  const winFrame = {
    id: 'win_f1',
    partType: 'window_frame' as const,
    gx: winFrameTarget.gx,
    gz: winFrameTarget.gz,
    edgeKey: winFrameTarget.edgeKey,
    rotY: winFrameTarget.rotY,
    worldX: winFrameTarget.worldX,
    worldY: winFrameTarget.worldY,
    worldZ: winFrameTarget.worldZ,
    story: 1,
  };
  const cladAtWindow = resolveSandboxPlacementTarget(-1.0, -2.95, 'wall_cladding', 0, 1, [winFrame]);
  assert.equal(cladAtWindow.variant, 'window');
  const wallState = {
    ...empty,
    sandboxPlacements: [
      winFrame,
      {
        id: 'clad_1',
        partType: 'wall_cladding' as const,
        gx: cladAtWindow.gx,
        gz: cladAtWindow.gz,
        edgeKey: cladAtWindow.edgeKey,
        rotY: cladAtWindow.rotY,
        worldX: cladAtWindow.worldX,
        worldY: cladAtWindow.worldY,
        worldZ: cladAtWindow.worldZ,
        story: 1,
        variant: cladAtWindow.variant,
      },
    ],
  };
  const bareEdgeTarget = resolveSandboxPlacementTarget(3.0, -2.95, 'wall_cladding', 0, 1, [winFrame]);
  assert.equal(bareEdgeTarget.variant, 'solid');
  const movedClad = moveSandboxPlacement(wallState, 'clad_1', bareEdgeTarget);
  assert.equal(movedClad.ok, true);
  assert.equal(movedClad.moved?.variant, 'solid');
  assert.equal(movedClad.moved?.edgeKey, bareEdgeTarget.edgeKey);
});

test('12 new realistic objects validate indoor/outdoor/civic rules and Firestore 40-char constraint', () => {
  const empty = createInitialGameState();
  const cottage = createSandboxPreset('cottage', 'center');
  const houseState = { ...empty, sandboxPlacements: cottage.placements };

  // Indoor furniture & electronics snap flush to 1F hardwood inside cottage and require slabs
  for (const indoorPart of [
    'grand_piano',
    'library_reading_nook',
    'vinyl_hifi_console',
    'home_gym_rack',
  ] as const) {
    assert.ok(indoorPart.length <= 40);
    assert.equal(canPlaceSandboxPart(empty, indoorPart, 1, 1, { story: 1 }).ok, false);
    assert.equal(canPlaceSandboxPart(houseState, indoorPart, 1, 0, { story: 1 }).ok, true);
    const target = resolveSandboxPlacementTarget(-1, -2, indoorPart, 0, 1, cottage.placements);
    assert.equal(target.worldY, 0.315);
  }

  // Outdoor yard objects stay on 1F open ground and are blocked inside house slabs or 2F
  for (const yardPart of [
    'outdoor_bbq_grill',
    'glass_greenhouse',
    'heritage_oak_swing',
    'beehive_apiary',
  ] as const) {
    assert.ok(yardPart.length <= 40);
    assert.equal(canPlaceSandboxPart(houseState, yardPart, 1, 0, { story: 1 }).ok, false);
    assert.equal(canPlaceSandboxPart(houseState, yardPart, 4, 2, { story: 2 }).ok, false);
    assert.equal(canPlaceSandboxPart(houseState, yardPart, 4, 2, { story: 1 }).ok, true);
    const target = resolveSandboxPlacementTarget(5, 2, yardPart, 0, 1, cottage.placements);
    assert.equal(target.worldY, 0);
  }

  // New Phase 9 civic & commercial buildings stay on 1F and avoid house slabs
  for (const civicPart of [
    'corner_general_store',
    'village_windmill',
    'village_playground',
    'transit_bike_shelter',
  ] as const) {
    assert.ok(civicPart.length <= 40);
    assert.equal(canPlaceSandboxPart(houseState, civicPart, 1, 0, { story: 1 }).ok, false);
    assert.equal(canPlaceSandboxPart(empty, civicPart, 1, -9, { story: 2 }).ok, false);
    assert.equal(canPlaceSandboxPart(empty, civicPart, 1, -9, { story: 1 }).ok, true);
  }
});

