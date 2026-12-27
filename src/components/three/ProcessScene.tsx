import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { inertEvents } from '../../lib/r3f';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { makeAxoMats, type AxoMats } from './axoModel';
import type { AxonometricPalette } from '../../data/projects';

type V3 = [number, number, number];
type Shape = 'box' | 'cyl' | 'sphere' | 'shade';
type Kind = 'struct' | 'mill' | 'furn';

interface Piece {
  p: V3;
  s: V3;
  mat: keyof AxoMats;
  kind: Kind;
  shape?: Shape;
  rotY?: number;
  off?: V3;
  spin?: number;
}

const PALETTE: AxonometricPalette = {
  base: '#E2D5C0',
  wall: '#EFE8DB',
  floor: '#D8C6AE',
  wood: '#9C6B41',
  accent: '#B89768',
  fabric: '#D8C9B5',
  water: '#6E9C9C',
  glass: '#9DBCC2',
};

/* ------------------------------------------------------------------ */
/*  The pavilion — one room described piece by piece                    */
/* ------------------------------------------------------------------ */

const PIECES: Piece[] = [
  // ── Structure: plinth, walls, beams, fireplace ─────────────────────
  { p: [0, -0.22, 0], s: [10.9, 0.44, 8.1], mat: 'base', kind: 'struct' },
  { p: [-2.1, 0.015, -0.2], s: [5.4, 0.03, 6.4], mat: 'wood', kind: 'struct' },
  { p: [3.05, 0.015, -0.2], s: [3.9, 0.03, 6.4], mat: 'floor', kind: 'struct' },
  { p: [0, 1.63, -3.66], s: [10.6, 3.26, 0.28], mat: 'wall', kind: 'struct' },
  { p: [-5.16, 1.63, -0.1], s: [0.28, 3.26, 7.0], mat: 'wall', kind: 'struct' },
  { p: [5.16, 1.63, -0.1], s: [0.28, 3.26, 7.0], mat: 'wall', kind: 'struct' },
  // perimeter ring beams (open roof — cutaway)
  { p: [0, 3.32, 3.3], s: [10.6, 0.3, 0.3], mat: 'wall', kind: 'struct' },
  { p: [-5.16, 3.32, -0.1], s: [0.3, 0.3, 7.0], mat: 'wall', kind: 'struct' },
  { p: [5.16, 3.32, -0.1], s: [0.3, 0.3, 7.0], mat: 'wall', kind: 'struct' },
  // front columns
  { p: [-1.9, 1.63, 3.3], s: [0.34, 3.26, 0.34], mat: 'wall', kind: 'struct' },
  { p: [2.0, 1.63, 3.3], s: [0.34, 3.26, 0.34], mat: 'wall', kind: 'struct' },
  // travertine hearth wall + firebox
  { p: [-1.9, 1.56, -3.44], s: [4.9, 2.72, 0.14], mat: 'base', kind: 'struct' },
  { p: [-1.9, 0.74, -3.3], s: [1.7, 0.64, 0.12], mat: 'dark', kind: 'struct' },
  { p: [-1.9, 0.66, -3.22], s: [1.3, 0.34, 0.06], mat: 'glow', kind: 'struct' },
  { p: [-1.9, 0.42, -2.98], s: [3.7, 0.14, 0.62], mat: 'base', kind: 'struct' },
  // left wall art recess
  { p: [-4.99, 1.62, -0.35], s: [0.05, 1.3, 2.2], mat: 'brass', kind: 'mill', off: [-1.6, 0, 0] },

  // ── Millwork: rafters, screens, shelving, credenza ─────────────────
  ...[-3.85, -1.92, 0, 1.92, 3.85].map<Piece>((x, i) => ({
    p: [x, 3.08, -0.1],
    s: [0.2, 0.24, 6.7],
    mat: 'wood',
    kind: 'mill',
    off: [0, 1.7, 0],
    spin: (i % 2 ? 1 : -1) * 0.12,
  })),
  // slatted timber screen near entry
  ...[0, 1, 2, 3, 4, 5].map<Piece>((i) => ({
    p: [0.95, 1.58, 1.25 + i * 0.2],
    s: [0.14, 2.5, 0.11],
    mat: 'wood',
    kind: 'mill',
    off: [0.4, -2.6, 0],
    spin: 0,
  })),
  // right-wall full-height shelving
  { p: [4.84, 1.52, -2.2], s: [0.42, 2.72, 2.5], mat: 'wood', kind: 'mill', off: [2.0, 0, 0] },
  ...[0.62, 1.08, 1.54, 2.0, 2.46].map<Piece>((y) => ({
    p: [4.56, y, -2.2],
    s: [0.08, 0.045, 2.34],
    mat: 'dark',
    kind: 'mill',
    off: [2.0, 0, 0],
  })),
  { p: [4.5, 0.85, -2.85], s: [0.04, 0.34, 0.24], mat: 'brass', kind: 'mill', off: [2.0, 0, 0] },
  { p: [4.5, 1.3, -1.7], s: [0.05, 0.36, 0.28], mat: 'base', kind: 'mill', off: [2.0, 0, 0] },
  { p: [4.5, 2.2, -2.55], s: [0.06, 0.28, 0.5], mat: 'dark', kind: 'mill', off: [2.0, 0, 0] },
  { p: [4.5, 2.66, -1.95], s: [0.05, 0.24, 0.36], mat: 'brass', kind: 'mill', off: [2.0, 0, 0] },
  // bar credenza front-left
  { p: [-4.0, 0.52, 1.95], s: [2.3, 0.92, 0.82], mat: 'wood', kind: 'mill', off: [0, 0, 2.4] },
  { p: [-4.0, 1.02, 1.95], s: [2.42, 0.07, 0.94], mat: 'base', kind: 'mill', off: [0, 0.9, 2.4] },
  { p: [-4.85, 0.54, 1.94], s: [0.03, 0.82, 0.74], mat: 'brass', kind: 'mill', off: [0, 0, 2.4] },
  { p: [-3.2, 0.54, 1.94], s: [0.03, 0.82, 0.74], mat: 'brass', kind: 'mill', off: [0, 0, 2.4] },
  { p: [-4.35, 1.28, 1.9], s: [0.18, 0.44, 0.18], mat: 'brass', kind: 'mill', off: [0, 1.8, 2.4] },
  { p: [-3.7, 1.2, 1.86], s: [0.12, 0.28, 0.12], mat: 'dark', kind: 'mill', off: [0, 1.8, 2.4] },
  // floating console on left wall
  { p: [-4.88, 0.86, -1.65], s: [0.34, 0.5, 2.0], mat: 'wood', kind: 'mill', off: [-1.8, 0, 0] },
  // entry plinth
  { p: [4.4, 0.56, 2.35], s: [0.7, 1.12, 0.7], mat: 'base', kind: 'mill', off: [1.8, 0, 1.4] },

  // ── Furniture & objects ────────────────────────────────────────────
  // living rug
  { p: [-2.1, 0.075, -0.45], s: [4.5, 0.05, 3.7], mat: 'linen', kind: 'furn', off: [0, 1.2, 0] },
  // sofa
  { p: [-2.15, 0.37, -1.62], s: [2.75, 0.44, 0.88], mat: 'fabric', kind: 'furn', off: [0, 1.6, 0] },
  { p: [-2.15, 0.72, -2.0], s: [2.75, 0.52, 0.22], mat: 'fabric', kind: 'furn', off: [0, 1.6, 0] },
  { p: [-3.5, 0.64, -1.6], s: [0.22, 0.5, 0.86], mat: 'fabric', kind: 'furn', off: [0, 1.6, 0], spin: 0.14 },
  { p: [-0.8, 0.64, -1.6], s: [0.22, 0.5, 0.86], mat: 'fabric', kind: 'furn', off: [0, 1.6, 0], spin: -0.14 },
  { p: [-2.72, 0.63, -1.52], s: [0.98, 0.15, 0.66], mat: 'linen', kind: 'furn', off: [0, 1.6, 0] },
  { p: [-1.58, 0.63, -1.52], s: [0.98, 0.15, 0.66], mat: 'linen', kind: 'furn', off: [0, 1.6, 0] },
  // coffee table
  { p: [-2.15, 0.4, -0.42], s: [1.55, 0.08, 0.74], mat: 'base', kind: 'furn', off: [0, 1.9, 0] },
  { p: [-2.15, 0.22, -0.42], s: [1.1, 0.3, 0.5], mat: 'dark', kind: 'furn', off: [0, 1.9, 0] },
  { p: [-2.55, 0.52, -0.42], s: [0.26, 0.16, 0.26], mat: 'brass', kind: 'furn', off: [0, 2.4, 0] },
  // armchair + pouf
  { p: [0.0, 0.4, 0.05], s: [0.86, 0.38, 0.86], mat: 'leather', kind: 'furn', off: [0, 1.5, 0], rotY: -0.6, spin: -0.4 },
  { p: [0.24, 0.74, -0.14], s: [0.82, 0.48, 0.18], mat: 'leather', kind: 'furn', off: [0, 1.5, 0], rotY: -0.6, spin: -0.4 },
  { p: [-0.65, 0.31, 0.72], s: [0.62, 0.5, 0.62], mat: 'fabric', kind: 'furn', off: [0, 1.4, 0], rotY: 0.3 },
  // floor lamp
  { p: [-4.1, 0.06, -1.35], s: [0.42, 0.08, 0.42], mat: 'brass', kind: 'furn', shape: 'cyl', off: [0, 1.4, 0] },
  { p: [-4.1, 0.95, -1.35], s: [0.022, 1.78, 0.022], mat: 'brass', kind: 'furn', shape: 'cyl', off: [0, 1.4, 0] },
  { p: [-3.86, 1.84, -1.35], s: [0.5, 0.03, 0.03], mat: 'brass', kind: 'furn', off: [0, 1.4, 0] },
  { p: [-3.62, 1.7, -1.35], s: [0.28, 0.28, 0.28], mat: 'glow', kind: 'furn', shape: 'sphere', off: [0, 1.4, 0] },
  // dining table
  { p: [3.0, 0.77, -0.62], s: [2.45, 0.09, 1.06], mat: 'wood', kind: 'furn', off: [0.6, 1.7, 0] },
  { p: [2.02, 0.37, -0.62], s: [0.13, 0.74, 0.86], mat: 'dark', kind: 'furn', off: [0.6, 1.7, 0] },
  { p: [3.98, 0.37, -0.62], s: [0.13, 0.74, 0.86], mat: 'dark', kind: 'furn', off: [0.6, 1.7, 0] },
  // dining chairs (seat + back each)
  ...[2.15, 3.0, 3.85].flatMap<Piece>((x) => [
    { p: [x, 0.48, -1.36], s: [0.46, 0.09, 0.46], mat: 'leather', kind: 'furn', off: [0, 1.5, -0.4], spin: 0.3 },
    { p: [x, 0.79, -1.58], s: [0.46, 0.48, 0.08], mat: 'leather', kind: 'furn', off: [0, 1.5, -0.4], spin: 0.3 },
    { p: [x, 0.48, 0.12], s: [0.46, 0.09, 0.46], mat: 'leather', kind: 'furn', off: [0, 1.5, 0.4], spin: -0.3 },
    { p: [x, 0.79, 0.34], s: [0.46, 0.48, 0.08], mat: 'leather', kind: 'furn', off: [0, 1.5, 0.4], spin: -0.3 },
  ]),
  // pendant trio
  ...[2.35, 3.0, 3.65].flatMap<Piece>((x, i) => [
    { p: [x, 2.68, -0.62], s: [0.012, 0.76, 0.012], mat: 'brass', kind: 'furn', shape: 'cyl', off: [0, 2.2, 0] },
    { p: [x, 2.16 - (i === 1 ? -0.08 : 0), -0.62], s: [1, 1, 1], mat: 'brass', kind: 'furn', shape: 'shade', off: [0, 2.2, 0], spin: 0.5 },
    { p: [x, 2.0 - (i === 1 ? -0.08 : 0), -0.62], s: [0.15, 0.15, 0.15], mat: 'glow', kind: 'furn', shape: 'sphere', off: [0, 2.2, 0] },
  ]),
  // entry plinth object
  { p: [4.4, 1.34, 2.35], s: [0.5, 0.26, 0.5], mat: 'brass', kind: 'furn', shape: 'sphere', off: [1.8, 0.8, 1.4] },
  // potted plant
  { p: [-4.35, 0.36, 2.75], s: [0.74, 0.66, 0.74], mat: 'base', kind: 'furn', shape: 'cyl', off: [0, 1.6, 1.2] },
  { p: [-4.35, 1.08, 2.75], s: [1.15, 0.95, 1.15], mat: 'foliage', kind: 'furn', shape: 'sphere', off: [0, 1.6, 1.2] },
  { p: [-4.18, 1.56, 2.62], s: [0.8, 0.78, 0.8], mat: 'foliage', kind: 'furn', shape: 'sphere', off: [0, 1.6, 1.2] },
];

