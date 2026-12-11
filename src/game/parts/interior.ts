import * as THREE from "three";
import type { ExteriorStyleId, PartType } from "../constructionRules";
import { enableShadows, getShingleMaterial, getSidingMaterial, type MaterialLibrary } from "./materials";

export function buildInteriorPart(partType: PartType, mats: MaterialLibrary, style: ExteriorStyleId | undefined, group: THREE.Group): boolean {
  const sidingMat = getSidingMaterial(mats, style);
  const shingleMat = getShingleMaterial(mats, style);
  switch (partType) {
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

    case 'grand_piano': {
      // Woven area rug + sculpted glossy black grand piano + cast-iron brass harp + propped lid + 88 keys + bench
      const rug = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.016, 1.74), mats.fabricCream);
      rug.position.set(0, 0.008, 0);
      group.add(rug);

      // Curved grand piano silhouette extruded horizontally
      const bodyShape = new THREE.Shape();
      bodyShape.moveTo(-0.62, -0.35);
      bodyShape.lineTo(-0.62, 0.62);
      bodyShape.quadraticCurveTo(-0.56, 0.92, -0.18, 0.92);
      bodyShape.bezierCurveTo(0.28, 0.92, 0.22, 0.32, 0.62, 0.06);
      bodyShape.lineTo(0.62, -0.35);
      bodyShape.closePath();

      const rimGeo = new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.018,
        bevelSegments: 2,
      });
      rimGeo.rotateX(-Math.PI / 2);
      const rim = new THREE.Mesh(rimGeo, mats.pianoGloss);
      rim.position.set(0, 0.64, -0.12);

      // Interior soundboard & gold harp plate
      const harpGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: 0.03, bevelEnabled: false });
      harpGeo.rotateX(-Math.PI / 2);
      const harp = new THREE.Mesh(harpGeo, mats.brass);
      harp.scale.set(0.86, 1, 0.86);
      harp.position.set(0, 0.82, -0.12);

      // Propped curved lid hinged on left side (-X)
      const lidShape = new THREE.Shape();
      lidShape.moveTo(0, -0.34);
      lidShape.lineTo(0, 0.62);
      lidShape.quadraticCurveTo(0.06, 0.92, 0.44, 0.92);
      lidShape.bezierCurveTo(0.9, 0.92, 0.84, 0.32, 1.24, 0.06);
      lidShape.lineTo(1.24, -0.34);
      lidShape.closePath();
      const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
        depth: 0.03,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      });
      lidGeo.rotateX(-Math.PI / 2);
      const lid = new THREE.Mesh(lidGeo, mats.pianoGloss);
      lid.position.set(-0.62, 0.88, -0.12);
      lid.rotation.z = 0.4;

      const propStick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 8), mats.brass);
      propStick.position.set(0.46, 1.07, -0.16);
      propStick.rotation.z = -0.26;

      // Keybed, white keys, black sharps & sheet music desk
      const keyBed = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.09, 0.24), mats.pianoGloss);
      keyBed.position.set(0, 0.68, 0.34);
      const whiteKeys = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.035, 0.14), mats.trimWhite);
      whiteKeys.position.set(0, 0.735, 0.37);
      const sharpGeo = new THREE.BoxGeometry(0.022, 0.028, 0.085);
      for (let i = -10; i <= 10; i++) {
        if (Math.abs(i) % 7 === 0 || Math.abs(i) % 7 === 3) continue;
        const sharp = new THREE.Mesh(sharpGeo, mats.screenBezel);
        sharp.position.set(i * 0.05, 0.755, 0.34);
        group.add(sharp);
      }
      const musicStand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.02), mats.pianoGloss);
      musicStand.position.set(0, 0.92, 0.2);
      musicStand.rotation.x = -0.24;
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.024), mats.fabricCream);
      sheet.position.set(0, 0.93, 0.205);
      sheet.rotation.x = -0.24;

      // 3 legs + brass casters + pedal lyre
      const legGeo = new THREE.CylinderGeometry(0.05, 0.035, 0.62, 10);
      const casterGeo = new THREE.CylinderGeometry(0.035, 0.04, 0.04, 10);
      for (const [lx, lz] of [
        [-0.5, 0.32],
        [0.5, 0.32],
        [-0.2, -0.78],
      ]) {
        const leg = new THREE.Mesh(legGeo, mats.pianoGloss);
        leg.position.set(lx, 0.33, lz);
        const caster = new THREE.Mesh(casterGeo, mats.brass);
        caster.position.set(lx, 0.03, lz);
        group.add(leg, caster);
      }
      for (const px of [-0.08, 0.08]) {
        const lyrePost = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 8), mats.pianoGloss);
        lyrePost.position.set(px, 0.36, 0.26);
        group.add(lyrePost);
      }
      const pedalBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.08), mats.pianoGloss);
      pedalBox.position.set(0, 0.08, 0.26);
      for (const px of [-0.05, 0, 0.05]) {
        const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.02, 0.09), mats.brass);
        pedal.position.set(px, 0.06, 0.31);
        group.add(pedal);
      }

      // Tufted concert piano bench
      const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.34), mats.fabricSlate);
      benchSeat.position.set(0, 0.48, 0.68);
      const bLegGeo = new THREE.CylinderGeometry(0.028, 0.02, 0.44, 8);
      for (const [bx, bz] of [
        [-0.32, 0.55],
        [0.32, 0.55],
        [-0.32, 0.81],
        [0.32, 0.81],
      ]) {
        const bl = new THREE.Mesh(bLegGeo, mats.pianoGloss);
        bl.position.set(bx, 0.23, bz);
        group.add(bl);
      }

      group.add(rim, harp, lid, propStick, keyBed, whiteKeys, musicStand, sheet, pedalBox, benchSeat);
      break;
    }

    case 'library_reading_nook': {
      // Woven rug + full-height walnut bookcase with brass rolling ladder + tufted lounge chair + brass floor lamp
      const rug = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.016, 1.56), mats.fabricCream);
      rug.position.set(0, 0.008, 0.05);
      const caseBody = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.84, 0.38), mats.walnutWood);
      caseBody.position.set(0, 0.92, -0.58);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.08, 0.44), mats.walnutWood);
      crown.position.set(0, 1.86, -0.56);
      const recessBack = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.66, 0.04), mats.screenBezel);
      recessBack.position.set(0, 0.92, -0.42);
      const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.52, 8), mats.brass);
      railBar.rotation.z = Math.PI / 2;
      railBar.position.set(0, 1.56, -0.35);

      const bookPalette = [mats.brick, mats.shutterNavy, mats.leafOlive, mats.terracottaPot, mats.petalGold];
      for (let shelf = 0; shelf < 4; shelf++) {
        const sy = 0.28 + shelf * 0.4;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.04, 0.34), mats.hardwood);
        plank.position.set(0, sy, -0.52);
        group.add(plank);
        for (let b = 0; b < 9; b++) {
          const bh = 0.2 + ((b + shelf) % 3) * 0.045;
          const book = new THREE.Mesh(new THREE.BoxGeometry(0.085, bh, 0.22), bookPalette[(b + shelf) % bookPalette.length]);
          book.position.set(-0.56 + b * 0.14, sy + 0.02 + bh / 2, -0.49);
          group.add(book);
        }
      }

      // Rolling library ladder
      const ladder = new THREE.Group();
      ladder.position.set(0.46, 0, -0.2);
      ladder.rotation.x = -0.2;
      for (const lx of [-0.14, 0.14]) {
        const stile = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.62, 0.05), mats.oakDoor);
        stile.position.set(lx, 0.81, 0);
        ladder.add(stile);
      }
      for (let r = 0; r < 5; r++) {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.06), mats.hardwood);
        rung.position.set(0, 0.26 + r * 0.28, 0);
        ladder.add(rung);
      }
      group.add(ladder);

      // Cozy reading armchair + side table + brass arc lamp
      const chair = new THREE.Group();
      chair.position.set(-0.28, 0, 0.36);
      chair.rotation.y = 0.42;
      const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.58), mats.fabricSlate);
      cSeat.position.set(0, 0.28, 0);
      const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.14), mats.fabricSlate);
      cBack.position.set(0, 0.56, -0.24);
      cBack.rotation.x = -0.14;
      for (const ax of [-0.28, 0.28]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.54), mats.fabricSlate);
        arm.position.set(ax, 0.42, 0);
        chair.add(arm);
      }
      const cLegGeo = new THREE.CylinderGeometry(0.022, 0.016, 0.2, 8);
      for (const [lx, lz] of [
        [-0.24, -0.22],
        [0.24, -0.22],
        [-0.24, 0.22],
        [0.24, 0.22],
      ]) {
        const cl = new THREE.Mesh(cLegGeo, mats.walnutWood);
        cl.position.set(lx, 0.1, lz);
        chair.add(cl);
      }
      group.add(chair);

      const sTableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 14), mats.walnutWood);
      sTableTop.position.set(0.36, 0.52, 0.44);
      const sTableStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.1, 0.5, 10), mats.brass);
      sTableStem.position.set(0.36, 0.26, 0.44);
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.075, 10), mats.ceramicPot);
      mug.position.set(0.36, 0.57, 0.44);

      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.04, 14), mats.brass);
      lampBase.position.set(-0.68, 0.03, 0.06);
      const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.56, 8), mats.brass);
      lampPole.position.set(-0.68, 0.8, 0.06);
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.22, 14), mats.warmGlow);
      lampShade.position.set(-0.58, 1.52, 0.14);

      group.add(rug, caseBody, crown, recessBack, railBar, sTableTop, sTableStem, mug, lampBase, lampPole, lampShade);
      break;
    }

    default:
      return false;
  }
  return true;
}
