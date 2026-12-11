import * as THREE from "three";
import type { ExteriorStyleId, PartType } from "../constructionRules";
import { enableShadows, getShingleMaterial, getSidingMaterial, type MaterialLibrary } from "./materials";

export function buildNaturePart(partType: PartType, mats: MaterialLibrary, style: ExteriorStyleId | undefined, group: THREE.Group): boolean {
  const sidingMat = getSidingMaterial(mats, style);
  const shingleMat = getShingleMaterial(mats, style);
  switch (partType) {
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

    case 'glass_greenhouse': {
      // Brick knee-wall conservatory + cedar post framing + glazed roof & walls + interior potting tables & blooms
      const floorPad = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.06, 1.88), mats.stone);
      floorPad.position.y = 0.03;
      const wallBack = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.44, 0.12), mats.brick);
      wallBack.position.set(0, 0.26, -0.84);
      const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 1.72), mats.brick);
      wallL.position.set(-0.85, 0.26, 0);
      const wallR = wallL.clone();
      wallR.position.set(0.85, 0.26, 0);
      for (const fx of [-0.58, 0.58]) {
        const frontBrick = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 0.12), mats.brick);
        frontBrick.position.set(fx, 0.26, 0.84);
        group.add(frontBrick);
      }

      // Cedar corner & ridge framing posts
      const postGeo = new THREE.BoxGeometry(0.08, 1.56, 0.08);
      for (const [px, pz] of [
        [-0.85, -0.84],
        [0.85, -0.84],
        [-0.85, 0.84],
        [0.85, 0.84],
        [-0.26, 0.84],
        [0.26, 0.84],
      ]) {
        const post = new THREE.Mesh(postGeo, mats.timberDark);
        post.position.set(px, 1.18, pz);
        group.add(post);
      }
      const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 1.84), mats.timberDark);
      ridgeBeam.position.set(0, 2.38, 0);

      // Glazed walls + pitched conservatory glass roof
      const glassWallL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.44, 1.62), mats.glass);
      glassWallL.position.set(-0.85, 1.2, 0);
      const glassWallR = glassWallL.clone();
      glassWallR.position.set(0.85, 1.2, 0);
      const glassBack = new THREE.Mesh(new THREE.BoxGeometry(1.64, 1.44, 0.03), mats.glass);
      glassBack.position.set(0, 1.2, -0.84);
      const glassDoor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.74, 0.04), mats.oakDoor);
      glassDoor.position.set(0, 0.94, 0.84);
      const doorPane = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.12, 0.05), mats.glass);
      doorPane.position.set(0, 1.12, 0.84);

      const roofPaneL = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 1.84), mats.glass);
      roofPaneL.position.set(-0.44, 2.14, 0);
      roofPaneL.rotation.z = 0.48;
      const roofPaneR = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 1.84), mats.glass);
      roofPaneR.position.set(0.44, 2.14, 0);
      roofPaneR.rotation.z = -0.48;

      // Interior cedar potting benches, potted plants & hanging warm grow bulb
      for (const bx of [-0.58, 0.58]) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 1.32), mats.timber);
        bench.position.set(bx, 0.68, -0.05);
        group.add(bench);
        for (let p = -1; p <= 1; p++) {
          const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 8), mats.terracottaPot);
          pot.position.set(bx, 0.77, p * 0.42 - 0.05);
          const plant = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 1), p === 0 ? mats.leafOlive : mats.leafLush);
          plant.position.set(bx, 0.92, p * 0.42 - 0.05);
          const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), p % 2 === 0 ? mats.petalRose : mats.petalGold);
          bloom.position.set(bx, 1.04, p * 0.42 - 0.05);
          group.add(pot, plant, bloom);
        }
      }
      const growBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), mats.warmGlow);
      growBulb.position.set(0, 2.16, 0);

      group.add(
        floorPad,
        wallBack,
        wallL,
        wallR,
        ridgeBeam,
        glassWallL,
        glassWallR,
        glassBack,
        glassDoor,
        doorPane,
        roofPaneL,
        roofPaneR,
        growBulb,
      );
      break;
    }

    case 'heritage_oak_swing': {
      // Grass/mulch oak mound + broad gnarled oak trunk & bough + lush leafy canopy + swaying rope tire swing
      const basePad = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.86, 0.08, 14), mats.shrubGreen);
      basePad.position.set(-0.22, 0.04, 0);
      const mulchRing = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.09, 12), mats.mulch);
      mulchRing.position.set(-0.26, 0.05, 0);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.72, 10), mats.walnutWood);
      trunk.position.set(-0.26, 0.88, 0);
      trunk.rotation.z = -0.05;

      // Strong horizontal bough extending right to hold the rope tire swing
      const bough = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 1.06, 8), mats.walnutWood);
      bough.rotation.z = -1.32;
      bough.position.set(0.24, 1.66, 0);

      const limbL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.82, 7), mats.walnutWood);
      limbL.position.set(-0.56, 1.68, 0.1);
      limbL.rotation.z = 0.55;

      const crownGeo = new THREE.IcosahedronGeometry(0.62, 1);
      for (const [cx, cy, cz, sx, sy, sz, alt] of [
        [-0.2, 2.42, 0, 1.35, 0.88, 1.25, false],
        [0.42, 2.24, 0.18, 1.02, 0.72, 0.96, true],
        [-0.68, 2.18, -0.15, 0.96, 0.7, 0.92, true],
        [0.12, 2.32, -0.42, 0.95, 0.68, 0.88, false],
        [-0.18, 2.15, 0.44, 0.92, 0.66, 0.86, true],
      ] as Array<[number, number, number, number, number, number, boolean]>) {
        const puff = new THREE.Mesh(crownGeo, alt ? mats.shrubGreen : mats.leafLush);
        puff.position.set(cx, cy, cz);
        puff.scale.set(sx, sy, sz);
        group.add(puff);
      }

      // Swaying rope tire swing pivot
      const swingPivot = new THREE.Group();
      swingPivot.position.set(0.62, 1.72, 0);
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.06, 6), mats.timber);
      rope.position.y = -0.53;
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.068, 10, 18), mats.screenBezel);
      tire.rotation.x = Math.PI / 2;
      tire.position.y = -1.08;
      swingPivot.add(rope, tire);

      group.add(basePad, mulchRing, trunk, bough, limbL, swingPivot);
      group.userData.animalAnim = { kind: 'oak_swing', swingPivot };
      break;
    }

    default:
      return false;
  }
  return true;
}
