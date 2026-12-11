export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';
export type PhaseId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type StoryLevel = number;
export type PlotId = 'west' | 'center' | 'east' | 'north_west' | 'town_square' | 'market_row';
export type PlotFocusId = PlotId | 'all';

export const MIN_STORY = 1;
export const MAX_STORY = 8;
export const SANDBOX_BUDGET = 5000000;

export const GRID_MIN_GX = -16;
export const GRID_MAX_GX = 19;
export const GRID_MIN_GZ = -12;
export const GRID_MAX_GZ = 9;

export interface PlotConfig {
  id: PlotId;
  label: string;
  shortLabel: string;
  offsetGx: number;
  offsetGz: number;
  minGx: number;
  maxGx: number;
  minGz: number;
  maxGz: number;
  centerX: number;
  centerZ: number;
}

export const PLOT_CONFIGS: Record<PlotId, PlotConfig> = {
  west: {
    id: 'west',
    label: 'West Lot',
    shortLabel: 'West',
    offsetGx: -8,
    offsetGz: 0,
    minGx: -10,
    maxGx: -3,
    minGz: -2,
    maxGz: 5,
    centerX: -16,
    centerZ: 1,
  },
  center: {
    id: 'center',
    label: 'Center Lot',
    shortLabel: 'Center',
    offsetGx: 0,
    offsetGz: 0,
    minGx: -2,
    maxGx: 5,
    minGz: -2,
    maxGz: 5,
    centerX: 0,
    centerZ: 1,
  },
  east: {
    id: 'east',
    label: 'East Lot',
    shortLabel: 'East',
    offsetGx: 8,
    offsetGz: 0,
    minGx: 6,
    maxGx: 13,
    minGz: -2,
    maxGz: 5,
    centerX: 16,
    centerZ: 1,
  },
  north_west: {
    id: 'north_west',
    label: 'Manor Hill',
    shortLabel: 'Manor NW',
    offsetGx: -8,
    offsetGz: -9,
    minGx: -10,
    maxGx: -3,
    minGz: -12,
    maxGz: -5,
    centerX: -16,
    centerZ: -17,
  },
  town_square: {
    id: 'town_square',
    label: 'Town Square',
    shortLabel: 'Town Sq',
    offsetGx: 0,
    offsetGz: -9,
    minGx: -2,
    maxGx: 5,
    minGz: -12,
    maxGz: -5,
    centerX: 0,
    centerZ: -17,
  },
  market_row: {
    id: 'market_row',
    label: 'Market Row',
    shortLabel: 'Market',
    offsetGx: 8,
    offsetGz: -9,
    minGx: 6,
    maxGx: 13,
    minGz: -12,
    maxGz: -5,
    centerX: 16,
    centerZ: -17,
  },
};

export type PartType =
  | 'foundation_slab'
  | 'porch_footing'
  | 'garage_slab'
  | 'balcony_deck'
  | 'stud_wall'
  | 'window_frame'
  | 'door_frame'
  | 'interior_wall'
  | 'roof_truss'
  | 'porch_frame'
  | 'arch_opening'
  | 'wall_cladding'
  | 'window_unit'
  | 'door_unit'
  | 'roof_shingles'
  | 'metal_roof'
  | 'porch_roof'
  | 'garage_door'
  | 'skylight_roof'
  | 'hardwood_floor'
  | 'porch_deck'
  | 'stone_chimney'
  | 'hvac_utility'
  | 'front_walkway'
  | 'pergola_patio'
  | 'garden_fence'
  | 'outdoor_bbq_grill'
  | 'sofa_set'
  | 'dining_set'
  | 'bed_set'
  | 'kitchen_counter'
  | 'desk_set'
  | 'staircase_unit'
  | 'fireplace_hearth'
  | 'bathroom_vanity'
  | 'grand_piano'
  | 'library_reading_nook'
  | 'tv_entertainment'
  | 'refrigerator_unit'
  | 'washer_dryer'
  | 'gaming_pc_setup'
  | 'espresso_microwave'
  | 'home_server_solar'
  | 'home_theater_projector'
  | 'ev_wall_charger'
  | 'vinyl_hifi_console'
  | 'home_gym_rack'
  | 'potted_fiddle_fig'
  | 'monstera_planter'
  | 'olive_tree_pot'
  | 'flower_garden_bed'
  | 'japanese_maple'
  | 'cypress_hedge'
  | 'bamboo_planter'
  | 'koi_water_garden'
  | 'glass_greenhouse'
  | 'heritage_oak_swing'
  | 'golden_retriever'
  | 'tabby_cat_tree'
  | 'aquarium_fish_tank'
  | 'backyard_chicken_coop'
  | 'songbird_bath_feeder'
  | 'cottontail_bunny_hutch'
  | 'beehive_apiary'
  | 'cobble_street'
  | 'village_lamp_bench'
  | 'plaza_fountain'
  | 'market_stall'
  | 'bakery_cafe'
  | 'clock_tower'
  | 'village_gazebo'
  | 'craft_barn'
  | 'timber_bridge'
  | 'village_folk'
  | 'corner_general_store'
  | 'village_windmill'
  | 'village_playground'
  | 'transit_bike_shelter';

