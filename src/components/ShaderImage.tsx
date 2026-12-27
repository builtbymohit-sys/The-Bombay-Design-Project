import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { inertEvents } from '../lib/r3f';

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uHover;
  uniform float uPlaneAspect;
  uniform float uImageAspect;
  uniform vec2 uMouse;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv) {
    float ratio = uPlaneAspect / max(uImageAspect, 0.001);
    vec2 s = ratio > 1.0 ? vec2(1.0, 1.0 / ratio) : vec2(ratio, 1.0);
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 uv = vUv;
    float h = clamp(uHover, 0.0, 1.0);
    vec2 mouse = uMouse;

    vec2 aspectDelta = (uv - mouse) * vec2(uPlaneAspect, 1.0);
    float dist = length(aspectDelta);
    vec2 dir = aspectDelta / max(dist, 0.0001);

    float ripple = sin(dist * 22.0 - uTime * 3.1) * exp(-dist * 3.8) * 0.016;
    float swell = sin(uv.y * 8.0 + uTime * 0.85) * 0.0035 + sin(uv.x * 10.0 - uTime * 0.65) * 0.003;

    uv += dir * vec2(0.55, 1.0) * ripple * h * 2.4;
    uv += vec2(0.0, swell) * (0.2 + h * 0.8);

    // gentle push-in & parallax towards the pointer
    uv = (uv - 0.5) * (1.0 - 0.06 * h) + 0.5;
    uv += (mouse - 0.5) * 0.022 * h;

    // Chromatic lensing stays whisper-thin at rest and blooms only under the pointer.
    float ca = 0.0008 + 0.0042 * h + abs(ripple) * 0.05;
    vec3 col;
    col.r = texture2D(uTexture, clamp(coverUv(uv + vec2(ca, 0.0)), 0.0, 1.0)).r;
    col.g = texture2D(uTexture, clamp(coverUv(uv), 0.0, 1.0)).g;
    col.b = texture2D(uTexture, clamp(coverUv(uv - vec2(ca, 0.0)), 0.0, 1.0)).b;

    // editorial warm grade (texture is sampled in display space, so output directly)
    col = mix(col, col * vec3(1.025, 1.0, 0.965), 0.5);

    // a passing band of light that crosses on hover
    float sweep = smoothstep(0.28, 0.0, abs((uv.x + uv.y * 0.45) - (0.35 + 0.3 * uTime * 0.15)));
    col += vec3(1.0, 0.87, 0.68) * sweep * 0.03 * h;

    // soft pointer light
    float glow = smoothstep(0.55, 0.0, dist) * h;
    col += vec3(1.0, 0.88, 0.7) * glow * 0.04;

    // film grain
    float grain = fract(sin(dot(gl_FragCoord.xy + uTime * 0.35, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    col += grain * 0.012;

    // subtle vignette
    float vig = smoothstep(1.05, 0.3, length(vUv - 0.5));
    col *= mix(0.93, 1.0, vig);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function ShaderPlane({
  src,
  hoverRef,
  mouseRef,
  onReady,
}: {
  src: string;
  hoverRef: React.MutableRefObject<boolean>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  onReady: (invalidate: () => void) => void;
}) {
  const texture = useTexture(src);
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport, invalidate } = useThree();
  const hover = useRef(0);
  const mouse = useRef(new THREE.Vector2(0.5, 0.5));
  const time = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTexture: { value: texture },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uPlaneAspect: { value: 1.6 },
      uImageAspect: { value: 1.5 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    }),
    [texture],
  );

  useEffect(() => {
    // Sample the texture in display space — the shader writes straight to the canvas,
    // so an sRGB-decoded texture would double-darken and over-saturate the photograph.
    texture.colorSpace = THREE.NoColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    const img = texture.image as { width?: number; height?: number } | undefined;
    if (img?.width && img?.height) uniforms.uImageAspect.value = img.width / img.height;
    uniforms.uPlaneAspect.value = viewport.aspect;
    onReady(() => invalidate());
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texture, viewport.aspect]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    const target = hoverRef.current ? 1 : 0;
    hover.current = THREE.MathUtils.damp(hover.current, target, 5.5, dt);
    mouse.current.x = THREE.MathUtils.damp(mouse.current.x, mouseRef.current.x, 8, dt);
    mouse.current.y = THREE.MathUtils.damp(mouse.current.y, mouseRef.current.y, 8, dt);

    uniforms.uTime.value = time.current;
    uniforms.uHover.value = hover.current;
    uniforms.uMouse.value.copy(mouse.current);
    uniforms.uPlaneAspect.value = viewport.aspect;

    if (hoverRef.current || Math.abs(hover.current - target) > 0.002) {
      invalidate();
    }
  });

  return (
    <mesh ref={meshRef} scale={[viewport.width, viewport.height, 1]} position={[0, 0, 0]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

export default function ShaderImage({
  src,
  alt,
  className = '',
  imgClassName = 'object-cover',
  wave = true,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  wave?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const hoverRef = useRef(false);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const invalidateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setMounted(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          io.disconnect();
        }
      },
      { rootMargin: '240px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const r = wrapRef.current?.getBoundingClientRect();
    if (!r) return;
    mouseRef.current = {
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height)),
    };
    invalidateRef.current?.();
  };

  return (
    <div
      ref={wrapRef}
      className={`relative overflow-hidden bg-travertine ${className}`}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') {
          hoverRef.current = true;
          invalidateRef.current?.();
        }
      }}
      onPointerLeave={() => {
        hoverRef.current = false;
        invalidateRef.current?.();
      }}
      onPointerMove={onPointerMove}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`absolute inset-0 h-full w-full select-none transition-opacity duration-700 ${imgClassName} ${ready && wave ? 'opacity-0' : 'opacity-100'}`}
      />
      {mounted && wave && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
          <Canvas
            orthographic
            events={inertEvents}
            dpr={[1, 1.5]}
            frameloop="demand"
            camera={{ position: [0, 0, 10], zoom: 1 }}
            gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          >
            <Suspense fallback={null}>
              <ShaderPlane
                src={src}
                hoverRef={hoverRef}
                mouseRef={mouseRef}
                onReady={(invalidate) => {
                  invalidateRef.current = invalidate;
                  setReady(true);
                }}
              />
            </Suspense>
          </Canvas>
        </div>
      )}
    </div>
  );
}
