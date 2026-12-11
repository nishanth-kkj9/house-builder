import type { PartType, SandboxPlacement } from './catalogTypes';
import {
  buildWalkableGraph,
  findTilePath,
  tileToWorld,
  worldToTile,
  type GridPoint,
  type WalkableGraph,
} from './pathfinding';
import { DEFAULT_SIM_SEED, mulberry32 } from './rng';

export const MAX_VILLAGE_AGENTS = 24;

export type AgentNeedKey = 'hunger' | 'leisure' | 'nature';

export interface AgentNeeds {
  hunger: number;
  leisure: number;
  nature: number;
}

export interface AgentState {
  id: number;
  name: string;
  x: number;
  z: number;
  gx: number;
  gz: number;
  rotY: number;
  path: GridPoint[];
  pathIndex: number;
  speed: number;
  needs: AgentNeeds;
  targetKind: AgentNeedKey | 'home' | 'stroll';
  targetLabel: string;
  mood: number;
  thought: string;
  dwellTimer: number;
  stridePhase: number;
}

export interface AgentPopulationSummary {
  activeCount: number;
  averageMood: number;
  happinessDelta: number;
  hungryCount: number;
}

export interface CommercialSupplyAudit {
  totalShops: number;
  connectedShops: number;
  disconnectedShops: number;
  modifierPerCycle: number;
}

const AGENT_NAMES = [
  'Clara',
  'Milo',
  'Hana',
  'Rowan',
  'Sora',
  'Theo',
  'Nadia',
  'Gideon',
  'Iris',
  'Arthur',
  'Linnea',
  'Bram',
  'Tessa',
  'Jonas',
  'Freya',
  'Caleb',
  'Maya',
  'Owen',
  'Sylvie',
  'Alden',
  'Elena',
  'Noah',
  'Lydia',
  'Julian',
];

const COMMERCIAL_PRODUCERS = new Set<PartType>([
  'bakery_cafe',
  'corner_general_store',
  'market_stall',
  'craft_barn',
  'village_windmill',
]);

const ROAD_CONNECTORS = new Set<PartType>([
  'cobble_street',
  'front_walkway',
  'timber_bridge',
]);

export function evaluateCommercialRoadSupply(
  placements: SandboxPlacement[],
): CommercialSupplyAudit {
  const shops = placements.filter((p) => COMMERCIAL_PRODUCERS.has(p.partType));
  if (shops.length === 0) {
    return { totalShops: 0, connectedShops: 0, disconnectedShops: 0, modifierPerCycle: 0 };
  }
  const roadTiles = placements.filter((p) => ROAD_CONNECTORS.has(p.partType));
  let connectedShops = 0;
  let disconnectedShops = 0;

  for (const shop of shops) {
    const onPublicStreet =
      Math.abs(shop.gz - 5) <= 2 ||
      Math.abs(shop.gz - -4) <= 2 ||
      Math.abs(shop.gx - -3) <= 1 ||
      Math.abs(shop.gx - 6) <= 1;
    const nearBuiltRoad = roadTiles.some(
      (r) => Math.hypot(r.gx - shop.gx, r.gz - shop.gz) <= 2.5,
    );
    if (onPublicStreet || nearBuiltRoad) {
      connectedShops++;
    } else {
      disconnectedShops++;
    }
  }

  const bonus = connectedShops * 55;
  const penalty = disconnectedShops * 70;
  return {
    totalShops: shops.length,
    connectedShops,
    disconnectedShops,
    modifierPerCycle: bonus - penalty,
  };
}

export function getTargetAgentCount(population: number, hasPlacements: boolean): number {
  if (!hasPlacements || population <= 0) return 0;
  return Math.min(MAX_VILLAGE_AGENTS, Math.max(2, Math.ceil(population / 2)));
}

