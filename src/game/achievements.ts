import type { SandboxPlacement } from './catalogTypes';
import { getPlotIdForCoord, type VillageSimulationStats } from './villageGameplay';

export const ACHIEVEMENTS_STORAGE_KEY = 'tm_achievements_v1';

export type AchievementId =
  | 'first_roof'
  | 'cozy_room'
  | 'all_districts'
  | 'hundred_parts'
  | 'skyline_five'
  | 'grade_aplus'
  | 'fire_brigade'
  | 'grand_hamlet';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  badge: string;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_roof',
    title: 'Under Cover',
    description: 'Place your first roof section on any building.',
    badge: '🏠',
  },
  {
    id: 'cozy_room',
    title: 'Four Walls & Sunlight',
    description: 'Enclose a room containing both a door and a window.',
    badge: '☀️',
  },
  {
    id: 'all_districts',
    title: 'Borough Architect',
    description: 'Build at least one structure in all 6 village districts.',
    badge: '🗺️',
  },
  {
    id: 'hundred_parts',
    title: 'Century Builder',
    description: 'Place 100 or more parts in a single village.',
    badge: '🧱',
  },
  {
    id: 'skyline_five',
    title: 'High Rise',
    description: 'Construct up to the 5th story (5F) or higher.',
    badge: '🏙️',
  },
  {
    id: 'grade_aplus',
    title: 'Master Craftsman',
    description: 'Earn an A+ grade on the Building Inspection Report.',
    badge: '🏆',
  },
  {
    id: 'fire_brigade',
    title: 'Fire Brigade',
    description: 'Extinguish an active building fire hazard.',
    badge: '🧯',
  },
  {
    id: 'grand_hamlet',
    title: 'Village Legend',
    description: 'Grow your village population to 40 or more residents.',
    badge: '🌟',
  },
];

export interface AchievementEvalContext {
  placements: SandboxPlacement[];
  stats: VillageSimulationStats;
  inspectedGrade?: string | null;
  firesExtinguished?: number;
}

export function loadUnlockedAchievements(): Set<AchievementId> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return new Set();
    const raw = window.localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    const validIds = new Set<string>(ACHIEVEMENTS.map((a) => a.id));
    return new Set(parsed.filter((id): id is AchievementId => typeof id === 'string' && validIds.has(id)));
  } catch {
    return new Set();
  }
}

export function saveUnlockedAchievements(unlocked: Set<AchievementId>): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(Array.from(unlocked)));
  } catch {
    // Ignore storage quota errors
  }
}

export function evaluateAchievements(
  ctx: AchievementEvalContext,
  alreadyUnlocked: Set<AchievementId>,
): {
  nextUnlocked: Set<AchievementId>;
  newlyUnlocked: AchievementDefinition[];
} {
  const nextUnlocked = new Set<AchievementId>(alreadyUnlocked);
  const newlyUnlocked: AchievementDefinition[] = [];

  const districtsBuilt = new Set<string>();
  let maxStory = 1;
  for (const p of ctx.placements) {
    if (p.story > maxStory) maxStory = p.story;
    const plotId = getPlotIdForCoord(p.gx, p.gz);
    if (plotId) districtsBuilt.add(plotId);
  }

  const checks: Record<AchievementId, boolean> = {
    first_roof: ctx.stats.roofCount >= 1,
    cozy_room: ctx.stats.comfortableRoomCount >= 1,
    all_districts: districtsBuilt.size >= 6,
    hundred_parts: ctx.placements.length >= 100,
    skyline_five: maxStory >= 5,
    grade_aplus: ctx.inspectedGrade === 'A+',
    fire_brigade: (ctx.firesExtinguished ?? 0) >= 1,
    grand_hamlet: ctx.stats.population >= 40,
  };

  for (const def of ACHIEVEMENTS) {
    if (checks[def.id] && !nextUnlocked.has(def.id)) {
      nextUnlocked.add(def.id);
      newlyUnlocked.push(def);
    }
  }

  return { nextUnlocked, newlyUnlocked };
}
