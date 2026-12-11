import * as THREE from "three";
import type { PlacementDecorations } from "../adjacency";
import type { ExteriorStyleId, PartType } from "../constructionRules";
import { enableShadows, getShingleMaterial, getSidingMaterial, type MaterialLibrary } from "./materials";

export function buildCivicPart(
  partType: PartType,
  mats: MaterialLibrary,
  style: ExteriorStyleId | undefined,
  group: THREE.Group,
  decorations?: PlacementDecorations,
): boolean {
  const sidingMat = getSidingMaterial(mats, style);
  const shingleMat = getShingleMaterial(mats, style);
  switch (partType) {
    case 'cobble_street': {
      // Fitted cobblestone street / plaza tile with granite curb strips on open borders only
      const joinN = decorations?.pathJoinN ?? false;
      const joinS = decorations?.pathJoinS ?? false;
      const joinE = decorations?.pathJoinE ?? false;
      const joinW = decorations?.pathJoinW ?? false;
      const w = 1.98 + (joinE ? 0.02 : 0) + (joinW ? 0.02 : 0);
      const d = 1.98 + (joinN ? 0.02 : 0) + (joinS ? 0.02 : 0);
      const paver = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), mats.cobble);
      paver.position.set((joinE ? 0.01 : 0) - (joinW ? 0.01 : 0), 0.04, (joinS ? 0.01 : 0) - (joinN ? 0.01 : 0));
      group.add(paver);
      if (!joinN) {
        const curbN = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.09, 0.08), mats.concrete);
        curbN.position.set(0, 0.045, -0.96);
        group.add(curbN);
      }
      if (!joinS) {
        const curbS = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.09, 0.08), mats.concrete);
        curbS.position.set(0, 0.045, 0.96);
        group.add(curbS);
      }
      if (!joinW && (joinN || joinS)) {
        const curbW = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 1.98), mats.concrete);
        curbW.position.set(-0.96, 0.045, 0);
        group.add(curbW);
      }
      if (!joinE && (joinN || joinS)) {
        const curbE = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 1.98), mats.concrete);
        curbE.position.set(0.96, 0.045, 0);
        group.add(curbE);
      }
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

    case 'corner_general_store': {
      // Heritage brick corner mercantile with emerald/cream awning, large illuminated shopfront, crates & slate roof
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.14, 1.96), mats.concrete);
      plinth.position.y = 0.07;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.82, 2.36, 1.46), mats.brick);
      body.position.set(0, 1.32, -0.18);
      const trimBand = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.16, 1.52), mats.trimWhite);
      trimBand.position.set(0, 2.48, -0.18);

      // Wide glass display windows + recessed double oak doors
      const winFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.06, 0.06), mats.trimWhite);
      winFrameL.position.set(-0.44, 1.12, 0.56);
      const winGlowL = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.94, 0.08), mats.warmGlow);
      winGlowL.position.set(-0.44, 1.12, 0.565);

      const door = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.72, 0.08), mats.oakDoor);
      door.position.set(0.36, 1.0, 0.56);
      const doorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.92, 0.095), mats.warmGlow);
      doorGlow.position.set(0.36, 1.32, 0.565);

      // Emerald & cream striped storefront awning + painted merchant fascia
      for (let i = 0; i < 5; i++) {
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.36, 0.065, 0.62),
          i % 2 === 0 ? mats.sidingSage : mats.fabricCream,
        );
        stripe.position.set(-0.72 + i * 0.36, 1.96, 0.72);
        stripe.rotation.x = 0.4;
        group.add(stripe);
      }
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 0.08), mats.shutterNavy);
      fascia.position.set(0, 2.26, 0.58);

      // Pitched slate roof + chimney
      const roofL = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.14, 1.66), mats.shingleSlate);
      roofL.position.set(-0.48, 2.74, -0.18);
      roofL.rotation.z = 0.45;
      const roofR = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.14, 1.66), mats.shingleSlate);
      roofR.position.set(0.48, 2.74, -0.18);
      roofR.rotation.z = -0.45;
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.3), mats.brick);
      chimney.position.set(0.56, 2.98, -0.52);

      // Sidewalk produce crates & wooden barrel
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.46, 12), mats.oakDoor);
      barrel.position.set(-0.7, 0.37, 0.78);
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.26, 0.34), mats.timber);
      crate.position.set(-0.22, 0.27, 0.8);
      for (const [ax, matItem] of [
        [-0.36, mats.featherRed],
        [-0.22, mats.petalGold],
        [-0.08, mats.leafLush],
      ] as Array<[number, THREE.MeshStandardMaterial]>) {
        const produce = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), matItem);
        produce.position.set(ax, 0.42, 0.8);
        group.add(produce);
      }

      group.add(plinth, body, trimBand, winFrameL, winGlowL, door, doorGlow, fascia, roofL, roofR, chimney, barrel, crate);
      break;
    }

    case 'village_windmill': {
      // Fieldstone octagonal base + timber-ribbed cream tower + swivel slate cap + rotating 4-blade canvas sails
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.18, 8), mats.concreteDark);
      plinth.position.y = 0.09;
      const stoneBase = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.88, 1.36, 8), mats.stone);
      stoneBase.position.y = 0.86;
      const millDoor = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.96, 0.16), mats.oakDoor);
      millDoor.position.set(0, 0.62, 0.82);

      const towerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.74, 2.18, 8), mats.trimWhite);
      towerBody.position.y = 2.62;
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI + Math.PI / 8;
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.16, 1.38), mats.timberDark);
        rib.position.y = 2.62;
        rib.rotation.y = ang;
        group.add(rib);
      }
      const loftWin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.14), mats.warmGlow);
      loftWin.position.set(0, 2.48, 0.66);

      // Swiveling cap & conical slate hood
      const capBase = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.66, 0.24, 8), mats.timberDark);
      capBase.position.y = 3.82;
      const capRoof = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.78, 8), mats.shingleSlate);
      capRoof.position.y = 4.32;
      const tailBeam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.1), mats.timberDark);
      tailBeam.position.set(0, 3.84, -0.78);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.44, 10), mats.brass);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(0, 3.74, 0.68);

      // Rotating 4-sail timber & canvas rotor
      const sailRotor = new THREE.Group();
      sailRotor.position.set(0, 3.74, 0.88);
      const hubCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mats.brass);
      sailRotor.add(hubCap);
      for (let s = 0; s < 4; s++) {
        const arm = new THREE.Group();
        arm.rotation.z = (s * Math.PI) / 2 + 0.35;
        const spar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.78, 0.06), mats.timberDark);
        spar.position.set(0, 0.92, 0);
        const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.38, 0.025), mats.fabricCream);
        canvas.position.set(0.24, 1.08, 0.015);
        canvas.rotation.y = 0.22;
        arm.add(spar, canvas);
        sailRotor.add(arm);
      }

      // Flour sack resting by front door
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mats.fabricCream);
      sack.scale.set(1.1, 0.85, 0.9);
      sack.position.set(0.56, 0.22, 0.78);

      group.add(plinth, stoneBase, millDoor, towerBody, loftWin, capBase, capRoof, tailBeam, hub, sailRotor, sack);
      group.userData.animalAnim = { kind: 'windmill', rotor: sailRotor };
      break;
    }

    case 'village_playground': {
      // Cedar woodchip play pad + raised timber fort & slide on left + A-frame animated swing set on right
      const mulchPad = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 1.84), mats.mulch);
      mulchPad.position.y = 0.03;
      const borderN = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.1, 0.08), mats.timberDark);
      borderN.position.set(0, 0.05, -0.9);
      const borderS = borderN.clone();
      borderS.position.set(0, 0.05, 0.9);
      group.add(mulchPad, borderN, borderS);

      // Left fort tower + pitched roof + sweeping slide
      const deck = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.07, 0.78), mats.timber);
      deck.position.set(-0.48, 0.88, -0.34);
      const fPostGeo = new THREE.BoxGeometry(0.07, 1.72, 0.07);
      for (const [px, pz] of [
        [-0.82, -0.68],
        [-0.14, -0.68],
        [-0.82, 0.0],
        [-0.14, 0.0],
      ]) {
        const fp = new THREE.Mesh(fPostGeo, mats.timberDark);
        fp.position.set(px, 0.88, pz);
        group.add(fp);
      }
      const fortRoofL = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.92), mats.sidingTerracotta);
      fortRoofL.position.set(-0.7, 1.9, -0.34);
      fortRoofL.rotation.z = 0.52;
      const fortRoofR = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.92), mats.sidingTerracotta);
      fortRoofR.position.set(-0.26, 1.9, -0.34);
      fortRoofR.rotation.z = -0.52;

      const slideChute = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 1.06), mats.petalGold);
      slideChute.position.set(-0.48, 0.46, 0.42);
      slideChute.rotation.x = 0.72;

      // Right A-frame swing set with 2 swaying swings
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.12, 8), mats.rebarSteel);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0.38, 1.56, -0.08);
      for (const lx of [-0.14, 0.9]) {
        const legF = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.68, 0.07), mats.timberDark);
        legF.position.set(lx, 0.8, 0.24);
        legF.rotation.x = -0.38;
        const legB = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.68, 0.07), mats.timberDark);
        legB.position.set(lx, 0.8, -0.4);
        legB.rotation.x = 0.38;
        group.add(legF, legB);
      }

      const swings: THREE.Group[] = [];
      for (const [idx, sx] of [0.18, 0.58].entries()) {
        const sp = new THREE.Group();
        sp.position.set(sx, 1.56, -0.08);
        for (const cx of [-0.11, 0.11]) {
          const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.02, 5), mats.stainless);
          chain.position.set(cx, -0.51, 0);
          sp.add(chain);
        }
        const seat = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.04, 0.14),
          idx === 0 ? mats.featherRed : mats.plumageBlue,
        );
        seat.position.set(0, -1.04, 0);
        sp.add(seat);
        group.add(sp);
        swings.push(sp);
      }

      group.add(deck, fortRoofL, fortRoofR, slideChute, topBar);
      group.userData.animalAnim = { kind: 'playground', swings };
      break;
    }

    case 'transit_bike_shelter': {
      // Concrete transit pad + yellow tactile curb + glass & steel commuter shelter + map + 2 bicycles on steel rack
      const pad = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.07, 1.68), mats.concrete);
      pad.position.y = 0.035;
      const tactile = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.075, 0.12), mats.petalGold);
      tactile.position.set(0, 0.04, 0.78);

      // Shelter steel frame, glass back & canopy
      for (const px of [-0.82, 0.04]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.02, 0.07), mats.screenBezel);
        col.position.set(px, 1.08, -0.44);
        group.add(col);
      }
      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.84, 0.035), mats.glass);
      backGlass.position.set(-0.39, 1.04, -0.44);
      const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.06, 0.94), mats.screenBezel);
      canopyFrame.position.set(-0.39, 2.08, -0.06);
      canopyFrame.rotation.x = -0.08;
      const canopyGlass = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.07, 0.86), mats.glass);
      canopyGlass.position.set(-0.39, 2.08, -0.06);
      canopyGlass.rotation.x = -0.08;

      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.055, 0.34), mats.oakDoor);
      bench.position.set(-0.39, 0.46, -0.2);
      const mapBoard = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.62, 0.05), mats.screenBezel);
      mapBoard.position.set(-0.42, 1.24, -0.41);
      const mapScreen = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 0.06), mats.screenDisplay);
      mapScreen.position.set(-0.42, 1.24, -0.405);

      const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 2.24, 8), mats.screenBezel);
      signPost.position.set(0.24, 1.15, 0.48);
      const stopBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.06), mats.warmGlow);
      stopBeacon.position.set(0.24, 2.18, 0.48);

      // Steel bike rack & 2 parked composite bicycles on right
      const rack = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 6, 12, Math.PI), mats.rebarSteel);
      rack.position.set(0.58, 0.07, -0.18);
      const wheelGeo = new THREE.TorusGeometry(0.17, 0.024, 6, 14);
      const bikeSpecs: Array<[number, THREE.MeshStandardMaterial]> = [
        [0.44, mats.plumageBlue],
        [0.74, mats.featherRed],
      ];
      for (const [bx, fMat] of bikeSpecs) {
        const wF = new THREE.Mesh(wheelGeo, mats.screenBezel);
        wF.rotation.y = Math.PI / 2;
        wF.position.set(bx, 0.24, 0.22);
        const wR = wF.clone();
        wR.position.set(bx, 0.24, -0.28);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.46), fMat);
        frame.position.set(bx, 0.38, -0.03);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.03), mats.stainless);
        handle.position.set(bx, 0.56, 0.16);
        const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.12), mats.walnutWood);
        saddle.position.set(bx, 0.52, -0.18);
        group.add(wF, wR, frame, handle, saddle);
      }

      group.add(
        pad,
        tactile,
        backGlass,
        canopyFrame,
        canopyGlass,
        bench,
        mapBoard,
        mapScreen,
        signPost,
        stopBeacon,
        rack,
      );
      break;
    }
    default:
      return false;
  }
  return true;
}
