import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { getProceduralTextures } from '../../lib/proceduralTextures';
import type { AxonometricPalette, AxonometricVariant } from '../../data/projects';

export type V3 = [number, number, number];
type Mat = THREE.Material;

/* ------------------------------------------------------------------ */
/*  Primitive helpers                                                   */
/* ------------------------------------------------------------------ */

export function Bx({ p, s, m, r }: { p: V3; s: V3; m: Mat; r?: V3 }) {
  return (
    <mesh position={p} rotation={r} material={m} castShadow receiveShadow>
      <boxGeometry args={s} />
    </mesh>
  );
}

export function Cy({
  p,
  r,
  h,
  m,
  rt,
  seg = 28,
  rot,
}: {
  p: V3;
  r: number;
  h: number;
  m: Mat;
  rt?: number;
  seg?: number;
  rot?: V3;
}) {
  return (
    <mesh position={p} rotation={rot} material={m} castShadow receiveShadow>
      <cylinderGeometry args={[rt ?? r, r, h, seg]} />
    </mesh>
  );
}

export function Sp({ p, r, m, sy = 1 }: { p: V3; r: number; m: Mat; sy?: number }) {
  return (
    <mesh position={p} scale={[1, sy, 1]} material={m} castShadow receiveShadow>
      <sphereGeometry args={[r, 22, 16]} />
    </mesh>
  );
}

export function Rb({
  p,
  s,
  m,
  r = 0.08,
  rot,
}: {
  p: V3;
  s: V3;
  m: Mat;
  r?: number;
  rot?: V3;
}) {
  return (
    <RoundedBox args={s} radius={Math.min(r, Math.min(...s) / 2 - 0.001)} smoothness={4} position={p} rotation={rot} material={m} castShadow receiveShadow />
  );
}

export function Arch({
  p,
  r,
  tube = 0.075,
  height,
  depth = 0.2,
  m,
}: {
  p: V3;
  r: number;
  tube?: number;
  height: number;
  depth?: number;
  m: Mat;
}) {
  return (
    <group position={p}>
      <Bx p={[-r, height / 2, 0]} s={[tube * 2.2, height, depth]} m={m} />
      <Bx p={[r, height / 2, 0]} s={[tube * 2.2, height, depth]} m={m} />
      <mesh position={[0, height, 0]} material={m} castShadow receiveShadow>
        <torusGeometry args={[r, tube, 10, 36, Math.PI]} />
      </mesh>
    </group>
  );
}

