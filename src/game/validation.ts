import {
  FINISH_EDGE_PARTS,
  FRAME_EDGE_PARTS,
  PART_DEFINITIONS,
  isAnimalPart,
  isBaseSlabPart,
  isEdgePart,
  isIndoorAnimalPart,
  isIndoorPlantPart,
  isInteriorPart,
  isOutdoorAnimalPart,
  isOutdoorPlantPart,
  isPlantPart,
  isVillageCivicBuildingPart,
  isVillagePart,
} from './catalog';
import {
  GRID_MAX_GX,
  GRID_MAX_GZ,
  GRID_MIN_GX,
  GRID_MIN_GZ,
  MAX_STORY,
  MIN_STORY,
  PLOT_CONFIGS,
  type ConstructionGameState,
  type ExteriorStyleId,
  type InspectionReport,
  type PartType,
  type PlacementValidationResult,
  type PlotFocusId,
  type SandboxMetrics,
  type SandboxPlacement,
  type SandboxTarget,
  type StoryLevel,
} from './catalogTypes';

export function canPlaceSandboxPart(
  state: ConstructionGameState,
  partType: PartType,
  gx: number,
  gz: number,
  options?: { story?: StoryLevel; edgeKey?: string; ignorePlacementId?: string },
): PlacementValidationResult {
  const story = options?.story ?? state.activeStory ?? 1;
  const edgeKey = options?.edgeKey;
  const ignorePlacementId = options?.ignorePlacementId;
  const activePlacements = ignorePlacementId
    ? state.sandboxPlacements.filter((p) => p.id !== ignorePlacementId)
    : state.sandboxPlacements;
  const stateView =
    activePlacements === state.sandboxPlacements
      ? state
      : { ...state, sandboxPlacements: activePlacements };

  if (story < MIN_STORY || story > MAX_STORY) {
    return { ok: false, reason: `Height limit is ${MAX_STORY}F.` };
  }

  if (edgeKey) {
    const isH = edgeKey.startsWith('H:');
    if (isH && (gx < GRID_MIN_GX || gx > GRID_MAX_GX || gz < GRID_MIN_GZ || gz > GRID_MAX_GZ + 1)) {
      return { ok: false, reason: 'Stay within the village boundary.' };
    }
    if (!isH && (gx < GRID_MIN_GX || gx > GRID_MAX_GX + 1 || gz < GRID_MIN_GZ || gz > GRID_MAX_GZ)) {
      return { ok: false, reason: 'Stay within the village boundary.' };
    }
  } else if (gx < GRID_MIN_GX || gx > GRID_MAX_GX || gz < GRID_MIN_GZ || gz > GRID_MAX_GZ) {
    return { ok: false, reason: 'Stay within the village boundary.' };
  }

  const def = PART_DEFINITIONS[partType];
  if (!ignorePlacementId && state.budget < def.cost) {
    return { ok: false, reason: 'Insufficient funds for this material.' };
  }

  if (
    story > 1 &&
    (partType === 'porch_footing' ||
      partType === 'garage_slab' ||
      partType === 'porch_deck' ||
      partType === 'stone_chimney' ||
      partType === 'hvac_utility' ||
      partType === 'front_walkway' ||
      partType === 'pergola_patio' ||
      partType === 'outdoor_bbq_grill' ||
      partType === 'garage_door' ||
      partType === 'garden_fence' ||
      isOutdoorPlantPart(partType) ||
      isOutdoorAnimalPart(partType) ||
      isVillagePart(partType))
  ) {
    return {
      ok: false,
      reason: 'Switch to 1F for ground-level footings, village streets, civic landmarks, yards, and animals.',
    };
  }

  if (edgeKey) {
    const sameEdge = stateView.sandboxPlacements.filter(
      (p) => p.edgeKey === edgeKey && p.story === story,
    );
    if (partType === 'garden_fence') {
      if (sameEdge.length > 0) {
        return { ok: false, reason: 'A fence or wall already occupies this edge.' };
      }
      return { ok: true };
    }
    if (sameEdge.some((p) => p.partType === 'garden_fence')) {
      return { ok: false, reason: 'Remove the cedar fence on this edge before building a wall.' };
    }
    if (FRAME_EDGE_PARTS.has(partType) && sameEdge.some((p) => FRAME_EDGE_PARTS.has(p.partType))) {
      return { ok: false, reason: 'A timber frame already occupies this wall edge.' };
    }
    if (partType === 'wall_cladding' && sameEdge.some((p) => p.partType === 'wall_cladding')) {
      return { ok: false, reason: 'Exterior cladding is already installed on this edge.' };
    }
    if (
      (partType === 'window_unit' || partType === 'door_unit' || partType === 'garage_door') &&
      sameEdge.some(
        (p) =>
          p.partType === 'window_unit' ||
          p.partType === 'door_unit' ||
          p.partType === 'garage_door',
      )
    ) {
      return { ok: false, reason: 'A window, door, or garage door is already mounted on this edge.' };
    }
    if (FINISH_EDGE_PARTS.has(partType)) {
      return { ok: true };
    }
  }

  if (isBaseSlabPart(partType)) {
    const exists = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (exists) {
      return {
        ok: false,
        reason:
          story > 1
            ? `Level ${story}F deck slab or balcony already placed in this bay.`
            : 'Foundation or driveway pad already poured in this bay.',
      };
    }
    if (story > 1) {
      const belowStory = (story - 1) as StoryLevel;
      const hasSupportBelow = stateView.sandboxPlacements.some(
        (p) => p.story === belowStory && Math.abs(p.gx - gx) <= 1 && Math.abs(p.gz - gz) <= 1,
      );
      const hasSameStoryTie =
        partType === 'balcony_deck' &&
        stateView.sandboxPlacements.some(
          (p) => p.story === story && Math.abs(p.gx - gx) <= 1 && Math.abs(p.gz - gz) <= 1,
        );
      if (!hasSupportBelow && !hasSameStoryTie) {
        return {
          ok: false,
          reason: `Build ${belowStory}F structure underneath before framing a ${story}F deck.`,
        };
      }
    }
    return { ok: true };
  }

  if (partType === 'hardwood_floor' || partType === 'porch_deck') {
    const hasBase = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (!hasBase) {
      return {
        ok: false,
        reason:
          story > 1
            ? `Place a ${story}F slab deck beneath flooring first.`
            : 'Pour a concrete foundation beneath flooring first.',
      };
    }
    const alreadyFloored = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (p.partType === 'hardwood_floor' || p.partType === 'porch_deck'),
    );
    if (alreadyFloored) {
      return { ok: false, reason: 'Flooring is already installed in this bay.' };
    }
  }

  if (isInteriorPart(partType)) {
    const hasFloorSlab = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (!hasFloorSlab) {
      return {
        ok: false,
        reason:
          story > 1
            ? `Place a ${story}F floor slab in this bay before adding interior items.`
            : 'Pour a floor slab in this bay before adding interior items.',
      };
    }
    const occupied = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (isInteriorPart(p.partType) || isPlantPart(p.partType) || isAnimalPart(p.partType)),
    );
    if (occupied) {
      return { ok: false, reason: 'A furniture, electronic, plant, or animal item is already placed in this bay.' };
    }
    return { ok: true };
  }

  if (isIndoorPlantPart(partType)) {
    const hasFloorSlab = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (story > 1 && !hasFloorSlab) {
      return {
        ok: false,
        reason: `Place a ${story}F floor slab or balcony deck before adding potted plants.`,
      };
    }
    const occupied = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (isInteriorPart(p.partType) ||
          isPlantPart(p.partType) ||
          isAnimalPart(p.partType) ||
          (isVillagePart(p.partType) && p.partType !== 'cobble_street') ||
          p.partType === 'pergola_patio'),
    );
    if (occupied) {
      return { ok: false, reason: 'A furniture, electronic, plant, or animal item is already placed in this bay.' };
    }
    return { ok: true };
  }

  if (isIndoorAnimalPart(partType)) {
    const hasFloorSlab = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (story > 1 && !hasFloorSlab) {
      return {
        ok: false,
        reason: `Place a ${story}F floor slab or balcony deck before adding indoor pets.`,
      };
    }
    const occupied = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (isInteriorPart(p.partType) ||
          isPlantPart(p.partType) ||
          isAnimalPart(p.partType) ||
          (isVillagePart(p.partType) && p.partType !== 'cobble_street') ||
          p.partType === 'pergola_patio'),
    );
    if (occupied) {
      return { ok: false, reason: 'Another item or pet already occupies this bay.' };
    }
    return { ok: true };
  }

  if (isVillagePart(partType)) {
    const hasFloorSlab = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === 1 && isBaseSlabPart(p.partType),
    );
    if (hasFloorSlab) {
      return {
        ok: false,
        reason: 'Place village streets, shops, landmarks, and plazas outside house foundation slabs.',
      };
    }

    if (partType === 'cobble_street') {
      const blockedForCobble = stateView.sandboxPlacements.some(
        (p) =>
          p.gx === gx &&
          p.gz === gz &&
          p.story === 1 &&
          (p.partType === 'cobble_street' ||
            p.partType === 'timber_bridge' ||
            p.partType === 'front_walkway' ||
            p.partType === 'koi_water_garden'),
      );
      if (blockedForCobble) {
        return { ok: false, reason: 'This bay already has street paving, a bridge, or a water feature.' };
      }
      return { ok: true };
    }

    if (partType === 'timber_bridge') {
      const occupied = stateView.sandboxPlacements.some(
        (p) => p.gx === gx && p.gz === gz && p.story === 1,
      );
      if (occupied) {
        return { ok: false, reason: 'Clear this bay before spanning a timber footbridge.' };
      }
      return { ok: true };
    }

    const occupied = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === 1 &&
        p.partType !== 'cobble_street',
    );
    if (occupied) {
      return { ok: false, reason: 'Another village landmark, fixture, or plant occupies this bay.' };
    }
    return { ok: true };
  }

  if (
    isOutdoorPlantPart(partType) ||
    isOutdoorAnimalPart(partType) ||
    partType === 'pergola_patio' ||
    partType === 'outdoor_bbq_grill'
  ) {
    const hasFloorSlab = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (hasFloorSlab) {
      return {
        ok: false,
        reason: isOutdoorAnimalPart(partType)
          ? 'Place chicken coops, birdbaths, apiaries, and bunny hutches outside house slabs.'
          : 'Place yard trees, greenhouses, BBQ grills, pergolas, and flower beds outside house slabs.',
      };
    }
    const occupied = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (isPlantPart(p.partType) ||
          isAnimalPart(p.partType) ||
          (isVillagePart(p.partType) && p.partType !== 'cobble_street') ||
          p.partType === 'pergola_patio' ||
          p.partType === 'outdoor_bbq_grill' ||
          p.partType === 'front_walkway' ||
          p.partType === 'stone_chimney' ||
          p.partType === 'hvac_utility'),
    );
    if (occupied) {
      return { ok: false, reason: 'A plant, animal habitat, or yard fixture already occupies this bay.' };
    }
    return { ok: true };
  }

  if (
    partType === 'roof_shingles' ||
    partType === 'metal_roof' ||
    partType === 'skylight_roof' ||
    partType === 'roof_truss' ||
    partType === 'porch_roof'
  ) {
    const hasWallNearby = stateView.sandboxPlacements.some(
      (p) =>
        p.story === story &&
        Math.abs(p.gx - gx) <= 1 &&
        Math.abs(p.gz - gz) <= 1 &&
        (p.partType === 'stud_wall' ||
          p.partType === 'window_frame' ||
          p.partType === 'door_frame' ||
          p.partType === 'arch_opening' ||
          p.partType === 'wall_cladding' ||
          p.partType === 'porch_frame'),
    );
    if (!hasWallNearby) {
      return {
        ok: false,
        reason: `Build supporting walls on ${story}F before placing trusses or roofing.`,
      };
    }
  }

  return { ok: true };
}

