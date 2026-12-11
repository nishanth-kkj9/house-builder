import { PART_DEFINITIONS, isEdgePart } from './catalog';
import type {
  ConstructionGameState,
  ExteriorStyleId,
  PartType,
  SandboxPlacement,
  SandboxTarget,
  StoryLevel,
} from './catalogTypes';
import { getStoryBaseY, resolveSandboxPlacementTarget } from './grid';
import { createRng } from './rng';
import { canPlaceSandboxPart } from './validation';

export interface BlueprintPart {
  partType: PartType;
  dx: number;
  dz: number;
  rotY: number;
  story: StoryLevel;
  edgeDir?: 'H' | 'V';
  variant?: 'solid' | 'window' | 'door';
  style?: ExteriorStyleId;
}

export interface SchematicBlueprintV1 {
  v: 1;
  name: string;
  parts: BlueprintPart[];
}

export function computeDragTargets(
  startGx: number,
  startGz: number,
  endGx: number,
  endGz: number,
  partType: PartType,
  rotationSteps: number,
  story: StoryLevel,
  existingPlacements: SandboxPlacement[],
  lineOnly = false,
): SandboxTarget[] {
  const targets: SandboxTarget[] = [];

  if (lineOnly || isEdgePart(partType)) {
    const dx = endGx - startGx;
    const dz = endGz - startGz;
    const horizontal = Math.abs(dx) >= Math.abs(dz);
    if (horizontal) {
      const minX = Math.min(startGx, endGx);
      const maxX = Math.max(startGx, endGx);
      for (let gx = minX; gx <= maxX; gx++) {
        const hitX = (gx - 1.5) * 2;
        const hitZ = isEdgePart(partType) ? (startGz - 1) * 2 - 0.92 : (startGz - 1) * 2;
        targets.push(
          resolveSandboxPlacementTarget(
            hitX,
            hitZ,
            partType,
            rotationSteps,
            story,
            existingPlacements,
          ),
        );
      }
    } else {
      const minZ = Math.min(startGz, endGz);
      const maxZ = Math.max(startGz, endGz);
      for (let gz = minZ; gz <= maxZ; gz++) {
        const hitX = isEdgePart(partType) ? (startGx - 1.5) * 2 - 0.92 : (startGx - 1.5) * 2;
        const hitZ = (gz - 1) * 2;
        targets.push(
          resolveSandboxPlacementTarget(
            hitX,
            hitZ,
            partType,
            rotationSteps,
            story,
            existingPlacements,
          ),
        );
      }
    }
    return targets;
  }

  const minX = Math.min(startGx, endGx);
  const maxX = Math.max(startGx, endGx);
  const minZ = Math.min(startGz, endGz);
  const maxZ = Math.max(startGz, endGz);

  for (let gz = minZ; gz <= maxZ; gz++) {
    for (let gx = minX; gx <= maxX; gx++) {
      const hitX = (gx - 1.5) * 2;
      const hitZ = (gz - 1) * 2;
      targets.push(
        resolveSandboxPlacementTarget(
          hitX,
          hitZ,
          partType,
          rotationSteps,
          story,
          existingPlacements,
        ),
      );
    }
  }
  return targets;
}

export function simulateBatchPlacement(
  state: ConstructionGameState,
  entries: Array<{ partType: PartType; target: SandboxTarget; style?: ExteriorStyleId }>,
): {
  nextState: ConstructionGameState;
  placed: SandboxPlacement[];
  skippedCount: number;
  totalCost: number;
} {
  let simState = state;
  const placed: SandboxPlacement[] = [];
  let skippedCount = 0;
  let totalCost = 0;
  let seed = state.simSeed;

  for (const entry of entries) {
    const check = canPlaceSandboxPart(simState, entry.partType, entry.target.gx, entry.target.gz, {
      story: entry.target.story,
      edgeKey: entry.target.edgeKey,
    });
    if (!check.ok) {
      skippedCount++;
      continue;
    }

    const def = PART_DEFINITIONS[entry.partType];
    const rng = createRng(seed + placed.length + 1);
    const idToken = rng.nextInt(999999);
    seed = (seed + 1) >>> 0;

    const placedItem: SandboxPlacement = {
      id: `bp_${Date.now()}_${placed.length}_${idToken}`,
      partType: entry.partType,
      gx: entry.target.gx,
      gz: entry.target.gz,
      edgeKey: entry.target.edgeKey,
      rotY: entry.target.rotY,
      worldX: entry.target.worldX,
      worldY: entry.target.worldY,
      worldZ: entry.target.worldZ,
      story: entry.target.story,
      variant: entry.target.variant,
      style: entry.style ?? simState.selectedStyle,
    };

    placed.push(placedItem);
    totalCost += def.cost;
    simState = {
      ...simState,
      simSeed: seed,
      budget: simState.budget - def.cost,
      sandboxPlacements: [...simState.sandboxPlacements, placedItem],
    };
  }

  return { nextState: simState, placed, skippedCount, totalCost };
}