export function createAgentPool(
  count: number,
  placements: SandboxPlacement[],
  simSeed = DEFAULT_SIM_SEED,
): AgentState[] {
  const graph = buildWalkableGraph(placements);
  const rand = mulberry32((simSeed ^ 0x51a7b3c9) >>> 0);
  const pool: AgentState[] = [];
  const spawnTiles =
    graph.roadTiles.length > 0 ? graph.roadTiles : [{ gx: 0, gz: 5 }, { gx: 2, gz: 5 }];

  const clamped = Math.max(0, Math.min(MAX_VILLAGE_AGENTS, count));
  for (let i = 0; i < clamped; i++) {
    const tile = spawnTiles[(i * 7 + Math.floor(rand() * spawnTiles.length)) % spawnTiles.length];
    const world = tileToWorld(tile.gx, tile.gz);
    pool.push({
      id: i,
      name: AGENT_NAMES[i % AGENT_NAMES.length],
      x: world.x + (rand() - 0.5) * 0.4,
      z: world.z + (rand() - 0.5) * 0.4,
      gx: tile.gx,
      gz: tile.gz,
      rotY: 0,
      path: [{ gx: tile.gx, gz: tile.gz }],
      pathIndex: 0,
      speed: 1.35 + (i % 5) * 0.11,
      needs: {
        hunger: 64 + Math.round(rand() * 28),
        leisure: 62 + Math.round(rand() * 28),
        nature: 60 + Math.round(rand() * 30),
      },
      targetKind: 'stroll',
      targetLabel: 'High Street Promenade',
      mood: 76,
      thought: 'Enjoying the neighborhood walk!',
      dwellTimer: 0.4 + rand() * 0.8,
      stridePhase: i * 0.9,
    });
  }
  return pool;
}

function pickNearestTarget(
  fromGx: number,
  fromGz: number,
  candidates: GridPoint[],
): GridPoint | null {
  if (candidates.length === 0) return null;
  let best = candidates[0];
  let bestDist = Math.abs(best.gx - fromGx) + Math.abs(best.gz - fromGz);
  for (let i = 1; i < candidates.length; i++) {
    const d = Math.abs(candidates[i].gx - fromGx) + Math.abs(candidates[i].gz - fromGz);
    if (d < bestDist) {
      bestDist = d;
      best = candidates[i];
    }
  }
  return best;
}

function assignNextAgentGoal(
  agent: AgentState,
  graph: WalkableGraph,
  rand: () => number,
): void {
  const ranked: Array<{ key: AgentNeedKey; val: number; list: GridPoint[]; label: string }> = [
    {
      key: 'hunger' as const,
      val: agent.needs.hunger,
      list: graph.amenityTargets.hunger,
      label: 'Bakery & Market',
    },
    {
      key: 'leisure' as const,
      val: agent.needs.leisure,
      list: graph.amenityTargets.leisure,
      label: 'Town Square',
    },
    {
      key: 'nature' as const,
      val: agent.needs.nature,
      list: graph.amenityTargets.nature,
      label: 'Village Gardens',
    },
  ];
  ranked.sort((a, b) => a.val - b.val);

  for (const item of ranked) {
    if (item.val < 82 && item.list.length > 0) {
      const target = pickNearestTarget(agent.gx, agent.gz, item.list);
      if (target) {
        agent.path = findTilePath(graph, agent.gx, agent.gz, target.gx, target.gz, 200);
        agent.pathIndex = 0;
        agent.targetKind = item.key;
        agent.targetLabel = item.label;
        agent.thought =
          item.key === 'hunger'
            ? 'Heading to the shops for fresh groceries.'
            : item.key === 'leisure'
              ? 'Strolling over to Town Square!'
              : 'Looking forward to some garden fresh air.';
        return;
      }
    }
  }

  // Fallback: stroll toward a home porch or public road segment
  const strollPool =
    graph.amenityTargets.homes.length > 0 && rand() < 0.45
      ? graph.amenityTargets.homes
      : graph.roadTiles;
  const fallback =
    strollPool.length > 0
      ? strollPool[Math.floor(rand() * strollPool.length) % strollPool.length]
      : { gx: 0, gz: 5 };
  agent.path = findTilePath(graph, agent.gx, agent.gz, fallback.gx, fallback.gz, 200);
  agent.pathIndex = 0;
  agent.targetKind = graph.amenityTargets.homes.length > 0 && rand() < 0.45 ? 'home' : 'stroll';
  agent.targetLabel = 'Neighborhood Stroll';
  if (ranked[0].val < 35 && ranked[0].list.length === 0) {
    agent.thought =
      ranked[0].key === 'hunger'
        ? 'Could really use a Bakery or Market Stall nearby!'
        : ranked[0].key === 'leisure'
          ? 'A Fountain or Playground would liven up town.'
          : 'A few flower beds or shade trees would feel lovely.';
  } else {
    agent.thought = 'Everything in town feels well connected!';
  }
}