export function moveSandboxPlacement(
  state: ConstructionGameState,
  placementId: string,
  target: SandboxTarget,
): {
  ok: boolean;
  nextState: ConstructionGameState;
  previous?: SandboxPlacement;
  moved?: SandboxPlacement;
  reason?: string;
} {
  const existing = state.sandboxPlacements.find((p) => p.id === placementId);
  if (!existing) {
    return { ok: false, nextState: state, reason: 'Selected object is no longer on the lot.' };
  }
  const check = canPlaceSandboxPart(state, existing.partType, target.gx, target.gz, {
    story: target.story,
    edgeKey: target.edgeKey,
    ignorePlacementId: placementId,
  });
  if (!check.ok) {
    return {
      ok: false,
      nextState: { ...state, mistakesPrevented: state.mistakesPrevented + 1 },
      reason: check.reason,
    };
  }
  const moved: SandboxPlacement = {
    ...existing,
    gx: target.gx,
    gz: target.gz,
    edgeKey: target.edgeKey,
    rotY: target.rotY,
    worldX: target.worldX,
    worldY: target.worldY,
    worldZ: target.worldZ,
    story: target.story,
    variant: target.variant ?? existing.variant,
  };
  return {
    ok: true,
    nextState: {
      ...state,
      sandboxPlacements: state.sandboxPlacements.map((p) => (p.id === placementId ? moved : p)),
    },
    previous: existing,
    moved,
  };
}

