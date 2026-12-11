import * as THREE from "three";
import type { PlacementDecorations } from "../adjacency";
import type { ExteriorStyleId, PartType } from "../constructionRules";
import { enableShadows, getShingleMaterial, getSidingMaterial, type MaterialLibrary } from "./materials";

/**
 * Builds a realistic composite gable-end siding triangle with attic louver vent & rake trim.
 */
export function buildGableWallMesh(mats: MaterialLibrary, sidingMat?: THREE.Material): THREE.Group {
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
  const sidingPanel = new THREE.Mesh(geo, sidingMat ?? mats.siding);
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

function addWallCornerPosts(
  group: THREE.Group,
  decorations: PlacementDecorations | undefined,
  mat: THREE.Material,
  width = 0.16,
) {
  if (!decorations) return;
  if (decorations.cornerStart) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(width, 2.55, 0.24), mat);
    post.position.set(-1.0, 1.275, 0);
    group.add(post);
  }
  if (decorations.cornerEnd) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(width, 2.55, 0.24), mat);
    post.position.set(1.0, 1.275, 0);
    group.add(post);
  }
}

export function buildStructurePart(
  partType: PartType,
  mats: MaterialLibrary,
  variant: "solid" | "window" | "door" | undefined,
  style: ExteriorStyleId | undefined,
  group: THREE.Group,
  decorations?: PlacementDecorations,
): boolean {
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
      addWallCornerPosts(group, decorations, mats.timberDark, 0.14);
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
      addWallCornerPosts(group, decorations, mats.timberDark, 0.14);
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
      if (decorations?.gableStart) {
        const gStart = buildGableWallMesh(mats, sidingMat);
        gStart.position.set(-0.92, 0, 0);
        group.add(gStart);
      }
      if (decorations?.gableEnd) {
        const gEnd = buildGableWallMesh(mats, sidingMat);
        gEnd.position.set(0.92, 0, 0);
        group.add(gEnd);
      }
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
      addWallCornerPosts(group, decorations, mats.trimWhite, 0.18);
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

      if (decorations?.eaveSeam) {
        const eaveFlashing = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.09, 0.24), mats.copper);
        eaveFlashing.position.set(0, 0.04, -slopeLen / 2 + 0.08);
        pitchGroup.add(eaveFlashing);
      }

      pitchGroup.add(deck, shingles, ridgeCap, fascia, gutter);
      group.add(pitchGroup);
      break;
    }

    case 'metal_roof': {
      const slopeAngle = Math.atan2(1.75, 3.1);
      const slopeLen = Math.hypot(3.1, 1.75) + 0.5;
      const pitchGroup = new THREE.Group();
      pitchGroup.rotation.x = slopeAngle;

      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.08, slopeLen), mats.timberDark);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.055, slopeLen), mats.metalRoof);
      panel.position.y = 0.055;

      // Standing-seam ribs running up the roof slope
      const seamGeo = new THREE.BoxGeometry(0.045, 0.055, slopeLen);
      for (const sx of [-0.82, -0.41, 0, 0.41, 0.82]) {
        const seam = new THREE.Mesh(seamGeo, mats.rebarSteel);
        seam.position.set(sx, 0.095, 0);
        pitchGroup.add(seam);
      }

      // Snow guard bar near lower eave + ridge cap + fascia + gutter
      const snowGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.02, 8), mats.copper);
      snowGuard.rotation.z = Math.PI / 2;
      snowGuard.position.set(0, 0.125, -slopeLen / 2 + 0.55);

      const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.11, 0.24), mats.rebarSteel);
      ridgeCap.position.set(0, 0.095, slopeLen / 2 - 0.12);

      const fascia = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 0.05), mats.trimWhite);
      fascia.position.set(0, -0.02, -slopeLen / 2 + 0.03);

      const gutter = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.08, 0.1), mats.trimWhite);
      gutter.position.set(0, -0.04, -slopeLen / 2 - 0.04);

      if (decorations?.eaveSeam) {
        const eaveFlashing = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.09, 0.24), mats.copper);
        eaveFlashing.position.set(0, 0.04, -slopeLen / 2 + 0.08);
        pitchGroup.add(eaveFlashing);
      }

      pitchGroup.add(deck, panel, snowGuard, ridgeCap, fascia, gutter);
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

      if (decorations?.eaveSeam) {
        const eaveFlashing = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.09, 0.24), mats.copper);
        eaveFlashing.position.set(0, 0.04, -slopeLen / 2 + 0.08);
        pitchGroup.add(eaveFlashing);
      }

      pitchGroup.add(curb, skylightGlass, midBar, ridgeCap, fascia, gutter);
      group.add(pitchGroup);
      break;
    }

    default:
      return false;
  }
  return true;
}
