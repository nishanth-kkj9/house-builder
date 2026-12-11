import {
  evaluateCommercialRoadSupply,
  getTargetAgentCount,
} from './agents';
import {
  PLOT_CONFIGS,
  computeSandboxMetrics,
  type PartType,
  type PlotId,
  type SandboxPlacement,
} from './constructionRules';
import { DEFAULT_SIM_SEED, mulberry32 } from './rng';
import { detectEnclosedRooms, summarizeRooms } from './rooms';

export type GameMode = 'career' | 'sandbox';
export type SimSpeed = 1 | 2 | 3;

export const CAREER_STARTING_BUDGET = 65000;
export const INCOME_INTERVAL_SECONDS = 8;

export interface VillageRankInfo {
  level: number;
  title: string;
  score: number;
  nextTitle: string | null;
  nextThreshold: number | null;
}

export interface CitizenNeedsMetrics {
  shelter: number;
  commerce: number;
  nature: number;
  civic: number;
}

export interface PlacementSynergyPreview {
  auraRadiusTiles: number;
  auraColorHex: number;
  links: number;
  incomeBonus: number;
  happinessBonus: number;
  summary: string | null;
}

export interface ActiveMayorBuff {
  id: string;
  label: string;
  incomeMultiplier: number;
  happinessBonus: number;
  remainingSeconds: number;
}

export interface MayorDispatchOption {
  label: string;
  effectText: string;
  cashDelta: number;
  buff?: Omit<ActiveMayorBuff, 'remainingSeconds'> & { durationSeconds: number };
  triggerStormSeconds?: number;
}

export interface MayorDispatchEvent {
  id: string;
  title: string;
  description: string;
  optionA: MayorDispatchOption;
  optionB: MayorDispatchOption;
}

export interface IncomeBreakdown {
  residentialRent: number;
  commercialTrade: number;
  citizenTax: number;
  synergyBonus: number;
  roadSupplyModifier: number;
  weatherModifier: number;
  upkeep: number;
}

export interface VillageSimulationOptions {
  agentHappinessDelta?: number;
  isStorm?: boolean;
  winterUpkeepMultiplier?: number;
}

export interface VillageSimulationStats {
  population: number;
  happiness: number;
  grossIncomePerCycle: number;
  upkeepPerCycle: number;
  incomePerCycle: number;
  incomeBreakdown: IncomeBreakdown;
  disconnectedShopCount: number;
  synergyIncomeBonus: number;
  synergyLinksCount: number;
  needs: CitizenNeedsMetrics;
  topDemand: string | null;
  score: number;
  rank: VillageRankInfo;
  enclosedBays: number;
  enclosedRoomCount: number;
  comfortableRoomCount: number;
  ambientWalkerCount: number;
  slabCount: number;
  wallCount: number;
  finishCount: number;
  roofCount: number;
  interiorCount: number;
  natureOrPetCount: number;
  roadCount: number;
  lampCount: number;
  stallCount: number;
  bakeryCount: number;
  fountainCount: number;
  clockTowerCount: number;
  villagerPairCount: number;
  upperStoryCount: number;
  houseCount: number;
  civicCount: number;
}

export interface ContractRequirementProgress {
  label: string;
  current: number;
  target: number;
  met: boolean;
}

export interface MayorContractStatus {
  id: string;
  order: number;
  title: string;
  summary: string;
  reward: number;
  badgeText: string;
  completed: boolean;
  progressRatio: number;
  requirements: ContractRequirementProgress[];
}

const RANK_TIERS: Array<{ minScore: number; title: string }> = [
  { minScore: 0, title: 'Open Clearing' },
  { minScore: 100, title: 'Homestead' },
  { minScore: 300, title: 'Timber Hamlet' },
  { minScore: 650, title: 'Market Crossing' },
  { minScore: 1150, title: 'Charter Town' },
  { minScore: 1850, title: 'Grand Village' },
];