export function undoLastSandboxPlacement(state: ConstructionGameState): {
  nextState: ConstructionGameState;
  removed?: SandboxPlacement;
} {
  if (state.sandboxPlacements.length === 0) {
    return { nextState: state };
  }
  const removed = state.sandboxPlacements[state.sandboxPlacements.length - 1];
  const refund = PART_DEFINITIONS[removed.partType].cost;
  return {
    nextState: {
      ...state,
      budget: state.budget + refund,
      sandboxPlacements: state.sandboxPlacements.slice(0, -1),
    },
    removed,
  };
}

export function redoSandboxPlacement(
  state: ConstructionGameState,
  placement: SandboxPlacement,
): {
  nextState: ConstructionGameState;
  restored: boolean;
} {
  const cost = PART_DEFINITIONS[placement.partType].cost;
  if (state.budget < cost) {
    return { nextState: state, restored: false };
  }
  return {
    nextState: {
      ...state,
      budget: state.budget - cost,
      sandboxPlacements: [...state.sandboxPlacements, placement],
    },
    restored: true,
  };
}

const STYLEABLE_EXTERIOR_PARTS = new Set<PartType>([
  'wall_cladding',
  'roof_shingles',
  'metal_roof',
  'skylight_roof',
  'porch_roof',
]);

