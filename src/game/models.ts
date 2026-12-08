import * as THREE from 'three';
import type { ExteriorStyleId, PartType } from './constructionRules';
import type { ProceduralTextureSet } from './textures';

export interface MaterialLibrary {
  concrete: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  rebarSteel: THREE.MeshStandardMaterial;
  timber: THREE.MeshStandardMaterial;
  timberDark: THREE.MeshStandardMaterial;
  brick: THREE.MeshStandardMaterial;
  siding: THREE.MeshStandardMaterial;
  sidingSage: THREE.MeshStandardMaterial;
  sidingSlate: THREE.MeshStandardMaterial;
  sidingTerracotta: THREE.MeshStandardMaterial;
  trimWhite: THREE.MeshStandardMaterial;
  shutterNavy: THREE.MeshStandardMaterial;
  shingle: THREE.MeshStandardMaterial;
  shingleSage: THREE.MeshStandardMaterial;
  shingleSlate: THREE.MeshStandardMaterial;
  shingleTerracotta: THREE.MeshStandardMaterial;
  metalRoof: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  oakDoor: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  hardwood: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  cobble: THREE.MeshStandardMaterial;
  mulch: THREE.MeshStandardMaterial;
  shrubGreen: THREE.MeshStandardMaterial;
  leafLush: THREE.MeshStandardMaterial;
  leafOlive: THREE.MeshStandardMaterial;
  leafMaple: THREE.MeshStandardMaterial;
  ceramicPot: THREE.MeshStandardMaterial;
  terracottaPot: THREE.MeshStandardMaterial;
  petalGold: THREE.MeshStandardMaterial;
  petalRose: THREE.MeshStandardMaterial;
  petalLavender: THREE.MeshStandardMaterial;
  warmGlow: THREE.MeshStandardMaterial;
  fabricSlate: THREE.MeshStandardMaterial;
  fabricCream: THREE.MeshStandardMaterial;
  walnutWood: THREE.MeshStandardMaterial;
  stainless: THREE.MeshStandardMaterial;
  screenBezel: THREE.MeshStandardMaterial;
  screenDisplay: THREE.MeshStandardMaterial;
  ledTeal: THREE.MeshStandardMaterial;
  pondWater: THREE.MeshStandardMaterial;
  furGolden: THREE.MeshStandardMaterial;
  furTabby: THREE.MeshStandardMaterial;
  furWhite: THREE.MeshStandardMaterial;
  featherRed: THREE.MeshStandardMaterial;
  plumageBlue: THREE.MeshStandardMaterial;
  petNose: THREE.MeshStandardMaterial;
  ghostValid: THREE.MeshBasicMaterial;
  ghostInvalid: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): MaterialLibrary {
  const concrete = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.concreteColor,
    bumpMap: textures.concreteBump,
    bumpScale: 0.032,
    roughness: 0.88,
    metalness: 0.04,
  });

  const concreteDark = new THREE.MeshStandardMaterial({
    color: 0x6f757c,
    bumpMap: textures.concreteBump,
    bumpScale: 0.04,
    roughness: 0.92,
    metalness: 0.05,
  });

  const rebarSteel = new THREE.MeshStandardMaterial({
    color: 0x68727c,
    roughness: 0.32,
    metalness: 0.86,
  });

  const timber = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.timberColor,
    bumpMap: textures.timberBump,
    bumpScale: 0.028,
    roughness: 0.78,
    metalness: 0.02,
  });

  const timberDark = new THREE.MeshStandardMaterial({
    color: 0x8a5c34,
    map: textures.timberColor,
    bumpMap: textures.timberBump,
    bumpScale: 0.024,
    roughness: 0.74,
    metalness: 0.04,
  });

  const brick = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.brickColor,
    bumpMap: textures.brickBump,
    bumpScale: 0.048,
    roughness: 0.87,
    metalness: 0.02,
  });

  const siding = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.sidingColor,
    bumpMap: textures.sidingBump,
    bumpScale: 0.038,
    roughness: 0.72,
    metalness: 0.03,
  });

  const sidingSage = new THREE.MeshStandardMaterial({
    color: 0x9ab59e,
    map: textures.sidingColor,
    bumpMap: textures.sidingBump,
    bumpScale: 0.038,
    roughness: 0.74,
    metalness: 0.03,
  });

  const sidingSlate = new THREE.MeshStandardMaterial({
    color: 0x7b899b,
    map: textures.sidingColor,
    bumpMap: textures.sidingBump,
    bumpScale: 0.038,
    roughness: 0.7,
    metalness: 0.05,
  });

  const sidingTerracotta = new THREE.MeshStandardMaterial({
    color: 0xd9927a,
    map: textures.sidingColor,
    bumpMap: textures.sidingBump,
    bumpScale: 0.038,
    roughness: 0.76,
    metalness: 0.02,
  });

  const trimWhite = new THREE.MeshStandardMaterial({
    color: 0xf4f0e8,
    roughness: 0.48,
    metalness: 0.05,
  });

  const shutterNavy = new THREE.MeshStandardMaterial({
    color: 0x2d3b49,
    roughness: 0.56,
    metalness: 0.08,
  });

  const shingle = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.shingleColor,
    bumpMap: textures.shingleBump,
    bumpScale: 0.052,
    roughness: 0.86,
    metalness: 0.08,
  });

  const shingleSage = new THREE.MeshStandardMaterial({
    color: 0xb2cbb8,
    map: textures.shingleColor,
    bumpMap: textures.shingleBump,
    bumpScale: 0.052,
    roughness: 0.86,
    metalness: 0.08,
  });

  const shingleSlate = new THREE.MeshStandardMaterial({
    color: 0x8f9dad,
    map: textures.shingleColor,
    bumpMap: textures.shingleBump,
    bumpScale: 0.052,
    roughness: 0.82,
    metalness: 0.12,
  });

  const shingleTerracotta = new THREE.MeshStandardMaterial({
    color: 0xd99c84,
    map: textures.shingleColor,
    bumpMap: textures.shingleBump,
    bumpScale: 0.052,
    roughness: 0.86,
    metalness: 0.06,
  });

  const metalRoof = new THREE.MeshStandardMaterial({
    color: 0x3b444e,
    roughness: 0.34,
    metalness: 0.76,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xc8e3f4,
    roughness: 0.07,
    metalness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.78,
    transparent: true,
    opacity: isSoftwareGl ? 0.45 : 0.92,
    ior: 1.52,
    thickness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  });

  const oakDoor = new THREE.MeshStandardMaterial({
    color: 0x734020,
    bumpMap: textures.timberBump,
    bumpScale: 0.03,
    roughness: 0.44,
    metalness: 0.06,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xd4a64a,
    roughness: 0.22,
    metalness: 0.92,
  });

  const copper = new THREE.MeshStandardMaterial({
    color: 0xb86f43,
    roughness: 0.28,
    metalness: 0.88,
  });

  const hardwood = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.hardwoodColor,
    roughnessMap: textures.hardwoodRoughness,
    roughness: 0.52,
    metalness: 0.05,
  });

  const stone = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.stoneColor,
    bumpMap: textures.stoneBump,
    bumpScale: 0.06,
    roughness: 0.9,
    metalness: 0.04,
  });

  const cobble = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.cobbleColor,
    bumpMap: textures.cobbleBump,
    bumpScale: 0.055,
    roughness: 0.88,
    metalness: 0.04,
  });

  const mulch = new THREE.MeshStandardMaterial({
    color: 0x4b382a,
    roughness: 0.96,
    metalness: 0.0,
  });

  const shrubGreen = new THREE.MeshStandardMaterial({
    color: 0x3d6435,
    roughness: 0.86,
    metalness: 0.0,
  });

  const leafLush = new THREE.MeshStandardMaterial({
    color: 0x2f7a44,
    roughness: 0.78,
    metalness: 0.02,
  });

  const leafOlive = new THREE.MeshStandardMaterial({
    color: 0x6f8b63,
    roughness: 0.82,
    metalness: 0.0,
  });

  const leafMaple = new THREE.MeshStandardMaterial({
    color: 0x9e2f2b,
    roughness: 0.8,
    metalness: 0.0,
  });

  const ceramicPot = new THREE.MeshStandardMaterial({
    color: 0xeae3d5,
    roughness: 0.48,
    metalness: 0.04,
  });

  const terracottaPot = new THREE.MeshStandardMaterial({
    color: 0xc16645,
    roughness: 0.72,
    metalness: 0.02,
  });

  const petalGold = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.62,
    metalness: 0.0,
  });

  const petalRose = new THREE.MeshStandardMaterial({
    color: 0xe05d6f,
    roughness: 0.64,
    metalness: 0.0,
  });

  const petalLavender = new THREE.MeshStandardMaterial({
    color: 0x8b6fd6,
    roughness: 0.66,
    metalness: 0.0,
  });

  const warmGlow = new THREE.MeshStandardMaterial({
    color: 0xffdf9e,
    emissive: 0xffb347,
    emissiveIntensity: 1.65,
    roughness: 0.24,
  });

  const fabricSlate = new THREE.MeshStandardMaterial({
    color: 0x4d6478,
    roughness: 0.9,
    metalness: 0.0,
  });

  const fabricCream = new THREE.MeshStandardMaterial({
    color: 0xe9e1d2,
    roughness: 0.92,
    metalness: 0.0,
  });

  const walnutWood = new THREE.MeshStandardMaterial({
    color: 0x5c3c24,
    bumpMap: textures.timberBump,
    bumpScale: 0.02,
    roughness: 0.56,
    metalness: 0.05,
  });

  const stainless = new THREE.MeshStandardMaterial({
    color: 0xd3d8de,
    roughness: 0.28,
    metalness: 0.82,
  });

  const screenBezel = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    roughness: 0.34,
    metalness: 0.35,
  });

  const screenDisplay = new THREE.MeshStandardMaterial({
    color: 0x1b3a54,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.72,
    roughness: 0.14,
    metalness: 0.1,
  });

  const ledTeal = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 1.2,
    roughness: 0.25,
  });

  const pondWater = new THREE.MeshStandardMaterial({
    color: 0x2a7d7b,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.84,
  });

  const furGolden = new THREE.MeshStandardMaterial({
    color: 0xd99b48,
    roughness: 0.86,
    metalness: 0.0,
  });

  const furTabby = new THREE.MeshStandardMaterial({
    color: 0xc97336,
    roughness: 0.86,
    metalness: 0.0,
  });

  const furWhite = new THREE.MeshStandardMaterial({
    color: 0xf4f0e8,
    roughness: 0.88,
    metalness: 0.0,
  });

  const featherRed = new THREE.MeshStandardMaterial({
    color: 0xb83c2e,
    roughness: 0.78,
    metalness: 0.02,
  });

  const plumageBlue = new THREE.MeshStandardMaterial({
    color: 0x4578b8,
    roughness: 0.74,
    metalness: 0.04,
  });

  const petNose = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    roughness: 0.36,
    metalness: 0.06,
  });

  const ghostValid = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });

  const ghostInvalid = new THREE.MeshBasicMaterial({
    color: 0xf87171,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });

  const allMats = [
    concrete,
    concreteDark,
    rebarSteel,
    timber,
    timberDark,
    brick,
    siding,
    sidingSage,
    sidingSlate,
    sidingTerracotta,
    trimWhite,
    shutterNavy,
    shingle,
    shingleSage,
    shingleSlate,
    shingleTerracotta,
    metalRoof,
    glass,
    oakDoor,
    brass,
    copper,
    hardwood,
    stone,
    cobble,
    mulch,
    shrubGreen,
    leafLush,
    leafOlive,
    leafMaple,
    ceramicPot,
    terracottaPot,
    petalGold,
    petalRose,
    petalLavender,
    warmGlow,
    fabricSlate,
    fabricCream,
    walnutWood,
    stainless,
    screenBezel,
    screenDisplay,
    ledTeal,
    pondWater,
    furGolden,
    furTabby,
    furWhite,
    featherRed,
    plumageBlue,
    petNose,
    ghostValid,
    ghostInvalid,
  ];

  return {
    concrete,
    concreteDark,
    rebarSteel,
    timber,
    timberDark,
    brick,
    siding,
    sidingSage,
    sidingSlate,
    sidingTerracotta,
    trimWhite,
    shutterNavy,
    shingle,
    shingleSage,
    shingleSlate,
    shingleTerracotta,
    metalRoof,
    glass,
    oakDoor,
    brass,
    copper,
    hardwood,
    stone,
    cobble,
    mulch,
    shrubGreen,
    leafLush,
    leafOlive,
    leafMaple,
    ceramicPot,
    terracottaPot,
    petalGold,
    petalRose,
    petalLavender,
    warmGlow,
    fabricSlate,
    fabricCream,
    walnutWood,
    stainless,
    screenBezel,
    screenDisplay,
    ledTeal,
    pondWater,
    furGolden,
    furTabby,
    furWhite,
    featherRed,
    plumageBlue,
    petNose,
    ghostValid,
    ghostInvalid,
    dispose: () => {
      for (const m of allMats) m.dispose();
    },
  };
}

function enableShadows(group: THREE.Object3D, cast = true, receive = true) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = cast;
      obj.receiveShadow = receive;
    }
  });
}

/**
 * Builds a realistic composite gable-end siding triangle with attic louver vent & rake trim.
 */
export function buildGableWallMesh(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-3.04, 0);
  shape.lineTo(3.04, 0);
  shape.lineTo(0, 1.74);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: false,
  });
  geo.center();
  // Rotate so triangle base spans Z (-3.04..+3.04) and normal points along X
  const sidingPanel = new THREE.Mesh(geo, mats.siding);
  sidingPanel.rotation.y = Math.PI / 2;
  sidingPanel.position.y = 0.87;
  group.add(sidingPanel);

  // Decorative octagonal/rectangular Craftsman attic vent louver
  const ventFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.56), mats.trimWhite);
  ventFrame.position.set(0, 0.96, 0);
  const ventSlats = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.42), mats.shutterNavy);
  ventSlats.position.set(0, 0.96, 0);
  group.add(ventFrame, ventSlats);

  enableShadows(group, true, true);
  return group;
}

function getSidingMaterial(mats: MaterialLibrary, style?: ExteriorStyleId): THREE.MeshStandardMaterial {
  if (style === 'sage') return mats.sidingSage;
  if (style === 'slate') return mats.sidingSlate;
  if (style === 'terracotta') return mats.sidingTerracotta;
  return mats.siding;
}

function getShingleMaterial(mats: MaterialLibrary, style?: ExteriorStyleId): THREE.MeshStandardMaterial {
  if (style === 'sage') return mats.shingleSage;
  if (style === 'slate') return mats.shingleSlate;
  if (style === 'terracotta') return mats.shingleTerracotta;
  return mats.shingle;
}

/**
 * Creates a realistic composite 3-12 part 3D model for any construction component.
 */
