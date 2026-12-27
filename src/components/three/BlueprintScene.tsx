import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { inertEvents } from '../../lib/r3f';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { getProceduralTextures } from '../../lib/proceduralTextures';

/* ------------------------------------------------------------------ */
/*  Math helpers                                                        */
/* ------------------------------------------------------------------ */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ */
/*  Model description                                                   */
/* ------------------------------------------------------------------ */

type MatKey =
  | 'wall'
  | 'base'
  | 'floor'
  | 'wood'
  | 'brass'
  | 'fabric'
  | 'linen'
  | 'water'
  | 'glass'
  | 'foliage'
  | 'dark'
  | 'glow';

type Shape = 'box' | 'cyl' | 'sphere' | 'cone' | 'dodeca';

interface El {
  kind: Shape;
  p: [number, number, number];
  s?: [number, number, number];
  r?: number;
  rTop?: number;
  h?: number;
  rot?: [number, number, number];
  mat: MatKey;
}

const B = (
  p: [number, number, number],
  s: [number, number, number],
  mat: MatKey,
  rot?: [number, number, number],
): El => ({ kind: 'box', p, s, mat, rot });
const C = (p: [number, number, number], r: number, h: number, mat: MatKey, rTop?: number): El => ({
  kind: 'cyl',
  p,
  r,
  h,
  rTop,
  mat,
});
const S = (p: [number, number, number], r: number, mat: MatKey): El => ({ kind: 'sphere', p, r, mat });
const K = (p: [number, number, number], r: number, h: number, mat: MatKey): El => ({ kind: 'cone', p, r, h, mat });

/**
 * Model units: 1 unit ≈ 2 m. The plan deliberately echoes the floor plan drawn in
 * the preloader: living pavilion at left, dining at right, bedroom at front-left
 * and a courtyard pool at front-right.
 */
