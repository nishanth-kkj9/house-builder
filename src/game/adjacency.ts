import { FINISH_EDGE_PARTS, FRAME_EDGE_PARTS } from './catalog';
import type { SandboxPlacement } from './catalogTypes';

export interface PlacementDecorations {
  cornerStart: boolean;
  cornerEnd: boolean;
  gableStart: boolean;
  gableEnd: boolean;
  eaveSeam: boolean;
  pathJoinN: boolean;
  pathJoinS: boolean;
  pathJoinE: boolean;
  pathJoinW: boolean;
  fencePostStart: boolean;
  fencePostEnd: boolean;
  checkerAlt: boolean;
}

const EMPTY_DECORATIONS: PlacementDecorations = {
  cornerStart: false,
  cornerEnd: false,
  gableStart: false,
  gableEnd: false,
  eaveSeam: false,
  pathJoinN: false,
  pathJoinS: false,
  pathJoinE: false,
  pathJoinW: false,
  fencePostStart: false,
  fencePostEnd: false,
  checkerAlt: false,
};

function isWallGluePart(p: SandboxPlacement): boolean {
  if (!p.edgeKey || p.partType === 'garden_fence') return false;
  return FRAME_EDGE_PARTS.has(p.partType) || FINISH_EDGE_PARTS.has(p.partType);
}

function parseEdgeKey(edgeKey: string): { dir: 'H' | 'V'; gx: number; gz: number } | null {
  const parts = edgeKey.split(':');
  if (parts.length !== 3) return null;
  const dir = parts[0] === 'H' ? 'H' : parts[0] === 'V' ? 'V' : null;
  const gx = Number(parts[1]);
  const gz = Number(parts[2]);
  if (!dir || !Number.isFinite(gx) || !Number.isFinite(gz)) return null;
  return { dir, gx, gz };
}

