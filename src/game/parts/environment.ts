import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { enableShadows, type MaterialLibrary } from "./materials";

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

  const staticTruckParts: Array<{ geo: THREE.BufferGeometry; mat: THREE.Material }> = [];
  const pushStaticTruck = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rx = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (rx !== 0) g.rotateX(rx);
    g.translate(x, y, z);
    staticTruckParts.push({ geo: g, mat });
    geo.dispose();
  };

  pushStaticTruck(new THREE.BoxGeometry(2.12, 0.24, 5.6), mats.metalRoof, 0, 0.52, 0);
  pushStaticTruck(new THREE.BoxGeometry(2.06, 1.35, 1.68), paintMat, 0, 1.32, 1.5);
  pushStaticTruck(new THREE.BoxGeometry(1.98, 0.84, 0.98), paintMat, 0, 1.06, 2.7);
  pushStaticTruck(new THREE.BoxGeometry(1.86, 0.58, 0.08), mats.glass, 0, 1.56, 2.35, -0.14);
  for (const mx of [-1.12, 1.12]) {
    pushStaticTruck(new THREE.BoxGeometry(0.12, 0.26, 0.08), mats.rebarSteel, mx, 1.48, 2.15);
  }
  pushStaticTruck(new THREE.BoxGeometry(1.22, 0.46, 0.06), mats.rebarSteel, 0, 0.96, 3.2);
  for (const hx of [-0.76, 0.76]) {
    pushStaticTruck(new THREE.BoxGeometry(0.24, 0.16, 0.05), mats.warmGlow, hx, 0.96, 3.2);
  }
  pushStaticTruck(new THREE.BoxGeometry(2.22, 0.16, 3.45), mats.timberDark, 0, 0.72, -1.0);
  pushStaticTruck(new THREE.BoxGeometry(2.16, 0.2, 0.18), mats.rebarSteel, 0, 0.48, 3.24);
  pushStaticTruck(new THREE.BoxGeometry(1.45, 0.58, 2.15), mats.timber, 0, 1.09, -0.45);
  for (const sz of [-1.1, 0.15]) {
    pushStaticTruck(new THREE.BoxGeometry(1.5, 0.62, 0.06), strapMat, 0, 1.09, sz);
  }
  pushStaticTruck(new THREE.BoxGeometry(1.05, 0.56, 0.95), mats.brick, 0, 1.08, -2.15);

  const truckByMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const p of staticTruckParts) {
    const list = truckByMat.get(p.mat) ?? [];
    list.push(p.geo);
    truckByMat.set(p.mat, list);
  }
  for (const [mat, geos] of truckByMat.entries()) {
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (geos.length > 1) for (const g of geos) g.dispose();
    if (merged) truck.add(new THREE.Mesh(merged, mat));
  }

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
  const rib1Geo = new THREE.BoxGeometry(0.05, 0.62, 0.96);
  const rib2Geo = new THREE.BoxGeometry(0.96, 0.62, 0.05);
  const mergedFins = mergeGeometries([rib1Geo, rib2Geo], false);
  rib1Geo.dispose();
  rib2Geo.dispose();
  const finsMesh = new THREE.Mesh(mergedFins ?? new THREE.BoxGeometry(0.96, 0.62, 0.05), mats.metalRoof);
  mixerDrumSpin.add(drum, mouth, finsMesh);
  mixerDrumTilt.add(mixerDrumSpin);
  const mWheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.12, 14);
  mWheelGeo.rotateZ(Math.PI / 2);
  const mWheelGeos: THREE.BufferGeometry[] = [];
  for (const wx of [-0.6, 0.6]) {
    const wg = mWheelGeo.clone();
    wg.translate(wx, 0.24, -0.35);
    mWheelGeos.push(wg);
  }
  mWheelGeo.dispose();
  const mergedMWheels = mergeGeometries(mWheelGeos, false);
  for (const g of mWheelGeos) g.dispose();
  if (mergedMWheels) mixer.add(new THREE.Mesh(mergedMWheels, tireMat));
  mixer.add(mFrame, mixerDrumTilt);
  enableShadows(mixer, true, true);
  envGroup.add(mixer);
  envGroup.userData.mixerDrumPivot = mixerDrumSpin;

  const lumberPile = new THREE.Group();
  lumberPile.position.set(39.6, 0, 0.2);
  lumberPile.rotation.y = 0.14;
  const horseGeos: THREE.BufferGeometry[] = [];
  const horseBaseGeo = new THREE.BoxGeometry(1.4, 0.62, 0.14);
  for (const sz of [-0.9, 0.9]) {
    const hg = horseBaseGeo.clone();
    hg.translate(0, 0.31, sz);
    horseGeos.push(hg);
  }
  horseBaseGeo.dispose();
  const mergedHorses = mergeGeometries(horseGeos, false);
  for (const g of horseGeos) g.dispose();
  if (mergedHorses) lumberPile.add(new THREE.Mesh(mergedHorses, mats.timberDark));
  const plankStack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 2.8), mats.timber);
  plankStack.position.set(0, 0.82, 0);
  lumberPile.add(plankStack);
  enableShadows(lumberPile, true, true);
  envGroup.add(lumberPile);

  const scaf = new THREE.Group();
  scaf.position.set(39.2, 0, -3.4);
  const poleGeo = new THREE.CylinderGeometry(0.035, 0.035, 2.65, 8);
  const scafSteelGeos: THREE.BufferGeometry[] = [];
  for (const [px, pz] of [
    [-0.45, -1.0],
    [0.45, -1.0],
    [-0.45, 1.0],
    [0.45, 1.0],
  ]) {
    const pg = poleGeo.clone();
    pg.translate(px, 1.325, pz);
    scafSteelGeos.push(pg);
  }
  poleGeo.dispose();
  const railGeoBase = new THREE.CylinderGeometry(0.02, 0.02, 2.05, 6);
  railGeoBase.rotateX(Math.PI / 2);
  for (const rx of [-0.45, 0.45]) {
    const rg = railGeoBase.clone();
    rg.translate(rx, 2.55, 0);
    scafSteelGeos.push(rg);
  }
  railGeoBase.dispose();
  const mergedScafSteel = mergeGeometries(scafSteelGeos, false);
  for (const g of scafSteelGeos) g.dispose();
  if (mergedScafSteel) scaf.add(new THREE.Mesh(mergedScafSteel, mats.rebarSteel));
  const walkPlank = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 2.2), mats.timber);
  walkPlank.position.set(0, 1.85, 0);
  scaf.add(walkPlank);
  enableShadows(scaf, true, true);
  envGroup.add(scaf);

  // 3. Merged Split-rail Wooden Perimeter Fence framing the outer North Village boundary (Z = -28.0)
  const postGeo = new THREE.BoxGeometry(0.14, 1.05, 0.14);
  const railGeo = new THREE.BoxGeometry(3.2, 0.09, 0.06);
  const fenceParts: THREE.BufferGeometry[] = [];
  for (let x = -38.4; x <= 38.4; x += 3.2) {
    const p = postGeo.clone();
    p.translate(x, 0.525, -28.0);
    fenceParts.push(p);
    if (x < 38.4) {
      const r1 = railGeo.clone();
      r1.translate(x + 1.6, 0.82, -28.0);
      const r2 = railGeo.clone();
      r2.translate(x + 1.6, 0.45, -28.0);
      fenceParts.push(r1, r2);
    }
  }
  postGeo.dispose();
  railGeo.dispose();
  const mergedFence = mergeGeometries(fenceParts, false);
  for (const g of fenceParts) g.dispose();
  if (mergedFence) {
    const fenceMesh = new THREE.Mesh(mergedFence, mats.timberDark);
    fenceMesh.castShadow = true;
    fenceMesh.receiveShadow = true;
    envGroup.add(fenceMesh);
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

  // 5. Merged Architectural Village Streetlamps along High Street (Z = 8.95) & North Village Lane (Z = -9.05)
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
  const lampMetalParts: THREE.BufferGeometry[] = [];
  const lampGlobeParts: THREE.BufferGeometry[] = [];
  for (const [lx, lz] of lampLocations) {
    const base = lampBaseGeo.clone();
    base.translate(lx, 0.225, lz);
    const pole = lampPoleGeo.clone();
    pole.translate(lx, 1.8, lz);
    const cap = lampCapGeo.clone();
    cap.translate(lx, 3.96, lz);
    const globe = lampGlassGeo.clone();
    globe.translate(lx, 3.72, lz);
    lampMetalParts.push(base, pole, cap);
    lampGlobeParts.push(globe);
  }
  lampPoleGeo.dispose();
  lampBaseGeo.dispose();
  lampCapGeo.dispose();
  lampGlassGeo.dispose();
  const mergedLampMetal = mergeGeometries(lampMetalParts, false);
  const mergedLampGlobes = mergeGeometries(lampGlobeParts, false);
  for (const g of lampMetalParts) g.dispose();
  for (const g of lampGlobeParts) g.dispose();
  if (mergedLampMetal) {
    const metalMesh = new THREE.Mesh(mergedLampMetal, mats.screenBezel);
    metalMesh.castShadow = true;
    envGroup.add(metalMesh);
  }
  if (mergedLampGlobes) {
    const globeMesh = new THREE.Mesh(mergedLampGlobes, mats.warmGlow);
    envGroup.add(globeMesh);
  }

  return envGroup;
}