export function applyExteriorStyleToPlot(
  placements: SandboxPlacement[],
  style: ExteriorStyleId,
  plotFocus: PlotFocusId,
): {
  placements: SandboxPlacement[];
  updatedCount: number;
} {
  let updatedCount = 0;
  const cfg = plotFocus === 'all' ? null : PLOT_CONFIGS[plotFocus];
  const next = placements.map((p) => {
    if (!STYLEABLE_EXTERIOR_PARTS.has(p.partType)) return p;
    if (cfg && (p.gx < cfg.minGx || p.gx > cfg.maxGx || p.gz < cfg.minGz || p.gz > cfg.maxGz)) {
      return p;
    }
    if (p.style === style) return p;
    updatedCount++;
    return { ...p, style };
  });
  return { placements: updatedCount > 0 ? next : placements, updatedCount };
}

function countConnectedHouses(placements: SandboxPlacement[]): number {
  const groundCells = new Map<string, [number, number]>();
  for (const p of placements) {
    if (
      p.story === 1 &&
      (p.partType === 'foundation_slab' ||
        p.partType === 'porch_footing' ||
        p.partType === 'stud_wall' ||
        p.partType === 'window_frame' ||
        p.partType === 'door_frame')
    ) {
      groundCells.set(`${p.gx},${p.gz}`, [p.gx, p.gz]);
    }
  }
  if (groundCells.size === 0) return placements.some((p) => isBaseSlabPart(p.partType)) ? 1 : 0;

  const visited = new Set<string>();
  let houses = 0;
  for (const [key, start] of groundCells.entries()) {
    if (visited.has(key)) continue;
    houses++;
    const queue: Array<[number, number]> = [start];
    visited.add(key);
    while (queue.length > 0) {
      const [cx, cz] = queue.shift()!;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx === 0 && dz === 0) continue;
          const nKey = `${cx + dx},${cz + dz}`;
          if (groundCells.has(nKey) && !visited.has(nKey)) {
            visited.add(nKey);
            queue.push([cx + dx, cz + dz]);
          }
        }
      }
    }
  }
  return houses;
}

