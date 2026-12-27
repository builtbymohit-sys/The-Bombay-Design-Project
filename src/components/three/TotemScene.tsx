import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { inertEvents } from '../../lib/r3f';
import { Environment, Lightformer, RoundedBox, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { getProceduralTextures } from '../../lib/proceduralTextures';
import type { MaterialId } from '../../data/materials';

/* ------------------------------------------------------------------ */
/*  Material library — one morphing shader, five procedural skins       */
/* ------------------------------------------------------------------ */

interface Skin {
  map: THREE.Texture;
  bump: THREE.Texture;
  rough: number;
  metal: number;
  bumpAmt: number;
  tint: THREE.Color;
  uvScale: number;
}

function useSkins() {
  return useMemo(() => {
    const t = getProceduralTextures();
    const skins: Record<MaterialId, Skin> = {
      travertine: {
        map: t.travertine.map,
        bump: t.travertine.bump,
        rough: 0.58,
        metal: 0.02,
        bumpAmt: 0.34,
        tint: new THREE.Color('#f7f1e6'),
        uvScale: 1.4,
      },
      oak: {
        map: t.charred.map,
        bump: t.charred.bump,
        rough: 0.54,
        metal: 0.04,
        bumpAmt: 0.55,
        tint: new THREE.Color('#efe6dc'),
        uvScale: 1.25,
      },
      linen: {
        map: t.linen.map,
        bump: t.linen.bump,
        rough: 0.94,
        metal: 0.0,
        bumpAmt: 0.42,
        tint: new THREE.Color('#fbf6ee'),
        uvScale: 2.4,
      },
      brass: {
        map: t.brass.map,
        bump: t.brass.bump,
        rough: 0.27,
        metal: 0.96,
        bumpAmt: 0.16,
        tint: new THREE.Color('#fff5e4'),
        uvScale: 1.15,
      },
      plaster: {
        map: t.plaster.map,
        bump: t.plaster.bump,
        rough: 0.86,
        metal: 0.0,
        bumpAmt: 0.26,
        tint: new THREE.Color('#f8f3ea'),
        uvScale: 1.3,
      },
    };
    return skins;
  }, []);
}

interface MorphUniforms {
  [key: string]: THREE.IUniform;
  uMapA: THREE.IUniform<THREE.Texture>;
  uMapB: THREE.IUniform<THREE.Texture>;
  uBumpA: THREE.IUniform<THREE.Texture>;
  uBumpB: THREE.IUniform<THREE.Texture>;
  uMix: THREE.IUniform<number>;
  uRoughA: THREE.IUniform<number>;
  uRoughB: THREE.IUniform<number>;
  uMetalA: THREE.IUniform<number>;
  uMetalB: THREE.IUniform<number>;
  uBumpAmtA: THREE.IUniform<number>;
  uBumpAmtB: THREE.IUniform<number>;
  uTintA: THREE.IUniform<THREE.Color>;
  uTintB: THREE.IUniform<THREE.Color>;
  uUvScale: THREE.IUniform<number>;
}

function createMorphMaterial(skin: Skin) {
  const uniforms: MorphUniforms = {
    uMapA: { value: skin.map },
    uMapB: { value: skin.map },
    uBumpA: { value: skin.bump },
    uBumpB: { value: skin.bump },
    uMix: { value: 1 },
    uRoughA: { value: skin.rough },
    uRoughB: { value: skin.rough },
    uMetalA: { value: skin.metal },
    uMetalB: { value: skin.metal },
    uBumpAmtA: { value: skin.bumpAmt },
    uBumpAmtB: { value: skin.bumpAmt },
    uTintA: { value: skin.tint.clone() },
    uTintB: { value: skin.tint.clone() },
    uUvScale: { value: skin.uvScale },
  };

  const mat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.6,
    metalness: 0.05,
    envMapIntensity: 1.05,
  });

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vTotUv;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTotUv = uv;');

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        varying vec2 vTotUv;
        uniform sampler2D uMapA;
        uniform sampler2D uMapB;
        uniform sampler2D uBumpA;
        uniform sampler2D uBumpB;
        uniform float uMix;
        uniform float uRoughA;
        uniform float uRoughB;
        uniform float uMetalA;
        uniform float uMetalB;
        uniform float uBumpAmtA;
        uniform float uBumpAmtB;
        uniform vec3 uTintA;
        uniform vec3 uTintB;
        uniform float uUvScale;`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        vec2 tUv = vTotUv * uUvScale;
        vec3 texA = texture2D(uMapA, tUv).rgb;
        vec3 texB = texture2D(uMapB, tUv).rgb;
        vec3 texMix = mix(texA, texB, uMix);
        vec3 tintMix = mix(uTintA, uTintB, uMix);
        diffuseColor.rgb *= texMix * tintMix;`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        float bC = mix(texture2D(uBumpA, tUv).r, texture2D(uBumpB, tUv).r, uMix);
        float bAmt = mix(uBumpAmtA, uBumpAmtB, uMix);
        float roughMix = mix(uRoughA, uRoughB, uMix);
        float roughnessFactor = clamp(roughMix + (bC - 0.5) * bAmt * mix(0.5, 1.0, roughMix), 0.04, 1.0);`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        /* glsl */ `
        float metalnessFactor = mix(uMetalA, uMetalB, uMix);`,
      );
  };
  mat.customProgramCacheKey = () => 'totem-morph-v2';

  return { mat, uniforms };
}

/* ------------------------------------------------------------------ */
/*  Sun arc — keyframed solar choreography                              */
/* ------------------------------------------------------------------ */

interface SunKey {
  h: number;
  elev: number;
  az: number;
  sun: number;
  sunCol: THREE.Color;
  fill: number;
  cove: number;
  moon: number;
  exposure: number;
  skyTop: THREE.Color;
  skyBottom: THREE.Color;
  glow: number;
  disc: number;
}

const makeKey = (
  h: number,
  elev: number,
  az: number,
  sun: number,
  sunCol: string,
  fill: number,
  cove: number,
  moon: number,
  exposure: number,
  skyTop: string,
  skyBottom: string,
  glow: number,
  disc: number,
): SunKey => ({
  h,
  elev,
  az,
  sun,
  sunCol: new THREE.Color(sunCol),
  fill,
  cove,
  moon,
  exposure,
  skyTop: new THREE.Color(skyTop),
  skyBottom: new THREE.Color(skyBottom),
  glow,
  disc,
});

const SUN_KEYS: SunKey[] = [
  makeKey(8, 11, -66, 2.1, '#ffd1a0', 0.52, 0.35, 0.0, 1.0, '#33261c', '#8a6440', 0.5, 0.85),
  makeKey(10.5, 38, -30, 2.75, '#ffeccf', 0.62, 0.22, 0.0, 1.03, '#2c2620', '#77654f', 0.34, 0.7),
  makeKey(13.5, 52, 6, 3.0, '#fff4e3', 0.68, 0.18, 0.0, 1.05, '#2a251f', '#6f604d', 0.28, 0.6),
  makeKey(15.8, 31, 44, 2.7, '#ffe0b0', 0.52, 0.3, 0.0, 1.04, '#30241a', '#83603f', 0.42, 0.8),
  makeKey(17.5, 12, 66, 2.35, '#ffab5e', 0.42, 0.62, 0.04, 1.03, '#3a2215', '#b2632e', 0.7, 1.0),
  makeKey(19, 3.5, 80, 0.95, '#ff7f45', 0.3, 1.5, 0.22, 1.04, '#221627', '#5e342a', 0.62, 0.72),
  makeKey(20, -6, 88, 0.14, '#ff6a3a', 0.22, 2.15, 0.42, 1.06, '#111220', '#2d1c1d', 0.36, 0.4),
  makeKey(21, -14, 96, 0.0, '#ff5a30', 0.17, 2.75, 0.55, 1.08, '#090b15', '#17110f', 0.22, 0.28),
];

const COL = {
  warm: new THREE.Color('#ffb060'),
  warmLight: new THREE.Color('#ffd29a'),
  hemiSky: new THREE.Color('#fff2df'),
  hemiGround: new THREE.Color('#1a1410'),
  rimMix: new THREE.Color('#ffb168'),
  moonlight: new THREE.Color('#d7e1ff'),
};
const HEMI_SKY = COL.hemiSky;
const HEMI_GROUND = COL.hemiGround;

interface SunState {
  elev: number;
  az: number;
  sun: number;
  sunCol: THREE.Color;
  fill: number;
  cove: number;
  moon: number;
  exposure: number;
  skyTop: THREE.Color;
  skyBottom: THREE.Color;
  glow: number;
  disc: number;
}

const smooth = (x: number) => x * x * (3 - 2 * x);

function sampleSun(hour: number, out: SunState) {
  const h = Math.min(21, Math.max(8, hour));
  let a = SUN_KEYS[0];
  let b = SUN_KEYS[SUN_KEYS.length - 1];
  for (let i = 0; i < SUN_KEYS.length - 1; i++) {
    if (h >= SUN_KEYS[i].h && h <= SUN_KEYS[i + 1].h) {
      a = SUN_KEYS[i];
      b = SUN_KEYS[i + 1];
      break;
    }
  }
  const raw = b.h === a.h ? 0 : (h - a.h) / (b.h - a.h);
  const t = smooth(Math.min(1, Math.max(0, raw)));
  const L = (x: number, y: number) => x + (y - x) * t;

  out.elev = L(a.elev, b.elev);
  out.az = L(a.az, b.az);
  out.sun = L(a.sun, b.sun);
  out.fill = L(a.fill, b.fill);
  out.cove = L(a.cove, b.cove);
  out.moon = L(a.moon, b.moon);
  out.exposure = L(a.exposure, b.exposure);
  out.glow = L(a.glow, b.glow);
  out.disc = L(a.disc, b.disc);
  out.sunCol.copy(a.sunCol).lerp(b.sunCol, t);
  out.skyTop.copy(a.skyTop).lerp(b.skyTop, t);
  out.skyBottom.copy(a.skyBottom).lerp(b.skyBottom, t);
}

function makeSunState(): SunState {
  return {
    elev: 0,
    az: 0,
    sun: 0,
    sunCol: new THREE.Color(),
    fill: 0,
    cove: 0,
    moon: 0,
    exposure: 1,
    skyTop: new THREE.Color(),
    skyBottom: new THREE.Color(),
    glow: 0,
    disc: 0,
  };
}

/* ------------------------------------------------------------------ */
/*  Backdrop                                                            */
/* ------------------------------------------------------------------ */

const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BACKDROP_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uTop;
  uniform vec3 uBottom;
  uniform vec3 uGlow;
  uniform vec2 uGlowPos;
  uniform float uGlowStrength;
  uniform float uTime;

  void main() {
    float g = smoothstep(0.0, 1.0, pow(vUv.y, 0.9));
    vec3 col = mix(uBottom, uTop, g);

    // soft atmospheric bloom around the sun / moon
    vec2 d = (vUv - uGlowPos) * vec2(1.9, 1.0);
    float halo = exp(-dot(d, d) * 7.0);
    float haloWide = exp(-dot(d, d) * 1.6);
    col += uGlow * (halo * 1.25 + haloWide * 0.45) * uGlowStrength;

    // architectural hairlines — an unseen colonnade
    float col1 = smoothstep(0.992, 1.0, abs(sin(vUv.x * 3.14159265 * 14.0)));
    col *= 1.0 - col1 * 0.05 * smoothstep(0.05, 0.5, vUv.y);

    // horizon haze
    float haze = exp(-pow((vUv.y - 0.26) * 5.5, 2.0));
    col += uGlow * haze * 0.16 * uGlowStrength;

    // fine grain to prevent banding
    float grain = fract(sin(dot(vUv * vec2(412.7, 311.3) + uTime * 0.05, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) * 0.018;

    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`;