export const MAYOR_DISPATCH_EVENTS: MayorDispatchEvent[] = [
  {
    id: 'harvest_fair',
    title: 'Autumn Harvest Fair',
    description: 'Regional farmers want to set up stalls along High Street this week.',
    optionA: {
      label: 'Sponsor Fair (-$1,200)',
      effectText: '1.5x Income & +8% Happy for 24s',
      cashDelta: -1200,
      buff: {
        id: 'harvest_fair_buff',
        label: 'Harvest Fair (1.5x Income)',
        incomeMultiplier: 1.5,
        happinessBonus: 8,
        durationSeconds: 24,
      },
    },
    optionB: {
      label: 'Permit Fees (+$2,400)',
      effectText: 'Instant +$2,400 Treasury Grant',
      cashDelta: 2400,
    },
  },
  {
    id: 'timber_guild',
    title: 'Timber Guild Delegation',
    description: 'Master builders offer civic subsidies or trade rush charters.',
    optionA: {
      label: 'Lumber Grant (+$3,000)',
      effectText: 'Instant +$3,000 Build Capital',
      cashDelta: 3000,
    },
    optionB: {
      label: 'Trade Boom (-$1,000)',
      effectText: '1.6x Village Income for 20s',
      cashDelta: -1000,
      buff: {
        id: 'guild_boom_buff',
        label: 'Guild Boom (1.6x Income)',
        incomeMultiplier: 1.6,
        happinessBonus: 4,
        durationSeconds: 20,
      },
    },
  },
  {
    id: 'lantern_festival',
    title: 'Lantern & Bakery Night',
    description: 'Citizens propose an evening celebration in Town Square.',
    optionA: {
      label: 'Host Parade (-$900)',
      effectText: '1.4x Income & +10% Happy for 24s',
      cashDelta: -900,
      buff: {
        id: 'lantern_buff',
        label: 'Lantern Festival (1.4x Income)',
        incomeMultiplier: 1.4,
        happinessBonus: 10,
        durationSeconds: 24,
      },
    },
    optionB: {
      label: 'Collect Toll (+$1,900)',
      effectText: 'Instant +$1,900 Treasury Boost',
      cashDelta: 1900,
    },
  },
  {
    id: 'merchants_caravan',
    title: 'Riverland Merchant Caravan',
    description: 'Silk and spice wagons stopped on High Street offering wholesale wares.',
    optionA: {
      label: 'Charter Market (-$1,500)',
      effectText: '1.65x Income & +6% Happy for 22s',
      cashDelta: -1500,
      buff: {
        id: 'caravan_charter_buff',
        label: 'Caravan Charter (1.65x)',
        incomeMultiplier: 1.65,
        happinessBonus: 6,
        durationSeconds: 22,
      },
    },
    optionB: {
      label: 'Bridge Tariff (+$2,800)',
      effectText: 'Instant +$2,800 Customs Revenue',
      cashDelta: 2800,
    },
  },
  {
    id: 'architect_expo',
    title: 'Craftsmanship & Joinery Showcase',
    description: 'Visiting architects want to tour Timber & Mortar residential lots.',
    optionA: {
      label: 'Host Open House (-$800)',
      effectText: '1.35x Income & +12% Happy for 26s',
      cashDelta: -800,
      buff: {
        id: 'architect_expo_buff',
        label: 'Design Tour (+12% Happy)',
        incomeMultiplier: 1.35,
        happinessBonus: 12,
        durationSeconds: 26,
      },
    },
    optionB: {
      label: 'Blueprint Royalty (+$2,200)',
      effectText: 'Instant +$2,200 Design Grant',
      cashDelta: 2200,
    },
  },
  {
    id: 'rain_squall_front',
    title: 'Approaching Rain Squall',
    description: 'Dark clouds gather over Manor Hill — sandbag streets or shelter market stalls?',
    optionA: {
      label: 'Reinforce Drains (-$700)',
      effectText: 'Rainstorm clears fast (+8% Post-Rain Happy)',
      cashDelta: -700,
      triggerStormSeconds: 12,
      buff: {
        id: 'rainbow_clear_buff',
        label: 'Fresh Air (+8% Happy)',
        incomeMultiplier: 1.15,
        happinessBonus: 8,
        durationSeconds: 24,
      },
    },
    optionB: {
      label: 'Weather the Squall (+$1,200)',
      effectText: '18s Rainstorm (-15% Trade during storm)',
      cashDelta: 1200,
      triggerStormSeconds: 18,
    },
  },
  {
    id: 'music_in_park',
    title: 'Acoustic Night at the Gazebo',
    description: 'Local musicians offer a weekend concert for residents.',
    optionA: {
      label: 'Fund Stage (-$600)',
      effectText: '+14% Happiness & 1.3x Income for 24s',
      cashDelta: -600,
      buff: {
        id: 'park_concert_buff',
        label: 'Park Concert (+14% Happy)',
        incomeMultiplier: 1.3,
        happinessBonus: 14,
        durationSeconds: 24,
      },
    },
    optionB: {
      label: 'Ticket Concession (+$1,700)',
      effectText: 'Instant +$1,700 Box Office Share',
      cashDelta: 1700,
    },
  },
  {
    id: 'founders_day',
    title: 'Founders Day Jubilee',
    description: 'Townfolk gather at the Clocktower to honor neighborhood builders.',
    optionA: {
      label: 'Grand Fireworks (-$1,600)',
      effectText: '1.75x Income & +10% Happy for 22s',
      cashDelta: -1600,
      buff: {
        id: 'founders_jubilee_buff',
        label: 'Founders Jubilee (1.75x)',
        incomeMultiplier: 1.75,
        happinessBonus: 10,
        durationSeconds: 22,
      },
    },
    optionB: {
      label: 'Civic Treasury Bond (+$3,400)',
      effectText: 'Instant +$3,400 Civic Bond',
      cashDelta: 3400,
    },
  },
];

