import { useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { inertEvents } from '../../lib/r3f';
import { Environment, Lightformer, RoundedBox, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette, N8AO, ToneMapping } from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { getProceduralTextures } from '../../lib/proceduralTextures';

type Tex = ReturnType<typeof getProceduralTextures>;

/* ------------------------------------------------------------------ */
/*  Camera                                                            */
/* ------------------------------------------------------------------ */

function CameraRig() {
  const { camera, pointer, size } = useThree();
  const look = useRef(new THREE.Vector3(-0.6, 2.15, -1.6));
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const aspect = size.width / Math.max(size.height, 1);
    const mobile = size.width < 820;
    const zBase = 10.7 + Math.max(0, 1.15 - aspect) * 5.6;
    const px = mobile ? 0 : pointer.x;
    const py = mobile ? 0 : pointer.y;

    target.set(px * 0.75, 2.42 + py * 0.28 + (mobile ? 0.35 : 0), zBase);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, target.x, 1.35, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, target.y, 1.35, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target.z, 1.35, dt);

    look.current.x = THREE.MathUtils.damp(look.current.x, -0.35 + px * 0.35, 1.2, dt);
    look.current.y = THREE.MathUtils.damp(look.current.y, 2.2 + py * 0.2, 1.2, dt);
    camera.lookAt(look.current);
  });
  return null;
}

function PinProjector({ pinsRef }: { pinsRef?: MutableRefObject<(HTMLElement | null)[]> }) {
  const { camera, size } = useThree();
  const points = useMemo(
    () => [
      new THREE.Vector3(-2.72, 1.86, -0.28),
      new THREE.Vector3(2.45, 1.05, 0.35),
      new THREE.Vector3(0.95, 3.55, -1.25),
    ],
    [],
  );
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const pins = pinsRef?.current;
    if (!pins) return;
    points.forEach((p, i) => {
      const el = pins[i];
      if (!el) return;
      v.copy(p).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
  });
  return null;
}

/* ------------------------------------------------------------------ */
/*  Materials                                                          */
/* ------------------------------------------------------------------ */

