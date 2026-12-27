import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { inertEvents } from '../../lib/r3f';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { AxoModel, makeAxoMats } from './axoModel';
import type { Project } from '../../data/projects';

export type LightingMode = 'day' | 'evening';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ */
/*  Lighting & atmosphere rig                                           */
/* ------------------------------------------------------------------ */

function LightRig({
  mode,
  target,
  axoRef,
}: {
  mode: LightingMode;
  target: THREE.Object3D;
  axoRef: React.MutableRefObject<ReturnType<typeof makeAxoMats> | null>;
}) {
  const { scene, gl } = useThree();
  const k = useRef(mode === 'evening' ? 1 : 0);
  const sun = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.HemisphereLight>(null);
  const bg = useMemo(() => new THREE.Color('#E9E2D6'), []);
  const bgNight = useMemo(() => new THREE.Color('#100e0c'), []);
  const sunDay = useMemo(() => new THREE.Color('#fff0d8'), []);
  const sunNight = useMemo(() => new THREE.Color('#ffab60'), []);
  const rimNight = useMemo(() => new THREE.Color('#8ea4d8'), []);

  useEffect(() => {
    scene.background = bg.clone();
    scene.fog = new THREE.Fog(bg.getHex(), 30, 62);
    return () => {
      scene.fog = null;
    };
  }, [scene, bg]);

  useFrame((_, delta) => {
    const goal = mode === 'evening' ? 1 : 0;
    k.current = THREE.MathUtils.damp(k.current, goal, 3.4, Math.min(delta, 0.05));
    const t = k.current;

    if (scene.background instanceof THREE.Color) {
      scene.background.copy(bg).lerp(bgNight, t);
    }
    if (scene.fog) {
      (scene.fog as THREE.Fog).color.copy(bg).lerp(bgNight, t);
    }
    scene.environmentIntensity = lerp(0.62, 0.22, t);
    gl.toneMappingExposure = lerp(1.02, 1.08, t);

    if (sun.current) {
      sun.current.position.set(lerp(-7.5, -9, t), lerp(11.5, 4.2, t), lerp(6.5, 3.4, t));
      sun.current.color.copy(sunDay).lerp(sunNight, t);
      sun.current.intensity = lerp(2.7, 1.15, t);
    }
    if (rim.current) {
      rim.current.intensity = lerp(0.35, 1.35, t);
      rim.current.color.copy(sunDay).lerp(rimNight, t);
    }
    if (fill.current) {
      fill.current.intensity = lerp(0.6, 0.2, t);
    }
    const mats = axoRef.current;
    if (mats) {
      mats.cove.emissiveIntensity = lerp(0.06, 2.6, t);
      mats.glow.emissiveIntensity = lerp(0.9, 3.4, t);
      mats.glass.opacity = lerp(0.28, 0.2, t);
    }
  });

  return (
    <>
      <hemisphereLight ref={fill} args={['#fff6e8', '#9b8a76', 0.6]} />
      <directionalLight
        ref={sun}
        castShadow
        position={[-7.5, 11.5, 6.5]}
        intensity={2.7}
        color="#fff0d8"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-camera-near={1}
        shadow-camera-far={36}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
        target={target}
      />
      <directionalLight ref={rim} position={[8, 5, -7]} intensity={0.35} color="#fff0d8" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3.2} color="#fff1da" position={[-6, 8, 4]} scale={[10, 8, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#ffe2bd" position={[8, 4, -2]} scale={[8, 6, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#c9d8ee" position={[0, 8, 8]} scale={[10, 5, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Camera + orbit rig                                                  */
/* ------------------------------------------------------------------ */

function CameraRig({
  variant,
  resetSignal,
  controlsRef,
}: {
  variant: Project['axonometric']['variant'];
  resetSignal: number;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const home = useMemo<[number, number, number]>(() => {
    if (variant === 'object') return [7.8, 6.4, 9.6];
    if (variant === 'penthouse') return [11.4, 9.8, 13.2];
    return [11.8, 9.2, 13.6];
  }, [variant]);
  const target = useMemo<[number, number, number]>(
    () => (variant === 'object' ? [0, 1.45, 0] : [0, 0.65, 0]),
    [variant],
  );
  const intro = useRef(0);
  const resetting = useRef(0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      camera.position.set(home[0] * 1.24, home[1] * 1.24 + 1.2, home[2] * 1.24);
      camera.lookAt(target[0], target[1], target[2]);
      return;
    }
    resetting.current = 1;
  }, [resetSignal, home, target, camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (intro.current < 1) {
      intro.current = Math.min(1, intro.current + dt * 0.85);
      const e = 1 - Math.pow(1 - intro.current, 3);
      camera.position.x = lerp(camera.position.x, home[0], 0.045 * e);
      camera.position.y = lerp(camera.position.y, home[1], 0.045 * e);
      camera.position.z = lerp(camera.position.z, home[2], 0.045 * e);
    }
    if (resetting.current > 0) {
      camera.position.x = lerp(camera.position.x, home[0], 0.09);
      camera.position.y = lerp(camera.position.y, home[1], 0.09);
      camera.position.z = lerp(camera.position.z, home[2], 0.09);
      const c = controlsRef.current;
      if (c) {
        c.target.x = lerp(c.target.x, target[0], 0.09);
        c.target.y = lerp(c.target.y, target[1], 0.09);
        c.target.z = lerp(c.target.z, target[2], 0.09);
      }
      if (
        Math.abs(camera.position.x - home[0]) < 0.05 &&
        Math.abs(camera.position.y - home[1]) < 0.05 &&
        Math.abs(camera.position.z - home[2]) < 0.05
      ) {
        resetting.current = 0;
      }
    }
  });

  return null;
}

function AxoWorld({
  project,
  mode,
  resetSignal,
  active,
}: {
  project: Project;
  mode: LightingMode;
  resetSignal: number;
  active: boolean;
}) {
  const { variant, palette } = project.axonometric;
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, 0.4, 0);
    return o;
  }, []);
  const mats = useMemo(() => makeAxoMats(palette, variant), [palette, variant]);
  const axoRef = useRef<ReturnType<typeof makeAxoMats> | null>(null);
  axoRef.current = mats;

  // Dispose cloned materials when project / palette changes
  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  return (
    <>
      <LightRig mode={mode} target={target} axoRef={axoRef} />
      <group position={[0, 0, 0]}>
        <AxoModel mats={mats} variant={variant} />
      </group>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, variant === 'object' ? 1.45 : 0.65, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.62}
        zoomSpeed={0.7}
        minDistance={variant === 'object' ? 6.5 : 9.5}
        maxDistance={variant === 'object' ? 19 : 25}
        minPolarAngle={0.32}
        maxPolarAngle={Math.PI / 2 - 0.06}
        autoRotate={active}
        autoRotateSpeed={0.42}
        onStart={() => {
          // user grabbed the model — cancel any reset glide
        }}
      />
      <CameraRig variant={variant} resetSignal={resetSignal} controlsRef={controlsRef} />

      <EffectComposer multisampling={0} resolutionScale={0.9}>
        <N8AO halfRes quality="performance" aoRadius={0.85} distanceFalloff={0.85} intensity={2.0} color="#24170d" />
        <Bloom mipmapBlur luminanceThreshold={1.05} luminanceSmoothing={0.3} intensity={mode === 'evening' ? 0.95 : 0.35} radius={0.72} />
        <Vignette offset={0.28} darkness={mode === 'evening' ? 0.58 : 0.34} eskil={false} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

export default function AxonometricScene({
  project,
  mode,
  active,
  resetSignal = 0,
  className = '',
}: {
  project: Project;
  mode: LightingMode;
  active: boolean;
  resetSignal?: number;
  className?: string;
}) {
  return (
    <div className={`relative h-full w-full ${className}`}>
      <Canvas
        shadows
        events={inertEvents}
        dpr={[1, 1.65]}
        frameloop={active ? 'always' : 'never'}
        camera={{ position: [14, 12, 17], fov: 30, near: 0.1, far: 90 }}
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.02;
        }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        aria-label={`Interactive 3D axonometric cutaway of ${project.title}`}
      >
        <AxoWorld project={project} mode={mode} resetSignal={resetSignal} active={active} />
      </Canvas>
    </div>
  );
}
