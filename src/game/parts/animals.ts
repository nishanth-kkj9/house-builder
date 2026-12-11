import * as THREE from "three";
import type { ExteriorStyleId, PartType } from "../constructionRules";
import { enableShadows, getShingleMaterial, getSidingMaterial, type MaterialLibrary } from "./materials";

export function buildAnimalPart(partType: PartType, mats: MaterialLibrary, style: ExteriorStyleId | undefined, group: THREE.Group): boolean {
  const sidingMat = getSidingMaterial(mats, style);
  const shingleMat = getShingleMaterial(mats, style);
  switch (partType) {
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

    case 'beehive_apiary': {
      // Cedar apiary stand + 2 stacked Langstroth beehives with copper roofs + wildflower patch + orbiting honeybees
      const meadowBase = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.06, 1.36), mats.shrubGreen);
      meadowBase.position.y = 0.03;
      group.add(meadowBase);

      for (const [hx, rot] of [
        [-0.38, 0.08],
        [0.24, -0.06],
      ]) {
        const hive = new THREE.Group();
        hive.position.set(hx, 0.06, -0.16);
        hive.rotation.y = rot;
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.18, 0.48), mats.timberDark);
        stand.position.y = 0.09;
        const broodBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.48), mats.timber);
        broodBox.position.y = 0.32;
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.04), mats.screenBezel);
        slot.position.set(0, 0.2, 0.24);
        const superBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.48), mats.fabricCream);
        superBox.position.y = 0.57;
        const roof = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.54), mats.copper);
        roof.position.y = 0.72;
        hive.add(stand, broodBox, slot, superBox, roof);
        group.add(hive);
      }

      // Beekeeper side stool & golden honey jar
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.34, 10), mats.walnutWood);
      stool.position.set(0.64, 0.23, 0.24);
      const honeyJar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.11, 10), mats.petalGold);
      honeyJar.position.set(0.64, 0.455, 0.24);
      group.add(stool, honeyJar);

      // Wildflowers attracting bees
      const flowerMats = [mats.petalGold, mats.petalLavender, mats.petalRose];
      for (let i = 0; i < 6; i++) {
        const fx = -0.64 + i * 0.24;
        const fz = 0.36 + (i % 2) * 0.14;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 5), mats.leafLush);
        stem.position.set(fx, 0.15, fz);
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), flowerMats[i % flowerMats.length]);
        bloom.position.set(fx, 0.25, fz);
        group.add(stem, bloom);
      }

      // Animated circling honeybees
      const beePivots: THREE.Group[] = [];
      for (let b = 0; b < 5; b++) {
        const bp = new THREE.Group();
        bp.position.set(-0.06, 0.62 + (b % 3) * 0.14, 0.06);
        bp.rotation.y = (b / 5) * Math.PI * 2;
        const beeBody = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), mats.petalGold);
        beeBody.scale.set(1.3, 0.85, 0.85);
        beeBody.position.set(0.32 + (b % 2) * 0.16, 0, 0);
        const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.005, 0.045), mats.fabricCream);
        wingL.position.set(0.32 + (b % 2) * 0.16, 0.022, 0.015);
        bp.add(beeBody, wingL);
        group.add(bp);
        beePivots.push(bp);
      }
      group.userData.animalAnim = { kind: 'apiary', bees: beePivots };
      break;
    }

    default:
      return false;
  }
  return true;
}
