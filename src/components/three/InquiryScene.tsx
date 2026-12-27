import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { inertEvents } from '../../lib/r3f';
import { Environment, Lightformer, RoundedBox, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { getProceduralTextures } from '../../lib/proceduralTextures';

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
  uniform float uTime;

  void main() {
    vec3 col = mix(uBottom, uTop, smoothstep(0.0, 1.0, vUv.y));
    vec2 d = (vUv - uGlowPos) * vec2(1.75, 1.0);
    float halo = exp(-dot(d, d) * 5.5);
    float wide = exp(-dot(d, d) * 1.15);
    col += uGlow * (halo * 0.85 + wide * 0.34);

    // drafting hairlines — the invisible grid of a drawing table
    float fine = smoothstep(0.992, 1.0, abs(sin(vUv.x * 3.14159265 * 22.0)));
    float vert = smoothstep(0.993, 1.0, abs(sin(vUv.y * 3.14159265 * 12.0)));
    col *= 1.0 - (fine + vert) * 0.045;

    float grain = fract(sin(dot(vUv * vec2(371.1, 289.7) + uTime * 0.04, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) * 0.016;

    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`;

/* ------------------------------------------------------------------ */
/*  World                                                               */
/* ------------------------------------------------------------------ */

function InquiryWorld({ step }: { step: number }) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const vesselRef = useRef<THREE.Mesh>(null);
  const satelliteRef = useRef<THREE.Mesh>(null);
  const stepCur = useRef(step);
  const stepTarget = useRef(step);
  stepTarget.current = step;

  const tex = useMemo(() => getProceduralTextures(), []);

  /* Materials */
  const mats = useMemo(() => {
    const travertineMap = tex.travertine.map.clone();
    travertineMap.repeat.set(1.15, 1.15);
    travertineMap.needsUpdate = true;
    const travertineBump = tex.travertine.bump.clone();
    travertineBump.repeat.set(1.15, 1.15);
    travertineBump.needsUpdate = true;

    const stone = new THREE.MeshStandardMaterial({
      map: travertineMap,
      bumpMap: travertineBump,
      bumpScale: 0.06,
      color: '#f2e9db',
      roughness: 0.62,
      metalness: 0.02,
      envMapIntensity: 0.95,
    });

    const brass = new THREE.MeshStandardMaterial({
      color: '#c6a069',
      metalness: 1,
      roughness: 0.24,
      envMapIntensity: 1.55,
    });

    const brassDark = new THREE.MeshStandardMaterial({
      color: '#9a7a4c',
      metalness: 1,
      roughness: 0.36,
      envMapIntensity: 1.2,
    });

    const floorMap = tex.travertine.map.clone();
    floorMap.repeat.set(10, 10);
    floorMap.needsUpdate = true;
    const floor = new THREE.MeshStandardMaterial({
      map: floorMap,
      color: '#4a433c',
      roughness: 0.38,
      metalness: 0.22,
      envMapIntensity: 0.8,
    });

    const cove = new THREE.MeshStandardMaterial({
      color: '#2a2118',
      emissive: new THREE.Color('#ffb25c'),
      emissiveIntensity: 1.6,
      roughness: 0.5,
    });

    return { stone, brass, brassDark, floor, cove, travertineMap, travertineBump, floorMap };
  }, [tex]);

  /* Spun brass vessel — lathe profile */
  const vesselGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const N = 26;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      // foot → belly → narrow neck → flared lip
      const belly = Math.sin(Math.min(1, t * 1.35) * Math.PI) * 0.46;
      const neck = Math.sin(Math.max(0, (t - 0.55) * 2.2) * Math.PI) * 0.12;
      const flare = t > 0.9 ? (t - 0.9) * 1.4 : 0;
      const r = 0.13 + belly * 0.86 + neck * 0.55 + flare;
      pts.push(new THREE.Vector2(Math.max(0.06, r), t * 1.02));
    }
    return new THREE.LatheGeometry(pts, 72);
  }, []);

  const backdropUniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color('#171412') },
      uBottom: { value: new THREE.Color('#3c2f22') },
      uGlow: { value: new THREE.Color('#e2a56b') },
      uGlowPos: { value: new THREE.Vector2(0.5, 0.42) },
      uTime: { value: 0 },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      mats.stone.dispose();
      mats.brass.dispose();
      mats.brassDark.dispose();
      mats.floor.dispose();
      mats.cove.dispose();
      mats.travertineMap.dispose();
      mats.travertineBump.dispose();
      mats.floorMap.dispose();
      vesselGeo.dispose();
    };
  }, [mats, vesselGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    stepCur.current = THREE.MathUtils.damp(stepCur.current, stepTarget.current, 2.2, dt);
    const st = stepCur.current;

    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.13;
      // lean subtly with pointer for parallax depth
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        state.pointer.y * 0.06 + 0.02,
        2.2,
        dt,
      );
      groupRef.current.position.y = Math.sin(t * 0.5) * 0.035;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z = 0.3 + Math.sin(t * 0.21) * 0.22;
      ringARef.current.rotation.y = 0.35 + Math.cos(t * 0.17) * 0.18;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.x = 1.35 + Math.sin(t * 0.26 + 1) * 0.2;
      ringBRef.current.rotation.z = 0.5 + Math.cos(t * 0.2) * 0.16;
    }
    if (vesselRef.current) {
      vesselRef.current.rotation.y += dt * 0.06;
    }
    if (satelliteRef.current) {
      const a = t * 0.28;
      satelliteRef.current.position.set(Math.cos(a) * 2.25, 2.15 + Math.sin(t * 0.7) * 0.18, Math.sin(a) * 2.25);
    }

    backdropUniforms.uTime.value = t;

    /* Camera — gentle pointer lean + step-driven zoom */
    const targetRadius = 9.35 - st * 0.24;
    const targetX = state.pointer.x * 0.7;
    const targetY = 2.55 + state.pointer.y * 0.3 - st * 0.03;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 2.0, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 2.0, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetRadius, 1.8, dt);
    camera.lookAt(0, 1.72, 0);
  });

  return (
    <>
      <color attach="background" args={['#14110f']} />

      {/* Backdrop plane */}
      <mesh position={[0, 7.4, -12.5]}>
        <planeGeometry args={[52, 27]} />
        <shaderMaterial
          vertexShader={BACKDROP_VERT}
          fragmentShader={BACKDROP_FRAG}
          uniforms={backdropUniforms}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Gallery floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={mats.floor}>
        <circleGeometry args={[18, 72]} />
      </mesh>
      {[3.9, 5.75].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={mats.brassDark}>
          <ringGeometry args={[r, r + 0.03, 96]} />
        </mesh>
      ))}

      {/* Lights */}
      <hemisphereLight args={['#fff0dc', '#2d241b', 0.58]} />
      <directionalLight
        castShadow
        position={[-7, 10, 7]}
        intensity={2.9}
        color="#ffe4c2"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-4.6}
        shadow-camera-right={4.6}
        shadow-camera-top={5.8}
        shadow-camera-bottom={-2.2}
        shadow-camera-near={1}
        shadow-camera-far={32}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
        shadow-radius={4}
      />
      <directionalLight position={[7, 5, -6]} intensity={1.5} color="#f2b574" />
      <pointLight position={[0, 0.35, 2.4]} intensity={7} distance={8} decay={2} color="#ffb060" />
      <pointLight position={[-2.6, 3.6, -2.4]} intensity={9} distance={12} decay={2} color="#ffbe7c" />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.6} color="#ffe6c8" position={[-5, 6, 4]} scale={[7, 6, 1]} target={[0, 2, 0]} />
        <Lightformer form="ring" intensity={3.2} color="#ffd0a0" position={[6, 5, -2]} scale={4.2} target={[0, 2, 0]} />
        <Lightformer form="rect" intensity={0.9} color="#cfdcf2" position={[0, 7, 7]} scale={[8, 3, 1]} target={[0, 2, 0]} />
        <Lightformer form="rect" intensity={0.4} color="#7b6752" position={[0, -1, 1]} scale={[16, 16, 1]} target={[0, 2, 0]} />
      </Environment>

      {/* ── The centrepiece: brass & stone monument ─────────────────── */}
      <group ref={groupRef} position={[0, 0, 0]}>
        {/* travertine dais */}
        <mesh position={[0, 0.065, 0]} castShadow receiveShadow material={mats.stone}>
          <cylinderGeometry args={[3.05, 3.18, 0.13, 80]} />
        </mesh>
        <mesh position={[0, 0.134, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
          <torusGeometry args={[2.76, 0.026, 12, 120]} />
        </mesh>
        {/* under-dais glow */}
        <mesh position={[0, 0.018, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.cove}>
          <torusGeometry args={[3.16, 0.03, 10, 100]} />
        </mesh>

        {/* Block A — wide base course */}
        <RoundedBox
          args={[2.95, 0.72, 1.85]}
          radius={0.13}
          smoothness={5}
          position={[0, 0.5, 0]}
          material={mats.stone}
          castShadow
          receiveShadow
        />
        {/* Block B — offset second course */}
        <RoundedBox
          args={[1.72, 0.76, 1.26]}
          radius={0.12}
          smoothness={5}
          position={[-0.42, 1.24, -0.06]}
          rotation={[0, 0.14, 0]}
          material={mats.stone}
          castShadow
          receiveShadow
        />
        {/* Block C — vertical monolith */}
        <RoundedBox
          args={[0.88, 1.62, 0.88]}
          radius={0.11}
          smoothness={5}
          position={[-0.55, 2.42, -0.1]}
          rotation={[0, -0.2, 0]}
          material={mats.stone}
          castShadow
          receiveShadow
        />
        {/* brass sphere finial */}
        <mesh position={[-0.55, 3.46, -0.1]} material={mats.brass} castShadow>
          <sphereGeometry args={[0.34, 48, 32]} />
        </mesh>

        {/* spun brass vessel on the right of block A */}
        <mesh ref={vesselRef} position={[0.98, 0.86, 0.22]} material={mats.brass} castShadow receiveShadow>
          <primitive object={vesselGeo} attach="geometry" />
        </mesh>
        {/* vessel foot ring */}
        <mesh position={[0.98, 0.885, 0.22]} rotation={[Math.PI / 2, 0, 0]} material={mats.brassDark}>
          <torusGeometry args={[0.2, 0.03, 10, 48]} />
        </mesh>

        {/* small travertine sphere balancing front-right */}
        <mesh position={[0.86, 0.93, 0.68]} material={mats.stone} castShadow receiveShadow>
          <sphereGeometry args={[0.2, 36, 26]} />
        </mesh>

        {/* brass orbit rings */}
        <mesh ref={ringARef} position={[-0.3, 2.08, -0.08]} rotation={[0.22, 0.35, 0.3]} material={mats.brass} castShadow>
          <torusGeometry args={[1.48, 0.036, 14, 128]} />
        </mesh>
        <mesh ref={ringBRef} position={[-0.38, 1.52, 0.04]} rotation={[1.35, 0.2, 0.5]} material={mats.brass} castShadow>
          <torusGeometry args={[1.06, 0.028, 12, 96]} />
        </mesh>

        {/* thin brass rod through the stack */}
        <mesh position={[-0.55, 2.42, -0.1]} material={mats.brassDark}>
          <cylinderGeometry args={[0.012, 0.012, 3.9, 12]} />
        </mesh>
      </group>

      {/* orbiting brass satellite */}
      <mesh ref={satelliteRef} position={[2.25, 2.2, 0]} material={mats.brass}>
        <sphereGeometry args={[0.11, 28, 20]} />
      </mesh>

      {/* floating dust */}
      <Sparkles count={64} scale={[8, 5.5, 5]} size={2.2} speed={0.16} opacity={0.5} color="#ffd9a8" position={[0, 3, 0.4]} noise={0.6} />

      <EffectComposer multisampling={0} resolutionScale={0.9}>
        <N8AO halfRes quality="performance" aoRadius={0.8} distanceFalloff={0.9} intensity={2.1} color="#1a1109" />
        <Bloom mipmapBlur luminanceThreshold={1.0} luminanceSmoothing={0.35} intensity={0.6} radius={0.78} />
        <Vignette offset={0.24} darkness={0.56} eskil={false} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

export default function InquiryScene({
  active,
  step = 0,
}: {
  active: boolean;
  step?: number;
}) {
  return (
    <Canvas
      shadows
      events={inertEvents}
      dpr={[1, 1.6]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 2.55, 9.35], fov: 30, near: 0.1, far: 90 }}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.04;
      }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      aria-label="Slow-rotating 3D centrepiece in travertine and unlacquered brass"
    >
      <InquiryWorld step={step} />
    </Canvas>
  );
}