const ELEMENTS: El[] = [
  // ── Foundation & outdoor plinth ────────────────────────────────────
  B([0, -0.1, 0], [10.5, 0.2, 6.4], 'base'),
  B([0, -0.3, 0], [11.6, 0.18, 7.4], 'base'),
  // entry steps
  B([0.05, -0.08, 3.5], [2.0, 0.12, 0.55], 'base'),
  B([0.05, -0.19, 3.95], [2.6, 0.12, 0.6], 'base'),

  // ── Exterior walls ─────────────────────────────────────────────────
  B([0, 0.95, -3.02], [10.04, 1.9, 0.18], 'wall'),
  B([-5.0, 0.82, 0], [0.18, 1.64, 6.04], 'wall'),
  B([5.0, 0.82, 0], [0.18, 1.64, 6.04], 'wall'),
  B([-2.85, 0.42, 3.0], [4.2, 0.84, 0.18], 'wall'),
  B([2.95, 0.42, 3.0], [3.9, 0.84, 0.18], 'wall'),
  // entry portal piers
  B([-0.86, 0.82, 3.0], [0.34, 1.64, 0.3], 'wall'),
  B([0.96, 0.82, 3.0], [0.34, 1.64, 0.3], 'wall'),
  B([0.05, 1.72, 3.0], [2.2, 0.22, 0.32], 'wall'),
  // corner piers
  B([-5.0, 0.95, 3.0], [0.26, 1.9, 0.26], 'wall'),
  B([5.0, 0.95, 3.0], [0.26, 1.9, 0.26], 'wall'),
  B([-5.0, 0.95, -3.02], [0.26, 1.9, 0.26], 'wall'),
  B([5.0, 0.95, -3.02], [0.26, 1.9, 0.26], 'wall'),

  // ── Interior partitions ────────────────────────────────────────────
  // living / dining spine with generous portal
  B([-0.38, 0.72, -1.95], [0.14, 1.44, 2.14], 'wall'),
  // bedroom partition (horizontal, with doorway gap)
  B([-4.62, 0.56, 0.42], [0.58, 1.12, 0.14], 'wall'),
  B([-1.83, 0.56, 0.42], [2.96, 1.12, 0.14], 'wall'),
  // bedroom doorway frame
  B([-4.0, 0.88, 0.42], [0.12, 0.7, 0.18], 'wood'),
  B([-3.35, 0.88, 0.42], [0.12, 0.7, 0.18], 'wood'),
  B([-3.675, 1.3, 0.42], [0.68, 0.12, 0.18], 'wood'),
  // kitchen enclosure
  B([2.62, 0.68, -2.56], [0.14, 1.36, 0.92], 'wall'),
  B([3.78, 0.68, -2.12], [2.3, 1.36, 0.14], 'wall'),

  // ── Floor finishes ─────────────────────────────────────────────────
  B([-2.68, 0.012, -1.3], [4.36, 0.035, 3.1], 'wood'),
  B([2.3, 0.012, -1.25], [5.1, 0.035, 3.2], 'floor'),
  B([-2.68, 0.012, 1.72], [4.36, 0.035, 2.3], 'floor'),
  B([2.3, 0.012, 1.75], [5.1, 0.035, 2.2], 'base'),

  // ── Courtyard pool & deck ──────────────────────────────────────────
  B([2.58, 0.04, 1.62], [3.32, 0.075, 1.8], 'water'),
  B([2.58, 0.065, 2.68], [4.7, 0.11, 0.34], 'base'),
  B([2.58, 0.065, 0.58], [4.7, 0.11, 0.28], 'base'),
  B([0.3, 0.065, 1.62], [0.46, 0.11, 2.2], 'base'),
  B([4.82, 0.065, 1.62], [0.26, 0.11, 2.2], 'base'),
  // loungers
  B([1.08, 0.2, 2.62], [0.5, 0.1, 1.26], 'wood', [0, 0.08, 0]),
  B([1.08, 0.28, 2.2], [0.5, 0.12, 0.44], 'linen', [-0.32, 0.08, 0]),
  B([1.72, 0.2, 2.62], [0.5, 0.1, 1.26], 'wood', [0, -0.06, 0]),
  B([1.72, 0.28, 2.2], [0.5, 0.12, 0.44], 'linen', [-0.32, -0.06, 0]),

  // ── Louvered pergola over living pavilion ──────────────────────────
  B([-4.96, 2.24, -1.25], [0.15, 0.18, 3.52], 'wood'),
  B([-0.44, 2.24, -1.25], [0.15, 0.18, 3.52], 'wood'),
  B([-4.96, 1.14, 0.44], [0.16, 2.2, 0.16], 'wood'),
  B([-0.44, 1.14, 0.44], [0.16, 2.2, 0.16], 'wood'),
  B([-4.96, 1.14, -2.92], [0.16, 2.2, 0.16], 'wood'),
  B([-0.44, 1.14, -2.92], [0.16, 2.2, 0.16], 'wood'),
  ...Array.from({ length: 12 }, (_, i) =>
    B([-2.7, 2.3, -2.86 + i * 0.295], [4.5, 0.11, 0.085], 'wood', [0, 0, 0.16]),
  ),

  // ── Living pavilion furniture ──────────────────────────────────────
  B([-2.72, 0.055, -1.4], [3.3, 0.035, 2.25], 'linen'),
  // sofa
  B([-2.72, 0.32, -2.08], [2.36, 0.42, 0.86], 'fabric'),
  B([-2.72, 0.64, -2.45], [2.36, 0.52, 0.2], 'fabric'),
  B([-3.86, 0.62, -2.04], [0.19, 0.48, 0.86], 'fabric'),
  B([-1.58, 0.62, -2.04], [0.19, 0.48, 0.86], 'fabric'),
  B([-3.18, 0.59, -2.02], [0.82, 0.13, 0.62], 'fabric', [0.05, 0.03, 0]),
  B([-2.3, 0.59, -2.02], [0.82, 0.13, 0.62], 'fabric', [0.05, -0.02, 0]),
  B([-3.42, 0.75, -2.28], [0.5, 0.44, 0.15], 'linen', [-0.22, 0.22, 0]),
  B([-2.05, 0.75, -2.28], [0.5, 0.44, 0.15], 'wood', [-0.2, -0.2, 0]),
  // coffee table + objects
  B([-2.72, 0.26, -1.12], [1.12, 0.34, 0.68], 'base'),
  C([-2.94, 0.49, -1.12], 0.13, 0.11, 'brass'),
  S([-2.42, 0.5, -1.05], 0.11, 'dark'),
  // armchair
  B([-1.06, 0.36, -1.02], [0.82, 0.34, 0.82], 'fabric', [0, -0.45, 0]),
  B([-0.82, 0.65, -1.24], [0.76, 0.46, 0.18], 'fabric', [0, -0.45, 0]),
  // arc floor lamp
  C([-0.86, 0.06, -2.35], 0.2, 0.06, 'brass'),
  C([-0.86, 0.95, -2.35], 0.025, 1.8, 'brass'),
  C([-1.08, 1.82, -2.05], 0.025, 0.9, 'brass'),
  S([-1.42, 1.7, -1.82], 0.19, 'glow'),

  // ── Dining pavilion ────────────────────────────────────────────────
  B([1.15, 0.5, -1.14], [2.15, 0.09, 1.02], 'wood'),
  C([0.28, 0.24, -0.82], 0.055, 0.48, 'wood'),
  C([2.02, 0.24, -0.82], 0.055, 0.48, 'wood'),
  C([0.28, 0.24, -1.46], 0.055, 0.48, 'wood'),
  C([2.02, 0.24, -1.46], 0.055, 0.48, 'wood'),
  // chairs (near & far)
  ...[0.38, 1.15, 1.92].flatMap((x) => [
    B([x, 0.26, -0.4], [0.42, 0.07, 0.42], 'linen'),
    B([x, 0.52, -0.62], [0.42, 0.46, 0.07], 'wood'),
    C([x - 0.16, 0.13, -0.27], 0.025, 0.26, 'dark'),
    C([x + 0.16, 0.13, -0.27], 0.025, 0.26, 'dark'),
    B([x, 0.26, -1.88], [0.42, 0.07, 0.42], 'linen'),
    B([x, 0.52, -1.66], [0.42, 0.46, 0.07], 'wood'),
  ]),
  B([-0.18, 0.26, -1.14], [0.42, 0.07, 0.42], 'linen'),
  B([-0.4, 0.52, -1.14], [0.07, 0.46, 0.42], 'wood'),
  B([2.48, 0.26, -1.14], [0.42, 0.07, 0.42], 'linen'),
  B([2.7, 0.52, -1.14], [0.07, 0.46, 0.42], 'wood'),
  // pendants above the table
  ...[0.62, 1.15, 1.68].flatMap((x) => [
    C([x, 2.32, -1.14], 0.012, 0.95, 'brass'),
    K([x, 1.82, -1.14], 0.24, 0.26, 'brass'),
    S([x, 1.68, -1.14], 0.075, 'glow'),
  ]),
  // kitchen run + island
  B([4.2, 0.46, -2.42], [1.3, 0.92, 0.56], 'wood'),
  B([4.2, 0.95, -2.42], [1.36, 0.07, 0.62], 'base'),
  B([3.3, 0.45, -1.38], [1.36, 0.9, 0.64], 'wall'),
  B([3.3, 0.93, -1.38], [1.42, 0.07, 0.7], 'dark'),
  C([3.05, 1.0, -1.38], 0.14, 0.08, 'brass'),
  C([3.55, 1.02, -1.45], 0.07, 0.18, 'glass'),

  // ── Primary suite (front-left) ─────────────────────────────────────
  B([-2.6, 0.22, 1.72], [2.1, 0.42, 1.92], 'wood'),
  B([-2.6, 0.5, 1.68], [1.96, 0.22, 1.74], 'fabric'),
  B([-2.6, 0.68, 0.82], [2.2, 0.92, 0.16], 'linen'),
  B([-3.08, 0.64, 1.12], [0.78, 0.16, 0.5], 'linen', [0.12, 0, 0]),
  B([-2.16, 0.64, 1.12], [0.78, 0.16, 0.5], 'linen', [0.12, 0, 0]),
  B([-2.62, 0.64, 2.02], [1.9, 0.07, 0.82], 'wood', [0.02, 0, 0]),
  // bedside tables + lamps
  B([-4.02, 0.3, 1.05], [0.52, 0.52, 0.52], 'wood'),
  B([-1.16, 0.3, 1.05], [0.52, 0.52, 0.52], 'wood'),
  S([-4.02, 0.72, 1.05], 0.14, 'glow'),
  C([-1.16, 0.68, 1.05], 0.11, 0.3, 'brass'),
  // bedroom lounge stool
  C([-1.15, 0.27, 2.25], 0.34, 0.46, 'fabric'),
  // art panel above headboard
  B([-2.6, 1.42, 0.6], [1.5, 0.62, 0.05], 'brass'),

  // ── Landscape: frangipani & grasses ────────────────────────────────
  C([-5.7, 0.62, 1.5], 0.11, 1.4, 'wood'),
  S([-5.7, 1.5, 1.5], 0.58, 'foliage'),
  S([-5.32, 1.3, 1.2], 0.42, 'foliage'),
  S([-6.0, 1.34, 1.86], 0.4, 'foliage'),
  C([5.65, 0.5, 0.2], 0.09, 1.1, 'wood'),
  S([5.65, 1.22, 0.2], 0.45, 'foliage'),
  S([5.36, 1.08, 0.44], 0.32, 'foliage'),
  // pots along the entry
  C([-1.45, 0.27, 3.55], 0.25, 0.5, 'base'),
  S([-1.45, 0.68, 3.55], 0.33, 'foliage'),
  C([1.55, 0.27, 3.55], 0.25, 0.5, 'base'),
  S([1.55, 0.68, 3.55], 0.33, 'foliage'),
];

