import * as THREE from 'three';
import type { ExteriorStyleId, PartType } from '../constructionRules';
import type { ProceduralTextureSet } from '../textures';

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
  pianoGloss: THREE.MeshPhysicalMaterial;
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

  const pianoGloss = new THREE.MeshPhysicalMaterial({
    color: 0x11151b,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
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
    pianoGloss,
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
    pianoGloss,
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


export function enableShadows(group: THREE.Object3D, cast = true, receive = true) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = cast;
      obj.receiveShadow = receive;
    }
  });
}

export function getSidingMaterial(mats: MaterialLibrary, style?: ExteriorStyleId): THREE.MeshStandardMaterial {
  if (style === 'sage') return mats.sidingSage;
  if (style === 'slate') return mats.sidingSlate;
  if (style === 'terracotta') return mats.sidingTerracotta;
  return mats.siding;
}

export function getShingleMaterial(mats: MaterialLibrary, style?: ExteriorStyleId): THREE.MeshStandardMaterial {
  if (style === 'sage') return mats.shingleSage;
  if (style === 'slate') return mats.shingleSlate;
  if (style === 'terracotta') return mats.shingleTerracotta;
  return mats.shingle;
}