export function hasFountainProtection(
  placements: SandboxPlacement[],
  gx: number,
  gz: number,
): boolean {
  return placements.some(
    (p) => p.partType === 'plaza_fountain' && Math.hypot(p.gx - gx, p.gz - gz) <= 6.0,
  );
}

const FLAMMABLE_FIRE_PARTS = new Set<PartType>([
  'stud_wall',
  'window_frame',
  'door_frame',
  'wall_cladding',
  'roof_truss',
  'roof_shingles',
  'pergola_patio',
  'craft_barn',
  'bakery_cafe',
]);

export function pickFireHazardCandidate(
  placements: SandboxPlacement[],
  simSeed: number,
  charredIds: readonly string[],
): SandboxPlacement | null {
  const charredSet = new Set(charredIds);
  const candidates = placements.filter(
    (p) =>
      FLAMMABLE_FIRE_PARTS.has(p.partType) &&
      !charredSet.has(p.id) &&
      !hasFountainProtection(placements, p.gx, p.gz),
  );
  if (candidates.length === 0) return null;
  const rand = mulberry32((simSeed ^ 0x9e3779b9) >>> 0)();
  return candidates[Math.floor(rand * candidates.length) % candidates.length];
}

export function getPlotRequiredRankLevel(plotId: PlotId): number {
  switch (plotId) {
    case 'center':
    case 'town_square':
      return 1;
    case 'west':
    case 'market_row':
      return 2; // Homestead
    case 'east':
    case 'north_west':
      return 3; // Timber Hamlet
  }
}

export function getPlotRequiredRankTitle(plotId: PlotId): string {
  const lvl = getPlotRequiredRankLevel(plotId);
  return RANK_TIERS[Math.min(RANK_TIERS.length - 1, Math.max(0, lvl - 1))].title;
}

export function getPlotIdForCoord(gx: number, gz: number): PlotId | null {
  for (const cfg of Object.values(PLOT_CONFIGS)) {
    if (gx >= cfg.minGx && gx <= cfg.maxGx && gz >= cfg.minGz && gz <= cfg.maxGz) {
      return cfg.id;
    }
  }
  return null;
}

export function isPlotUnlockedForMode(
  plotId: PlotId,
  rankLevel: number,
  gameMode: GameMode,
): boolean {
  if (gameMode === 'sandbox') return true;
  return rankLevel >= getPlotRequiredRankLevel(plotId);
}

export function pickCitizenThought(
  stats: VillageSimulationStats,
  index: number,
  simSeed = DEFAULT_SIM_SEED,
): string {
  const pool: string[] = [];
  if (stats.bakeryCount > 0) pool.push('Fresh croissants from the Bakery!');
  if (stats.fountainCount > 0) pool.push('The Town Fountain feels so peaceful.');
  if (stats.clockTowerCount > 0) pool.push('Hearing the Clocktower keeps us on time!');
  if (stats.natureOrPetCount > 0) pool.push('Love all the gardens and neighborhood pets.');
  if (stats.needs.commerce < 50) pool.push('Wish we had a Bakery or Market Stall nearby.');
  if (stats.needs.civic < 50) pool.push('More streetlamps & cobble walkways please!');
  if (stats.needs.nature < 50) pool.push('A few trees or flower beds would brighten the block.');
  if (pool.length === 0) pool.push('Excited to watch our village grow!');
  const rand = mulberry32((simSeed ^ Math.imul(index + 1, 2654435761)) >>> 0)();
  return pool[Math.floor(rand * pool.length) % pool.length];
}

const SLAB_PARTS = new Set<PartType>([
  'foundation_slab',
  'porch_footing',
  'garage_slab',
  'balcony_deck',
]);

const FINISH_PARTS = new Set<PartType>([
  'wall_cladding',
  'window_unit',
  'door_unit',
  'garage_door',
  'hardwood_floor',
  'porch_deck',
]);

const INTERIOR_PARTS = new Set<PartType>([
  'sofa_set',
  'dining_set',
  'bed_set',
  'kitchen_counter',
  'desk_set',
  'staircase_unit',
  'fireplace_hearth',
  'bathroom_vanity',
  'grand_piano',
  'library_reading_nook',
  'tv_entertainment',
  'refrigerator_unit',
  'washer_dryer',
  'gaming_pc_setup',
  'espresso_microwave',
  'home_server_solar',
  'home_theater_projector',
  'ev_wall_charger',
  'vinyl_hifi_console',
  'home_gym_rack',
]);

const NATURE_PET_PARTS = new Set<PartType>([
  'potted_fiddle_fig',
  'monstera_planter',
  'olive_tree_pot',
  'flower_garden_bed',
  'japanese_maple',
  'cypress_hedge',
  'bamboo_planter',
  'koi_water_garden',
  'glass_greenhouse',
  'heritage_oak_swing',
  'outdoor_bbq_grill',
  'golden_retriever',
  'tabby_cat_tree',
  'aquarium_fish_tank',
  'backyard_chicken_coop',
  'songbird_bath_feeder',
  'cottontail_bunny_hutch',
  'beehive_apiary',
]);