/* ------------------------------------------------------------------ */
/*  Materials                                                          */
/* ------------------------------------------------------------------ */

function makeMaterials() {
  const tex = getProceduralTextures();
  const std = (p: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, ...p });

  const mats: Record<MatKey, THREE.MeshStandardMaterial> = {
    wall: std({
      map: tex.plaster.map,
      bumpMap: tex.plaster.bump,
      bumpScale: 0.05,
      color: '#f1e7d8',
      roughness: 0.86,
      metalness: 0.01,
      envMapIntensity: 0.55,
    }),
    base: std({
      map: tex.travertine.map,
      bumpMap: tex.travertine.bump,
      bumpScale: 0.07,
      color: '#ecdfcc',
      roughness: 0.66,
      metalness: 0.02,
      envMapIntensity: 0.5,
    }),
    floor: std({
      map: tex.floor.map,
      bumpMap: tex.floor.bump,
      bumpScale: 0.025,
      color: '#f2e9da',
      roughness: 0.5,
      metalness: 0.03,
      envMapIntensity: 0.65,
    }),
    wood: std({
      map: tex.oak.map,
      bumpMap: tex.oak.bump,
      bumpScale: 0.06,
      color: '#c89a6c',
      roughness: 0.52,
      metalness: 0.02,
      envMapIntensity: 0.55,
    }),
    brass: std({
      map: tex.brass.map,
      roughnessMap: tex.brass.rough,
      bumpMap: tex.brass.bump,
      bumpScale: 0.012,
      color: '#ffe8c8',
      roughness: 0.5,
      metalness: 1,
      envMapIntensity: 1.65,
    }),
    fabric: std({
      map: tex.boucle.map,
      bumpMap: tex.boucle.bump,
      bumpScale: 0.07,
      color: '#ede3d4',
      roughness: 0.95,
      metalness: 0,
      envMapIntensity: 0.3,
    }),
    linen: std({
      map: tex.linen.map,
      bumpMap: tex.linen.bump,
      bumpScale: 0.05,
      color: '#c8ad8e',
      roughness: 0.94,
      metalness: 0,
      envMapIntensity: 0.25,
    }),
    water: std({
      color: '#4f93a4',
      roughness: 0.08,
      metalness: 0.22,
      envMapIntensity: 1.5,
      opacity: 0.9,
    }),
    glass: std({
      color: '#b6d6da',
      roughness: 0.05,
      metalness: 0.1,
      envMapIntensity: 1.4,
      opacity: 0.32,
      depthWrite: false,
    }),
    foliage: std({
      map: tex.plaster.map,
      color: '#6f7e5d',
      roughness: 0.9,
      metalness: 0,
      envMapIntensity: 0.3,
    }),
    dark: std({
      color: '#2e2924',
      roughness: 0.62,
      metalness: 0.08,
      envMapIntensity: 0.6,
    }),
    glow: std({
      color: '#ffe5bd',
      emissive: new THREE.Color('#ffbd75'),
      emissiveIntensity: 4.2,
      roughness: 0.4,
      toneMapped: false,
    }),
  };

  (Object.keys(mats) as MatKey[]).forEach((key) => {
    mats[key].userData.baseOpacity = 1;
  });
  // inherently translucent materials
  mats.water.userData.baseOpacity = 0.88;
  mats.glass.userData.baseOpacity = 0.32;

  return { mats, tex };
}

