export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';
export type PhaseId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type StoryLevel = number;
export type PlotId = 'west' | 'center' | 'east' | 'north_west' | 'town_square' | 'market_row';
export type PlotFocusId = PlotId | 'all';

export const MIN_STORY = 1;
export const MAX_STORY = 8;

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
  | 'sofa_set'
  | 'dining_set'
  | 'bed_set'
  | 'kitchen_counter'
  | 'desk_set'
  | 'staircase_unit'
  | 'fireplace_hearth'
  | 'bathroom_vanity'
  | 'tv_entertainment'
  | 'refrigerator_unit'
  | 'washer_dryer'
  | 'gaming_pc_setup'
  | 'espresso_microwave'
  | 'home_server_solar'
  | 'home_theater_projector'
  | 'ev_wall_charger'
  | 'potted_fiddle_fig'
  | 'monstera_planter'
  | 'olive_tree_pot'
  | 'flower_garden_bed'
  | 'japanese_maple'
  | 'cypress_hedge'
  | 'bamboo_planter'
  | 'koi_water_garden'
  | 'golden_retriever'
  | 'tabby_cat_tree'
  | 'aquarium_fish_tank'
  | 'backyard_chicken_coop'
  | 'songbird_bath_feeder'
  | 'cottontail_bunny_hutch'
  | 'cobble_street'
  | 'village_lamp_bench'
  | 'plaza_fountain'
  | 'market_stall'
  | 'bakery_cafe'
  | 'clock_tower'
  | 'village_gazebo'
  | 'craft_barn'
  | 'timber_bridge'
  | 'village_folk';

export type ActiveTool = PartType | 'move' | 'demolish';
export type LightingPreset = 'morning' | 'golden' | 'evening';
export type ExteriorStyleId = 'linen' | 'sage' | 'slate' | 'terracotta';
export type SandboxPresetId = 'empty' | 'cottage' | 'l_villa' | 'townhouse' | 'market_plaza' | 'hamlet';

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
  sandboxPlacements: SandboxPlacement[];
  selectedTool: ActiveTool;
  selectedStyle: ExteriorStyleId;
  rotationSteps: number; // 0..3 -> 0, 90, 180, 270 deg
  activeStory: StoryLevel;
  elapsedSeconds: number;
  mistakesPrevented: number;
}

export const SANDBOX_BUDGET = 5000000;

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