export function Palm({ p, s = 1, mWood, mLeaf }: { p: V3; s?: number; mWood: Mat; mLeaf: Mat }) {
  const [x, y, z] = p;
  return (
    <group position={[x, y, z]} scale={s}>
      <mesh position={[0.1, 0.9, 0]} rotation={[0, 0, -0.08]} material={mWood} castShadow>
        <cylinderGeometry args={[0.06, 0.11, 1.8, 10]} />
      </mesh>
      <mesh position={[-0.42, 1.92, 0.05]} rotation={[0, 0, 0.85]} scale={[1, 0.28, 0.75]} material={mLeaf} castShadow>
        <sphereGeometry args={[0.55, 14, 10]} />
      </mesh>
      <mesh position={[0.46, 1.94, 0.1]} rotation={[0, 0, -0.8]} scale={[1, 0.26, 0.72]} material={mLeaf} castShadow>
        <sphereGeometry args={[0.55, 14, 10]} />
      </mesh>
      <mesh position={[0.06, 2.02, 0.48]} rotation={[0.8, 0, 0]} scale={[0.72, 0.26, 1]} material={mLeaf} castShadow>
        <sphereGeometry args={[0.55, 14, 10]} />
      </mesh>
      <mesh position={[0.06, 2.0, -0.42]} rotation={[-0.8, 0, 0]} scale={[0.72, 0.26, 1]} material={mLeaf} castShadow>
        <sphereGeometry args={[0.55, 14, 10]} />
      </mesh>
      <mesh position={[0.06, 2.2, 0.02]} scale={[0.8, 0.34, 0.8]} material={mLeaf} castShadow>
        <sphereGeometry args={[0.55, 14, 10]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Material library                                                    */
/* ------------------------------------------------------------------ */

export interface AxoMats {
  wall: THREE.MeshStandardMaterial;
  base: THREE.MeshStandardMaterial;
  floor: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  fabric: THREE.MeshStandardMaterial;
  linen: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  glow: THREE.MeshStandardMaterial;
  glowBack: THREE.MeshStandardMaterial;
  cove: THREE.MeshStandardMaterial;
  leather: THREE.MeshStandardMaterial;
}

export function makeAxoMats(pal: AxonometricPalette, variant: AxonometricVariant): AxoMats {
  const tex = getProceduralTextures();
  const white = new THREE.Color('#ffffff');
  const light = (hex: string, amt: number) => new THREE.Color(hex).lerp(white, amt);

  const wall = new THREE.MeshStandardMaterial({
    map: tex.plaster.map,
    bumpMap: tex.plaster.bump,
    bumpScale: 0.035,
    color: light(pal.wall, 0.42),
    roughness: 0.86,
    metalness: 0.01,
    envMapIntensity: 0.4,
  });
  const base = new THREE.MeshStandardMaterial({
    map: tex.travertine.map,
    bumpMap: tex.travertine.bump,
    bumpScale: 0.055,
    color: light(pal.base, 0.32),
    roughness: 0.64,
    metalness: 0.02,
    envMapIntensity: 0.55,
  });
  const floor = new THREE.MeshStandardMaterial({
    map: tex.floor.map,
    bumpMap: tex.floor.bump,
    bumpScale: 0.02,
    color: light(pal.floor, 0.45),
    roughness: 0.5,
    metalness: 0.03,
    envMapIntensity: 0.55,
  });
  const wood = new THREE.MeshStandardMaterial({
    bumpMap: tex.oak.bump,
    bumpScale: 0.055,
    color: pal.wood,
    roughness: 0.52,
    metalness: 0.02,
    envMapIntensity: 0.55,
  });
  const brass = new THREE.MeshStandardMaterial({
    map: tex.brass.map,
    roughnessMap: tex.brass.rough,
    bumpMap: tex.brass.bump,
    bumpScale: 0.012,
    color: light(pal.accent, 0.2),
    roughness: 0.45,
    metalness: 1,
    envMapIntensity: 1.7,
  });
  const fabric = new THREE.MeshStandardMaterial({
    map: tex.boucle.map,
    bumpMap: tex.boucle.bump,
    bumpScale: 0.06,
    color: light(pal.fabric, 0.2),
    roughness: 0.95,
    metalness: 0,
    envMapIntensity: 0.3,
  });
  const linen = new THREE.MeshStandardMaterial({
    map: tex.linen.map,
    bumpMap: tex.linen.bump,
    bumpScale: 0.05,
    color: light(pal.fabric, 0.1),
    roughness: 0.94,
    metalness: 0,
    envMapIntensity: 0.28,
  });
  const water = new THREE.MeshStandardMaterial({
    color: pal.water ?? '#5b98a8',
    roughness: 0.06,
    metalness: 0.25,
    transparent: true,
    opacity: 0.88,
    envMapIntensity: 1.5,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: pal.glass ?? '#a8cbd2',
    roughness: 0.04,
    metalness: 0.15,
    transparent: true,
    opacity: 0.28,
    envMapIntensity: 1.5,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: variant === 'object' ? pal.wall : '#2c2824',
    roughness: 0.56,
    metalness: 0.12,
    envMapIntensity: 0.65,
  });
  const foliage = new THREE.MeshStandardMaterial({
    color: '#74845f',
    roughness: 0.9,
    metalness: 0,
    envMapIntensity: 0.25,
  });
  const glow = new THREE.MeshStandardMaterial({
    color: '#fff1d8',
    emissive: new THREE.Color('#ffb45c'),
    emissiveIntensity: 0.8,
    roughness: 0.4,
    toneMapped: false,
  });
  const glowBack = new THREE.MeshStandardMaterial({
    color: '#ffdca8',
    emissive: new THREE.Color('#ffb45c'),
    emissiveIntensity: 1.2,
    roughness: 0.5,
    side: THREE.BackSide,
    toneMapped: false,
  });
  const cove = new THREE.MeshStandardMaterial({
    color: '#3c3127',
    emissive: new THREE.Color('#ffc178'),
    emissiveIntensity: 0.05,
    roughness: 0.6,
  });
  const leather = new THREE.MeshStandardMaterial({
    color: variant === 'object' ? pal.wall : '#2a2520',
    roughness: 0.42,
    metalness: 0.04,
    envMapIntensity: 0.75,
  });

  return { wall, base, floor, wood, brass, fabric, linen, water, glass, dark, foliage, glow, glowBack, cove, leather };
}

/* ------------------------------------------------------------------ */
/*  Variant — Arched House (courtyard villa)                            */
/* ------------------------------------------------------------------ */

function VillaModel({ m }: { m: AxoMats }) {
  const chairs: { x: number; z: number }[] = [
    { x: 1.25, z: -3.45 },
    { x: 2.05, z: -3.45 },
    { x: 2.85, z: -3.45 },
    { x: 3.65, z: -3.45 },
    { x: 1.25, z: -1.45 },
    { x: 2.05, z: -1.45 },
    { x: 2.85, z: -1.45 },
    { x: 3.65, z: -1.45 },
  ];
  return (
    <group>
      {/* foundation */}
      <Bx p={[0, -0.24, 0]} s={[10.8, 0.46, 7.6]} m={m.base} />
      <Bx p={[0, -0.58, 0]} s={[11.8, 0.18, 8.6]} m={m.base} />
      <Bx p={[0, 0.04, 0]} s={[10, 0.1, 7]} m={m.floor} />

      {/* floor zones */}
      <Bx p={[-2.55, 0.1, -1.25]} s={[4.9, 0.035, 4.2]} m={m.wood} />
      <Bx p={[-2.6, 0.1, 2.35]} s={[4.6, 0.035, 2.1]} m={m.wood} />
      <Bx p={[2.45, 0.1, 2.15]} s={[4.8, 0.04, 2.6]} m={m.base} />
      <Bx p={[2.25, 0.1, -1.8]} s={[5.0, 0.035, 3.2]} m={m.floor} />

      {/* exterior shell */}
      <Bx p={[0, 0.86, -3.46]} s={[10, 1.72, 0.2]} m={m.wall} />
      <Bx p={[-4.9, 0.76, 0]} s={[0.2, 1.52, 7]} m={m.wall} />
      <Bx p={[4.9, 0.76, 0]} s={[0.2, 1.52, 7]} m={m.wall} />
      <Bx p={[-3.5, 0.46, 3.46]} s={[2.7, 0.92, 0.2]} m={m.wall} />
      <Bx p={[3.5, 0.46, 3.46]} s={[2.7, 0.92, 0.2]} m={m.wall} />
      {[-4.55, -2.2, 2.2, 4.55].map((x) => (
        <Bx key={x} p={[x, 0.57, 3.46]} s={[0.26, 1.14, 0.26]} m={m.wall} />
      ))}
      <Bx p={[-4.55, 1.14, 3.46]} s={[2.7, 0.14, 0.24]} m={m.wall} />
      <Bx p={[4.55, 1.14, 3.46]} s={[2.7, 0.14, 0.24]} m={m.wall} />

      {/* arcade between living pavilion and courtyard wing */}
      {[-3.88, -2.43, -0.98].map((x) => (
        <Arch key={x} p={[x, 0.08, 0.82]} r={0.62} tube={0.075} height={0.92} depth={0.24} m={m.wall} />
      ))}

      {/* interior spine + kitchen wall */}
      <Bx p={[-0.16, 0.68, -2.25]} s={[0.14, 1.36, 2.1]} m={m.wall} />
      <Bx p={[4.88, 0.66, -2.35]} s={[0.14, 1.32, 1.8]} m={m.wood} />
      <Bx p={[3.65, 0.56, -1.08]} s={[2.3, 0.95, 0.5]} m={m.wood} />
      <Bx p={[3.65, 1.05, -1.08]} s={[2.36, 0.07, 0.56]} m={m.base} />
      <Bx p={[2.55, 0.42, -2.05]} s={[1.1, 0.78, 0.72]} m={m.wall} />
      <Bx p={[2.55, 0.83, -2.05]} s={[1.16, 0.06, 0.78]} m={m.dark} />
      <Cy p={[2.35, 0.9, -2.05]} r={0.12} h={0.07} m={m.brass} />
      <Sp p={[2.83, 0.9, -2.08]} r={0.075} m={m.glow} />

      {/* louvered pergola over living pavilion */}
      <Bx p={[-4.88, 2.22, -1.25]} s={[0.14, 0.16, 4.3]} m={m.wood} />
      <Bx p={[-0.22, 2.22, -1.25]} s={[0.14, 0.16, 4.3]} m={m.wood} />
      <Bx p={[-4.88, 1.13, 0.78]} s={[0.14, 2.2, 0.14]} m={m.wood} />
      <Bx p={[-0.22, 1.13, 0.78]} s={[0.14, 2.2, 0.14]} m={m.wood} />
      {Array.from({ length: 13 }, (_, i) => (
        <Bx key={i} p={[-2.55, 2.3, -3.28 + i * 0.335]} s={[4.6, 0.09, 0.075]} m={m.wood} r={[0, 0, 0.16]} />
      ))}

      {/* living furniture */}
      <Bx p={[-2.55, 0.125, -1.25]} s={[3.4, 0.025, 2.2]} m={m.linen} />
      <Rb p={[-2.55, 0.36, -2.46]} s={[2.36, 0.4, 0.86]} m={m.fabric} r={0.1} />
      <Rb p={[-2.55, 0.68, -2.8]} s={[2.3, 0.46, 0.2]} m={m.fabric} r={0.09} />
      <Rb p={[-3.68, 0.62, -2.42]} s={[0.18, 0.46, 0.84]} m={m.fabric} r={0.08} />
      <Rb p={[-1.42, 0.62, -2.42]} s={[0.18, 0.46, 0.84]} m={m.fabric} r={0.08} />
      <Rb p={[-3.05, 0.62, -2.38]} s={[0.86, 0.13, 0.64]} m={m.fabric} r={0.06} />
      <Rb p={[-2.06, 0.62, -2.38]} s={[0.86, 0.13, 0.64]} m={m.fabric} r={0.06} />
      <Rb p={[-3.32, 0.79, -2.62]} s={[0.5, 0.44, 0.15]} m={m.linen} r={0.06} rot={[-0.2, 0.18, 0]} />
      <Rb p={[-1.86, 0.79, -2.62]} s={[0.5, 0.44, 0.15]} m={m.wood} r={0.06} rot={[-0.2, -0.2, 0]} />
      <Bx p={[-2.55, 0.29, -1.28]} s={[1.24, 0.34, 0.68]} m={m.base} />
      <Cy p={[-2.82, 0.52, -1.28]} r={0.14} h={0.11} m={m.brass} />
      <Sp p={[-2.25, 0.52, -1.2]} r={0.12} m={m.dark} />
      <Rb p={[-1.0, 0.42, -0.95]} s={[0.8, 0.34, 0.8]} m={m.fabric} r={0.1} rot={[0, -0.5, 0]} />
      <Rb p={[-0.76, 0.72, -1.16]} s={[0.78, 0.44, 0.17]} m={m.fabric} r={0.08} rot={[0, -0.5, 0]} />
      <Cy p={[-0.8, 0.06, -2.5]} r={0.2} h={0.06} m={m.brass} />
      <Cy p={[-0.8, 0.95, -2.5]} r={0.022} h={1.8} m={m.brass} />
      <Cy p={[-1.0, 1.84, -2.2]} r={0.022} h={0.8} m={m.brass} rot={[0, 0, 1.2]} />
      <Sp p={[-1.32, 1.72, -1.98]} r={0.17} m={m.glow} />

      {/* dining pavilion */}
      <Bx p={[2.45, 0.54, -2.42]} s={[2.5, 0.08, 0.98]} m={m.wood} />
      {[
        [1.4, -2.08],
        [3.5, -2.08],
        [1.4, -2.76],
        [3.5, -2.76],
      ].map(([x, z], i) => (
        <Cy key={i} p={[x, 0.27, z]} r={0.055} h={0.5} m={m.wood} />
      ))}
      {chairs.map((c, i) => (
        <group key={i}>
          <Rb p={[c.x, 0.3, c.z]} s={[0.42, 0.08, 0.42]} m={m.linen} r={0.05} />
          <Bx p={[c.x, 0.56, c.z + (c.z < -2.4 ? -0.2 : 0.2)]} s={[0.42, 0.46, 0.07]} m={m.wood} />
          <Cy p={[c.x - 0.16, 0.15, c.z]} r={0.025} h={0.28} m={m.dark} />
          <Cy p={[c.x + 0.16, 0.15, c.z]} r={0.025} h={0.28} m={m.dark} />
        </group>
      ))}
      {[1.95, 2.95].map((x) => (
        <group key={x}>
          <Cy p={[x, 2.1, -2.42]} r={0.012} h={1.05} m={m.brass} />
          <Cy p={[x, 1.55, -2.42]} rt={0.08} r={0.27} h={0.24} m={m.brass} />
          <Sp p={[x, 1.4, -2.42]} r={0.075} m={m.glow} />
        </group>
      ))}

      {/* courtyard pool + deck */}
      <Bx p={[2.55, 0.145, 2.08]} s={[3.36, 0.05, 1.96]} m={m.water} />
      <Bx p={[2.55, 0.13, 3.14]} s={[3.72, 0.1, 0.16]} m={m.dark} />
      <Bx p={[2.55, 0.13, 1.02]} s={[3.72, 0.1, 0.16]} m={m.dark} />
      <Bx p={[0.79, 0.13, 2.08]} s={[0.16, 0.1, 2.28]} m={m.dark} />
      <Bx p={[4.31, 0.13, 2.08]} s={[0.16, 0.1, 2.28]} m={m.dark} />
      <Rb p={[1.25, 0.24, 2.55]} s={[0.56, 0.1, 1.2]} m={m.wood} r={0.05} />
      <Rb p={[1.25, 0.33, 2.2]} s={[0.56, 0.1, 0.44]} m={m.linen} r={0.05} rot={[-0.3, 0, 0]} />
      <Rb p={[1.92, 0.24, 2.55]} s={[0.56, 0.1, 1.2]} m={m.wood} r={0.05} />
      <Rb p={[1.92, 0.33, 2.2]} s={[0.56, 0.1, 0.44]} m={m.linen} r={0.05} rot={[-0.3, 0, 0]} />
      <Cy p={[4.0, 0.34, 1.02]} r={0.26} h={0.46} m={m.base} />
      <Sp p={[4.0, 0.82, 1.02]} r={0.34} m={m.foliage} />

      {/* primary suite */}
      <Rb p={[-2.7, 0.3, 2.42]} s={[2.0, 0.34, 1.94]} m={m.wood} r={0.06} />
      <Rb p={[-2.7, 0.54, 2.38]} s={[1.86, 0.2, 1.76]} m={m.fabric} r={0.09} />
      <Rb p={[-2.7, 0.74, 3.29]} s={[2.2, 0.9, 0.16]} m={m.linen} r={0.07} />
      <Rb p={[-3.16, 0.7, 3.08]} s={[0.76, 0.16, 0.5]} m={m.linen} r={0.07} />
      <Rb p={[-2.24, 0.7, 3.08]} s={[0.76, 0.16, 0.5]} m={m.linen} r={0.07} />
      <Rb p={[-2.72, 0.68, 1.98]} s={[1.9, 0.07, 0.72]} m={m.wood} r={0.03} />
      <Bx p={[-4.05, 0.32, 3.05]} s={[0.5, 0.5, 0.5]} m={m.wood} />
      <Bx p={[-1.35, 0.32, 3.05]} s={[0.5, 0.5, 0.5]} m={m.wood} />
      <Sp p={[-4.05, 0.72, 3.05]} r={0.14} m={m.glow} />
      <Cy p={[-1.35, 0.67, 3.05]} r={0.11} h={0.28} m={m.brass} />
      <Cy p={[-1.25, 0.3, 2.05]} r={0.33} h={0.44} m={m.fabric} />
      <Bx p={[-2.7, 1.55, 3.38]} s={[1.4, 0.6, 0.05]} m={m.brass} />

      {/* planting */}
      <Palm p={[-5.75, -0.62, 1.55]} s={1.05} mWood={m.wood} mLeaf={m.foliage} />
      <Palm p={[5.6, -0.62, 0.25]} s={0.9} mWood={m.wood} mLeaf={m.foliage} />
      <Cy p={[-1.25, 0.28, 3.8]} r={0.25} h={0.46} m={m.base} />
      <Sp p={[-1.25, 0.78, 3.8]} r={0.38} m={m.foliage} />
      <Cy p={[1.25, 0.28, 3.8]} r={0.25} h={0.46} m={m.base} />
      <Sp p={[1.25, 0.78, 3.8]} r={0.38} m={m.foliage} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Variant — Cliffside Pool Villa (linear pavilion + infinity pool)    */
/* ------------------------------------------------------------------ */

function PoolVillaModel({ m }: { m: AxoMats }) {
  return (
    <group>
      {/* terraced plinth */}
      <Bx p={[0, -0.22, 0.2]} s={[11.2, 0.44, 8.2]} m={m.base} />
      <Bx p={[0, -0.56, 0.2]} s={[12.2, 0.18, 9.2]} m={m.base} />
      <Bx p={[0, 0.03, -0.7]} s={[10.6, 0.1, 6.4]} m={m.floor} />
      <Bx p={[0, 0.1, 2.2]} s={[10.6, 0.08, 3.0]} m={m.base} />

      {/* pool */}
      <Bx p={[0.1, 0.1, 2.45]} s={[8.9, 0.065, 1.56]} m={m.dark} />
      <Bx p={[0.1, 0.135, 2.45]} s={[8.66, 0.05, 1.32]} m={m.water} />
      <Bx p={[0.1, 0.09, 3.62]} s={[10.4, 0.12, 0.52]} m={m.base} />
      <Bx p={[0.1, 0.09, 1.56]} s={[10.4, 0.12, 0.42]} m={m.base} />
      {/* sun deck steps */}
      <Bx p={[-2.6, 0.13, 1.2]} s={[2.4, 0.08, 0.42]} m={m.base} />
      <Bx p={[2.8, 0.13, 1.2]} s={[2.4, 0.08, 0.42]} m={m.base} />

      {/* living pavilion shell */}
      <Bx p={[0, 0.82, -3.56]} s={[10.6, 1.62, 0.2]} m={m.wall} />
      <Bx p={[-5.2, 0.76, -1.45]} s={[0.2, 1.5, 4.2]} m={m.wall} />
      <Bx p={[5.2, 0.76, -1.45]} s={[0.2, 1.5, 4.2]} m={m.wall} />
      {/* deep brise-soleil / overhang */}
      <Bx p={[0, 1.84, 1.0]} s={[10.6, 0.16, 0.22]} m={m.wood} />
      <Bx p={[-5.16, 1.84, -1.3]} s={[0.22, 0.16, 4.6]} m={m.wood} />
      <Bx p={[5.16, 1.84, -1.3]} s={[0.22, 0.16, 4.6]} m={m.wood} />
      {[-5.02, -2.1, 2.1, 5.02].map((x) => (
        <Cy key={x} p={[x, 0.92, 1.0]} r={0.085} h={1.78} m={m.wood} />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <Bx key={i} p={[0.45, 1.94, -3.2 + i * 0.44]} s={[8.9, 0.075, 0.09]} m={m.wood} r={[0, 0, 0.12]} />
      ))}
      <Bx p={[0.45, 1.94, 0.94]} s={[0.12, 0.12, 0.12]} m={m.dark} />

      {/* floor zoning */}
      <Bx p={[-2.95, 0.1, -1.25]} s={[3.9, 0.03, 4.0]} m={m.wood} />
      {/* feature stone wall */}
      <Bx p={[0.55, 0.8, -3.2]} s={[0.28, 1.3, 0.5]} m={m.base} />
      <Bx p={[0.55, 0.82, -3.16]} s={[0.9, 0.74, 0.055]} m={m.dark} />
      <Bx p={[0.55, 0.6, -3.12]} s={[0.56, 0.06, 0.06]} m={m.glow} />

      {/* living: sofa facing the sea + armchairs */}
      <Bx p={[-3.15, 0.12, -1.15]} s={[3.2, 0.025, 2.2]} m={m.linen} />
      <Rb p={[-3.15, 0.36, -1.95]} s={[2.4, 0.4, 0.86]} m={m.fabric} r={0.1} />
      <Rb p={[-3.15, 0.68, -2.32]} s={[2.34, 0.46, 0.2]} m={m.fabric} r={0.09} />
      <Rb p={[-4.3, 0.62, -1.92]} s={[0.18, 0.46, 0.84]} m={m.fabric} r={0.08} />
      <Rb p={[-2.0, 0.62, -1.92]} s={[0.18, 0.46, 0.84]} m={m.fabric} r={0.08} />
      <Rb p={[-3.66, 0.62, -1.86]} s={[0.86, 0.13, 0.64]} m={m.fabric} r={0.06} />
      <Rb p={[-2.66, 0.62, -1.86]} s={[0.86, 0.13, 0.64]} m={m.fabric} r={0.06} />
      <Rb p={[-3.42, 0.8, -2.14]} s={[0.5, 0.44, 0.15]} m={m.linen} r={0.06} rot={[-0.2, 0.16, 0]} />
      <Rb p={[-2.4, 0.8, -2.14]} s={[0.5, 0.44, 0.15]} m={m.wood} r={0.06} rot={[-0.2, -0.18, 0]} />
      <Cy p={[-3.1, 0.3, -0.9]} r={0.55} h={0.36} m={m.base} />
      <Cy p={[-3.1, 0.5, -0.9]} r={0.38} h={0.05} m={m.dark} />
      <Sp p={[-1.9, 0.5, -0.45]} r={0.38} m={m.fabric} />
      <Cy p={[-1.9, 0.12, -0.45]} r={0.3} h={0.2} m={m.wood} />

      {/* dining */}
      <Bx p={[2.45, 0.55, -2.32]} s={[2.4, 0.08, 1.0]} m={m.wood} />
      {[
        [1.4, -1.98],
        [3.5, -1.98],
        [1.4, -2.66],
        [3.5, -2.66],
      ].map(([x, z], i) => (
        <Cy key={i} p={[x, 0.27, z]} r={0.06} h={0.52} m={m.wood} />
      ))}
      {[1.6, 2.45, 3.3].flatMap((x) => [
        <Rb key={`${x}a`} p={[x, 0.3, -1.66]} s={[0.42, 0.08, 0.42]} m={m.linen} r={0.05} />,
        <Bx key={`${x}b`} p={[x, 0.56, -1.45]} s={[0.42, 0.46, 0.07]} m={m.wood} />,
        <Rb key={`${x}c`} p={[x, 0.3, -2.98]} s={[0.42, 0.08, 0.42]} m={m.linen} r={0.05} />,
        <Bx key={`${x}d`} p={[x, 0.56, -3.19]} s={[0.42, 0.46, 0.07]} m={m.wood} />,
      ])}
      {[1.95, 2.95].map((x) => (
        <group key={x}>
          <Cy p={[x, 2.04, -2.32]} r={0.012} h={0.98} m={m.brass} />
          <Cy p={[x, 1.5, -2.32]} rt={0.08} r={0.28} h={0.24} m={m.brass} />
          <Sp p={[x, 1.35, -2.32]} r={0.075} m={m.glow} />
        </group>
      ))}
      {/* credenza + art */}
      <Bx p={[2.8, 0.42, -3.26]} s={[3.0, 0.72, 0.36]} m={m.wood} />
      <Bx p={[2.8, 1.28, -3.42]} s={[2.4, 0.66, 0.05]} m={m.brass} />
      <Bx p={[2.8, 1.88, -3.42]} s={[3.8, 0.05, 0.16]} m={m.cove} />

      {/* loungers on deck */}
      <Rb p={[3.3, 0.24, 3.6]} s={[0.66, 0.1, 1.05]} m={m.wood} r={0.05} />
      <Rb p={[3.3, 0.35, 3.95]} s={[0.66, 0.1, 0.38]} m={m.linen} r={0.05} rot={[0.32, 0, 0]} />
      <Rb p={[4.1, 0.24, 3.6]} s={[0.66, 0.1, 1.05]} m={m.wood} r={0.05} />
      <Rb p={[4.1, 0.35, 3.95]} s={[0.66, 0.1, 0.38]} m={m.linen} r={0.05} rot={[0.32, 0, 0]} />
      {/* floating planter */}
      <Cy p={[-4.6, 0.3, 3.55]} r={0.38} h={0.4} m={m.base} />
      <Sp p={[-4.6, 0.85, 3.55]} r={0.52} m={m.foliage} />

      {/* palms */}
      <Palm p={[-5.85, -0.66, -2.8]} s={1.1} mWood={m.wood} mLeaf={m.foliage} />
      <Palm p={[5.75, -0.66, 2.6]} s={1.0} mWood={m.wood} mLeaf={m.foliage} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Variant — Sky Penthouse (glass gallery + bronze columns)           */
/* ------------------------------------------------------------------ */

function PenthouseModel({ m }: { m: AxoMats }) {
  const columns = [-4.4, -1.5, 1.5, 4.4];
  return (
    <group>
      {/* structural slab with terrace edge */}
      <Bx p={[0, -0.2, 0]} s={[10.8, 0.42, 7.4]} m={m.base} />
      <Bx p={[0, -0.56, 0]} s={[11.8, 0.2, 8.4]} m={m.base} />
      <Bx p={[0, 0.03, 0]} s={[10.2, 0.08, 6.8]} m={m.floor} />
      {/* timber gallery floor */}
      <Bx p={[-2.2, 0.08, -0.5]} s={[5.6, 0.03, 5.0]} m={m.wood} />
      {/* inlay border */}
      <Bx p={[-2.2, 0.085, 2.02]} s={[5.64, 0.035, 0.08]} m={m.brass} />
      <Bx p={[-4.98, 0.085, -0.5]} s={[0.08, 0.035, 5.04]} m={m.brass} />

      {/* terrace strip (front) */}
      <Bx p={[0.3, 0.13, 2.9]} s={[8.6, 0.1, 1.3]} m={m.base} />
      <Bx p={[0.3, 0.16, 3.3]} s={[8.8, 0.14, 0.34]} m={m.glass} />
      {/* terrace sofa + planters */}
      <Rb p={[-1.8, 0.36, 2.78]} s={[2.6, 0.36, 0.8]} m={m.fabric} r={0.1} />
      <Rb p={[-1.8, 0.66, 2.5]} s={[2.6, 0.42, 0.18]} m={m.fabric} r={0.08} />
      <Rb p={[-3.06, 0.6, 2.76]} s={[0.18, 0.4, 0.76]} m={m.fabric} r={0.07} />
      <Rb p={[-0.54, 0.6, 2.76]} s={[0.18, 0.4, 0.76]} m={m.fabric} r={0.07} />
      <Cy p={[3.9, 0.36, 2.86]} r={0.34} h={0.46} m={m.base} />
      <Sp p={[3.9, 0.86, 2.86]} r={0.46} m={m.foliage} />
      <Cy p={[4.9, 0.36, 2.86]} r={0.26} h={0.46} m={m.base} />
      <Sp p={[4.9, 0.78, 2.86]} r={0.34} m={m.foliage} />

      {/* floor-to-ceiling glazing along front & right */}
      <Bx p={[1.4, 0.9, 2.3]} s={[7.2, 1.56, 0.045]} m={m.glass} />
      <Bx p={[5.08, 0.9, -0.9]} s={[0.045, 1.56, 5.6]} m={m.glass} />
      {/* bronze mullions */}
      {[-2.2, -0.9, 0.4, 1.7, 3.0, 4.3, 4.98].map((x) => (
        <Bx key={x} p={[x, 0.9, 2.3]} s={[0.06, 1.62, 0.075]} m={m.dark} />
      ))}
      {[-2.9, -1.2, 0.5, 2.2].map((z) => (
        <Bx key={z} p={[5.08, 0.9, z]} s={[0.075, 1.62, 0.06]} m={m.dark} />
      ))}
      {/* glass corner slim frames */}
      <Bx p={[5.08, 1.72, 2.3]} s={[0.09, 0.09, 0.09]} m={m.dark} />

      {/* bronze colonnade */}
      {columns.map((x) => (
        <group key={x}>
          <Cy p={[x, 0.98, 1.45]} r={0.075} h={1.72} m={m.brass} />
          <Bx p={[x, 0.12, 1.45]} s={[0.24, 0.06, 0.24]} m={m.brass} />
          <Bx p={[x, 1.86, 1.45]} s={[0.26, 0.06, 0.26]} m={m.brass} />
        </group>
      ))}
      {/* ceiling beams */}
      {columns.map((x) => (
        <Bx key={`b-${x}`} p={[x, 1.9, -0.4]} s={[0.14, 0.12, 5.2]} m={m.dark} />
      ))}
      <Bx p={[0, 1.92, -0.4]} s={[10.2, 0.08, 0.14]} m={m.dark} />

      {/* structural core with flamed-granite hearth */}
      <Bx p={[-0.4, 0.86, -3.2]} s={[1.05, 1.6, 0.44]} m={m.dark} />
      <Bx p={[-4.95, 0.86, -3.28]} s={[0.24, 1.62, 0.34]} m={m.wall} />
      <Bx p={[4.98, 0.86, -3.28]} s={[0.24, 1.62, 0.34]} m={m.wall} />
      {/* fireplace insert */}
      <Bx p={[-0.4, 0.45, -2.97]} s={[0.62, 0.34, 0.06]} m={m.glow} />
      <Bx p={[-0.4, 0.45, -2.93]} s={[0.7, 0.05, 0.12]} m={m.dark} />

      {/* living gallery: long low sofa facing the terrace */}
      <Bx p={[-2.4, 0.12, -1.15]} s={[3.5, 0.025, 2.4]} m={m.linen} />
      <Rb p={[-2.4, 0.36, -1.95]} s={[2.7, 0.4, 0.88]} m={m.fabric} r={0.1} />
      <Rb p={[-2.4, 0.68, -2.32]} s={[2.62, 0.46, 0.2]} m={m.fabric} r={0.09} />
      <Rb p={[-3.68, 0.62, -1.92]} s={[0.18, 0.46, 0.86]} m={m.fabric} r={0.08} />
      <Rb p={[-1.12, 0.62, -1.92]} s={[0.18, 0.46, 0.86]} m={m.fabric} r={0.08} />
      <Rb p={[-2.96, 0.62, -1.86]} s={[0.92, 0.13, 0.64]} m={m.leather} r={0.06} />
      <Rb p={[-1.86, 0.62, -1.86]} s={[0.92, 0.13, 0.64]} m={m.leather} r={0.06} />
      <Rb p={[-3.28, 0.82, -2.16]} s={[0.5, 0.44, 0.15]} m={m.linen} r={0.06} rot={[-0.2, 0.17, 0]} />
      <Rb p={[-1.56, 0.82, -2.16]} s={[0.5, 0.44, 0.15]} m={m.linen} r={0.06} rot={[-0.2, -0.19, 0]} />
      {/* coffee table & sculptural object */}
      <Bx p={[-2.4, 0.29, -0.85]} s={[1.7, 0.06, 0.8]} m={m.base} />
      <Bx p={[-2.4, 0.17, -0.85]} s={[1.3, 0.2, 0.5]} m={m.dark} />
      <Sp p={[-2.85, 0.42, -0.85]} r={0.13} m={m.brass} />
      <Cy p={[-2.05, 0.4, -0.86]} r={0.1} h={0.2} m={m.dark} />
      {/* art wall panel behind sofa */}
      <Bx p={[-2.4, 1.05, -3.44]} s={[3.0, 1.15, 0.06]} m={m.wood} />
      <Bx p={[-2.4, 1.05, -3.4]} s={[2.2, 0.76, 0.03]} m={m.brass} />
      {/* armchair & floor lamp */}
      <Rb p={[-0.5, 0.44, -0.6]} s={[0.84, 0.36, 0.84]} m={m.leather} r={0.1} rot={[0, -0.55, 0]} />
      <Rb p={[-0.3, 0.74, -0.84]} s={[0.8, 0.46, 0.17]} m={m.leather} r={0.08} rot={[0, -0.55, 0]} />
      <Cy p={[0.35, 0.06, -1.9]} r={0.19} h={0.06} m={m.brass} />
      <Cy p={[0.35, 0.95, -1.9]} r={0.02} h={1.78} m={m.brass} />
      <Cy p={[0.55, 1.84, -1.9]} r={0.03} h={0.5} m={m.brass} rot={[0, 0, 1.15]} />
      <Sp p={[0.78, 1.72, -1.9]} r={0.15} m={m.glow} />

      {/* dining wing */}
      <Bx p={[3.1, 0.56, -1.6]} s={[2.3, 0.085, 1.05]} m={m.wood} />
      <Bx p={[3.1, 0.44, -1.6]} s={[1.2, 0.18, 0.5]} m={m.dark} />
      {[
        [2.1, -1.24],
        [3.1, -1.24],
        [4.1, -1.24],
        [2.1, -1.96],
        [3.1, -1.96],
        [4.1, -1.96],
      ].map(([x, z], i) => (
        <group key={i}>
          <Rb p={[x, 0.32, z]} s={[0.46, 0.09, 0.46]} m={m.leather} r={0.06} />
          <Bx p={[x, 0.6, z + (z < -1.6 ? -0.21 : 0.21)]} s={[0.46, 0.48, 0.075]} m={m.leather} />
          <Cy p={[x - 0.17, 0.16, z]} r={0.025} h={0.3} m={m.dark} />
          <Cy p={[x + 0.17, 0.16, z]} r={0.025} h={0.3} m={m.dark} />
        </group>
      ))}
      {/* pendant trio over dining */}
      {[2.5, 3.1, 3.7].map((x, i) => (
        <group key={x}>
          <Cy p={[x, 2.02, -1.6]} r={0.011} h={0.8 - i * 0.14} m={m.brass} />
          <Cy p={[x, 1.58 - i * 0.14, -1.6]} rt={0.06} r={0.22} h={0.2} m={m.brass} />
          <Sp p={[x, 1.45 - i * 0.14, -1.6]} r={0.07} m={m.glow} />
        </group>
      ))}

      {/* study / bar wall with walnut shelving */}
      <Bx p={[3.5, 0.92, -3.3]} s={[2.7, 1.2, 0.24]} m={m.wood} />
      {[0.5, 0.84, 1.18].map((y) => (
        <Bx key={y} p={[3.5, y, -3.16]} s={[2.3, 0.035, 0.14]} m={m.dark} />
      ))}
      {[2.5, 3.05, 3.7, 4.3].map((x, i) => (
        <Cy key={x} p={[x, 0.68 + (i % 2) * 0.17, -3.13]} r={0.05} h={0.26} m={i % 2 ? m.brass : m.dark} />
      ))}
      <Bx p={[2.85, 1.18, -3.15]} s={[0.34, 0.44, 0.04]} m={m.brass} />

      {/* palm at glazing */}
      <Palm p={[-4.65, 0.06, 1.0]} s={0.62} mWood={m.wood} mLeaf={m.foliage} />
      {/* spill of interior light onto terrace */}
      <Bx p={[1.4, 0.185, 2.55]} s={[5.8, 0.012, 0.34]} m={m.cove} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Variant — Desert Pavilion (rammed earth + glass vitrine)           */
/* ------------------------------------------------------------------ */

function PavilionModel({ m }: { m: AxoMats }) {
  return (
    <group>
      {/* sandstone plinth & courtyard terrace */}
      <Bx p={[0, -0.22, 0]} s={[11.0, 0.44, 7.8]} m={m.base} />
      <Bx p={[0, -0.58, 0]} s={[12.0, 0.2, 8.8]} m={m.base} />
      <Bx p={[0, 0.04, 0]} s={[10.4, 0.09, 7.2]} m={m.floor} />

      {/* rammed-earth spine wall with stepped top */}
      <Bx p={[0, 0.9, -2.85]} s={[8.8, 1.66, 0.34]} m={m.base} />
      <Bx p={[-1.4, 1.86, -2.85]} s={[5.6, 0.26, 0.4]} m={m.base} />
      <Bx p={[2.8, 1.78, -2.85]} s={[2.6, 0.18, 0.4]} m={m.base} />
      {/* shadow reveal lines on earth wall */}
      {[-2.2, -0.8, 0.6, 2.0].map((x) => (
        <Bx key={x} p={[x, 0.9, -2.66]} s={[0.04, 1.6, 0.03]} m={m.cove} />
      ))}

      {/* glass sleeping pavilion (lantern) */}
      <group position={[-2.55, 0, -1.2]}>
        <Bx p={[0, 0.16, 0]} s={[4.3, 0.16, 3.0]} m={m.wood} />
        {/* low platform bed */}
        <Rb p={[0, 0.36, 0.1]} s={[2.1, 0.26, 1.86]} m={m.wood} r={0.06} />
        <Rb p={[0, 0.54, 0.1]} s={[1.98, 0.18, 1.74]} m={m.linen} r={0.08} />
        <Rb p={[0, 0.86, -0.88]} s={[2.1, 0.72, 0.16]} m={m.wood} r={0.07} />
        <Rb p={[-0.48, 0.68, -0.64]} s={[0.8, 0.15, 0.42]} m={m.linen} r={0.06} />
        <Rb p={[0.48, 0.68, -0.64]} s={[0.8, 0.15, 0.42]} m={m.linen} r={0.06} />
        <Rb p={[0.05, 0.635, 0.5]} s={[2.0, 0.03, 0.62]} m={m.fabric} r={0.02} />
        {/* benches + side table */}
        <Bx p={[-1.75, 0.34, 0.9]} s={[0.5, 0.36, 0.8]} m={m.base} />
        <Cy p={[1.5, 0.42, -0.8]} r={0.22} h={0.44} m={m.base} />
        <Sp p={[1.5, 0.76, -0.8]} r={0.11} m={m.brass} />
        {/* glass walls */}
        <Bx p={[0, 1.06, 1.42]} s={[4.3, 1.68, 0.04]} m={m.glass} />
        <Bx p={[2.14, 1.06, 0]} s={[0.04, 1.68, 2.84]} m={m.glass} />
        <Bx p={[-2.14, 1.06, 0.45]} s={[0.04, 1.68, 1.94]} m={m.glass} />
        {/* slim bronze frame */}
        {[-2.14, -0.7, 0.7, 2.14].map((x) => (
          <Bx key={x} p={[x, 1.06, 1.42]} s={[0.055, 1.72, 0.065]} m={m.brass} />
        ))}
        <Bx p={[0, 1.92, 1.42]} s={[4.34, 0.055, 0.075]} m={m.brass} />
        <Bx p={[2.14, 1.92, 0]} s={[0.075, 0.055, 2.88]} m={m.brass} />
        <Bx p={[-2.14, 1.92, 0.45]} s={[0.075, 0.055, 1.98]} m={m.brass} />
        <Bx p={[2.14, 1.06, 0.6]} s={[0.065, 1.72, 0.055]} m={m.brass} />
        <Bx p={[0, 1.06, 1.42]} s={[0.045, 1.68, 0.05]} m={m.brass} />
        {/* floating canopy roof */}
        <Bx p={[0, 2.02, 0.1]} s={[4.9, 0.12, 3.4]} m={m.base} />
        <Bx p={[0, 1.95, 0.1]} s={[4.5, 0.035, 3.0]} m={m.cove} />
        {/* interior cove glow */}
        <Bx p={[0, 1.93, 1.36]} s={[4.0, 0.025, 0.05]} m={m.glow} />
      </group>

      {/* stepwell court (baori) at right-front */}
      <group position={[2.45, 0, 0.95]}>
        <Bx p={[0, 0.12, 0]} s={[4.3, 0.16, 3.3]} m={m.base} />
        {/* descending steps — west side */}
        {Array.from({ length: 6 }, (_, i) => (
          <Bx key={i} p={[-1.78 + i * 0.24, 0.16 - i * 0.02, -0.2]} s={[0.26, 0.12 + (5 - i) * 0.0, 2.9]} m={m.base} />
        ))}
        {/* water tank */}
        <Bx p={[0.65, 0.05, -0.25]} s={[2.1, 0.06, 2.34]} m={m.water} />
        {/* carved jali screen wall on far side */}
        <Bx p={[0, 0.7, -1.5]} s={[4.2, 1.16, 0.16]} m={m.wall} />
        {[-1.6, -0.8, 0, 0.8, 1.6].map((x) => (
          <Bx key={x} p={[x, 0.7, -1.4]} s={[0.06, 0.82, 0.04]} m={m.base} />
        ))}
        <Bx p={[0, 1.02, -1.4]} s={[3.8, 0.055, 0.05]} m={m.base} />
        <Bx p={[0, 0.5, -1.4]} s={[3.8, 0.055, 0.05]} m={m.base} />
        {/* lanterns on court edge */}
        {[-1.6, 1.75].map((x) => (
          <group key={x}>
            <Bx p={[x, 0.44, 1.38]} s={[0.34, 0.5, 0.34]} m={m.base} />
            <Bx p={[x, 0.73, 1.38]} s={[0.26, 0.12, 0.26]} m={m.glow} />
            <Bx p={[x, 0.83, 1.38]} s={[0.4, 0.06, 0.4]} m={m.base} />
          </group>
        ))}
        {/* daybed on deck */}
        <Rb p={[1.4, 0.3, 1.0]} s={[0.82, 0.18, 1.6]} m={m.fabric} r={0.07} />
        <Rb p={[1.4, 0.42, 0.42]} s={[0.82, 0.24, 0.3]} m={m.linen} r={0.06} />
      </group>

      {/* earth garden wall separating court from suite */}
      <Bx p={[-0.25, 0.5, 0.35]} s={[0.22, 0.94, 2.4]} m={m.base} />
      <Bx p={[-0.25, 1.0, 0.35]} s={[0.3, 0.08, 2.5]} m={m.base} />

      {/* foreground sand garden & palms */}
      <Bx p={[0.6, 0.1, 3.42]} s={[4.6, 0.05, 0.62]} m={m.base} />
      <Palm p={[-5.6, -0.64, 2.2]} s={1.05} mWood={m.wood} mLeaf={m.foliage} />
      <Palm p={[5.55, -0.64, -1.7]} s={0.95} mWood={m.wood} mLeaf={m.foliage} />
      {/* low desert shrubs */}
      {[-3.4, 1.2, 4.9].map((x, i) => (
        <Sp key={x} p={[x, 0.16, 3.05 + i * 0.1]} r={0.24} sy={0.55} m={m.foliage} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Variant — Object (atelier plinth, pendant domes, fold chair)       */
/* ------------------------------------------------------------------ */

function ObjectModel({ m }: { m: AxoMats }) {
  return (
    <group>
      {/* gallery floor & inlaid base */}
      <Cy p={[0, -0.22, 0]} r={4.9} h={0.36} m={m.base} seg={64} />
      <Cy p={[0, -0.02, 0]} r={4.3} h={0.06} m={m.floor} seg={64} />
      <Cy p={[0, 0.015, 0]} r={4.3} h={0.02} m={m.base} seg={64} />
      {/* concentric brass inlay rings */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.brass}>
        <ringGeometry args={[3.3, 3.36, 72]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.brass}>
        <ringGeometry args={[4.28, 4.34, 72]} />
      </mesh>

      {/* central travertine totem plinth */}
      <Rb p={[0, 0.32, 0]} s={[2.3, 0.6, 2.3]} m={m.base} r={0.06} />
      <Rb p={[0, 0.78, 0]} s={[1.84, 0.34, 1.84]} m={m.wall} r={0.05} />
      <Rb p={[0, 1.12, 0]} s={[1.94, 0.07, 1.94]} m={m.brass} r={0.02} />

      {/* suspended brass halo frame */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 3.42, 0]} material={m.brass} castShadow>
          <torusGeometry args={[2.25, 0.035, 12, 72]} />
        </mesh>
        <mesh position={[0, 3.42, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.brass}>
          <torusGeometry args={[1.25, 0.022, 10, 60]} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
          return (
            <Cy
              key={i}
              p={[Math.cos(a) * 2.25, 2.5, Math.sin(a) * 2.25]}
              r={0.014}
              h={1.84}
              m={m.brass}
            />
          );
        })}
      </group>

      {/* Solis pendant family — domes hung at three heights */}
      {[
        { x: -0.42, z: 0.1, y: 2.28, r: 0.62, drop: 1.2 },
        { x: 0.52, z: -0.34, y: 2.64, r: 0.46, drop: 0.86 },
        { x: 0.9, z: 0.46, y: 1.96, r: 0.34, drop: 1.5 },
        { x: -0.86, z: -0.5, y: 2.92, r: 0.3, drop: 0.56 },
      ].map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <Cy p={[0, (p.y + p.r + 3.6) / 2, 0]} r={0.011} h={3.6 - p.y - p.r} m={m.brass} />
          {/* dome shade */}
          <mesh position={[0, p.y, 0]} material={m.brass} castShadow>
            <sphereGeometry args={[p.r, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          </mesh>
          {/* inner glow disc */}
          <mesh position={[0, p.y - p.r * 0.24, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.glow}>
            <circleGeometry args={[p.r * 0.72, 28]} />
          </mesh>
          {/* rim */}
          <mesh position={[0, p.y - p.r * 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.brass}>
            <torusGeometry args={[p.r * 0.85, 0.022, 10, 44]} />
          </mesh>
          {/* light pooling on the plinth */}
          <mesh position={[0, 1.168, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[p.r * 0.85, 28]} />
            <meshBasicMaterial color="#ffd9a0" transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* Fold chair inspired sculptural seat on the plinth edge */}
      <group position={[0.3, 1.155, 0.38]} rotation={[0, -0.5, 0]} scale={0.78}>
        {/* frame */}
        <Bx p={[0, 0.52, -0.34]} s={[0.92, 0.08, 0.08]} m={m.wood} r={[0, 0, 0]} />
        <Bx p={[-0.42, 0.26, -0.34]} s={[0.08, 0.56, 0.08]} m={m.wood} r={[0.25, 0, 0]} />
        <Bx p={[0.42, 0.26, -0.34]} s={[0.08, 0.56, 0.08]} m={m.wood} r={[0.25, 0, 0]} />
        <Bx p={[-0.42, 0.74, -0.56]} s={[0.08, 0.86, 0.08]} m={m.wood} r={[0.55, 0, 0]} />
        <Bx p={[0.42, 0.74, -0.56]} s={[0.08, 0.86, 0.08]} m={m.wood} r={[0.55, 0, 0]} />
        <Bx p={[0, 1.06, -0.82]} s={[0.92, 0.08, 0.09]} m={m.wood} />
        <Bx p={[0, 0.06, 0.36]} s={[0.86, 0.08, 0.8]} m={m.wood} />
        <Bx p={[-0.38, 0.32, 0.36]} s={[0.07, 0.56, 0.07]} m={m.wood} r={[-0.2, 0, 0]} />
        <Bx p={[0.38, 0.32, 0.36]} s={[0.07, 0.56, 0.07]} m={m.wood} r={[-0.2, 0, 0]} />
        {/* saddle leather sling */}
        <Rb p={[0, 0.46, 0.04]} s={[0.74, 0.1, 0.84]} m={m.dark} r={0.05} rot={[0.34, 0, 0]} />
        <Rb p={[0, 0.84, -0.72]} s={[0.74, 0.72, 0.1]} m={m.dark} r={0.05} rot={[0.55, 0, 0]} />
        {/* brass pins */}
        {[-0.46, 0.46].map((x) => (
          <group key={x}>
            <Sp p={[x, 0.52, -0.34]} r={0.05} m={m.brass} />
            <Sp p={[x, 1.06, -0.82]} r={0.045} m={m.brass} />
          </group>
        ))}
      </group>

      {/* flanking plinths with object studies */}
      <group position={[-1.85, 0, 0.95]}>
        <Rb p={[0, 0.44, 0]} s={[0.78, 0.84, 0.78]} m={m.base} r={0.04} />
        <Cy p={[0, 0.96, 0]} rt={0.2} r={0.11} h={0.24} m={m.brass} />
        <Cy p={[0, 1.16, 0]} r={0.05} h={0.18} m={m.dark} />
      </group>
      <group position={[1.9, 0, -0.85]}>
        <Rb p={[0, 0.58, 0]} s={[0.72, 1.12, 0.72]} m={m.base} r={0.04} />
        <mesh position={[0, 1.36, 0]} material={m.brass} castShadow>
          <torusKnotGeometry args={[0.17, 0.045, 96, 12]} />
        </mesh>
      </group>

      {/* small potted olive */}
      <group position={[2.85, 0, 1.55]}>
        <Cy p={[0, 0.3, 0]} rt={0.34} r={0.24} h={0.56} m={m.base} />
        <Cy p={[0, 0.95, 0]} r={0.045} h={0.86} m={m.wood} />
        <Sp p={[-0.14, 1.46, 0.06]} r={0.36} m={m.foliage} sy={0.86} />
        <Sp p={[0.26, 1.58, -0.1]} r={0.3} m={m.foliage} sy={0.84} />
        <Sp p={[0.02, 1.76, 0.14]} r={0.26} m={m.foliage} sy={0.86} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Variant dispatcher                                                  */
/* ------------------------------------------------------------------ */

export function AxoModel({ mats, variant }: { mats: AxoMats; variant: AxonometricVariant }) {
  if (variant === 'poolvilla') return <PoolVillaModel m={mats} />;
  if (variant === 'penthouse') return <PenthouseModel m={mats} />;
  if (variant === 'pavilion') return <PavilionModel m={mats} />;
  if (variant === 'object') return <ObjectModel m={mats} />;
  return <VillaModel m={mats} />;
}