const ROAD_PARTS = new Set<PartType>(['cobble_street', 'timber_bridge', 'front_walkway']);

interface PartAuraSpec {
  radiusTiles: number;
  colorHex: number;
  incomePerHome: number;
  happinessPerHome: number;
  role: 'commerce' | 'civic' | 'curb' | 'road' | 'residential';
}

export function getPartAuraSpec(partType: PartType): PartAuraSpec | null {
  switch (partType) {
    case 'bakery_cafe':
      return { radiusTiles: 6.5, colorHex: 0xf59e0b, incomePerHome: 160, happinessPerHome: 3, role: 'commerce' };
    case 'corner_general_store':
      return { radiusTiles: 6.5, colorHex: 0x34d399, incomePerHome: 155, happinessPerHome: 3, role: 'commerce' };
    case 'market_stall':
      return { radiusTiles: 5.5, colorHex: 0xfbbf24, incomePerHome: 105, happinessPerHome: 2, role: 'commerce' };
    case 'clock_tower':
      return { radiusTiles: 8.5, colorHex: 0x38bdf8, incomePerHome: 130, happinessPerHome: 4, role: 'civic' };
    case 'village_windmill':
      return { radiusTiles: 7.5, colorHex: 0xfbbf24, incomePerHome: 125, happinessPerHome: 3, role: 'civic' };
    case 'plaza_fountain':
      return { radiusTiles: 6.0, colorHex: 0x38bdf8, incomePerHome: 90, happinessPerHome: 4, role: 'civic' };
    case 'village_playground':
      return { radiusTiles: 5.5, colorHex: 0xfb7185, incomePerHome: 85, happinessPerHome: 4, role: 'civic' };
    case 'transit_bike_shelter':
      return { radiusTiles: 5.0, colorHex: 0x38bdf8, incomePerHome: 75, happinessPerHome: 3, role: 'civic' };
    case 'village_gazebo':
    case 'craft_barn':
      return { radiusTiles: 5.5, colorHex: 0x34d399, incomePerHome: 95, happinessPerHome: 3, role: 'civic' };
    case 'village_lamp_bench':
      return { radiusTiles: 4.5, colorHex: 0xfde047, incomePerHome: 45, happinessPerHome: 2, role: 'curb' };
    case 'village_folk':
      return { radiusTiles: 5.0, colorHex: 0xfb923c, incomePerHome: 65, happinessPerHome: 2, role: 'civic' };
    case 'cobble_street':
    case 'timber_bridge':
      return { radiusTiles: 2.5, colorHex: 0x94a3b8, incomePerHome: 45, happinessPerHome: 1, role: 'road' };
    default:
      if (NATURE_PET_PARTS.has(partType)) {
        return { radiusTiles: 3.8, colorHex: 0x4ade80, incomePerHome: 40, happinessPerHome: 2, role: 'curb' };
      }
      if (SLAB_PARTS.has(partType)) {
        return { radiusTiles: 0, colorHex: 0xd4a36a, incomePerHome: 0, happinessPerHome: 0, role: 'residential' };
      }
      return null;
  }
}

export function evaluatePlacementSynergy(
  placements: SandboxPlacement[],
  partType: PartType,
  gx: number,
  gz: number,
): PlacementSynergyPreview {
  const spec = getPartAuraSpec(partType);
  if (!spec) {
    return {
      auraRadiusTiles: 0,
      auraColorHex: 0x34d399,
      links: 0,
      incomeBonus: 0,
      happinessBonus: 0,
      summary: null,
    };
  }

  const seenCluster = new Set<string>();
  let links = 0;

  if (spec.role === 'residential') {
    for (const p of placements) {
      const emitter = getPartAuraSpec(p.partType);
      if (!emitter || emitter.role === 'residential' || emitter.radiusTiles <= 0) continue;
      const dist = Math.hypot(p.gx - gx, p.gz - gz);
      if (dist <= emitter.radiusTiles) {
        const key = `${p.partType}_${Math.floor(p.gx / 2)}_${Math.floor(p.gz / 2)}`;
        if (!seenCluster.has(key)) {
          seenCluster.add(key);
          links++;
        }
      }
    }
    const incomeBonus = links * 55;
    const happinessBonus = Math.min(8, links * 2);
    return {
      auraRadiusTiles: 0,
      auraColorHex: spec.colorHex,
      links,
      incomeBonus,
      happinessBonus,
      summary:
        links > 0 ? `+${links} Amenity Link${links > 1 ? 's' : ''} (+$${incomeBonus}/8s)` : null,
    };
  }

  for (const p of placements) {
    const isTarget =
      SLAB_PARTS.has(p.partType) ||
      (spec.role === 'road' &&
        (p.partType === 'bakery_cafe' ||
          p.partType === 'market_stall' ||
          p.partType === 'corner_general_store'));
    if (!isTarget) continue;
    const dist = Math.hypot(p.gx - gx, p.gz - gz);
    if (dist <= spec.radiusTiles) {
      const key = `${Math.floor(p.gx / 2)}_${Math.floor(p.gz / 2)}`;
      if (!seenCluster.has(key)) {
        seenCluster.add(key);
        links++;
      }
    }
  }

  const cappedLinks = Math.min(5, links);
  const incomeBonus = cappedLinks * spec.incomePerHome;
  const happinessBonus = Math.min(10, cappedLinks * spec.happinessPerHome);
  return {
    auraRadiusTiles: spec.radiusTiles,
    auraColorHex: spec.colorHex,
    links: cappedLinks,
    incomeBonus,
    happinessBonus,
    summary:
      cappedLinks > 0
        ? `Boosts ${cappedLinks} Nearby Zone${cappedLinks > 1 ? 's' : ''} (+$${incomeBonus}/8s)`
        : null,
  };
}