function paintGeoVertexColor(geo: THREE.BufferGeometry, color: THREE.Color): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  geo.dispose();
  const count = g.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

const CITIZEN_LEG_GEO = new THREE.CylinderGeometry(0.055, 0.06, 0.52, 8);
const CITIZEN_BODY_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
const CITIZEN_UPPER_CACHE = new Map<string, THREE.BufferGeometry>();

export function buildAmbientCitizen(mats: MaterialLibrary, variantIndex: number): THREE.Group {
  const coats = [mats.plumageBlue, mats.featherRed, mats.sidingSage, mats.sidingTerracotta];
  const hats = [mats.walnutWood, mats.petalGold, mats.sidingSlate, mats.trimWhite];
  const cIdx = variantIndex % coats.length;
  const hIdx = variantIndex % hats.length;
  const cacheKey = `${cIdx}_${hIdx}`;

  let upperGeo = CITIZEN_UPPER_CACHE.get(cacheKey);
  if (!upperGeo) {
    const coatCol = coats[cIdx].color;
    const hatCol = hats[hIdx].color;
    const skinCol = mats.fabricCream.color;

    const torsoGeo = new THREE.CylinderGeometry(0.14, 0.17, 0.62, 10);
    torsoGeo.translate(0, 0.84, 0);
    const headGeo = new THREE.SphereGeometry(0.135, 10, 10);
    headGeo.translate(0, 1.28, 0);
    const hatGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.11, 10);
    hatGeo.translate(0, 1.4, 0);
    const brimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.03, 10);
    brimGeo.translate(0, 1.35, 0);

    const parts = [
      paintGeoVertexColor(torsoGeo, coatCol),
      paintGeoVertexColor(headGeo, skinCol),
      paintGeoVertexColor(hatGeo, hatCol),
      paintGeoVertexColor(brimGeo, hatCol),
    ];
    upperGeo = mergeGeometries(parts, false) ?? parts[0];
    for (const p of parts) {
      if (p !== upperGeo) p.dispose();
    }
    upperGeo.computeBoundingSphere();
    CITIZEN_UPPER_CACHE.set(cacheKey, upperGeo);
  }

  const citizen = new THREE.Group();
  const leftLeg = new THREE.Mesh(CITIZEN_LEG_GEO, mats.screenBezel);
  leftLeg.position.set(-0.07, 0.26, 0);
  leftLeg.userData.isCachedPartGeometry = true;
  const rightLeg = new THREE.Mesh(CITIZEN_LEG_GEO, mats.screenBezel);
  rightLeg.position.set(0.07, 0.26, 0);
  rightLeg.userData.isCachedPartGeometry = true;
  const upperBody = new THREE.Mesh(upperGeo, CITIZEN_BODY_MAT);
  upperBody.userData.isCachedPartGeometry = true;

  citizen.add(leftLeg, rightLeg, upperBody);
  citizen.userData.legs = [leftLeg, rightLeg];
  enableShadows(citizen, true, true);
  return citizen;
}