/* ------------------------------------------------------------------ */
/*  World                                                               */
/* ------------------------------------------------------------------ */

function TotemWorld({ materialId, sunHour }: { materialId: MaterialId; sunHour: number }) {
  const { gl, camera } = useThree();
  const skins = useSkins();

  /* Morph material */
  const { mat: morphMat, uniforms: morphUniforms } = useMemo(
    () => createMorphMaterial(skins[materialId]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const displayedId = useRef<MaterialId>(materialId);

  useEffect(() => {
    if (displayedId.current !== materialId) {
      const from = skins[displayedId.current];
      const to = skins[materialId];
      morphUniforms.uMapA.value = from.map;
      morphUniforms.uBumpA.value = from.bump;
      morphUniforms.uRoughA.value = from.rough;
      morphUniforms.uMetalA.value = from.metal;
      morphUniforms.uBumpAmtA.value = from.bumpAmt;
      morphUniforms.uTintA.value.copy(from.tint);

      morphUniforms.uMapB.value = to.map;
      morphUniforms.uBumpB.value = to.bump;
      morphUniforms.uRoughB.value = to.rough;
      morphUniforms.uMetalB.value = to.metal;
      morphUniforms.uBumpAmtB.value = to.bumpAmt;
      morphUniforms.uTintB.value.copy(to.tint);

      morphUniforms.uMix.value = 0;
      displayedId.current = materialId;
    }
  }, [materialId, morphUniforms, skins]);

  useEffect(() => {
    return () => {
      morphMat.dispose();
    };
  }, [morphMat]);

  /* Fixed accent materials */
  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c19a63',
        metalness: 1,
        roughness: 0.28,
        envMapIntensity: 1.7,
      }),
    [],
  );
  const glowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3a2b1b',
        emissive: new THREE.Color('#ffb25c'),
        emissiveIntensity: 0.5,
        roughness: 0.5,
        metalness: 0.1,
      }),
    [],
  );
  const floorMat = useMemo(() => {
    const t = getProceduralTextures();
    const map = t.travertine.map.clone();
    map.repeat.set(9, 9);
    map.needsUpdate = true;
    return new THREE.MeshStandardMaterial({
      map,
      bumpMap: t.travertine.bump,
      bumpScale: 0.02,
      color: '#57504a',
      roughness: 0.34,
      metalness: 0.28,
      envMapIntensity: 0.85,
    });
  }, []);
  const discMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffd9a8',
        transparent: true,
        opacity: 0.9,
        toneMapped: false,
        depthWrite: false,
        fog: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      brassMat.dispose();
      glowMat.dispose();
      floorMat.dispose();
      floorMat.map?.dispose();
      discMat.dispose();
    };
  }, [brassMat, glowMat, floorMat, discMat]);

  /* Backdrop uniforms */
  const backdropUniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color('#2a251f') },
      uBottom: { value: new THREE.Color('#6f604d') },
      uGlow: { value: new THREE.Color('#ffca8a') },
      uGlowPos: { value: new THREE.Vector2(0.5, 0.34) },
      uGlowStrength: { value: 0.5 },
      uTime: { value: 0 },
    }),
    [],
  );

  /* Refs */
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const moonRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const basePointRef = useRef<THREE.PointLight>(null);
  const rimPointRef = useRef<THREE.PointLight>(null);
  const totemRef = useRef<THREE.Group>(null);
  const discRef = useRef<THREE.Mesh>(null);
  const sunState = useMemo(makeSunState, []);
  const hourCur = useRef(sunHour);
  const discColor = useMemo(() => new THREE.Color(), []);
  const glowColor = useMemo(() => new THREE.Color('#ffca8a'), []);
  const moonColor = useMemo(() => new THREE.Color('#a9bcff'), []);
  const camTarget = useMemo(() => new THREE.Vector3(0, 1.8, 0), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;

    /* Morph progress */
    morphUniforms.uMix.value = THREE.MathUtils.damp(morphUniforms.uMix.value, 1, 4.6, dt);

    /* Sun sampling (smoothed) */
    hourCur.current = THREE.MathUtils.damp(hourCur.current, sunHour, 4.2, dt);
    sampleSun(hourCur.current, sunState);
    const s = sunState;

    const elev = (s.elev * Math.PI) / 180;
    const az = (s.az * Math.PI) / 180;
    const R = 13;
    const sx = Math.sin(az) * Math.cos(elev) * R;
    const sy = Math.max(0.25, Math.sin(Math.max(elev, 0.02)) * R);
    const sz = Math.cos(az) * Math.cos(elev) * R * 0.72 + 2.2;

    if (sunRef.current) {
      sunRef.current.position.set(sx, sy, sz);
      sunRef.current.color.copy(s.sunCol);
      sunRef.current.intensity = s.sun;
    }
    if (moonRef.current) {
      moonRef.current.intensity = s.moon * 1.25;
      moonRef.current.position.set(-Math.sin(az) * 7, 9, -5);
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = s.fill;
      hemiRef.current.color.copy(s.skyTop).lerp(HEMI_SKY, 0.55);
      hemiRef.current.groundColor.copy(s.skyBottom).lerp(HEMI_GROUND, 0.5);
    }

    /* Cove & practicals */
    glowMat.emissiveIntensity = 0.25 + s.cove * 2.4;
    if (basePointRef.current) {
      basePointRef.current.intensity = 1.5 + s.cove * 16;
      basePointRef.current.color.copy(COL.warm).lerp(COL.warmLight, 0.25);
    }
    if (rimPointRef.current) {
      rimPointRef.current.intensity = 4 + s.sun * 2.2 + s.moon * 5;
      rimPointRef.current.color.copy(s.sunCol).lerp(COL.rimMix, 0.4);
    }
    if (Math.abs(gl.toneMappingExposure - s.exposure) > 0.001) {
      gl.toneMappingExposure = THREE.MathUtils.damp(gl.toneMappingExposure, s.exposure, 3, dt);
    }

    /* Sky */
    backdropUniforms.uTop.value.copy(s.skyTop);
    backdropUniforms.uBottom.value.copy(s.skyBottom);
    backdropUniforms.uTime.value = time;
    backdropUniforms.uGlowStrength.value = s.glow;

    const discX = Math.sin(az) * 8.6;
    const discY = 2.3 + s.elev * 0.088;
    const nightK = THREE.MathUtils.smoothstep(hourCur.current, 18.6, 20.4); // 0 day → 1 night
    glowColor.copy(s.sunCol).lerp(moonColor, nightK * 0.85);
    backdropUniforms.uGlow.value.copy(glowColor);
    backdropUniforms.uGlowPos.value.set(0.5 + discX / 46, (discY + 5) / 24);

    if (discRef.current) {
      discRef.current.position.set(discX, discY, -10.6);
      discColor.copy(s.sunCol).lerp(COL.moonlight, nightK);
      discMat.color.copy(discColor);
      discMat.opacity = s.disc * (1 - nightK * 0.25);
      const scale = 1 - nightK * 0.38;
      discRef.current.scale.setScalar(scale);
    }

    /* Totem slow turn */
    if (totemRef.current) {
      totemRef.current.rotation.y += dt * 0.14;
    }

    /* Camera drift with pointer */
    const px = state.pointer.x;
    const py = state.pointer.y;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, px * 0.55, 2.4, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 2.62 + py * 0.26, 2.4, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 8.1, 2.4, dt);
    camera.lookAt(camTarget);
  });

  return (
    <>
      <color attach="background" args={['#0d0b09']} />

      {/* Sky backdrop */}
      <mesh position={[0, 7, -11.5]}>
        <planeGeometry args={[46, 24, 1, 1]} />
        <shaderMaterial
          vertexShader={BACKDROP_VERT}
          fragmentShader={BACKDROP_FRAG}
          uniforms={backdropUniforms}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Celestial disc */}
      <mesh ref={discRef} position={[0, 4, -10.6]} material={discMat}>
        <circleGeometry args={[1.45, 64]} />
      </mesh>

      {/* Gallery floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={floorMat}>
        <circleGeometry args={[16, 72]} />
      </mesh>
      {[4.4, 6.6, 8.9].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={brassMat}>
          <ringGeometry args={[r, r + 0.035, 96]} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]}>
        <ringGeometry args={[2.44, 2.56, 72]} />
        <meshStandardMaterial color="#2c241c" roughness={0.6} metalness={0.3} />
      </mesh>

      {/* Lights */}
      <hemisphereLight ref={hemiRef} args={['#fff1dd', '#3a2c20', 0.55]} />
      <directionalLight
        ref={sunRef}
        castShadow
        position={[-8, 9, 8]}
        intensity={2.6}
        color="#ffe7c4"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-4.6}
        shadow-camera-right={4.6}
        shadow-camera-top={5.6}
        shadow-camera-bottom={-2.4}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-bias={-0.00035}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      <directionalLight ref={moonRef} position={[-6, 9, -5]} intensity={0} color="#a8bcff" />
      <pointLight ref={basePointRef} position={[0, 0.42, 1.5]} intensity={3} distance={7} decay={2} color="#ffb060" />
      <pointLight ref={rimPointRef} position={[-1.8, 3.4, -2.6]} intensity={6} distance={12} decay={2} color="#ffbe7c" />
      {/* Gallery key from above-front */}
      <spotLight
        position={[2.6, 8.2, 4.6]}
        angle={0.52}
        penumbra={0.95}
        intensity={34}
        distance={22}
        decay={2}
        color="#fff0dc"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#ffe8cc" position={[-5, 6, 4]} scale={[7, 6, 1]} target={[0, 2, 0]} />
        <Lightformer form="ring" intensity={3.0} color="#ffd2a0" position={[6, 5, -3]} scale={4} target={[0, 2, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#c5d5ef" position={[0, 7, 6]} scale={[8, 3, 1]} target={[0, 2, 0]} />
        <Lightformer form="rect" intensity={0.35} color="#7d6a55" position={[0, -1, 1]} scale={[16, 16, 1]} target={[0, 2, 0]} />
      </Environment>

      {/* ── The Material Totem ─────────────────────────────────────── */}
      <group ref={totemRef} position={[0, 0, 0]}>
        {/* dais */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow material={morphMat}>
          <cylinderGeometry args={[2.38, 2.5, 0.16, 72]} />
        </mesh>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow material={morphMat}>
          <cylinderGeometry args={[1.86, 1.96, 0.18, 72]} />
        </mesh>
        {/* brass crown inlay */}
        <mesh position={[0, 0.345, 0]} rotation={[Math.PI / 2, 0, 0]} material={brassMat} castShadow>
          <torusGeometry args={[1.9, 0.028, 12, 96]} />
        </mesh>

        {/* central monolith */}
        <RoundedBox
          args={[1.38, 2.78, 0.58]}
          radius={0.24}
          smoothness={6}
          position={[0, 1.76, 0]}
          material={morphMat}
          castShadow
          receiveShadow
        />
        {/* finial sphere */}
        <mesh position={[0, 3.4, 0]} material={morphMat} castShadow receiveShadow>
          <sphereGeometry args={[0.3, 40, 28]} />
        </mesh>

        {/* sphere on left */}
        <mesh position={[-1.3, 0.86, 0.62]} material={morphMat} castShadow receiveShadow>
          <sphereGeometry args={[0.52, 44, 32]} />
        </mesh>

        {/* totem column back-left */}
        <mesh position={[-1.26, 1.02, -0.72]} material={morphMat} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.32, 1.36, 36]} />
        </mesh>
        <mesh position={[-1.26, 1.78, -0.72]} rotation={[Math.PI / 2, 0, 0]} material={morphMat} castShadow receiveShadow>
          <torusGeometry args={[0.27, 0.09, 14, 36]} />
        </mesh>

        {/* cube front-left */}
        <RoundedBox
          args={[0.58, 0.58, 0.58]}
          radius={0.1}
          smoothness={5}
          position={[-0.95, 0.63, -0.2]}
          rotation={[0, 0.52, 0]}
          material={morphMat}
          castShadow
          receiveShadow
        />

        {/* leaning disc on right */}
        <mesh position={[1.08, 1.06, 0.34]} rotation={[1.18, 0.2, 0.34]} material={morphMat} castShadow receiveShadow>
          <cylinderGeometry args={[0.64, 0.64, 0.17, 52]} />
        </mesh>
        {/* bolster front-right */}
        <mesh position={[0.98, 0.65, 0.86]} rotation={[0, 0.32, Math.PI / 2]} material={morphMat} castShadow receiveShadow>
          <capsuleGeometry args={[0.3, 1.05, 12, 32]} />
        </mesh>

        {/* small sphere accent right-back */}
        <mesh position={[1.34, 0.62, -0.66]} material={morphMat} castShadow receiveShadow>
          <sphereGeometry args={[0.28, 32, 24]} />
        </mesh>

        {/* brass halo orbiting the monolith */}
        <mesh position={[0, 2.42, 0]} rotation={[Math.PI / 2 + 0.14, 0, 0.1]} material={brassMat} castShadow>
          <torusGeometry args={[1.08, 0.03, 12, 96]} />
        </mesh>
        <mesh position={[0, 1.14, 0]} rotation={[Math.PI / 2 - 0.05, 0, -0.12]} material={brassMat}>
          <torusGeometry args={[1.02, 0.022, 10, 96]} />
        </mesh>

        {/* under-glow strips */}
        <mesh position={[0, 0.365, 0]} rotation={[Math.PI / 2, 0, 0]} material={glowMat}>
          <torusGeometry args={[1.74, 0.022, 8, 72]} />
        </mesh>
        <mesh position={[0, 0.362, 0.31]} material={glowMat}>
          <boxGeometry args={[1.16, 0.018, 0.05]} />
        </mesh>
        <mesh position={[0.7, 0.362, 0]} rotation={[0, Math.PI / 2, 0]} material={glowMat}>
          <boxGeometry args={[0.42, 0.018, 0.05]} />
        </mesh>
      </group>

      {/* floating dust in the light */}
      <Sparkles count={70} scale={[7.5, 5.5, 5]} size={2.2} speed={0.18} opacity={0.5} color="#ffdcae" position={[0, 2.8, 0.4]} noise={0.6} />

      <EffectComposer multisampling={0} resolutionScale={0.9}>
        <N8AO halfRes quality="performance" aoRadius={0.75} distanceFalloff={0.9} intensity={2.2} color="#1a1008" />
        <Bloom mipmapBlur luminanceThreshold={1.0} luminanceSmoothing={0.35} intensity={0.62} radius={0.78} />
        <Vignette offset={0.24} darkness={0.56} eskil={false} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

export default function TotemScene({
  materialId,
  sunHour,
  active,
}: {
  materialId: MaterialId;
  sunHour: number;
  active: boolean;
}) {
  return (
    <Canvas
      shadows
      events={inertEvents}
      dpr={[1, 1.6]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 2.62, 8.1], fov: 31, near: 0.1, far: 80 }}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.04;
      }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      aria-label="Interactive 3D material totem — select a material and move the sun"
    >
      <TotemWorld materialId={materialId} sunHour={sunHour} />
    </Canvas>
  );
}