export function computeVillageRank(score: number): VillageRankInfo {
  let idx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (score >= RANK_TIERS[i].minScore) {
      idx = i;
    }
  }
  const next = idx + 1 < RANK_TIERS.length ? RANK_TIERS[idx + 1] : null;
  return {
    level: idx + 1,
    title: RANK_TIERS[idx].title,
    score: Math.round(score),
    nextTitle: next ? next.title : null,
    nextThreshold: next ? next.minScore : null,
  };
}

export function computeVillageSimulation(
  placements: SandboxPlacement[],
  activeBuff?: ActiveMayorBuff | null,
  options?: VillageSimulationOptions,
): VillageSimulationStats {
  const metrics = computeSandboxMetrics(placements);
  const supplyAudit = evaluateCommercialRoadSupply(placements);

  let slabCount = 0;
  let finishCount = 0;
  let interiorCount = 0;
  let natureOrPetCount = 0;
  let lampCount = 0;
  let stallCount = 0;
  let bakeryCount = 0;
  let fountainCount = 0;
  let clockTowerCount = 0;
  let villagerPairCount = 0;
  let upperStoryCount = 0;
  let gazeboOrBarnCount = 0;
  let generalStoreCount = 0;
  let windmillCount = 0;
  let playgroundCount = 0;
  let transitCount = 0;

  const slabKeys = new Set<string>();
  const slabBays: SandboxPlacement[] = [];
  const emitters: Array<{ p: SandboxPlacement; spec: PartAuraSpec }> = [];

  for (const p of placements) {
    if (SLAB_PARTS.has(p.partType)) {
      slabCount++;
      slabKeys.add(`${p.gx}_${p.gz}_${p.story}`);
      if (p.story === 1) slabBays.push(p);
    }
    if (FINISH_PARTS.has(p.partType)) finishCount++;
    if (INTERIOR_PARTS.has(p.partType)) interiorCount++;
    if (NATURE_PET_PARTS.has(p.partType)) natureOrPetCount++;
    if (p.partType === 'village_lamp_bench') lampCount++;
    if (p.partType === 'market_stall') stallCount++;
    if (p.partType === 'bakery_cafe') bakeryCount++;
    if (p.partType === 'plaza_fountain') fountainCount++;
    if (p.partType === 'clock_tower') clockTowerCount++;
    if (p.partType === 'village_folk') villagerPairCount++;
    if (p.partType === 'village_gazebo' || p.partType === 'craft_barn') gazeboOrBarnCount++;
    if (p.partType === 'corner_general_store') generalStoreCount++;
    if (p.partType === 'village_windmill') windmillCount++;
    if (p.partType === 'village_playground') playgroundCount++;
    if (p.partType === 'transit_bike_shelter') transitCount++;
    if (p.story > 1) upperStoryCount++;

    const spec = getPartAuraSpec(p.partType);
    if (spec && spec.role !== 'residential' && spec.radiusTiles > 0) {
      emitters.push({ p, spec });
    }
  }

  let synergyIncomeBonus = 0;
  let synergyHappinessBonus = 0;
  let synergyLinksCount = 0;
  const connectedClusterKeys = new Set<string>();

  for (const { p, spec } of emitters) {
    const matchedHomeClusters = new Set<string>();
    for (const slab of slabBays) {
      const dist = Math.hypot(p.gx - slab.gx, p.gz - slab.gz);
      if (dist <= spec.radiusTiles) {
        const ck = `${Math.floor(slab.gx / 3)}_${Math.floor(slab.gz / 3)}`;
        matchedHomeClusters.add(ck);
        if (spec.role === 'road' || ROAD_PARTS.has(p.partType)) {
          connectedClusterKeys.add(ck);
        }
      }
    }
    if (matchedHomeClusters.size > 0) {
      const linkFactor = Math.min(3, matchedHomeClusters.size);
      synergyLinksCount += linkFactor;
      synergyIncomeBonus += Math.round(spec.incomePerHome * linkFactor * 0.45);
      synergyHappinessBonus += Math.min(3, spec.happinessPerHome);
    }
  }
  synergyHappinessBonus = Math.min(14, synergyHappinessBonus);

  const detectedRooms = detectEnclosedRooms(placements);
  const roomSummary = summarizeRooms(detectedRooms);
  const enclosedBays = roomSummary.totalBays;

  const homeResidents = enclosedBays * 2 + Math.min(8, Math.floor(interiorCount / 2));
  const civicVisitors =
    bakeryCount * 4 +
    generalStoreCount * 3 +
    windmillCount * 3 +
    stallCount * 2 +
    clockTowerCount * 3 +
    gazeboOrBarnCount * 2 +
    playgroundCount * 2 +
    transitCount * 2;
  const population =
    placements.length === 0
      ? 0
      : homeResidents + civicVisitors + villagerPairCount * 2;

  const shelterNeed =
    placements.length === 0
      ? 0
      : Math.min(
          100,
          Math.round(
            35 +
              Math.min(35, enclosedBays * 5) +
              Math.min(18, metrics.roofCount * 5 + Math.floor(finishCount / 6)) +
              Math.min(15, interiorCount * 4),
          ),
        );
  const commerceNeed =
    placements.length === 0
      ? 0
      : Math.min(
          100,
          Math.round(
            20 +
              bakeryCount * 38 +
              generalStoreCount * 34 +
              stallCount * 24 +
              windmillCount * 16 +
              gazeboOrBarnCount * 16 +
              Math.min(18, connectedClusterKeys.size * 6),
          ),
        );
  const natureNeed =
    placements.length === 0
      ? 0
      : Math.min(
          100,
          Math.round(
            22 +
              Math.min(48, natureOrPetCount * 14) +
              fountainCount * 18 +
              playgroundCount * 10 +
              Math.min(12, synergyHappinessBonus * 2),
          ),
        );
  const civicNeed =
    placements.length === 0
      ? 0
      : Math.min(
          100,
          Math.round(
            18 +
              Math.min(32, metrics.roadCount * 3) +
              Math.min(22, lampCount * 7) +
              clockTowerCount * 20 +
              windmillCount * 12 +
              playgroundCount * 14 +
              transitCount * 14 +
              fountainCount * 12,
          ),
        );

  const needs: CitizenNeedsMetrics = {
    shelter: shelterNeed,
    commerce: commerceNeed,
    nature: natureNeed,
    civic: civicNeed,
  };

  let topDemand: string | null = null;
  if (placements.length > 0) {
    if (supplyAudit.disconnectedShops > 0) {
      topDemand = `Connect ${supplyAudit.disconnectedShops} off-road shop${
        supplyAudit.disconnectedShops > 1 ? 's' : ''
      } with Cobble Streets!`;
    } else {
      const ranked = [
        { key: 'shelter', val: shelterNeed, tip: 'Roof & furnish homes to lift Shelter' },
        { key: 'commerce', val: commerceNeed, tip: 'Add Bakery, General Store or Stalls for Trade' },
        { key: 'nature', val: natureNeed, tip: 'Place gardens, trees, or pets near homes' },
        { key: 'civic', val: civicNeed, tip: 'Lay Cobble streets, Lamps & Civic Parks' },
      ].sort((a, b) => a.val - b.val);
      if (ranked[0].val < 75) {
        topDemand = ranked[0].tip;
      } else {
        topDemand = 'Citizens thriving — expand district skylines!';
      }
    }
  }

  let happiness = 52;
  if (placements.length > 0) {
    const needAvg = (shelterNeed + commerceNeed + natureNeed + civicNeed) / 4;
    const buffHappy = activeBuff ? activeBuff.happinessBonus : 0;
    const agentHappyDelta = options?.agentHappinessDelta ?? 0;
    const rawHappy =
      42 +
      needAvg * 0.44 +
      Math.min(14, synergyHappinessBonus) +
      roomSummary.comfortHappinessBonus +
      buffHappy +
      agentHappyDelta;
    happiness = Math.min(100, Math.max(45, Math.round(rawHappy)));
  }

  // Gross Revenue vs Civic Upkeep per 8s cycle
  let grossIncome = 0;
  let upkeep = 0;
  let netIncome = 0;
  let residentialRent = 0;
  let commercialTrade = 0;
  let citizenTax = 0;
  let roadSupplyModifier = 0;
  let weatherModifier = 0;

  if (placements.length > 0) {
    residentialRent = enclosedBays * 220 + slabCount * 45;
    commercialTrade =
      stallCount * 420 +
      bakeryCount * 780 +
      generalStoreCount * 740 +
      windmillCount * 620 +
      clockTowerCount * 520 +
      gazeboOrBarnCount * 480 +
      transitCount * 280 +
      playgroundCount * 240 +
      fountainCount * 260;
    citizenTax = population * 65;
    roadSupplyModifier = supplyAudit.modifierPerCycle;
    const happinessMultiplier = 0.78 + (happiness / 100) * 0.72;
    const buffIncomeMultiplier = activeBuff ? activeBuff.incomeMultiplier : 1;
    const baseSub = Math.max(
      0,
      residentialRent + commercialTrade + citizenTax + synergyIncomeBonus + roadSupplyModifier,
    );
    const scaledGross = Math.round(baseSub * happinessMultiplier * buffIncomeMultiplier);
    if (options?.isStorm) {
      weatherModifier = -Math.round(scaledGross * 0.15);
    }
    grossIncome = Math.max(450, scaledGross + weatherModifier);

    const rawUpkeep =
      slabCount * 10 +
      lampCount * 22 +
      metrics.roadCount * 6 +
      fountainCount * 65 +
      clockTowerCount * 85 +
      generalStoreCount * 45 +
      windmillCount * 55 +
      playgroundCount * 25 +
      transitCount * 20;
    upkeep = Math.round(rawUpkeep * (options?.winterUpkeepMultiplier ?? 1));
    netIncome = Math.max(250, grossIncome - upkeep);
  }

  const score =
    metrics.houseCount * 60 +
    enclosedBays * 25 +
    metrics.civicCount * 85 +
    metrics.roadCount * 8 +
    interiorCount * 15 +
    natureOrPetCount * 18 +
    population * 12 +
    synergyLinksCount * 10 +
    (metrics.stories - 1) * 75;

  const rank = computeVillageRank(score);
  const ambientWalkerCount = getTargetAgentCount(population, placements.length > 0);

  return {
    population,
    happiness,
    grossIncomePerCycle: grossIncome,
    upkeepPerCycle: upkeep,
    incomePerCycle: netIncome,
    incomeBreakdown: {
      residentialRent,
      commercialTrade,
      citizenTax,
      synergyBonus: synergyIncomeBonus,
      roadSupplyModifier,
      weatherModifier,
      upkeep,
    },
    disconnectedShopCount: supplyAudit.disconnectedShops,
    synergyIncomeBonus,
    synergyLinksCount,
    needs,
    topDemand,
    score,
    rank,
    enclosedBays,
    enclosedRoomCount: roomSummary.totalRooms,
    comfortableRoomCount: roomSummary.comfortableRooms,
    ambientWalkerCount,
    slabCount,
    wallCount: metrics.wallCount,
    finishCount,
    roofCount: metrics.roofCount,
    interiorCount,
    natureOrPetCount,
    roadCount: metrics.roadCount,
    lampCount,
    stallCount,
    bakeryCount,
    fountainCount,
    clockTowerCount,
    villagerPairCount,
    upperStoryCount,
    houseCount: metrics.houseCount,
    civicCount: metrics.civicCount,
  };
}

