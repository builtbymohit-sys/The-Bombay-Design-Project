import * as THREE from 'three';
import type { MaterialId } from '../data/materials';

/* ------------------------------------------------------------------ */
/*  Deterministic, tileable noise helpers — everything is made in code */
/* ------------------------------------------------------------------ */

type RGB = [number, number, number];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixRGB = (a: RGB, b: RGB, t: number): RGB => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

function hash2(ix: number, iy: number, seed: number) {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number, period: number, seed: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const p = Math.max(1, Math.round(period));
  const wrap = (n: number) => ((n % p) + p) % p;
  const a = hash2(wrap(xi), wrap(yi), seed);
  const b = hash2(wrap(xi + 1), wrap(yi), seed);
  const c = hash2(wrap(xi), wrap(yi + 1), seed);
  const d = hash2(wrap(xi + 1), wrap(yi + 1), seed);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

/** Tileable fbm over [0, period) input space. */
function fbm(x: number, y: number, period: number, seed: number, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x * freq, y * freq, period * freq, seed + i * 19.3);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

/* ------------------------------------------------------------------ */
/*  Texture builder                                                    */
/* ------------------------------------------------------------------ */

interface BuiltSet {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  rough?: THREE.CanvasTexture;
}

function createCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function toTexture(canvas: HTMLCanvasElement, srgb: boolean, repeat: [number, number]) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

interface SurfaceDef {
  size?: number;
  repeat?: [number, number];
  color: (u: number, v: number) => RGB;
  bump?: (u: number, v: number) => number;
  rough?: (u: number, v: number) => number;
}

function buildSurface({ size = 512, repeat = [1, 1], color, bump, rough }: SurfaceDef): BuiltSet {
  const cCanvas = createCanvas(size, size);
  const cCtx = cCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(size, size);

  let bImg: ImageData | null = null;
  let bCtx: CanvasRenderingContext2D | null = null;
  if (bump) {
    const bCanvas = createCanvas(size, size);
    bCtx = bCanvas.getContext('2d')!;
    bImg = bCtx.createImageData(size, size);
  }

  let rCanvas: HTMLCanvasElement | null = null;
  let rImg: ImageData | null = null;
  if (rough) {
    rCanvas = createCanvas(size, size);
    const rCtx = rCanvas.getContext('2d')!;
    rImg = rCtx.createImageData(size, size);
    (rCanvas as HTMLCanvasElement & { _ctx?: CanvasRenderingContext2D })._ctx = rCtx;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      const i = (y * size + x) * 4;
      const [r, g, b] = color(u, v);
      cImg.data[i] = clamp(r, 0, 255);
      cImg.data[i + 1] = clamp(g, 0, 255);
      cImg.data[i + 2] = clamp(b, 0, 255);
      cImg.data[i + 3] = 255;
      if (bImg) {
        const bv = clamp(bump!(u, v), 0, 1) * 255;
        bImg.data[i] = bv;
        bImg.data[i + 1] = bv;
        bImg.data[i + 2] = bv;
        bImg.data[i + 3] = 255;
      }
      if (rImg) {
        const rv = clamp(rough!(u, v), 0, 1) * 255;
        rImg.data[i] = rv;
        rImg.data[i + 1] = rv;
        rImg.data[i + 2] = rv;
        rImg.data[i + 3] = 255;
      }
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  let bTex: THREE.CanvasTexture | null = null;
  let bCanvas: HTMLCanvasElement | null = null;
  if (bCtx && bImg) {
    bCtx.putImageData(bImg, 0, 0);
    bCanvas = bCtx.canvas;
    bTex = toTexture(bCanvas, false, repeat);
  }

  let rTex: THREE.CanvasTexture | undefined;
  if (rCanvas && rImg) {
    const rCtx = (rCanvas as HTMLCanvasElement & { _ctx?: CanvasRenderingContext2D })._ctx!;
    rCtx.putImageData(rImg, 0, 0);
    rTex = toTexture(rCanvas, false, repeat);
  }

  return {
    map: toTexture(cCanvas, true, repeat),
    bump: bTex ?? toTexture(cCanvas, false, repeat),
    rough: rTex,
  };
}

/* ------------------------------------------------------------------ */
/*  Individual surfaces                                                */
/* ------------------------------------------------------------------ */

function limestoneFloor() {
  return buildSurface({
    size: 512,
    repeat: [4, 4],
    color: (u, v) => {
      const gx = Math.abs((u * 2) % 1);
      const gy = Math.abs((v * 2) % 1);
      const grout = gx < 0.009 || gy < 0.009 || gx > 0.991 || gy > 0.991;
      const n = fbm(u * 4, v * 4, 4, 2.1, 4);
      const fine = valueNoise(u * 160, v * 160, 160, 8.4) * 0.06;
      const vein = Math.pow(fbm(u * 3, v * 7, 6, 9.7, 3), 3) * 0.18;
      const base: RGB = [232, 225, 212];
      const warm: RGB = [219, 207, 189];
      let c = mixRGB(base, warm, clamp((n - 0.32) * 1.8 + vein, 0, 1));
      c = c.map((x) => x + (fine - 0.03) * 70) as RGB;
      if (grout) {
        c = c.map((x) => x * 0.73) as RGB;
      }
      return c;
    },
    bump: (u, v) => {
      const gx = Math.abs((u * 2) % 1);
      const gy = Math.abs((v * 2) % 1);
      const grout = gx < 0.009 || gy < 0.009 || gx > 0.991 || gy > 0.991;
      const n = fbm(u * 4, v * 4, 4, 2.1, 4);
      if (grout) return 0.22;
      return 0.5 + (n - 0.5) * 0.16 + (valueNoise(u * 180, v * 180, 180, 4) - 0.5) * 0.08;
    },
  });
}

function travertine() {
  const baseA: RGB = [222, 209, 189];
  const baseB: RGB = [241, 233, 219];
  const veinCol: RGB = [172, 151, 123];
  const poreCol: RGB = [126, 108, 86];
  return buildSurface({
    size: 512,
    repeat: [1, 1],
    color: (u, v) => {
      const warp = fbm(u * 2, v * 2, 2, 4.2, 3);
      const bed = 0.5 + 0.5 * Math.sin((v * 9 + warp * 2.4) * Math.PI * 2);
      const n = fbm(u * 3, v * 8, 8, 7.7, 4);
      let c = mixRGB(baseA, baseB, clamp(bed * 0.55 + n * 0.55, 0, 1));
      const vein = Math.pow(fbm(u * 2, v * 11, 11, 12.4, 3), 4);
      c = mixRGB(c, veinCol, clamp(vein * 1.6, 0, 0.75));
      const pore = valueNoise(u * 105, v * 36, 105, 3.3);
      const poreFine = valueNoise(u * 210, v * 72, 210, 5.1);
      if (pore > 0.84 || (poreFine > 0.9 && pore > 0.65)) {
        const k = clamp((pore - 0.78) * 5, 0, 0.72);
        c = mixRGB(c, poreCol, k);
      }
      return c;
    },
    bump: (u, v) => {
      const bed = 0.5 + 0.5 * Math.sin((v * 9 + fbm(u * 2, v * 2, 2, 4.2, 3) * 2.4) * Math.PI * 2);
      const n = fbm(u * 3, v * 8, 8, 7.7, 4);
      let b = 0.5 + (bed - 0.5) * 0.14 + (n - 0.5) * 0.16;
      const pore = valueNoise(u * 105, v * 36, 105, 3.3);
      const poreFine = valueNoise(u * 210, v * 72, 210, 5.1);
      if (pore > 0.84 || (poreFine > 0.9 && pore > 0.65)) b -= 0.3 * clamp((pore - 0.76) * 5, 0, 1);
      return b;
    },
  });
}

function plaster() {
  const base: RGB = [235, 229, 217];
  const cool: RGB = [219, 212, 199];
  const warm: RGB = [245, 240, 230];
  return buildSurface({
    size: 512,
    repeat: [1, 1],
    color: (u, v) => {
      const n1 = fbm(u * 3, v * 3, 3, 1.7, 5);
      const n2 = fbm(u * 7, v * 7, 7, 8.9, 4);
      const swirl = 0.5 + 0.5 * Math.sin((u * 3.2 + v * 2.1 + n1 * 1.8) * Math.PI * 2);
      let c = mixRGB(cool, base, clamp(n1 * 1.4, 0, 1));
      c = mixRGB(c, warm, clamp((n2 - 0.42) * 1.5 + swirl * 0.2, 0, 0.55));
      return c;
    },
    bump: (u, v) => {
      const n1 = fbm(u * 3, v * 3, 3, 1.7, 5);
      const n2 = fbm(u * 10, v * 10, 10, 2.9, 3);
      const trowel = 0.5 + 0.5 * Math.sin((u * 5 + v * 3 + n1 * 2.2) * Math.PI * 2);
      return 0.5 + (n1 - 0.5) * 0.08 + (trowel - 0.5) * 0.06 + (n2 - 0.5) * 0.05;
    },
  });
}

function warmOak() {
  const dark: RGB = [104, 72, 44];
  const mid: RGB = [154, 112, 70];
  const light: RGB = [190, 150, 102];
  return buildSurface({
    size: 512,
    repeat: [1, 1],
    color: (u, v) => {
      const warp = fbm(u * 2, v * 2, 2, 3.1, 3);
      const grain = fbm(u * 14 + warp * 1.2, v * 2, 16, 11.4, 4);
      const rings = 0.5 + 0.5 * Math.sin((u * 22 + warp * 5 + fbm(u * 4, v * 1, 4, 5.7, 2) * 3) * Math.PI * 2);
      let c = mixRGB(dark, mid, clamp(grain * 1.25, 0, 1));
      c = mixRGB(c, light, clamp((rings - 0.55) * 1.6, 0, 0.65));
      const pore = valueNoise(u * 128, v * 8, 128, 2.4);
      if (pore > 0.82) c = c.map((x) => x * 0.78) as RGB;
      return c;
    },
    bump: (u, v) => {
      const warp = fbm(u * 2, v * 2, 2, 3.1, 3);
      const grain = fbm(u * 14 + warp * 1.2, v * 2, 16, 11.4, 4);
      const pore = valueNoise(u * 128, v * 8, 128, 2.4);
      return 0.5 + (grain - 0.5) * 0.34 - (pore > 0.82 ? 0.2 : 0);
    },
  });
}

function charredOak() {
  const char: RGB = [22, 18, 15];
  const ash: RGB = [78, 62, 49];
  const ember: RGB = [122, 95, 70];
  return buildSurface({
    size: 512,
    repeat: [1, 1],
    color: (u, v) => {
      const warp = fbm(u * 2, v * 2, 2, 13.1, 3);
      const grain = fbm(u * 16 + warp * 1.6, v * 2, 16, 21.4, 4);
      const alligator = fbm(u * 24, v * 12, 12, 8.8, 3);
      const crack = alligator > 0.6 ? 1 : 0;
      let c = mixRGB(char, ash, clamp((grain - 0.3) * 1.9, 0, 1));
      const ridge = 1 - Math.abs(alligator - 0.6) * 6;
      if (ridge > 0) c = mixRGB(c, ember, clamp(ridge * 0.5, 0, 0.55));
      if (crack) c = mixRGB(c, [8, 7, 6], clamp((alligator - 0.6) * 2.4, 0, 0.85));
      return c;
    },
    bump: (u, v) => {
      const warp = fbm(u * 2, v * 2, 2, 13.1, 3);
      const grain = fbm(u * 16 + warp * 1.6, v * 2, 16, 21.4, 4);
      const alligator = fbm(u * 24, v * 12, 12, 8.8, 3);
      const cells = Math.pow(Math.abs(Math.sin(alligator * 28)), 0.55);
      return 0.5 + (grain - 0.5) * 0.35 + (cells - 0.5) * 0.45;
    },
    rough: (u, v) => {
      const grain = fbm(u * 14, v * 4, 14, 4.4, 3);
      return 0.62 + grain * 0.32;
    },
  });
}

function belgianLinen() {
  const dark: RGB = [178, 159, 134];
  const mid: RGB = [208, 192, 169];
  const light: RGB = [233, 221, 203];
  return buildSurface({
    size: 384,
    repeat: [3, 3],
    color: (u, v) => {
      const warp = 0.5 + 0.5 * Math.sin(u * 88 * Math.PI * 2 + fbm(u * 3, v * 2, 3, 2.2, 2) * 2.4);
      const weft = 0.5 + 0.5 * Math.sin(v * 88 * Math.PI * 2 + fbm(u * 2, v * 3, 3, 5.1, 2) * 2.4);
      const weave = warp * weft;
      const slub = fbm(u * 6, v * 18, 18, 9.2, 3);
      const fine = valueNoise(u * 150, v * 150, 150, 4.2);
      let c = mixRGB(dark, mid, clamp(weave * 1.1, 0, 1));
      c = mixRGB(c, light, clamp((slub - 0.55) * 1.2 + (fine - 0.5) * 0.3, 0, 0.65));
      return c;
    },
    bump: (u, v) => {
      const warp = 0.5 + 0.5 * Math.sin(u * 88 * Math.PI * 2 + fbm(u * 3, v * 2, 3, 2.2, 2) * 2.4);
      const weft = 0.5 + 0.5 * Math.sin(v * 88 * Math.PI * 2 + fbm(u * 2, v * 3, 3, 5.1, 2) * 2.4);
      const slub = fbm(u * 6, v * 18, 18, 9.2, 3);
      return 0.35 + warp * weft * 0.34 + slub * 0.2;
    },
  });
}

function brushedBrass() {
  return buildSurface({
    size: 384,
    repeat: [1, 1],
    color: (u, v) => {
      const line = fbm(u * 2, v * 70, 140, 6.4, 2);
      const tone = 0.5 + (line - 0.5) * 0.28;
      return mixRGB([156, 126, 84], [206, 172, 116], clamp(tone, 0, 1));
    },
    bump: (u, v) => {
      const line = fbm(u * 1.5, v * 80, 160, 6.4, 2);
      const n = fbm(u * 5, v * 24, 120, 8.1, 2);
      return 0.5 + (line - 0.5) * 0.16 + (n - 0.5) * 0.06;
    },
    rough: (u, v) => {
      const line = fbm(u * 2, v * 72, 144, 6.4, 2);
      const soft = fbm(u * 4, v * 4, 4, 3.3, 2);
      return 0.2 + line * 0.24 + soft * 0.1;
    },
  });
}

function boucle() {
  const size = 384;
  const colCanvas = createCanvas(size, size);
  const cCtx = colCanvas.getContext('2d')!;
  const bumpCanvas = createCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d')!;
  cCtx.fillStyle = '#DCD1BF';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#5a5a5a';
  bCtx.fillRect(0, 0, size, size);

  let seed = 987654321;
  const rnd = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Soft base variation
  for (let i = 0; i < 900; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const r = 8 + rnd() * 22;
    const g = cCtx.createRadialGradient(x, y, 0, x, y, r);
    const tone = rnd() > 0.5 ? '245,238,225' : '196,182,162';
    g.addColorStop(0, `rgba(${tone},0.2)`);
    g.addColorStop(1, `rgba(${tone},0)`);
    cCtx.fillStyle = g;
    cCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Curly bouclé loops (drawn with wrap-around for seamless tiling)
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const r = 2.2 + rnd() * 4.6;
    const start = rnd() * Math.PI * 2;
    const sweep = 0.9 + rnd() * 1.7;
    const light = rnd() > 0.42;
    const lw = 1.2 + rnd() * 2.2;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox;
        const py = y + oy;
        if (px < -20 || px > size + 20 || py < -20 || py > size + 20) continue;

        // colour loop
        cCtx.beginPath();
        cCtx.lineWidth = lw;
        cCtx.lineCap = 'round';
        cCtx.strokeStyle = light ? 'rgba(248,242,231,0.62)' : 'rgba(172,156,134,0.42)';
        cCtx.arc(px, py, r, start, start + sweep);
        cCtx.stroke();

        // highlight glint
        if (light) {
          cCtx.beginPath();
          cCtx.lineWidth = lw * 0.45;
          cCtx.strokeStyle = 'rgba(255,251,243,0.6)';
          cCtx.arc(px - 0.5, py - 0.6, r, start + 0.25, start + sweep * 0.55);
          cCtx.stroke();
        }

        // bump loop: highlight + shadow
        bCtx.lineCap = 'round';
        bCtx.beginPath();
        bCtx.lineWidth = lw * 1.7;
        bCtx.strokeStyle = light ? 'rgba(245,245,245,0.6)' : 'rgba(215,215,215,0.48)';
        bCtx.arc(px, py, r, start, start + sweep);
        bCtx.stroke();
        bCtx.beginPath();
        bCtx.lineWidth = lw * 1.15;
        bCtx.strokeStyle = 'rgba(22,22,22,0.5)';
        bCtx.arc(px + 1.2, py + 1.5, r, start + 0.2, start + sweep);
        bCtx.stroke();
      }
    }
  }

  return {
    map: toTexture(colCanvas, true, [3, 3]),
    bump: toTexture(bumpCanvas, false, [3, 3]),
  };
}