/* ------------------------------------------------------------------ */
/*  Blueprint grid floor                                                */
/* ------------------------------------------------------------------ */

function BlueprintFloor({ alphaRef }: { alphaRef: { current: number } }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uOpacity: { value: 1 },
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#e0bd8a') },
      uAccent: { value: new THREE.Color('#f5f2eb') },
    }),
    [],
  );
  useFrame(({ clock }) => {
    uniforms.uOpacity.value = alphaRef.current;
    uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.42, 0]}>
      <planeGeometry args={[42, 42]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        vertexShader={/* glsl */ `
          varying vec2 vP;
          void main() {
            vP = position.xy;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          precision highp float;
          uniform float uOpacity;
          uniform float uTime;
          uniform vec3 uColor;
          uniform vec3 uAccent;
          varying vec2 vP;

          float gridLine(vec2 p, float scale, float width) {
            vec2 q = p / scale;
            vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
            return 1.0 - min(min(g.x, g.y) / width, 1.0);
          }

          void main() {
            float fade = smoothstep(9.5, 1.6, length(vP));
            float fine = gridLine(vP, 0.5, 1.0);
            float coarse = gridLine(vP, 2.0, 1.6);
            // axis lines through origin
            float axis = 1.0 - min(min(abs(vP.x) / fwidth(vP.x * 0.5), abs(vP.y) / fwidth(vP.y * 0.5)) * 0.06, 1.0);
            axis *= smoothstep(8.5, 2.0, length(vP));
            // faint concentric range rings
            float r = length(vP);
            float rings = 0.5 + 0.5 * sin(r * 8.0 - uTime * 0.35);
            float ring = smoothstep(0.93, 1.0, rings) * smoothstep(8.0, 2.5, r) * 0.25;

            vec3 col = mix(uColor, uAccent, coarse * 0.5);
            float a = fine * 0.26 + coarse * 0.55;
            a = max(a, axis * 0.5);
            a = max(a, ring);
            a *= fade * uOpacity;
            gl_FragColor = vec4(col, a);
          }
        `}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Scene rig                                                           */
/* ------------------------------------------------------------------ */

function VolumeWorld({
  progressRef,
  items,
  materials,
  blueprintAlpha,
  shadowAlpha,
}: {
  progressRef: { current: number };
  items: { el: El; geo: THREE.BufferGeometry; edge: THREE.BufferGeometry }[];
  materials: Record<MatKey, THREE.MeshStandardMaterial>;
  blueprintAlpha: { current: number };
  shadowAlpha: { current: number };
}) {
  const { camera, scene } = useThree();
  const root = useRef<THREE.Group>(null);
  const edgesRef = useRef<THREE.Group>(null);
  const clayRef = useRef<THREE.Group>(null);
  const finalRef = useRef<THREE.Group>(null);
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const fillLight = useRef<THREE.DirectionalLight>(null);
  const ambLight = useRef<THREE.AmbientLight>(null);
  const shadowMat = useRef<THREE.ShadowMaterial>(null);
  const lampA = useRef<THREE.PointLight>(null);
  const lampB = useRef<THREE.PointLight>(null);

  const edgeMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color('#e9c895'),
        transparent: true,
        opacity: 1,
        depthWrite: false,
      }),
    [],
  );

  const clayMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#c3b5a2'),
        roughness: 0.92,
        metalness: 0,
        transparent: true,
        opacity: 0,
        envMapIntensity: 0.45,
      }),
    [],
  );

  const colors = useMemo(
    () => ({
      bgA: new THREE.Color('#12110f'),
      bgB: new THREE.Color('#1c1916'),
      bgC: new THREE.Color('#c7b297'),
      fogA: new THREE.Color('#12110f'),
      fogB: new THREE.Color('#1c1916'),
      fogC: new THREE.Color('#c7b297'),
      scratch: new THREE.Color(),
      cam: new THREE.Vector3(),
      camA: new THREE.Vector3(11.4, 10.8, 12.8),
      camB: new THREE.Vector3(9.0, 7.8, 11.6),
      camC: new THREE.Vector3(6.2, 5.3, 10.2),
      look: new THREE.Color(),
    }),
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = clamp01(progressRef.current);

    const lineAlpha = 1 - smoothstep(0.24, 0.4, p);
    const clayAlpha = smoothstep(0.24, 0.44, p) * (1 - smoothstep(0.64, 0.84, p));
    const finalAlpha = smoothstep(0.66, 0.86, p);

    if (edgesRef.current) edgesRef.current.visible = lineAlpha > 0.01;
    if (clayRef.current) clayRef.current.visible = clayAlpha > 0.01;
    if (finalRef.current) finalRef.current.visible = finalAlpha > 0.01;

    edgeMat.opacity = lineAlpha;
    clayMat.opacity = clayAlpha;

    (Object.keys(materials) as MatKey[]).forEach((key) => {
      const m = materials[key];
      const base = (m.userData.baseOpacity as number) ?? 1;
      const target = base * finalAlpha;
      m.opacity = target;
      m.visible = target > 0.004;
    });

    blueprintAlpha.current = lineAlpha;

    // Sky + fog shift from drafting table to sunlit courtyard
    if (p < 0.34) {
      const t = smoothstep(0.1, 0.34, p);
      colors.scratch.copy(colors.bgA).lerp(colors.bgB, t);
      colors.look.copy(colors.fogA).lerp(colors.fogB, t);
    } else {
      const t = smoothstep(0.34, 0.9, p);
      colors.scratch.copy(colors.bgB).lerp(colors.bgC, t);
      colors.look.copy(colors.fogB).lerp(colors.fogC, t);
    }
    if (scene.background instanceof THREE.Color) scene.background.copy(colors.scratch);
    else scene.background = colors.scratch.clone();
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(colors.look);

    // Lighting build-up
    if (ambLight.current) ambLight.current.intensity = lerp(0.5, 0.95, p);
    if (keyLight.current) {
      keyLight.current.intensity = lerp(1.9, 4.0, smoothstep(0.2, 0.9, p));
      keyLight.current.color.setRGB(
        lerp(0.8, 1, smoothstep(0.3, 0.9, p)),
        lerp(0.74, 0.86, smoothstep(0.3, 0.9, p)),
        lerp(0.66, 0.7, smoothstep(0.3, 0.9, p)),
      );
    }
    if (fillLight.current) fillLight.current.intensity = lerp(0.35, 0.7, smoothstep(0.2, 0.85, p));
    if (shadowMat.current) shadowMat.current.opacity = finalAlpha * 0.3;
    if (lampA.current) lampA.current.intensity = finalAlpha * 5;
    if (lampB.current) lampB.current.intensity = finalAlpha * 4;

    // Camera glide — three stations (CAD drafting, clay turntable, hero orbit)
    if (p < 0.5) colors.cam.lerpVectors(colors.camA, colors.camB, smoothstep(0, 0.5, p));
    else colors.cam.lerpVectors(colors.camB, colors.camC, smoothstep(0.5, 1, p));
    // gentle breathing + pointer-free cinematic drift
    const t = performance.now() * 0.0001;
    colors.cam.x += Math.sin(t) * 0.25;
    colors.cam.y += Math.cos(t * 0.8) * 0.1;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, colors.cam.x, 3.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, colors.cam.y, 3.2, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, colors.cam.z, 3.2, dt);
    camera.lookAt(0, lerp(1.0, 0.7, p), 0);

    if (root.current) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, -0.2 + smoothstep(0, 1, p) * 0.3, 3, dt);
      root.current.position.y = Math.sin(t * 14) * 0.04;
    }
  });

  return (
    <>
      <ambientLight ref={ambLight} intensity={0.5} color="#ffeedb" />
      <hemisphereLight args={['#ffe9d2', '#3b3127', 0.45]} />
      <directionalLight
        ref={keyLight}
        position={[7, 12, 8]}
        intensity={2}
        color="#ffe0b8"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />
      <directionalLight ref={fillLight} position={[-8, 5, -5]} intensity={0.4} color="#c6d6e6" />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3.5} color="#ffe8cb" position={[5, 8, 4]} scale={[8, 8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.8} color="#ffd1a0" position={[-7, 4, -3]} scale={[7, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={2.6} color="#f5f2eb" position={[0, 10, -6]} scale={6} target={[0, 0, 0]} />
      </Environment>

      <pointLight ref={lampA} position={[-1.5, 1.7, -1.8]} intensity={0} distance={5} decay={2} color="#ffbf7a" />
      <pointLight ref={lampB} position={[1.15, 1.7, -1.14]} intensity={0} distance={5} decay={2} color="#ffc98a" />

      <BlueprintFloor alphaRef={blueprintAlpha} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.405, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial ref={shadowMat} transparent opacity={0} color="#2a1a0c" />
      </mesh>

      <group ref={root}>
        {/* 01 — CAD wireframe */}
        <group ref={edgesRef}>
          {items.map(({ el, edge }, i) => (
            <lineSegments key={i} geometry={edge} material={edgeMat} position={el.p} rotation={el.rot}>
            </lineSegments>
          ))}
          {/* dimension witness marks */}
          <lineSegments position={[0, 0.02, 3.85]} material={edgeMat}>
            <edgesGeometry args={[new THREE.BoxGeometry(10.6, 0.02, 0.02)]} />
          </lineSegments>
          <lineSegments position={[5.45, 0.02, 0]} material={edgeMat}>
            <edgesGeometry args={[new THREE.BoxGeometry(0.02, 0.02, 6.5)]} />
          </lineSegments>
        </group>

        {/* 02 — Matte clay extrusion */}
        <group ref={clayRef}>
          {items.map(({ el, geo }, i) => (
            <mesh
              key={i}
              geometry={geo}
              material={clayMat}
              position={el.p}
              rotation={el.rot}
              castShadow
              receiveShadow
            />
          ))}
        </group>

        {/* 03 — Warm PBR interior */}
        <group ref={finalRef}>
          {items.map(({ el, geo }, i) => (
            <mesh
              key={i}
              geometry={geo}
              material={materials[el.mat]}
              position={el.p}
              rotation={el.rot}
              castShadow
              receiveShadow={el.mat !== 'glow' && el.mat !== 'glass'}
            />
          ))}
        </group>
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Exported component                                                  */
/* ------------------------------------------------------------------ */

export default function BlueprintScene({
  active,
  progressRef,
}: {
  active: boolean;
  progressRef: { current: number };
}) {
  const built = useMemo(() => {
    const items = ELEMENTS.map((el) => {
      let geo: THREE.BufferGeometry;
      if (el.kind === 'box') geo = new THREE.BoxGeometry(...(el.s ?? [1, 1, 1]));
      else if (el.kind === 'cyl') geo = new THREE.CylinderGeometry(el.rTop ?? el.r ?? 0.2, el.r ?? 0.2, el.h ?? 1, 26);
      else if (el.kind === 'sphere') geo = new THREE.SphereGeometry(el.r ?? 0.2, 22, 16);
      else if (el.kind === 'cone') geo = new THREE.ConeGeometry(el.r ?? 0.2, el.h ?? 0.5, 36);
      else geo = new THREE.DodecahedronGeometry(el.r ?? 0.2, 0);
      const edge = new THREE.EdgesGeometry(geo, 32);
      return { el, geo, edge };
    });
    return { items, ...makeMaterials() };
  }, []);

  const blueprintAlpha = useRef(1);
  const shadowAlpha = useRef(0);

  return (
    <Canvas
      shadows
      events={inertEvents}
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [11.4, 10.8, 12.8], fov: 33, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.06;
      }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#12110f']} />
      <fog attach="fog" args={['#12110f', 22, 48]} />
      <VolumeWorld
        progressRef={progressRef}
        items={built.items}
        materials={built.mats}
        blueprintAlpha={blueprintAlpha}
        shadowAlpha={shadowAlpha}
      />
    </Canvas>
  );
}