export function computeDecorations(
  placement: SandboxPlacement,
  neighbors: SandboxPlacement[],
): PlacementDecorations {
  const out: PlacementDecorations = { ...EMPTY_DECORATIONS };

  if (placement.edgeKey) {
    const parsed = parseEdgeKey(placement.edgeKey);
    if (parsed) {
      const { dir, gx, gz } = parsed;
      if (placement.partType === 'garden_fence') {
        const fenceEdges = new Set<string>();
        for (const n of neighbors) {
          if (n.id !== placement.id && n.story === placement.story && n.partType === 'garden_fence' && n.edgeKey) {
            fenceEdges.add(n.edgeKey);
          }
        }
        if (dir === 'H') {
          const leftCont = fenceEdges.has(`H:${gx - 1}:${gz}`);
          const leftTurn = fenceEdges.has(`V:${gx}:${gz - 1}`) || fenceEdges.has(`V:${gx}:${gz}`);
          const rightCont = fenceEdges.has(`H:${gx + 1}:${gz}`);
          const rightTurn = fenceEdges.has(`V:${gx + 1}:${gz - 1}`) || fenceEdges.has(`V:${gx + 1}:${gz}`);
          out.fencePostStart = !leftCont || leftTurn;
          out.fencePostEnd = !rightCont || rightTurn;
        } else {
          const topCont = fenceEdges.has(`V:${gx}:${gz - 1}`);
          const topTurn = fenceEdges.has(`H:${gx - 1}:${gz}`) || fenceEdges.has(`H:${gx}:${gz}`);
          const botCont = fenceEdges.has(`V:${gx}:${gz + 1}`);
          const botTurn = fenceEdges.has(`H:${gx - 1}:${gz + 1}`) || fenceEdges.has(`H:${gx}:${gz + 1}`);
          out.fencePostStart = !topCont || topTurn;
          out.fencePostEnd = !botCont || botTurn;
        }
        return out;
      }

      if (isWallGluePart(placement)) {
        const wallEdges = new Set<string>();
        for (const n of neighbors) {
          if (n.id !== placement.id && n.story === placement.story && isWallGluePart(n) && n.edgeKey) {
            wallEdges.add(n.edgeKey);
          }
        }
        if (dir === 'H') {
          out.cornerStart = wallEdges.has(`V:${gx}:${gz - 1}`) || wallEdges.has(`V:${gx}:${gz}`);
          out.cornerEnd = wallEdges.has(`V:${gx + 1}:${gz - 1}`) || wallEdges.has(`V:${gx + 1}:${gz}`);
        } else {
          out.cornerStart = wallEdges.has(`H:${gx - 1}:${gz}`) || wallEdges.has(`H:${gx}:${gz}`);
          out.cornerEnd = wallEdges.has(`H:${gx - 1}:${gz + 1}`) || wallEdges.has(`H:${gx}:${gz + 1}`);
        }
        return out;
      }
    }
  }

  if (placement.partType === 'roof_truss') {
    const alongX = Math.abs(Math.sin(placement.rotY)) > 0.5;
    let hasStartNeighbor = false;
    let hasEndNeighbor = false;
    for (const n of neighbors) {
      if (n.id === placement.id || n.story !== placement.story || n.partType !== 'roof_truss') continue;
      if (alongX) {
        if (n.gz === placement.gz && n.gx === placement.gx - 1) hasStartNeighbor = true;
        if (n.gz === placement.gz && n.gx === placement.gx + 1) hasEndNeighbor = true;
      } else {
        if (n.gx === placement.gx && n.gz === placement.gz - 1) hasStartNeighbor = true;
        if (n.gx === placement.gx && n.gz === placement.gz + 1) hasEndNeighbor = true;
      }
    }
    out.gableStart = !hasStartNeighbor;
    out.gableEnd = !hasEndNeighbor;
    return out;
  }

  if (
    placement.partType === 'roof_shingles' ||
    placement.partType === 'metal_roof' ||
    placement.partType === 'skylight_roof'
  ) {
    for (const n of neighbors) {
      if (
        n.partType === 'porch_roof' &&
        (n.story === placement.story || n.story === placement.story - 1) &&
        Math.abs(n.gx - placement.gx) + Math.abs(n.gz - placement.gz) === 1
      ) {
        out.eaveSeam = true;
        break;
      }
    }
    return out;
  }

  if (placement.partType === 'cobble_street' || placement.partType === 'front_walkway') {
    for (const n of neighbors) {
      if (n.story !== placement.story) continue;
      if (n.partType !== 'cobble_street' && n.partType !== 'front_walkway' && n.partType !== 'timber_bridge') {
        continue;
      }
      if (n.gx === placement.gx && n.gz === placement.gz - 1) out.pathJoinN = true;
      if (n.gx === placement.gx && n.gz === placement.gz + 1) out.pathJoinS = true;
      if (n.gx === placement.gx + 1 && n.gz === placement.gz) out.pathJoinE = true;
      if (n.gx === placement.gx - 1 && n.gz === placement.gz) out.pathJoinW = true;
    }
    return out;
  }

  if (placement.partType === 'hardwood_floor' || placement.partType === 'porch_deck') {
    out.checkerAlt = ((placement.gx + placement.gz) & 1) === 1;
    return out;
  }

  return out;
}

export function getAffectedAdjacencyIds(
  gx: number,
  gz: number,
  story: number,
  placements: SandboxPlacement[],
): Set<string> {
  const affected = new Set<string>();
  for (const p of placements) {
    if (Math.abs(p.story - story) <= 1 && Math.abs(p.gx - gx) <= 1 && Math.abs(p.gz - gz) <= 1) {
      affected.add(p.id);
    }
  }
  return affected;
}

export function serializeDecorationsKey(d: PlacementDecorations): string {
  return [
    d.cornerStart ? 1 : 0,
    d.cornerEnd ? 1 : 0,
    d.gableStart ? 1 : 0,
    d.gableEnd ? 1 : 0,
    d.eaveSeam ? 1 : 0,
    d.pathJoinN ? 1 : 0,
    d.pathJoinS ? 1 : 0,
    d.pathJoinE ? 1 : 0,
    d.pathJoinW ? 1 : 0,
    d.fencePostStart ? 1 : 0,
    d.fencePostEnd ? 1 : 0,
    d.checkerAlt ? 1 : 0,
  ].join('');
}
