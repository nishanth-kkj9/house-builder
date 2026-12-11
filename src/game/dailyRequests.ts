import { mulberry32 } from './rng';
import type { VillageSimulationStats } from './villageGameplay';

export type DailyRequestNeed = 'shelter' | 'commerce' | 'nature' | 'civic';

export type DailyRequestMetricKey =
  | 'enclosedRoomCount'
  | 'interiorCount'
  | 'roadCount'
  | 'lampCount'
  | 'natureOrPetCount'
  | 'stallCount'
  | 'bakeryCount';

export interface DailyRequest {
  id: string;
  dayIssued: number;
  expiresDay: number;
  needKey: DailyRequestNeed;
  title: string;
  description: string;
  metricKey: DailyRequestMetricKey;
  baselineValue: number;
  targetDelta: number;
  rewardCash: number;
  rewardHappiness: number;
  completed: boolean;
}

interface RequestTemplate {
  needKey: DailyRequestNeed;
  title: string;
  description: string;
  metricKey: DailyRequestMetricKey;
  targetDelta: number;
  rewardCash: number;
  rewardHappiness: number;
}

const REQUEST_TEMPLATES: RequestTemplate[] = [
  {
    needKey: 'shelter',
    title: 'New Family Cottage Room',
    description: 'Enclose 1 additional room with walls and roof/door.',
    metricKey: 'enclosedRoomCount',
    targetDelta: 1,
    rewardCash: 3400,
    rewardHappiness: 4,
  },
  {
    needKey: 'shelter',
    title: 'Warm Furnishings',
    description: 'Place 2 new interior furniture or appliance pieces.',
    metricKey: 'interiorCount',
    targetDelta: 2,
    rewardCash: 2600,
    rewardHappiness: 3,
  },
  {
    needKey: 'commerce',
    title: 'Morning Market Expansion',
    description: 'Set up 1 new Market Stall along town walkways.',
    metricKey: 'stallCount',
    targetDelta: 1,
    rewardCash: 2900,
    rewardHappiness: 4,
  },
  {
    needKey: 'commerce',
    title: 'Artisan Bakery Opening',
    description: 'Open 1 neighborhood Bakery & Café.',
    metricKey: 'bakeryCount',
    targetDelta: 1,
    rewardCash: 5500,
    rewardHappiness: 6,
  },
  {
    needKey: 'nature',
    title: 'Blooming Block',
    description: 'Plant 2 new gardens, trees, or welcome neighborhood pets.',
    metricKey: 'natureOrPetCount',
    targetDelta: 2,
    rewardCash: 2400,
    rewardHappiness: 4,
  },
  {
    needKey: 'civic',
    title: 'Pave Cobble Footpaths',
    description: 'Lay 4 cobble plaza tiles, walkways, or timber bridges.',
    metricKey: 'roadCount',
    targetDelta: 4,
    rewardCash: 2800,
    rewardHappiness: 3,
  },
  {
    needKey: 'civic',
    title: 'Evening Streetlights',
    description: 'Install 2 new lamp & park benches for safe night walks.',
    metricKey: 'lampCount',
    targetDelta: 2,
    rewardCash: 2200,
    rewardHappiness: 3,
  },
];

export function getRequestProgress(
  req: DailyRequest,
  stats: VillageSimulationStats,
): { current: number; target: number; met: boolean } {
  const currentStat = stats[req.metricKey];
  const current = Math.max(0, currentStat - req.baselineValue);
  return {
    current: Math.min(req.targetDelta, current),
    target: req.targetDelta,
    met: req.completed || current >= req.targetDelta,
  };
}

export function generateDailyRequest(
  day: number,
  simSeed: number,
  stats: VillageSimulationStats,
  activeRequests: DailyRequest[],
): DailyRequest | null {
  if (activeRequests.filter((r) => !r.completed).length >= 3) {
    return null;
  }
  if (activeRequests.some((r) => r.dayIssued === day)) {
    return null;
  }

  const rankedNeeds: Array<{ key: DailyRequestNeed; val: number }> = [
    { key: 'shelter' as const, val: stats.needs.shelter },
    { key: 'commerce' as const, val: stats.needs.commerce },
    { key: 'nature' as const, val: stats.needs.nature },
    { key: 'civic' as const, val: stats.needs.civic },
  ];
  rankedNeeds.sort((a, b) => a.val - b.val);

  const lowestNeed = rankedNeeds[0].key;
  const activeTitles = new Set(activeRequests.map((r) => r.title));
  let candidates = REQUEST_TEMPLATES.filter(
    (t) => t.needKey === lowestNeed && !activeTitles.has(t.title),
  );
  if (candidates.length === 0) {
    candidates = REQUEST_TEMPLATES.filter((t) => !activeTitles.has(t.title));
  }
  if (candidates.length === 0) return null;

  const rand = mulberry32((simSeed ^ Math.imul(day + 3, 2246822519)) >>> 0)();
  const picked = candidates[Math.floor(rand * candidates.length) % candidates.length];

  return {
    id: `req_d${day}_${picked.metricKey}`,
    dayIssued: day,
    expiresDay: day + 2,
    needKey: picked.needKey,
    title: picked.title,
    description: picked.description,
    metricKey: picked.metricKey,
    baselineValue: stats[picked.metricKey],
    targetDelta: picked.targetDelta,
    rewardCash: picked.rewardCash,
    rewardHappiness: picked.rewardHappiness,
    completed: false,
  };
}

export function stepDailyRequests(
  requests: DailyRequest[],
  currentDay: number,
  stats: VillageSimulationStats,
): {
  nextRequests: DailyRequest[];
  newlyCompleted: DailyRequest[];
  expiredCount: number;
  rewardCash: number;
  rewardHappiness: number;
} {
  const nextRequests: DailyRequest[] = [];
  const newlyCompleted: DailyRequest[] = [];
  let expiredCount = 0;
  let rewardCash = 0;
  let rewardHappiness = 0;

  for (const req of requests) {
    if (req.completed) continue;
    const progress = getRequestProgress(req, stats);
    if (progress.met) {
      const done: DailyRequest = { ...req, completed: true };
      newlyCompleted.push(done);
      rewardCash += req.rewardCash;
      rewardHappiness += req.rewardHappiness;
      continue;
    }
    if (currentDay > req.expiresDay) {
      expiredCount++;
      continue;
    }
    nextRequests.push(req);
  }

  return {
    nextRequests,
    newlyCompleted,
    expiredCount,
    rewardCash,
    rewardHappiness,
  };
}
