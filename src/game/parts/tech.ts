import * as THREE from "three";
import type { ExteriorStyleId, PartType } from "../constructionRules";
import { enableShadows, getShingleMaterial, getSidingMaterial, type MaterialLibrary } from "./materials";

export function buildTechPart(partType: PartType, mats: MaterialLibrary, style: ExteriorStyleId | undefined, group: THREE.Group): boolean {
  const sidingMat = getSidingMaterial(mats, style);
  const shingleMat = getShingleMaterial(mats, style);
  switch (partType) {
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

    case 'vinyl_hifi_console': {
      // Mid-century walnut vinyl console + LP shelves + animated spinning turntable + vacuum-tube amp + tower speakers
      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.48, 0.46), mats.walnutWood);
      consoleBox.position.set(0, 0.38, -0.34);
      const topBoard = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.04, 0.48), mats.hardwood);
      topBoard.position.set(0, 0.63, -0.34);
      const legGeo = new THREE.CylinderGeometry(0.024, 0.016, 0.16, 8);
      for (const [lx, lz] of [
        [-0.52, -0.5],
        [0.52, -0.5],
        [-0.52, -0.18],
        [0.52, -0.18],
      ]) {
        const leg = new THREE.Mesh(legGeo, mats.brass);
        leg.position.set(lx, 0.08, lz);
        group.add(leg);
      }

      // Colored vinyl LP jackets stacked inside open shelf bay
      const lpRecess = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.34, 0.04), mats.screenBezel);
      lpRecess.position.set(0, 0.38, -0.13);
      const sleeveMats = [mats.petalRose, mats.plumageBlue, mats.petalGold, mats.sidingSage, mats.terracottaPot, mats.fabricCream];
      for (let i = 0; i < 12; i++) {
        const lp = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.31, 0.32), sleeveMats[i % sleeveMats.length]);
        lp.position.set(-0.46 + i * 0.048, 0.38, -0.26);
        group.add(lp);
      }

      // Hi-Fi turntable on left of console top with spinning LP platter
      const ttPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.36), mats.stainless);
      ttPlinth.position.set(-0.28, 0.68, -0.34);
      const platterPivot = new THREE.Group();
      platterPivot.position.set(-0.31, 0.72, -0.34);
      const vinylDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.016, 20), mats.screenBezel);
      const vinylLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.02, 14), mats.petalRose);
      const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.036, 8), mats.brass);
      spindle.position.y = 0.012;
      const cueMark = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.022, 0.014), mats.fabricCream);
      cueMark.position.set(0.09, 0.004, 0);
      platterPivot.add(vinylDisc, vinylLabel, spindle, cueMark);
      const tonearm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.22, 6), mats.rebarSteel);
      tonearm.rotation.x = Math.PI / 2;
      tonearm.rotation.z = 0.32;
      tonearm.position.set(-0.14, 0.74, -0.36);

      // Tube pre-amp on right of console top
      const ampBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.3), mats.screenBezel);
      ampBody.position.set(0.28, 0.71, -0.34);
      for (const tx of [0.16, 0.24, 0.32, 0.4]) {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.075, 8), mats.warmGlow);
        tube.position.set(tx, 0.8, -0.3);
        group.add(tube);
      }

      // Twin floorstanding hi-fi speakers flanking the console
      for (const sx of [-0.78, 0.78]) {
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.94, 0.32), mats.walnutWood);
        spk.position.set(sx, 0.47, -0.28);
        const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.86, 0.03), mats.screenBezel);
        baffle.position.set(sx, 0.47, -0.115);
        const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 14), mats.copper);
        woofer.rotation.x = Math.PI / 2;
        woofer.position.set(sx, 0.42, -0.105);
        const tweeter = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.035, 12), mats.brass);
        tweeter.rotation.x = Math.PI / 2;
        tweeter.position.set(sx, 0.72, -0.105);
        group.add(spk, baffle, woofer, tweeter);
      }

      group.add(consoleBox, topBoard, lpRecess, ttPlinth, platterPivot, tonearm, ampBody);
      group.userData.animalAnim = { kind: 'vinyl', platter: platterPivot };
      break;
    }

    case 'home_gym_rack': {
      // Interlocking dark gym floor mat + smart connected treadmill + 3-tier chrome dumbbell rack + kettlebell
      const mat = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.03, 1.66), mats.screenBezel);
      mat.position.set(0, 0.015, 0);

      // Smart treadmill on left (-X)
      const tmDeck = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 1.38), mats.concreteDark);
      tmDeck.position.set(-0.38, 0.1, 0.04);
      const tmBelt = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.02, 1.18), mats.screenBezel);
      tmBelt.position.set(-0.38, 0.165, 0.08);
      for (const px of [-0.68, -0.08]) {
        const upright = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.08, 0.09), mats.metalRoof);
        upright.position.set(px, 0.66, -0.5);
        upright.rotation.x = 0.12;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.42), mats.rebarSteel);
        rail.position.set(px, 0.96, -0.26);
        group.add(upright, rail);
      }
      const tmConsole = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.06), mats.screenBezel);
      tmConsole.position.set(-0.38, 1.24, -0.44);
      tmConsole.rotation.x = -0.35;
      const tmScreen = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.3, 0.07), mats.screenDisplay);
      tmScreen.position.set(-0.38, 1.24, -0.435);
      tmScreen.rotation.x = -0.35;

      // 3-tier A-frame steel dumbbell rack on right (+X)
      for (const rx of [0.22, 0.72]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.88, 0.42), mats.rebarSteel);
        post.position.set(rx, 0.46, -0.34);
        group.add(post);
      }
      for (let tier = 0; tier < 3; tier++) {
        const ty = 0.22 + tier * 0.26;
        const tz = -0.24 - tier * 0.06;
        const tray = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.035, 0.18), mats.screenBezel);
        tray.position.set(0.47, ty, tz);
        group.add(tray);
        for (const dx of [0.34, 0.6]) {
          const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 8), mats.stainless);
          handle.rotation.x = Math.PI / 2;
          handle.position.set(dx, ty + 0.06, tz);
          const bellA = new THREE.Mesh(new THREE.CylinderGeometry(0.055 - tier * 0.008, 0.055 - tier * 0.008, 0.045, 10), mats.screenBezel);
          bellA.rotation.x = Math.PI / 2;
          bellA.position.set(dx, ty + 0.06, tz - 0.07);
          const bellB = bellA.clone();
          bellB.position.set(dx, ty + 0.06, tz + 0.07);
          group.add(handle, bellA, bellB);
        }
      }

      // Adjustable gym bench & rolled yoga mat in front-right
      const benchPad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.84), mats.fabricSlate);
      benchPad.position.set(0.46, 0.42, 0.34);
      for (const bz of [0.02, 0.66]) {
        const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.06), mats.rebarSteel);
        bLeg.position.set(0.46, 0.21, bz);
        group.add(bLeg);
      }
      const yogaMat = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.56, 12), mats.ledTeal);
      yogaMat.rotation.z = Math.PI / 2;
      yogaMat.position.set(0.46, 0.1, -0.68);

      group.add(mat, tmDeck, tmBelt, tmConsole, tmScreen, benchPad, yogaMat);
      break;
    }

    default:
      return false;
  }
  return true;
}
