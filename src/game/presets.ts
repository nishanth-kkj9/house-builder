import { PART_DEFINITIONS } from './catalog';
import {
  PLOT_CONFIGS,
  type ExteriorStyleId,
  type PartType,
  type PlotId,
  type SandboxPlacement,
  type SandboxPresetId,
  type StoryLevel,
} from './catalogTypes';
import { getStoryBaseY, resolveSandboxPlacementTarget } from './grid';

export function createTitleShowcasePlacements(): SandboxPlacement[] {
  const west = applyPresetToPlot([], 'cottage', 'west', 'sage').placements;
  const westAndCenter = applyPresetToPlot(west, 'l_villa', 'center', 'terracotta').placements;
  const southRow = applyPresetToPlot(westAndCenter, 'townhouse', 'east', 'slate').placements;
  const all = applyPresetToPlot(southRow, 'market_plaza', 'town_square', 'linen').placements;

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

  addProp('craft_barn', -8, -8, 0);
  addProp('village_windmill', -9, -9, 0);
  addProp('timber_bridge', -5, -7, 1);
  addProp('cottontail_bunny_hutch', -7, -6, 0);
  addProp('beehive_apiary', -6, -9, 0);
  addProp('bakery_cafe', 8, -8, 0);
  addProp('corner_general_store', 11, -8, 0);
  addProp('market_stall', 10, -8, 0);
  addProp('village_gazebo', 9, -6, 0);
  addProp('village_playground', 12, -6, 0);
  addProp('transit_bike_shelter', 7, -7, 0);
  addProp('heritage_oak_swing', 12, 2, 0);
  addProp('outdoor_bbq_grill', -6, 2, 0);
  addProp('glass_greenhouse', 10, 2, 0);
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

    pushWorld('village_windmill', -10, -9, 0);
    pushWorld('craft_barn', -8, -9, 0);
    pushWorld('timber_bridge', -5, -8, 1);
    pushWorld('japanese_maple', -9, -7, 0);
    pushWorld('flower_garden_bed', -7, -7, 0);
    pushWorld('cottontail_bunny_hutch', -6, -6, 0);
    pushWorld('beehive_apiary', -6, -9, 0);
    pushWorld('songbird_bath_feeder', -9, -6, 0);

    for (let gx = 7; gx <= 12; gx++) {
      for (let gz = -9; gz <= -6; gz++) {
        pushWorld('cobble_street', gx, gz, 0);
      }
    }
    pushWorld('bakery_cafe', 8, -9, 0);
    pushWorld('corner_general_store', 12, -9, 0);
    pushWorld('market_stall', 10, -9, 0);
    pushWorld('village_gazebo', 9, -7, 0);
    pushWorld('village_playground', 12, -6, 0);
    pushWorld('transit_bike_shelter', 7, -7, 1);
    pushWorld('village_folk', 11, -7, 2);

    pushWorld('golden_retriever', 2, 2, 0);
    pushWorld('koi_water_garden', 4, 2, 0);
    pushWorld('backyard_chicken_coop', 5, 2, 0);
    pushWorld('pergola_patio', -7, 2, 0);
    pushWorld('outdoor_bbq_grill', -6, 2, 0);
    pushWorld('glass_greenhouse', 11, 2, 0);
    pushWorld('heritage_oak_swing', 12, 3, 0);
    pushWorld('village_lamp_bench', -3, 4, 0);
    pushWorld('village_folk', 3, 4, 1);

    const spentBudget = acc.reduce((sum, p) => sum + PART_DEFINITIONS[p.partType].cost, 0);
    return { placements: acc, spentBudget, recommendedStory: 1 };
  }

  if (preset === 'stress1000') {
    let acc: SandboxPlacement[] = [];
    acc = applyPresetToPlot(acc, 'manor', 'west', 'sage').placements;
    acc = applyPresetToPlot(acc, 'l_villa', 'center', 'terracotta').placements;
    acc = applyPresetToPlot(acc, 'townhouse', 'east', 'slate').placements;
    acc = applyPresetToPlot(acc, 'farmstead', 'north_west', 'linen').placements;
    acc = applyPresetToPlot(acc, 'market_plaza', 'town_square', 'linen').placements;

    let sIdx = 0;
    const pushRaw = (
      partType: PartType,
      gx: number,
      gz: number,
      story: StoryLevel = 1,
      rotSteps = 0,
      edgeDir?: 'H' | 'V',
      flip = false,
      variant?: 'solid' | 'window' | 'door',
    ) => {
      if (edgeDir) {
        const edgeKey = `${edgeDir}:${gx}:${gz}`;
        const storyBaseY = getStoryBaseY(story);
        acc.push({
          id: `stress_${sIdx++}`,
          partType,
          gx,
          gz,
          edgeKey,
          rotY: edgeDir === 'H' ? (flip ? Math.PI : 0) : flip ? -Math.PI / 2 : Math.PI / 2,
          worldX: edgeDir === 'H' ? (gx - 1.5) * 2 : (gx - 2) * 2,
          worldY: partType === 'garden_fence' ? 0 : storyBaseY + 0.25,
          worldZ: edgeDir === 'H' ? (gz - 1.5) * 2 : (gz - 1) * 2,
          story,
          variant,
          style,
        });
        return;
      }
      const t = resolveSandboxPlacementTarget((gx - 1.5) * 2, (gz - 1) * 2, partType, rotSteps, story, acc);
      acc.push({
        id: `stress_${sIdx++}`,
        partType,
        gx,
        gz,
        rotY: t.rotY,
        worldX: t.worldX,
        worldY: t.worldY,
        worldZ: t.worldZ,
        story,
        style,
      });
    };

    // Market Row 4-story apartment block + cobble plaza grid + fenced parks to reach ~1000 total parts
    for (let gx = 6; gx <= 13; gx++) {
      for (let gz = -11; gz <= -6; gz++) {
        if (gx >= 7 && gx <= 10 && gz >= -10 && gz <= -8) continue;
        pushRaw('cobble_street', gx, gz, 1, 0);
      }
    }
    for (let gx = -12; gx <= 15; gx++) {
      pushRaw('cobble_street', gx, 4, 1, 0);
      pushRaw('cobble_street', gx, -5, 1, 0);
    }
    for (let gx = -10; gx <= 12; gx += 2) {
      pushRaw('garden_fence', gx, 5, 1, 0, 'H', false);
      pushRaw('garden_fence', gx, -12, 1, 0, 'H', false);
    }

    // 6-story highrise apartments on Market Row (gx=7..10, gz=-10..-8)
    for (let story = 1; story <= 6; story++) {
      for (let gx = 7; gx <= 10; gx++) {
        for (let gz = -10; gz <= -8; gz++) {
          pushRaw('foundation_slab', gx, gz, story);
          pushRaw('hardwood_floor', gx, gz, story);
          if (story === 1 && gx === 8 && gz === -9) pushRaw('sofa_set', gx, gz, story, 0);
          if (story === 2 && gx === 8 && gz === -9) pushRaw('bed_set', gx, gz, story, 0);
          if (story === 3 && gx === 9 && gz === -9) pushRaw('dining_set', gx, gz, story, 0);
          if (story === 4 && gx === 9 && gz === -9) pushRaw('kitchen_counter', gx, gz, story, 0);
          if (story === 5 && gx === 8 && gz === -9) pushRaw('desk_set', gx, gz, story, 0);
        }
      }
      for (let gx = 7; gx <= 10; gx++) {
        const useWin = gx === 8 || gx === 9;
        pushRaw(useWin ? 'window_frame' : 'stud_wall', gx, -10, story, 0, 'H', false);
        pushRaw('wall_cladding', gx, -10, story, 0, 'H', false, useWin ? 'window' : 'solid');
        if (useWin) pushRaw('window_unit', gx, -10, story, 0, 'H', false);

        const isDoor = story === 1 && gx === 8;
        pushRaw(isDoor ? 'door_frame' : useWin ? 'window_frame' : 'stud_wall', gx, -7, story, 0, 'H', true);
        pushRaw('wall_cladding', gx, -7, story, 0, 'H', true, isDoor ? 'door' : useWin ? 'window' : 'solid');
        if (isDoor) pushRaw('door_unit', gx, -7, story, 0, 'H', true);
        else if (useWin) pushRaw('window_unit', gx, -7, story, 0, 'H', true);
      }
      for (let gz = -10; gz <= -8; gz++) {
        pushRaw('stud_wall', 7, gz, story, 0, 'V', false);
        pushRaw('wall_cladding', 7, gz, story, 0, 'V', false, 'solid');
        pushRaw('stud_wall', 11, gz, story, 0, 'V', true);
        pushRaw('wall_cladding', 11, gz, story, 0, 'V', true, 'solid');
      }
    }
    for (let gx = 7; gx <= 10; gx++) {
      pushRaw('roof_truss', gx, -9, 6, 0);
      pushRaw('metal_roof', gx, -10, 6, 0);
      pushRaw('metal_roof', gx, -8, 6, 2);
    }

    // Add second multi-story tower extension on East Lot (stories 5-6) and Town Square ring props
    for (let gx = 9; gx <= 10; gx++) {
      for (let gz = 0; gz <= 2; gz++) {
        pushRaw('foundation_slab', gx, gz, 5);
        pushRaw('hardwood_floor', gx, gz, 5);
        pushRaw('foundation_slab', gx, gz, 6);
        pushRaw('hardwood_floor', gx, gz, 6);
        pushRaw('stud_wall', gx, 0, 5, 0, 'H', false);
        pushRaw('wall_cladding', gx, 0, 5, 0, 'H', false, 'solid');
        pushRaw('stud_wall', gx, 3, 5, 0, 'H', true);
        pushRaw('wall_cladding', gx, 3, 5, 0, 'H', true, 'solid');
      }
      pushRaw('metal_roof', gx, 0, 6, 0);
      pushRaw('roof_shingles', gx, 2, 6, 2);
    }

    // Pad with realistic district civic buildings, streetlamps, trees & plazas up to ~1000 placements
    pushRaw('bakery_cafe', 12, -10, 1, 0);
    pushRaw('corner_general_store', 13, -10, 1, 0);
    pushRaw('market_stall', 12, -8, 1, 0);
    pushRaw('village_gazebo', 12, -7, 1, 0);
    pushRaw('village_playground', 13, -7, 1, 0);
    pushRaw('transit_bike_shelter', 6, -7, 1, 0);
    pushRaw('village_folk', 11, -7, 1, 0);
    pushRaw('village_lamp_bench', 6, -9, 1, 0);
    pushRaw('village_lamp_bench', 11, -9, 1, 2);
    pushRaw('village_lamp_bench', -4, 4, 1, 0);
    pushRaw('village_lamp_bench', 4, 4, 1, 0);
    pushRaw('potted_fiddle_fig', 1, 0, 1, 0);
    pushRaw('olive_tree_pot', 4, 3, 1, 0);
    pushRaw('japanese_maple', -11, 2, 1, 0);
    pushRaw('koi_water_garden', 4, 2, 1, 0);

    // Fill outer cobble promenade & perimeter gardens symmetrically up to ~980 parts
    for (let gx = -14; gx <= 15 && acc.length < 985; gx++) {
      for (const gz of [6, -4, -12]) {
        if (acc.length >= 985) break;
        const occupied = acc.some((p) => p.gx === gx && p.gz === gz && p.story === 1);
        if (!occupied) {
          pushRaw((gx + gz) % 7 === 0 ? 'cypress_hedge' : 'cobble_street', gx, gz, 1, 0);
        }
      }
    }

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
    for (let gz = 0; gz <= 2; gz++) {
      for (let gx = 1; gx <= 2; gx++) {
        pushBay('foundation_slab', gx, gz, 4);
      }
    }
    pushBay('porch_footing', 1, 3, 1);
    pushBay('porch_deck', 1, 3, 1);
    pushBay('front_walkway', 1, 4, 1);
    recommendedStory = 4;
  } else if (preset === 'manor') {
    for (let gz = 0; gz <= 2; gz++) {
      for (let gx = 0; gx <= 2; gx++) {
        pushBay('foundation_slab', gx, gz, 1);
        pushBay('hardwood_floor', gx, gz, 1);
      }
    }
    pushBay('porch_footing', 1, 3, 1);
    pushBay('porch_deck', 1, 3, 1);
    pushBay('front_walkway', 1, 4, 1);
    pushBay('stone_chimney', -1, 1, 1, 1);

    for (let gx = 0; gx <= 2; gx++) {
      pushEdge(gx === 1 ? 'window_frame' : 'stud_wall', 'H', gx, 0, false, 1);
      pushEdge('wall_cladding', 'H', gx, 0, false, 1);
      if (gx === 1) pushEdge('window_unit', 'H', gx, 0, false, 1);

      pushEdge(gx === 1 ? 'door_frame' : 'window_frame', 'H', gx, 3, true, 1);
      pushEdge('wall_cladding', 'H', gx, 3, true, 1);
      if (gx === 1) pushEdge('door_unit', 'H', gx, 3, true, 1);
      else pushEdge('window_unit', 'H', gx, 3, true, 1);
    }
    for (let gz = 0; gz <= 2; gz++) {
      pushEdge(gz === 1 ? 'window_frame' : 'stud_wall', 'V', 0, gz, false, 1);
      pushEdge('wall_cladding', 'V', 0, gz, false, 1);
      if (gz === 1) pushEdge('window_unit', 'V', 0, gz, false, 1);

      pushEdge(gz === 1 ? 'window_frame' : 'stud_wall', 'V', 3, gz, true, 1);
      pushEdge('wall_cladding', 'V', 3, gz, true, 1);
      if (gz === 1) pushEdge('window_unit', 'V', 3, gz, true, 1);
    }
    pushBay('fireplace_hearth', 0, 1, 1, 1);
    pushBay('grand_piano', 2, 1, 1, 2);
    pushBay('dining_set', 1, 0, 1, 0);
    pushBay('kitchen_counter', 2, 0, 1, 0);

    for (let gz = 0; gz <= 1; gz++) {
      for (let gx = 0; gx <= 2; gx++) {
        pushBay('foundation_slab', gx, gz, 2);
        pushBay('hardwood_floor', gx, gz, 2);
      }
    }
    for (let gx = 0; gx <= 2; gx++) {
      pushEdge(gx === 1 ? 'window_frame' : 'stud_wall', 'H', gx, 0, false, 2);
      pushEdge('wall_cladding', 'H', gx, 0, false, 2);
      if (gx === 1) pushEdge('window_unit', 'H', gx, 0, false, 2);

      pushEdge('window_frame', 'H', gx, 2, true, 2);
      pushEdge('wall_cladding', 'H', gx, 2, true, 2);
      pushEdge('window_unit', 'H', gx, 2, true, 2);
    }
    for (let gz = 0; gz <= 1; gz++) {
      pushEdge('stud_wall', 'V', 0, gz, false, 2);
      pushEdge('wall_cladding', 'V', 0, gz, false, 2);
      pushEdge('stud_wall', 'V', 3, gz, true, 2);
      pushEdge('wall_cladding', 'V', 3, gz, true, 2);
    }
    pushBay('bed_set', 0, 0, 2, 0);
    pushBay('library_reading_nook', 2, 0, 2, 3);
    for (let gx = 0; gx <= 2; gx++) {
      pushBay('roof_truss', gx, 1, 2, 0);
      pushBay('metal_roof', gx, 0, 2, 0);
      pushBay('metal_roof', gx, 1, 2, 2);
    }
    pushBay('porch_roof', 1, 2, 1, 0);
    recommendedStory = 2;
  } else if (preset === 'farmstead') {
    // Cozy farmhouse + barn + windmill + animals + greenhouse + perimeter cedar fence
    for (let gz = 0; gz <= 1; gz++) {
      for (let gx = 0; gx <= 1; gx++) {
        pushBay('foundation_slab', gx, gz, 1);
        pushBay('hardwood_floor', gx, gz, 1);
      }
    }
    pushEdge('stud_wall', 'H', 0, 0, false, 1);
    pushEdge('wall_cladding', 'H', 0, 0, false, 1);
    pushEdge('window_frame', 'H', 1, 0, false, 1);
    pushEdge('wall_cladding', 'H', 1, 0, false, 1);
    pushEdge('window_unit', 'H', 1, 0, false, 1);
    pushEdge('door_frame', 'H', 0, 2, true, 1);
    pushEdge('wall_cladding', 'H', 0, 2, true, 1);
    pushEdge('door_unit', 'H', 0, 2, true, 1);
    pushEdge('window_frame', 'H', 1, 2, true, 1);
    pushEdge('wall_cladding', 'H', 1, 2, true, 1);
    pushEdge('window_unit', 'H', 1, 2, true, 1);
    pushEdge('stud_wall', 'V', 0, 0, false, 1);
    pushEdge('wall_cladding', 'V', 0, 0, false, 1);
    pushEdge('stud_wall', 'V', 0, 1, false, 1);
    pushEdge('wall_cladding', 'V', 0, 1, false, 1);
    pushEdge('stud_wall', 'V', 2, 0, true, 1);
    pushEdge('wall_cladding', 'V', 2, 0, true, 1);
    pushEdge('stud_wall', 'V', 2, 1, true, 1);
    pushEdge('wall_cladding', 'V', 2, 1, true, 1);
    pushBay('roof_truss', 0, 1, 1, 0);
    pushBay('roof_truss', 1, 1, 1, 0);
    pushBay('metal_roof', 0, 0, 1, 0);
    pushBay('metal_roof', 1, 0, 1, 0);
    pushBay('metal_roof', 0, 1, 1, 2);
    pushBay('metal_roof', 1, 1, 1, 2);
    pushBay('kitchen_counter', 0, 0, 1, 0);
    pushBay('dining_set', 1, 0, 1, 0);
    pushBay('craft_barn', 3, 0, 1, 0);
    pushBay('village_windmill', 4, 0, 1, 0);
    pushBay('glass_greenhouse', 3, 2, 1, 0);
    pushBay('backyard_chicken_coop', 4, 2, 1, 0);
    pushBay('beehive_apiary', 2, 2, 1, 0);
    pushBay('cottontail_bunny_hutch', 1, 3, 1, 0);
    pushBay('heritage_oak_swing', -1, 2, 1, 0);
    pushBay('flower_garden_bed', 0, 3, 1, 0);
    for (let gx = -1; gx <= 4; gx++) {
      pushEdge('garden_fence', 'H', gx, 4, true, 1);
    }
    recommendedStory = 1;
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
  if (preset === 'hamlet' || preset === 'stress1000') {
    return createSandboxPreset(preset, 'center', style);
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
