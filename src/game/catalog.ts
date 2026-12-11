import {
  SANDBOX_BUDGET,
  type ConstructionGameState,
  type PartDefinition,
  type PartType,
  type PhaseId,
} from './catalogTypes';
import { DEFAULT_SIM_SEED } from './rng';

type PartTuple = [
  PartType,
  string,
  string,
  PhaseId,
  number,
  number,
  string,
  PartDefinition['weight'],
  string,
];

const PART_ENTRIES: PartTuple[] = [
  ['foundation_slab', 'Concrete / Deck Slab', '2x2m Footing or Floor Deck', 1, 1100, 900, '1', 'heavy', '#9aa3ad'],
  ['porch_footing', 'Porch Footing', 'Entry Pier Pad', 1, 850, 700, '2', 'heavy', '#8d96a0'],
  ['garage_slab', 'Driveway Apron', 'Brushed Pad & Curb Lip', 1, 1350, 1100, '3', 'heavy', '#7d8792'],
  ['balcony_deck', 'Balcony Cantilever', 'Upper Deck & Glass Rail', 1, 1200, 980, '4', 'heavy', '#a6b1bc'],
  ['stud_wall', 'Stud Wall', '2x4 Timber Frame Bay', 2, 650, 550, '1', 'medium', '#d4a36a'],
  ['window_frame', 'Window Frame', 'Header & Sill Opening', 2, 720, 600, '2', 'medium', '#cfa063'],
  ['door_frame', 'Door Frame', 'King Stud Entryway', 2, 750, 620, '3', 'medium', '#c79557'],
  ['interior_wall', 'Partition Wall', 'Interior Room Divider', 2, 580, 480, '4', 'medium', '#ddb37a'],
  ['roof_truss', 'Roof Truss', 'King-Post Timber Span', 2, 980, 820, '5', 'heavy', '#b98349'],
  ['porch_frame', 'Porch Beam', 'Timber Posts & Header', 2, 880, 740, '6', 'medium', '#b87d43'],
  ['arch_opening', 'Archway Frame', 'Cased Interior/Patio Arch', 2, 820, 680, '7', 'medium', '#d49d62'],
  ['wall_cladding', 'Brick & Siding', 'Weatherproof Envelope', 3, 920, 760, '1', 'medium', '#b95944'],
  ['window_unit', 'Glazed Window', 'Double-Pane & Shutters', 3, 680, 560, '2', 'light', '#78b3ce'],
  ['door_unit', 'Oak Entry Door', 'Solid Panel & Brass Lock', 3, 1150, 950, '3', 'medium', '#8d5330'],
  ['roof_shingles', 'Slate Shingles', 'Decking & Gutter Slope', 3, 1250, 1050, '4', 'heavy', '#4b5563'],
  ['metal_roof', 'Metal Seam Roof', 'Standing-Seam Steel Slope', 3, 1450, 1180, '8', 'heavy', '#64748b'],
  ['porch_roof', 'Porch Canopy', 'Standing-Seam Shed Roof', 3, 950, 800, '5', 'medium', '#3f4b56'],
  ['garage_door', 'Garage Door', 'Roll-Up Panels & Transom', 3, 1650, 1360, '6', 'heavy', '#9ca3af'],
  ['skylight_roof', 'Skylight Roof', 'Pitched Shingles & Glass Lite', 3, 1550, 1280, '7', 'heavy', '#60a5fa'],
  ['hardwood_floor', 'Oak Flooring', 'Tongue-and-Groove Planks', 4, 540, 440, '1', 'light', '#c2884f'],
  ['porch_deck', 'Porch & Steps', 'Cedar Deck & Lanterns', 4, 960, 800, '2', 'medium', '#a96b38'],
  ['stone_chimney', 'Stone Chimney', 'Fieldstone Flue & Cap', 4, 2400, 2000, '3', 'heavy', '#7a756f'],
  ['hvac_utility', 'HVAC & Meter', 'Heat Pump & Service Panel', 4, 1650, 1350, '4', 'heavy', '#6f7b85'],
  ['front_walkway', 'Stone Walkway', 'Flagstone Path & Shrubs', 4, 1300, 1050, '5', 'medium', '#8d8476'],
  ['pergola_patio', 'Cedar Pergola', 'Timber Posts & Shade Slats', 4, 1450, 1180, '6', 'heavy', '#b57b45'],
  ['garden_fence', 'Cedar Fence', 'Horizontal Slats & Steel Posts', 4, 620, 500, '7', 'medium', '#a8703f'],
  ['outdoor_bbq_grill', 'Patio BBQ & Grill', 'Brick Grill Island & Picnic Bench', 4, 1180, 960, '8', 'heavy', '#f97316'],
  ['sofa_set', 'Sofa & Table', 'Lounge Sofa, Rug & Coffee Table', 5, 780, 640, '1', 'light', '#6b8ea6'],
  ['dining_set', 'Dining Table', 'Oak Table & 4 Chairs', 5, 690, 560, '2', 'light', '#c48d56'],
  ['bed_set', 'Queen Bed', 'Bedframe, Bedding & Nightstand', 5, 920, 750, '3', 'medium', '#e2cba8'],
  ['kitchen_counter', 'Kitchen Island', 'Cabinets, Sink, Stove & Stools', 5, 1250, 1020, '4', 'medium', '#94a3b8'],
  ['desk_set', 'Study Desk', 'Walnut Desk, Chair & Bookcase', 5, 640, 520, '5', 'light', '#9c6e44'],
  ['staircase_unit', 'Oak Stairs', 'Interior Flight & Handrail', 5, 1100, 900, '6', 'medium', '#b97e48'],
  ['fireplace_hearth', 'Modern Fireplace', 'Stone Mantle & Ember Hearth', 5, 1480, 1200, '7', 'heavy', '#fb923c'],
  ['bathroom_vanity', 'Bath Vanity & Tub', 'Soaking Tub, Sink & Mirror', 5, 1550, 1260, '8', 'medium', '#e2e8f0'],
  ['grand_piano', 'Grand Piano', 'Ebony Case, Brass Lyre & Bench', 5, 2650, 2150, '9', 'heavy', '#eab308'],
  ['library_reading_nook', 'Library & Lounge', 'Tall Bookcase, Lamp & Armchair', 5, 1320, 1080, '0', 'medium', '#b45309'],
  ['tv_entertainment', 'Smart TV & Console', '65" OLED TV & Soundbar', 6, 950, 780, '1', 'light', '#38bdf8'],
  ['refrigerator_unit', 'Smart Fridge', 'Stainless Double-Door Fridge', 6, 1400, 1150, '2', 'medium', '#cbd5e1'],
  ['washer_dryer', 'Washer & Dryer', 'Front-Load Laundry Pair', 6, 1150, 940, '3', 'medium', '#94a3b8'],
  ['gaming_pc_setup', 'Workstation PC', 'Dual Monitors & Tower Rig', 6, 1350, 1100, '4', 'light', '#818cf8'],
  ['espresso_microwave', 'Kitchen Tech', 'Microwave & Espresso Bar', 6, 680, 550, '5', 'light', '#f59e0b'],
  ['home_server_solar', 'Smart Energy Hub', 'Home Battery & Wi-Fi Rack', 6, 1600, 1300, '6', 'medium', '#34d399'],
  ['home_theater_projector', 'Ceiling Cinema', '100" Projection Screen & AVR', 6, 1750, 1420, '7', 'medium', '#a78bfa'],
  ['ev_wall_charger', 'EV Wall Charger', '240V Pedestal & Coiled Cable', 6, 1200, 980, '8', 'medium', '#2dd4bf'],
  ['vinyl_hifi_console', 'Vinyl Hi-Fi System', 'Turntable, Tube Amp & Towers', 6, 1420, 1160, '9', 'medium', '#f59e0b'],
  ['home_gym_rack', 'Home Gym Studio', 'Smart Treadmill & Dumbbell Rack', 6, 1580, 1280, '0', 'heavy', '#38bdf8'],
  ['potted_fiddle_fig', 'Fiddle Leaf Fig', 'Indoor Ceramic Tree Pot', 7, 280, 230, '1', 'light', '#4ade80'],
  ['monstera_planter', 'Monstera & Stand', 'Walnut Stand & Fern Pair', 7, 240, 195, '2', 'light', '#34d399'],
  ['olive_tree_pot', 'Patio Olive Tree', 'Terracotta Urn & Sage Canopy', 7, 360, 295, '3', 'medium', '#84cc16'],
  ['flower_garden_bed', 'Flower Garden Bed', 'Cedar Box & Mixed Blooms', 7, 420, 340, '4', 'medium', '#f472b6'],
  ['japanese_maple', 'Japanese Maple', 'Crimson Ornamental Tree', 7, 680, 560, '5', 'heavy', '#ef4444'],
  ['cypress_hedge', 'Privacy Hedge', 'Boxwood Row & Path Lights', 7, 380, 310, '6', 'medium', '#22c55e'],
  ['bamboo_planter', 'Bamboo Planter', 'Slate Trough & Bamboo Canes', 7, 340, 275, '7', 'light', '#84cc16'],
  ['koi_water_garden', 'Koi Pond', 'Stone Basin, Lilies & Lantern', 7, 890, 720, '8', 'heavy', '#38bdf8'],
  ['glass_greenhouse', 'Glass Greenhouse', 'Cedar Conservatory & Seedlings', 7, 1850, 1500, '9', 'heavy', '#6ee7b7'],
  ['heritage_oak_swing', 'Oak & Tire Swing', 'Heritage Oak Tree & Rope Swing', 7, 840, 680, '0', 'heavy', '#4ade80'],
  ['golden_retriever', 'Golden Retriever', 'Doghouse, Bowl & Pup', 8, 450, 360, '1', 'light', '#f59e0b'],
  ['tabby_cat_tree', 'Cat Tree & Tabby', 'Plush Tower & Cat', 8, 380, 310, '2', 'light', '#fb923c'],
  ['aquarium_fish_tank', 'Reef Aquarium', 'Lit Tank & Tropical Fish', 8, 720, 580, '3', 'medium', '#38bdf8'],
  ['backyard_chicken_coop', 'Chicken Coop & Hens', 'Cedar Coop & 3 Hens', 8, 680, 550, '4', 'medium', '#ef4444'],
  ['songbird_bath_feeder', 'Songbird Sanctuary', 'Birdbath & Finches', 8, 320, 260, '5', 'light', '#60a5fa'],
  ['cottontail_bunny_hutch', 'Bunny Hutch & Rabbits', 'Timber Hutch & Bunnies', 8, 420, 340, '6', 'light', '#e2e8f0'],
  ['beehive_apiary', 'Apiary & Honeybees', 'Stacked Cedar Hives & Wildflowers', 8, 560, 450, '7', 'medium', '#facc15'],
  ['cobble_street', 'Cobble Plaza Tile', 'Stone Street & Square Paver', 9, 320, 260, '1', 'heavy', '#9ca3af'],
  ['village_lamp_bench', 'Lamp & Park Bench', 'Cast-Iron Lantern & Seat', 9, 580, 470, '2', 'medium', '#fbbf24'],
  ['plaza_fountain', 'Town Fountain', 'Tiered Stone Basin & Water', 9, 2200, 1800, '3', 'heavy', '#38bdf8'],
  ['market_stall', 'Market Stall', 'Striped Awning & Produce', 9, 1150, 950, '4', 'medium', '#f97316'],
  ['bakery_cafe', 'Bakery & Café', 'Brick Shopfront & Bistro', 9, 3400, 2800, '5', 'heavy', '#e11d48'],
  ['clock_tower', 'Town Clocktower', 'Brick Belfry & Spire Landmark', 9, 5800, 4800, '6', 'heavy', '#d4a36a'],
  ['village_gazebo', 'Village Gazebo', 'Octagonal Bandstand Pavilion', 9, 2600, 2150, '7', 'heavy', '#a78bfa'],
  ['craft_barn', 'Timber Craft Barn', 'Gable Workshop & Loft', 9, 2900, 2400, '8', 'heavy', '#dc2626'],
  ['timber_bridge', 'Timber Footbridge', 'Arched Brook Span & Rails', 9, 1450, 1200, '9', 'heavy', '#b45309'],
  ['village_folk', 'Villagers & Cart', 'Strolling Locals & Market Cart', 9, 480, 390, '0', 'light', '#4ade80'],
  ['corner_general_store', 'General Store', 'Brick Merchant, Awning & Crates', 9, 3200, 2600, '', 'heavy', '#34d399'],
  ['village_windmill', 'Timber Windmill', 'Stone Mill Tower & Spinning Sails', 9, 4200, 3450, '', 'heavy', '#fbbf24'],
  ['village_playground', 'Park Playground', 'Timber Fort, Slide & Swing Set', 9, 1950, 1600, '', 'heavy', '#fb7185'],
  ['transit_bike_shelter', 'Transit & Bike Stop', 'Glass Shelter, Map & Bicycles', 9, 1380, 1120, '', 'medium', '#38bdf8'],
];