export const PART_DEFINITIONS: Record<PartType, PartDefinition> = {
  foundation_slab: {
    type: 'foundation_slab',
    name: 'Concrete / Deck Slab',
    shortRole: '2x2m Footing or Floor Deck',
    phase: 1,
    cost: 1100,
    refund: 900,
    hotkey: '1',
    weight: 'heavy',
    accentColor: '#9aa3ad',
  },
  porch_footing: {
    type: 'porch_footing',
    name: 'Porch Footing',
    shortRole: 'Entry Pier Pad',
    phase: 1,
    cost: 850,
    refund: 700,
    hotkey: '2',
    weight: 'heavy',
    accentColor: '#8d96a0',
  },
  garage_slab: {
    type: 'garage_slab',
    name: 'Driveway Apron',
    shortRole: 'Brushed Pad & Curb Lip',
    phase: 1,
    cost: 1350,
    refund: 1100,
    hotkey: '3',
    weight: 'heavy',
    accentColor: '#7d8792',
  },
  balcony_deck: {
    type: 'balcony_deck',
    name: 'Balcony Cantilever',
    shortRole: 'Upper Deck & Glass Rail',
    phase: 1,
    cost: 1200,
    refund: 980,
    hotkey: '4',
    weight: 'heavy',
    accentColor: '#a6b1bc',
  },
  stud_wall: {
    type: 'stud_wall',
    name: 'Stud Wall',
    shortRole: '2x4 Timber Frame Bay',
    phase: 2,
    cost: 650,
    refund: 550,
    hotkey: '1',
    weight: 'medium',
    accentColor: '#d4a36a',
  },
  window_frame: {
    type: 'window_frame',
    name: 'Window Frame',
    shortRole: 'Header & Sill Opening',
    phase: 2,
    cost: 720,
    refund: 600,
    hotkey: '2',
    weight: 'medium',
    accentColor: '#cfa063',
  },
  door_frame: {
    type: 'door_frame',
    name: 'Door Frame',
    shortRole: 'King Stud Entryway',
    phase: 2,
    cost: 750,
    refund: 620,
    hotkey: '3',
    weight: 'medium',
    accentColor: '#c79557',
  },
  interior_wall: {
    type: 'interior_wall',
    name: 'Partition Wall',
    shortRole: 'Interior Room Divider',
    phase: 2,
    cost: 580,
    refund: 480,
    hotkey: '4',
    weight: 'medium',
    accentColor: '#ddb37a',
  },
  roof_truss: {
    type: 'roof_truss',
    name: 'Roof Truss',
    shortRole: 'King-Post Timber Span',
    phase: 2,
    cost: 980,
    refund: 820,
    hotkey: '5',
    weight: 'heavy',
    accentColor: '#b98349',
  },
  porch_frame: {
    type: 'porch_frame',
    name: 'Porch Beam',
    shortRole: 'Timber Posts & Header',
    phase: 2,
    cost: 880,
    refund: 740,
    hotkey: '6',
    weight: 'medium',
    accentColor: '#b87d43',
  },
  arch_opening: {
    type: 'arch_opening',
    name: 'Archway Frame',
    shortRole: 'Cased Interior/Patio Arch',
    phase: 2,
    cost: 820,
    refund: 680,
    hotkey: '7',
    weight: 'medium',
    accentColor: '#d49d62',
  },
  wall_cladding: {
    type: 'wall_cladding',
    name: 'Brick & Siding',
    shortRole: 'Weatherproof Envelope',
    phase: 3,
    cost: 920,
    refund: 760,
    hotkey: '1',
    weight: 'medium',
    accentColor: '#b95944',
  },
  window_unit: {
    type: 'window_unit',
    name: 'Glazed Window',
    shortRole: 'Double-Pane & Shutters',
    phase: 3,
    cost: 680,
    refund: 560,
    hotkey: '2',
    weight: 'light',
    accentColor: '#78b3ce',
  },
  door_unit: {
    type: 'door_unit',
    name: 'Oak Entry Door',
    shortRole: 'Solid Panel & Brass Lock',
    phase: 3,
    cost: 1150,
    refund: 950,
    hotkey: '3',
    weight: 'medium',
    accentColor: '#8d5330',
  },
  roof_shingles: {
    type: 'roof_shingles',
    name: 'Slate Shingles',
    shortRole: 'Decking & Gutter Slope',
    phase: 3,
    cost: 1250,
    refund: 1050,
    hotkey: '4',
    weight: 'heavy',
    accentColor: '#4b5563',
  },
  porch_roof: {
    type: 'porch_roof',
    name: 'Porch Canopy',
    shortRole: 'Standing-Seam Shed Roof',
    phase: 3,
    cost: 950,
    refund: 800,
    hotkey: '5',
    weight: 'medium',
    accentColor: '#3f4b56',
  },
  garage_door: {
    type: 'garage_door',
    name: 'Garage Door',
    shortRole: 'Roll-Up Panels & Transom',
    phase: 3,
    cost: 1650,
    refund: 1360,
    hotkey: '6',
    weight: 'heavy',
    accentColor: '#9ca3af',
  },
  skylight_roof: {
    type: 'skylight_roof',
    name: 'Skylight Roof',
    shortRole: 'Pitched Shingles & Glass Lite',
    phase: 3,
    cost: 1550,
    refund: 1280,
    hotkey: '7',
    weight: 'heavy',
    accentColor: '#60a5fa',
  },
  hardwood_floor: {
    type: 'hardwood_floor',
    name: 'Oak Flooring',
    shortRole: 'Tongue-and-Groove Planks',
    phase: 4,
    cost: 540,
    refund: 440,
    hotkey: '1',
    weight: 'light',
    accentColor: '#c2884f',
  },
  porch_deck: {
    type: 'porch_deck',
    name: 'Porch & Steps',
    shortRole: 'Cedar Deck & Lanterns',
    phase: 4,
    cost: 960,
    refund: 800,
    hotkey: '2',
    weight: 'medium',
    accentColor: '#a96b38',
  },
  stone_chimney: {
    type: 'stone_chimney',
    name: 'Stone Chimney',
    shortRole: 'Fieldstone Flue & Cap',
    phase: 4,
    cost: 2400,
    refund: 2000,
    hotkey: '3',
    weight: 'heavy',
    accentColor: '#7a756f',
  },
  hvac_utility: {
    type: 'hvac_utility',
    name: 'HVAC & Meter',
    shortRole: 'Heat Pump & Service Panel',
    phase: 4,
    cost: 1650,
    refund: 1350,
    hotkey: '4',
    weight: 'heavy',
    accentColor: '#6f7b85',
  },
  front_walkway: {
    type: 'front_walkway',
    name: 'Stone Walkway',
    shortRole: 'Flagstone Path & Shrubs',
    phase: 4,
    cost: 1300,
    refund: 1050,
    hotkey: '5',
    weight: 'medium',
    accentColor: '#8d8476',
  },
  pergola_patio: {
    type: 'pergola_patio',
    name: 'Cedar Pergola',
    shortRole: 'Timber Posts & Shade Slats',
    phase: 4,
    cost: 1450,
    refund: 1180,
    hotkey: '6',
    weight: 'heavy',
    accentColor: '#b57b45',
  },
  garden_fence: {
    type: 'garden_fence',
    name: 'Cedar Fence',
    shortRole: 'Horizontal Slats & Steel Posts',
    phase: 4,
    cost: 620,
    refund: 500,
    hotkey: '7',
    weight: 'medium',
    accentColor: '#a8703f',
  },
  sofa_set: {
    type: 'sofa_set',
    name: 'Sofa & Table',
    shortRole: 'Lounge Sofa, Rug & Coffee Table',
    phase: 5,
    cost: 780,
    refund: 640,
    hotkey: '1',
    weight: 'light',
    accentColor: '#6b8ea6',
  },
  dining_set: {
    type: 'dining_set',
    name: 'Dining Table',
    shortRole: 'Oak Table & 4 Chairs',
    phase: 5,
    cost: 690,
    refund: 560,
    hotkey: '2',
    weight: 'light',
    accentColor: '#c48d56',
  },
  bed_set: {
    type: 'bed_set',
    name: 'Queen Bed',
    shortRole: 'Bedframe, Bedding & Nightstand',
    phase: 5,
    cost: 920,
    refund: 750,
    hotkey: '3',
    weight: 'medium',
    accentColor: '#e2cba8',
  },
  kitchen_counter: {
    type: 'kitchen_counter',
    name: 'Kitchen Island',
    shortRole: 'Cabinets, Sink, Stove & Stools',
    phase: 5,
    cost: 1250,
    refund: 1020,
    hotkey: '4',
    weight: 'medium',
    accentColor: '#94a3b8',
  },
  desk_set: {
    type: 'desk_set',
    name: 'Study Desk',
    shortRole: 'Walnut Desk, Chair & Bookcase',
    phase: 5,
    cost: 640,
    refund: 520,
    hotkey: '5',
    weight: 'light',
    accentColor: '#9c6e44',
  },
  staircase_unit: {
    type: 'staircase_unit',
    name: 'Oak Stairs',
    shortRole: 'Interior Flight & Handrail',
    phase: 5,
    cost: 1100,
    refund: 900,
    hotkey: '6',
    weight: 'medium',
    accentColor: '#b97e48',
  },
  fireplace_hearth: {
    type: 'fireplace_hearth',
    name: 'Modern Fireplace',
    shortRole: 'Stone Mantle & Ember Hearth',
    phase: 5,
    cost: 1480,
    refund: 1200,
    hotkey: '7',
    weight: 'heavy',
    accentColor: '#fb923c',
  },
  bathroom_vanity: {
    type: 'bathroom_vanity',
    name: 'Bath Vanity & Tub',
    shortRole: 'Soaking Tub, Sink & Mirror',
    phase: 5,
    cost: 1550,
    refund: 1260,
    hotkey: '8',
    weight: 'medium',
    accentColor: '#e2e8f0',
  },
  tv_entertainment: {
    type: 'tv_entertainment',
    name: 'Smart TV & Console',
    shortRole: '65" OLED TV & Soundbar',
    phase: 6,
    cost: 950,
    refund: 780,
    hotkey: '1',
    weight: 'light',
    accentColor: '#38bdf8',
  },
  refrigerator_unit: {
    type: 'refrigerator_unit',
    name: 'Smart Fridge',
    shortRole: 'Stainless Double-Door Fridge',
    phase: 6,
    cost: 1400,
    refund: 1150,
    hotkey: '2',
    weight: 'medium',
    accentColor: '#cbd5e1',
  },
  washer_dryer: {
    type: 'washer_dryer',
    name: 'Washer & Dryer',
    shortRole: 'Front-Load Laundry Pair',
    phase: 6,
    cost: 1150,
    refund: 940,
    hotkey: '3',
    weight: 'medium',
    accentColor: '#94a3b8',
  },
  gaming_pc_setup: {
    type: 'gaming_pc_setup',
    name: 'Workstation PC',
    shortRole: 'Dual Monitors & Tower Rig',
    phase: 6,
    cost: 1350,
    refund: 1100,
    hotkey: '4',
    weight: 'light',
    accentColor: '#818cf8',
  },
  espresso_microwave: {
    type: 'espresso_microwave',
    name: 'Kitchen Tech',
    shortRole: 'Microwave & Espresso Bar',
    phase: 6,
    cost: 680,
    refund: 550,
    hotkey: '5',
    weight: 'light',
    accentColor: '#f59e0b',
  },
  home_server_solar: {
    type: 'home_server_solar',
    name: 'Smart Energy Hub',
    shortRole: 'Home Battery & Wi-Fi Rack',
    phase: 6,
    cost: 1600,
    refund: 1300,
    hotkey: '6',
    weight: 'medium',
    accentColor: '#34d399',
  },
  home_theater_projector: {
    type: 'home_theater_projector',
    name: 'Ceiling Cinema',
    shortRole: '100" Projection Screen & AVR',
    phase: 6,
    cost: 1750,
    refund: 1420,
    hotkey: '7',
    weight: 'medium',
    accentColor: '#a78bfa',
  },
  ev_wall_charger: {
    type: 'ev_wall_charger',
    name: 'EV Wall Charger',
    shortRole: '240V Pedestal & Coiled Cable',
    phase: 6,
    cost: 1200,
    refund: 980,
    hotkey: '8',
    weight: 'medium',
    accentColor: '#2dd4bf',
  },
  potted_fiddle_fig: {
    type: 'potted_fiddle_fig',
    name: 'Fiddle Leaf Fig',
    shortRole: 'Indoor Ceramic Tree Pot',
    phase: 7,
    cost: 280,
    refund: 230,
    hotkey: '1',
    weight: 'light',
    accentColor: '#4ade80',
  },
  monstera_planter: {
    type: 'monstera_planter',
    name: 'Monstera & Stand',
    shortRole: 'Walnut Stand & Fern Pair',
    phase: 7,
    cost: 240,
    refund: 195,
    hotkey: '2',
    weight: 'light',
    accentColor: '#34d399',
  },
  olive_tree_pot: {
    type: 'olive_tree_pot',
    name: 'Patio Olive Tree',
    shortRole: 'Terracotta Urn & Sage Canopy',
    phase: 7,
    cost: 360,
    refund: 295,
    hotkey: '3',
    weight: 'medium',
    accentColor: '#84cc16',
  },
  flower_garden_bed: {
    type: 'flower_garden_bed',
    name: 'Flower Garden Bed',
    shortRole: 'Cedar Box & Mixed Blooms',
    phase: 7,
    cost: 420,
    refund: 340,
    hotkey: '4',
    weight: 'medium',
    accentColor: '#f472b6',
  },
  japanese_maple: {
    type: 'japanese_maple',
    name: 'Japanese Maple',
    shortRole: 'Crimson Ornamental Tree',
    phase: 7,
    cost: 680,
    refund: 560,
    hotkey: '5',
    weight: 'heavy',
    accentColor: '#ef4444',
  },
  cypress_hedge: {
    type: 'cypress_hedge',
    name: 'Privacy Hedge',
    shortRole: 'Boxwood Row & Path Lights',
    phase: 7,
    cost: 380,
    refund: 310,
    hotkey: '6',
    weight: 'medium',
    accentColor: '#22c55e',
  },
  bamboo_planter: {
    type: 'bamboo_planter',
    name: 'Bamboo Planter',
    shortRole: 'Slate Trough & Bamboo Canes',
    phase: 7,
    cost: 340,
    refund: 275,
    hotkey: '7',
    weight: 'light',
    accentColor: '#84cc16',
  },
  koi_water_garden: {
    type: 'koi_water_garden',
    name: 'Koi Pond',
    shortRole: 'Stone Basin, Lilies & Lantern',
    phase: 7,
    cost: 890,
    refund: 720,
    hotkey: '8',
    weight: 'heavy',
    accentColor: '#38bdf8',
  },
  golden_retriever: {
    type: 'golden_retriever',
    name: 'Golden Retriever',
    shortRole: 'Doghouse, Bowl & Pup',
    phase: 8,
    cost: 450,
    refund: 360,
    hotkey: '1',
    weight: 'light',
    accentColor: '#f59e0b',
  },
  tabby_cat_tree: {
    type: 'tabby_cat_tree',
    name: 'Cat Tree & Tabby',
    shortRole: 'Plush Tower & Cat',
    phase: 8,
    cost: 380,
    refund: 310,
    hotkey: '2',
    weight: 'light',
    accentColor: '#fb923c',
  },
  aquarium_fish_tank: {
    type: 'aquarium_fish_tank',
    name: 'Reef Aquarium',
    shortRole: 'Lit Tank & Tropical Fish',
    phase: 8,
    cost: 720,
    refund: 580,
    hotkey: '3',
    weight: 'medium',
    accentColor: '#38bdf8',
  },
  backyard_chicken_coop: {
    type: 'backyard_chicken_coop',
    name: 'Chicken Coop & Hens',
    shortRole: 'Cedar Coop & 3 Hens',
    phase: 8,
    cost: 680,
    refund: 550,
    hotkey: '4',
    weight: 'medium',
    accentColor: '#ef4444',
  },
  songbird_bath_feeder: {
    type: 'songbird_bath_feeder',
    name: 'Songbird Sanctuary',
    shortRole: 'Birdbath & Finches',
    phase: 8,
    cost: 320,
    refund: 260,
    hotkey: '5',
    weight: 'light',
    accentColor: '#60a5fa',
  },
  cottontail_bunny_hutch: {
    type: 'cottontail_bunny_hutch',
    name: 'Bunny Hutch & Rabbits',
    shortRole: 'Timber Hutch & Bunnies',
    phase: 8,
    cost: 420,
    refund: 340,
    hotkey: '6',
    weight: 'light',
    accentColor: '#e2e8f0',
  },
  cobble_street: {
    type: 'cobble_street',
    name: 'Cobble Plaza Tile',
    shortRole: 'Stone Street & Square Paver',
    phase: 9,
    cost: 320,
    refund: 260,
    hotkey: '1',
    weight: 'heavy',
    accentColor: '#9ca3af',
  },
  village_lamp_bench: {
    type: 'village_lamp_bench',
    name: 'Lamp & Park Bench',
    shortRole: 'Cast-Iron Lantern & Seat',
    phase: 9,
    cost: 580,
    refund: 470,
    hotkey: '2',
    weight: 'medium',
    accentColor: '#fbbf24',
  },
  plaza_fountain: {
    type: 'plaza_fountain',
    name: 'Town Fountain',
    shortRole: 'Tiered Stone Basin & Water',
    phase: 9,
    cost: 2200,
    refund: 1800,
    hotkey: '3',
    weight: 'heavy',
    accentColor: '#38bdf8',
  },
  market_stall: {
    type: 'market_stall',
    name: 'Market Stall',
    shortRole: 'Striped Awning & Produce',
    phase: 9,
    cost: 1150,
    refund: 950,
    hotkey: '4',
    weight: 'medium',
    accentColor: '#f97316',
  },
  bakery_cafe: {
    type: 'bakery_cafe',
    name: 'Bakery & Café',
    shortRole: 'Brick Shopfront & Bistro',
    phase: 9,
    cost: 3400,
    refund: 2800,
    hotkey: '5',
    weight: 'heavy',
    accentColor: '#e11d48',
  },
  clock_tower: {
    type: 'clock_tower',
    name: 'Town Clocktower',
    shortRole: 'Brick Belfry & Spire Landmark',
    phase: 9,
    cost: 5800,
    refund: 4800,
    hotkey: '6',
    weight: 'heavy',
    accentColor: '#d4a36a',
  },
  village_gazebo: {
    type: 'village_gazebo',
    name: 'Village Gazebo',
    shortRole: 'Octagonal Bandstand Pavilion',
    phase: 9,
    cost: 2600,
    refund: 2150,
    hotkey: '7',
    weight: 'heavy',
    accentColor: '#a78bfa',
  },
  craft_barn: {
    type: 'craft_barn',
    name: 'Timber Craft Barn',
    shortRole: 'Gable Workshop & Loft',
    phase: 9,
    cost: 2900,
    refund: 2400,
    hotkey: '8',
    weight: 'heavy',
    accentColor: '#dc2626',
  },
  timber_bridge: {
    type: 'timber_bridge',
    name: 'Timber Footbridge',
    shortRole: 'Arched Brook Span & Rails',
    phase: 9,
    cost: 1450,
    refund: 1200,
    hotkey: '9',
    weight: 'heavy',
    accentColor: '#b45309',
  },
  village_folk: {
    type: 'village_folk',
    name: 'Villagers & Cart',
    shortRole: 'Strolling Locals & Market Cart',
    phase: 9,
    cost: 480,
    refund: 390,
    hotkey: '0',
    weight: 'light',
    accentColor: '#4ade80',
  },
};

