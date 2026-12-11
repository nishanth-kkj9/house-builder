import {
  isBaseSlabPart,
  isEdgePart,
  isIndoorAnimalPart,
  isIndoorPlantPart,
  isInteriorPart,
  isOutdoorAnimalPart,
  isOutdoorPlantPart,
  isVillagePart,
} from './catalog';
import type {
  PartType,
  SandboxPlacement,
  SandboxTarget,
  StoryLevel,
} from './catalogTypes';

export function getStoryBaseY(story: StoryLevel): number {
  return (story - 1) * 2.6;
}

export function resolveSandboxPlacementTarget(
  hitX: number,
  hitZ: number,
  partType: PartType,
  rotationSteps: number,
  story: StoryLevel,
  existingPlacements: SandboxPlacement[],
): SandboxTarget {
  const storyBaseY = getStoryBaseY(story);

  if (isEdgePart(partType)) {
    const fx = hitX / 2 + 1.5;
    const fz = hitZ / 2 + 1;

    const hGx = Math.round(fx);
    const hLineZIdx = Math.round(fz + 0.5);
    const hWorldZ = (hLineZIdx - 1.5) * 2;
    const distH = Math.abs(hitZ - hWorldZ);

    const vGz = Math.round(fz);
    const vLineXIdx = Math.round(fx + 0.5);
    const vWorldX = (vLineXIdx - 2) * 2;
    const distV = Math.abs(hitX - vWorldX);

    const useHorizontal = distH <= distV;
    const gx = useHorizontal ? hGx : vLineXIdx;
    const gz = useHorizontal ? hLineZIdx : vGz;
    const edgeKey = useHorizontal ? `H:${gx}:${gz}` : `V:${gx}:${gz}`;
    const worldX = useHorizontal ? (gx - 1.5) * 2 : vWorldX;
    const worldZ = useHorizontal ? hWorldZ : (gz - 1) * 2;
    const rotY = useHorizontal
      ? rotationSteps % 2 === 0
        ? 0
        : Math.PI
      : rotationSteps % 2 === 0
        ? Math.PI / 2
        : -Math.PI / 2;

    let variant: 'solid' | 'window' | 'door' | undefined;
    if (partType === 'wall_cladding') {
      const sameEdge = existingPlacements.filter(
        (p) => p.edgeKey === edgeKey && p.story === story,
      );
      if (sameEdge.some((p) => p.partType === 'window_frame' || p.partType === 'window_unit')) {
        variant = 'window';
      } else if (
        sameEdge.some(
          (p) =>
            p.partType === 'door_frame' ||
            p.partType === 'door_unit' ||
            p.partType === 'arch_opening',
        )
      ) {
        variant = 'door';
      } else {
        variant = 'solid';
      }
    }

    return {
      gx,
      gz,
      edgeKey,
      worldX,
      worldY: partType === 'garden_fence' ? 0 : storyBaseY + 0.25,
      worldZ,
      rotY,
      story,
      variant,
    };
  }

  const gx = Math.round(hitX / 2 + 1.5);
  const gz = Math.round(hitZ / 2 + 1);
  const worldX = (gx - 1.5) * 2;
  const worldZ = (gz - 1) * 2;
  const rotY = (rotationSteps * Math.PI) / 2;

  let worldY = storyBaseY;
  if (isBaseSlabPart(partType)) {
    worldY = storyBaseY;
  } else if (partType === 'hardwood_floor' || partType === 'porch_deck') {
    worldY = storyBaseY + 0.27;
  } else if (isInteriorPart(partType)) {
    const hasWoodFloor = existingPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (p.partType === 'hardwood_floor' || p.partType === 'porch_deck'),
    );
    worldY = storyBaseY + (hasWoodFloor ? 0.315 : 0.265);
  } else if (isIndoorPlantPart(partType) || isIndoorAnimalPart(partType)) {
    const hasWoodFloor = existingPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (p.partType === 'hardwood_floor' || p.partType === 'porch_deck'),
    );
    const hasSlab = existingPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        isBaseSlabPart(p.partType),
    );
    const hasCobble = existingPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && p.partType === 'cobble_street',
    );
    worldY = storyBaseY + (hasWoodFloor ? 0.315 : hasSlab ? 0.265 : hasCobble ? 0.08 : 0);
  } else if (partType === 'roof_truss' || partType === 'porch_roof') {
    worldY = storyBaseY + 2.82;
  } else if (
    partType === 'roof_shingles' ||
    partType === 'metal_roof' ||
    partType === 'skylight_roof'
  ) {
    worldY = storyBaseY + 3.65;
  } else if (partType === 'cobble_street' || partType === 'timber_bridge') {
    worldY = 0;
  } else if (isVillagePart(partType)) {
    const hasCobble = existingPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === 1 && p.partType === 'cobble_street',
    );
    worldY = hasCobble ? 0.08 : 0;
  } else if (
    partType === 'stone_chimney' ||
    partType === 'hvac_utility' ||
    partType === 'front_walkway' ||
    partType === 'pergola_patio' ||
    partType === 'outdoor_bbq_grill' ||
    isOutdoorPlantPart(partType) ||
    isOutdoorAnimalPart(partType)
  ) {
    const hasCobble = existingPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === 1 && p.partType === 'cobble_street',
    );
    worldY = hasCobble ? 0.08 : 0;
  }

  return {
    gx,
    gz,
    worldX,
    worldY,
    worldZ,
    rotY,
    story,
  };
}
