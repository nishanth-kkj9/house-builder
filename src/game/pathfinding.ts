import {
  GRID_MAX_GX,
  GRID_MAX_GZ,
  GRID_MIN_GX,
  GRID_MIN_GZ,
  type PartType,
  type SandboxPlacement,
} from './catalogTypes';

export interface GridPoint {
  gx: number;
  gz: number;
}

export interface WalkableGraph {
  walkable: Set<string>;
  roadTiles: GridPoint[];
  amenityTargets: {
    hunger: GridPoint[];
    leisure: GridPoint[];
    nature: GridPoint[];
    homes: GridPoint[];
  };
}

const PAVED_ROAD_PARTS = new Set<PartType>([
  'cobble_street',
  'front_walkway',
  'timber_bridge',
]);

const HUNGER_PARTS = new Set<PartType>([
  'bakery_cafe',
  'corner_general_store',
  'market_stall',
]);

const LEISURE_PARTS = new Set<PartType>([
  'plaza_fountain',
  'village_playground',
  'village_gazebo',
  'clock_tower',
  'craft_barn',
  'village_windmill',
  'transit_bike_shelter',
]);

const NATURE_PARTS = new Set<PartType>([
  'flower_garden_bed',
  'japanese_maple',
  'heritage_oak_swing',
  'koi_water_garden',
  'glass_greenhouse',
  'cypress_hedge',
  'olive_tree_pot',
  'backyard_chicken_coop',
  'songbird_bath_feeder',
  'cottontail_bunny_hutch',
  'beehive_apiary',
]);

const HOME_PARTS = new Set<PartType>([
  'foundation_slab',
  'porch_footing',
  'porch_deck',
]);

export function tileKey(gx: number, gz: number): string {
  return `${gx},${gz}`;
}

export function tileToWorld(gx: number, gz: number): { x: number; z: number } {
  return {
    x: (gx - 1.5) * 2,
    z: (gz - 1) * 2,
  };
}

export function worldToTile(x: number, z: number): GridPoint {
  return {
    gx: Math.round(x / 2 + 1.5),
    gz: Math.round(z / 2 + 1),
  };
}

export function isInGridBounds(gx: number, gz: number): boolean {
  return gx >= GRID_MIN_GX && gx <= GRID_MAX_GX && gz >= GRID_MIN_GZ && gz <= GRID_MAX_GZ;
}

export function buildWalkableGraph(placements: SandboxPlacement[]): WalkableGraph {
  const walkable = new Set<string>();
  const roadTiles: GridPoint[] = [];
  const seenRoad = new Set<string>();

  const addWalkable = (gx: number, gz: number, isRoad = false) => {
    if (!isInGridBounds(gx, gz)) return;
    const key = tileKey(gx, gz);
    walkable.add(key);
    if (isRoad && !seenRoad.has(key)) {
      seenRoad.add(key);
      roadTiles.push({ gx, gz });
    }
  };

  // Public village street spine connecting High St (gz=5), North Ave (gz=-4), and Cross Lanes (gx=-3, gx=6)
  for (let gx = -12; gx <= 15; gx++) {
    addWalkable(gx, 5, true);
    addWalkable(gx, -4, true);
  }
  for (let gz = -12; gz <= 6; gz++) {
    addWalkable(-3, gz, true);
    addWalkable(6, gz, true);
  }

  const hunger: GridPoint[] = [];
  const leisure: GridPoint[] = [];
  const nature: GridPoint[] = [];
  const homes: GridPoint[] = [];

  for (const p of placements) {
    if (p.story !== 1) continue;
    if (PAVED_ROAD_PARTS.has(p.partType)) {
      addWalkable(p.gx, p.gz, true);
    } else if (
      HUNGER_PARTS.has(p.partType) ||
      LEISURE_PARTS.has(p.partType) ||
      NATURE_PARTS.has(p.partType) ||
      HOME_PARTS.has(p.partType) ||
      p.partType === 'village_lamp_bench' ||
      p.partType === 'village_folk'
    ) {
      // Allow stepping up to amenity / porch perimeter
      addWalkable(p.gx, p.gz, false);
    }

    if (HUNGER_PARTS.has(p.partType)) hunger.push({ gx: p.gx, gz: p.gz });
    if (LEISURE_PARTS.has(p.partType)) leisure.push({ gx: p.gx, gz: p.gz });
    if (NATURE_PARTS.has(p.partType)) nature.push({ gx: p.gx, gz: p.gz });
    if (HOME_PARTS.has(p.partType)) homes.push({ gx: p.gx, gz: p.gz });
  }

  return {
    walkable,
    roadTiles,
    amenityTargets: { hunger, leisure, nature, homes },
  };
}

