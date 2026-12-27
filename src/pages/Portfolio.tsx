import { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from 'framer-motion';
import ShaderImage from '../components/ShaderImage';
import { categories, projects, type Project, type ProjectCategory } from '../data/projects';
import { ArrowUpRight, IndexTag, Meta, PlusMark, Reveal } from '../components/ui';
import { usePageMeta } from '../lib/hooks';

type Filter = 'All' | ProjectCategory;
type ViewMode = 'grid' | 'index';

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];
const CARD_W = 300;
const CARD_H = 384;

const PATTERNS = [
  { col: 'md:col-span-7', aspect: 'aspect-[4/3]', offset: '' },
  { col: 'md:col-span-5', aspect: 'aspect-[3/4]', offset: 'md:mt-24' },
  { col: 'md:col-span-5', aspect: 'aspect-[4/5]', offset: '' },
  { col: 'md:col-span-7', aspect: 'aspect-[16/11]', offset: 'md:mt-20' },
  { col: 'md:col-span-6', aspect: 'aspect-square', offset: '' },
  { col: 'md:col-span-6', aspect: 'aspect-[4/5]', offset: 'md:mt-28' },
];

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.075 } },
  exit: { opacity: 0, y: -14, transition: { duration: 0.32, ease: [0.76, 0, 0.24, 1] } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 34, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.95, ease: EASE_SILK },
  },
};