export function getPhaseParts(phase: PhaseId): PartDefinition[] {
  return Object.values(PART_DEFINITIONS).filter((p) => p.phase === phase);
}

export function createInitialGameState(): ConstructionGameState {
  return {
    currentPhase: 1,
    budget: SANDBOX_BUDGET,
    startingBudget: SANDBOX_BUDGET,
    sandboxPlacements: [],
    selectedTool: 'foundation_slab',
    selectedStyle: 'linen',
    rotationSteps: 0,
    activeStory: 1,
    elapsedSeconds: 0,
    mistakesPrevented: 0,
  };
}

export function serializeSavedNeighborhood(state: ConstructionGameState): string {
  return JSON.stringify({
    version: 1,
    budget: state.budget,
    sandboxPlacements: state.sandboxPlacements,
    selectedStyle: state.selectedStyle,
    activeStory: state.activeStory,
    elapsedSeconds: Math.round(state.elapsedSeconds),
  });
}

export function parseSavedNeighborhood(raw: string | null): ConstructionGameState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as {
      version?: number;
      budget?: unknown;
      sandboxPlacements?: unknown;
      selectedStyle?: unknown;
      activeStory?: unknown;
      elapsedSeconds?: unknown;
    };
    if (!parsed || !Array.isArray(parsed.sandboxPlacements) || parsed.sandboxPlacements.length === 0) {
      return null;
    }
    const validPlacements = parsed.sandboxPlacements.filter(
      (p): p is SandboxPlacement =>
        Boolean(p) &&
        typeof p === 'object' &&
        typeof (p as SandboxPlacement).id === 'string' &&
        typeof (p as SandboxPlacement).partType === 'string' &&
        (p as SandboxPlacement).partType in PART_DEFINITIONS &&
        typeof (p as SandboxPlacement).gx === 'number' &&
        typeof (p as SandboxPlacement).gz === 'number' &&
        typeof (p as SandboxPlacement).story === 'number',
    );
    if (validPlacements.length === 0) return null;

    const validStyles = new Set<ExteriorStyleId>(['linen', 'sage', 'slate', 'terracotta']);
    const selectedStyle: ExteriorStyleId =
      typeof parsed.selectedStyle === 'string' && validStyles.has(parsed.selectedStyle as ExteriorStyleId)
        ? (parsed.selectedStyle as ExteriorStyleId)
        : 'linen';
    const activeStory =
      typeof parsed.activeStory === 'number'
        ? Math.max(MIN_STORY, Math.min(MAX_STORY, Math.round(parsed.activeStory)))
        : 1;
    const budget =
      typeof parsed.budget === 'number' && Number.isFinite(parsed.budget)
        ? Math.max(0, parsed.budget)
        : SANDBOX_BUDGET;
    const elapsedSeconds =
      typeof parsed.elapsedSeconds === 'number' && Number.isFinite(parsed.elapsedSeconds)
        ? Math.max(0, parsed.elapsedSeconds)
        : 0;

    return {
      ...createInitialGameState(),
      budget,
      sandboxPlacements: validPlacements,
      selectedStyle,
      activeStory,
      elapsedSeconds,
    };
  } catch {
    return null;
  }
}