export function buildConstructionPartMesh(
  partType: PartType,
  mats: MaterialLibrary,
  variant?: 'solid' | 'window' | 'door',
  style?: ExteriorStyleId,
): THREE.Group {
  const group = new THREE.Group();
  group.name = `part_${partType}`;
  const sidingMat = getSidingMaterial(mats, style);
  const shingleMat = getShingleMaterial(mats, style);

  switch (partType) {
    case 'foundation_slab': {
      // Gravel/damp-proof skirt + chamfered concrete footing + brushed top slab + rebar tie grid + J-bolts
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.08, 2.06), mats.concreteDark);
      skirt.position.y = 0.04;
      const footing = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.1, 2.02), mats.concreteDark);
      footing.position.y = 0.12;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.13, 1.98), mats.concrete);
      slab.position.y = 0.2;
      group.add(skirt, footing, slab);

      // Subtle embedded steel rebar tie bars along slab seam
      const barGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.9, 6);
      for (const offset of [-0.65, 0.65]) {
        const barX = new THREE.Mesh(barGeo, mats.rebarSteel);
        barX.rotation.z = Math.PI / 2;
        barX.position.set(0, 0.265, offset);
        group.add(barX);
      }

      // Corner galvanized anchor J-bolts with washers
      const boltGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.11, 8);
      const nutGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.02, 6);
      for (const [bx, bz] of [
        [-0.86, -0.86],
        [0.86, -0.86],
        [-0.86, 0.86],
        [0.86, 0.86],
      ]) {
        const bolt = new THREE.Mesh(boltGeo, mats.rebarSteel);
        bolt.position.set(bx, 0.28, bz);
        const nut = new THREE.Mesh(nutGeo, mats.rebarSteel);
        nut.position.set(bx, 0.27, bz);
        group.add(bolt, nut);
      }
      break;
    }

    case 'porch_footing': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.14, 2.0), mats.concreteDark);
      base.position.y = 0.07;
      const apron = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.12, 1.92), mats.concrete);
      apron.position.y = 0.19;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.36), mats.concreteDark);
      pier.position.set(0, 0.27, 0.78);
      group.add(base, apron, pier);
      break;
    }

    case 'garage_slab': {
      const subBase = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 2.04), mats.concreteDark);
      subBase.position.y = 0.06;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.12, 1.98), mats.concrete);
      pad.position.y = 0.18;
      // Beveled side curb lips
      for (const cx of [-0.94, 0.94]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 1.98), mats.concreteDark);
        curb.position.set(cx, 0.27, 0);
        group.add(curb);
      }
      // Trench drain grate across threshold
      const drainFrame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.03, 0.16), mats.rebarSteel);
      drainFrame.position.set(0, 0.245, 0.82);
      group.add(subBase, pad, drainFrame);
      break;
    }

    case 'balcony_deck': {
      // Cantilevered steel I-beams underneath
      for (const bx of [-0.72, 0.72]) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 1.98), mats.rebarSteel);
        beam.position.set(bx, 0.09, 0);
        group.add(beam);
      }
      const deckBase = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.09, 1.98), mats.concreteDark);
      deckBase.position.y = 0.19;
      const woodTop = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.05, 1.94), mats.timberDark);
      woodTop.position.y = 0.26;
      group.add(deckBase, woodTop);

      // Perimeter brushed steel posts + tempered glass balustrade + oak cap rail
      const postGeo = new THREE.BoxGeometry(0.06, 0.92, 0.06);
      for (const [px, pz] of [
        [-0.92, 0.92],
        [0, 0.92],
        [0.92, 0.92],
        [-0.92, -0.02],
        [0.92, -0.02],
      ]) {
        const post = new THREE.Mesh(postGeo, mats.rebarSteel);
        post.position.set(px, 0.72, pz);
        group.add(post);
      }
      const glassFront = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.78, 0.03), mats.glass);
      glassFront.position.set(0, 0.72, 0.92);
      glassFront.renderOrder = 4;
      const railFront = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.05, 0.08), mats.walnutWood);
      railFront.position.set(0, 1.18, 0.92);
      for (const sx of [-0.92, 0.92]) {
        const glassSide = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.78, 0.94), mats.glass);
        glassSide.position.set(sx, 0.72, 0.45);
        glassSide.renderOrder = 4;
        const railSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 1.0), mats.walnutWood);
        railSide.position.set(sx, 1.18, 0.45);
        group.add(glassSide, railSide);
      }
      group.add(glassFront, railFront);
      break;
    }

    case 'stud_wall': {
      const h = 2.55;
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 0.15), mats.timberDark);
      sill.position.y = 0.04;
      const topPlate1 = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.055, 0.15), mats.timber);
      topPlate1.position.y = h - 0.085;
      const topPlate2 = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.055, 0.15), mats.timberDark);
      topPlate2.position.y = h - 0.03;
      group.add(sill, topPlate1, topPlate2);

      // 16" OC vertical 2x4 studs
      const studGeo = new THREE.BoxGeometry(0.075, h - 0.19, 0.14);
      for (const sx of [-0.94, -0.47, 0, 0.47, 0.94]) {
        const stud = new THREE.Mesh(studGeo, mats.timber);
        stud.position.set(sx, h / 2, 0);
        group.add(stud);
      }

      // Steel hurricane tie straps + diagonal let-in bracing
      const tieGeo = new THREE.BoxGeometry(0.09, 0.14, 0.16);
      for (const tx of [-0.94, 0.94]) {
        const tie = new THREE.Mesh(tieGeo, mats.rebarSteel);
        tie.position.set(tx, 0.12, 0);
        group.add(tie);
      }
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.32, 0.05), mats.timberDark);
      brace.position.set(0, h / 2, 0);
      brace.rotation.z = 0.62;
      group.add(brace);
      break;
    }

    case 'window_frame': {
      const h = 2.55;
      const sillPlate = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 0.15), mats.timberDark);
      sillPlate.position.y = 0.04;
      const topPlate = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.1, 0.15), mats.timber);
      topPlate.position.y = h - 0.05;
      group.add(sillPlate, topPlate);

      const kingGeo = new THREE.BoxGeometry(0.095, h - 0.18, 0.14);
      for (const sx of [-0.93, -0.58, 0.58, 0.93]) {
        const st = new THREE.Mesh(kingGeo, mats.timber);
        st.position.set(sx, h / 2, 0);
        group.add(st);
      }

      const header = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.19, 0.16), mats.timberDark);
      header.position.set(0, 2.1, 0);
      const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.15), mats.timber);
      winSill.position.set(0, 0.88, 0);
      const crippleGeo = new THREE.BoxGeometry(0.07, 0.8, 0.12);
      for (const cx of [-0.28, 0.28]) {
        const cr = new THREE.Mesh(crippleGeo, mats.timber);
        cr.position.set(cx, 0.46, 0);
        group.add(cr);
      }
      group.add(header, winSill);
      break;
    }

    case 'door_frame': {
      const h = 2.55;
      const topPlate = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.1, 0.15), mats.timber);
      topPlate.position.y = h - 0.05;
      for (const sx of [-0.77, 0.77]) {
        const stub = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.15), mats.timberDark);
        stub.position.set(sx, 0.04, 0);
        group.add(stub);
      }
      const kingGeo = new THREE.BoxGeometry(0.095, h - 0.14, 0.14);
      for (const sx of [-0.93, -0.52, 0.52, 0.93]) {
        const st = new THREE.Mesh(kingGeo, mats.timber);
        st.position.set(sx, h / 2, 0);
        group.add(st);
      }
      const header = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.21, 0.16), mats.timberDark);
      header.position.set(0, 2.2, 0);
      group.add(topPlate, header);
      break;
    }

    case 'interior_wall': {
      const h = 2.52;
      const baseBoard = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.13, 0.145), mats.trimWhite);
      baseBoard.position.y = 0.065;
      const drywall = new THREE.Mesh(new THREE.BoxGeometry(1.96, h - 0.18, 0.12), mats.trimWhite);
      drywall.position.y = h / 2 + 0.03;
      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.08, 0.14), mats.timber);
      topBeam.position.y = h - 0.02;
      // Realistic copper plumbing / conduit rough-in detail on partition stud
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 8), mats.copper);
      pipe.position.set(-0.45, 0.85, 0.075);
      const outletBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.05), mats.rebarSteel);
      outletBox.position.set(0.45, 0.55, 0.07);
      group.add(baseBoard, drywall, topBeam, pipe, outletBox);
      break;
    }

    case 'roof_truss': {
      const span = 6.2;
      const peakH = 1.75;
      const chord = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, span), mats.timber);
      chord.position.y = 0.07;

      const kingPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, peakH - 0.1, 0.12), mats.timber);
      kingPost.position.y = peakH / 2;

      const rafterLen = Math.hypot(span / 2 + 0.25, peakH);
      const rafterAngle = Math.atan2(peakH, span / 2);
      const rafterGeo = new THREE.BoxGeometry(0.12, 0.14, rafterLen);

      const rafterN = new THREE.Mesh(rafterGeo, mats.timber);
      rafterN.position.set(0, peakH / 2 + 0.03, -span / 4);
      rafterN.rotation.x = rafterAngle;

      const rafterS = new THREE.Mesh(rafterGeo, mats.timber);
      rafterS.position.set(0, peakH / 2 + 0.03, span / 4);
      rafterS.rotation.x = -rafterAngle;

      const webGeo = new THREE.BoxGeometry(0.09, 0.09, 1.85);
      const webN = new THREE.Mesh(webGeo, mats.timberDark);
      webN.position.set(0, 0.55, -0.95);
      webN.rotation.x = -0.56;
      const webS = new THREE.Mesh(webGeo, mats.timberDark);
      webS.position.set(0, 0.55, 0.95);
      webS.rotation.x = 0.56;

      const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.3), mats.rebarSteel);
      gusset.position.set(0, peakH - 0.05, 0);

      group.add(chord, kingPost, rafterN, rafterS, webN, webS, gusset);
      break;
    }

    case 'porch_frame': {
      const pedGeo = new THREE.BoxGeometry(0.36, 0.78, 0.36);
      const colGeo = new THREE.BoxGeometry(0.2, 1.7, 0.2);
      for (const px of [-1.8, 1.8]) {
        const ped = new THREE.Mesh(pedGeo, mats.stone);
        ped.position.set(px, 0.39, 0);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), mats.concrete);
        cap.position.set(px, 0.81, 0);
        const col = new THREE.Mesh(colGeo, mats.trimWhite);
        col.position.set(px, 1.68, 0);
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.1), mats.timberDark);
        brace.position.set(px > 0 ? px - 0.22 : px + 0.22, 2.34, 0);
        brace.rotation.z = px > 0 ? -0.75 : 0.75;
        group.add(ped, cap, col, brace);
      }
      const header = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 0.24), mats.trimWhite);
      header.position.set(0, 2.54, 0);
      group.add(header);
      break;
    }

    case 'arch_opening': {
      const h = 2.55;
      const topPlate = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.1, 0.16), mats.timber);
      topPlate.position.y = h - 0.05;
      for (const sx of [-0.76, 0.76]) {
        const sillStub = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.16), mats.timberDark);
        sillStub.position.set(sx, 0.04, 0);
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, h - 0.16, 0.18), mats.trimWhite);
        col.position.set(sx > 0 ? 0.58 : -0.58, h / 2, 0);
        const outerStud = new THREE.Mesh(new THREE.BoxGeometry(0.1, h - 0.16, 0.15), mats.timber);
        outerStud.position.set(sx > 0 ? 0.92 : -0.92, h / 2, 0);
        group.add(sillStub, col, outerStud);
      }
      // Segmented arched header ribs & keystone
      for (const [ax, ay, rz] of [
        [-0.36, 1.96, 0.58],
        [0.36, 1.96, -0.58],
        [-0.16, 2.15, 0.24],
        [0.16, 2.15, -0.24],
      ]) {
        const seg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.17), mats.trimWhite);
        seg.position.set(ax, ay, 0);
        seg.rotation.z = rz;
        group.add(seg);
      }
      const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.21), mats.timberDark);
      keystone.position.set(0, 2.24, 0);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 0.16), mats.timberDark);
      lintel.position.set(0, 2.41, 0);
      group.add(topPlate, keystone, lintel);
      break;
    }

    case 'wall_cladding': {
      const brickH = 0.88;
      const upperH = 1.65;
      if (variant === 'door') {
        for (const sx of [-0.73, 0.73]) {
          const b = new THREE.Mesh(new THREE.BoxGeometry(0.54, brickH, 0.21), mats.brick);
          b.position.set(sx, brickH / 2, 0);
          const s = new THREE.Mesh(new THREE.BoxGeometry(0.54, upperH, 0.19), sidingMat);
          s.position.set(sx, brickH + upperH / 2, 0);
          group.add(b, s);
        }
        const topClad = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.44, 0.19), sidingMat);
        topClad.position.set(0, 2.33, 0);
        group.add(topClad);
      } else if (variant === 'window') {
        const b = new THREE.Mesh(new THREE.BoxGeometry(2.02, brickH, 0.21), mats.brick);
        b.position.set(0, brickH / 2, 0);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.065, 0.24), mats.concrete);
        cap.position.set(0, brickH + 0.02, 0);
        group.add(b, cap);
        for (const sx of [-0.75, 0.75]) {
          const side = new THREE.Mesh(new THREE.BoxGeometry(0.52, upperH, 0.19), sidingMat);
          side.position.set(sx, brickH + upperH / 2, 0);
          group.add(side);
        }
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.48, 0.19), sidingMat);
        lintel.position.set(0, 2.31, 0);
        group.add(lintel);
      } else {
        const b = new THREE.Mesh(new THREE.BoxGeometry(2.02, brickH, 0.21), mats.brick);
        b.position.set(0, brickH / 2, 0);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.065, 0.24), mats.concrete);
        cap.position.set(0, brickH + 0.02, 0);
        const s = new THREE.Mesh(new THREE.BoxGeometry(2.02, upperH, 0.19), sidingMat);
        s.position.set(0, brickH + upperH / 2, 0);
        group.add(b, cap, s);
      }
      // Top frieze trim band + vertical corner/bay trim
      const frieze = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 0.22), mats.trimWhite);
      frieze.position.set(0, 2.51, 0);
      group.add(frieze);
      break;
    }

    case 'window_unit': {
      const centerY = 1.48;
      const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.09, 0.25), mats.trimWhite);
      frameTop.position.set(0, 2.05, 0);
      const frameBot = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.09, 0.3), mats.trimWhite);
      frameBot.position.set(0, 0.89, 0);
      const jambGeo = new THREE.BoxGeometry(0.085, 1.14, 0.25);
      const leftJamb = new THREE.Mesh(jambGeo, mats.trimWhite);
      leftJamb.position.set(-0.52, centerY, 0);
      const rightJamb = new THREE.Mesh(jambGeo, mats.trimWhite);
      rightJamb.position.set(0.52, centerY, 0);

      // Craftsman 6-over-1 upper muntin grid
      const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.06), mats.trimWhite);
      mullionH.position.set(0, centerY + 0.1, 0);
      const upperMuntinGeo = new THREE.BoxGeometry(0.026, 0.44, 0.05);
      for (const mx of [-0.18, 0.18]) {
        const m = new THREE.Mesh(upperMuntinGeo, mats.trimWhite);
        m.position.set(mx, centerY + 0.34, 0);
        group.add(m);
      }

      // Flanking slate-navy louvered exterior shutters
      const shutterGeo = new THREE.BoxGeometry(0.24, 1.12, 0.05);
      const shutterL = new THREE.Mesh(shutterGeo, mats.shutterNavy);
      shutterL.position.set(-0.71, centerY, -0.11);
      const shutterR = new THREE.Mesh(shutterGeo, mats.shutterNavy);
      shutterR.position.set(0.71, centerY, -0.11);

      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.1, 0.03), mats.glass);
      pane.position.set(0, centerY, 0);
      pane.renderOrder = 4;

      group.add(frameTop, frameBot, leftJamb, rightJamb, mullionH, shutterL, shutterR, pane);
      break;
    }

    case 'door_unit': {
      const threshold = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.045, 0.3), mats.rebarSteel);
      threshold.position.set(0, 0.02, 0);
      const jambGeo = new THREE.BoxGeometry(0.09, 2.14, 0.26);
      const leftJ = new THREE.Mesh(jambGeo, mats.trimWhite);
      leftJ.position.set(-0.48, 1.07, 0);
      const rightJ = new THREE.Mesh(jambGeo, mats.trimWhite);
      rightJ.position.set(0.48, 1.07, 0);
      const headTrim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.28), mats.trimWhite);
      headTrim.position.set(0, 2.15, 0);

      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.06, 0.085), mats.oakDoor);
      leaf.position.set(0, 1.05, 0);
      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.1), mats.glass);
      doorGlass.position.set(0, 1.65, 0);
      doorGlass.renderOrder = 4;

      // Brass kickplate + lever handle
      const kick = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.16, 0.1), mats.brass);
      kick.position.set(0, 0.12, 0);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.15), mats.brass);
      handle.position.set(0.32, 0.98, 0);

      group.add(threshold, leftJ, rightJ, headTrim, leaf, doorGlass, kick, handle);
      break;
    }

    case 'roof_shingles': {
      const slopeAngle = Math.atan2(1.75, 3.1);
      const slopeLen = Math.hypot(3.1, 1.75) + 0.5;
      const pitchGroup = new THREE.Group();
      pitchGroup.rotation.x = slopeAngle;

      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.08, slopeLen), mats.timberDark);
      const shingles = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.07, slopeLen), shingleMat);
      shingles.position.y = 0.06;

      // Exposed dark timber rafter tails under eave
      const tailGeo = new THREE.BoxGeometry(0.08, 0.12, 0.55);
      for (const rx of [-0.66, 0, 0.66]) {
        const tail = new THREE.Mesh(tailGeo, mats.timberDark);
        tail.position.set(rx, -0.07, -slopeLen / 2 + 0.26);
        pitchGroup.add(tail);
      }

      const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.11, 0.24), mats.metalRoof);
      ridgeCap.position.set(0, 0.09, slopeLen / 2 - 0.12);

      const fascia = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 0.05), mats.trimWhite);
      fascia.position.set(0, -0.02, -slopeLen / 2 + 0.03);

      const gutter = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.08, 0.1), mats.trimWhite);
      gutter.position.set(0, -0.04, -slopeLen / 2 - 0.04);

      pitchGroup.add(deck, shingles, ridgeCap, fascia, gutter);
      group.add(pitchGroup);
      break;
    }

    case 'porch_roof': {
      const roofGroup = new THREE.Group();
      roofGroup.rotation.x = 0.16;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.08, 2.3), mats.timberDark);
      const metal = new THREE.Mesh(new THREE.BoxGeometry(4.38, 0.05, 2.34), mats.metalRoof);
      metal.position.y = 0.06;
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.15, 0.07), mats.trimWhite);
      fascia.position.set(0, 0.0, 1.15);
      roofGroup.add(deck, metal, fascia);

      const seamGeo = new THREE.BoxGeometry(0.04, 0.045, 2.32);
      for (let x = -1.92; x <= 1.92; x += 0.48) {
        const seam = new THREE.Mesh(seamGeo, mats.rebarSteel);
        seam.position.set(x, 0.09, 0);
        roofGroup.add(seam);
      }
      group.add(roofGroup);
      break;
    }

    case 'garage_door': {
      // Cased white jambs + 4 insulated carriage panels + frosted top transom windows + coach sconce
      const jambGeo = new THREE.BoxGeometry(0.12, 2.46, 0.24);
      for (const jx of [-0.94, 0.94]) {
        const jamb = new THREE.Mesh(jambGeo, mats.trimWhite);
        jamb.position.set(jx, 1.23, 0);
        group.add(jamb);
      }
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.16, 0.25), mats.trimWhite);
      head.position.set(0, 2.44, 0);
      const thresh = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.04, 0.22), mats.rebarSteel);
      thresh.position.set(0, 0.02, 0);
      group.add(head, thresh);

      for (let row = 0; row < 4; row++) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.54, 0.09), mats.trimWhite);
        panel.position.set(0, 0.31 + row * 0.56, 0);
        const seam = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.025, 0.11), mats.concreteDark);
        seam.position.set(0, 0.59 + row * 0.56, 0);
        group.add(panel, seam);
      }
      // Top transom glass lites
      for (const wx of [-0.56, -0.19, 0.19, 0.56]) {
        const lite = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.11), mats.glass);
        lite.position.set(wx, 1.99, 0);
        lite.renderOrder = 4;
        group.add(lite);
      }
      // Carriage handles + exterior sconce
      for (const hx of [-0.26, 0.26]) {
        const hdl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.14), mats.screenBezel);
        hdl.position.set(hx, 0.88, 0.03);
        group.add(hdl);
      }
      const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.16, 8), mats.warmGlow);
      sconce.position.set(0.92, 1.92, 0.16);
      group.add(sconce);
      break;
    }

    case 'skylight_roof': {
      const slopeAngle = Math.atan2(1.75, 3.1);
      const slopeLen = Math.hypot(3.1, 1.75) + 0.5;
      const pitchGroup = new THREE.Group();
      pitchGroup.rotation.x = slopeAngle;

      // Side shingle borders leaving central skylight well
      for (const sx of [-0.74, 0.74]) {
        const dSide = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, slopeLen), mats.timberDark);
        dSide.position.set(sx, 0, 0);
        const sSide = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, slopeLen), shingleMat);
        sSide.position.set(sx, 0.06, 0);
        pitchGroup.add(dSide, sSide);
      }
      for (const sz of [-slopeLen / 2 + 0.68, slopeLen / 2 - 0.68]) {
        const dEnd = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.08, 1.36), mats.timberDark);
        dEnd.position.set(0, 0, sz);
        const sEnd = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.07, 1.36), shingleMat);
        sEnd.position.set(0, 0.06, sz);
        pitchGroup.add(dEnd, sEnd);
      }

      // Raised copper/bronze skylight curb + center mullion + solar glass pane
      const curb = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.14, 1.56), mats.metalRoof);
      curb.position.set(0, 0.08, 0);
      const skylightGlass = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 1.44), mats.glass);
      skylightGlass.position.set(0, 0.15, 0);
      skylightGlass.renderOrder = 4;
      const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 1.48), mats.copper);
      midBar.position.set(0, 0.16, 0);

      const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.11, 0.24), mats.metalRoof);
      ridgeCap.position.set(0, 0.09, slopeLen / 2 - 0.12);
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 0.05), mats.trimWhite);
      fascia.position.set(0, -0.02, -slopeLen / 2 + 0.03);
      const gutter = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.08, 0.1), mats.trimWhite);
      gutter.position.set(0, -0.04, -slopeLen / 2 - 0.04);

      pitchGroup.add(curb, skylightGlass, midBar, ridgeCap, fascia, gutter);
      group.add(pitchGroup);
      break;
    }

    case 'hardwood_floor': {
      const subfloor = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.02, 1.94), mats.timberDark);
      subfloor.position.y = 0.01;
      const planks = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.025, 1.94), mats.hardwood);
      planks.position.y = 0.032;
      group.add(subfloor, planks);
      break;
    }

    case 'porch_deck': {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.075, 1.96), mats.timberDark);
      deck.position.y = 0.038;
      const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.11, 0.34), mats.timberDark);
      step1.position.set(0, -0.05, 1.1);
      const step2 = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.1, 0.34), mats.concrete);
      step2.position.set(0, -0.16, 1.4);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.07), mats.metalRoof);
      post.position.set(0.84, 0.18, 0.84);
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.17, 6), mats.warmGlow);
      lantern.position.set(0.84, 0.32, 0.84);
      group.add(deck, step1, step2, post, lantern);
      break;
    }

    case 'stone_chimney': {
      const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.6, 1.18), mats.stone);
      hearth.position.y = 0.8;
      const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.2, 0.96), mats.stone);
      shoulder.position.y = 2.2;
      const stack = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.25, 0.78), mats.stone);
      stack.position.y = 3.92;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.12, 0.94), mats.concrete);
      cap.position.y = 5.08;
      const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.38, 12), mats.brick);
      flue.position.y = 5.28;
      group.add(hearth, shoulder, stack, cap, flue);
      break;
    }

    case 'hvac_utility': {
      // Concrete equipment pad + louvered heat-pump condenser + fan grille + wall electrical meter box
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 1.1), mats.concrete);
      pad.position.set(-0.08, 0.05, 0);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.76, 0.72), mats.metalRoof);
      body.position.set(-0.08, 0.48, 0);
      const fanRing = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 16), mats.rebarSteel);
      fanRing.position.set(-0.08, 0.88, 0);
      const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8), mats.copper);
      conduit.position.set(0.32, 0.72, 0.2);
      const meterBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.34), mats.rebarSteel);
      meterBox.position.set(0.38, 1.38, -0.35);
      const meterDial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 12), mats.glass);
      meterDial.rotation.z = Math.PI / 2;
      meterDial.position.set(0.3, 1.42, -0.35);
      group.add(pad, body, fanRing, conduit, meterBox, meterDial);
      break;
    }

    case 'front_walkway': {
      // Stepped natural flagstone walkway + cedar mulch planter beds + shrubs + timber mailbox
      const stoneGeo = new THREE.BoxGeometry(1.45, 0.06, 0.62);
      for (let i = 0; i < 4; i++) {
        const paver = new THREE.Mesh(stoneGeo, i % 2 === 0 ? mats.concrete : mats.concreteDark);
        paver.position.set(0, 0.03, -0.85 + i * 0.78);
        group.add(paver);
      }

      // Flanking mulch beds & organic shrubs along front porch
      const bedGeo = new THREE.BoxGeometry(1.5, 0.09, 0.85);
      const shrubGeo = new THREE.IcosahedronGeometry(0.34, 1);
      for (const bx of [-1.7, 1.7]) {
        const bed = new THREE.Mesh(bedGeo, mats.mulch);
        bed.position.set(bx, 0.045, -1.05);
        const s1 = new THREE.Mesh(shrubGeo, mats.shrubGreen);
        s1.position.set(bx - 0.35, 0.32, -1.05);
        s1.scale.set(1.1, 0.78, 1.0);
        const s2 = new THREE.Mesh(shrubGeo, mats.shrubGreen);
        s2.position.set(bx + 0.3, 0.28, -1.0);
        s2.scale.set(0.85, 0.68, 0.9);
        group.add(bed, s1, s2);
      }

      // Street mailbox on cedar post
      const mPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.05, 0.11), mats.timberDark);
      mPost.position.set(-1.15, 0.525, 1.5);
      const mBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.46), mats.shutterNavy);
      mBox.position.set(-1.15, 1.12, 1.5);
      const mFlag = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.05), mats.brass);
      mFlag.position.set(-1.01, 1.18, 1.56);
      group.add(mPost, mBox, mFlag);
      break;
    }

    case 'pergola_patio': {
      // Flagstone patio pad + 4 concrete piers + 4 cedar posts + twin girders + 6 slatted shade rafters
      const patioPad = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 1.94), mats.stone);
      patioPad.position.y = 0.03;
      group.add(patioPad);

      const pierGeo = new THREE.BoxGeometry(0.22, 0.14, 0.22);
      const postGeo = new THREE.BoxGeometry(0.13, 2.24, 0.13);
      for (const [px, pz] of [
        [-0.82, -0.82],
        [0.82, -0.82],
        [-0.82, 0.82],
        [0.82, 0.82],
      ]) {
        const pier = new THREE.Mesh(pierGeo, mats.concreteDark);
        pier.position.set(px, 0.1, pz);
        const post = new THREE.Mesh(postGeo, mats.timberDark);
        post.position.set(px, 1.28, pz);
        group.add(pier, post);
      }

      for (const gx of [-0.82, 0.82]) {
        const girder = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 1.98), mats.timberDark);
        girder.position.set(gx, 2.42, 0);
        group.add(girder);
      }
      const rafterGeo = new THREE.BoxGeometry(2.04, 0.12, 0.08);
      for (let i = 0; i < 6; i++) {
        const rz = -0.8 + i * 0.32;
        const rafter = new THREE.Mesh(rafterGeo, mats.timber);
        rafter.position.set(0, 2.55, rz);
        group.add(rafter);
      }
      // Subtle patio bistro table & lantern underneath
      const bistroTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 14), mats.walnutWood);
      bistroTop.position.set(0, 0.72, 0);
      const bistroStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.16, 0.68, 10), mats.metalRoof);
      bistroStem.position.set(0, 0.36, 0);
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 8), mats.warmGlow);
      lantern.position.set(0, 0.81, 0);
      group.add(bistroTop, bistroStem, lantern);
      break;
    }

    case 'garden_fence': {
      // Concrete post collars + black steel posts + horizontal cedar slats + beveled cap rail
      const collarGeo = new THREE.BoxGeometry(0.18, 0.08, 0.18);
      const postGeo = new THREE.BoxGeometry(0.09, 1.56, 0.09);
      for (const px of [-0.94, 0.94]) {
        const collar = new THREE.Mesh(collarGeo, mats.concreteDark);
        collar.position.set(px, 0.04, 0);
        const post = new THREE.Mesh(postGeo, mats.screenBezel);
        post.position.set(px, 0.78, 0);
        group.add(collar, post);
      }
      const slatGeo = new THREE.BoxGeometry(1.86, 0.18, 0.055);
      for (let row = 0; row < 6; row++) {
        const slat = new THREE.Mesh(slatGeo, row % 2 === 0 ? mats.timberDark : mats.timber);
        slat.position.set(0, 0.2 + row * 0.22, 0);
        group.add(slat);
      }
      const capRail = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.06, 0.12), mats.walnutWood);
      capRail.position.set(0, 1.52, 0);
      group.add(capRail);
      break;
    }

    case 'sofa_set': {
      const rug = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.016, 1.54), mats.fabricCream);
      rug.position.set(0, 0.008, 0.05);
      group.add(rug);

      // 3-seat upholstered sofa
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 0.72), mats.walnutWood);
      base.position.set(0, 0.17, -0.34);
      const cushionGeo = new THREE.BoxGeometry(0.45, 0.14, 0.62);
      for (const cx of [-0.46, 0, 0.46]) {
        const c = new THREE.Mesh(cushionGeo, mats.fabricSlate);
        c.position.set(cx, 0.32, -0.31);
        group.add(c);
      }
      const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.44, 0.15), mats.fabricSlate);
      backrest.position.set(0, 0.52, -0.62);
      const armGeo = new THREE.BoxGeometry(0.14, 0.34, 0.72);
      for (const ax of [-0.71, 0.71]) {
        const arm = new THREE.Mesh(armGeo, mats.fabricSlate);
        arm.position.set(ax, 0.38, -0.34);
        group.add(arm);
      }
      const legGeo = new THREE.CylinderGeometry(0.025, 0.018, 0.1, 8);
      for (const [lx, lz] of [
        [-0.68, -0.62],
        [0.68, -0.62],
        [-0.68, -0.06],
        [0.68, -0.06],
      ]) {
        const leg = new THREE.Mesh(legGeo, mats.walnutWood);
        leg.position.set(lx, 0.05, lz);
        group.add(leg);
      }
      const pillowGeo = new THREE.BoxGeometry(0.24, 0.22, 0.11);
      for (const px of [-0.5, 0.5]) {
        const pil = new THREE.Mesh(pillowGeo, mats.fabricCream);
        pil.position.set(px, 0.46, -0.49);
        pil.rotation.x = -0.18;
        pil.rotation.z = px < 0 ? 0.15 : -0.15;
        group.add(pil);
      }
      group.add(base, backrest);

      // Oak coffee table + decor book
      const coffeeTop = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.045, 0.48), mats.hardwood);
      coffeeTop.position.set(0, 0.36, 0.4);
      const tLegGeo = new THREE.BoxGeometry(0.045, 0.34, 0.045);
      for (const [tx, tz] of [
        [-0.4, 0.2],
        [0.4, 0.2],
        [-0.4, 0.6],
        [0.4, 0.6],
      ]) {
        const tl = new THREE.Mesh(tLegGeo, mats.walnutWood);
        tl.position.set(tx, 0.17, tz);
        group.add(tl);
      }
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.16), mats.shutterNavy);
      book.position.set(-0.14, 0.4, 0.4);
      book.rotation.y = 0.2;
      group.add(coffeeTop, book);
      break;
    }

    case 'dining_set': {
      const tabletop = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.055, 0.88), mats.hardwood);
      tabletop.position.set(0, 0.72, 0);
      const tLegGeo = new THREE.BoxGeometry(0.06, 0.7, 0.06);
      for (const [lx, lz] of [
        [-0.54, -0.34],
        [0.54, -0.34],
        [-0.54, 0.34],
        [0.54, 0.34],
      ]) {
        const leg = new THREE.Mesh(tLegGeo, mats.walnutWood);
        leg.position.set(lx, 0.35, lz);
        group.add(leg);
      }
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.09, 12), mats.fabricCream);
      bowl.position.set(0, 0.79, 0);
      group.add(tabletop, bowl);

      const seatGeo = new THREE.BoxGeometry(0.38, 0.05, 0.38);
      const cLegGeo = new THREE.BoxGeometry(0.036, 0.42, 0.036);
      const backPostGeo = new THREE.BoxGeometry(0.036, 0.46, 0.036);
      const backRailGeo = new THREE.BoxGeometry(0.34, 0.12, 0.036);
      for (const [cx, cz, faceSign] of [
        [-0.32, -0.54, 1],
        [0.32, -0.54, 1],
        [-0.32, 0.54, -1],
        [0.32, 0.54, -1],
      ]) {
        const chair = new THREE.Group();
        chair.position.set(cx, 0, cz);
        if (faceSign < 0) chair.rotation.y = Math.PI;
        const seat = new THREE.Mesh(seatGeo, mats.fabricCream);
        seat.position.y = 0.43;
        chair.add(seat);
        for (const [clx, clz] of [
          [-0.15, -0.15],
          [0.15, -0.15],
          [-0.15, 0.15],
          [0.15, 0.15],
        ]) {
          const cl = new THREE.Mesh(cLegGeo, mats.walnutWood);
          cl.position.set(clx, 0.21, clz);
          chair.add(cl);
        }
        for (const bx of [-0.15, 0.15]) {
          const bp = new THREE.Mesh(backPostGeo, mats.walnutWood);
          bp.position.set(bx, 0.66, -0.15);
          chair.add(bp);
        }
        const rail = new THREE.Mesh(backRailGeo, mats.walnutWood);
        rail.position.set(0, 0.82, -0.15);
        chair.add(rail);
        group.add(chair);
      }
      break;
    }

    case 'bed_set': {
      // Queen bed shifted slightly right so nightstand fits cleanly inside 2m bay
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.22, 1.66), mats.walnutWood);
      bedFrame.position.set(0.18, 0.18, 0.04);
      const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.94, 0.08), mats.walnutWood);
      headboard.position.set(0.18, 0.52, -0.78);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 1.56), mats.fabricCream);
      mattress.position.set(0.18, 0.38, 0.04);
      const duvet = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 1.05), mats.fabricSlate);
      duvet.position.set(0.18, 0.46, 0.31);
      const pillowGeo = new THREE.BoxGeometry(0.46, 0.11, 0.28);
      for (const px of [-0.08, 0.44]) {
        const p = new THREE.Mesh(pillowGeo, mats.fabricCream);
        p.position.set(px, 0.53, -0.56);
        group.add(p);
      }
      // Nightstand + warm bedside lamp
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.38), mats.walnutWood);
      stand.position.set(-0.68, 0.24, -0.58);
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.16, 10), mats.brass);
      lampBase.position.set(-0.68, 0.56, -0.58);
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.16, 12), mats.warmGlow);
      lampShade.position.set(-0.68, 0.7, -0.58);
      group.add(bedFrame, headboard, mattress, duvet, stand, lampBase, lampShade);
      break;
    }

    case 'kitchen_counter': {
      // Wall cabinet run + dark stone counter + sink + cooktop
      const backCab = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.84, 0.58), mats.trimWhite);
      backCab.position.set(0, 0.42, -0.54);
      const counterTop = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 0.62), mats.concreteDark);
      counterTop.position.set(0, 0.87, -0.54);
      const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.03, 0.36), mats.rebarSteel);
      sinkBasin.position.set(-0.42, 0.895, -0.54);
      const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8), mats.rebarSteel);
      faucetStem.position.set(-0.42, 1.0, -0.7);
      const cooktop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.44), mats.metalRoof);
      cooktop.position.set(0.38, 0.895, -0.54);
      for (const bx of [-0.45, -0.05, 0.35, 0.65]) {
        const pull = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.03), mats.brass);
        pull.position.set(bx, 0.72, -0.24);
        group.add(pull);
      }

      // Breakfast island + 2 barstools
      const island = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.82, 0.46), mats.walnutWood);
      island.position.set(0, 0.41, 0.34);
      const islandTop = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.055, 0.54), mats.concreteDark);
      islandTop.position.set(0, 0.845, 0.34);
      const stoolSeatGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.05, 12);
      const stoolStemGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.62, 8);
      for (const sx of [-0.34, 0.34]) {
        const sSeat = new THREE.Mesh(stoolSeatGeo, mats.hardwood);
        sSeat.position.set(sx, 0.64, 0.74);
        const sStem = new THREE.Mesh(stoolStemGeo, mats.rebarSteel);
        sStem.position.set(sx, 0.32, 0.74);
        group.add(sSeat, sStem);
      }
      group.add(backCab, counterTop, sinkBasin, faucetStem, cooktop, island, islandTop);
      break;
    }

    case 'desk_set': {
      // Walnut study desk + monitor + desk lamp + office chair + bookcase
      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.05, 0.58), mats.walnutWood);
      deskTop.position.set(-0.26, 0.72, -0.45);
      const legGeo = new THREE.BoxGeometry(0.045, 0.7, 0.045);
      for (const [lx, lz] of [
        [-0.78, -0.68],
        [0.26, -0.68],
        [-0.78, -0.22],
        [0.26, -0.22],
      ]) {
        const dl = new THREE.Mesh(legGeo, mats.metalRoof);
        dl.position.set(lx, 0.35, lz);
        group.add(dl);
      }
      const monitorStand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.06), mats.rebarSteel);
      monitorStand.position.set(-0.26, 0.81, -0.58);
      const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.28, 0.03), mats.metalRoof);
      monitor.position.set(-0.26, 0.96, -0.58);
      const screenGlow = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.035), mats.glass);
      screenGlow.position.set(-0.26, 0.96, -0.575);
      const deskLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.11, 10), mats.warmGlow);
      deskLamp.position.set(0.16, 0.86, -0.55);

      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), mats.fabricSlate);
      chairSeat.position.set(-0.26, 0.46, 0.16);
      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.06), mats.fabricSlate);
      chairBack.position.set(-0.26, 0.68, 0.35);
      const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), mats.rebarSteel);
      chairStem.position.set(-0.26, 0.23, 0.16);

      // Tall timber bookcase beside desk
      const shelfBox = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.56, 0.36), mats.walnutWood);
      shelfBox.position.set(0.64, 0.78, -0.52);
      const bookColorMats = [mats.fabricSlate, mats.brick, mats.fabricCream];
      for (let row = 0; row < 3; row++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.22), bookColorMats[row]);
        b.position.set(0.64, 0.38 + row * 0.42, -0.45);
        group.add(b);
      }
      group.add(
        deskTop,
        monitorStand,
        monitor,
        screenGlow,
        deskLamp,
        chairSeat,
        chairBack,
        chairStem,
        shelfBox,
      );
      break;
    }

    case 'staircase_unit': {
      const steps = 9;
      const runTotal = 1.62;
      const riseTotal = 2.48;
      const treadGeo = new THREE.BoxGeometry(0.92, 0.065, 0.21);
      for (let i = 0; i < steps; i++) {
        const t = (i + 0.5) / steps;
        const tread = new THREE.Mesh(treadGeo, mats.hardwood);
        tread.position.set(0, t * riseTotal, 0.81 - t * runTotal);
        group.add(tread);
      }
      // Angled walnut stringers
      const stringerLen = Math.hypot(runTotal, riseTotal);
      const stringerAngle = Math.atan2(riseTotal, runTotal);
      const stringerGeo = new THREE.BoxGeometry(0.07, 0.18, stringerLen);
      for (const sx of [-0.46, 0.46]) {
        const str = new THREE.Mesh(stringerGeo, mats.walnutWood);
        str.position.set(sx, riseTotal * 0.46, 0);
        str.rotation.x = stringerAngle;
        group.add(str);
      }
      // Newel posts + handrail along right side
      const postGeo = new THREE.BoxGeometry(0.08, 0.96, 0.08);
      const botPost = new THREE.Mesh(postGeo, mats.walnutWood);
      botPost.position.set(0.46, 0.48, 0.76);
      const topPost = new THREE.Mesh(postGeo, mats.walnutWood);
      topPost.position.set(0.46, riseTotal + 0.42, -0.76);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, stringerLen + 0.08), mats.hardwood);
      rail.position.set(0.46, riseTotal * 0.5 + 0.86, 0);
      rail.rotation.x = stringerAngle;
      group.add(botPost, topPost, rail);
      break;
    }

    case 'fireplace_hearth': {
      // Fieldstone surround + raised hearth + firebox recess + glowing logs + walnut mantle + framed art
      const hearthPad = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.14, 0.86), mats.concreteDark);
      hearthPad.position.set(0, 0.07, -0.22);
      const surround = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.98, 0.54), mats.stone);
      surround.position.set(0, 1.06, -0.44);
      const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.62, 0.18), mats.screenBezel);
      firebox.position.set(0, 0.5, -0.24);
      const embers = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.18, 0.16), mats.warmGlow);
      embers.position.set(0, 0.34, -0.21);
      const logA = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.52, 8), mats.walnutWood);
      logA.rotation.z = Math.PI / 2;
      logA.position.set(0, 0.38, -0.21);
      const mantle = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.11, 0.36), mats.walnutWood);
      mantle.position.set(0, 1.14, -0.24);
      const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.58, 0.05), mats.brass);
      artFrame.position.set(0, 1.62, -0.17);
      const artCanvas = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.48, 0.06), mats.fabricCream);
      artCanvas.position.set(0, 1.62, -0.165);
      group.add(hearthPad, surround, firebox, embers, logA, mantle, artFrame, artCanvas);
      break;
    }

    case 'bathroom_vanity': {
      // Modern freestanding soaking tub + brass floor filler + floating walnut vanity + mirror
      const tubOuter = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.54, 1.48), mats.ceramicPot);
      tubOuter.position.set(-0.46, 0.27, 0.05);
      const tubWater = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 1.3), mats.pondWater);
      tubWater.position.set(-0.46, 0.53, 0.05);
      const tubFiller = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.78, 8), mats.brass);
      tubFiller.position.set(-0.78, 0.39, -0.58);

      const vanity = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.52, 0.56), mats.walnutWood);
      vanity.position.set(0.46, 0.54, -0.45);
      const vanityTop = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.05, 0.6), mats.trimWhite);
      vanityTop.position.set(0.46, 0.82, -0.45);
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.12, 14), mats.ceramicPot);
      basin.position.set(0.46, 0.9, -0.42);
      const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.84, 0.05), mats.screenBezel);
      mirrorFrame.position.set(0.46, 1.48, -0.68);
      const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.74, 0.055), mats.glass);
      mirrorGlass.position.set(0.46, 1.48, -0.675);
      const bathMat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.02, 0.46), mats.fabricSlate);
      bathMat.position.set(0.44, 0.01, 0.25);

      group.add(tubOuter, tubWater, tubFiller, vanity, vanityTop, basin, mirrorFrame, mirrorGlass, bathMat);
      break;
    }

    case 'tv_entertainment': {
      // Walnut media credenza + 65" OLED TV + soundbar + subwoofer + game console
      const credenza = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.36, 0.44), mats.walnutWood);
      credenza.position.set(0, 0.28, -0.45);
      const topShelf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.48), mats.hardwood);
      topShelf.position.set(0, 0.48, -0.45);
      const legGeo = new THREE.CylinderGeometry(0.025, 0.018, 0.1, 8);
      for (const [lx, lz] of [
        [-0.7, -0.62],
        [0.7, -0.62],
        [-0.7, -0.28],
        [0.7, -0.28],
      ]) {
        const leg = new THREE.Mesh(legGeo, mats.rebarSteel);
        leg.position.set(lx, 0.05, lz);
        group.add(leg);
      }
      for (const dx of [-0.46, 0.46]) {
        const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.03), mats.trimWhite);
        drawer.position.set(dx, 0.28, -0.22);
        const pull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.04), mats.brass);
        pull.position.set(dx, 0.32, -0.205);
        group.add(drawer, pull);
      }

      // TV stand & 65" OLED panel
      const tvBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.22), mats.rebarSteel);
      tvBase.position.set(0, 0.515, -0.5);
      const tvNeck = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.05), mats.rebarSteel);
      tvNeck.position.set(0, 0.6, -0.53);
      const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.78, 0.045), mats.screenBezel);
      tvFrame.position.set(0, 1.0, -0.5);
      const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.31, 0.71, 0.05), mats.screenDisplay);
      tvScreen.position.set(0, 1.0, -0.495);

      // Soundbar + floor subwoofer + streaming console
      const soundbar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.075, 0.09), mats.screenBezel);
      soundbar.position.set(0, 0.54, -0.31);
      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.22), mats.trimWhite);
      consoleBox.position.set(-0.56, 0.53, -0.42);
      const consoleLed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.23), mats.ledTeal);
      consoleLed.position.set(-0.56, 0.545, -0.42);
      const sub = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), mats.screenBezel);
      sub.position.set(0.68, 0.17, -0.02);

      group.add(credenza, topShelf, tvBase, tvNeck, tvFrame, tvScreen, soundbar, consoleBox, consoleLed, sub);
      break;
    }

    case 'refrigerator_unit': {
      // Stainless French-door smart refrigerator with bottom freezer & touchscreen
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.84, 0.78), mats.stainless);
      cabinet.position.set(0, 0.94, -0.15);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.72), mats.screenBezel);
      plinth.position.set(0, 0.03, -0.15);

      const doorGeo = new THREE.BoxGeometry(0.455, 1.18, 0.06);
      const leftDoor = new THREE.Mesh(doorGeo, mats.stainless);
      leftDoor.position.set(-0.24, 1.24, 0.26);
      const rightDoor = new THREE.Mesh(doorGeo, mats.stainless);
      rightDoor.position.set(0.24, 1.24, 0.26);
      const freezerDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.93, 0.54, 0.06), mats.stainless);
      freezerDrawer.position.set(0, 0.35, 0.26);

      // Handles
      const handleVGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.64, 8);
      for (const hx of [-0.07, 0.07]) {
        const hv = new THREE.Mesh(handleVGeo, mats.rebarSteel);
        hv.position.set(hx, 1.24, 0.32);
        group.add(hv);
      }
      const handleF = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.68, 8), mats.rebarSteel);
      handleF.rotation.z = Math.PI / 2;
      handleF.position.set(0, 0.52, 0.32);

      // Water/ice dispenser recess on left door + smart touchscreen on right door
      const dispenser = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.04), mats.screenBezel);
      dispenser.position.set(-0.26, 1.24, 0.28);
      const smartPanel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.4, 0.025), mats.screenBezel);
      smartPanel.position.set(0.24, 1.28, 0.295);
      const smartScreen = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.03), mats.screenDisplay);
      smartScreen.position.set(0.24, 1.28, 0.3);

      // Top ventilation louver
      const topVent = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 0.14), mats.screenBezel);
      topVent.position.set(0, 1.89, 0.16);

      group.add(cabinet, plinth, leftDoor, rightDoor, freezerDrawer, handleF, dispenser, smartPanel, smartScreen, topVent);
      break;
    }

    case 'washer_dryer': {
      // Front-load washer & dryer pair on storage pedestals with porthole glass doors
      for (const [idx, ox] of [-0.42, 0.42].entries()) {
        const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.72), mats.concreteDark);
        pedestal.position.set(ox, 0.12, -0.08);
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.94, 0.72), idx === 0 ? mats.trimWhite : mats.stainless);
        body.position.set(ox, 0.71, -0.08);

        const drumRim = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 18), mats.rebarSteel);
        drumRim.rotation.x = Math.PI / 2;
        drumRim.position.set(ox, 0.68, 0.29);
        const drumGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16), mats.glass);
        drumGlass.rotation.x = Math.PI / 2;
        drumGlass.position.set(ox, 0.68, 0.295);
        const drumInner = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 14), mats.screenBezel);
        drumInner.rotation.x = Math.PI / 2;
        drumInner.position.set(ox, 0.68, 0.27);

        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.04), mats.screenBezel);
        panel.position.set(ox, 1.09, 0.28);
        const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.04, 12), mats.stainless);
        dial.rotation.x = Math.PI / 2;
        dial.position.set(ox - 0.14, 1.09, 0.305);
        const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.02), mats.screenDisplay);
        ledBar.position.set(ox + 0.14, 1.09, 0.305);

        group.add(pedestal, body, drumRim, drumGlass, drumInner, panel, dial, ledBar);
      }
      // Laundry basket on top of dryer
      const basket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.38), mats.fabricCream);
      basket.position.set(0.42, 1.29, -0.08);
      group.add(basket);
      break;
    }

    case 'gaming_pc_setup': {
      // Wide studio desk + dual curved monitors + tempered-glass desktop tower + studio speakers + chair
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.055, 0.72), mats.walnutWood);
      desk.position.set(0, 0.74, -0.34);
      const legGeo = new THREE.BoxGeometry(0.055, 0.72, 0.64);
      for (const lx of [-0.72, 0.72]) {
        const leg = new THREE.Mesh(legGeo, mats.screenBezel);
        leg.position.set(lx, 0.36, -0.34);
        group.add(leg);
      }

      // Dual monitors on articulated stand
      const armStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), mats.rebarSteel);
      armStand.position.set(-0.16, 0.87, -0.54);
      const monFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.33, 0.03), mats.screenBezel);
      monFrameL.position.set(-0.42, 1.06, -0.46);
      monFrameL.rotation.y = 0.22;
      const monDispL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.29, 0.035), mats.screenDisplay);
      monDispL.position.set(-0.42, 1.06, -0.455);
      monDispL.rotation.y = 0.22;

      const monFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.33, 0.03), mats.screenBezel);
      monFrameR.position.set(0.11, 1.06, -0.46);
      monFrameR.rotation.y = -0.18;
      const monDispR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.29, 0.035), mats.screenDisplay);
      monDispR.position.set(0.11, 1.06, -0.455);
      monDispR.rotation.y = -0.18;

      // Desktop PC tower on right with glowing LED accent
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.44), mats.screenBezel);
      tower.position.set(0.58, 1.01, -0.36);
      const towerGlow = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.32), mats.ledTeal);
      towerGlow.position.set(0.455, 1.01, -0.36);

      // Keyboard + studio monitor speaker + ergonomic chair
      const kbd = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.15), mats.rebarSteel);
      kbd.position.set(-0.15, 0.78, -0.18);
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.46), mats.fabricSlate);
      chairSeat.position.set(-0.15, 0.46, 0.32);
      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.07), mats.screenBezel);
      chairBack.position.set(-0.15, 0.74, 0.53);
      const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), mats.rebarSteel);
      chairStem.position.set(-0.15, 0.23, 0.32);

      group.add(
        desk,
        armStand,
        monFrameL,
        monDispL,
        monFrameR,
        monDispR,
        tower,
        towerGlow,
        kbd,
        chairSeat,
        chairBack,
        chairStem,
      );
      break;
    }

    case 'espresso_microwave': {
      // Prep cabinet + microwave oven + brushed espresso machine + ceramic cups + toaster
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.84, 0.62), mats.trimWhite);
      cabinet.position.set(0, 0.42, -0.2);
      const counter = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.055, 0.66), mats.walnutWood);
      counter.position.set(0, 0.87, -0.2);

      // Stainless microwave
      const microBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.38), mats.stainless);
      microBody.position.set(-0.42, 1.07, -0.22);
      const microGlass = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.03), mats.screenBezel);
      microGlass.position.set(-0.48, 1.07, -0.025);
      const microLed = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.03), mats.ledTeal);
      microLed.position.set(-0.22, 1.13, -0.025);

      // Espresso machine + cups
      const espBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.32), mats.stainless);
      espBody.position.set(0.16, 1.09, -0.22);
      const espHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.14), mats.screenBezel);
      espHead.position.set(0.16, 1.2, -0.03);
      const cupGeo = new THREE.CylinderGeometry(0.04, 0.032, 0.08, 10);
      for (const cx of [0.1, 0.22]) {
        const cup = new THREE.Mesh(cupGeo, mats.fabricCream);
        cup.position.set(cx, 0.96, -0.01);
        group.add(cup);
      }

      // Chrome toaster on right
      const toaster = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.19, 0.18), mats.stainless);
      toaster.position.set(0.56, 0.99, -0.18);

      group.add(cabinet, counter, microBody, microGlass, microLed, espBody, espHead, toaster);
      break;
    }

    case 'home_server_solar': {
      // Home battery bank + inverter box + smart router/Wi-Fi rack + status panel
      const backboard = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.72, 0.08), mats.concreteDark);
      backboard.position.set(0, 0.88, -0.56);

      // Dual sleek home battery packs
      for (const bx of [-0.42, 0.08]) {
        const batt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.18), mats.trimWhite);
        batt.position.set(bx, 0.84, -0.43);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.72, 0.19), mats.ledTeal);
        strip.position.set(bx - 0.15, 0.84, -0.425);
        group.add(batt, strip);
      }

      // Network / smart server rack on right
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.15, 0.34), mats.screenBezel);
      rack.position.set(0.55, 0.62, -0.35);
      for (let row = 0; row < 3; row++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.03), mats.rebarSteel);
        blade.position.set(0.55, 0.38 + row * 0.28, -0.17);
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.035), mats.screenDisplay);
        led.position.set(0.55, 0.4 + row * 0.28, -0.165);
        group.add(blade, led);
      }

      // Router antennas on top of rack
      const antGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.24, 6);
      for (const ax of [0.44, 0.66]) {
        const ant = new THREE.Mesh(antGeo, mats.screenBezel);
        ant.position.set(ax, 1.31, -0.4);
        group.add(ant);
      }

      group.add(backboard, rack);
      break;
    }

    case 'home_theater_projector': {
      // Acoustic rug + low AVR console + motorized 100" cinema projection screen + dual floorstanding towers
      const rug = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.018, 1.48), mats.fabricSlate);
      rug.position.set(0, 0.009, 0.1);
      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.28, 0.42), mats.walnutWood);
      consoleBox.position.set(0, 0.18, -0.52);
      const avr = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.34), mats.screenBezel);
      avr.position.set(0, 0.38, -0.5);
      const avrLed = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.35), mats.ledTeal);
      avrLed.position.set(0, 0.39, -0.5);

      // Motorized ceiling cassette & wide cinema screen
      const housing = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.1, 0.12), mats.trimWhite);
      housing.position.set(0, 1.72, -0.64);
      const screenBorder = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.96, 0.035), mats.screenBezel);
      screenBorder.position.set(0, 1.18, -0.64);
      const screenCanvas = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.86, 0.042), mats.screenDisplay);
      screenCanvas.position.set(0, 1.18, -0.635);

      // Dual acoustic tower speakers
      for (const sx of [-0.74, 0.74]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.02, 0.28), mats.screenBezel);
        tower.position.set(sx, 0.51, -0.45);
        const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 12), mats.copper);
        woofer.rotation.x = Math.PI / 2;
        woofer.position.set(sx, 0.62, -0.3);
        group.add(tower, woofer);
      }
      // Projector on low coffee stand
      const projStand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.42), mats.walnutWood);
      projStand.position.set(0, 0.22, 0.52);
      const projector = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.26), mats.trimWhite);
      projector.position.set(0, 0.5, 0.52);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12), mats.ledTeal);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0, 0.5, 0.38);

      group.add(rug, consoleBox, avr, avrLed, housing, screenBorder, screenCanvas, projStand, projector, lens);
      break;
    }

    case 'ev_wall_charger': {
      // Rubberized wheel stop + brushed steel charger pedestal + stainless wallbox + teal LED + coiled cable
      const wheelStop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 0.22), mats.concreteDark);
      wheelStop.position.set(0, 0.06, 0.46);
      const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), mats.rebarSteel);
      basePlate.position.set(0, 0.03, -0.45);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.38, 0.14), mats.metalRoof);
      post.position.set(0, 0.72, -0.45);
      const boxBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.2), mats.stainless);
      boxBody.position.set(0, 1.24, -0.38);
      const faceGlass = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.03), mats.screenBezel);
      faceGlass.position.set(0, 1.24, -0.27);
      const statusLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.04), mats.ledTeal);
      statusLed.position.set(0, 1.24, -0.26);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 16), mats.screenBezel);
      coil.position.set(0.28, 1.12, -0.34);
      const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.12), mats.screenBezel);
      nozzle.position.set(0.28, 1.32, -0.32);

      group.add(wheelStop, basePlate, post, boxBody, faceGlass, statusLed, coil, nozzle);
      break;
    }

    case 'potted_fiddle_fig': {
      // Ribbed stoneware ceramic pot + saucer + woody branched trunk + lush fiddle-shaped leaf canopy
      const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.04, 16), mats.brass);
      saucer.position.y = 0.02;
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.44, 16), mats.ceramicPot);
      pot.position.y = 0.25;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.055, 16), mats.ceramicPot);
      rim.position.y = 0.46;
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 14), mats.mulch);
      soil.position.y = 0.455;

      const mainTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.92, 8), mats.walnutWood);
      mainTrunk.position.set(0, 0.88, 0);
      const branchA = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.48, 7), mats.walnutWood);
      branchA.position.set(0.11, 1.24, 0.05);
      branchA.rotation.z = -0.45;
      branchA.rotation.x = 0.2;
      const branchB = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.46, 7), mats.walnutWood);
      branchB.position.set(-0.11, 1.2, -0.06);
      branchB.rotation.z = 0.42;
      branchB.rotation.x = -0.22;

      const leafGeo = new THREE.SphereGeometry(0.22, 10, 8);
      const leafSpecs: Array<[number, number, number, number, number, number, boolean]> = [
        [0, 1.56, 0, 1.05, 0.36, 0.85, true],
        [0.24, 1.44, 0.14, 0.95, 0.32, 0.78, false],
        [-0.22, 1.4, -0.14, 0.95, 0.32, 0.78, true],
        [0.14, 1.26, -0.22, 0.85, 0.3, 0.74, false],
        [-0.18, 1.22, 0.2, 0.85, 0.3, 0.74, true],
        [0.28, 1.12, -0.05, 0.78, 0.28, 0.68, true],
        [-0.26, 1.05, -0.04, 0.78, 0.28, 0.68, false],
        [0.02, 1.02, 0.22, 0.75, 0.26, 0.66, true],
      ];
      for (const [lx, ly, lz, sx, sy, sz, bright] of leafSpecs) {
        const leaf = new THREE.Mesh(leafGeo, bright ? mats.leafLush : mats.shrubGreen);
        leaf.position.set(lx, ly, lz);
        leaf.scale.set(sx, sy, sz);
        leaf.rotation.set(lz * 0.6, lx * 1.4, -lx * 0.5);
        group.add(leaf);
      }

      group.add(saucer, pot, rim, soil, mainTrunk, branchA, branchB);
      break;
    }

    case 'monstera_planter': {
      // Mid-century walnut X-stand + matte cream planter + broad Monstera fronds + companion terracotta fern
      const legGeo = new THREE.BoxGeometry(0.045, 0.42, 0.045);
      for (const [lx, lz] of [
        [-0.36, -0.16],
        [-0.04, -0.16],
        [-0.36, 0.16],
        [-0.04, 0.16],
      ]) {
        const leg = new THREE.Mesh(legGeo, mats.walnutWood);
        leg.position.set(lx, 0.21, lz);
        group.add(leg);
      }
      const crossA = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.05), mats.walnutWood);
      crossA.position.set(-0.2, 0.24, 0);
      const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.38), mats.walnutWood);
      crossB.position.set(-0.2, 0.24, 0);

      const potMain = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.32, 14), mats.ceramicPot);
      potMain.position.set(-0.2, 0.38, 0);
      const soilMain = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 12), mats.mulch);
      soilMain.position.set(-0.2, 0.53, 0);

      const frondGeo = new THREE.SphereGeometry(0.21, 9, 7);
      const stemGeo = new THREE.CylinderGeometry(0.012, 0.016, 0.38, 6);
      const fronds: Array<[number, number, number, number]> = [
        [-0.2, 0.88, 0.0, 0.0],
        [-0.44, 0.8, 0.16, 0.45],
        [0.04, 0.82, 0.14, -0.4],
        [-0.36, 0.76, -0.2, 0.38],
        [-0.04, 0.74, -0.18, -0.35],
        [-0.22, 0.68, 0.24, 0.12],
      ];
      for (const [fx, fy, fz, tilt] of fronds) {
        const stem = new THREE.Mesh(stemGeo, mats.leafLush);
        stem.position.set((fx - 0.2) * 0.5, 0.65, fz * 0.4);
        stem.rotation.z = tilt;
        const frond = new THREE.Mesh(frondGeo, mats.leafLush);
        frond.position.set(fx, fy, fz);
        frond.scale.set(1.05, 0.18, 0.85);
        frond.rotation.set(fz * 0.9, fx, tilt * 0.8);
        group.add(stem, frond);
      }

      // Companion terracotta fern planter beside stand
      const fernPot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.26, 12), mats.terracottaPot);
      fernPot.position.set(0.32, 0.13, 0.16);
      const fernBushGeo = new THREE.IcosahedronGeometry(0.2, 1);
      for (const [bx, by, bz] of [
        [0.32, 0.34, 0.16],
        [0.21, 0.3, 0.2],
        [0.43, 0.3, 0.12],
      ]) {
        const fern = new THREE.Mesh(fernBushGeo, mats.leafOlive);
        fern.position.set(bx, by, bz);
        fern.scale.set(1.0, 0.68, 1.0);
        group.add(fern);
      }

      group.add(crossA, crossB, potMain, soilMain, fernPot);
      break;
    }

    case 'olive_tree_pot': {
      // Wide Mediterranean terracotta urn + sculpted olive trunk + silvery sage foliage puffs
      const urnBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.48, 16), mats.terracottaPot);
      urnBase.position.y = 0.24;
      const urnBelly = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.24, 16), mats.terracottaPot);
      urnBelly.position.y = 0.34;
      const urnRim = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.31, 0.07, 16), mats.terracottaPot);
      urnRim.position.y = 0.5;
      const pebbles = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.03, 14), mats.stone);
      pebbles.position.y = 0.485;

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.86, 8), mats.walnutWood);
      trunk.position.set(0, 0.88, 0);
      trunk.rotation.z = 0.08;
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.034, 0.55, 7), mats.walnutWood);
      b1.position.set(0.12, 1.24, 0.06);
      b1.rotation.z = -0.45;
      const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.48, 7), mats.walnutWood);
      b2.position.set(-0.14, 1.18, -0.05);
      b2.rotation.z = 0.48;

      const puffGeo = new THREE.IcosahedronGeometry(0.28, 1);
      for (const [px, py, pz, s, alt] of [
        [0, 1.62, 0, 1.05, false],
        [0.24, 1.48, 0.14, 0.88, true],
        [-0.25, 1.42, -0.1, 0.85, false],
        [0.12, 1.4, -0.22, 0.78, true],
        [-0.12, 1.36, 0.22, 0.76, false],
      ] as Array<[number, number, number, number, boolean]>) {
        const puff = new THREE.Mesh(puffGeo, alt ? mats.shrubGreen : mats.leafOlive);
        puff.position.set(px, py, pz);
        puff.scale.set(s * 1.15, s * 0.78, s);
        group.add(puff);
      }

      group.add(urnBase, urnBelly, urnRim, pebbles, trunk, b1, b2);
      break;
    }

    case 'flower_garden_bed': {
      // Cedar raised planter box + dark mulch soil + lush green stems + mixed colorful flowers
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.24, 1.22), mats.timberDark);
      frame.position.y = 0.12;
      const cornerGeo = new THREE.BoxGeometry(0.11, 0.28, 0.11);
      for (const [cx, cz] of [
        [-0.84, -0.58],
        [0.84, -0.58],
        [-0.84, 0.58],
        [0.84, 0.58],
      ]) {
        const post = new THREE.Mesh(cornerGeo, mats.walnutWood);
        post.position.set(cx, 0.14, cz);
        group.add(post);
      }
      const bedSoil = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 1.08), mats.mulch);
      bedSoil.position.y = 0.23;
      group.add(frame, bedSoil);

      const tuftGeo = new THREE.IcosahedronGeometry(0.18, 1);
      const bloomGeo = new THREE.SphereGeometry(0.085, 8, 6);
      const petalMats = [mats.petalRose, mats.petalGold, mats.petalLavender];
      const clusters: Array<[number, number, number]> = [
        [-0.55, -0.26, 0],
        [-0.18, -0.22, 1],
        [0.2, -0.26, 2],
        [0.56, -0.22, 0],
        [-0.52, 0.22, 2],
        [-0.14, 0.24, 0],
        [0.24, 0.2, 1],
        [0.58, 0.24, 2],
      ];
      for (const [fx, fz, pIdx] of clusters) {
        const tuft = new THREE.Mesh(tuftGeo, pIdx % 2 === 0 ? mats.leafLush : mats.shrubGreen);
        tuft.position.set(fx, 0.33, fz);
        tuft.scale.set(1.15, 0.72, 1.05);
        group.add(tuft);
        for (const [ox, oy, oz] of [
          [-0.06, 0.44, 0.04],
          [0.07, 0.46, -0.03],
          [0.0, 0.42, -0.07],
        ]) {
          const bloom = new THREE.Mesh(bloomGeo, petalMats[pIdx]);
          bloom.position.set(fx + ox, oy, fz + oz);
          group.add(bloom);
        }
      }
      break;
    }

    case 'japanese_maple': {
      // Natural stone landscape ring + mulch mound + multi-stem sculptural trunk + layered crimson foliage
      const ringGeo = new THREE.CylinderGeometry(0.76, 0.82, 0.1, 14);
      const ring = new THREE.Mesh(ringGeo, mats.stone);
      ring.position.y = 0.05;
      const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.12, 14), mats.mulch);
      mound.position.y = 0.08;

      const trunkMain = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.15, 9), mats.walnutWood);
      trunkMain.position.set(0, 0.64, 0);
      trunkMain.rotation.z = 0.06;

      const limbSpecs: Array<[number, number, number, number, number]> = [
        [0.22, 1.38, 0.12, -0.48, 0.22],
        [-0.24, 1.34, -0.1, 0.52, -0.2],
        [0.04, 1.46, -0.22, -0.12, -0.45],
      ];
      const limbGeo = new THREE.CylinderGeometry(0.036, 0.062, 0.82, 7);
      for (const [lx, ly, lz, rz, rx] of limbSpecs) {
        const limb = new THREE.Mesh(limbGeo, mats.walnutWood);
        limb.position.set(lx, ly, lz);
        limb.rotation.set(rx, 0, rz);
        group.add(limb);
      }

      const cloudGeo = new THREE.IcosahedronGeometry(0.55, 1);
      for (const [cx, cy, cz, sx, sy, sz] of [
        [0, 2.18, 0, 1.45, 0.62, 1.3],
        [0.52, 1.88, 0.24, 1.05, 0.48, 0.98],
        [-0.54, 1.82, -0.18, 1.08, 0.48, 0.96],
        [0.14, 1.76, -0.48, 0.92, 0.44, 0.88],
        [-0.18, 1.96, 0.42, 0.94, 0.44, 0.86],
      ]) {
        const cloud = new THREE.Mesh(cloudGeo, mats.leafMaple);
        cloud.position.set(cx, cy, cz);
        cloud.scale.set(sx, sy, sz);
        group.add(cloud);
      }

      group.add(ring, mound, trunkMain);
      break;
    }

    case 'cypress_hedge': {
      // Cedar landscape edging + mulch bed + 3 sculpted evergreen boxwood/cypress crowns + 2 solar path lights
      const border = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.08, 0.74), mats.timberDark);
      border.position.y = 0.04;
      const mulchBed = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.06, 0.62), mats.mulch);
      mulchBed.position.y = 0.07;
      group.add(border, mulchBed);

      const hedgeGeo = new THREE.BoxGeometry(0.54, 0.82, 0.48);
      const crownGeo = new THREE.IcosahedronGeometry(0.28, 1);
      for (const [idx, hx] of [-0.56, 0, 0.56].entries()) {
        const hedgeBlock = new THREE.Mesh(hedgeGeo, idx === 1 ? mats.leafLush : mats.shrubGreen);
        hedgeBlock.position.set(hx, 0.5, -0.02);
        const topCrown = new THREE.Mesh(crownGeo, mats.leafLush);
        topCrown.position.set(hx, 0.92, -0.02);
        topCrown.scale.set(1.05, 0.55, 0.95);
        group.add(hedgeBlock, topCrown);
      }

      // 2 bronze low-voltage landscape bollards on front border
      const bollardPostGeo = new THREE.CylinderGeometry(0.022, 0.026, 0.28, 8);
      const bollardCapGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.06, 8);
      for (const bx of [-0.62, 0.62]) {
        const post = new THREE.Mesh(bollardPostGeo, mats.metalRoof);
        post.position.set(bx, 0.22, 0.34);
        const glow = new THREE.Mesh(bollardCapGeo, mats.warmGlow);
        glow.position.set(bx, 0.38, 0.34);
      group.add(post, glow);
      }
      break;
    }

    case 'bamboo_planter': {
      // Dark slate trough planter + brass accent + river pebbles + 6 segmented bamboo culms & feathery foliage
      const trough = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.44, 0.56), mats.concreteDark);
      trough.position.y = 0.22;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.58), mats.brass);
      trim.position.y = 0.42;
      const pebbles = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.44), mats.ceramicPot);
      pebbles.position.y = 0.44;
      group.add(trough, trim, pebbles);

      const culmGeo = new THREE.CylinderGeometry(0.032, 0.04, 1.48, 8);
      const leafGeo = new THREE.IcosahedronGeometry(0.24, 1);
      for (const [cx, cz, hScale] of [
        [-0.5, -0.06, 0.92],
        [-0.25, 0.08, 1.06],
        [0, -0.05, 1.12],
        [0.24, 0.07, 0.98],
        [0.48, -0.04, 0.88],
      ]) {
        const culm = new THREE.Mesh(culmGeo, mats.leafOlive);
        culm.position.set(cx, 0.44 + 0.72 * hScale, cz);
        culm.scale.y = hScale;
        const foliage = new THREE.Mesh(leafGeo, mats.leafLush);
        foliage.position.set(cx, 0.44 + 1.38 * hScale, cz);
        foliage.scale.set(1.25, 0.65, 1.05);
        group.add(culm, foliage);
      }
      break;
    }

    case 'koi_water_garden': {
      // Natural river boulder rim + dark stone basin + aqua pond water + lily pads + koi + stone lantern
      const basinBase = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.92, 0.14, 16), mats.screenBezel);
      basinBase.position.y = 0.07;
      const water = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 16), mats.pondWater);
      water.position.y = 0.12;
      group.add(basinBase, water);

      const rockGeo = new THREE.IcosahedronGeometry(0.21, 1);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const rock = new THREE.Mesh(rockGeo, i % 2 === 0 ? mats.stone : mats.concreteDark);
        rock.position.set(Math.cos(ang) * 0.82, 0.15, Math.sin(ang) * 0.82);
        rock.scale.set(1.15, 0.65 + (i % 3) * 0.15, 0.95);
        rock.rotation.y = ang;
        group.add(rock);
      }

      // Floating lily pads + lotus blooms + koi
      const padGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.02, 12);
      const bloomGeo = new THREE.SphereGeometry(0.055, 8, 6);
      for (const [lx, lz, hasBloom] of [
        [-0.28, 0.22, true],
        [0.32, -0.18, true],
        [-0.12, -0.38, false],
        [0.24, 0.34, false],
      ] as Array<[number, number, boolean]>) {
        const pad = new THREE.Mesh(padGeo, mats.leafLush);
        pad.position.set(lx, 0.17, lz);
        group.add(pad);
        if (hasBloom) {
          const lotus = new THREE.Mesh(bloomGeo, mats.petalRose);
          lotus.position.set(lx, 0.21, lz);
          group.add(lotus);
        }
      }
      const koiPivots: THREE.Group[] = [];
      for (const [radius, startAngle, dir] of [
        [0.24, 0.5, 1],
        [0.48, 2.4, -1],
      ] as Array<[number, number, number]>) {
        const koiPivot = new THREE.Group();
        koiPivot.position.set(0, 0.145, 0);
        koiPivot.rotation.y = startAngle;
        const koi = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.065), mats.petalGold);
        koi.position.set(radius, 0, 0);
        koi.rotation.y = dir >= 0 ? -Math.PI / 2 : Math.PI / 2;
        const koiTail = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.032, 0.08), mats.terracottaPot);
        koiTail.position.set(-0.1, 0, 0);
        koi.add(koiTail);
        koiPivot.add(koi);
        group.add(koiPivot);
        koiPivots.push(koiPivot);
      }
      group.userData.animalAnim = { kind: 'koi', fish: koiPivots };

      // Traditional Japanese Toro stone garden lantern on perimeter
      const lanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.34, 6), mats.stone);
      lanBase.position.set(-0.68, 0.32, -0.52);
      const lanGlow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), mats.warmGlow);
      lanGlow.position.set(-0.68, 0.54, -0.52);
      const lanRoof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 6), mats.stone);
      lanRoof.position.set(-0.68, 0.68, -0.52);
      group.add(lanBase, lanGlow, lanRoof);
      break;
    }

    case 'golden_retriever': {
      // Cedar doghouse + stainless water bowl + sitting/standing Golden Retriever with wagging tail
      const dhBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.94), mats.timberDark);
      dhBase.position.set(-0.34, 0.04, -0.18);
      const dhBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.82), mats.timber);
      dhBody.position.set(-0.34, 0.36, -0.18);
      const dhDoorVoid = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.06), mats.screenBezel);
      dhDoorVoid.position.set(-0.34, 0.28, 0.22);
      const dhTrim = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.46, 0.04), mats.trimWhite);
      dhTrim.position.set(-0.34, 0.29, 0.205);
      const roofGeo = new THREE.BoxGeometry(0.56, 0.07, 0.96);
      const roofL = new THREE.Mesh(roofGeo, mats.shingle);
      roofL.position.set(-0.54, 0.72, -0.18);
      roofL.rotation.z = 0.54;
      const roofR = new THREE.Mesh(roofGeo, mats.shingle);
      roofR.position.set(-0.14, 0.72, -0.18);
      roofR.rotation.z = -0.54;
      group.add(dhBase, dhBody, dhTrim, dhDoorVoid, roofL, roofR);

      // Stainless bowl with water + kibble bowl
      const bowlRing = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.09, 14), mats.stainless);
      bowlRing.position.set(0.46, 0.045, 0.42);
      const bowlWater = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 12), mats.pondWater);
      bowlWater.position.set(0.46, 0.082, 0.42);
      group.add(bowlRing, bowlWater);

      // Golden Retriever pup
      const dog = new THREE.Group();
      dog.position.set(0.32, 0, 0.06);
      dog.rotation.y = -0.25;

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.5), mats.furGolden);
      torso.position.set(0, 0.28, 0);
      const chest = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), mats.furWhite);
      chest.position.set(0, 0.3, 0.2);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.13, 0.05, 12), mats.featherRed);
      collar.position.set(0, 0.38, 0.2);
      const tag = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), mats.brass);
      tag.position.set(0, 0.35, 0.32);
      dog.add(torso, chest, collar, tag);

      const legGeo = new THREE.CylinderGeometry(0.045, 0.038, 0.22, 8);
      for (const [lx, lz] of [
        [-0.09, 0.17],
        [0.09, 0.17],
        [-0.09, -0.17],
        [0.09, -0.17],
      ]) {
        const leg = new THREE.Mesh(legGeo, mats.furGolden);
        leg.position.set(lx, 0.11, lz);
        dog.add(leg);
      }

      const headPivot = new THREE.Group();
      headPivot.position.set(0, 0.42, 0.22);
      const skull = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.24), mats.furGolden);
      skull.position.set(0, 0.06, 0.04);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.16), mats.furGolden);
      snout.position.set(0, 0.02, 0.18);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), mats.petNose);
      nose.position.set(0, 0.055, 0.255);
      const eyeGeo = new THREE.SphereGeometry(0.02, 6, 6);
      for (const ex of [-0.06, 0.06]) {
        const eye = new THREE.Mesh(eyeGeo, mats.petNose);
        eye.position.set(ex, 0.1, 0.155);
        const ear = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.09), mats.timberDark);
        ear.position.set(ex * 1.9, 0.05, 0.02);
        ear.rotation.z = ex < 0 ? 0.22 : -0.22;
        headPivot.add(eye, ear);
      }
      headPivot.add(skull, snout, nose);
      dog.add(headPivot);

      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.36, -0.24);
      const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.04, 0.28, 8), mats.furGolden);
      tailMesh.position.set(0, 0.11, -0.09);
      tailMesh.rotation.x = -0.68;
      tailPivot.add(tailMesh);
      dog.add(tailPivot);

      group.add(dog);
      group.userData.animalAnim = { kind: 'dog', tailPivot, headPivot };
      break;
    }

    case 'tabby_cat_tree': {
      // Plush multi-tier cat tree + resting/swaying tabby cat on top perch
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.84), mats.fabricCream);
      base.position.y = 0.04;
      const cubby = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.46), mats.walnutWood);
      cubby.position.set(-0.14, 0.26, -0.1);
      const cubbyHole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), mats.screenBezel);
      cubbyHole.rotation.x = Math.PI / 2;
      cubbyHole.position.set(-0.14, 0.26, 0.12);

      const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.62, 10), mats.timber);
      post1.position.set(0.2, 0.39, 0.16);
      const midPerch = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.4), mats.fabricCream);
      midPerch.position.set(0.18, 0.72, 0.12);
      const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.56, 10), mats.timber);
      post2.position.set(-0.14, 0.72, -0.1);
      const topBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.1, 16), mats.fabricCream);
      topBasket.position.set(-0.14, 1.05, -0.1);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mats.petalRose);
      pom.position.set(0.26, 0.56, 0.28);
      group.add(base, cubby, cubbyHole, post1, midPerch, post2, topBasket, pom);

      // Orange Tabby cat perched on top basket
      const cat = new THREE.Group();
      cat.position.set(-0.14, 1.1, -0.1);
      cat.rotation.y = 0.3;

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.32), mats.furTabby);
      body.position.set(0, 0.08, 0);
      const chestPatch = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mats.furWhite);
      chestPatch.position.set(0, 0.08, 0.13);
      cat.add(body, chestPatch);

      const headPivot = new THREE.Group();
      headPivot.position.set(0, 0.18, 0.14);
      const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), mats.furTabby);
      const earGeo = new THREE.ConeGeometry(0.036, 0.07, 4);
      const earL = new THREE.Mesh(earGeo, mats.furTabby);
      earL.position.set(-0.055, 0.095, 0);
      const earR = new THREE.Mesh(earGeo, mats.furTabby);
      earR.position.set(0.055, 0.095, 0);
      const catNose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), mats.petalRose);
      catNose.position.set(0, -0.01, 0.098);
      const eyeGeo = new THREE.SphereGeometry(0.014, 6, 6);
      for (const ex of [-0.04, 0.04]) {
        const eye = new THREE.Mesh(eyeGeo, mats.petNose);
        eye.position.set(ex, 0.02, 0.088);
        headPivot.add(eye);
      }
      headPivot.add(catHead, earL, earR, catNose);
      cat.add(headPivot);

      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.1, -0.15);
      const catTail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.28, 8), mats.furTabby);
      catTail.position.set(0, 0.12, -0.05);
      catTail.rotation.x = -0.35;
      tailPivot.add(catTail);
      cat.add(tailPivot);

      group.add(cat);
      group.userData.animalAnim = { kind: 'cat', tailPivot, headPivot };
      break;
    }

    case 'aquarium_fish_tank': {
      // Walnut cabinet stand + glowing reef glass tank + coral + 3 animated tropical fish
      const stand = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.66, 0.56), mats.walnutWood);
      stand.position.y = 0.33;
      const trimBot = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 0.54), mats.screenBezel);
      trimBot.position.y = 0.685;
      const trimTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.54), mats.screenBezel);
      trimTop.position.y = 1.36;
      const hoodLight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.24), mats.screenDisplay);
      hoodLight.position.y = 1.325;
      const sand = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 0.44), mats.fabricCream);
      sand.position.y = 0.74;
      const waterBack = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.56, 0.04), mats.screenDisplay);
      waterBack.position.set(0, 1.04, -0.2);
      const tankWater = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.58, 0.46), mats.pondWater);
      tankWater.position.y = 1.03;
      const glassOuter = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.62, 0.5), mats.glass);
      glassOuter.position.y = 1.03;
      group.add(stand, trimBot, trimTop, hoodLight, sand, waterBack, tankWater, glassOuter);

      // Brass cabinet knobs
      const knobGeo = new THREE.SphereGeometry(0.02, 8, 8);
      for (const kx of [-0.08, 0.08]) {
        const knob = new THREE.Mesh(knobGeo, mats.brass);
        knob.position.set(kx, 0.52, 0.29);
        group.add(knob);
      }

      // Coral & sea grass
      const rock1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), mats.stone);
      rock1.position.set(-0.42, 0.81, 0);
      const coralRose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), mats.petalRose);
      coralRose.position.set(-0.34, 0.88, 0.04);
      const coralGold = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 6), mats.petalGold);
      coralGold.position.set(0.38, 0.84, -0.05);
      const kelpGeo = new THREE.BoxGeometry(0.03, 0.28, 0.02);
      for (const kx of [-0.15, 0.22, 0.48]) {
        const kelp = new THREE.Mesh(kelpGeo, mats.leafLush);
        kelp.position.set(kx, 0.89, -0.08);
        kelp.rotation.z = kx * 0.2;
        group.add(kelp);
      }
      group.add(rock1, coralRose, coralGold);

      // 3 swimming reef fish pivots
      const makeFish = (bodyMat: THREE.MeshStandardMaterial, x: number, y: number, z: number) => {
        const fp = new THREE.Group();
        fp.position.set(x, y, z);
        const fBody = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), bodyMat);
        fBody.scale.set(1.4, 0.85, 0.55);
        const fTail = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.06, 4), bodyMat);
        fTail.rotation.z = -Math.PI / 2;
        fTail.position.x = -0.075;
        fp.add(fBody, fTail);
        group.add(fp);
        return fp;
      };
      const fish1 = makeFish(mats.petalRose, -0.25, 1.05, 0.06);
      const fish2 = makeFish(mats.petalGold, 0.2, 1.15, -0.04);
      const fish3 = makeFish(mats.plumageBlue, 0.0, 0.94, 0.08);
      group.userData.animalAnim = { kind: 'aquarium', fish: [fish1, fish2, fish3] };
      break;
    }

    case 'backyard_chicken_coop': {
      // Raised cedar chicken coop + shingled roof + wire run + ramp + 3 pecking hens
      const coopHouse = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.66, 0.88), mats.timber);
      coopHouse.position.set(-0.42, 0.72, -0.1);
      const legGeo = new THREE.BoxGeometry(0.08, 0.42, 0.08);
      for (const [lx, lz] of [
        [-0.74, -0.48],
        [-0.1, -0.48],
        [-0.74, 0.28],
        [-0.1, 0.28],
      ]) {
        const leg = new THREE.Mesh(legGeo, mats.timberDark);
        leg.position.set(lx, 0.21, lz);
        group.add(leg);
      }
      const coopRoofL = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.07, 1.02), mats.shingle);
      coopRoofL.position.set(-0.61, 1.14, -0.1);
      coopRoofL.rotation.z = 0.5;
      const coopRoofR = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.07, 1.02), mats.shingle);
      coopRoofR.position.set(-0.23, 1.14, -0.1);
      coopRoofR.rotation.z = -0.5;
      const nestBox = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.5), mats.timberDark);
      nestBox.position.set(-0.88, 0.6, -0.1);

      // Run bedding + corner posts + rails
      const runMulch = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 1.16), mats.mulch);
      runMulch.position.set(0.32, 0.025, 0.02);
      const postGeo = new THREE.BoxGeometry(0.06, 0.68, 0.06);
      for (const [px, pz] of [
        [0.78, -0.52],
        [0.78, 0.56],
        [-0.08, 0.56],
      ]) {
        const post = new THREE.Mesh(postGeo, mats.timberDark);
        post.position.set(px, 0.34, pz);
        group.add(post);
      }
      const topRailE = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.12), mats.timber);
      topRailE.position.set(0.78, 0.66, 0.02);
      const topRailS = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.05), mats.timber);
      topRailS.position.set(0.35, 0.66, 0.56);
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.24), mats.timber);
      ramp.position.set(0.06, 0.22, 0.06);
      ramp.rotation.z = -0.58;
      group.add(coopHouse, coopRoofL, coopRoofR, nestBox, runMulch, topRailE, topRailS, ramp);

      const makeHen = (bodyMat: THREE.MeshStandardMaterial, hx: number, hz: number, rotY: number) => {
        const hen = new THREE.Group();
        hen.position.set(hx, 0.05, hz);
        hen.rotation.y = rotY;
        const hBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bodyMat);
        hBody.scale.set(1.0, 0.9, 1.3);
        hBody.position.set(0, 0.14, 0);
        const tailF = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.11, 5), bodyMat);
        tailF.position.set(0, 0.2, -0.14);
        tailF.rotation.x = -0.6;
        const headP = new THREE.Group();
        headP.position.set(0, 0.21, 0.11);
        const hHead = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), bodyMat);
        hHead.position.set(0, 0.04, 0.02);
        const comb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.045, 0.055), mats.featherRed);
        comb.position.set(0, 0.1, 0.02);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 4), mats.petalGold);
        beak.rotation.x = Math.PI / 2;
        beak.position.set(0, 0.035, 0.085);
        headP.add(hHead, comb, beak);
        hen.add(hBody, tailF, headP);
        group.add(hen);
        return headP;
      };
      const hen1 = makeHen(mats.furWhite, 0.42, 0.22, -0.5);
      const hen2 = makeHen(mats.featherRed, 0.56, -0.24, 2.2);
      const hen3 = makeHen(mats.furWhite, 0.16, 0.36, 0.9);
      group.userData.animalAnim = { kind: 'coop', birds: [hen1, hen2, hen3] };
      break;
    }

    case 'songbird_bath_feeder': {
      // Stone patio pad + carved stone birdbath + timber seed feeder + 3 perched songbirds
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.8, 0.05, 18), mats.stone);
      pad.position.set(-0.08, 0.025, 0.05);
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.68, 12), mats.stone);
      pedestal.position.set(-0.22, 0.38, 0.08);
      const basinRim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.2, 0.14, 16), mats.stone);
      basinRim.position.set(-0.22, 0.76, 0.08);
      const bathWater = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.025, 16), mats.pondWater);
      bathWater.position.set(-0.22, 0.825, 0.08);

      // Cedar hanging post feeder
      const fPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.38, 0.09), mats.timberDark);
      fPost.position.set(0.46, 0.69, -0.22);
      const fArm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.06), mats.timberDark);
      fArm.position.set(0.34, 1.34, -0.22);
      const fTray = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.26), mats.timber);
      fTray.position.set(0.24, 1.05, -0.22);
      const fSeed = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.16, 8), mats.petalGold);
      fSeed.position.set(0.24, 1.15, -0.22);
      const fRoof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 4), mats.shingle);
      fRoof.rotation.y = Math.PI / 4;
      fRoof.position.set(0.24, 1.28, -0.22);
      group.add(pad, pedestal, basinRim, bathWater, fPost, fArm, fTray, fSeed, fRoof);

      const makeSongbird = (mat: THREE.MeshStandardMaterial, x: number, y: number, z: number, rotY: number) => {
        const bp = new THREE.Group();
        bp.position.set(x, y, z);
        bp.rotation.y = rotY;
        const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), mat);
        bBody.scale.set(0.9, 0.9, 1.3);
        bBody.position.y = 0.045;
        const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), mat);
        bHead.position.set(0, 0.08, 0.045);
        const bBeak = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.038, 4), mats.petalGold);
        bBeak.rotation.x = Math.PI / 2;
        bBeak.position.set(0, 0.08, 0.088);
        const bTail = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.015, 0.08), mat);
        bTail.position.set(0, 0.055, -0.075);
        bTail.rotation.x = 0.35;
        bp.add(bBody, bHead, bBeak, bTail);
        group.add(bp);
        return bp;
      };
      const bird1 = makeSongbird(mats.plumageBlue, -0.52, 0.83, 0.16, 1.1);
      const bird2 = makeSongbird(mats.petalGold, 0.04, 0.83, 0.24, -0.9);
      const bird3 = makeSongbird(mats.featherRed, 0.14, 1.07, -0.14, 0.4);
      group.userData.animalAnim = { kind: 'birdbath', birds: [bird1, bird2, bird3] };
      break;
    }

    case 'cottontail_bunny_hutch': {
      // Raised cedar bunny hutch + clover & carrot patch + 2 hopping rabbits
      const hutchBox = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.52, 0.62), mats.timber);
      hutchBox.position.set(-0.08, 0.62, -0.28);
      const hMeshFront = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.04), mats.screenBezel);
      hMeshFront.position.set(0.14, 0.62, 0.03);
      const hDoorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.03), mats.trimWhite);
      hDoorTrim.position.set(0.14, 0.62, 0.015);
      const hRoof = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.07, 0.74), mats.shingle);
      hRoof.position.set(-0.08, 0.92, -0.28);
      hRoof.rotation.x = 0.14;
      const hLegGeo = new THREE.BoxGeometry(0.07, 0.38, 0.07);
      for (const [lx, lz] of [
        [-0.6, -0.54],
        [0.44, -0.54],
        [-0.6, -0.02],
        [0.44, -0.02],
      ]) {
        const leg = new THREE.Mesh(hLegGeo, mats.timberDark);
        leg.position.set(lx, 0.19, lz);
        group.add(leg);
      }
      // Garden grass/clover bed + carrots
      const cloverBed = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 0.66), mats.shrubGreen);
      cloverBed.position.set(0.02, 0.03, 0.34);
      for (const cx of [-0.42, -0.28]) {
        const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 6), mats.petalGold);
        carrot.rotation.x = Math.PI;
        carrot.position.set(cx, 0.09, 0.46);
        const tops = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 5), mats.leafLush);
        tops.position.set(cx, 0.16, 0.46);
        group.add(carrot, tops);
      }
      group.add(hutchBox, hDoorTrim, hMeshFront, hRoof, cloverBed);

      const makeBunny = (mat: THREE.MeshStandardMaterial, x: number, z: number, rotY: number) => {
        const bp = new THREE.Group();
        bp.position.set(x, 0.06, z);
        bp.rotation.y = rotY;
        const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 10), mat);
        bBody.scale.set(0.9, 0.9, 1.25);
        bBody.position.y = 0.09;
        const cTail = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mats.furWhite);
        cTail.position.set(0, 0.09, -0.13);
        const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), mat);
        bHead.position.set(0, 0.17, 0.11);
        const earGeo = new THREE.BoxGeometry(0.028, 0.14, 0.04);
        const earL = new THREE.Mesh(earGeo, mat);
        earL.position.set(-0.034, 0.27, 0.09);
        earL.rotation.z = 0.14;
        const earR = new THREE.Mesh(earGeo, mat);
        earR.position.set(0.034, 0.27, 0.09);
        earR.rotation.z = -0.14;
        const bNose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), mats.petalRose);
        bNose.position.set(0, 0.165, 0.185);
        bp.add(bBody, cTail, bHead, earL, earR, bNose);
        group.add(bp);
        return bp;
      };
      const bunny1 = makeBunny(mats.furWhite, 0.08, 0.34, -0.3);
      const bunny2 = makeBunny(mats.furGolden, 0.38, 0.42, -0.9);
      group.userData.animalAnim = { kind: 'bunny', bunnies: [bunny1, bunny2] };
      break;
    }

    case 'cobble_street': {
      // Fitted cobblestone street / plaza tile with granite curb edge strips
      const paver = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 1.98), mats.cobble);
      paver.position.y = 0.04;
      const curbN = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.09, 0.08), mats.concrete);
      curbN.position.set(0, 0.045, -0.96);
      const curbS = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.09, 0.08), mats.concrete);
      curbS.position.set(0, 0.045, 0.96);
      group.add(paver, curbN, curbS);
      break;
    }

    case 'village_lamp_bench': {
      // Cast-iron glowing village streetlamp + slatted oak park bench + flagstone apron
      const pad = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.06, 1.25), mats.stone);
      pad.position.set(0, 0.03, 0.05);
      const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.38, 10), mats.screenBezel);
      lBase.position.set(-0.62, 0.25, -0.3);
      const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 2.75, 10), mats.screenBezel);
      lPole.position.set(-0.62, 1.62, -0.3);
      const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.05), mats.screenBezel);
      lArm.position.set(-0.5, 2.95, -0.3);
      const lGlobe = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.28, 6), mats.warmGlow);
      lGlobe.position.set(-0.38, 2.76, -0.3);
      const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.14, 6), mats.screenBezel);
      lCap.position.set(-0.38, 2.96, -0.3);

      // Slatted oak & iron park bench
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.07, 0.44), mats.oakDoor);
      seat.position.set(0.24, 0.46, 0.08);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.36, 0.06), mats.oakDoor);
      back.position.set(0.24, 0.72, -0.14);
      back.rotation.x = -0.14;
      for (const lx of [-0.22, 0.7]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.4), mats.screenBezel);
        leg.position.set(lx, 0.24, 0.08);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.18, 0.42), mats.screenBezel);
        arm.position.set(lx, 0.56, 0.06);
        group.add(leg, arm);
      }
      group.add(pad, lBase, lPole, lArm, lGlobe, lCap, seat, back);
      break;
    }

    case 'plaza_fountain': {
      // Octagonal tiered stone town fountain with shimmering water basins & rising jet
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.1, 8), mats.stone);
      plinth.position.y = 0.05;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.36, 8), mats.concrete);
      rim.position.y = 0.28;
      const lowerWater = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 16), mats.pondWater);
      lowerWater.position.y = 0.44;
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.92, 12), mats.stone);
      column.position.y = 0.82;
      const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.22, 0.18, 12), mats.concrete);
      upperBowl.position.y = 1.28;
      const upperWater = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.04, 14), mats.pondWater);
      upperWater.position.y = 1.36;
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), mats.brass);
      finial.position.y = 1.54;

      const jetGroup = new THREE.Group();
      jetGroup.position.y = 1.42;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.09, 0.46, 8), mats.glass);
      spire.position.y = 0.22;
      const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.024, 6, 14), mats.pondWater);
      crownRing.rotation.x = Math.PI / 2;
      crownRing.position.y = 0.08;
      jetGroup.add(spire, crownRing);

      group.add(plinth, rim, lowerWater, column, upperBowl, upperWater, finial, jetGroup);
      group.userData.animalAnim = { kind: 'fountain', jet: jetGroup };
      break;
    }

    case 'market_stall': {
      // Open-air wooden farmer's market stall with striped terracotta/cream canopy & produce crates
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.07, 1.48), mats.timberDark);
      deck.position.y = 0.035;
      const counter = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.78, 0.62), mats.timber);
      counter.position.set(0, 0.46, 0.14);
      const postGeo = new THREE.BoxGeometry(0.09, 2.05, 0.09);
      for (const [px, pz] of [
        [-0.82, -0.58],
        [0.82, -0.58],
        [-0.82, 0.56],
        [0.82, 0.56],
      ]) {
        const post = new THREE.Mesh(postGeo, mats.timberDark);
        post.position.set(px, 1.06, pz);
        group.add(post);
      }

      // Striped awning roof (5 alternating panels)
      for (let i = 0; i < 5; i++) {
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.37, 0.07, 1.46),
          i % 2 === 0 ? mats.sidingTerracotta : mats.fabricCream,
        );
        stripe.position.set(-0.74 + i * 0.37, 2.16, 0.02);
        stripe.rotation.x = 0.24;
        group.add(stripe);
      }

      // Produce crates with apples, citrus & greenery
      const crateGeo = new THREE.BoxGeometry(0.44, 0.18, 0.38);
      const itemMats = [mats.featherRed, mats.petalGold, mats.leafLush];
      for (let c = 0; c < 3; c++) {
        const cx = -0.52 + c * 0.52;
        const crate = new THREE.Mesh(crateGeo, mats.oakDoor);
        crate.position.set(cx, 0.94, 0.14);
        group.add(crate);
        for (let b = 0; b < 3; b++) {
          const item = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), itemMats[c]);
          item.position.set(cx + (b - 1) * 0.11, 1.05, 0.14 + (b % 2) * 0.07);
          group.add(item);
        }
      }

      const sign = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 0.06), mats.screenBezel);
      sign.position.set(0, 1.72, 0.56);
      group.add(deck, counter, sign);
      break;
    }

    case 'bakery_cafe': {
      // Complete 1-bay boutique brick café & bakery with warm lit display window, awning & sidewalk bistro
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.16, 1.96), mats.concrete);
      plinth.position.y = 0.08;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.76, 2.32, 1.38), mats.brick);
      body.position.set(0, 1.32, -0.2);
      const shopWindow = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.06, 0.08), mats.warmGlow);
      shopWindow.position.set(-0.28, 1.15, 0.49);
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.16, 0.06), mats.trimWhite);
      winFrame.position.set(-0.28, 1.15, 0.47);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.72, 0.08), mats.oakDoor);
      door.position.set(0.48, 1.02, 0.49);
      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.85, 0.1), mats.warmGlow);
      doorGlass.position.set(0.48, 1.36, 0.49);

      // Striped bakery awning + sign board
      for (let i = 0; i < 4; i++) {
        const aw = new THREE.Mesh(
          new THREE.BoxGeometry(0.44, 0.07, 0.62),
          i % 2 === 0 ? mats.featherRed : mats.fabricCream,
        );
        aw.position.set(-0.66 + i * 0.44, 1.96, 0.68);
        aw.rotation.x = 0.42;
        group.add(aw);
      }
      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.3, 0.08), mats.walnutWood);
      signBoard.position.set(0, 2.26, 0.52);

      // Pitched slate roof + brick chimney
      const roofL = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 1.62), mats.shingleSlate);
      roofL.position.set(-0.46, 2.72, -0.2);
      roofL.rotation.z = 0.48;
      const roofR = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 1.62), mats.shingleSlate);
      roofR.position.set(0.46, 2.72, -0.2);
      roofR.rotation.z = -0.48;
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.32), mats.brick);
      chimney.position.set(-0.55, 2.95, -0.55);

      // Sidewalk bistro table + 2 chairs
      const bTableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12), mats.trimWhite);
      bTableTop.position.set(-0.42, 0.68, 0.78);
      const bTableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.52, 8), mats.screenBezel);
      bTableLeg.position.set(-0.42, 0.42, 0.78);
      for (const cx of [-0.74, -0.1]) {
        const chair = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.42, 8), mats.sidingTerracotta);
        chair.position.set(cx, 0.37, 0.78);
        group.add(chair);
      }

      group.add(
        plinth,
        body,
        winFrame,
        shopWindow,
        door,
        doorGlass,
        signBoard,
        roofL,
        roofR,
        chimney,
        bTableTop,
        bTableLeg,
      );
      break;
    }

    case 'clock_tower': {
      // Iconic 6.2m Village Clocktower spire with stone base, brick shaft, 4 lit clock faces & brass vane
      const stoneBase = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.45, 1.88), mats.stone);
      stoneBase.position.y = 0.725;
      const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.16, 1.96), mats.concrete);
      plinthTrim.position.y = 1.48;
      const archway = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.1, 1.92), mats.oakDoor);
      archway.position.y = 0.55;

      const brickShaft = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.35, 1.48), mats.brick);
      brickShaft.position.y = 2.72;
      const belfry = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.15, 1.58), mats.siding);
      belfry.position.y = 4.35;

      // 4 illuminated clock dials on each side of the belfry
      const dialGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.08, 18);
      const rimGeo = new THREE.TorusGeometry(0.43, 0.045, 8, 18);
      const clockHands: THREE.Group[] = [];
      const sides: Array<[number, number, number]> = [
        [0, 0.81, 0],
        [0, -0.81, Math.PI],
        [0.81, 0, Math.PI / 2],
        [-0.81, 0, -Math.PI / 2],
      ];
      for (const [sx, sz, ry] of sides) {
        const dialHolder = new THREE.Group();
        dialHolder.position.set(sx, 4.36, sz);
        dialHolder.rotation.y = ry;
        const dial = new THREE.Mesh(dialGeo, mats.warmGlow);
        dial.rotation.x = Math.PI / 2;
        const bezel = new THREE.Mesh(rimGeo, mats.brass);
        const handPivot = new THREE.Group();
        handPivot.position.z = 0.05;
        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.3, 0.025), mats.screenBezel);
        hand.position.y = 0.13;
        handPivot.add(hand);
        dialHolder.add(dial, bezel, handPivot);
        group.add(dialHolder);
        clockHands.push(handPivot);
      }

      const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.16, 1.78), mats.trimWhite);
      cornice.position.y = 4.96;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.12, 1.55, 4), mats.shingleSlate);
      spire.rotation.y = Math.PI / 4;
      spire.position.y = 5.8;
      const finialRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.55, 6), mats.brass);
      finialRod.position.y = 6.72;
      const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mats.brass);
      finialBall.position.y = 6.94;

      group.add(stoneBase, plinthTrim, archway, brickShaft, belfry, cornice, spire, finialRod, finialBall);
      group.userData.animalAnim = { kind: 'clock', hands: clockHands };
      break;
    }

    case 'village_gazebo': {
      // Octagonal park gazebo / bandstand with stone plinth, 8 timber posts, railing, cupola & warm lantern
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.0, 0.24, 8), mats.stone);
      base.position.y = 0.12;
      const floorDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 8), mats.hardwood);
      floorDeck.position.y = 0.26;
      const postGeo = new THREE.BoxGeometry(0.09, 1.88, 0.09);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = Math.cos(ang) * 0.8;
        const pz = Math.sin(ang) * 0.8;
        const post = new THREE.Mesh(postGeo, mats.trimWhite);
        post.position.set(px, 1.2, pz);
        group.add(post);
        if (i !== 0) {
          // Railing segments on 7 of 8 sides (open front step)
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.06), mats.trimWhite);
          const midAng = ang + Math.PI / 8;
          rail.position.set(Math.cos(midAng) * 0.77, 0.82, Math.sin(midAng) * 0.77);
          rail.rotation.y = -midAng + Math.PI / 2;
          group.add(rail);
        }
      }
      const roofCone = new THREE.Mesh(new THREE.ConeGeometry(1.18, 0.82, 8), mats.shingle);
      roofCone.position.y = 2.52;
      const cupola = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.34, 8), mats.copper);
      cupola.position.y = 3.04;
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mats.warmGlow);
      lantern.position.y = 2.02;

      group.add(base, floorDeck, roofCone, cupola, lantern);
      break;
    }

    case 'craft_barn': {
      // Classic red-timber village craft barn & loft workshop with cross-braced double doors & loft shutter
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.18, 1.92), mats.concrete);
      slab.position.y = 0.09;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.92, 1.72), mats.sidingTerracotta);
      body.position.y = 1.14;
      const barnDoor = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.28, 0.08), mats.oakDoor);
      barnDoor.position.set(0, 0.82, 0.86);
      const braceL = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.07, 0.1), mats.trimWhite);
      braceL.position.set(0, 0.82, 0.87);
      braceL.rotation.z = 0.72;
      const braceR = braceL.clone();
      braceR.rotation.z = -0.72;
      const loftDoor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.08), mats.trimWhite);
      loftDoor.position.set(0, 1.78, 0.86);

      // Gambrel-style dual pitch roof
      const roofL = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 1.94), mats.shingle);
      roofL.position.set(-0.48, 2.38, 0);
      roofL.rotation.z = 0.56;
      const roofR = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 1.94), mats.shingle);
      roofR.position.set(0.48, 2.38, 0);
      roofR.rotation.z = -0.56;
      const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 1.96), mats.copper);
      ridgeCap.position.y = 2.72;

      group.add(slab, body, barnDoor, braceL, braceR, loftDoor, roofL, roofR, ridgeCap);
      break;
    }

    case 'timber_bridge': {
      // Arched cedar footbridge spanning a gentle stone-lined brook strip
      const brookBed = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.05, 1.88), mats.pondWater);
      brookBed.position.y = 0.025;
      const bankW = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 1.92), mats.stone);
      bankW.position.set(-0.86, 0.07, 0);
      const bankE = bankW.clone();
      bankE.position.set(0.86, 0.07, 0);

      // Arched bridge deck planks
      for (let i = -3; i <= 3; i++) {
        const t = i / 3;
        const archY = 0.34 - t * t * 0.2;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 1.12), mats.timber);
        plank.position.set(i * 0.25, archY, 0);
        plank.rotation.z = -t * 0.22;
        group.add(plank);
      }
      // Side handrails & posts
      for (const rz of [-0.52, 0.52]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.07, 0.06), mats.timberDark);
        rail.position.set(0, 0.72, rz);
        group.add(rail);
        for (const px of [-0.72, 0, 0.72]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.08), mats.timberDark);
          post.position.set(px, 0.44, rz);
          group.add(post);
        }
      }
      group.add(brookBed, bankW, bankE);
      break;
    }

    case 'village_folk': {
      // Two lively villagers (artisan + shopper) & a loaded wooden market pushcart
      const makeVillager = (
        coatMat: THREE.MeshStandardMaterial,
        hatMat: THREE.MeshStandardMaterial,
        vx: number,
        vz: number,
        ry: number,
      ) => {
        const vp = new THREE.Group();
        vp.position.set(vx, 0, vz);
        vp.rotation.y = ry;
        const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.56, 8), mats.screenBezel);
        legs.position.y = 0.28;
        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.64, 10), coatMat);
        torso.position.y = 0.86;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mats.fabricCream);
        head.position.y = 1.32;
        const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.12, 10), hatMat);
        hat.position.y = 1.44;
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 10), hatMat);
        brim.position.y = 1.39;
        vp.add(legs, torso, head, hat, brim);
        group.add(vp);
        return vp;
      };

      const v1 = makeVillager(mats.plumageBlue, mats.walnutWood, -0.44, 0.2, 0.55);
      const v2 = makeVillager(mats.featherRed, mats.petalGold, 0.48, -0.18, -2.3);

      // Wooden market cart laden with lumber & produce
      const cart = new THREE.Group();
      cart.position.set(0.05, 0, -0.25);
      cart.rotation.y = 0.25;
      const bed = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.48), mats.oakDoor);
      bed.position.y = 0.26;
      const cargoBox = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.36), mats.timber);
      cargoBox.position.y = 0.44;
      const wGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12);
      wGeo.rotateX(Math.PI / 2);
      for (const [wx, wz] of [
        [-0.22, -0.26],
        [0.22, -0.26],
        [-0.22, 0.26],
        [0.22, 0.26],
      ]) {
        const w = new THREE.Mesh(wGeo, mats.walnutWood);
        w.position.set(wx, 0.16, wz);
        cart.add(w);
      }
      cart.add(bed, cargoBox);
      group.add(cart);
      group.userData.animalAnim = { kind: 'villagers', people: [v1, v2] };
      break;
    }
  }

  enableShadows(group, true, true);
  return group;
}