function Brass({ tex, env = 1.35 }: { tex: Tex; env?: number }) {
  return (
    <meshStandardMaterial
      map={tex.brass.map}
      roughnessMap={tex.brass.rough}
      bumpMap={tex.brass.bump}
      bumpScale={0.012}
      metalness={1}
      roughness={1}
      color="#fff3e2"
      envMapIntensity={env}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

function CeramicVessel({ position }: { position: [number, number, number] }) {
  const points = useMemo(
    () => [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.2, 0),
      new THREE.Vector2(0.26, 0.05),
      new THREE.Vector2(0.31, 0.2),
      new THREE.Vector2(0.34, 0.46),
      new THREE.Vector2(0.27, 0.7),
      new THREE.Vector2(0.15, 0.8),
      new THREE.Vector2(0.13, 0.86),
      new THREE.Vector2(0.165, 0.92),
      new THREE.Vector2(0.17, 0.95),
      new THREE.Vector2(0.13, 0.955),
    ],
    [],
  );
  const geo = useMemo(() => new THREE.LatheGeometry(points, 48), [points]);
  return (
    <mesh geometry={geo} position={position} castShadow receiveShadow>
      <meshStandardMaterial color="#d4c0a4" roughness={0.72} metalness={0.02} envMapIntensity={0.5} />
    </mesh>
  );
}

function BrassMobile({ tex }: { tex: Tex }) {
  const root = useRef<THREE.Group>(null);
  const armA = useRef<THREE.Group>(null);
  const armB = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (root.current) {
      root.current.rotation.y = 0.25 + Math.sin(t * 0.14) * 0.42;
      root.current.rotation.z = Math.sin(t * 0.22) * 0.022;
    }
    if (armA.current) armA.current.rotation.y = Math.sin(t * 0.32) * 0.14;
    if (armB.current) armB.current.rotation.y = Math.sin(t * 0.26 + 1.4) * 0.18;
  });

  return (
    <group position={[0.95, 5.25, -1.2]}>
      {/* suspension wire into the ceiling */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 2.9, 8]} />
        <Brass tex={tex} />
      </mesh>

      <group ref={root}>
        {/* main balance arm */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 3.25, 10]} />
          <Brass tex={tex} />
        </mesh>
        <mesh castShadow>
          <sphereGeometry args={[0.055, 20, 16]} />
          <Brass tex={tex} />
        </mesh>

        {/* left drop + ring */}
        <mesh position={[-1.62, -0.36, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.72, 8]} />
          <Brass tex={tex} />
        </mesh>
        <mesh position={[-1.62, -0.88, 0]} rotation={[0, 0, 0.15]} castShadow>
          <torusGeometry args={[0.36, 0.036, 18, 56]} />
          <Brass tex={tex} env={1.6} />
        </mesh>
        <mesh position={[-1.62, -0.7, 0]} castShadow>
          <sphereGeometry args={[0.06, 20, 16]} />
          <Brass tex={tex} />
        </mesh>
        <mesh position={[-1.62, -1.36, 0]} castShadow>
          <sphereGeometry args={[0.12, 24, 18]} />
          <Brass tex={tex} env={1.5} />
        </mesh>

        {/* right drop + disc */}
        <mesh position={[1.32, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.44, 8]} />
          <Brass tex={tex} />
        </mesh>
        <mesh position={[1.32, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.64, 0.64, 0.024, 56]} />
          <Brass tex={tex} env={1.45} />
        </mesh>
        <mesh position={[1.32, -0.44, 0]} castShadow>
          <sphereGeometry args={[0.075, 20, 16]} />
          <Brass tex={tex} />
        </mesh>
        <mesh position={[1.32, -0.84, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.78, 8]} />
          <Brass tex={tex} />
        </mesh>
        <mesh position={[1.32, -1.28, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.24, 0.03, 40]} />
          <Brass tex={tex} env={1.5} />
        </mesh>

        {/* secondary balance arm */}
        <group ref={armA} position={[0.28, -0.35, 0]}>
          <mesh position={[-0.12, -0.36, 0]} castShadow>
            <cylinderGeometry args={[0.011, 0.011, 0.72, 8]} />
            <Brass tex={tex} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0.1, 0, 0]} castShadow>
            <cylinderGeometry args={[0.013, 0.013, 1.5, 8]} />
            <Brass tex={tex} />
          </mesh>
          <group ref={armB} position={[-0.55, 0, 0]}>
            <mesh position={[0, -0.34, 0]} castShadow>
              <cylinderGeometry args={[0.01, 0.01, 0.68, 8]} />
              <Brass tex={tex} />
            </mesh>
            <mesh position={[0, -0.86, 0]} rotation={[0, 0, 0.2]} castShadow>
              <torusGeometry args={[0.22, 0.028, 14, 44]} />
              <Brass tex={tex} />
            </mesh>
          </group>
          <mesh position={[0.72, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.01, 0.01, 0.44, 8]} />
            <Brass tex={tex} />
          </mesh>
          <mesh position={[0.72, -0.62, 0]} castShadow>
            <sphereGeometry args={[0.17, 26, 20]} />
            <Brass tex={tex} env={1.5} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function Daybed({ tex }: { tex: Tex }) {
  return (
    <group position={[2.05, 0, 0.28]} rotation={[0, -0.3, 0]}>
      {/* low legs */}
      {[
        [-1.95, -0.62],
        [1.95, -0.62],
        [-1.95, 0.62],
        [1.95, 0.62],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.075, z]} castShadow>
          <cylinderGeometry args={[0.045, 0.035, 0.15, 16]} />
          <Brass tex={tex} />
        </mesh>
      ))}

      {/* upholstered plinth */}
      <RoundedBox args={[4.55, 0.36, 1.86]} radius={0.11} smoothness={6} position={[0, 0.33, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={tex.boucle.map}
          bumpMap={tex.boucle.bump}
          bumpScale={0.08}
          color="#efe6d8"
          roughness={0.96}
          metalness={0}
          envMapIntensity={0.35}
        />
      </RoundedBox>

      {/* seat cushion */}
      <RoundedBox args={[4.16, 0.26, 1.55]} radius={0.11} smoothness={6} position={[0, 0.61, 0.08]} castShadow receiveShadow>
        <meshStandardMaterial
          map={tex.boucle.map}
          bumpMap={tex.boucle.bump}
          bumpScale={0.1}
          color="#f2e9dc"
          roughness={0.97}
          metalness={0}
          envMapIntensity={0.3}
        />
      </RoundedBox>

      {/* low back bolster */}
      <RoundedBox args={[4.06, 0.52, 0.42]} radius={0.17} smoothness={7} position={[0, 0.8, -0.7]} rotation={[-0.1, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={tex.boucle.map}
          bumpMap={tex.boucle.bump}
          bumpScale={0.1}
          color="#eadfce"
          roughness={0.97}
          metalness={0}
          envMapIntensity={0.3}
        />
      </RoundedBox>

      {/* rolled arm bolsters */}
      {[-1.82, 1.82].map((x, i) => (
        <mesh key={i} position={[x, 0.84, -0.38]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.25, 0.25, 0.68, 32]} />
          <meshStandardMaterial
            map={tex.boucle.map}
            bumpMap={tex.boucle.bump}
            bumpScale={0.1}
            color="#e7dccb"
            roughness={0.97}
            metalness={0}
            envMapIntensity={0.3}
          />
        </mesh>
      ))}

      {/* cushions */}
      <RoundedBox args={[0.98, 0.16, 0.88]} radius={0.075} smoothness={6} position={[-0.92, 0.8, 0.08]} rotation={[0.07, 0.12, 0.03]} castShadow>
        <meshStandardMaterial map={tex.linen.map} bumpMap={tex.linen.bump} bumpScale={0.06} color="#cbb79d" roughness={0.95} />
      </RoundedBox>
      <RoundedBox args={[0.84, 0.15, 0.78]} radius={0.07} smoothness={6} position={[0.82, 0.8, 0.02]} rotation={[0.04, -0.18, -0.05]} castShadow>
        <meshStandardMaterial map={tex.linen.map} bumpMap={tex.linen.bump} bumpScale={0.06} color="#a98f72" roughness={0.95} />
      </RoundedBox>

      {/* folded throw */}
      <RoundedBox args={[0.78, 0.07, 1.25]} radius={0.03} smoothness={4} position={[1.38, 0.78, 0.14]} rotation={[0, 0.06, 0.02]} castShadow>
        <meshStandardMaterial map={tex.linen.map} bumpMap={tex.linen.bump} bumpScale={0.07} color="#8f7b65" roughness={0.95} />
      </RoundedBox>
    </group>
  );
}

function LightRibbon({
  x0,
  widthStart,
  widthEnd,
  opacity = 0.16,
}: {
  x0: number;
  widthStart: number;
  widthEnd: number;
  opacity?: number;
}) {
  const geometry = useMemo(() => {
    const start = new THREE.Vector3(x0, 4.85, -5.25);
    const dir = new THREE.Vector3(1.16, -1, 1.6).normalize();
    const endY = 0.12;
    const len = (start.y - endY) / -dir.y;
    const end = start.clone().add(dir.clone().multiplyScalar(len));

    const view = new THREE.Vector3(0.2, 0.15, 1).normalize();
    const cross = new THREE.Vector3().crossVectors(dir, view).normalize();
    // widen mostly horizontally for a soft volumetric sheet
    cross.y *= 0.35;
    cross.normalize();

    const a = start.clone().add(cross.clone().multiplyScalar(-widthStart / 2));
    const b = start.clone().add(cross.clone().multiplyScalar(widthStart / 2));
    const c = end.clone().add(cross.clone().multiplyScalar(-widthEnd / 2));
    const d = end.clone().add(cross.clone().multiplyScalar(widthEnd / 2));

    const pos = new Float32Array([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, b.x, b.y, b.z, d.x, d.y, d.z, c.x, c.y, c.z]);
    const uv = new Float32Array([0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return geo;
  }, [x0, widthStart, widthEnd]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uColor: { value: new THREE.Color('#ffd8a2') },
    }),
    [opacity],
  );

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <mesh geometry={geometry} renderOrder={4}>
      <shaderMaterial
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          uniform float uTime;
          uniform float uOpacity;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            float edge = smoothstep(0.0, 0.34, vUv.y) * smoothstep(1.0, 0.66, vUv.y);
            float along = smoothstep(0.0, 0.06, vUv.x) * pow(1.0 - vUv.x, 1.55);
            float dust = 0.78 + 0.22 * sin(vUv.x * 26.0 + uTime * 0.35) * sin(vUv.x * 9.0 - uTime * 0.18 + vUv.y * 5.0);
            gl_FragColor = vec4(uColor, edge * along * dust * uOpacity);
          }
        `}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Architecture shell                                                 */
/* ------------------------------------------------------------------ */

function Atrium({ tex }: { tex: Tex }) {
  const plasterProps = useMemo(
    () => ({
      map: tex.plaster.map,
      bumpMap: tex.plaster.bump,
      bumpScale: 0.07,
      roughness: 0.88,
      metalness: 0,
    }),
    [tex],
  );

  const finXs = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < 15; i++) arr.push(-4.12 + i * 0.585);
    return arr;
  }, []);

  return (
    <group>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial
          map={tex.floor.map}
          bumpMap={tex.floor.bump}
          bumpScale={0.035}
          roughness={0.5}
          metalness={0.04}
          color="#f4eee4"
          envMapIntensity={0.55}
        />
      </mesh>

      {/* enclosing walls + ceiling */}
      <mesh position={[-9.2, 3.6, 1]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[22, 7.2]} />
        <meshStandardMaterial {...plasterProps} color="#d9cbb8" envMapIntensity={0.35} />
      </mesh>
      <mesh position={[9.2, 3.6, 1]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[22, 7.2]} />
        <meshStandardMaterial {...plasterProps} color="#e3d6c5" envMapIntensity={0.35} />
      </mesh>
      <mesh position={[0, 7.1, 1]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial {...plasterProps} color="#d8cab7" envMapIntensity={0.3} />
      </mesh>

      {/* back wall with tall louvered opening */}
      {/* opening spans x: -4.3 .. 4.1, y: 0.28 .. 5.35 */}
      <mesh position={[-5.75, 3.6, -5.05]} castShadow receiveShadow>
        <boxGeometry args={[2.9, 7.2, 0.38]} />
        <meshStandardMaterial {...plasterProps} color="#e9decd" envMapIntensity={0.4} />
      </mesh>
      <mesh position={[5.7, 3.6, -5.05]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 7.2, 0.38]} />
        <meshStandardMaterial {...plasterProps} color="#e9decd" envMapIntensity={0.4} />
      </mesh>
      <mesh position={[-0.1, 6.3, -5.05]} castShadow receiveShadow>
        <boxGeometry args={[8.4, 1.9, 0.38]} />
        <meshStandardMaterial {...plasterProps} color="#e9decd" envMapIntensity={0.4} />
      </mesh>
      <mesh position={[-0.1, 0.14, -5.05]} castShadow receiveShadow>
        <boxGeometry args={[8.4, 0.28, 0.38]} />
        <meshStandardMaterial {...plasterProps} color="#e3d6c3" envMapIntensity={0.4} />
      </mesh>

      {/* exterior golden light behind the louvers */}
      <mesh position={[-0.1, 2.9, -7.3]}>
        <planeGeometry args={[13, 9]} />
        <shaderMaterial
          uniforms={{}}
          vertexShader={/* glsl */ `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={/* glsl */ `
            varying vec2 vUv;
            void main() {
              vec3 top = vec3(2.5, 2.08, 1.5);
              vec3 mid = vec3(2.25, 1.65, 1.02);
              vec3 low = vec3(1.35, 0.86, 0.48);
              vec3 col = mix(low, mid, smoothstep(0.0, 0.62, vUv.y));
              col = mix(col, top, smoothstep(0.55, 1.0, vUv.y));
              float radial = 1.0 - 0.28 * length((vUv - vec2(0.52, 0.64)) * vec2(1.1, 1.25));
              gl_FragColor = vec4(col * radial, 1.0);
            }
          `}
        />
      </mesh>

      {/* vertical architectural louvers */}
      {finXs.map((x, i) => (
        <mesh key={i} position={[x, 2.84, -5.18]} rotation={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.105, 5.08, 0.78]} />
          <meshStandardMaterial {...plasterProps} color="#efe5d6" envMapIntensity={0.5} />
        </mesh>
      ))}

      {/* horizontal transoms */}
      {[1.55, 3.42, 5.08].map((y, i) => (
        <mesh key={i} position={[-0.1, y, -5.18]} castShadow>
          <boxGeometry args={[8.42, 0.075, 0.1]} />
          <meshStandardMaterial {...plasterProps} color="#e9decd" envMapIntensity={0.4} />
        </mesh>
      ))}

      {/* tall arch sculpture at back right */}
      <group position={[5.6, 0, -3.65]}>
        <RoundedBox args={[2.6, 0.32, 0.74]} radius={0.025} smoothness={4} position={[0, 0.16, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={tex.travertine.map}
            bumpMap={tex.travertine.bump}
            bumpScale={0.06}
            roughness={0.62}
            metalness={0.02}
            color="#eadcc8"
          />
        </RoundedBox>
        <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
          <torusGeometry args={[1.08, 0.14, 24, 72, Math.PI]} />
          <meshStandardMaterial
            map={tex.travertine.map}
            bumpMap={tex.travertine.bump}
            bumpScale={0.07}
            roughness={0.6}
            metalness={0.02}
            color="#e8d8c1"
          />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  World                                                              */
/* ------------------------------------------------------------------ */

function HeroWorld({ pinsRef }: { pinsRef?: MutableRefObject<(HTMLElement | null)[]> }) {
  const tex = useMemo(() => getProceduralTextures(), []);
  const sunTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(2.2, 0, 1.5);
    return o;
  }, []);

  const travertineProps = useMemo(
    () => ({
      map: tex.travertine.map,
      bumpMap: tex.travertine.bump,
      bumpScale: 0.085,
      roughness: 0.6,
      metalness: 0.02,
      envMapIntensity: 0.55,
    }),
    [tex],
  );

  const rugTextures = useMemo(() => {
    const map = tex.linen.map.clone();
    const bump = tex.linen.bump.clone();
    map.repeat.set(9, 6);
    bump.repeat.set(9, 6);
    map.needsUpdate = true;
    bump.needsUpdate = true;
    return { map, bump };
  }, [tex]);

  return (
    <>
      <CameraRig />
      <PinProjector pinsRef={pinsRef} />
      <color attach="background" args={['#b99c7c']} />
      <fog attach="fog" args={['#c7a783', 17, 36]} />

      {/* IBL — generated from procedural lightformers, zero external HDRs */}
      <Environment resolution={256} frames={1}>
        <mesh scale={30}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial color="#b59676" side={THREE.BackSide} />
        </mesh>
        <Lightformer form="rect" intensity={5} color="#ffe9cd" position={[-5, 6, -8]} scale={[11, 9, 1]} target={[0, 2, 0]} />
        <Lightformer form="rect" intensity={2.4} color="#ffd3a1" position={[7, 4, 0]} scale={[8, 10, 1]} target={[0, 2, 0]} />
        <Lightformer form="rect" intensity={1.2} color="#dfe6ef" position={[4, 8, 4]} scale={[10, 6, 1]} target={[0, 1, 0]} />
        <Lightformer form="ring" intensity={3.5} color="#ffd8a4" position={[0, 9, -2]} scale={5} target={[0, 0, 0]} />
      </Environment>

      <ambientLight intensity={0.34} color="#ffe9d2" />
      <hemisphereLight args={['#ffe6c8', '#6b5540', 0.72]} />

      {/* primary sun — behind the louvers, throwing crisp slatted shadows */}
      <primitive object={sunTarget} />
      <directionalLight
        castShadow
        target={sunTarget}
        position={[-6.5, 7.5, -10.5]}
        intensity={5.2}
        color="#ffd2a0"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-bias={-0.0003}
        shadow-normalBias={0.04}
        shadow-radius={4}
      />
      {/* soft warm bounce from the room */}
      <directionalLight position={[5, 4, 8]} intensity={0.72} color="#ffe2c6" />
      <pointLight position={[0.5, 3.6, -3.2]} intensity={26} distance={11} decay={2} color="#ffd4a2" />

      <Atrium tex={tex} />

      {/* Rug */}
      <RoundedBox args={[7.8, 0.04, 5.2]} radius={0.018} smoothness={2} position={[1.45, 0.03, 0.65]} rotation={[0, -0.3, 0]} receiveShadow>
        <meshStandardMaterial
          map={rugTextures.map}
          bumpMap={rugTextures.bump}
          bumpScale={0.06}
          color="#b9a891"
          roughness={1}
          metalness={0}
          envMapIntensity={0.2}
        />
      </RoundedBox>

      {/* Travertine plinth A with ceramic vessel */}
      <group>
        <RoundedBox args={[1.22, 1.26, 1.22]} radius={0.03} smoothness={4} position={[-2.72, 0.63, -0.28]} castShadow receiveShadow>
          <meshStandardMaterial {...travertineProps} color="#eedfca" />
        </RoundedBox>
        <CeramicVessel position={[-2.72, 1.26, -0.28]} />
      </group>

      {/* Travertine plinth B with brass bowl & stone sphere */}
      <group>
        <RoundedBox args={[1.75, 0.48, 1.05]} radius={0.03} smoothness={4} position={[-4.15, 0.24, 1.35]} castShadow receiveShadow>
          <meshStandardMaterial {...travertineProps} color="#e7d6bf" />
        </RoundedBox>
        <mesh position={[-4.38, 0.72, 1.32]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.36, 0.17, 40]} />
          <Brass tex={tex} env={1.5} />
        </mesh>
        <mesh position={[-3.82, 0.77, 1.32]} castShadow>
          <sphereGeometry args={[0.24, 36, 28]} />
          <meshStandardMaterial {...travertineProps} color="#dfc9ab" />
        </mesh>
      </group>

      {/* Low-profile bouclé daybed */}
      <Daybed tex={tex} />

      {/* Sculptural brass mobile */}
      <BrassMobile tex={tex} />

      {/* Low travertine side table in the foreground */}
      <group position={[-0.1, 0, 2.15]}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.58, 0.72, 48]} />
          <meshStandardMaterial {...travertineProps} color="#e8d7c0" />
        </mesh>
        <mesh position={[0.06, 0.82, 0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.25, 0.12, 36]} />
          <Brass tex={tex} env={1.5} />
        </mesh>
      </group>

      {/* Volumetric light shafts */}
      <LightRibbon x0={-2.9} widthStart={0.34} widthEnd={0.82} opacity={0.17} />
      <LightRibbon x0={-1.25} widthStart={0.32} widthEnd={0.78} opacity={0.15} />
      <LightRibbon x0={0.55} widthStart={0.34} widthEnd={0.88} opacity={0.16} />
      <LightRibbon x0={2.35} widthStart={0.34} widthEnd={0.9} opacity={0.16} />

      {/* Breathing dust motes */}
      <Sparkles count={90} scale={[9, 4.6, 7]} size={2.6} speed={0.22} opacity={0.55} color="#ffe1b4" position={[0.8, 2.6, 0.2]} noise={0.6} />
      <Sparkles count={40} scale={[5, 3, 4]} size={1.8} speed={0.16} opacity={0.45} color="#ffd7a0" position={[-0.2, 3.2, -1.4]} noise={0.4} />

      <EffectComposer multisampling={0} resolutionScale={0.9}>
        <N8AO halfRes quality="performance" aoRadius={0.95} distanceFalloff={0.8} intensity={1.8} color="#1a1008" />
        <Bloom luminanceThreshold={1.04} luminanceSmoothing={0.35} intensity={0.62} mipmapBlur radius={0.78} />
        <Noise opacity={0.03} blendFunction={BlendFunction.SOFT_LIGHT} />
        <Vignette offset={0.28} darkness={0.36} eskil={false} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

export default function HomeHeroScene({
  active,
  pinsRef,
}: {
  active: boolean;
  pinsRef?: MutableRefObject<(HTMLElement | null)[]>;
}) {
  return (
    <Canvas
      shadows
      events={inertEvents}
      dpr={[1, 1.65]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0.35, 2.5, 10.7], fov: 36, near: 0.1, far: 70 }}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.12;
      }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <HeroWorld pinsRef={pinsRef} />
    </Canvas>
  );
}