const DIRS: readonly GridPoint[] = [
  { gx: 1, gz: 0 },
  { gx: -1, gz: 0 },
  { gx: 0, gz: 1 },
  { gx: 0, gz: -1 },
];

/**
 * A* over the walkable grid, strictly capped at <= maxExpansions (default 200)
 * node expansions per query to keep simulation O(1)-bounded even on large villages.
 */
export function findTilePath(
  graph: WalkableGraph,
  startGx: number,
  startGz: number,
  goalGx: number,
  goalGz: number,
  maxExpansions = 200,
): GridPoint[] {
  const startKey = tileKey(startGx, startGz);
  const goalKey = tileKey(goalGx, goalGz);
  if (startKey === goalKey) {
    return [{ gx: startGx, gz: startGz }];
  }

  const cap = Math.max(1, Math.min(200, Math.floor(maxExpansions)));
  const gScore = new Map<string, number>([[startKey, 0]]);
  const cameFrom = new Map<string, string>();
  const coords = new Map<string, GridPoint>([[startKey, { gx: startGx, gz: startGz }]]);
  const closed = new Set<string>();

  const open: Array<{ key: string; f: number; gx: number; gz: number }> = [
    {
      key: startKey,
      f: Math.abs(goalGx - startGx) + Math.abs(goalGz - startGz),
      gx: startGx,
      gz: startGz,
    },
  ];

  let bestPartialKey = startKey;
  let bestPartialDist = Math.abs(goalGx - startGx) + Math.abs(goalGz - startGz);
  let expansions = 0;

  while (open.length > 0 && expansions < cap) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestIdx].f) bestIdx = i;
    }
    const current = open.splice(bestIdx, 1)[0];
    if (closed.has(current.key)) continue;
    closed.add(current.key);
    expansions++;

    if (current.key === goalKey) {
      return reconstructPath(cameFrom, coords, goalKey);
    }

    const currDist = Math.abs(goalGx - current.gx) + Math.abs(goalGz - current.gz);
    if (currDist < bestPartialDist) {
      bestPartialDist = currDist;
      bestPartialKey = current.key;
    }

    const currG = gScore.get(current.key) ?? 0;
    for (const d of DIRS) {
      const nx = current.gx + d.gx;
      const nz = current.gz + d.gz;
      if (!isInGridBounds(nx, nz)) continue;
      const nKey = tileKey(nx, nz);
      if (closed.has(nKey)) continue;
      if (!graph.walkable.has(nKey) && nKey !== goalKey) continue;

      const tentativeG = currG + 1;
      const prevG = gScore.get(nKey);
      if (prevG === undefined || tentativeG < prevG) {
        cameFrom.set(nKey, current.key);
        coords.set(nKey, { gx: nx, gz: nz });
        gScore.set(nKey, tentativeG);
        const h = Math.abs(goalGx - nx) + Math.abs(goalGz - nz);
        open.push({ key: nKey, f: tentativeG + h, gx: nx, gz: nz });
      }
    }
  }

  if (bestPartialKey !== startKey) {
    return reconstructPath(cameFrom, coords, bestPartialKey);
  }
  return [{ gx: startGx, gz: startGz }];
}

function reconstructPath(
  cameFrom: Map<string, string>,
  coords: Map<string, GridPoint>,
  endKey: string,
): GridPoint[] {
  const out: GridPoint[] = [];
  let curr: string | undefined = endKey;
  let guard = 0;
  while (curr && guard < 256) {
    const pt = coords.get(curr);
    if (pt) out.push(pt);
    curr = cameFrom.get(curr);
    guard++;
  }
  out.reverse();
  return out;
}