export function exportSelectionAsSchematic(
  placements: SandboxPlacement[],
  name = 'Custom Schematic',
): SchematicBlueprintV1 | null {
  if (placements.length === 0) return null;
  let minGx = Infinity;
  let minGz = Infinity;
  let minStory = Infinity;
  for (const p of placements) {
    if (p.gx < minGx) minGx = p.gx;
    if (p.gz < minGz) minGz = p.gz;
    if (p.story < minStory) minStory = p.story;
  }

  const parts: BlueprintPart[] = placements.map((p) => {
    let edgeDir: 'H' | 'V' | undefined;
    if (p.edgeKey?.startsWith('H:')) edgeDir = 'H';
    else if (p.edgeKey?.startsWith('V:')) edgeDir = 'V';
    return {
      partType: p.partType,
      dx: p.gx - minGx,
      dz: p.gz - minGz,
      rotY: p.rotY,
      story: Math.max(1, p.story - minStory + 1),
      edgeDir,
      variant: p.variant,
      style: p.style,
    };
  });

  return {
    v: 1,
    name: name.trim().slice(0, 48) || 'Custom Schematic',
    parts,
  };
}

export function parseSchematicBlueprint(raw: string | null): SchematicBlueprintV1 | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SchematicBlueprintV1>;
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.parts) || parsed.parts.length === 0) {
      return null;
    }
    const validParts: BlueprintPart[] = [];
    for (const part of parsed.parts.slice(0, 400)) {
      if (!part || typeof part !== 'object') continue;
      if (typeof part.partType !== 'string' || !(part.partType in PART_DEFINITIONS)) continue;
      if (!Number.isFinite(part.dx) || !Number.isFinite(part.dz) || !Number.isFinite(part.story)) {
        continue;
      }
      validParts.push({
        partType: part.partType as PartType,
        dx: Math.round(Number(part.dx)),
        dz: Math.round(Number(part.dz)),
        rotY: Number.isFinite(part.rotY) ? Number(part.rotY) : 0,
        story: Math.max(1, Math.min(8, Math.round(Number(part.story)))),
        edgeDir: part.edgeDir === 'H' || part.edgeDir === 'V' ? part.edgeDir : undefined,
        variant:
          part.variant === 'solid' || part.variant === 'window' || part.variant === 'door'
            ? part.variant
            : undefined,
        style: part.style,
      });
    }
    if (validParts.length === 0) return null;
    return {
      v: 1,
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim().slice(0, 48) : 'Imported Schematic',
      parts: validParts,
    };
  } catch {
    return null;
  }
}

