import {
  PART_DEFINITIONS,
  isAnimalPart,
  isBaseSlabPart,
  isIndoorAnimalPart,
  isIndoorPlantPart,
  isInteriorPart,
  isPlantPart,
} from './catalog';
import { MAX_STORY, type SandboxPlacement } from './catalogTypes';

export interface SupportNode {
  id: string;
  supported: boolean;
  depth: number;
  stress: number;
  dependents: string[];
}

const ROOF_PARTS = new Set<string>(['roof_truss', 'porch_roof', 'roof_shingles', 'metal_roof', 'skylight_roof']);
const WALL_SUPPORT_PARTS = new Set<string>([
  'stud_wall',
  'window_frame',
  'door_frame',
  'arch_opening',
  'wall_cladding',
  'porch_frame',
]);

export function computeSupportGraph(placements: SandboxPlacement[]): Map<string, SupportNode> {
  const nodes = new Map<string, SupportNode>();
  const directSupports = new Map<string, string[]>();

  for (const p of placements) {
    nodes.set(p.id, {
      id: p.id,
      supported: true,
      depth: Math.max(0, p.story - 1),
      stress: Math.min(1, Math.max(0.08, (p.story - 1) / MAX_STORY)),
      dependents: [],
    });
    directSupports.set(p.id, []);
  }

  for (const p of placements) {
    const parents: string[] = [];

    if (ROOF_PARTS.has(p.partType)) {
      for (const cand of placements) {
        if (
          cand.id !== p.id &&
          cand.story === p.story &&
          Math.abs(cand.gx - p.gx) <= 1 &&
          Math.abs(cand.gz - p.gz) <= 1 &&
          WALL_SUPPORT_PARTS.has(cand.partType)
        ) {
          parents.push(cand.id);
        }
      }
      if (parents.length === 0) {
        const n = nodes.get(p.id)!;
        n.supported = false;
        n.stress = 1;
      }
    } else if (p.partType === 'hardwood_floor' || p.partType === 'porch_deck') {
      for (const cand of placements) {
        if (
          cand.id !== p.id &&
          cand.story === p.story &&
          cand.gx === p.gx &&
          cand.gz === p.gz &&
          isBaseSlabPart(cand.partType)
        ) {
          parents.push(cand.id);
        }
      }
      if (parents.length === 0) {
        const n = nodes.get(p.id)!;
        n.supported = false;
        n.stress = 1;
      }
    } else if (
      isInteriorPart(p.partType) ||
      ((isIndoorPlantPart(p.partType) || isIndoorAnimalPart(p.partType)) && p.story > 1)
    ) {
      for (const cand of placements) {
        if (
          cand.id !== p.id &&
          cand.story === p.story &&
          cand.gx === p.gx &&
          cand.gz === p.gz &&
          isBaseSlabPart(cand.partType)
        ) {
          parents.push(cand.id);
        }
      }
      if (parents.length === 0) {
        const n = nodes.get(p.id)!;
        n.supported = false;
        n.stress = 1;
      }
    } else if (p.story > 1 && isBaseSlabPart(p.partType)) {
      const belowStory = p.story - 1;
      for (const cand of placements) {
        if (
          cand.id !== p.id &&
          cand.story === belowStory &&
          Math.abs(cand.gx - p.gx) <= 1 &&
          Math.abs(cand.gz - p.gz) <= 1
        ) {
          parents.push(cand.id);
        }
      }
      if (p.partType === 'balcony_deck') {
        for (const cand of placements) {
          if (
            cand.id !== p.id &&
            cand.story === p.story &&
            cand.partType !== 'balcony_deck' &&
            Math.abs(cand.gx - p.gx) <= 1 &&
            Math.abs(cand.gz - p.gz) <= 1
          ) {
            parents.push(cand.id);
          }
        }
      }
      if (parents.length === 0) {
        const n = nodes.get(p.id)!;
        n.supported = false;
        n.stress = 1;
      }
    } else if (
      p.story > 1 &&
      !isPlantPart(p.partType) &&
      !isAnimalPart(p.partType) &&
      !isBaseSlabPart(p.partType)
    ) {
      // Upper-story edge walls sit atop either same-story slabs nearby or lower-story walls/slabs
      for (const cand of placements) {
        if (cand.id === p.id) continue;
        const isLower =
          cand.story === p.story - 1 &&
          Math.abs(cand.gx - p.gx) <= 1 &&
          Math.abs(cand.gz - p.gz) <= 1;
        const isFloorSlab =
          cand.story === p.story &&
          isBaseSlabPart(cand.partType) &&
          Math.abs(cand.gx - p.gx) <= 1 &&
          Math.abs(cand.gz - p.gz) <= 1;
        if (isLower || isFloorSlab) {
          parents.push(cand.id);
        }
      }
    }

    directSupports.set(p.id, parents);
  }

  // Build reverse children adjacency list to check single-point dependency cascades
  const dependentsByParent = new Map<string, string[]>();
  for (const p of placements) {
    dependentsByParent.set(p.id, []);
  }
  for (const [childId, parents] of directSupports.entries()) {
    for (const parentId of parents) {
      dependentsByParent.get(parentId)?.push(childId);
    }
  }

  for (const p of placements) {
    const removedSet = new Set<string>([p.id]);
    const queue: string[] = [p.id];
    let qIdx = 0;

    while (qIdx < queue.length) {
      const curId = queue[qIdx++];
      const children = dependentsByParent.get(curId) ?? [];
      for (const childId of children) {
        if (removedSet.has(childId)) continue;
        const childParents = directSupports.get(childId) ?? [];
        // Child loses all support only if NO surviving parent remains
        const hasSurvivingParent = childParents.some((pid) => !removedSet.has(pid));
        if (!hasSurvivingParent) {
          removedSet.add(childId);
          queue.push(childId);
        }
      }
    }

    removedSet.delete(p.id);
    const node = nodes.get(p.id)!;
    node.dependents = Array.from(removedSet);
    if (node.dependents.length > 0 && node.supported) {
      node.stress = Math.min(0.95, Math.max(node.stress, 0.25 + node.dependents.length * 0.08));
    }
  }

  return nodes;
}

export function collectDemolishCascade(
  placements: SandboxPlacement[],
  rootId: string,
): {
  removedIds: string[];
  removedPlacements: SandboxPlacement[];
  totalRefund: number;
} {
  const root = placements.find((p) => p.id === rootId);
  if (!root) {
    return { removedIds: [], removedPlacements: [], totalRefund: 0 };
  }
  const graph = computeSupportGraph(placements);
  const node = graph.get(rootId);
  const orderedIds = [rootId, ...(node?.dependents ?? [])];
  const idSet = new Set(orderedIds);
  const removedPlacements = placements.filter((p) => idSet.has(p.id));
  const totalRefund = removedPlacements.reduce(
    (sum, p) => sum + PART_DEFINITIONS[p.partType].refund,
    0,
  );
  return {
    removedIds: orderedIds,
    removedPlacements,
    totalRefund,
  };
}