export type ActiveTool = PartType | 'move' | 'demolish';
export type LightingPreset = 'morning' | 'golden' | 'evening';
export type ExteriorStyleId = 'linen' | 'sage' | 'slate' | 'terracotta';
export type SandboxPresetId =
  | 'empty'
  | 'cottage'
  | 'l_villa'
  | 'townhouse'
  | 'manor'
  | 'farmstead'
  | 'market_plaza'
  | 'hamlet'
  | 'stress1000';

export interface ExteriorStyleOption {
  id: ExteriorStyleId;
  label: string;
  sidingSwatch: string;
  roofSwatch: string;
}

export const EXTERIOR_STYLE_OPTIONS: ExteriorStyleOption[] = [
  { id: 'linen', label: 'Linen', sidingSwatch: '#d8d3c8', roofSwatch: '#3b434d' },
  { id: 'sage', label: 'Sage', sidingSwatch: '#7d9382', roofSwatch: '#2f3d37' },
  { id: 'slate', label: 'Slate', sidingSwatch: '#586574', roofSwatch: '#252b34' },
  { id: 'terracotta', label: 'Terra', sidingSwatch: '#b9694f', roofSwatch: '#4c3832' },
];

export interface PartDefinition {
  type: PartType;
  name: string;
  shortRole: string;
  phase: PhaseId;
  cost: number;
  refund: number;
  hotkey: string;
  weight: 'light' | 'medium' | 'heavy';
  accentColor: string;
}

export interface SandboxPlacement {
  id: string;
  partType: PartType;
  gx: number;
  gz: number;
  rotY: number;
  worldX: number;
  worldY: number;
  worldZ: number;
  story: StoryLevel;
  edgeKey?: string;
  variant?: 'solid' | 'window' | 'door';
  style?: ExteriorStyleId;
}

export interface PhaseInfo {
  id: PhaseId;
  title: string;
  inspectorNote: string;
}

export interface InspectionReport {
  structuralScore: number;
  weatherproofScore: number;
  livabilityScore: number;
  craftsmanshipScore: number;
  overallPercent: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C';
  partsBuilt: number;
  houseCount: number;
  civicCount: number;
  villagerCount: number;
  footprintSqFt: number;
  decorCount: number;
  stories: StoryLevel;
  budgetRemaining: number;
  elapsedSeconds: number;
}

export interface ConstructionGameState {
  currentPhase: PhaseId;
  budget: number;
  startingBudget: number;
  simSeed: number;
  sandboxPlacements: SandboxPlacement[];
  selectedTool: ActiveTool;
  selectedStyle: ExteriorStyleId;
  rotationSteps: number; // 0..3 -> 0, 90, 180, 270 deg
  activeStory: StoryLevel;
  elapsedSeconds: number;
  mistakesPrevented: number;
}

export interface PlacementValidationResult {
  ok: boolean;
  reason?: string;
}

export interface SandboxTarget {
  gx: number;
  gz: number;
  edgeKey?: string;
  worldX: number;
  worldY: number;
  worldZ: number;
  rotY: number;
  story: StoryLevel;
  variant?: 'solid' | 'window' | 'door';
}

export interface SandboxMetrics {
  totalParts: number;
  houseCount: number;
  civicCount: number;
  villagerCount: number;
  roadCount: number;
  footprintSqFt: number;
  stories: StoryLevel;
  wallCount: number;
  roofCount: number;
}

export const PHASE_METADATA: Record<PhaseId, PhaseInfo> = {
  1: {
    id: 1,
    title: 'Base & Decks',
    inspectorNote: 'Pour foundation slabs, upper-story decks, and porch footings across any village plot.',
  },
  2: {
    id: 2,
    title: 'Timber Framing',
    inspectorNote: 'Frame exterior walls, window/door openings, partitions, and trusses.',
  },
  3: {
    id: 3,
    title: 'Cladding & Roof',
    inspectorNote: 'Clad walls in brick & siding, glaze windows, hang doors, and roof.',
  },
  4: {
    id: 4,
    title: 'Finish & Yard',
    inspectorNote: 'Lay hardwood floors, cedar porch decks, chimneys, HVAC, and walkways.',
  },
  5: {
    id: 5,
    title: 'Furniture',
    inspectorNote: 'Furnish rooms on any floor with sofas, dining tables, beds, kitchens, and stairs.',
  },
  6: {
    id: 6,
    title: 'Electronics',
    inspectorNote: 'Equip rooms with smart TVs, appliances, workstation PCs, and home energy hubs.',
  },
  7: {
    id: 7,
    title: 'Plants & Garden',
    inspectorNote: 'Add indoor houseplants, balcony planters, flower beds, hedges, and yard trees.',
  },
  8: {
    id: 8,
    title: 'Animals & Pets',
    inspectorNote: 'Welcome indoor pets, reef aquariums, backyard hens, songbirds, and bunnies.',
  },
  9: {
    id: 9,
    title: 'Village & Civic',
    inspectorNote: 'Lay cobble plazas, clocktowers, cafés, market stalls, fountains, bridges, and villagers.',
  },
};
