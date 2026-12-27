import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface PlanLine {
  d: string;
  start: number;
  span: number;
  w?: number;
  opacity?: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const PLAN_LINES: PlanLine[] = [
  // outer walls
  { d: 'M190 100 H810 V500 H190 Z', start: 0.0, span: 0.34, w: 2.6 },
  { d: 'M202 112 H798 V488 H202 Z', start: 0.02, span: 0.34, w: 0.9, opacity: 0.45 },
  // interior structural walls with door openings
  { d: 'M455 100 V255', start: 0.13, span: 0.22, w: 2 },
  { d: 'M455 337 V500', start: 0.15, span: 0.22, w: 2 },
  { d: 'M190 315 H350', start: 0.18, span: 0.2, w: 2 },
  { d: 'M412 315 H455', start: 0.21, span: 0.1, w: 2 },
  { d: 'M508 315 H622', start: 0.2, span: 0.18, w: 2 },
  { d: 'M682 315 H810', start: 0.23, span: 0.16, w: 2 },
  { d: 'M540 315 V500', start: 0.25, span: 0.18, w: 2 },
  // door swings
  { d: 'M455 255 A 38 38 0 0 1 493 293', start: 0.34, span: 0.12, w: 0.9, opacity: 0.7 },
  { d: 'M455 255 V 217', start: 0.35, span: 0.08, w: 1.2 },
  { d: 'M350 315 A 60 60 0 0 1 410 375', start: 0.35, span: 0.14, w: 0.9, opacity: 0.7 },
  { d: 'M350 315 V 375', start: 0.36, span: 0.08, w: 1.2 },
  { d: 'M540 345 A 38 38 0 0 1 578 383', start: 0.4, span: 0.12, w: 0.9, opacity: 0.7 },
  { d: 'M540 345 H 578', start: 0.42, span: 0.08, w: 1.2 },
  // colonnade / arch marks
  { d: 'M535 132 V 292 M562 132 V 292 M589 132 V 292 M616 132 V 292', start: 0.34, span: 0.16, w: 0.9, opacity: 0.55 },
  // living rug + sofa
  { d: 'M225 160 H415 V300 H225 Z', start: 0.43, span: 0.15, w: 0.8, opacity: 0.4 },
  { d: 'M252 188 H376 V236 H252 Z', start: 0.46, span: 0.12, w: 1.5 },
  { d: 'M252 200 H376 M252 212 H376 M286 188 V236 M330 188 V236', start: 0.5, span: 0.12, w: 0.8, opacity: 0.6 },
  { d: 'M388 190 H420 V246 H388 Z', start: 0.5, span: 0.1, w: 1.3 },
  { d: 'M250 270 a 22 22 0 1 0 44 0 a 22 22 0 1 0 -44 0', start: 0.52, span: 0.12, w: 1.2 },
  { d: 'M262 270 a 10 10 0 1 0 20 0 a 10 10 0 1 0 -20 0', start: 0.55, span: 0.08, w: 0.8, opacity: 0.6 },
  // dining table and chairs
  { d: 'M598 190 H730 V246 H598 Z', start: 0.5, span: 0.16, w: 1.5 },
  { d: 'M626 178 H656 V190 M672 178 H702 V190 M626 246 H656 V258 M672 246 H702 V258', start: 0.55, span: 0.12, w: 1.1 },
  { d: 'M574 204 H586 V232 H574 Z M742 204 H754 V232 H742 Z', start: 0.56, span: 0.1, w: 1.1 },
  // kitchen counter
  { d: 'M730 112 V 160 H798 M730 138 H765', start: 0.55, span: 0.14, w: 1.4 },
  { d: 'M744 170 H786 V196 H744 Z', start: 0.58, span: 0.1, w: 0.9, opacity: 0.7 },
  // bedroom
  { d: 'M255 385 H372 V470 H255 Z', start: 0.53, span: 0.15, w: 1.5 },
  { d: 'M255 408 H372 M270 385 V408 M357 385 V408 M313 408 V470', start: 0.57, span: 0.13, w: 0.8, opacity: 0.65 },
  { d: 'M228 388 H245 V410 H228 Z M382 388 H399 V410 H382 Z', start: 0.58, span: 0.1, w: 1.1 },
  // courtyard pool with ripples and tree
  { d: 'M570 350 H755 V465 H570 Z', start: 0.6, span: 0.16, w: 1.4 },
  { d: 'M583 363 H742 V452 H583 Z', start: 0.64, span: 0.12, w: 0.8, opacity: 0.5 },
  { d: 'M598 390 q 14 -8 28 0 t 28 0 t 28 0 t 28 0 M598 412 q 14 -8 28 0 t 28 0 t 28 0 t 28 0 M598 434 q 14 -8 28 0 t 28 0 t 28 0 t 28 0', start: 0.68, span: 0.14, w: 0.9, opacity: 0.6 },
  // stepping stones
  { d: 'M470 410 h 22 v 16 h -22 z M470 444 h 22 v 16 h -22 z', start: 0.7, span: 0.1, w: 0.8, opacity: 0.6 },
  // entry steps
  { d: 'M430 500 H480 M422 512 H488 M414 524 H496', start: 0.68, span: 0.12, w: 1.1 },
  // dimension lines and ticks
  { d: 'M190 72 H810 M190 64 V80 M810 64 V80 M500 72 V64', start: 0.58, span: 0.2, w: 0.8, opacity: 0.55 },
  { d: 'M160 100 V500 M152 100 H168 M152 500 H168 M160 300 H152', start: 0.6, span: 0.2, w: 0.8, opacity: 0.55 },
  // axis registration marks
  { d: 'M60 300 H110 M80 280 V320 M890 300 H940 M920 280 V320', start: 0.7, span: 0.12, w: 0.8, opacity: 0.4 },
];

function PreloaderFace({
  progress,
  count,
}: {
  progress: number;
  count: number;
}) {
  const counter = String(Math.min(100, count)).padStart(3, '0');
  const labelsOpacity = smooth(clamp01((progress - 0.62) / 0.3));

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#141311] text-limestone">
      {/* Warm vignette + fine blueprint grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(184,151,104,0.13),transparent_58%)]" />
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(245,242,235,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(245,242,235,0.08) 1px, transparent 1px)',
          backgroundSize: '120px 120px',
          backgroundPosition: 'center center',
        }}
      />

      {/* Top meta */}
      <div className="absolute left-0 top-0 flex w-full items-start justify-between px-6 pt-6 md:px-12 md:pt-9">
        <span className="font-sans text-[9px] font-medium uppercase tracking-[0.22em] text-limestone/65">
          The Bombay Design Project
        </span>
        <span className="hidden font-sans text-[9px] font-medium uppercase tracking-[0.22em] text-limestone/45 sm:block">
          Architectural Interiors — Est. 2009
        </span>
        <span className="font-sans text-[9px] font-medium uppercase tracking-[0.22em] text-brass">
          {counter === '100' ? 'Enter' : 'Preparing'}
        </span>
      </div>

      {/* Floorplan line-draw */}
      <div className="absolute left-1/2 top-[46%] w-[88vw] max-w-[1000px] -translate-x-1/2 -translate-y-1/2 md:w-[68vw]">
        <svg viewBox="0 0 1000 600" fill="none" className="h-auto w-full overflow-visible">
          <g stroke="#F5F2EB" strokeLinecap="round" strokeLinejoin="round">
            {PLAN_LINES.map((line, i) => {
              const local = smooth(clamp01((progress - line.start) / line.span));
              return (
                <path
                  key={i}
                  d={line.d}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - local}
                  strokeWidth={line.w ?? 1}
                  strokeOpacity={(line.opacity ?? 0.86) * (local > 0.01 ? 1 : 0)}
                />
              );
            })}
          </g>
          {/* Brass accents: sun path + north arrow + labels */}
          <g opacity={labelsOpacity}>
            <path d="M120 520 C 260 430, 410 250, 590 232 S 850 170, 900 120" stroke="#B89768" strokeWidth="0.9" strokeDasharray="2 7" strokeLinecap="round" fill="none" />
            <circle cx="900" cy="120" r="5" fill="#B89768" />
            <text x="908" y="108" fill="#B89768" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8" letterSpacing="2.2">SUN PATH · 17:30</text>
            <g fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.5" letterSpacing="2.6" fill="#F5F2EB" fillOpacity="0.55">
              <text x="246" y="140">LIVING PAVILION</text>
              <text x="590" y="154">DINING</text>
              <text x="238" y="360">PRIMARY SUITE</text>
              <text x="580" y="338">COURTYARD</text>
              <text x="500" y="54" textAnchor="middle" fill="#B89768">18.40 M</text>
              <text x="140" y="308" textAnchor="middle" transform="rotate(-90 140 308)">12.00 M</text>
            </g>
            <g fill="#B89768" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8" letterSpacing="2">
              <text x="62" y="334">A</text>
              <text x="925" y="334">A′</text>
            </g>
          </g>
          {/* Tiny centre mark */}
          <g stroke="#B89768" strokeWidth="0.9" opacity={0.6}>
            <path d="M500 286 H500 M500 314 H500 M486 300 H514" />
          </g>
        </svg>
      </div>

      {/* Bottom counter */}
      <div className="absolute bottom-[5vh] left-0 flex w-full items-end justify-between px-6 md:bottom-[6.5vh] md:px-12">
        <div className="hidden max-w-[220px] md:block">
          <span className="block font-sans text-[9px] font-medium uppercase leading-[1.8] tracking-[0.2em] text-limestone/45">
            Drawing the light
            <br />
            into measurable space
          </span>
        </div>
        <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center">
          <div className="flex items-baseline overflow-hidden font-display text-[clamp(4.6rem,10.5vw,9.5rem)] font-light leading-[0.72] tracking-[-0.04em] text-limestone">
            {counter}
            <span className="ml-2 font-sans text-[10px] font-medium tracking-[0.18em] text-brass">%</span>
          </div>
        </div>
        <div className="ml-auto hidden text-right md:block">
          <span className="block font-sans text-[9px] font-medium uppercase leading-[1.8] tracking-[0.2em] text-limestone/45">
            Mumbai · 18.9220° N
            <br />
            72.8347° E
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Preloader({
  onReveal,
  onFinished,
}: {
  onReveal: () => void;
  onFinished: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const doneRef = useRef(false);
  const reduced = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    let raf = 0;
    let openTimer = 0;
    const duration = reduced ? 700 : 2650;
    const start = performance.now();

    const tick = (now: number) => {
      const t = clamp01((now - start) / duration);
      // Slow first half, confident finish.
      const p = 1 - Math.pow(1 - t, 2.15);
      setProgress(p);
      setCount(Math.min(100, Math.round(p * 100)));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else if (!doneRef.current) {
        doneRef.current = true;
        setProgress(1);
        setCount(100);
        openTimer = window.setTimeout(() => {
          setOpen(true);
          onReveal();
        }, 320);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(openTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => onFinished(), reduced ? 500 : 1280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const doorTransition = { duration: reduced ? 0.45 : 1.15, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] };

  return (
    <div className="fixed inset-0 z-[150] overflow-hidden" aria-label="Loading The Bombay Design Project" role="status">
      <motion.div
        className="absolute left-0 top-0 h-full w-1/2 overflow-hidden will-change-transform"
        animate={{ x: open ? '-101%' : '0%' }}
        transition={doorTransition}
      >
        <div className="absolute left-0 top-0 h-full w-screen">
          <PreloaderFace progress={progress} count={count} />
        </div>
        {/* leading edge hairline */}
        <div className="absolute right-0 top-0 h-full w-px bg-brass/40" />
      </motion.div>

      <motion.div
        className="absolute right-0 top-0 h-full w-1/2 overflow-hidden will-change-transform"
        animate={{ x: open ? '101%' : '0%' }}
        transition={doorTransition}
      >
        <div className="absolute right-0 top-0 h-full w-screen">
          <PreloaderFace progress={progress} count={count} />
        </div>
        <div className="absolute left-0 top-0 h-full w-px bg-brass/40" />
      </motion.div>
    </div>
  );
}
