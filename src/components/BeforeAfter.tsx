import { useCallback, useEffect, useRef, useState } from 'react';
import { Reveal } from './ui';

export default function BeforeAfter({
  before,
  after,
  alt,
  className = '',
}: {
  before: string;
  after: string;
  alt: string;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const dragging = useRef(false);
  const [hasDragged, setHasDragged] = useState(false);

  const setFromClientX = useCallback((clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const p = ((clientX - r.left) / r.width) * 100;
    setPos(Math.min(100, Math.max(0, p)));
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      setFromClientX(e.clientX);
    };
    const onUp = () => {
      dragging.current = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [setFromClientX]);

  return (
    <Reveal className={className}>
      <div
        ref={wrapRef}
        className="group relative aspect-[16/10] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-[22px] bg-travertine shadow-editorial ring-1 ring-ink/[0.08] md:aspect-[16/9]"
        data-cursor="DRAG"
        onPointerDown={(e) => {
          dragging.current = true;
          setHasDragged(true);
          (e.currentTarget as HTMLDivElement).setPointerCapture?.(e.pointerId);
          setFromClientX(e.clientX);
        }}
      >
        {/* Finished interior (base layer) */}
        <img
          src={after}
          alt={`${alt} — finished interior`}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />

        {/* Raw shell (clipped layer) */}
        <div
          className="pointer-events-none absolute inset-0 will-change-[clip-path]"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <img
            src={before}
            alt={`${alt} — raw shell before fit-out`}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* cool survey tint on the raw shell side */}
          <div className="absolute inset-0 bg-[#20262b]/20 mix-blend-multiply" />
          <div className="absolute inset-0 blueprint-grid opacity-45" />
        </div>

        {/* Soft edge shadow of the curtain */}
        <div
          className="pointer-events-none absolute inset-y-0 w-16 -translate-x-1/2 bg-gradient-to-r from-transparent via-ink/30 to-transparent"
          style={{ left: `${pos}%` }}
        />

        {/* Top labels */}
        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between gap-3 md:inset-x-6 md:top-6">
          <span
            className="rounded-full border border-limestone/25 bg-ink/45 px-3.5 py-2 font-sans text-[8.5px] font-semibold uppercase tracking-[0.18em] text-limestone/90 backdrop-blur-md transition-opacity duration-500"
            style={{ opacity: pos < 16 ? 0.35 : 1 }}
          >
            [ Raw Shell ]
          </span>
          <span
            className="rounded-full border border-limestone/25 bg-ink/45 px-3.5 py-2 font-sans text-[8.5px] font-semibold uppercase tracking-[0.18em] text-limestone/90 backdrop-blur-md transition-opacity duration-500"
            style={{ opacity: pos > 84 ? 0.35 : 1 }}
          >
            [ Finished Interior ]
          </span>
        </div>

        {/* Curtain line + handle */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-px bg-limestone/90 shadow-[0_0_18px_rgba(0,0,0,0.45)]"
          style={{ left: `${pos}%` }}
        >
          <div className="absolute inset-y-0 -left-px w-[3px] bg-gradient-to-b from-transparent via-brass/60 to-transparent" />
        </div>

        <button
          type="button"
          role="slider"
          aria-label="Reveal raw shell versus finished interior"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={`${Math.round(pos)}% raw shell revealed`}
          data-cursor="DRAG"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setPos((p) => Math.max(0, p - 4));
              setHasDragged(true);
            }
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              setPos((p) => Math.min(100, p + 4));
              setHasDragged(true);
            }
            if (e.key === 'Home') setPos(0);
            if (e.key === 'End') setPos(100);
          }}
          className="absolute z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-limestone/50 bg-ink/55 text-limestone backdrop-blur-md transition-transform duration-500 ease-silk hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass active:scale-95 md:h-16 md:w-16"
          style={{ left: `${pos}%`, top: '50%' }}
          onPointerDown={(e) => {
            e.stopPropagation();
            dragging.current = true;
            setHasDragged(true);
          }}
        >
          <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-brass/40" />
          <svg width="24" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true">
            <path d="M8 1L2 7l6 6M16 1l6 6-6 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="absolute -bottom-8 whitespace-nowrap rounded-full border border-limestone/20 bg-ink/55 px-2.5 py-1 font-sans text-[8px] font-semibold uppercase tracking-[0.18em] text-limestone/85 backdrop-blur-md">
            Drag curtain
          </span>
        </button>

        {/* Bottom readout */}
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 md:inset-x-6 md:bottom-6">
          <div className="flex items-center gap-2.5">
            <span className="h-px w-8 bg-brass" />
            <span className="font-sans text-[8.5px] font-medium uppercase tracking-[0.18em] text-limestone/80">
              Bare brick &amp; screed
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-limestone/25 bg-ink/45 px-3.5 py-2 backdrop-blur-md">
            <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.16em] text-limestone/75">
              {hasDragged ? 'Before / After' : 'Drag to reveal'}
            </span>
            <span className="h-3 w-px bg-limestone/25" />
            <span className="font-display text-[19px] font-light italic leading-none text-brass tabular-nums">
              {String(Math.round(pos)).padStart(2, '0')}%
            </span>
          </div>
        </div>
      </div>

      {/* Mini hairline legend under the frame */}
      <div className="mt-4 flex items-center justify-between font-sans text-[8.5px] font-medium uppercase tracking-[0.2em] text-ink/40">
        <span>Fig. 01 — Shell condition, week 02</span>
        <span className="hidden sm:inline">Fig. 02 — Handover, week 64</span>
        <span>← Drag / arrow keys →</span>
      </div>
    </Reveal>
  );
}