export interface PlacementValidationResult {
  ok: boolean;
  reason?: string;
}

const BASE_SLAB_PARTS = new Set<PartType>([
  'foundation_slab',
  'porch_footing',
  'garage_slab',
  'balcony_deck',
]);

const EDGE_PARTS = new Set<PartType>([
  'stud_wall',
  'window_frame',
  'door_frame',
  'interior_wall',
  'arch_opening',
  'wall_cladding',
  'window_unit',
  'door_unit',
  'garage_door',
  'garden_fence',
]);

const FRAME_EDGE_PARTS = new Set<PartType>([
  'stud_wall',
  'window_frame',
  'door_frame',
  'interior_wall',
  'arch_opening',
]);

const FINISH_EDGE_PARTS = new Set<PartType>([
  'wall_cladding',
  'window_unit',
  'door_unit',
  'garage_door',
]);

const FURNITURE_PARTS = new Set<PartType>([
  'sofa_set',
  'dining_set',
  'bed_set',
  'kitchen_counter',
  'desk_set',
  'staircase_unit',
  'fireplace_hearth',
  'bathroom_vanity',
]);

const ELECTRONIC_PARTS = new Set<PartType>([
  'tv_entertainment',
  'refrigerator_unit',
  'washer_dryer',
  'gaming_pc_setup',
  'espresso_microwave',
  'home_server_solar',
  'home_theater_projector',
  'ev_wall_charger',
]);

const INDOOR_PLANT_PARTS = new Set<PartType>([
  'potted_fiddle_fig',
  'monstera_planter',
  'olive_tree_pot',
  'bamboo_planter',
]);

const OUTDOOR_PLANT_PARTS = new Set<PartType>([
  'flower_garden_bed',
  'japanese_maple',
  'cypress_hedge',
  'koi_water_garden',
]);

const INDOOR_ANIMAL_PARTS = new Set<PartType>([
  'golden_retriever',
  'tabby_cat_tree',
  'aquarium_fish_tank',
]);

const OUTDOOR_ANIMAL_PARTS = new Set<PartType>([
  'backyard_chicken_coop',
  'songbird_bath_feeder',
  'cottontail_bunny_hutch',
]);

const VILLAGE_PARTS = new Set<PartType>([
  'cobble_street',
  'village_lamp_bench',
  'plaza_fountain',
  'market_stall',
  'bakery_cafe',
  'clock_tower',
  'village_gazebo',
  'craft_barn',
  'timber_bridge',
  'village_folk',
]);

const VILLAGE_CIVIC_BUILDING_PARTS = new Set<PartType>([
  'bakery_cafe',
  'clock_tower',
  'village_gazebo',
  'craft_barn',
  'market_stall',
  'plaza_fountain',
]);

export function isBaseSlabPart(partType: PartType): boolean {
  return BASE_SLAB_PARTS.has(partType);
}

export function isEdgePart(partType: PartType): boolean {
  return EDGE_PARTS.has(partType);
}

export function isFurniturePart(partType: PartType): boolean {
  return FURNITURE_PARTS.has(partType);
}

export function isElectronicPart(partType: PartType): boolean {
  return ELECTRONIC_PARTS.has(partType);
}

export function isIndoorPlantPart(partType: PartType): boolean {
  return INDOOR_PLANT_PARTS.has(partType);
}

export function isOutdoorPlantPart(partType: PartType): boolean {
  return OUTDOOR_PLANT_PARTS.has(partType);
}

export function isPlantPart(partType: PartType): boolean {
  return INDOOR_PLANT_PARTS.has(partType) || OUTDOOR_PLANT_PARTS.has(partType);
}

export function isIndoorAnimalPart(partType: PartType): boolean {
  return INDOOR_ANIMAL_PARTS.has(partType);
}

export function isOutdoorAnimalPart(partType: PartType): boolean {
  return OUTDOOR_ANIMAL_PARTS.has(partType);
}

export function isAnimalPart(partType: PartType): boolean {
  return INDOOR_ANIMAL_PARTS.has(partType) || OUTDOOR_ANIMAL_PARTS.has(partType);
}

export function isVillagePart(partType: PartType): boolean {
  return VILLAGE_PARTS.has(partType);
}

export function isVillageCivicBuildingPart(partType: PartType): boolean {
  return VILLAGE_CIVIC_BUILDING_PARTS.has(partType);
}

export function isInteriorPart(partType: PartType): boolean {
  return FURNITURE_PARTS.has(partType) || ELECTRONIC_PARTS.has(partType);
}