export function computeSandboxMetrics(placements: SandboxPlacement[]): SandboxMetrics {
  const floorKeys = new Set<string>();
  let maxStory: StoryLevel = 1;
  let wallCount = 0;
  let roofCount = 0;
  let civicCount = 0;
  let villagerCount = 0;
  let roadCount = 0;

  for (const p of placements) {
    if (p.story > maxStory) maxStory = p.story;
    if (isBaseSlabPart(p.partType) || isVillageCivicBuildingPart(p.partType)) {
      floorKeys.add(`${p.gx}_${p.gz}_${p.story}`);
    }
    if (isEdgePart(p.partType) && p.partType !== 'garden_fence') wallCount++;
    if (
      p.partType === 'roof_shingles' ||
      p.partType === 'metal_roof' ||
      p.partType === 'skylight_roof' ||
      p.partType === 'porch_roof'
    ) {
      roofCount++;
    }
    if (isVillageCivicBuildingPart(p.partType)) civicCount++;
    if (p.partType === 'village_folk') villagerCount += 2;
    if (p.partType === 'cobble_street' || p.partType === 'timber_bridge') roadCount++;
  }

  return {
    totalParts: placements.length,
    houseCount: countConnectedHouses(placements),
    civicCount,
    villagerCount,
    roadCount,
    footprintSqFt: floorKeys.size * 43,
    stories: maxStory,
    wallCount,
    roofCount,
  };
}

export function computeInspectionReport(state: ConstructionGameState): InspectionReport {
  const metrics = computeSandboxMetrics(state.sandboxPlacements);
  let decorCount = 0;
  for (const p of state.sandboxPlacements) {
    if (
      isInteriorPart(p.partType) ||
      isPlantPart(p.partType) ||
      isAnimalPart(p.partType) ||
      isVillagePart(p.partType)
    ) {
      decorCount++;
    }
  }

  const structuralScore = Math.min(
    100,
    58 +
      Math.min(
        42,
        metrics.wallCount * 2 +
          metrics.civicCount * 4 +
          Math.floor(metrics.footprintSqFt / 43) * 3,
      ),
  );
  const weatherproofScore = Math.min(
    100,
    50 +
      Math.min(26, Math.round(metrics.wallCount * 1.5)) +
      Math.min(24, (metrics.roofCount + metrics.civicCount) * 5),
  );
  const livabilityScore = Math.min(
    100,
    55 + Math.min(45, decorCount * 8 + (metrics.stories > 1 ? 8 : 0)),
  );
  const efficiencyPenalty = Math.min(10, Math.floor(state.mistakesPrevented / 4));
  const craftsmanshipScore = Math.max(88, 100 - efficiencyPenalty);
  const overallPercent = Math.round(
    (structuralScore + weatherproofScore + livabilityScore + craftsmanshipScore) / 4,
  );
  const grade: InspectionReport['grade'] =
    overallPercent >= 96
      ? 'A+'
      : overallPercent >= 90
        ? 'A'
        : overallPercent >= 82
          ? 'B+'
          : overallPercent >= 72
            ? 'B'
            : 'C';

  return {
    structuralScore,
    weatherproofScore,
    livabilityScore,
    craftsmanshipScore,
    overallPercent,
    grade,
    partsBuilt: metrics.totalParts,
    houseCount: metrics.houseCount,
    civicCount: metrics.civicCount,
    villagerCount: metrics.villagerCount,
    footprintSqFt: metrics.footprintSqFt,
    decorCount,
    stories: metrics.stories,
    budgetRemaining: state.budget,
    elapsedSeconds: Math.round(state.elapsedSeconds),
  };
}
