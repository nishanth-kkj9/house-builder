import * as THREE from "three";
import type { PlacementDecorations } from "../adjacency";
import type { ExteriorStyleId, PartType } from "../constructionRules";
import { enableShadows, getShingleMaterial, getSidingMaterial, type MaterialLibrary } from "./materials";

export function buildFinishPart(
  partType: PartType,
  mats: MaterialLibrary,
  style: ExteriorStyleId | undefined,
  group: THREE.Group,
  decorations?: PlacementDecorations,
): boolean {
  const sidingMat = getSidingMaterial(mats, style);
  const shingleMat = getShingleMaterial(mats, style);
  switch (partType) {
    case 'hardwood_floor': {
      const subfloor = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.02, 1.94), mats.timberDark);
      subfloor.position.y = 0.01;
      const planks = new THREE.Mesh(
        new THREE.BoxGeometry(1.94, 0.025, 1.94),
        decorations?.checkerAlt ? mats.oakDoor : mats.hardwood,
      );
      planks.position.y = 0.032;
      if (decorations?.checkerAlt) {
        planks.rotation.y = Math.PI / 2;
      }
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
      if (decorations?.pathJoinN) {
        const jn = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 0.4), mats.concrete);
        jn.position.set(0, 0.03, -1.05);
        group.add(jn);
      }
      if (decorations?.pathJoinS) {
        const js = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 0.4), mats.concrete);
        js.position.set(0, 0.03, 1.05);
        group.add(js);
      }
      if (decorations?.pathJoinE) {
        const je = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 1.36), mats.concrete);
        je.position.set(1.05, 0.03, 0);
        group.add(je);
      }
      if (decorations?.pathJoinW) {
        const jw = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 1.36), mats.concrete);
        jw.position.set(-1.05, 0.03, 0);
        group.add(jw);
      }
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
      // Concrete post collars + black steel posts at corners/ends + horizontal cedar slats + beveled cap rail
      const collarGeo = new THREE.BoxGeometry(0.18, 0.08, 0.18);
      const postGeo = new THREE.BoxGeometry(0.09, 1.56, 0.09);
      const showStart = decorations ? decorations.fencePostStart : true;
      const showEnd = decorations ? decorations.fencePostEnd : true;
      for (const [px, show] of [
        [-0.94, showStart],
        [0.94, showEnd],
      ] as const) {
        if (!show) continue;
        const collar = new THREE.Mesh(collarGeo, mats.concreteDark);
        collar.position.set(px, 0.04, 0);
        const post = new THREE.Mesh(postGeo, mats.screenBezel);
        post.position.set(px, 0.78, 0);
        group.add(collar, post);
      }
      const slatGeo = new THREE.BoxGeometry(1.98, 0.18, 0.055);
      for (let row = 0; row < 6; row++) {
        const slat = new THREE.Mesh(slatGeo, row % 2 === 0 ? mats.timberDark : mats.timber);
        slat.position.set(0, 0.2 + row * 0.22, 0);
        group.add(slat);
      }
      const capRail = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 0.12), mats.walnutWood);
      capRail.position.set(0, 1.52, 0);
      group.add(capRail);
      break;
    }

    case 'outdoor_bbq_grill': {
      // Flagstone patio pad + masonry brick BBQ island + stainless grill hood + glowing coals + cedar picnic table
      const patio = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.06, 1.84), mats.stone);
      patio.position.y = 0.03;
      const brickIsland = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.84, 0.62), mats.brick);
      brickIsland.position.set(0, 0.48, -0.5);
      const counter = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.68), mats.concreteDark);
      counter.position.set(0, 0.92, -0.5);

      // Stainless cabinet doors & brass handles
      for (const dx of [-0.36, 0.36]) {
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.04), mats.stainless);
        door.position.set(dx, 0.44, -0.18);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.03), mats.brass);
        handle.position.set(dx, 0.6, -0.155);
        group.add(door, handle);
      }

      // Stainless grill firebox, glowing charcoal embers, grate & raised hood
      const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.18, 0.48), mats.stainless);
      firebox.position.set(-0.22, 1.03, -0.5);
      const embers = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.36), mats.warmGlow);
      embers.position.set(-0.22, 1.06, -0.5);
      for (let g = -2; g <= 2; g++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.015, 0.02), mats.rebarSteel);
        bar.position.set(-0.22, 1.12, -0.5 + g * 0.075);
        group.add(bar);
      }
      const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 12, 1, false, 0, Math.PI), mats.stainless);
      hood.rotation.z = Math.PI / 2;
      hood.rotation.y = -0.35;
      hood.position.set(-0.22, 1.18, -0.66);
      const hoodHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 8), mats.brass);
      hoodHandle.rotation.z = Math.PI / 2;
      hoodHandle.position.set(-0.22, 1.38, -0.54);

      // Cutting board & platter on right prep counter
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 0.32), mats.hardwood);
      board.position.set(0.42, 0.965, -0.48);
      const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.025, 12), mats.ceramicPot);
      platter.position.set(0.42, 0.99, -0.48);

      // Cedar picnic table & front bench
      const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.055, 0.54), mats.timber);
      tableTop.position.set(0, 0.68, 0.42);
      const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.045, 0.26), mats.timberDark);
      benchSeat.position.set(0, 0.4, 0.78);
      for (const lx of [-0.46, 0.46]) {
        const legT = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.64, 0.42), mats.timberDark);
        legT.position.set(lx, 0.35, 0.42);
        const legB = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.38, 0.22), mats.timberDark);
        legB.position.set(lx, 0.21, 0.78);
        group.add(legT, legB);
      }
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.14, 8), mats.warmGlow);
      lantern.position.set(0.28, 0.78, 0.42);

      group.add(patio, brickIsland, counter, firebox, embers, hood, hoodHandle, board, platter, tableTop, benchSeat, lantern);
      break;
    }

    default:
      return false;
  }
  return true;
}