interface ContractBlueprint {
  id: string;
  order: number;
  title: string;
  summary: string;
  reward: number;
  badgeText: string;
  buildReqs: (stats: VillageSimulationStats) => ContractRequirementProgress[];
}

const CONTRACT_BLUEPRINTS: ContractBlueprint[] = [
  {
    id: 'break_ground',
    order: 1,
    title: 'Break Ground',
    summary: 'Pour foundation slabs and frame your first residential walls.',
    reward: 12000,
    badgeText: '+$12,000 Grant',
    buildReqs: (s) => [
      {
        label: 'Slabs & Decks',
        current: Math.min(4, s.slabCount),
        target: 4,
        met: s.slabCount >= 4,
      },
      {
        label: 'Walls & Frames',
        current: Math.min(4, s.wallCount),
        target: 4,
        met: s.wallCount >= 4,
      },
    ],
  },
  {
    id: 'weatherproof_home',
    order: 2,
    title: 'Weatherproof Envelope',
    summary: 'Add exterior cladding, windows or doors, and roof coverage.',
    reward: 16000,
    badgeText: '+$16,000 Grant',
    buildReqs: (s) => [
      {
        label: 'Cladding / Trim',
        current: Math.min(4, s.finishCount),
        target: 4,
        met: s.finishCount >= 4,
      },
      {
        label: 'Roof Sections',
        current: Math.min(2, s.roofCount),
        target: 2,
        met: s.roofCount >= 2,
      },
    ],
  },
  {
    id: 'cozy_living',
    order: 3,
    title: 'Cozy Home & Companion',
    summary: 'Furnish rooms and add greenery or a pet.',
    reward: 14000,
    badgeText: '+$14,000 Bonus',
    buildReqs: (s) => [
      {
        label: 'Furniture / Tech',
        current: Math.min(2, s.interiorCount),
        target: 2,
        met: s.interiorCount >= 2,
      },
      {
        label: 'Plants or Animals',
        current: Math.min(1, s.natureOrPetCount),
        target: 1,
        met: s.natureOrPetCount >= 1,
      },
    ],
  },
  {
    id: 'lit_streets',
    order: 4,
    title: 'Main Street Walkways',
    summary: 'Lay cobblestone plazas and warm streetlamps.',
    reward: 18000,
    badgeText: '+$18,000 Civic Aid',
    buildReqs: (s) => [
      {
        label: 'Cobble / Bridges',
        current: Math.min(8, s.roadCount),
        target: 8,
        met: s.roadCount >= 8,
      },
      {
        label: 'Lamp & Benches',
        current: Math.min(2, s.lampCount),
        target: 2,
        met: s.lampCount >= 2,
      },
    ],
  },
  {
    id: 'market_morning',
    order: 5,
    title: 'Market Morning',
    summary: 'Open a neighborhood Bakery & Café and vibrant Market Stalls.',
    reward: 24000,
    badgeText: '+$24,000 Trade Charter',
    buildReqs: (s) => [
      {
        label: 'Bakery & Café',
        current: Math.min(1, s.bakeryCount),
        target: 1,
        met: s.bakeryCount >= 1,
      },
      {
        label: 'Market Stalls',
        current: Math.min(2, s.stallCount),
        target: 2,
        met: s.stallCount >= 2,
      },
    ],
  },
  {
    id: 'heart_of_square',
    order: 6,
    title: 'Heart of Town Square',
    summary: 'Raise the Town Clocktower, Fountain, and welcome Villagers.',
    reward: 32000,
    badgeText: '+$32,000 Civic Grant',
    buildReqs: (s) => [
      {
        label: 'Town Fountain',
        current: Math.min(1, s.fountainCount),
        target: 1,
        met: s.fountainCount >= 1,
      },
      {
        label: 'Town Clocktower',
        current: Math.min(1, s.clockTowerCount),
        target: 1,
        met: s.clockTowerCount >= 1,
      },
      {
        label: 'Villagers & Cart',
        current: Math.min(1, s.villagerPairCount),
        target: 1,
        met: s.villagerPairCount >= 1,
      },
    ],
  },
  {
    id: 'skyline_expansion',
    order: 7,
    title: 'Multi-Story Skyline',
    summary: 'Expand upward to 2F+ and build across multiple neighborhood homes.',
    reward: 40000,
    badgeText: '+$40,000 Skyline Grant',
    buildReqs: (s) => [
      {
        label: 'Neighborhood Homes',
        current: Math.min(2, s.houseCount),
        target: 2,
        met: s.houseCount >= 2,
      },
      {
        label: '2F+ Upper Parts',
        current: Math.min(10, s.upperStoryCount),
        target: 10,
        met: s.upperStoryCount >= 10,
      },
    ],
  },
  {
    id: 'grand_charter',
    order: 8,
    title: 'Grand Village Charter',
    summary: 'Grow a thriving, happy village of 25+ residents and 5+ civic landmarks.',
    reward: 75000,
    badgeText: '+$75,000 Grand Charter',
    buildReqs: (s) => [
      {
        label: 'Village Population',
        current: Math.min(25, s.population),
        target: 25,
        met: s.population >= 25,
      },
      {
        label: 'Happiness %',
        current: Math.min(80, s.happiness),
        target: 80,
        met: s.happiness >= 80,
      },
      {
        label: 'Civic Landmarks',
        current: Math.min(5, s.civicCount),
        target: 5,
        met: s.civicCount >= 5,
      },
    ],
  },
];