export function getStoryBaseY(story: StoryLevel): number {
  return (story - 1) * 2.6;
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
  } else if (partType === 'roof_shingles' || partType === 'skylight_roof') {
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

export function canPlaceSandboxPart(
  state: ConstructionGameState,
  partType: PartType,
  gx: number,
  gz: number,
  options?: { story?: StoryLevel; edgeKey?: string; ignorePlacementId?: string },
): PlacementValidationResult {
  const story = options?.story ?? state.activeStory ?? 1;
  const edgeKey = options?.edgeKey;
  const ignorePlacementId = options?.ignorePlacementId;
  const activePlacements = ignorePlacementId
    ? state.sandboxPlacements.filter((p) => p.id !== ignorePlacementId)
    : state.sandboxPlacements;
  const stateView =
    activePlacements === state.sandboxPlacements
      ? state
      : { ...state, sandboxPlacements: activePlacements };

  if (story < MIN_STORY || story > MAX_STORY) {
    return { ok: false, reason: `Height limit is ${MAX_STORY}F.` };
  }

  if (edgeKey) {
    const isH = edgeKey.startsWith('H:');
    if (isH && (gx < GRID_MIN_GX || gx > GRID_MAX_GX || gz < GRID_MIN_GZ || gz > GRID_MAX_GZ + 1)) {
      return { ok: false, reason: 'Stay within the village boundary.' };
    }
    if (!isH && (gx < GRID_MIN_GX || gx > GRID_MAX_GX + 1 || gz < GRID_MIN_GZ || gz > GRID_MAX_GZ)) {
      return { ok: false, reason: 'Stay within the village boundary.' };
    }
  } else if (gx < GRID_MIN_GX || gx > GRID_MAX_GX || gz < GRID_MIN_GZ || gz > GRID_MAX_GZ) {
    return { ok: false, reason: 'Stay within the village boundary.' };
  }

  const def = PART_DEFINITIONS[partType];
  if (!ignorePlacementId && state.budget < def.cost) {
    return { ok: false, reason: 'Insufficient funds for this material.' };
  }

  if (
    story > 1 &&
    (partType === 'porch_footing' ||
      partType === 'garage_slab' ||
      partType === 'porch_deck' ||
      partType === 'stone_chimney' ||
      partType === 'hvac_utility' ||
      partType === 'front_walkway' ||
      partType === 'pergola_patio' ||
      partType === 'garage_door' ||
      partType === 'garden_fence' ||
      isOutdoorPlantPart(partType) ||
      isOutdoorAnimalPart(partType) ||
      isVillagePart(partType))
  ) {
    return {
      ok: false,
      reason: 'Switch to 1F for ground-level footings, village streets, civic landmarks, yards, and animals.',
    };
  }

  if (edgeKey) {
    const sameEdge = stateView.sandboxPlacements.filter(
      (p) => p.edgeKey === edgeKey && p.story === story,
    );
    if (partType === 'garden_fence') {
      if (sameEdge.length > 0) {
        return { ok: false, reason: 'A fence or wall already occupies this edge.' };
      }
      return { ok: true };
    }
    if (sameEdge.some((p) => p.partType === 'garden_fence')) {
      return { ok: false, reason: 'Remove the cedar fence on this edge before building a wall.' };
    }
    if (FRAME_EDGE_PARTS.has(partType) && sameEdge.some((p) => FRAME_EDGE_PARTS.has(p.partType))) {
      return { ok: false, reason: 'A timber frame already occupies this wall edge.' };
    }
    if (partType === 'wall_cladding' && sameEdge.some((p) => p.partType === 'wall_cladding')) {
      return { ok: false, reason: 'Exterior cladding is already installed on this edge.' };
    }
    if (
      (partType === 'window_unit' || partType === 'door_unit' || partType === 'garage_door') &&
      sameEdge.some(
        (p) =>
          p.partType === 'window_unit' ||
          p.partType === 'door_unit' ||
          p.partType === 'garage_door',
      )
    ) {
      return { ok: false, reason: 'A window, door, or garage door is already mounted on this edge.' };
    }
    if (FINISH_EDGE_PARTS.has(partType)) {
      return { ok: true };
    }
  }

  if (isBaseSlabPart(partType)) {
    const exists = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (exists) {
      return {
        ok: false,
        reason:
          story > 1
            ? `Level ${story}F deck slab or balcony already placed in this bay.`
            : 'Foundation or driveway pad already poured in this bay.',
      };
    }
    if (story > 1) {
      const belowStory = (story - 1) as StoryLevel;
      const hasSupportBelow = stateView.sandboxPlacements.some(
        (p) => p.story === belowStory && Math.abs(p.gx - gx) <= 1 && Math.abs(p.gz - gz) <= 1,
      );
      const hasSameStoryTie =
        partType === 'balcony_deck' &&
        stateView.sandboxPlacements.some(
          (p) => p.story === story && Math.abs(p.gx - gx) <= 1 && Math.abs(p.gz - gz) <= 1,
        );
      if (!hasSupportBelow && !hasSameStoryTie) {
        return {
          ok: false,
          reason: `Build ${belowStory}F structure underneath before framing a ${story}F deck.`,
        };
      }
    }
    return { ok: true };
  }

  if (partType === 'hardwood_floor' || partType === 'porch_deck') {
    const hasBase = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (!hasBase) {
      return {
        ok: false,
        reason:
          story > 1
            ? `Place a ${story}F slab deck beneath flooring first.`
            : 'Pour a concrete foundation beneath flooring first.',
      };
    }
    const alreadyFloored = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (p.partType === 'hardwood_floor' || p.partType === 'porch_deck'),
    );
    if (alreadyFloored) {
      return { ok: false, reason: 'Flooring is already installed in this bay.' };
    }
  }

  if (isInteriorPart(partType)) {
    const hasFloorSlab = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (!hasFloorSlab) {
      return {
        ok: false,
        reason:
          story > 1
            ? `Place a ${story}F floor slab in this bay before adding interior items.`
            : 'Pour a floor slab in this bay before adding interior items.',
      };
    }
    const occupied = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (isInteriorPart(p.partType) || isPlantPart(p.partType) || isAnimalPart(p.partType)),
    );
    if (occupied) {
      return { ok: false, reason: 'A furniture, electronic, plant, or animal item is already placed in this bay.' };
    }
    return { ok: true };
  }

  if (isIndoorPlantPart(partType)) {
    const hasFloorSlab = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (story > 1 && !hasFloorSlab) {
      return {
        ok: false,
        reason: `Place a ${story}F floor slab or balcony deck before adding potted plants.`,
      };
    }
    const occupied = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (isInteriorPart(p.partType) ||
          isPlantPart(p.partType) ||
          isAnimalPart(p.partType) ||
          (isVillagePart(p.partType) && p.partType !== 'cobble_street') ||
          p.partType === 'pergola_patio'),
    );
    if (occupied) {
      return { ok: false, reason: 'A furniture, electronic, plant, or animal item is already placed in this bay.' };
    }
    return { ok: true };
  }

  if (isIndoorAnimalPart(partType)) {
    const hasFloorSlab = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (story > 1 && !hasFloorSlab) {
      return {
        ok: false,
        reason: `Place a ${story}F floor slab or balcony deck before adding indoor pets.`,
      };
    }
    const occupied = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (isInteriorPart(p.partType) ||
          isPlantPart(p.partType) ||
          isAnimalPart(p.partType) ||
          (isVillagePart(p.partType) && p.partType !== 'cobble_street') ||
          p.partType === 'pergola_patio'),
    );
    if (occupied) {
      return { ok: false, reason: 'Another item or pet already occupies this bay.' };
    }
    return { ok: true };
  }

  if (isVillagePart(partType)) {
    const hasFloorSlab = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === 1 && isBaseSlabPart(p.partType),
    );
    if (hasFloorSlab) {
      return {
        ok: false,
        reason: 'Place village streets, shops, landmarks, and plazas outside house foundation slabs.',
      };
    }

    if (partType === 'cobble_street') {
      const blockedForCobble = stateView.sandboxPlacements.some(
        (p) =>
          p.gx === gx &&
          p.gz === gz &&
          p.story === 1 &&
          (p.partType === 'cobble_street' ||
            p.partType === 'timber_bridge' ||
            p.partType === 'front_walkway' ||
            p.partType === 'koi_water_garden'),
      );
      if (blockedForCobble) {
        return { ok: false, reason: 'This bay already has street paving, a bridge, or a water feature.' };
      }
      return { ok: true };
    }

    if (partType === 'timber_bridge') {
      const occupied = stateView.sandboxPlacements.some(
        (p) => p.gx === gx && p.gz === gz && p.story === 1,
      );
      if (occupied) {
        return { ok: false, reason: 'Clear this bay before spanning a timber footbridge.' };
      }
      return { ok: true };
    }

    const occupied = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === 1 &&
        p.partType !== 'cobble_street',
    );
    if (occupied) {
      return { ok: false, reason: 'Another village landmark, fixture, or plant occupies this bay.' };
    }
    return { ok: true };
  }

  if (isOutdoorPlantPart(partType) || isOutdoorAnimalPart(partType) || partType === 'pergola_patio') {
    const hasFloorSlab = stateView.sandboxPlacements.some(
      (p) => p.gx === gx && p.gz === gz && p.story === story && isBaseSlabPart(p.partType),
    );
    if (hasFloorSlab) {
      return {
        ok: false,
        reason: isOutdoorAnimalPart(partType)
          ? 'Place chicken coops, birdbaths, and bunny hutches outside house slabs.'
          : 'Place yard trees, ponds, pergolas, and flower beds outside house slabs.',
      };
    }
    const occupied = stateView.sandboxPlacements.some(
      (p) =>
        p.gx === gx &&
        p.gz === gz &&
        p.story === story &&
        (isPlantPart(p.partType) ||
          isAnimalPart(p.partType) ||
          (isVillagePart(p.partType) && p.partType !== 'cobble_street') ||
          p.partType === 'pergola_patio' ||
          p.partType === 'front_walkway' ||
          p.partType === 'stone_chimney' ||
          p.partType === 'hvac_utility'),
    );
    if (occupied) {
      return { ok: false, reason: 'A plant, animal habitat, or village fixture is already placed in this bay.' };
    }
    return { ok: true };
  }

  if (
    partType === 'roof_shingles' ||
    partType === 'skylight_roof' ||
    partType === 'roof_truss' ||
    partType === 'porch_roof'
  ) {
    const hasWallNearby = stateView.sandboxPlacements.some(
      (p) =>
        p.story === story &&
        Math.abs(p.gx - gx) <= 1 &&
        Math.abs(p.gz - gz) <= 1 &&
        (p.partType === 'stud_wall' ||
          p.partType === 'window_frame' ||
          p.partType === 'door_frame' ||
          p.partType === 'arch_opening' ||
          p.partType === 'wall_cladding' ||
          p.partType === 'porch_frame'),
    );
    if (!hasWallNearby) {
      return {
        ok: false,
        reason: `Build supporting walls on ${story}F before placing trusses or roofing.`,
      };
    }
  }

  return { ok: true };
}

export function moveSandboxPlacement(
  state: ConstructionGameState,
  placementId: string,
  target: SandboxTarget,
): {
  ok: boolean;
  nextState: ConstructionGameState;
  previous?: SandboxPlacement;
  moved?: SandboxPlacement;
  reason?: string;
} {
  const existing = state.sandboxPlacements.find((p) => p.id === placementId);
  if (!existing) {
    return { ok: false, nextState: state, reason: 'Selected object is no longer on the lot.' };
  }
  const check = canPlaceSandboxPart(state, existing.partType, target.gx, target.gz, {
    story: target.story,
    edgeKey: target.edgeKey,
    ignorePlacementId: placementId,
  });
  if (!check.ok) {
    return {
      ok: false,
      nextState: { ...state, mistakesPrevented: state.mistakesPrevented + 1 },
      reason: check.reason,
    };
  }
  const moved: SandboxPlacement = {
    ...existing,
    gx: target.gx,
    gz: target.gz,
    edgeKey: target.edgeKey,
    rotY: target.rotY,
    worldX: target.worldX,
    worldY: target.worldY,
    worldZ: target.worldZ,
    story: target.story,
    variant: target.variant ?? existing.variant,
  };
  return {
    ok: true,
    nextState: {
      ...state,
      sandboxPlacements: state.sandboxPlacements.map((p) => (p.id === placementId ? moved : p)),
    },
    previous: existing,
    moved,
  };
}

