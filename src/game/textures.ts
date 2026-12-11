import * as THREE from 'three';

export interface ProceduralTextureSet {
  grassColor: THREE.Texture;
  gravelColor: THREE.CanvasTexture;
  concreteColor: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  timberColor: THREE.CanvasTexture;
  timberBump: THREE.CanvasTexture;
  brickColor: THREE.Texture;
  brickBump: THREE.CanvasTexture;
  sidingColor: THREE.CanvasTexture;
  sidingBump: THREE.CanvasTexture;
  shingleColor: THREE.Texture;
  shingleBump: THREE.CanvasTexture;
  hardwoodColor: THREE.CanvasTexture;
  hardwoodRoughness: THREE.CanvasTexture;
  stoneColor: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  cobbleColor: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

const PHOTO_TEXTURE_PATHS = {
  grass: '/src/assets/images/tex_meadow_turf_1796460129919.jpg',
  brick: '/src/assets/images/tex_brick_masonry_1796460130139.jpg',
  shingle: '/src/assets/images/tex_slate_shingles_1796460129920.jpg',
};

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function upgradeTextureWithPhoto(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  fallbackTex: THREE.CanvasTexture,
  url: string,
): THREE.Texture {
  if (typeof Image === 'undefined') return fallbackTex;
  const load = () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      fallbackTex.needsUpdate = true;
    };
    img.src = url;
  };
  const win = typeof window !== 'undefined' ? (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }) : undefined;
  if (win && typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(load, { timeout: 1200 });
  } else if (typeof setTimeout === 'function') {
    setTimeout(load, 150);
  } else {
    load();
  }
  return fallbackTex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(8, maxAnisotropy));
  const allTextures: THREE.Texture[] = [];
  const reg = <T extends THREE.Texture>(t: T): T => {
    allTextures.push(t);
    return t;
  };

  // 1. Grass meadow (photorealistic seamless turf hot-swapped onto procedural base)
  const [grassC, grassCtx] = makeCanvas(512);
  {
    const rng = seededRand(101);
    grassCtx.fillStyle = '#4e6f3a';
    grassCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6500; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      const shade = rng();
      grassCtx.fillStyle =
        shade > 0.65
          ? 'rgba(104, 142, 76, 0.45)'
          : shade > 0.3
            ? 'rgba(66, 96, 48, 0.45)'
            : 'rgba(116, 134, 74, 0.38)';
      grassCtx.fillRect(x, y, 1.5 + rng() * 2, 3 + rng() * 5);
    }
  }
  const grassColor = reg(
    upgradeTextureWithPhoto(
      grassC,
      grassCtx,
      finalizeTexture(grassC, true, aniso, 46, 46),
      PHOTO_TEXTURE_PATHS.grass,
    ),
  );

  // 2. Crushed limestone gravel driveway & graded pad
  const [gravC, gravCtx] = makeCanvas(512);
  {
    const rng = seededRand(202);
    gravCtx.fillStyle = '#928c80';
    gravCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6200; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      const v = Math.floor(110 + rng() * 68);
      gravCtx.fillStyle = `rgb(${v}, ${v - 4}, ${v - 10})`;
      const s = 1.5 + rng() * 3.5;
      gravCtx.fillRect(x, y, s, s);
    }
  }
  const gravelColor = reg(finalizeTexture(gravC, true, aniso, 7, 7));

  // 3. Poured Brushed Concrete (color + bump)
  const [concC, concCtx] = makeCanvas(512);
  const [concB, concBCtx] = makeCanvas(512);
  {
    const rng = seededRand(303);
    concCtx.fillStyle = '#b6babd';
    concCtx.fillRect(0, 0, 512, 512);
    concBCtx.fillStyle = '#808080';
    concBCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 6500; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      const delta = (rng() - 0.5) * 28;
      const c = Math.max(95, Math.min(220, Math.round(178 + delta)));
      concCtx.fillStyle = `rgb(${c}, ${c + 2}, ${c + 4})`;
      concCtx.fillRect(x, y, 2, 2);
      const b = Math.max(40, Math.min(220, Math.round(128 + delta * 1.5)));
      concBCtx.fillStyle = `rgb(${b}, ${b}, ${b})`;
      concBCtx.fillRect(x, y, 2, 2);
    }
    // Expansion control joint border
    concCtx.strokeStyle = 'rgba(68, 72, 78, 0.35)';
    concCtx.lineWidth = 3;
    concCtx.strokeRect(3, 3, 506, 506);
    concBCtx.strokeStyle = '#303030';
    concBCtx.lineWidth = 5;
    concBCtx.strokeRect(3, 3, 506, 506);
  }
  const concreteColor = reg(finalizeTexture(concC, true, aniso, 1, 1));
  const concreteBump = reg(finalizeTexture(concB, false, aniso, 1, 1));

  // 4. Timber / Framing Lumber (512x512 fine grain)
  const [timC, timCtx] = makeCanvas(512);
  const [timB, timBCtx] = makeCanvas(512);
  {
    const rng = seededRand(404);
    timCtx.fillStyle = '#cfa16c';
    timCtx.fillRect(0, 0, 512, 512);
    timBCtx.fillStyle = '#888888';
    timBCtx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.12) * 10 + (rng() - 0.5) * 14;
      const r = Math.min(235, Math.max(150, Math.round(205 + wave)));
      const g = Math.min(200, Math.max(115, Math.round(156 + wave * 0.85)));
      const b = Math.min(160, Math.max(75, Math.round(104 + wave * 0.65)));
      timCtx.fillStyle = `rgb(${r},${g},${b})`;
      timCtx.fillRect(0, y, 512, 2);

      const bv = Math.round(128 + wave * 1.5);
      timBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      timBCtx.fillRect(0, y, 512, 2);
    }
  }
  const timberColor = reg(finalizeTexture(timC, true, aniso, 1, 1));
  const timberBump = reg(finalizeTexture(timB, false, aniso, 1, 1));

  // 5. Running-bond Clay Brick (photorealistic photo + matching procedural bump)
  const [brkC, brkCtx] = makeCanvas(256);
  const [brkB, brkBCtx] = makeCanvas(256);
  {
    const rng = seededRand(505);
    brkCtx.fillStyle = '#cdc6ba';
    brkCtx.fillRect(0, 0, 256, 256);
    brkBCtx.fillStyle = '#383838';
    brkBCtx.fillRect(0, 0, 256, 256);

    const rows = 8;
    const cols = 4;
    const brickH = 256 / rows;
    const brickW = 256 / cols;
    const mortar = 3;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (brickW / 2);
      for (let c = -1; c <= cols; c++) {
        const bx = c * brickW + offset + mortar / 2;
        const by = r * brickH + mortar / 2;
        const bw = brickW - mortar;
        const bh = brickH - mortar;

        const tone = rng();
        const red = Math.round(152 + tone * 34);
        const green = Math.round(68 + tone * 24);
        const blue = Math.round(52 + tone * 18);
        brkCtx.fillStyle = `rgb(${red},${green},${blue})`;
        brkCtx.fillRect(bx, by, bw, bh);

        const bv = Math.round(185 + (rng() - 0.5) * 30);
        brkBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        brkBCtx.fillRect(bx, by, bw, bh);
      }
    }
  }
  const brickColor = reg(
    upgradeTextureWithPhoto(
      brkC,
      brkCtx,
      finalizeTexture(brkC, true, aniso, 1.5, 0.85),
      PHOTO_TEXTURE_PATHS.brick,
    ),
  );
  const brickBump = reg(finalizeTexture(brkB, false, aniso, 1.5, 0.85));

  // 6. Craftsman Clapboard Lap Siding (warm sage-linen exterior finish)
  const [sidC, sidCtx] = makeCanvas(512);
  const [sidB, sidBCtx] = makeCanvas(512);
  {
    const rng = seededRand(606);
    sidCtx.fillStyle = '#d5d1c6';
    sidCtx.fillRect(0, 0, 512, 512);
    sidBCtx.fillStyle = '#909090';
    sidBCtx.fillRect(0, 0, 512, 512);

    const planks = 10;
    const ph = 512 / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * ph;
      const grad = sidCtx.createLinearGradient(0, y, 0, y + ph);
      const tint = (rng() - 0.5) * 8;
      const baseR = Math.round(218 + tint);
      const baseG = Math.round(213 + tint);
      const baseB = Math.round(201 + tint);
      grad.addColorStop(0, `rgb(${baseR},${baseG},${baseB})`);
      grad.addColorStop(0.84, `rgb(${baseR - 14},${baseG - 14},${baseB - 13})`);
      grad.addColorStop(1, `rgb(${baseR - 54},${baseG - 54},${baseB - 52})`);
      sidCtx.fillStyle = grad;
      sidCtx.fillRect(0, y, 512, ph);

      const bGrad = sidBCtx.createLinearGradient(0, y, 0, y + ph);
      bGrad.addColorStop(0, '#d0d0d0');
      bGrad.addColorStop(0.86, '#969696');
      bGrad.addColorStop(1, '#262626');
      sidBCtx.fillStyle = bGrad;
      sidBCtx.fillRect(0, y, 512, ph);
    }
  }
  const sidingColor = reg(finalizeTexture(sidC, true, aniso, 1, 2));
  const sidingBump = reg(finalizeTexture(sidB, false, aniso, 1, 2));

  // 7. Architectural Slate Roof Shingles (photorealistic photo + matching bump)
  const [shgC, shgCtx] = makeCanvas(256);
  const [shgB, shgBCtx] = makeCanvas(256);
  {
    const rng = seededRand(707);
    shgCtx.fillStyle = '#363d46';
    shgCtx.fillRect(0, 0, 256, 256);
    shgBCtx.fillStyle = '#404040';
    shgBCtx.fillRect(0, 0, 256, 256);

    const rows = 8;
    const cols = 4;
    const sh = 256 / rows;
    const sw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (sw / 2);
      for (let c = -1; c <= cols; c++) {
        const x = c * sw + off;
        const y = r * sh;
        const v = Math.round(48 + rng() * 24);
        shgCtx.fillStyle = `rgb(${v}, ${v + 5}, ${v + 12})`;
        shgCtx.fillRect(x + 1, y + 1, sw - 2, sh - 3);
        const bv = Math.round(145 + rng() * 55);
        shgBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        shgBCtx.fillRect(x + 1, y + 1, sw - 2, sh - 3);
      }
    }
  }
  const shingleColor = reg(
    upgradeTextureWithPhoto(
      shgC,
      shgCtx,
      finalizeTexture(shgC, true, aniso, 1.8, 2.2),
      PHOTO_TEXTURE_PATHS.shingle,
    ),
  );
  const shingleBump = reg(finalizeTexture(shgB, false, aniso, 1.8, 2.2));

  // 8. Oak Hardwood Flooring (512x512 planks + roughness)
  const [hdC, hdCtx] = makeCanvas(512);
  const [hdR, hdRCtx] = makeCanvas(512);
  {
    const rng = seededRand(808);
    hdCtx.fillStyle = '#a87444';
    hdCtx.fillRect(0, 0, 512, 512);
    hdRCtx.fillStyle = '#707070';
    hdRCtx.fillRect(0, 0, 512, 512);

    const rows = 10;
    const ph = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * ph;
      let x = -(rng() * 96);
      while (x < 512) {
        const len = 110 + rng() * 140;
        const tone = (rng() - 0.5) * 28;
        const rr = Math.round(168 + tone);
        const gg = Math.round(115 + tone * 0.75);
        const bb = Math.round(68 + tone * 0.55);
        hdCtx.fillStyle = `rgb(${rr},${gg},${bb})`;
        hdCtx.fillRect(x + 1, y + 1, len - 2, ph - 2);
        hdCtx.strokeStyle = 'rgba(55, 34, 18, 0.45)';
        hdCtx.strokeRect(x, y, len, ph);

        const rv = Math.round(85 + rng() * 45);
        hdRCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        hdRCtx.fillRect(x + 1, y + 1, len - 2, ph - 2);
        x += len;
      }
    }
  }
  const hardwoodColor = reg(finalizeTexture(hdC, true, aniso, 2, 2));
  const hardwoodRoughness = reg(finalizeTexture(hdR, false, aniso, 2, 2));

  // 9. Fieldstone Chimney (512x512)
  const [stnC, stnCtx] = makeCanvas(512);
  const [stnB, stnBCtx] = makeCanvas(512);
  {
    const rng = seededRand(909);
    stnCtx.fillStyle = '#6f6a63';
    stnCtx.fillRect(0, 0, 512, 512);
    stnBCtx.fillStyle = '#383838';
    stnBCtx.fillRect(0, 0, 512, 512);

    const rows = 10;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      let x = 0;
      const y = r * rh;
      while (x < 512) {
        const w = 55 + rng() * 75;
        const v = Math.round(108 + rng() * 52);
        const warm = Math.round(rng() * 16);
        stnCtx.fillStyle = `rgb(${v + warm}, ${v + Math.floor(warm * 0.5)}, ${v - 4})`;
        stnCtx.fillRect(x + 3, y + 3, Math.min(w - 6, 512 - x - 3), rh - 6);
        const bv = Math.round(160 + rng() * 70);
        stnBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        stnBCtx.fillRect(x + 3, y + 3, Math.min(w - 6, 512 - x - 3), rh - 6);
        x += w;
      }
    }
  }
  const stoneColor = reg(finalizeTexture(stnC, true, aniso, 1, 3));
  const stoneBump = reg(finalizeTexture(stnB, false, aniso, 1, 3));

  // 9b. Village Cobblestone Plaza & Street Paving (512x512)
  const [cobC, cobCtx] = makeCanvas(512);
  const [cobB, cobBCtx] = makeCanvas(512);
  {
    const rng = seededRand(955);
    cobCtx.fillStyle = '#5c5952';
    cobCtx.fillRect(0, 0, 512, 512);
    cobBCtx.fillStyle = '#2d2d2d';
    cobBCtx.fillRect(0, 0, 512, 512);

    const rows = 8;
    const cols = 8;
    const cw = 512 / cols;
    const ch = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * ch;
        const shade = Math.round(126 + rng() * 44);
        const warm = Math.round((rng() - 0.35) * 20);
        cobCtx.fillStyle = `rgb(${shade + warm}, ${shade + Math.round(warm * 0.4)}, ${shade - 4})`;
        cobCtx.beginPath();
        cobCtx.roundRect(x + 3, y + 3, cw - 6, ch - 6, 8);
        cobCtx.fill();

        const bv = Math.round(165 + rng() * 65);
        cobBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        cobBCtx.beginPath();
        cobBCtx.roundRect(x + 3, y + 3, cw - 6, ch - 6, 8);
        cobBCtx.fill();
      }
    }
  }
  const cobbleColor = reg(finalizeTexture(cobC, true, aniso, 1, 1));
  const cobbleBump = reg(finalizeTexture(cobB, false, aniso, 1, 1));

  // 10. Soft radial contact shadow
  const [shC, shCtx] = makeCanvas(128);
  {
    const g = shCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, 'rgba(12, 16, 20, 0.72)');
    g.addColorStop(0.55, 'rgba(12, 16, 20, 0.30)');
    g.addColorStop(1, 'rgba(12, 16, 20, 0)');
    shCtx.fillStyle = g;
    shCtx.fillRect(0, 0, 128, 128);
  }
  const contactShadow = reg(finalizeTexture(shC, true, 1, 1, 1));
  contactShadow.wrapS = THREE.ClampToEdgeWrapping;
  contactShadow.wrapT = THREE.ClampToEdgeWrapping;

  return {
    grassColor,
    gravelColor,
    concreteColor,
    concreteBump,
    timberColor,
    timberBump,
    brickColor,
    brickBump,
    sidingColor,
    sidingBump,
    shingleColor,
    shingleBump,
    hardwoodColor,
    hardwoodRoughness,
    stoneColor,
    stoneBump,
    cobbleColor,
    cobbleBump,
    contactShadow,
    dispose: () => {
      for (const tex of allTextures) tex.dispose();
    },
  };
}