export function evaluateVillageContracts(
  stats: VillageSimulationStats,
  completedIds: string[],
): {
  contracts: MayorContractStatus[];
  activeContract: MayorContractStatus | null;
  newlyCompleted: MayorContractStatus[];
  rewardEarned: number;
  completedCount: number;
} {
  const doneSet = new Set(completedIds);
  const contracts: MayorContractStatus[] = [];
  const newlyCompleted: MayorContractStatus[] = [];
  let rewardEarned = 0;

  for (const bp of CONTRACT_BLUEPRINTS) {
    const reqs = bp.buildReqs(stats);
    const metNow = reqs.every((r) => r.met);
    const wasCompleted = doneSet.has(bp.id);
    const completed = wasCompleted || metNow;
    const progressRatio =
      reqs.length === 0
        ? 1
        : reqs.reduce((sum, r) => sum + Math.min(1, r.current / Math.max(1, r.target)), 0) /
          reqs.length;

    const status: MayorContractStatus = {
      id: bp.id,
      order: bp.order,
      title: bp.title,
      summary: bp.summary,
      reward: bp.reward,
      badgeText: bp.badgeText,
      completed,
      progressRatio,
      requirements: reqs,
    };
    contracts.push(status);

    if (metNow && !wasCompleted) {
      newlyCompleted.push(status);
      rewardEarned += bp.reward;
    }
  }

  const activeContract = contracts.find((c) => !c.completed) ?? null;
  const completedCount = contracts.filter((c) => c.completed).length;

  return {
    contracts,
    activeContract,
    newlyCompleted,
    rewardEarned,
    completedCount,
  };
}