/**
 * Builds composite realistic village staging props (truck, scaffolding, mixer, instanced forest grove, perimeter fence, streetlamps).
 */
export function buildJobsiteProps(mats: MaterialLibrary): THREE.Group {
  const envGroup = new THREE.Group();

  // 1. Detailed Composite Flatbed Supply Truck parked along High Street west approach
  const truck = new THREE.Group();
  truck.position.set(-28.5, 0, 11.4);
  truck.rotation.y = Math.PI / 2;

  const paintMat = new THREE.MeshStandardMaterial({
    color: 0xd97724,
    roughness: 0.28,
    metalness: 0.42,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1b1f23,
    roughness: 0.88,
    metalness: 0.05,
  });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.24, 5.6), mats.metalRoof);
  chassis.position.y = 0.52;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.06, 1.35, 1.68), paintMat);
  cab.position.set(0, 1.32, 1.5);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.84, 0.98), paintMat);
  hood.position.set(0, 1.06, 2.7);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.58, 0.08), mats.glass);
  windshield.position.set(0, 1.56, 2.35);
  windshield.rotation.x = -0.14;
  const mirrorGeo = new THREE.BoxGeometry(0.12, 0.26, 0.08);
  for (const mx of [-1.12, 1.12]) {
    const mirror = new THREE.Mesh(mirrorGeo, mats.rebarSteel);
    mirror.position.set(mx, 1.48, 2.15);
    truck.add(mirror);
  }
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.46, 0.06), mats.rebarSteel);
  grille.position.set(0, 0.96, 3.2);
  const headlightGeo = new THREE.BoxGeometry(0.24, 0.16, 0.05);
  for (const hx of [-0.76, 0.76]) {
    const hl = new THREE.Mesh(headlightGeo, mats.warmGlow);
    hl.position.set(hx, 0.96, 3.2);
    truck.add(hl);
  }

  const flatbed = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.16, 3.45), mats.timberDark);
  flatbed.position.set(0, 0.72, -1.0);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.2, 0.18), mats.rebarSteel);
  bumper.position.set(0, 0.48, 3.24);
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.58, 2.15), mats.timber);
  cargo.position.set(0, 1.09, -0.45);
  for (const sz of [-1.1, 0.15]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 0.06), strapMat);
    strap.position.set(0, 1.09, sz);
    truck.add(strap);
  }
  const brickPallet = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.56, 0.95), mats.brick);
  brickPallet.position.set(0, 1.08, -2.15);
  truck.add(chassis, cab, hood, windshield, grille, flatbed, bumper, cargo, brickPallet);

  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.36, 12);
  hubGeo.rotateZ(Math.PI / 2);
  const truckWheels: THREE.Group[] = [];
  for (const [wx, wz] of [
    [-1.04, 2.1],
    [1.04, 2.1],
    [-1.04, -1.68],
    [1.04, -1.68],
  ]) {
    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(wx, 0.42, wz);
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    const hub = new THREE.Mesh(hubGeo, mats.rebarSteel);
    wheelPivot.add(tire, hub);
    truck.add(wheelPivot);
    truckWheels.push(wheelPivot);
  }
  enableShadows(truck, true, true);
  envGroup.add(truck);
  envGroup.userData.supplyTruck = truck;
  envGroup.userData.supplyTruckWheels = truckWheels;

  // 2. Portable Concrete Mixer & Staging Yard outside East Village boundary (X = 39.2)
  const mixer = new THREE.Group();
  mixer.position.set(39.2, 0, 3.4);
  mixer.rotation.y = -0.85;
  const mFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.45), mats.metalRoof);
  mFrame.position.y = 0.32;
  const mixerDrumTilt = new THREE.Group();
  mixerDrumTilt.position.set(0, 0.95, 0);
  mixerDrumTilt.rotation.x = 0.65;
  const mixerDrumSpin = new THREE.Group();
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 0.95, 18), paintMat);
  const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.22, 18), mats.concreteDark);
  mouth.position.set(0, 0.48, 0);
  const finMat = mats.metalRoof;
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.96), finMat);
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.62, 0.05), finMat);
  mixerDrumSpin.add(drum, mouth, rib1, rib2);
  mixerDrumTilt.add(mixerDrumSpin);
  const mWheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.12, 14);
  mWheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.6, 0.6]) {
    const w = new THREE.Mesh(mWheelGeo, tireMat);
    w.position.set(wx, 0.24, -0.35);
    mixer.add(w);
  }
  mixer.add(mFrame, mixerDrumTilt);
  enableShadows(mixer, true, true);
  envGroup.add(mixer);
  envGroup.userData.mixerDrumPivot = mixerDrumSpin;

  const lumberPile = new THREE.Group();
  lumberPile.position.set(39.6, 0, 0.2);
  lumberPile.rotation.y = 0.14;
  for (const sz of [-0.9, 0.9]) {
    const horse = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.62, 0.14), mats.timberDark);
    horse.position.set(0, 0.31, sz);
    lumberPile.add(horse);
  }
  const plankStack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 2.8), mats.timber);
  plankStack.position.set(0, 0.82, 0);
  lumberPile.add(plankStack);
  enableShadows(lumberPile, true, true);
  envGroup.add(lumberPile);

  const scaf = new THREE.Group();
  scaf.position.set(39.2, 0, -3.4);
  const poleGeo = new THREE.CylinderGeometry(0.035, 0.035, 2.65, 8);
  for (const [px, pz] of [
    [-0.45, -1.0],
    [0.45, -1.0],
    [-0.45, 1.0],
    [0.45, 1.0],
  ]) {
    const pole = new THREE.Mesh(poleGeo, mats.rebarSteel);
    pole.position.set(px, 1.325, pz);
    scaf.add(pole);
  }
  const walkPlank = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 2.2), mats.timber);
  walkPlank.position.set(0, 1.85, 0);
  const railZ = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.05, 6), mats.rebarSteel);
  railZ.rotation.x = Math.PI / 2;
  railZ.position.set(0.45, 2.55, 0);
  const railZ2 = railZ.clone();
  railZ2.position.set(-0.45, 2.55, 0);
  scaf.add(walkPlank, railZ, railZ2);
  enableShadows(scaf, true, true);
  envGroup.add(scaf);

  // 3. Split-rail Wooden Perimeter Fence framing the outer North Village boundary (Z = -28.0)
  const postGeo = new THREE.BoxGeometry(0.14, 1.05, 0.14);
  const railGeo = new THREE.BoxGeometry(3.2, 0.09, 0.06);
  for (let x = -38.4; x <= 38.4; x += 3.2) {
    const post = new THREE.Mesh(postGeo, mats.timberDark);
    post.position.set(x, 0.525, -28.0);
    envGroup.add(post);
    if (x < 38.4) {
      const r1 = new THREE.Mesh(railGeo, mats.timberDark);
      r1.position.set(x + 1.6, 0.82, -28.0);
      const r2 = new THREE.Mesh(railGeo, mats.timberDark);
      r2.position.set(x + 1.6, 0.45, -28.0);
      envGroup.add(r1, r2);
    }
  }

  // 4. Instanced Evergreen Forest Grove framing the entire village valley (low draw call footprint)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x523926, roughness: 0.92 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x3b5f35, roughness: 0.88 });
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 2.4, 8);
  const pineGeo = new THREE.ConeGeometry(1.55, 3.6, 8);

  const groveCoords: Array<[number, number, number]> = [
    [-42, -28, 1.25],
    [-33, -34, 1.1],
    [-22, -35, 1.3],
    [-11, -34, 1.05],
    [0, -36, 1.28],
    [11, -34, 1.12],
    [22, -35, 1.24],
    [33, -33, 1.15],
    [43, -27, 1.22],
    [-45, -15, 1.18],
    [-44, -2, 1.08],
    [-45, 12, 1.24],
    [-42, 23, 1.14],
    [45, -14, 1.2],
    [45, 11, 1.16],
    [42, 22, 1.26],
    [-30, 24, 1.1],
    [-18, 25, 1.25],
    [-5, 24, 1.08],
    [8, 25, 1.2],
    [20, 24, 1.12],
    [32, 24, 1.22],
    [-48, -22, 1.32],
    [-48, 5, 1.28],
    [48, -22, 1.3],
    [48, 4, 1.25],
    [-14, 29, 1.32],
    [16, 29, 1.28],
  ];

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, groveCoords.length);
  const crownInst = new THREE.InstancedMesh(pineGeo, pineMat, groveCoords.length);
  const dummy = new THREE.Object3D();
  const tintColor = new THREE.Color();

  for (let i = 0; i < groveCoords.length; i++) {
    const [gx, gz, sc] = groveCoords[i];
    dummy.position.set(gx, 1.2 * sc, gz);
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(gx, 3.3 * sc, gz);
    dummy.updateMatrix();
    crownInst.setMatrixAt(i, dummy.matrix);

    const tone = i % 3 === 0 ? 0x355832 : i % 3 === 1 ? 0x42683a : 0x4e713f;
    crownInst.setColorAt(i, tintColor.setHex(tone));
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  trunkInst.castShadow = true;
  crownInst.castShadow = true;
  envGroup.add(trunkInst, crownInst);

  // 5. Architectural Village Streetlamps along High Street (Z = 8.95) & North Village Lane (Z = -9.05)
  const lampPoleGeo = new THREE.CylinderGeometry(0.055, 0.08, 3.6, 10);
  const lampBaseGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.45, 10);
  const lampCapGeo = new THREE.ConeGeometry(0.24, 0.18, 6);
  const lampGlassGeo = new THREE.CylinderGeometry(0.14, 0.11, 0.34, 6);
  const lampLocations: Array<[number, number]> = [
    [-20, 8.95],
    [-8, 8.95],
    [8, 8.95],
    [20, 8.95],
    [-20, -9.05],
    [-8, -9.05],
    [8, -9.05],
    [20, -9.05],
  ];
  for (const [lx, lz] of lampLocations) {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    const base = new THREE.Mesh(lampBaseGeo, mats.screenBezel);
    base.position.y = 0.225;
    const pole = new THREE.Mesh(lampPoleGeo, mats.screenBezel);
    pole.position.y = 1.8;
    const globe = new THREE.Mesh(lampGlassGeo, mats.warmGlow);
    globe.position.y = 3.72;
    const cap = new THREE.Mesh(lampCapGeo, mats.screenBezel);
    cap.position.y = 3.96;
    lamp.add(base, pole, globe, cap);
    enableShadows(lamp, true, false);
    envGroup.add(lamp);
  }

  return envGroup;
}

export function buildAmbientCitizen(mats: MaterialLibrary, variantIndex: number): THREE.Group {
  const coats = [mats.plumageBlue, mats.featherRed, mats.sidingSage, mats.sidingTerracotta];
  const hats = [mats.walnutWood, mats.petalGold, mats.sidingSlate, mats.trimWhite];
  const coatMat = coats[variantIndex % coats.length];
  const hatMat = hats[variantIndex % hats.length];

  const citizen = new THREE.Group();
  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.52, 8), mats.screenBezel);
  leftLeg.position.set(-0.07, 0.26, 0);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.52, 8), mats.screenBezel);
  rightLeg.position.set(0.07, 0.26, 0);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.62, 10), coatMat);
  torso.position.y = 0.84;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 10), mats.fabricCream);
  head.position.y = 1.28;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.11, 10), hatMat);
  hat.position.y = 1.4;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 10), hatMat);
  brim.position.y = 1.35;

  citizen.add(leftLeg, rightLeg, torso, head, hat, brim);
  citizen.userData.legs = [leftLeg, rightLeg];
  enableShadows(citizen, true, true);
  return citizen;
}
