import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import ProcessScene from '../components/three/ProcessScene';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useInViewRef, useMediaQuery, usePageMeta } from '../lib/hooks';
import { useSite } from '../context/SiteContext';
import {
  ArrowUpRight,
  IndexTag,
  LineReveal,
  Meta,
  PillButton,
  PlusMark,
  Reveal,
} from '../components/ui';

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];

const CHAPTERS = [
  {
    no: 'I',
    num: '01',
    kicker: 'Spatial Intelligence & Feasibility',
    title: ['We measure the light', 'before we imagine the room.'],
    body: [
      'Every commission opens with a rigorous audit of site and brief — sun paths, prevailing winds, sightlines, and the honest choreography of how you actually live a morning.',
      'We then test three spatial strategies against that truth, so you leave this phase with a clear feasibility brief, a spatial concept and a budget frame before any commitment to build.',
    ],
    deliverables: [
      'Site, solar & wind audit',
      'Brief & lifestyle mapping',
      'Three spatial concept directions',
      'Area statement & budget frame',
    ],
    meta: [
      { label: 'Typical duration', value: '06–10 weeks' },
      { label: 'You receive', value: 'Feasibility & Concept Dossier' },
    ],
    short: 'Feasibility',
    layerNote: 'CAD wireframe — site axes, sightlines & spatial grid',
  },
  {
    no: 'II',
    num: '02',
    kicker: 'Photorealistic Digital Twin',
    title: ['Step inside the drawing,', 'years before handover.'],
    body: [
      'We build your home as a living 3D digital twin — every ceiling height, stone vein and shadow at four o’clock rendered true to material. You walk each room and move the sun from breakfast to evening while changes cost only minutes.',
      'Proportions, lighting and material palettes are resolved together in the twin before a single drawing is issued for construction.',
    ],
    deliverables: [
      'Measured 3D twin & guided walkthroughs',
      'Physically based material boards',
      'Lighting studies, 08:00 to 21:00',
      'Good-for-construction drawing package',
    ],
    meta: [
      { label: 'Typical duration', value: '12–20 weeks' },
      { label: 'You receive', value: 'Digital Twin & GFC Drawings' },
    ],
    short: 'Digital Twin',
    layerNote: 'Matte clay massing — proportion, overhang & shadow tested',
  },
  {
    no: 'III',
    num: '03',
    kicker: 'Bespoke Millwork & Global Sourcing',
    title: ['Joinery drawn to the millimetre,', 'made by hands we know.'],
    body: [
      'Our millwork studio details every fixed piece — doors, wardrobes, kitchens, wall panelling — in full-scale shop drawings. In parallel, our sourcing team travels the material belt: Tivoli travertine, Kyoto charred oak, Belgian flax, Jaipur brass.',
      'Seventy percent is made by long-term artisans; every global sample is matched to your room and approved in your hand before order.',
    ],
    deliverables: [
      'Shop drawings & full-scale mock-ups',
      'Bespoke material library, matched by batch',
      'Artisan commissions & global sourcing',
      'Factory visits & quality sign-off',
    ],
    meta: [
      { label: 'Typical duration', value: '10–18 weeks' },
      { label: 'You receive', value: 'Prototypes & Procurement Schedule' },
    ],
    short: 'Millwork',
    layerNote: 'Millwork & furniture settling — rafters, screens, tables, glazing',
  },
  {
    no: 'IV',
    num: '04',
    kicker: 'White-Glove Turnkey Execution',
    title: ['We hand you the keys,', 'the scent and the light.'],
    body: [
      'One project director orchestrates contractors, artisans and logistics from first demolition to final placement — weekly photo reports, a single point of contact, zero handoffs.',
      'On the last evening we style every shelf, draw the curtains, light the fire and leave the rooms quietly breathing for your first morning.',
    ],
    deliverables: [
      'On-site direction & weekly photo reports',
      'Snagging, styling & art placement',
      'Systems commissioning & handover manual',
      'One-year aftercare & patina service',
    ],
    meta: [
      { label: 'Typical duration', value: '16–32 weeks on site' },
      { label: 'You receive', value: 'Turnkey Handover & Aftercare' },
    ],
    short: 'Turnkey',
    layerNote: 'Finished lighting — 2700K practicals, cove glow, first fire',
  },
];