export function stepAgents(
  agents: AgentState[],
  placements: SandboxPlacement[],
  targetCount: number,
  dt: number,
  simSeed = DEFAULT_SIM_SEED,
  graphOverride?: WalkableGraph,
): AgentState[] {
  const clampedDt = Number.isFinite(dt) ? Math.max(0, Math.min(0.25, dt)) : 0;
  if (targetCount <= 0) return [];

  const graph = graphOverride ?? buildWalkableGraph(placements);
  const rand = mulberry32((simSeed ^ Math.imul(agents.length + 17, 1597334677)) >>> 0);

  let next = agents;
  if (agents.length < targetCount) {
    const extra = createAgentPool(targetCount, placements, simSeed);
    next = [...agents, ...extra.slice(agents.length, targetCount)];
  } else if (agents.length > targetCount) {
    next = agents.slice(0, targetCount);
  }

  for (let i = 0; i < next.length; i++) {
    const a = next[i];
    // Slow passive need decay
    a.needs.hunger = Math.max(5, a.needs.hunger - clampedDt * 1.15);
    a.needs.leisure = Math.max(5, a.needs.leisure - clampedDt * 0.95);
    a.needs.nature = Math.max(5, a.needs.nature - clampedDt * 0.85);

    if (a.dwellTimer > 0) {
      a.dwellTimer = Math.max(0, a.dwellTimer - clampedDt);
      if (a.dwellTimer === 0) {
        assignNextAgentGoal(a, graph, rand);
      }
      a.mood = Math.round((a.needs.hunger + a.needs.leisure + a.needs.nature) / 3);
      continue;
    }

    if (a.path.length === 0 || a.pathIndex >= a.path.length) {
      if (a.targetKind === 'hunger') {
        a.needs.hunger = Math.min(100, a.needs.hunger + 48);
        a.thought = 'Picked up warm pastries and produce!';
      } else if (a.targetKind === 'leisure') {
        a.needs.leisure = Math.min(100, a.needs.leisure + 45);
        a.thought = 'Town Square is buzzing with life today!';
      } else if (a.targetKind === 'nature') {
        a.needs.nature = Math.min(100, a.needs.nature + 46);
        a.thought = 'Nothing beats a quiet green garden.';
      }
      a.dwellTimer = 1.1 + rand() * 1.1;
      a.mood = Math.round((a.needs.hunger + a.needs.leisure + a.needs.nature) / 3);
      continue;
    }

    const wp = a.path[a.pathIndex];
    const targetWorld = tileToWorld(wp.gx, wp.gz);
    const dx = targetWorld.x - a.x;
    const dz = targetWorld.z - a.z;
    const dist = Math.hypot(dx, dz);

    if (dist <= 0.14) {
      a.x = targetWorld.x;
      a.z = targetWorld.z;
      a.gx = wp.gx;
      a.gz = wp.gz;
      a.pathIndex++;
    } else {
      const step = Math.min(dist, a.speed * clampedDt);
      a.x += (dx / dist) * step;
      a.z += (dz / dist) * step;
      a.rotY = Math.atan2(dx, dz);
      a.stridePhase += clampedDt * 7.2;
      const tile = worldToTile(a.x, a.z);
      a.gx = tile.gx;
      a.gz = tile.gz;
    }
    a.mood = Math.round((a.needs.hunger + a.needs.leisure + a.needs.nature) / 3);
  }

  return next;
}

export function summarizeAgentPopulation(agents: AgentState[]): AgentPopulationSummary {
  if (agents.length === 0) {
    return { activeCount: 0, averageMood: 75, happinessDelta: 0, hungryCount: 0 };
  }
  let moodSum = 0;
  let hungryCount = 0;
  for (const a of agents) {
    moodSum += a.mood;
    if (a.needs.hunger < 25) hungryCount++;
  }
  const averageMood = Math.round(moodSum / agents.length);
  const happinessDelta = Math.max(-8, Math.min(6, Math.round((averageMood - 65) / 5)));
  return {
    activeCount: agents.length,
    averageMood,
    happinessDelta,
    hungryCount,
  };
}