export function resolveSchematicEntries(
  blueprint: SchematicBlueprintV1,
  anchorGx: number,
  anchorGz: number,
  anchorStory: StoryLevel,
  existingPlacements: SandboxPlacement[],
): Array<{ partType: PartType; target: SandboxTarget; style?: ExteriorStyleId }> {
  const entries: Array<{ partType: PartType; target: SandboxTarget; style?: ExteriorStyleId }> = [];
  const runningPlacements = [...existingPlacements];

  for (const bp of blueprint.parts) {
    const gx = anchorGx + bp.dx;
    const gz = anchorGz + bp.dz;
    const story = Math.max(1, Math.min(8, anchorStory + (bp.story - 1)));
    const storyBaseY = getStoryBaseY(story);

    if (bp.edgeDir) {
      const edgeKey = `${bp.edgeDir}:${gx}:${gz}`;
      const worldX = bp.edgeDir === 'H' ? (gx - 1.5) * 2 : (gx - 2) * 2;
      const worldZ = bp.edgeDir === 'H' ? (gz - 1.5) * 2 : (gz - 1) * 2;
      const target: SandboxTarget = {
        gx,
        gz,
        edgeKey,
        worldX,
        worldY: bp.partType === 'garden_fence' ? 0 : storyBaseY + 0.25,
        worldZ,
        rotY: bp.rotY,
        story,
        variant: bp.variant,
      };
      entries.push({ partType: bp.partType, target, style: bp.style });
      continue;
    }

    const hitX = (gx - 1.5) * 2;
    const hitZ = (gz - 1) * 2;
    const resolved = resolveSandboxPlacementTarget(
      hitX,
      hitZ,
      bp.partType,
      Math.round(bp.rotY / (Math.PI / 2)) % 4,
      story,
      runningPlacements,
    );
    entries.push({ partType: bp.partType, target: resolved, style: bp.style });
    runningPlacements.push({
      id: `sim_${entries.length}`,
      partType: bp.partType,
      gx: resolved.gx,
      gz: resolved.gz,
      rotY: resolved.rotY,
      worldX: resolved.worldX,
      worldY: resolved.worldY,
      worldZ: resolved.worldZ,
      story: resolved.story,
    });
  }

  return entries;
}

export const BUILTIN_BLUEPRINTS: SchematicBlueprintV1[] = [
  {
    v: 1,
    name: 'Starter Cottage Shell',
    parts: [
      { partType: 'foundation_slab', dx: 0, dz: 0, rotY: 0, story: 1 },
      { partType: 'foundation_slab', dx: 1, dz: 0, rotY: 0, story: 1 },
      { partType: 'foundation_slab', dx: 0, dz: 1, rotY: 0, story: 1 },
      { partType: 'foundation_slab', dx: 1, dz: 1, rotY: 0, story: 1 },
      { partType: 'stud_wall', dx: 0, dz: 0, rotY: 0, story: 1, edgeDir: 'H' },
      { partType: 'window_frame', dx: 1, dz: 0, rotY: 0, story: 1, edgeDir: 'H' },
      { partType: 'door_frame', dx: 0, dz: 2, rotY: Math.PI, story: 1, edgeDir: 'H' },
      { partType: 'window_frame', dx: 1, dz: 2, rotY: Math.PI, story: 1, edgeDir: 'H' },
      { partType: 'stud_wall', dx: 0, dz: 0, rotY: Math.PI / 2, story: 1, edgeDir: 'V' },
      { partType: 'stud_wall', dx: 0, dz: 1, rotY: Math.PI / 2, story: 1, edgeDir: 'V' },
      { partType: 'stud_wall', dx: 2, dz: 0, rotY: -Math.PI / 2, story: 1, edgeDir: 'V' },
      { partType: 'stud_wall', dx: 2, dz: 1, rotY: -Math.PI / 2, story: 1, edgeDir: 'V' },
    ],
  },
  {
    v: 1,
    name: 'Market Stall Pair',
    parts: [
      { partType: 'cobble_street', dx: 0, dz: 0, rotY: 0, story: 1 },
      { partType: 'cobble_street', dx: 1, dz: 0, rotY: 0, story: 1 },
      { partType: 'cobble_street', dx: 2, dz: 0, rotY: 0, story: 1 },
      { partType: 'market_stall', dx: 0, dz: 0, rotY: 0, story: 1 },
      { partType: 'village_lamp_bench', dx: 1, dz: 0, rotY: 0, story: 1 },
      { partType: 'market_stall', dx: 2, dz: 0, rotY: 0, story: 1 },
    ],
  },
  {
    v: 1,
    name: 'Town Plaza Cross',
    parts: [
      { partType: 'cobble_street', dx: 1, dz: 0, rotY: 0, story: 1 },
      { partType: 'cobble_street', dx: 0, dz: 1, rotY: 0, story: 1 },
      { partType: 'cobble_street', dx: 1, dz: 1, rotY: 0, story: 1 },
      { partType: 'cobble_street', dx: 2, dz: 1, rotY: 0, story: 1 },
      { partType: 'cobble_street', dx: 1, dz: 2, rotY: 0, story: 1 },
      { partType: 'plaza_fountain', dx: 1, dz: 1, rotY: 0, story: 1 },
    ],
  },
];