export function undoLastSandboxPlacement(state: ConstructionGameState): {
  nextState: ConstructionGameState;
  removed?: SandboxPlacement;
} {
  if (state.sandboxPlacements.length === 0) {
    return { nextState: state };
  }
  const removed = state.sandboxPlacements[state.sandboxPlacements.length - 1];
  const refund = PART_DEFINITIONS[removed.partType].cost;
  return {
    nextState: {
      ...state,
      budget: state.budget + refund,
      sandboxPlacements: state.sandboxPlacements.slice(0, -1),
    },
    removed,
  };
}

export function redoSandboxPlacement(
  state: ConstructionGameState,
  placement: SandboxPlacement,
): {
  nextState: ConstructionGameState;
  restored: boolean;
} {
  const cost = PART_DEFINITIONS[placement.partType].cost;
  if (state.budget < cost) {
    return { nextState: state, restored: false };
  }
  return {
    nextState: {
      ...state,
      budget: state.budget - cost,
      sandboxPlacements: [...state.sandboxPlacements, placement],
    },
    restored: true,
  };
}

const STYLEABLE_EXTERIOR_PARTS = new Set<PartType>([
  'wall_cladding',
  'roof_shingles',
  'skylight_roof',
  'porch_roof',
]);

export function applyExteriorStyleToPlot(
  placements: SandboxPlacement[],
  style: ExteriorStyleId,
  plotFocus: PlotFocusId,
): {
  placements: SandboxPlacement[];
  updatedCount: number;
} {
  let updatedCount = 0;
  const cfg = plotFocus === 'all' ? null : PLOT_CONFIGS[plotFocus];
  const next = placements.map((p) => {
    if (!STYLEABLE_EXTERIOR_PARTS.has(p.partType)) return p;
    if (cfg && (p.gx < cfg.minGx || p.gx > cfg.maxGx || p.gz < cfg.minGz || p.gz > cfg.maxGz)) {
      return p;
    }
    if (p.style === style) return p;
    updatedCount++;
    return { ...p, style };
  });
  return { placements: updatedCount > 0 ? next : placements, updatedCount };
}

export function createTitleShowcasePlacements(): SandboxPlacement[] {
  const west = applyPresetToPlot([], 'cottage', 'west', 'sage').placements;
  const westAndCenter = applyPresetToPlot(west, 'l_villa', 'center', 'terracotta').placements;
  const southRow = applyPresetToPlot(westAndCenter, 'townhouse', 'east', 'slate').placements;
  const withTownSq = applyPresetToPlot(southRow, 'market_plaza', 'town_square', 'linen').placements;
  const all = withTownSq;

  // Finish the West cottage with cladding, windows, door, and roofs + add lively village square, market & riverside props
  const offsetWest = PLOT_CONFIGS.west.offsetGx;
  const extra: SandboxPlacement[] = [];
  let eIdx = 0;
  const addEdge = (
    partType: PartType,
    dir: 'H' | 'V',
    gx: number,
    gz: number,
    flip = false,
    variant?: 'solid' | 'window' | 'door',
  ) => {
    const absGx = gx + offsetWest;
    const edgeKey = `${dir}:${absGx}:${gz}`;
    extra.push({
      id: `showcase_west_${eIdx++}`,
      partType,
      gx: absGx,
      gz,
      edgeKey,
      rotY: dir === 'H' ? (flip ? Math.PI : 0) : flip ? -Math.PI / 2 : Math.PI / 2,
      worldX: dir === 'H' ? (absGx - 1.5) * 2 : (absGx - 2) * 2,
      worldY: 0.25,
      worldZ: dir === 'H' ? (gz - 1.5) * 2 : (gz - 1) * 2,
      story: 1,
      variant,
      style: 'sage',
    });
  };
  addEdge('wall_cladding', 'H', 0, 0, false, 'solid');
  addEdge('wall_cladding', 'H', 1, 0, false, 'window');
  addEdge('window_unit', 'H', 1, 0, false);
  addEdge('wall_cladding', 'H', 2, 0, false, 'solid');
  addEdge('wall_cladding', 'H', 0, 2, true, 'window');
  addEdge('window_unit', 'H', 0, 2, true);
  addEdge('wall_cladding', 'H', 1, 2, true, 'door');
  addEdge('door_unit', 'H', 1, 2, true);
  addEdge('wall_cladding', 'H', 2, 2, true, 'window');
  addEdge('window_unit', 'H', 2, 2, true);
  addEdge('wall_cladding', 'V', 0, 0, false, 'solid');
  addEdge('wall_cladding', 'V', 0, 1, false, 'window');
  addEdge('window_unit', 'V', 0, 1, false);
  addEdge('wall_cladding', 'V', 3, 0, true, 'solid');
  addEdge('wall_cladding', 'V', 3, 1, true, 'window');
  addEdge('window_unit', 'V', 3, 1, true);

  const combinedSoFar = [...all, ...extra];
  const addProp = (partType: PartType, gx: number, gz: number, rotSteps = 0) => {
    const target = resolveSandboxPlacementTarget(
      (gx - 1.5) * 2,
      (gz - 1) * 2,
      partType,
      rotSteps,
      1,
      combinedSoFar,
    );
    const placed: SandboxPlacement = {
      id: `showcase_prop_${eIdx++}`,
      partType,
      gx,
      gz,
      rotY: target.rotY,
      worldX: target.worldX,
      worldY: target.worldY,
      worldZ: target.worldZ,
      story: 1,
    };
    combinedSoFar.push(placed);
    extra.push(placed);
  };
  addProp('japanese_maple', -9, 2);
  addProp('flower_garden_bed', 3, 2);
  addProp('olive_tree_pot', -1, 2);
  addProp('cypress_hedge', 11, 3);
  addProp('pergola_patio', -7, 2);
  addProp('koi_water_garden', 4, 2);
  addProp('golden_retriever', 2, 2);
  addProp('backyard_chicken_coop', 5, 2);
  addProp('songbird_bath_feeder', -5, 2);

  // Market Row & Manor NW village highlights
  addProp('craft_barn', -8, -8, 0);
  addProp('timber_bridge', -5, -7, 1);
  addProp('cottontail_bunny_hutch', -7, -6, 0);
  addProp('bakery_cafe', 8, -8, 0);
  addProp('market_stall', 10, -8, 0);
  addProp('market_stall', 11, -7, 1);
  addProp('village_gazebo', 9, -6, 0);
  addProp('village_folk', 7, -6, 0);
  addProp('village_lamp_bench', 3, 4, 2);

  return [...all, ...extra];
}