const ENGAGEMENTS = [
  {
    id: '01',
    name: 'Advisory & Concept',
    tagline: 'Clarity before commitment.',
    bestFor: 'A site, a shell or a bold idea that needs a spatial point of view.',
    duration: '3–5 months',
    investment: '₹18–35 Lakhs',
    featured: false,
    includes: [
      'Feasibility & spatial strategy',
      'Concept narrative & mood direction',
      'Material, colour & light palette',
      'Stakeholder & consultant presentation',
    ],
  },
  {
    id: '02',
    name: 'Full Architectural Interiors',
    tagline: 'The complete commission, end to end.',
    bestFor: 'Villas, penthouses, retreats and estates delivered turnkey.',
    duration: '14–28 months',
    investment: '₹8,500–14,000 / sq. ft.',
    featured: true,
    includes: [
      'Every service in Phases I–IV',
      'Bespoke joinery, furniture & lighting',
      'Global sourcing & site direction',
      'Styling, art placement & handover',
    ],
  },
  {
    id: '03',
    name: 'Bespoke Furniture & Art Curation',
    tagline: 'Collectible pieces for rooms already loved.',
    bestFor: 'A single room, a collection or a signature made-to-order piece.',
    duration: '4–9 months',
    investment: 'From ₹6 Lakhs / piece',
    featured: false,
    includes: [
      'Furniture & object design in-house',
      'Prototype, finish & patina development',
      'Art & antique sourcing with galleries',
      'Installation & aftercare schedule',
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Stage frame — live 3D process model                                 */
/* ------------------------------------------------------------------ */

function StageFrame({
  stage,
  progressRef,
  barRef,
  compact = false,
}: {
  stage: number;
  progressRef: React.MutableRefObject<number>;
  barRef: React.RefObject<HTMLDivElement>;
  compact?: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useInViewRef(frameRef, { rootMargin: '160px 0px' });
  const { ready } = useSite();
  const chapter = CHAPTERS[stage];

  return (
    <div
      ref={frameRef}
      className={`relative w-full overflow-hidden bg-[#0d0f17] ${
        compact
          ? 'h-[36svh] min-h-[250px] rounded-none border-b border-ink/15'
          : 'h-[86svh] max-h-[860px] min-h-[560px] rounded-[26px] shadow-[0_60px_140px_-56px_rgba(18,18,17,0.6)] ring-1 ring-ink/10'
      }`}
    >
      <ProcessScene active={inView && ready} progressRef={progressRef} />

      <div className="pointer-events-none absolute inset-0">
        {/* top-left plate */}
        <div
          className={`absolute rounded-2xl border border-limestone/12 bg-ink/50 backdrop-blur-xl ${
            compact ? 'left-3 top-3 px-3 py-2' : 'left-5 top-5 px-4 py-3 md:left-6 md:top-6'
          }`}
        >
          <span className="block font-sans text-[7.5px] font-semibold uppercase tracking-[0.2em] text-brass md:text-[8px]">
            {compact ? 'Live Process Model' : 'Live Process Model — The Courtyard Pavilion'}
          </span>
          <AnimatePresence mode="wait">
            <motion.span
              key={chapter.num}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: EASE_SILK }}
              className={`block font-display font-light italic leading-none text-limestone ${
                compact ? 'mt-1 text-[15px]' : 'mt-1.5 text-[20px]'
              }`}
            >
              Phase {chapter.num} — {chapter.short}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* top-right legend */}
        {!compact && (
          <div className="absolute right-5 top-5 flex items-center gap-1 rounded-full border border-limestone/12 bg-ink/50 p-1 backdrop-blur-xl md:right-6 md:top-6">
            {CHAPTERS.map((c, i) => (
              <span
                key={c.num}
                className={`flex h-7 items-center rounded-full px-2.5 font-sans text-[8px] font-semibold tracking-[0.14em] transition-all duration-700 ease-silk ${
                  i === stage
                    ? 'bg-brass text-ink'
                    : i < stage
                      ? 'text-brass/80'
                      : 'text-limestone/35'
                }`}
              >
                {c.num}
              </span>
            ))}
          </div>
        )}

        {/* bottom HUD */}
        <div
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#08090d] via-[#08090d]/70 to-transparent ${
            compact ? 'px-3 pb-3 pt-8' : 'px-5 pb-5 pt-16 md:px-6 md:pb-6'
          }`}
        >
          <div className="flex items-end justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.span
                key={chapter.num}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: EASE_SILK }}
                className={`font-sans font-medium uppercase tracking-[0.18em] text-limestone/65 ${
                  compact ? 'hidden text-[8px]' : 'block text-[8.5px]'
                }`}
              >
                {chapter.layerNote}
              </motion.span>
            </AnimatePresence>
            <span className="ml-auto font-display text-[19px] font-light italic leading-none text-brass">
              {chapter.no} <span className="text-limestone/30">/ IV</span>
            </span>
          </div>

          {/* continuous scrub bar */}
          <div className="mt-4 h-px w-full overflow-hidden bg-limestone/15">
            <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-brass" />
          </div>
          {!compact && (
            <div className="mt-3 flex justify-between font-sans text-[8px] font-semibold uppercase tracking-[0.16em]">
              {['Blueprint', 'Massing', 'Millwork', 'Light'].map((l, i) => (
                <span key={l} className={`transition-colors duration-500 ${i === stage ? 'text-brass' : 'text-limestone/30'}`}>
                  {l}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                                */
/* ------------------------------------------------------------------ */

export default function Services() {
  usePageMeta(
    'Services & Process — One Studio, Four Disciplines',
    'From spatial intelligence and photorealistic digital twins to bespoke millwork and white-glove turnkey execution — explore how The Bombay Design Project commissions a home.',
  );

  const { ready } = useSite();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const chaptersRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const barRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const stageRef = useRef(0);

  useEffect(() => {
    const el = chaptersRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 52%',
        end: 'bottom 74%',
        onUpdate: (self) => {
          const p = self.progress * 4;
          progressRef.current = p;
          if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(0.015, self.progress)})`;
          const s = Math.min(3, Math.max(0, Math.floor(p + 0.02)));
          if (s !== stageRef.current) {
            stageRef.current = s;
            setStage(s);
          }
        },
      });
    }, el);
    return () => ctx.revert();
  }, [ready, isDesktop]);

  useEffect(() => {
    if (ready) {
      const t = window.setTimeout(() => ScrollTrigger.refresh(), 260);
      return () => window.clearTimeout(t);
    }
  }, [ready]);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section
        data-nav-theme="dark"
        aria-label="Services and process introduction"
        className="relative flex min-h-[74svh] flex-col justify-end overflow-hidden bg-espresso pb-14 pt-40 text-limestone md:min-h-[78svh] md:pb-16"
      >
        <img
          src="/images/final/extra-stair-house.webp"
          alt=""
          aria-hidden="true"
          className="img-warm absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0b09] via-[#0c0b09]/78 to-[#0c0b09]/55" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_18%,rgba(184,151,104,0.2),transparent_55%)]" />
        <div className="absolute inset-0 blueprint-grid opacity-40" />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-[96px] hidden select-none font-display text-[14vw] font-light italic leading-none tracking-[-0.05em] text-stroke-light opacity-50 lg:block"
        >
          IV
        </span>

        <div className="relative mx-auto w-full max-w-[1920px] px-5 md:px-8 lg:px-12">
          <Reveal>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <IndexTag dark index="07" label="Services & Process — One Studio, Four Disciplines" />
              <Meta className="text-limestone/40">Journey — 14 to 28 months · Six commissions a year</Meta>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-12 items-end gap-x-5 gap-y-8">
            <div className="col-span-12 lg:col-span-8">
              <h1 className="font-display text-[clamp(3.6rem,9vw,9rem)] font-light leading-[0.83] tracking-[-0.042em] text-limestone">
                <LineReveal
                  lines={[
                    <>
                      Services &amp; <span className="italic text-brass">Process.</span>
                    </>,
                  ]}
                />
              </h1>
              <Reveal delay={0.15}>
                <p className="mt-7 font-display text-[clamp(1.3rem,2vw,1.85rem)] font-light italic leading-[1.25] text-limestone/75">
                  One accountable hand, from the first measured line to the last lit candle.
                </p>
              </Reveal>
            </div>

            <div className="col-span-12 lg:col-span-4">
              <Reveal delay={0.1}>
                <p className="max-w-[380px] font-sans text-[12.5px] font-light leading-[1.9] text-limestone/62">
                  We are deliberately small and fiercely accountable. Architecture, interiors, joinery, sourcing and
                  site direction sit at one table — so nothing is lost between the drawing and the room you walk
                  into.
                </p>
                <div className="mt-7 flex gap-8 border-t border-limestone/12 pt-6">
                  {[
                    ['04', 'Phases'],
                    ['01', 'Partner in charge'],
                    ['48', 'Delivered since 2009'],
                  ].map(([n, l]) => (
                    <div key={l}>
                      <span className="block font-display text-[32px] font-light leading-none tracking-[-0.02em] text-brass">
                        {n}
                      </span>
                      <span className="mt-2 block max-w-[92px] font-sans text-[8px] font-medium uppercase leading-[1.5] tracking-[0.16em] text-limestone/45">
                        {l}
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── Chapters + sticky live model ─────────────────────────────── */}
      <section data-nav-theme="light" aria-label="The four phases of our process" className="relative bg-limestone text-ink">
        <div className="pointer-events-none absolute inset-y-0 left-5 hidden w-px bg-ink/[0.05] md:block lg:left-12" />
        <div className="relative mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-12 gap-x-6 lg:gap-x-5">
            {/* Left column */}
            <div className="col-span-12 lg:col-span-5">
              {/* Header */}
              <div className="pb-10 pt-20 md:pb-14 md:pt-28 lg:pb-[14vh] lg:pt-[16vh]">
                <Reveal>
                  <IndexTag index="01" label="The Method — Four Chapters, One Continuous Hand" />
                  <h2 className="mt-6 max-w-[560px] font-display text-[clamp(2.5rem,4.4vw,4.4rem)] font-light leading-[0.95] tracking-[-0.03em] text-ink">
                    How a commission
                    <br />
                    <span className="italic text-[#96744a]">moves through the studio.</span>
                  </h2>
                  <p className="mt-6 max-w-[400px] font-sans text-[12.5px] font-light leading-[1.9] text-ink/60">
                    Scroll slowly. Each chapter brings the room on the right a step closer to life — from measured
                    line, to clay, to timber and brass, to warm lit interior.
                  </p>
                  <div className="mt-7 flex items-center gap-3 font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/35">
                    <span className="h-px w-8 bg-brass" />
                    Scroll to advance the model
                  </div>
                </Reveal>
              </div>

              {/* Mobile sticky stage */}
              {!isDesktop && (
                <div className="sticky top-[72px] z-30 -mx-5 md:-mx-8">
                  <StageFrame compact stage={stage} progressRef={progressRef} barRef={barRef} />
                </div>
              )}

              {/* Chapters */}
              <div ref={chaptersRef}>
                {CHAPTERS.map((ch, i) => {
                  const active = stage === i;
                  return (
                    <article
                      key={ch.no}
                      className={`flex min-h-[74svh] flex-col justify-center border-t border-ink/[0.08] py-14 transition-all duration-700 ease-silk md:min-h-[80svh] lg:min-h-[88svh] ${
                        active ? 'opacity-100' : 'opacity-70 lg:opacity-40'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`font-display text-[clamp(2.6rem,4.4vw,4.2rem)] font-light leading-[0.8] tracking-[-0.03em] transition-colors duration-700 ${
                            active ? 'text-brass' : 'text-ink/20'
                          }`}
                        >
                          {ch.no}
                        </span>
                        <div>
                          <Meta className={active ? 'text-brass' : 'text-ink/35'}>Phase {ch.num}</Meta>
                          <p className="mt-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/70">
                            {ch.kicker}
                          </p>
                        </div>
                      </div>

                      <h3 className="mt-7 max-w-[560px] font-display text-[clamp(2rem,3.5vw,3.35rem)] font-light leading-[1.02] tracking-[-0.028em] text-ink">
                        {ch.title[0]}
                        <br />
                        <span className="italic text-[#96744a]">{ch.title[1]}</span>
                      </h3>

                      <div className="mt-6 max-w-[480px] space-y-4">
                        {ch.body.map((para) => (
                          <p key={para.slice(0, 24)} className="font-sans text-[12.5px] font-light leading-[1.9] text-ink/62">
                            {para}
                          </p>
                        ))}
                      </div>

                      <ul className="mt-8 grid max-w-[480px] grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                        {ch.deliverables.map((d) => (
                          <li key={d} className="flex items-start gap-2.5 font-sans text-[10.5px] font-light leading-[1.55] text-ink/70">
                            <span className={`mt-[3px] shrink-0 ${active ? 'text-brass' : 'text-ink/25'}`}>
                              <PlusMark size={9} />
                            </span>
                            {d}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-ink/[0.08] pt-5">
                        {ch.meta.map((m) => (
                          <div key={m.label}>
                            <Meta className="text-ink/35">{m.label}</Meta>
                            <p className="mt-2 font-display text-[19px] font-light italic leading-none text-ink/80">
                              {m.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Right sticky stage (desktop) */}
            {isDesktop && (
              <div className="col-span-6 col-start-7">
                <div className="sticky top-[84px] flex h-[calc(100svh-84px)] items-center py-6">
                  <StageFrame stage={stage} progressRef={progressRef} barRef={barRef} />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Engagement matrix ────────────────────────────────────────── */}
      <section
        data-nav-theme="light"
        aria-label="Bespoke engagement matrix"
        className="relative overflow-hidden border-t border-ink/[0.08] bg-[#EAE4D8] py-24 text-ink md:py-32"
      >
        <div className="pointer-events-none absolute inset-0 blueprint-grid-ink opacity-60" />
        <div className="relative mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-12 items-end gap-x-5 gap-y-6">
            <div className="col-span-12 lg:col-span-7">
              <Reveal>
                <IndexTag index="02" label="Bespoke Engagement Matrix — Three Ways to Commission" />
                <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,5rem)] font-light leading-[0.93] tracking-[-0.032em]">
                  Three ways to
                  <br />
                  <span className="italic text-[#96744a]">work with the studio.</span>
                </h2>
              </Reveal>
            </div>
            <div className="col-span-12 lg:col-span-4 lg:col-start-9">
              <Reveal delay={0.08}>
                <p className="max-w-[360px] font-sans text-[12.5px] font-light leading-[1.9] text-ink/60">
                  Every engagement is scoped around the size, sensitivity and speed of your project. Fees below are
                  indicative; your formal proposal follows the first conversation and site visit.
                </p>
              </Reveal>
            </div>
          </div>

          {/* Matrix table header (desktop) */}
          <Reveal delay={0.06}>
            <div className="mt-14 hidden grid-cols-12 gap-4 border-b border-ink/15 pb-3 font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/35 lg:grid">
              <span className="col-span-1">No.</span>
              <span className="col-span-4">Engagement</span>
              <span className="col-span-2">Timeline</span>
              <span className="col-span-2">Investment from</span>
              <span className="col-span-2">Best suited to</span>
              <span className="col-span-1 text-right">Enquire</span>
            </div>
          </Reveal>

          <div className="mt-6 space-y-5 lg:mt-0 lg:space-y-0">
            {ENGAGEMENTS.map((e, i) => (
              <Reveal key={e.id} delay={i * 0.07}>
                <div
                  className={`group relative grid grid-cols-12 gap-x-4 gap-y-5 rounded-[24px] p-6 transition-all duration-500 md:p-8 lg:rounded-none lg:border-b lg:border-ink/10 lg:px-0 lg:py-9 ${
                    e.featured
                      ? 'bg-ink text-limestone shadow-[0_40px_80px_-40px_rgba(18,18,17,0.55)] lg:-mx-5 lg:rounded-[24px] lg:border-transparent lg:px-5'
                      : 'border border-ink/10 bg-limestone/70 lg:border-x-0 lg:border-t-0 lg:bg-transparent'
                  }`}
                >
                  <div className="col-span-12 flex items-center justify-between lg:col-span-1 lg:block">
                    <span
                      className={`font-display text-[34px] font-light leading-none tracking-[-0.02em] ${
                        e.featured ? 'text-brass' : 'text-[#96744a]'
                      }`}
                    >
                      {e.id}
                    </span>
                    {e.featured && (
                      <span className="rounded-full bg-brass px-3 py-1.5 font-sans text-[7.5px] font-semibold uppercase tracking-[0.18em] text-ink lg:mt-3 lg:inline-block">
                        Most chosen
                      </span>
                    )}
                  </div>

                  <div className="col-span-12 lg:col-span-4 lg:pr-6">
                    <h3
                      className={`font-display text-[clamp(1.7rem,2.5vw,2.35rem)] font-light leading-[1.02] tracking-[-0.026em] transition-transform duration-500 ease-silk group-hover:translate-x-1 ${
                        e.featured ? 'text-limestone' : 'text-ink'
                      }`}
                    >
                      {e.name}
                    </h3>
                    <p className={`mt-2 font-display text-[19px] font-light italic ${e.featured ? 'text-brass' : 'text-[#96744a]'}`}>
                      {e.tagline}
                    </p>
                    <p className={`mt-3 max-w-[360px] font-sans text-[11.5px] font-light leading-[1.75] ${e.featured ? 'text-limestone/60' : 'text-ink/55'}`}>
                      {e.bestFor}
                    </p>
                    <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:hidden">
                      {e.includes.map((inc) => (
                        <li
                          key={inc}
                          className={`flex items-start gap-2 font-sans text-[10.5px] font-light leading-[1.5] ${
                            e.featured ? 'text-limestone/75' : 'text-ink/65'
                          }`}
                        >
                          <span className={`mt-[2px] shrink-0 ${e.featured ? 'text-brass' : 'text-[#96744a]'}`}>
                            <PlusMark size={8} />
                          </span>
                          {inc}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="col-span-6 lg:col-span-2 lg:self-center">
                    <Meta className={`lg:hidden ${e.featured ? 'text-limestone/40' : 'text-ink/35'}`}>Timeline</Meta>
                    <p
                      className={`mt-2 font-display text-[clamp(1.3rem,1.8vw,1.65rem)] font-light leading-none lg:mt-0 ${
                        e.featured ? 'text-limestone' : 'text-ink'
                      }`}
                    >
                      {e.duration}
                    </p>
                  </div>

                  <div className="col-span-6 lg:col-span-2 lg:self-center">
                    <Meta className={`lg:hidden ${e.featured ? 'text-limestone/40' : 'text-ink/35'}`}>Investment</Meta>
                    <p
                      className={`mt-2 font-display text-[clamp(1.3rem,1.8vw,1.65rem)] font-light leading-none ${
                        e.featured ? 'text-brass' : 'text-ink'
                      }`}
                    >
                      {e.investment}
                    </p>
                  </div>

                  <div className="col-span-12 hidden lg:col-span-2 lg:block lg:self-center lg:pr-4">
                    <ul className="space-y-2">
                      {e.includes.slice(0, 3).map((inc) => (
                        <li
                          key={inc}
                          className={`flex items-start gap-2 font-sans text-[10px] font-light leading-[1.5] ${
                            e.featured ? 'text-limestone/70' : 'text-ink/60'
                          }`}
                        >
                          <span className={`mt-[2px] shrink-0 ${e.featured ? 'text-brass' : 'text-[#96744a]'}`}>
                            <PlusMark size={8} />
                          </span>
                          {inc}
                        </li>
                      ))}
                      <li className={`font-sans text-[9px] font-medium uppercase tracking-[0.14em] ${e.featured ? 'text-limestone/35' : 'text-ink/35'}`}>
                        + {e.includes.length - 3} more included
                      </li>
                    </ul>
                  </div>

                  <div className="col-span-12 flex lg:col-span-1 lg:justify-end lg:self-center">
                    <Link
                      to="/inquire"
                      state={{ engagement: e.name }}
                      data-cursor="EXPLORE"
                      aria-label={`Enquire about ${e.name}`}
                      className={`inline-flex items-center gap-3 rounded-full border px-5 py-3 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] transition-all duration-500 ease-silk ${
                        e.featured
                          ? 'border-brass bg-brass text-ink hover:bg-limestone hover:border-limestone'
                          : 'border-ink/20 text-ink hover:border-brass hover:bg-brass hover:text-ink'
                      }`}
                    >
                      Enquire
                      <ArrowUpRight size={12} />
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mt-12 flex flex-col gap-5 border-t border-ink/10 pt-7 md:flex-row md:items-center md:justify-between">
              <p className="max-w-[620px] font-sans text-[10.5px] font-light leading-[1.8] text-ink/50">
                All engagements include a founding partner as principal-in-charge, weekly reporting and a one-year
                aftercare service. Fees are indicative, exclusive of GST, and scoped by area, complexity and timeline.
                We accept a maximum of six new commissions each year.
              </p>
              <div className="flex shrink-0 flex-wrap items-center gap-5">
                <PillButton to="/inquire" variant="solid" cursor="EXPLORE">
                  Begin a Commission
                </PillButton>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