function GridCard({ project, index }: { project: Project; index: number }) {
  const p = PATTERNS[index % PATTERNS.length];
  return (
    <motion.article variants={itemVariants} className={`group ${p.col} ${p.offset}`}>
      <Link
        to={`/portfolio/${project.slug}`}
        data-cursor="VIEW CASE"
        aria-label={`${project.title} — view case study`}
        className="block"
      >
        <div
          className={`relative w-full overflow-hidden rounded-[22px] bg-travertine shadow-editorial ring-1 ring-ink/[0.06] ${p.aspect}`}
        >
          <ShaderImage
            src={project.heroImage}
            alt={`${project.title} — ${project.location}`}
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-ink/15" />
          <div className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-limestone/15" />

          <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between md:inset-x-5 md:top-5">
            <span className="rounded-full border border-limestone/25 bg-ink/35 px-3.5 py-2 font-sans text-[8px] font-medium uppercase tracking-[0.18em] text-limestone/90 backdrop-blur-md">
              {project.category}
            </span>
            <span className="flex h-8 items-center rounded-full border border-limestone/25 bg-ink/35 px-3 font-sans text-[8.5px] font-semibold tracking-[0.16em] text-limestone backdrop-blur-md">
              {project.index}
            </span>
          </div>

          <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 md:inset-x-5 md:bottom-5">
            <div className="flex items-center gap-2">
              {project.palette.slice(0, 5).map((c) => (
                <span
                  key={c.hex}
                  className="h-2 w-2 rounded-full ring-1 ring-limestone/60"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <span className="flex translate-y-1 items-center gap-2 rounded-full border border-limestone/30 bg-limestone/15 px-3.5 py-2 font-sans text-[8px] font-semibold uppercase tracking-[0.18em] text-limestone opacity-0 backdrop-blur-md transition-all duration-500 ease-silk group-hover:translate-y-0 group-hover:opacity-100">
              View case <ArrowUpRight size={11} />
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-sans text-[8.5px] font-semibold tracking-[0.16em] text-brass">{project.index}</span>
              <Meta className="text-ink/40">
                {project.location} · {project.year}
              </Meta>
            </div>
            <h3 className="mt-2 font-display text-[clamp(1.65rem,2.4vw,2.35rem)] font-light leading-[1.02] tracking-[-0.028em] text-ink transition-colors duration-500 group-hover:text-[#96744a]">
              {project.title}
            </h3>
            <p className="mt-2 max-w-[460px] font-sans text-[11.5px] font-light leading-[1.75] text-ink/55">
              {project.subtitle}
            </p>
          </div>
          <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 transition-all duration-500 ease-silk group-hover:border-brass group-hover:bg-brass">
            <ArrowUpRight
              size={14}
              className="transition-transform duration-500 ease-silk group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </div>
      </Link>
    </motion.article>
  );
}

function ViewIcon({ mode }: { mode: ViewMode }) {
  if (mode === 'grid') {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <rect x="0.75" y="0.75" width="4.2" height="4.2" stroke="currentColor" strokeWidth="1" />
        <rect x="7.05" y="0.75" width="4.2" height="4.2" stroke="currentColor" strokeWidth="1" />
        <rect x="0.75" y="7.05" width="4.2" height="4.2" stroke="currentColor" strokeWidth="1" />
        <rect x="7.05" y="7.05" width="4.2" height="4.2" stroke="currentColor" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M1 2H11M1 6H11M1 10H11" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export default function Portfolio() {
  usePageMeta(
    'Portfolio — Selected Works',
    'Explore eight architectural interior commissions by The Bombay Design Project — private residences, penthouses, cultural retreats and collectible objects.',
  );

  const [filter, setFilter] = useState<Filter>('All');
  const [view, setView] = useState<ViewMode>('grid');
  const [hovered, setHovered] = useState<Project | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 320, damping: 34, mass: 0.55 });
  const sy = useSpring(y, { stiffness: 320, damping: 34, mass: 0.55 });
  const srx = useSpring(rx, { stiffness: 260, damping: 26, mass: 0.6 });
  const sry = useSpring(ry, { stiffness: 260, damping: 26, mass: 0.6 });
  const glareX = useTransform(sry, [-14, 14], ['18%', '82%']);
  const glareY = useTransform(srx, [-10, 10], ['82%', '18%']);
  const sheen = useTransform(
    [glareX, glareY],
    ([gx, gy]: string[]) => `radial-gradient(circle at ${gx} ${gy}, rgba(255,246,228,0.34), transparent 56%)`,
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: projects.length };
    categories.forEach((c) => {
      if (c !== 'All') map[c] = projects.filter((p) => p.category === c).length;
    });
    return map;
  }, []);

  const filtered = useMemo(
    () => (filter === 'All' ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  );

  const handleListMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Keep the card clear of the reticle label: right of the pointer, or left when space runs out.
    const gap = 92;
    let tx = e.clientX + gap;
    if (tx + CARD_W > vw - 14) tx = e.clientX - gap - CARD_W;
    tx = Math.min(Math.max(tx, 14), vw - CARD_W - 14);
    const ty = Math.min(Math.max(e.clientY - CARD_H * 0.5, 14), vh - CARD_H - 14);
    x.set(tx);
    y.set(ty);
    const nx = (e.clientX / vw) * 2 - 1;
    const ny = (e.clientY / vh) * 2 - 1;
    rx.set(-ny * 11);
    ry.set(nx * 14);
  };

  const viewKey = `${view}-${filter}`;

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section
        data-nav-theme="dark"
        aria-label="Portfolio introduction"
        className="relative flex min-h-[72svh] flex-col justify-end overflow-hidden bg-espresso pb-10 pt-40 text-limestone md:min-h-[76svh] md:pb-12"
      >
        <img
          src="/images/final/extra-moody-lounge.webp"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-50 img-warm"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/75 to-espresso/45" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(184,151,104,0.18),transparent_55%)]" />
        <div className="absolute inset-0 blueprint-grid opacity-50" />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 top-[100px] hidden select-none font-display text-[24vw] font-light leading-[0.7] tracking-[-0.05em] text-stroke-light opacity-60 lg:block"
        >
          08
        </span>

        <div className="relative mx-auto w-full max-w-[1920px] px-5 md:px-8 lg:px-12">
          <Reveal>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <IndexTag dark index="01" label="The Portfolio — Eight Commissions, 2023 / 2026" />
              <Meta className="text-limestone/40">Mumbai · Alibaug · Goa · Rajasthan</Meta>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-12 items-end gap-x-5 gap-y-8 md:mt-10">
            <div className="col-span-12 lg:col-span-8">
              <h1 className="font-display text-[clamp(4rem,9.6vw,9.6rem)] font-light leading-[0.82] tracking-[-0.045em] text-limestone">
                The <span className="italic text-brass">Portfolio.</span>
              </h1>
            </div>
            <div className="col-span-12 lg:col-span-4">
              <p className="max-w-[360px] font-sans text-[12.5px] font-light leading-[1.9] text-limestone/65">
                Private residences, sky-borne penthouses, desert retreats and collectible objects — each commission
                begins with the same question: how should this room make you feel at four o’clock?
              </p>
              <div className="mt-6 flex items-center gap-6 border-t border-limestone/10 pt-5">
                {[
                  ['08', 'Projects'],
                  ['04', 'Typologies'],
                  ['09', 'Cities'],
                ].map(([n, l]) => (
                  <div key={l} className="flex items-baseline gap-2">
                    <span className="font-display text-[28px] font-light leading-none text-brass">{n}</span>
                    <span className="font-sans text-[8.5px] font-medium uppercase tracking-[0.18em] text-limestone/45">
                      {l}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Sticky toolbar ───────────────────────────────────────────── */}
      <div
        data-nav-theme="light"
        className="sticky top-[72px] z-30 border-b border-ink/[0.08] bg-limestone/90 backdrop-blur-xl md:top-[84px]"
      >
        <div className="mx-auto flex max-w-[1920px] flex-col gap-4 px-5 py-4 md:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          {/* Filters */}
          <div className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1 hide-scrollbar lg:pb-0" role="group" aria-label="Filter projects by typology">
            {categories.map((c) => {
              const active = filter === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  data-cursor="link"
                  onClick={() => {
                    setFilter(c as Filter);
                    setHovered(null);
                  }}
                  className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 font-sans text-[9px] font-semibold uppercase tracking-[0.16em] transition-all duration-500 ease-silk ${
                    active
                      ? 'border-ink bg-ink text-limestone'
                      : 'border-ink/12 bg-transparent text-ink/55 hover:border-ink/35 hover:text-ink'
                  }`}
                >
                  {c}
                  <span
                    className={`font-sans text-[8px] tracking-[0.08em] ${
                      active ? 'text-brass' : 'text-ink/35'
                    }`}
                  >
                    {String(counts[c] ?? 0).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>

          {/* View toggle */}
          <div className="flex shrink-0 items-center gap-4">
            <span className="hidden font-sans text-[8.5px] font-medium uppercase tracking-[0.2em] text-ink/35 xl:inline">
              View as
            </span>
            <div
              className="flex items-center rounded-full border border-ink/12 bg-ink/[0.025] p-1"
              role="group"
              aria-label="Switch portfolio view"
            >
              {(['grid', 'index'] as ViewMode[]).map((mode) => {
                const active = view === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={active}
                    data-cursor="link"
                    onClick={() => {
                      setView(mode);
                      setHovered(null);
                    }}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 font-sans text-[9px] font-semibold uppercase tracking-[0.16em] transition-all duration-500 ease-silk ${
                      active ? 'bg-ink text-limestone shadow-sm' : 'text-ink/50 hover:text-ink'
                    }`}
                  >
                    <ViewIcon mode={mode} />
                    {mode === 'grid' ? 'Editorial Grid' : 'Index List'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ──────────────────────────────────────────────────── */}
      <section data-nav-theme="light" aria-label="Project collection" className="relative min-h-[70vh] bg-limestone pb-28 pt-12 text-ink md:pb-36 md:pt-16">
        <div className="mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="mb-9 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-brass" />
              <Meta className="text-ink/50">
                Showing {String(filtered.length).padStart(2, '0')} of {String(projects.length).padStart(2, '0')} —{' '}
                {filter}
              </Meta>
            </div>
            <Meta className="text-ink/35">
              {view === 'grid' ? 'Editorial masonry — hover to bend the light' : 'Interactive index — hover a row to preview'}
            </Meta>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {view === 'grid' ? (
              <motion.div
                key={viewKey}
                variants={containerVariants}
                initial="hidden"
                animate="show"
                exit="exit"
                className="grid grid-cols-1 items-start gap-x-5 gap-y-16 md:grid-cols-12 md:gap-y-10"
              >
                {filtered.map((project, i) => (
                  <GridCard key={project.slug} project={project} index={i} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key={viewKey}
                variants={containerVariants}
                initial="hidden"
                animate="show"
                exit="exit"
                ref={listRef}
                onPointerMove={handleListMove}
                onPointerLeave={() => setHovered(null)}
                className="relative"
              >
                {/* Index header */}
                <div className="hidden grid-cols-12 items-center gap-4 border-b border-ink/15 pb-4 md:grid">
                  <span className="col-span-1 font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/35">
                    No.
                  </span>
                  <span className="col-span-5 font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/35">
                    Commission
                  </span>
                  <span className="col-span-3 font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/35">
                    Typology
                  </span>
                  <span className="col-span-2 font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/35">
                    Location
                  </span>
                  <span className="col-span-1 text-right font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/35">
                    Year
                  </span>
                </div>

                {filtered.map((project) => {
                  const active = hovered?.slug === project.slug;
                  return (
                    <motion.div key={project.slug} variants={itemVariants}>
                      <Link
                        to={`/portfolio/${project.slug}`}
                        data-cursor="VIEW CASE"
                        aria-label={`${project.title} — open case study`}
                        onPointerEnter={(e) => {
                          if (e.pointerType !== 'touch') setHovered(project);
                        }}
                        onFocus={() => setHovered(project)}
                        onBlur={() => setHovered(null)}
                        className={`group relative grid grid-cols-12 items-center gap-x-4 gap-y-2 border-b border-ink/[0.08] px-2 py-6 transition-colors duration-500 md:py-7 ${
                          active ? 'bg-ink/[0.035]' : 'bg-transparent'
                        }`}
                      >
                        <div className="col-span-3 flex items-center gap-3 md:col-span-1">
                          <span
                            className={`font-sans text-[9px] font-semibold tracking-[0.16em] transition-colors duration-300 ${
                              active ? 'text-brass' : 'text-ink/40'
                            }`}
                          >
                            {project.index}
                          </span>
                          <span
                            className={`h-1.5 w-1.5 rounded-full bg-brass transition-all duration-500 ${
                              active ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                            }`}
                          />
                        </div>

                        <div className="col-span-9 md:col-span-5">
                          <h3
                            className={`font-display text-[clamp(1.55rem,2.9vw,2.9rem)] font-light leading-[1.02] tracking-[-0.03em] transition-all duration-500 ease-silk ${
                              active ? 'translate-x-2 text-[#96744a]' : 'translate-x-0 text-ink'
                            }`}
                          >
                            {project.title}
                          </h3>
                          <p className="mt-1.5 font-sans text-[11px] font-light leading-[1.6] text-ink/50 md:hidden">
                            {project.category} · {project.location} · {project.year}
                          </p>
                        </div>

                        <div className="col-span-6 md:col-span-3">
                          <Meta className="hidden text-ink/55 md:inline">{project.category}</Meta>
                          <p className="hidden max-w-[200px] font-display text-[17px] font-light italic leading-[1.25] text-ink/50 lg:mt-1 lg:block">
                            {project.subtitle.length > 58 ? `${project.subtitle.slice(0, 58)}…` : project.subtitle}
                          </p>
                        </div>

                        <div className="col-span-4 md:col-span-2">
                          <Meta className="hidden text-ink/45 md:inline">{project.location}</Meta>
                        </div>

                        <div className="col-span-2 flex items-center justify-end gap-4">
                          <span className="hidden font-sans text-[10px] font-medium tracking-[0.14em] text-ink/50 sm:inline">
                            {project.year}
                          </span>
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-500 ease-silk ${
                              active
                                ? 'border-brass bg-brass text-ink'
                                : 'border-ink/12 text-ink group-hover:border-ink/30'
                            }`}
                          >
                            <ArrowUpRight
                              size={14}
                              className={`transition-transform duration-500 ease-silk ${
                                active ? 'translate-x-0.5 -translate-y-0.5' : ''
                              }`}
                            />
                          </span>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}

                <div className="mt-8 flex items-center gap-3 font-sans text-[9px] font-medium uppercase tracking-[0.2em] text-ink/35">
                  <PlusMark size={10} className="text-brass" />
                  {filtered.length} commissions listed — select a row to open the full case study
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Floating 3D-tilted preview card — portalled to <body> because the page wrapper's
          transform/will-change makes it the containing block for fixed descendants. */}
      {createPortal(
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[75] hidden md:block"
        style={{
          x: sx,
          y: sy,
          width: CARD_W,
          height: CARD_H,
          rotateX: srx,
          rotateY: sry,
          transformPerspective: 1100,
        }}
        animate={{
          opacity: hovered && view === 'index' ? 1 : 0,
          scale: hovered && view === 'index' ? 1 : 0.82,
        }}
        transition={{ duration: 0.35, ease: EASE_SILK }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-travertine shadow-[0_50px_100px_-24px_rgba(10,8,6,0.6),0_16px_36px_-18px_rgba(10,8,6,0.4)] ring-1 ring-limestone/40">
          <AnimatePresence mode="wait">
            {hovered && (
              <motion.img
                key={hovered.slug}
                src={hovered.heroImage}
                alt=""
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE_SILK }}
                className="img-warm absolute inset-0 h-full w-full object-cover"
              />
            )}
          </AnimatePresence>

          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-ink/25" />
          <div className="pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-inset ring-limestone/25" />

          {/* moving sheen following the tilt */}
          <motion.div
            className="pointer-events-none absolute inset-0"
            style={{ background: sheen }}
          />

          <div className="absolute inset-x-4 top-4 flex items-center justify-between">
            <span className="rounded-full border border-limestone/30 bg-ink/35 px-3 py-1.5 font-sans text-[7.5px] font-medium uppercase tracking-[0.18em] text-limestone/90 backdrop-blur-md">
              {hovered?.category ?? 'Commission'}
            </span>
            <span className="flex h-7 items-center rounded-full border border-limestone/30 bg-ink/35 px-2.5 font-sans text-[8px] font-semibold tracking-[0.16em] text-limestone backdrop-blur-md">
              {hovered?.index ?? '00'}
            </span>
          </div>

          <div className="absolute inset-x-5 bottom-5">
            <div className="flex items-center gap-2">
              {(hovered?.palette ?? []).slice(0, 5).map((c) => (
                <span
                  key={c.hex}
                  className="h-2 w-2 rounded-full ring-1 ring-limestone/50"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <AnimatePresence mode="wait">
              {hovered && (
                <motion.div
                  key={hovered.slug}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: EASE_SILK }}
                >
                  <h4 className="mt-3 font-display text-[30px] font-light leading-[0.98] tracking-[-0.025em] text-limestone">
                    {hovered.title}
                  </h4>
                  <p className="mt-2 font-sans text-[9px] font-medium uppercase tracking-[0.18em] text-limestone/60">
                    {hovered.location} · {hovered.year} · {hovered.area} {hovered.areaUnit ?? 'Sq. Ft.'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="mt-4 flex items-center justify-between border-t border-limestone/15 pt-3">
              <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.2em] text-brass">
                Select to view case study
              </span>
              <ArrowUpRight size={13} className="text-brass" />
            </div>
          </div>
        </div>
      </motion.div>,
      document.body,
      )}

      {/* Closing note */}
      <section data-nav-theme="light" className="border-t border-ink/[0.08] bg-[#ECE6DB] py-16 text-ink md:py-20">
        <div className="mx-auto flex max-w-[1920px] flex-col items-start justify-between gap-6 px-5 md:flex-row md:items-center md:px-8 lg:px-12">
          <div>
            <Meta className="text-ink/40">Every commission begins with a conversation</Meta>
            <p className="mt-3 max-w-[640px] font-display text-[clamp(1.8rem,3.2vw,2.8rem)] font-light italic leading-[1.15] tracking-[-0.02em] text-ink/85">
              Have a site, a shell or a single room in mind? We would love to hear its story.
            </p>
          </div>
          <Link
            to="/inquire"
            data-cursor="EXPLORE"
            className="group inline-flex shrink-0 items-center gap-4 rounded-full bg-ink py-2 pl-6 pr-2 text-limestone transition-colors duration-500 hover:bg-brass hover:text-ink"
          >
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em]">Begin a Commission</span>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-limestone/10 transition-colors duration-500 group-hover:bg-ink group-hover:text-limestone">
              <ArrowUpRight size={15} />
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