export function createSandboxPreset(
  preset: SandboxPresetId,
  plot: PlotId = 'center',
  style: ExteriorStyleId = 'linen',
): {
  placements: SandboxPlacement[];
  spentBudget: number;
  recommendedStory: StoryLevel;
} {
  if (preset === 'empty') {
    return { placements: [], spentBudget: 0, recommendedStory: 1 };
  }

  if (preset === 'hamlet') {
    let acc: SandboxPlacement[] = [];
    acc = applyPresetToPlot(acc, 'cottage', 'west', 'sage').placements;
    acc = applyPresetToPlot(acc, 'l_villa', 'center', 'terracotta').placements;
    acc = applyPresetToPlot(acc, 'townhouse', 'east', 'slate').placements;
    acc = applyPresetToPlot(acc, 'market_plaza', 'town_square', 'linen').placements;

    let hIdx = 0;
    const pushWorld = (partType: PartType, gx: number, gz: number, rotSteps = 0) => {
      const t = resolveSandboxPlacementTarget((gx - 1.5) * 2, (gz - 1) * 2, partType, rotSteps, 1, acc);
      acc.push({
        id: `hamlet_prop_${hIdx++}`,
        partType,
        gx,
        gz,
        rotY: t.rotY,
        worldX: t.worldX,
        worldY: t.worldY,
        worldZ: t.worldZ,
        story: 1,
        style,
      });
    };

    // Manor NW Barn, bridge, orchard & bunnies
    pushWorld('craft_barn', -8, -9, 0);
    pushWorld('timber_bridge', -5, -8, 1);
    pushWorld('japanese_maple', -9, -7, 0);
    pushWorld('flower_garden_bed', -7, -7, 0);
    pushWorld('cottontail_bunny_hutch', -6, -6, 0);
    pushWorld('songbird_bath_feeder', -9, -6, 0);

    // Market Row cobblestone lane, bakery, stalls, gazebo & strolling villagers
    for (let gx = 7; gx <= 12; gx++) {
      for (let gz = -9; gz <= -6; gz++) {
        pushWorld('cobble_street', gx, gz, 0);
      }
    }
    pushWorld('bakery_cafe', 8, -9, 0);
    pushWorld('market_stall', 10, -9, 0);
    pushWorld('market_stall', 11, -9, 0);
    pushWorld('village_gazebo', 9, -7, 0);
    pushWorld('village_lamp_bench', 7, -7, 1);
    pushWorld('village_folk', 11, -7, 2);

    // South boulevard life
    pushWorld('golden_retriever', 2, 2, 0);
    pushWorld('koi_water_garden', 4, 2, 0);
    pushWorld('backyard_chicken_coop', 5, 2, 0);
    pushWorld('pergola_patio', -7, 2, 0);
    pushWorld('village_lamp_bench', -3, 4, 0);
    pushWorld('village_folk', 3, 4, 1);

    const spentBudget = acc.reduce((sum, p) => sum + PART_DEFINITIONS[p.partType].cost, 0);
    return { placements: acc, spentBudget, recommendedStory: 1 };
  }

  const offsetGx = PLOT_CONFIGS[plot].offsetGx;
  const offsetGz = PLOT_CONFIGS[plot].offsetGz;
  const list: SandboxPlacement[] = [];
  let idx = 0;

  const pushBay = (
    partType: PartType,
    gx: number,
    gz: number,
    story: StoryLevel = 1,
    rotSteps = 0,
  ) => {
    const absGx = gx + offsetGx;
    const absGz = gz + offsetGz;
    const t = resolveSandboxPlacementTarget(
      (absGx - 1.5) * 2,
      (absGz - 1) * 2,
      partType,
      rotSteps,
      story,
      list,
    );
    list.push({
      id: `preset_${plot}_${preset}_${idx++}`,
      partType,
      gx: absGx,
      gz: absGz,
      rotY: t.rotY,
      worldX: t.worldX,
      worldY: t.worldY,
      worldZ: t.worldZ,
      story,
      style,
    });
  };

  const pushEdge = (
    partType: PartType,
    dir: 'H' | 'V',
    gx: number,
    gz: number,
    flip = false,
    story: StoryLevel = 1,
  ) => {
    const absGx = gx + offsetGx;
    const absGz = gz + offsetGz;
    const edgeKey = `${dir}:${absGx}:${absGz}`;
    const storyBaseY = getStoryBaseY(story);
    const worldX = dir === 'H' ? (absGx - 1.5) * 2 : (absGx - 2) * 2;
    const worldZ = dir === 'H' ? (absGz - 1.5) * 2 : (absGz - 1) * 2;
    const rotY = dir === 'H' ? (flip ? Math.PI : 0) : flip ? -Math.PI / 2 : Math.PI / 2;
    let variant: 'solid' | 'window' | 'door' | undefined;
    if (partType === 'wall_cladding') {
      const sameEdge = list.filter((p) => p.edgeKey === edgeKey && p.story === story);
      if (sameEdge.some((p) => p.partType === 'window_frame' || p.partType === 'window_unit')) {
        variant = 'window';
      } else if (sameEdge.some((p) => p.partType === 'door_frame' || p.partType === 'door_unit')) {
        variant = 'door';
      } else {
        variant = 'solid';
      }
    }
    list.push({
      id: `preset_${plot}_${preset}_${idx++}`,
      partType,
      gx: absGx,
      gz: absGz,
      edgeKey,
      rotY,
      worldX,
      worldY: storyBaseY + 0.25,
      worldZ,
      story,
      variant,
      style,
    });
  };

  let recommendedStory: StoryLevel = 1;

  if (preset === 'market_plaza') {
    for (let gz = 0; gz <= 3; gz++) {
      for (let gx = 0; gx <= 3; gx++) {
        pushBay('cobble_street', gx, gz, 1, 0);
      }
    }
    pushBay('clock_tower', 1, 0, 1, 0);
    pushBay('bakery_cafe', 0, 0, 1, 0);
    pushBay('market_stall', 3, 0, 1, 0);
    pushBay('plaza_fountain', 1, 2, 1, 0);
    pushBay('village_lamp_bench', 0, 2, 1, 1);
    pushBay('village_lamp_bench', 3, 2, 1, 3);
    pushBay('village_folk', 2, 2, 1, 0);
    pushBay('olive_tree_pot', 0, 3, 1, 0);
    pushBay('olive_tree_pot', 3, 3, 1, 0);
    recommendedStory = 1;
  } else if (preset === 'cottage') {
    for (let gz = 0; gz <= 1; gz++) {
      for (let gx = 0; gx <= 2; gx++) {
        pushBay('foundation_slab', gx, gz, 1);
        pushBay('hardwood_floor', gx, gz, 1);
      }
    }
    pushBay('porch_footing', 1, 2, 1);
    pushBay('porch_deck', 1, 2, 1);

    pushEdge('stud_wall', 'H', 0, 0, false, 1);
    pushEdge('window_frame', 'H', 1, 0, false, 1);
    pushEdge('stud_wall', 'H', 2, 0, false, 1);
    pushEdge('window_frame', 'H', 0, 2, true, 1);
    pushEdge('door_frame', 'H', 1, 2, true, 1);
    pushEdge('window_frame', 'H', 2, 2, true, 1);
    pushEdge('stud_wall', 'V', 0, 0, false, 1);
    pushEdge('window_frame', 'V', 0, 1, false, 1);
    pushEdge('stud_wall', 'V', 3, 0, true, 1);
    pushEdge('window_frame', 'V', 3, 1, true, 1);
    recommendedStory = 1;
  } else if (preset === 'l_villa') {
    const lBays: Array<[number, number]> = [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [0, 1],
      [1, 1],
      [0, 2],
      [1, 2],
    ];
    for (const [gx, gz] of lBays) {
      pushBay('foundation_slab', gx, gz, 1);
      pushBay('hardwood_floor', gx, gz, 1);
    }
    pushBay('porch_footing', 2, 1, 1);

    for (let gx = 0; gx <= 3; gx++) {
      const ft = gx === 1 || gx === 2 ? 'window_frame' : 'stud_wall';
      pushEdge(ft, 'H', gx, 0, false, 1);
      pushEdge('wall_cladding', 'H', gx, 0, false, 1);
      if (ft === 'window_frame') pushEdge('window_unit', 'H', gx, 0, false, 1);
    }
    for (let gz = 0; gz <= 2; gz++) {
      const ft = gz === 1 ? 'window_frame' : 'stud_wall';
      pushEdge(ft, 'V', 0, gz, false, 1);
      pushEdge('wall_cladding', 'V', 0, gz, false, 1);
      if (ft === 'window_frame') pushEdge('window_unit', 'V', 0, gz, false, 1);
    }
    pushEdge('window_frame', 'H', 0, 3, true, 1);
    pushEdge('wall_cladding', 'H', 0, 3, true, 1);
    pushEdge('window_unit', 'H', 0, 3, true, 1);
    pushEdge('stud_wall', 'H', 1, 3, true, 1);
    pushEdge('wall_cladding', 'H', 1, 3, true, 1);
    pushEdge('stud_wall', 'V', 2, 2, true, 1);
    pushEdge('wall_cladding', 'V', 2, 2, true, 1);

    pushEdge('door_frame', 'H', 2, 1, true, 1);
    pushEdge('wall_cladding', 'H', 2, 1, true, 1);
    pushEdge('door_unit', 'H', 2, 1, true, 1);
    pushEdge('window_frame', 'H', 3, 1, true, 1);
    pushEdge('wall_cladding', 'H', 3, 1, true, 1);
    pushEdge('window_unit', 'H', 3, 1, true, 1);
    pushEdge('stud_wall', 'V', 4, 0, true, 1);
    pushEdge('wall_cladding', 'V', 4, 0, true, 1);

    for (let gz = 0; gz <= 1; gz++) {
      for (let gx = 0; gx <= 1; gx++) {
        pushBay('foundation_slab', gx, gz, 2);
      }
    }
    pushEdge('window_frame', 'H', 0, 0, false, 2);
    pushEdge('stud_wall', 'H', 1, 0, false, 2);
    pushEdge('stud_wall', 'V', 0, 0, false, 2);
    recommendedStory = 2;
  } else if (preset === 'townhouse') {
    // Tall 3-story urban townhouse ready to expand to 4F+ (gx 1..2, gz 0..2)
    for (const story of [1, 2, 3]) {
      for (let gz = 0; gz <= 2; gz++) {
        for (let gx = 1; gx <= 2; gx++) {
          pushBay('foundation_slab', gx, gz, story);
          pushBay('hardwood_floor', gx, gz, story);
        }
      }

      if (story === 1) {
        pushEdge('door_frame', 'H', 1, 3, true, story);
        pushEdge('wall_cladding', 'H', 1, 3, true, story);
        pushEdge('door_unit', 'H', 1, 3, true, story);
      } else {
        pushEdge('window_frame', 'H', 1, 3, true, story);
        pushEdge('wall_cladding', 'H', 1, 3, true, story);
        pushEdge('window_unit', 'H', 1, 3, true, story);
      }
      pushEdge('window_frame', 'H', 2, 3, true, story);
      pushEdge('wall_cladding', 'H', 2, 3, true, story);
      pushEdge('window_unit', 'H', 2, 3, true, story);

      pushEdge('window_frame', 'H', 1, 0, false, story);
      pushEdge('wall_cladding', 'H', 1, 0, false, story);
      pushEdge('window_unit', 'H', 1, 0, false, story);
      pushEdge('stud_wall', 'H', 2, 0, false, story);
      pushEdge('wall_cladding', 'H', 2, 0, false, story);
      for (let gz = 0; gz <= 2; gz++) {
        pushEdge('stud_wall', 'V', 1, gz, false, story);
        pushEdge('wall_cladding', 'V', 1, gz, false, story);
        pushEdge('stud_wall', 'V', 3, gz, true, story);
        pushEdge('wall_cladding', 'V', 3, gz, true, story);
      }
    }
    // 4F roof deck slab ready for capping or stacking 4F-8F floors
    for (let gz = 0; gz <= 2; gz++) {
      for (let gx = 1; gx <= 2; gx++) {
        pushBay('foundation_slab', gx, gz, 4);
      }
    }
    pushBay('porch_footing', 1, 3, 1);
    pushBay('porch_deck', 1, 3, 1);
    pushBay('front_walkway', 1, 4, 1);
    recommendedStory = 4;
  }

  const spentBudget = list.reduce((sum, p) => sum + PART_DEFINITIONS[p.partType].cost, 0);
  return { placements: list, spentBudget, recommendedStory };
}