/* ------------------------------------------------------------------ */
/*  Cached access                                                      */
/* ------------------------------------------------------------------ */

export interface ProceduralTextures {
  floor: BuiltSet;
  travertine: BuiltSet;
  plaster: BuiltSet;
  oak: BuiltSet;
  charred: BuiltSet;
  linen: BuiltSet;
  boucle: BuiltSet;
  brass: BuiltSet;
}

let cache: ProceduralTextures | null = null;

export function getProceduralTextures(): ProceduralTextures {
  if (cache) return cache;
  cache = {
    floor: limestoneFloor(),
    travertine: travertine(),
    plaster: plaster(),
    oak: warmOak(),
    charred: charredOak(),
    linen: belgianLinen(),
    boucle: boucle(),
    brass: brushedBrass(),
  };
  return cache;
}

/** Swatch bubbles rendered from the same procedural surfaces as the 3D lab. */
const swatchCache = new Map<MaterialId, string>();

export function getMaterialSwatch(id: MaterialId): string {
  const cached = swatchCache.get(id);
  if (cached) return cached;
  const tex = getProceduralTextures();
  let source: HTMLCanvasElement;
  if (id === 'oak') source = tex.charred.map.image as HTMLCanvasElement;
  else if (id === 'linen') source = tex.linen.map.image as HTMLCanvasElement;
  else source = tex[id].map.image as HTMLCanvasElement;

  const c = createCanvas(400, 400);
  const ctx = c.getContext('2d')!;
  // crop a tactile section & scale it up
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(source, 40, 40, 220, 220, 0, 0, 400, 400);
  const g = ctx.createLinearGradient(0, 0, 400, 400);
  g.addColorStop(0, 'rgba(255,250,240,0.18)');
  g.addColorStop(0.48, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(10,8,6,0.3)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 400, 400);
  const url = c.toDataURL('image/jpeg', 0.86);
  swatchCache.set(id, url);
  return url;
}

/** Small procedural normal-ish noise texture for backgrounds if ever needed. */
export function makeNoiseCanvas(size = 128) {
  const c = createCanvas(size, size);
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = Math.floor(hash2(i % size, Math.floor(i / size), 5.5) * 255);
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
