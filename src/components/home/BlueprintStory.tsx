import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BlueprintScene from '../three/BlueprintScene';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { useInViewRef, usePrefersReducedMotion } from '../../lib/hooks';
import { getLenis } from '../../lib/scroll';
import { useSite } from '../../context/SiteContext';
import { Meta } from '../ui';

const STAGES = [
  {
    id: '01',
    name: 'CAD Blueprint',
    short: 'Drawing',
    title: 'Every room begins as a line of intent.',
    body: 'Light paths, sightlines, thresholds and the movement of a family through the day — all resolved in measured drawing before a single surface is chosen.',
    tags: ['Measured survey', 'Light studies', 'Sightline mapping'],
  },
  {
    id: '02',
    name: 'Clay & Massing',
    short: 'Massing',
    title: 'Volumes rise. Proportion is tested in shadow.',
    body: 'The plan is extruded into matte clay so we can judge ceiling height, overhang and silhouette honestly — architecture first, decoration later.',
    tags: ['Massing model', 'Shadow testing', 'Material blocking'],
  },
  {
    id: '03',
    name: 'Warm Volume',
    short: 'Interiors',
    title: 'Stone, timber and brass settle into the light.',
    body: 'Photoreal materials and warm 2700K lighting bring the room to life. Every finish is reviewed at the exact hour it will be lived in.',
    tags: ['Physically based materials', '2700K layering', 'Bespoke detailing'],
  },
];

export default function BlueprintStory() {
  const { ready } = useSite();
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const barRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const stageRef = useRef(0);
  const [stage, setStage] = useState(0);
  const inView = useInViewRef(sectionRef, { rootMargin: '420px 0px' });
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const p = Math.min(1, Math.max(0, self.progress));
          progressRef.current = p;
          if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(0.02, p)})`;
          if (pctRef.current) pctRef.current.textContent = String(Math.round(p * 100)).padStart(3, '0');
          const next = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
          if (next !== stageRef.current) {
            stageRef.current = next;
            setStage(next);
          }
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (ready) {
      const t = window.setTimeout(() => ScrollTrigger.refresh(), 250);
      return () => window.clearTimeout(t);
    }
  }, [ready]);

  const current = STAGES[stage];

  return (
    <section
      ref={sectionRef}
      data-nav-theme="dark"
      aria-label="Blueprint to Volume — our design process in three dimensions"
      className="relative h-[300vh] bg-[#12110f] text-limestone"
    >
      <div className="sticky top-0 h-[100svh] min-h-[640px] w-full overflow-hidden">
        {/* 3D viewport */}
        <div className="absolute inset-0">
          <BlueprintScene active={inView && ready && !reduced} progressRef={progressRef} />
        </div>

        {/* Grading for editorial legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b0a09]/80 via-transparent to-[#0b0a09]/90" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_38%,rgba(10,9,8,0.42)_100%)]" />

        {/* Top header row */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 mx-auto max-w-[1920px] px-5 pt-[92px] md:px-8 md:pt-[104px] lg:px-12">
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-[22px] items-center rounded-full border border-limestone/25 px-2.5 font-sans text-[9px] font-semibold tracking-[0.16em] text-brass">
                  02
                </span>
                <Meta className="text-limestone/65">The Method — Blueprint to Volume</Meta>
              </div>
              <h2 className="mt-5 font-display text-[clamp(2.4rem,4.8vw,4.8rem)] font-light leading-[0.94] tracking-[-0.03em] text-limestone">
                From drawing
                <br />
                <span className="italic text-brass">to dwelling.</span>
              </h2>
              <p className="mt-4 hidden max-w-[310px] font-sans text-[11.5px] font-light leading-[1.8] text-limestone/60 md:block">
                Scroll to watch a commission evolve — line, mass, and finally light and material, rendered live in
                your browser.
              </p>
            </div>

            {/* Stage rail */}
            <div className="hidden flex-col items-end gap-0 lg:flex">
              {STAGES.map((s, i) => {
                const active = i === stage;
                return (
                  <div key={s.id} className="flex flex-col items-end">
                    <button
                      type="button"
                      className={`pointer-events-auto flex items-center gap-4 py-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.2em] transition-colors duration-500 ${
                        active ? 'text-limestone' : 'text-limestone/35 hover:text-limestone/65'
                      }`}
                      onClick={() => {
                        const el = sectionRef.current;
                        if (!el) return;
                        const rect = el.getBoundingClientRect();
                        const targetP = [0.12, 0.5, 0.88][i];
                        const top = window.scrollY + rect.top;
                        const total = el.offsetHeight - window.innerHeight;
                        const y = top + total * targetP + 2;
                        const lenis = getLenis();
                        if (lenis) lenis.scrollTo(y, { duration: 1.5 });
                        else window.scrollTo({ top: y, behavior: 'smooth' });
                      }}
                    >
                      <span className={`font-sans text-[8.5px] tracking-[0.12em] ${active ? 'text-brass' : 'text-limestone/25'}`}>
                        {s.id}
                      </span>
                      <span>{s.name}</span>
                      <span
                        className={`block h-[7px] w-[7px] rounded-full border transition-all duration-500 ${
                          active ? 'border-brass bg-brass scale-100' : 'border-limestone/30 bg-transparent scale-75'
                        }`}
                      />
                    </button>
                    <span
                      className={`h-px overflow-hidden bg-limestone/15 transition-all duration-700 ${
                        active ? 'w-[220px]' : 'w-[150px]'
                      }`}
                    >
                      <span
                        className={`block h-full origin-left bg-brass transition-transform duration-[900ms] ease-out ${
                          active ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Left edge annotation */}
        <div className="pointer-events-none absolute left-5 top-1/2 z-10 hidden -translate-y-1/2 xl:block lg:left-12">
          <span className="writing-vertical font-sans text-[8.5px] font-medium uppercase tracking-[0.3em] text-limestone/35">
            Section A–A′ · Scale 1:50 · Sheet 03 / 14
          </span>
        </div>

        {/* Bottom caption + scrub readout */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto max-w-[1920px] px-5 pb-8 md:px-8 md:pb-10 lg:px-12">
          <div className="flex items-end justify-between gap-8">
            <div className="min-h-[116px] max-w-[440px] md:min-h-[128px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="font-sans text-[9px] font-medium uppercase tracking-[0.22em] text-brass">
                    Phase {current.id} — {current.name}
                  </span>
                  <h3 className="mt-2 font-display text-[clamp(1.45rem,2.2vw,2rem)] font-light leading-[1.1] tracking-[-0.02em] text-limestone">
                    {current.title}
                  </h3>
                  <p className="mt-2 max-w-[400px] font-sans text-[11.5px] font-light leading-[1.75] text-limestone/65">
                    {current.body}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-3">
              <div className="flex items-end gap-2">
                <span ref={pctRef} className="font-display text-[clamp(2.4rem,4.4vw,4rem)] font-light leading-[0.75] tracking-[-0.03em] text-limestone tabular-nums">
                  000
                </span>
                <span className="mb-1 font-sans text-[9px] font-medium tracking-[0.18em] text-brass">%</span>
              </div>
              <div className="flex gap-2">
                {STAGES.map((s, i) => (
                  <span
                    key={s.id}
                    className={`hidden h-[3px] w-14 overflow-hidden rounded-full transition-colors duration-500 sm:block ${
                      i === stage ? 'bg-brass' : i < stage ? 'bg-brass/45' : 'bg-limestone/15'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 h-px w-full overflow-hidden bg-limestone/12">
            <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-brass" />
          </div>
        </div>
      </div>
    </section>
  );
}