const totalMill = PIECES.filter((p) => p.kind === 'mill').length;
const totalFurn = PIECES.filter((p) => p.kind === 'furn').length;
let millSeq = 0;
let furnSeq = 0;
const ANIM = PIECES.map((piece) => {
  if (piece.kind === 'mill') {
    const t = millSeq++ / Math.max(1, totalMill - 1);
    return { start: 1.95 + t * 0.52, end: 2.3 + t * 0.52 };
  }
  if (piece.kind === 'furn') {
    const t = furnSeq++ / Math.max(1, totalFurn - 1);
    return { start: 2.28 + t * 0.46, end: 2.68 + t * 0.46 };
  }
  return { start: 0, end: 0 };
});

/* ------------------------------------------------------------------ */
/*  Wireframe geometry                                                  */
/* ------------------------------------------------------------------ */

const CORNERS: V3[] = [
  [-0.5, -0.5, -0.5],
  [0.5, -0.5, -0.5],
  [0.5, 0.5, -0.5],
  [-0.5, 0.5, -0.5],
  [-0.5, -0.5, 0.5],
  [0.5, -0.5, 0.5],
  [0.5, 0.5, 0.5],
  [-0.5, 0.5, 0.5],
];
const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

function buildWireGeometry(pieces: Piece[]) {
  const positions: number[] = [];
  for (const pc of pieces) {
    const [sx, sy, sz] = pc.s;
    const [px, py, pz] = pc.p;
    const ry = pc.rotY ?? 0;
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const world = CORNERS.map(([cx, cy, cz]) => {
      const lx = cx * sx;
      const ly = cy * sy;
      const lz = cz * sz;
      return [px + lx * c + lz * s, py + ly, pz - lx * s + lz * c];
    });
    for (const [a, b] of EDGES) {
      positions.push(world[a][0], world[a][1], world[a][2], world[b][0], world[b][1], world[b][2]);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ */
/*  Blueprint grid floor                                                */
/* ------------------------------------------------------------------ */

const GRID_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GRID_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uBg;
  uniform vec3 uLine;
  uniform float uOpacity;
  uniform float uWarm;

  float grid(vec2 p, float thickness) {
    vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p);
    return 1.0 - min(min(g.x, g.y) / thickness, 1.0);
  }

  void main() {
    vec2 p = vUv * 36.0;
    float fine = grid(p, 1.4);
    float major = grid(p * 0.2, 1.8);
    float r = length(vUv - 0.5) * 2.0;
    float fade = smoothstep(1.0, 0.34, r);
    vec3 col = uBg;
    col = mix(col, uLine, fine * 0.34 * fade);
    col = mix(col, uLine, major * 0.55 * fade);
    col += vec3(1.0, 0.72, 0.42) * 0.05 * fade * uWarm;
    gl_FragColor = vec4(col, uOpacity);
  }
`;

const BG_WIRE = new THREE.Color('#0d0f17');
const BG_WARM = new THREE.Color('#13100d');

/* ------------------------------------------------------------------ */
/*  World                                                               */
/* ------------------------------------------------------------------ */

function ProcessWorld({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const { camera, scene, gl } = useThree();
  const pRef = useRef(0);
  const pbrRefs = useRef<(THREE.Mesh | null)[]>([]);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const pendA = useRef<THREE.PointLight>(null);
  const pendB = useRef<THREE.PointLight>(null);
  const lampLight = useRef<THREE.PointLight>(null);
  const fireLight = useRef<THREE.PointLight>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const clayGroupRef = useRef<THREE.Group>(null);
  const wireGroupRef = useRef<THREE.Group>(null);
  const bgColor = useMemo(() => new THREE.Color('#0d0f17'), []);

  const mats = useMemo(() => makeAxoMats(PALETTE, 'villa'), []);
  const clayMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d8d0c2',
        roughness: 0.95,
        metalness: 0,
        transparent: true,
        opacity: 0,
        envMapIntensity: 0.35,
      }),
    [],
  );
  const wireMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#a9c4e6',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );
  const scanMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#b89768',
        transparent: true,
        opacity: 0,
        toneMapped: false,
        depthWrite: false,
      }),
    [],
  );
  const gridUniforms = useMemo(
    () => ({
      uBg: { value: new THREE.Color('#0a0c12') },
      uLine: { value: new THREE.Color('#5a7fae') },
      uOpacity: { value: 1 },
      uWarm: { value: 0 },
    }),
    [],
  );

  const boxGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const cylGeo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 24), []);
  const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 24, 18), []);
  const shadeGeo = useMemo(() => new THREE.CylinderGeometry(0.065, 0.27, 0.27, 28, 1, true), []);
  const wireGeo = useMemo(() => buildWireGeometry(PIECES), []);

  useEffect(() => {
    scene.background = bgColor;
    scene.fog = new THREE.Fog(bgColor.getHex(), 26, 54);
    return () => {
      scene.fog = null;
    };
  }, [scene, bgColor]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
      clayMat.dispose();
      wireMat.dispose();
      scanMat.dispose();
      boxGeo.dispose();
      cylGeo.dispose();
      sphereGeo.dispose();
      shadeGeo.dispose();
      wireGeo.dispose();
    };
  }, [mats, clayMat, wireMat, scanMat, boxGeo, cylGeo, sphereGeo, shadeGeo, wireGeo]);

  const geometryFor = (shape?: Shape) => {
    if (shape === 'cyl') return cylGeo;
    if (shape === 'sphere') return sphereGeo;
    if (shape === 'shade') return shadeGeo;
    return boxGeo;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const goal = Math.min(4.3, Math.max(0, progressRef.current));
    pRef.current = THREE.MathUtils.damp(pRef.current, goal, 4.6, dt);
    const p = pRef.current;

    /* Visibility envelopes */
    const wireVis = 1 - smoothstep(0.5, 1.02, p);
    const clayVis = smoothstep(0.46, 1.0, p) * (1 - smoothstep(1.92, 2.52, p));
    const pbrVis = smoothstep(1.82, 2.4, p);
    const lightOn = smoothstep(2.82, 3.66, p);
    const warm = smoothstep(1.4, 3.0, p);

    wireMat.opacity = wireVis * 0.85;
    clayMat.opacity = clayVis;
    scanMat.opacity = wireVis * (0.55 + 0.25 * Math.sin(t * 3.2));
    if (clayGroupRef.current) clayGroupRef.current.visible = clayVis > 0.012;
    if (wireGroupRef.current) wireGroupRef.current.visible = wireVis > 0.012;

    /* Background + grid */
    bgColor.copy(BG_WIRE).lerp(BG_WARM, warm);
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(bgColor);
    gridUniforms.uWarm.value = warm;
    gridUniforms.uOpacity.value = lerp(0.95, 0.55, smoothstep(2.0, 3.4, p));

    /* Materials */
    Object.values(mats).forEach((m) => {
      m.transparent = pbrVis < 0.995;
      m.opacity = pbrVis;
      m.depthWrite = pbrVis > 0.55;
    });
    mats.glow.emissiveIntensity = 0.35 + lightOn * 3.6;
    mats.cove.emissiveIntensity = 0.05 + lightOn * 2.6;
    mats.glow.opacity = pbrVis;
    mats.cove.opacity = pbrVis;

    /* Re-assembly of millwork + furniture */
    for (let i = 0; i < PIECES.length; i++) {
      const piece = PIECES[i];
      const mesh = pbrRefs.current[i];
      if (!mesh) continue;
      mesh.visible = pbrVis > 0.015;
      if (piece.kind === 'struct') continue;
      const { start, end } = ANIM[i];
      const local = smoothstep(start, end, p);
      const inv = 1 - local;
      let off = piece.off;
      if (!off) {
        const ang = Math.atan2(piece.p[0], piece.p[2]) + i * 1.7;
        off = [Math.cos(ang) * 2.4, 1.5 + (i % 4) * 0.3, Math.sin(ang) * 2.4];
      }
      // ease-out cubic for a settled, heavy landing
      const e = 1 - Math.pow(inv, 3);
      mesh.position.set(piece.p[0] + off[0] * (1 - e), piece.p[1] + off[1] * (1 - e), piece.p[2] + off[2] * (1 - e));
      mesh.rotation.y = (piece.rotY ?? 0) + (piece.spin ?? 0) * (1 - e) * 2.2;
      const sc = (piece.shape === 'shade' ? 1 : 1) * (0.9 + 0.1 * e);
      if (piece.shape === 'shade') mesh.scale.setScalar(sc);
      else mesh.scale.set(piece.s[0] * sc, piece.s[1] * sc, piece.s[2] * sc);
    }

    /* Scanning ring during the blueprint stage */
    if (scanRef.current) {
      scanRef.current.visible = wireVis > 0.02;
      scanRef.current.position.y = 0.6 + (0.5 + 0.5 * Math.sin(t * 0.9)) * 2.6;
      scanRef.current.scale.setScalar(1 + 0.04 * Math.sin(t * 2.2));
    }

    /* Lights */
    if (keyRef.current) {
      keyRef.current.intensity = lerp(0.4, 2.55, smoothstep(0.5, 1.0, p)) - lightOn * 0.55;
    }
    if (rimRef.current) rimRef.current.intensity = 0.25 + warm * 1.1 + lightOn * 0.5;
    if (hemiRef.current) hemiRef.current.intensity = lerp(0.25, 0.66, smoothstep(0.4, 1.0, p)) + lightOn * 0.08;
    if (pendA.current) pendA.current.intensity = lightOn * 16;
    if (pendB.current) pendB.current.intensity = lightOn * 12;
    if (lampLight.current) lampLight.current.intensity = lightOn * 14;
    if (fireLight.current) fireLight.current.intensity = (0.4 + fireFlicker(t, 2.2)) * (0.25 + pbrVis * 0.75) * (0.5 + lightOn);

    gl.toneMappingExposure = lerp(1.02, 1.1, lightOn);

    /* Camera choreography */
    const targetP = Math.min(p, 4);
    const az = -0.62 + targetP * 0.075 + Math.sin(t * 0.13) * 0.05;
    const radius = 15.2 - targetP * 0.72;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, Math.sin(az) * radius * 0.76, 2.4, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 9.9 - targetP * 0.62 + Math.sin(t * 0.21) * 0.12, 2.4, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, Math.cos(az) * radius, 2.4, dt);
    camera.lookAt(0, 1.15, 0);
  });

  return (
    <>
      {/* Blueprint grid ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]}>
        <planeGeometry args={[30, 30, 1, 1]} />
        <shaderMaterial
          vertexShader={GRID_VERT}
          fragmentShader={GRID_FRAG}
          uniforms={gridUniforms}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* ── Layer 1 — CAD wireframe ─────────────────────────────────── */}
      <group ref={wireGroupRef}>
        <lineSegments geometry={wireGeo} material={wireMat} position={[0, 0.01, 0]} />
        <mesh ref={scanRef} rotation={[-Math.PI / 2, 0, 0]} material={scanMat} position={[0, 1.4, 0]}>
          <ringGeometry args={[4.35, 4.42, 96]} />
        </mesh>
      </group>

      {/* ── Layer 2 — Matte clay massing ────────────────────────────── */}
      <group ref={clayGroupRef} visible={false}>
        {PIECES.map((piece, i) => (
          <mesh
            key={`clay-${i}`}
            geometry={geometryFor(piece.shape)}
            material={clayMat}
            position={piece.p}
            rotation={[0, piece.rotY ?? 0, 0]}
            scale={piece.shape === 'shade' ? 1 : piece.s}
            castShadow
            receiveShadow
          />
        ))}
      </group>

      {/* ── Layer 3 — Warm PBR interior assembling ──────────────────── */}
      <group>
        {PIECES.map((piece, i) => (
          <mesh
            key={`pbr-${i}`}
            ref={(el) => {
              pbrRefs.current[i] = el;
            }}
            geometry={geometryFor(piece.shape)}
            material={mats[piece.mat]}
            position={piece.p}
            rotation={[0, piece.rotY ?? 0, 0]}
            scale={piece.shape === 'shade' ? 1 : piece.s}
            castShadow
            receiveShadow
          />
        ))}
      </group>

      {/* Lights */}
      <hemisphereLight ref={hemiRef} args={['#e8eefc', '#2a241d', 0.5]} />
      <directionalLight
        ref={keyRef}
        castShadow
        position={[7.5, 13, 8]}
        intensity={2.2}
        color="#fff1dc"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={38}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight ref={rimRef} position={[-8, 6, -9]} intensity={0.4} color="#8fa9dd" />
      {/* warm interior practicals */}
      <pointLight ref={pendA} position={[3.0, 1.95, -0.62]} intensity={0} distance={8} decay={2} color="#ffb264" />
      <pointLight ref={pendB} position={[2.4, 2.0, 0.4]} intensity={0} distance={7} decay={2} color="#ffbd78" />
      <pointLight ref={lampLight} position={[-3.7, 1.7, -1.3]} intensity={0} distance={7} decay={2} color="#ffb264" />
      <pointLight ref={fireLight} position={[-1.9, 0.75, -2.8]} intensity={0.5} distance={6} decay={2} color="#ff9c4a" />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#dfe8ff" position={[-6, 8, 5]} scale={[9, 7, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={1.5} color="#ffdcb4" position={[8, 5, 2]} scale={[7, 6, 1]} target={[0, 1, 0]} />
        <Lightformer form="ring" intensity={2.0} color="#9db9ea" position={[0, 10, -6]} scale={6} target={[0, 1, 0]} />
      </Environment>

      <EffectComposer multisampling={0} resolutionScale={0.9}>
        <N8AO halfRes quality="performance" aoRadius={0.9} distanceFalloff={0.85} intensity={2.0} color="#1a120a" />
        <Bloom mipmapBlur luminanceThreshold={1.0} luminanceSmoothing={0.32} intensity={0.55} radius={0.74} />
        <Vignette offset={0.26} darkness={0.5} eskil={false} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

function fireFlicker(t: number, seed: number) {
  return (
    0.5 +
    0.5 *
      Math.sin(t * 0.4 + seed) *
      Math.sin(t * 0.23 + seed * 1.7) *
      Math.sin(t * 0.71 + seed * 0.6) *
      0.5
  );
}

export default function ProcessScene({
  active,
  progressRef,
}: {
  active: boolean;
  progressRef: React.MutableRefObject<number>;
}) {
  return (
    <Canvas
      shadows
      events={inertEvents}
      dpr={[1, 1.6]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [-6.2, 9.9, 12.4], fov: 30, near: 0.1, far: 90 }}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.02;
      }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      aria-label="Live 3D model of one room evolving from wireframe to finished, lit interior"
    >
      <ProcessWorld progressRef={progressRef} />
    </Canvas>
  );
}