export const PART_DEFINITIONS: Record<PartType, PartDefinition> = PART_ENTRIES.reduce(
  (acc, [type, name, shortRole, phase, cost, refund, hotkey, weight, accentColor]) => {
    acc[type] = { type, name, shortRole, phase, cost, refund, hotkey, weight, accentColor };
    return acc;
  },
  {} as Record<PartType, PartDefinition>,
);

export function getPhaseParts(phase: PhaseId): PartDefinition[] {
  return Object.values(PART_DEFINITIONS).filter((p) => p.phase === phase);
}

export function createInitialGameState(): ConstructionGameState {
  return {
    currentPhase: 1,
    budget: SANDBOX_BUDGET,
    startingBudget: SANDBOX_BUDGET,
    simSeed: DEFAULT_SIM_SEED,
    sandboxPlacements: [],
    selectedTool: 'foundation_slab',
    selectedStyle: 'linen',
    rotationSteps: 0,
    activeStory: 1,
    elapsedSeconds: 0,
    mistakesPrevented: 0,
  };
}

export const BASE_SLAB_PARTS = new Set<PartType>([
  'foundation_slab',
  'porch_footing',
  'garage_slab',
  'balcony_deck',
]);

export const EDGE_PARTS = new Set<PartType>([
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

export const FRAME_EDGE_PARTS = new Set<PartType>([
  'stud_wall',
  'window_frame',
  'door_frame',
  'interior_wall',
  'arch_opening',
]);

export const FINISH_EDGE_PARTS = new Set<PartType>([
  'wall_cladding',
  'window_unit',
  'door_unit',
  'garage_door',
]);

export const FURNITURE_PARTS = new Set<PartType>([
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
]);

export const ELECTRONIC_PARTS = new Set<PartType>([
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

export const INDOOR_PLANT_PARTS = new Set<PartType>([
  'potted_fiddle_fig',
  'monstera_planter',
  'olive_tree_pot',
  'bamboo_planter',
]);

export const OUTDOOR_PLANT_PARTS = new Set<PartType>([
  'flower_garden_bed',
  'japanese_maple',
  'cypress_hedge',
  'koi_water_garden',
  'glass_greenhouse',
  'heritage_oak_swing',
]);

export const INDOOR_ANIMAL_PARTS = new Set<PartType>([
  'golden_retriever',
  'tabby_cat_tree',
  'aquarium_fish_tank',
]);

export const OUTDOOR_ANIMAL_PARTS = new Set<PartType>([
  'backyard_chicken_coop',
  'songbird_bath_feeder',
  'cottontail_bunny_hutch',
  'beehive_apiary',
]);

export const VILLAGE_PARTS = new Set<PartType>([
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
  'corner_general_store',
  'village_windmill',
  'village_playground',
  'transit_bike_shelter',
]);

export const VILLAGE_CIVIC_BUILDING_PARTS = new Set<PartType>([
  'bakery_cafe',
  'clock_tower',
  'village_gazebo',
  'craft_barn',
  'market_stall',
  'plaza_fountain',
  'corner_general_store',
  'village_windmill',
  'village_playground',
  'transit_bike_shelter',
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