export function applyPresetToPlot(
  existingPlacements: SandboxPlacement[],
  preset: SandboxPresetId,
  plot: PlotId,
  style: ExteriorStyleId = 'linen',
): {
  placements: SandboxPlacement[];
  spentBudget: number;
  recommendedStory: StoryLevel;
} {
  if (preset === 'empty') {
    return { placements: [], spentBudget: 0, recommendedStory: 1 };
  }
  if (preset === 'hamlet') {
    return createSandboxPreset('hamlet', 'center', style);
  }
  const cfg = PLOT_CONFIGS[plot];
  const kept = existingPlacements.filter(
    (p) => p.gx < cfg.minGx || p.gx > cfg.maxGx || p.gz < cfg.minGz || p.gz > cfg.maxGz,
  );
  const generated = createSandboxPreset(preset, plot, style);
  const placements = [...kept, ...generated.placements];
  const spentBudget = placements.reduce((sum, p) => sum + PART_DEFINITIONS[p.partType].cost, 0);
  return {
    placements,
    spentBudget,
    recommendedStory: generated.recommendedStory,
  };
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

function countConnectedHouses(placements: SandboxPlacement[]): number {
  const groundCells = new Map<string, [number, number]>();
  for (const p of placements) {
    if (
      p.story === 1 &&
      (p.partType === 'foundation_slab' ||
        p.partType === 'porch_footing' ||
        p.partType === 'stud_wall' ||
        p.partType === 'window_frame' ||
        p.partType === 'door_frame')
    ) {
      groundCells.set(`${p.gx},${p.gz}`, [p.gx, p.gz]);
    }
  }
  if (groundCells.size === 0) return placements.some((p) => isBaseSlabPart(p.partType)) ? 1 : 0;

  const visited = new Set<string>();
  let houses = 0;
  for (const [key, start] of groundCells.entries()) {
    if (visited.has(key)) continue;
    houses++;
    const queue: Array<[number, number]> = [start];
    visited.add(key);
    while (queue.length > 0) {
      const [cx, cz] = queue.shift()!;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx === 0 && dz === 0) continue;
          const nKey = `${cx + dx},${cz + dz}`;
          if (groundCells.has(nKey) && !visited.has(nKey)) {
            visited.add(nKey);
            queue.push([cx + dx, cz + dz]);
          }
        }
      }
    }
  }
  return houses;
}

export function computeSandboxMetrics(placements: SandboxPlacement[]): SandboxMetrics {
  const floorKeys = new Set<string>();
  let maxStory: StoryLevel = 1;
  let wallCount = 0;
  let roofCount = 0;
  let civicCount = 0;
  let villagerCount = 0;
  let roadCount = 0;

  for (const p of placements) {
    if (p.story > maxStory) maxStory = p.story;
    if (isBaseSlabPart(p.partType) || isVillageCivicBuildingPart(p.partType)) {
      floorKeys.add(`${p.gx}_${p.gz}_${p.story}`);
    }
    if (isEdgePart(p.partType) && p.partType !== 'garden_fence') wallCount++;
    if (
      p.partType === 'roof_shingles' ||
      p.partType === 'skylight_roof' ||
      p.partType === 'porch_roof'
    ) {
      roofCount++;
    }
    if (isVillageCivicBuildingPart(p.partType)) civicCount++;
    if (p.partType === 'village_folk') villagerCount += 2;
    if (p.partType === 'cobble_street' || p.partType === 'timber_bridge') roadCount++;
  }

  return {
    totalParts: placements.length,
    houseCount: countConnectedHouses(placements),
    civicCount,
    villagerCount,
    roadCount,
    footprintSqFt: floorKeys.size * 43,
    stories: maxStory,
    wallCount,
    roofCount,
  };
}

export function computeInspectionReport(state: ConstructionGameState): InspectionReport {
  const metrics = computeSandboxMetrics(state.sandboxPlacements);
  let decorCount = 0;
  for (const p of state.sandboxPlacements) {
    if (
      isInteriorPart(p.partType) ||
      isPlantPart(p.partType) ||
      isAnimalPart(p.partType) ||
      isVillagePart(p.partType)
    ) {
      decorCount++;
    }
  }

  const structuralScore = Math.min(
    100,
    58 +
      Math.min(
        42,
        metrics.wallCount * 2 +
          metrics.civicCount * 4 +
          Math.floor(metrics.footprintSqFt / 43) * 3,
      ),
  );
  const weatherproofScore = Math.min(
    100,
    50 +
      Math.min(26, Math.round(metrics.wallCount * 1.5)) +
      Math.min(24, (metrics.roofCount + metrics.civicCount) * 5),
  );
  const livabilityScore = Math.min(
    100,
    55 + Math.min(45, decorCount * 8 + (metrics.stories > 1 ? 8 : 0)),
  );
  const efficiencyPenalty = Math.min(10, Math.floor(state.mistakesPrevented / 4));
  const craftsmanshipScore = Math.max(88, 100 - efficiencyPenalty);
  const overallPercent = Math.round(
    (structuralScore + weatherproofScore + livabilityScore + craftsmanshipScore) / 4,
  );
  const grade: InspectionReport['grade'] =
    overallPercent >= 96
      ? 'A+'
      : overallPercent >= 90
        ? 'A'
        : overallPercent >= 82
          ? 'B+'
          : overallPercent >= 72
            ? 'B'
            : 'C';

  return {
    structuralScore,
    weatherproofScore,
    livabilityScore,
    craftsmanshipScore,
    overallPercent,
    grade,
    partsBuilt: metrics.totalParts,
    houseCount: metrics.houseCount,
    civicCount: metrics.civicCount,
    villagerCount: metrics.villagerCount,
    footprintSqFt: metrics.footprintSqFt,
    decorCount,
    stories: metrics.stories,
    budgetRemaining: state.budget,
    elapsedSeconds: Math.round(state.elapsedSeconds),
  };
}
