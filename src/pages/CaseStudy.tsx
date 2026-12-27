import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import AxonometricScene, { type LightingMode } from '../components/three/AxonometricScene';
import BeforeAfter from '../components/BeforeAfter';
import ShaderImage from '../components/ShaderImage';
import { getNextProject, getProject } from '../data/projects';
import { useInViewRef, usePageMeta } from '../lib/hooks';
import {
  ArrowLeft,
  ArrowUpRight,
  IndexTag,
  LineReveal,
  Meta,
  PillButton,
  Reveal,
} from '../components/ui';
import NotFound from './NotFound';

export default function CaseStudy() {
  const { slug } = useParams();
  const project = getProject(slug);
  usePageMeta(
    project ? `${project.title} — ${project.category}` : 'Case study not found',
    project?.subtitle,
  );

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroImgY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const heroImgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.14]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const axoRef = useRef<HTMLDivElement>(null);
  const axoInView = useInViewRef(axoRef, { rootMargin: '240px 0px' });
  const [mode, setMode] = useState<LightingMode>('day');
  const [resetSignal, setResetSignal] = useState(0);

  if (!project) return <NotFound />;

  const next = getNextProject(project.slug);

  return (
    <>
      {/* ── Full-bleed hero ──────────────────────────────────────────── */}
      <section
        ref={heroRef}
        data-nav-theme="dark"
        aria-label={`${project.title} — case study`}
        className="relative flex h-[100svh] min-h-[660px] flex-col justify-end overflow-hidden bg-espresso text-limestone"
      >
        <motion.div style={{ y: heroImgY, scale: heroImgScale }} className="absolute inset-0">
          <img
            src={project.heroImage}
            alt={`${project.title}, ${project.location}`}
            className="img-warm h-full w-full object-cover"
          />
        </motion.div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0b09] via-[#0c0b09]/38 to-[#0c0b09]/55" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_75%,transparent_25%,rgba(8,7,6,0.55)_100%)]" />
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-30" />

        {/* top breadcrumbs */}
        <div className="absolute inset-x-0 top-[88px] z-10 mx-auto flex max-w-[1920px] items-center justify-between px-5 md:top-[104px] md:px-8 lg:px-12">
          <Link
            to="/portfolio"
            data-cursor="EXPLORE"
            className="group inline-flex items-center gap-3 rounded-full border border-limestone/20 bg-ink/25 px-4 py-2.5 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] text-limestone/80 backdrop-blur-md transition-colors duration-500 hover:border-brass hover:text-limestone"
          >
            <ArrowLeft size={13} className="transition-transform duration-500 group-hover:-translate-x-1" />
            All Works
          </Link>
          <div className="hidden items-center gap-3 sm:flex">
            <Meta className="text-limestone/45">Case Study</Meta>
            <span className="h-px w-8 bg-limestone/25" />
            <Meta className="text-brass">
              {project.index} / 08
            </Meta>
          </div>
        </div>

        {/* hero content */}
        <motion.div
          style={{ y: heroTextY, opacity: heroOpacity }}
          className="relative z-10 mx-auto w-full max-w-[1920px] px-5 pb-12 md:px-8 md:pb-16 lg:px-12"
        >
          <Reveal>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-brass/50 bg-brass/10 px-3.5 py-2 font-sans text-[8.5px] font-semibold uppercase tracking-[0.18em] text-brass backdrop-blur-md">
                {project.category}
              </span>
              <span className="h-px w-9 bg-limestone/25" />
              <Meta className="text-limestone/65">
                {project.location} · {project.year}
              </Meta>
            </div>
          </Reveal>

          <h1 className="mt-6 max-w-[1300px] font-display text-[clamp(3.4rem,9.2vw,9.4rem)] font-light leading-[0.84] tracking-[-0.042em] text-limestone">
            <LineReveal
              lines={[
                project.title.includes(' ') ? (
                  <>
                    {project.title.split(' ').slice(0, -1).join(' ')}{' '}
                    <span className="italic text-brass">{project.title.split(' ').slice(-1)[0]}</span>
                  </>
                ) : (
                  <span className="italic text-brass">{project.title}</span>
                ),
              ]}
            />
          </h1>

          <div className="mt-7 grid grid-cols-12 items-end gap-x-5 gap-y-6">
            <Reveal delay={0.1} className="col-span-12 md:col-span-7 lg:col-span-6">
              <p className="max-w-[560px] font-sans text-[13px] font-light leading-[1.85] text-limestone/72">
                {project.subtitle}
              </p>
            </Reveal>
            <Reveal delay={0.16} className="col-span-12 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
              <div className="ml-auto flex max-w-[380px] items-center justify-end gap-6 text-right">
                <div>
                  <span className="block font-sans text-[8.5px] font-medium uppercase tracking-[0.2em] text-limestone/40">
                    Scrolled to
                  </span>
                  <span className="mt-1 block font-display text-[20px] font-light italic leading-none text-limestone/85">
                    Blueprint, volume &amp; light
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </motion.div>

        <div className="pointer-events-none absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 md:block">
          <span className="font-sans text-[8.5px] font-medium uppercase tracking-[0.3em] text-limestone/40">
            Scroll to unfold
          </span>
        </div>
      </section>

      {/* ── Specs bar ────────────────────────────────────────────────── */}
      <section
        data-nav-theme="light"
        aria-label="Project specifications"
        className="relative border-b border-ink/[0.08] bg-limestone text-ink"
      >
        <div className="mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-2 divide-ink/[0.08] md:grid-cols-4 md:divide-x">
            {[
              { label: 'Location', value: project.location, note: 'Site' },
              {
                label: `Area · ${project.areaUnit ?? 'Sq. Ft.'}`,
                value: project.area,
                note: project.areaUnit ? 'Atelier' : 'Built-up',
              },
              { label: 'Year', value: project.year, note: 'Completion' },
              { label: 'Lead Architect', value: project.leadArchitect, note: 'Partner in charge' },
            ].map((s, i) => (
              <Reveal key={s.label} delay={i * 0.06} className={i < 2 ? 'border-b border-ink/[0.08] md:border-b-0' : ''}>
                <div className="flex h-full flex-col gap-3 px-1 py-7 md:px-7 md:py-9 md:first:pl-0">
                  <div className="flex items-center justify-between gap-3">
                    <Meta className="text-ink/40">{s.label}</Meta>
                    <span className="font-sans text-[8px] font-semibold tracking-[0.14em] text-brass">
                      0{i + 1}
                    </span>
                  </div>
                  <span className="font-display text-[clamp(1.5rem,2.3vw,2.25rem)] font-light leading-[1.05] tracking-[-0.025em] text-ink">
                    {s.value}
                  </span>
                  <span className="font-sans text-[8.5px] font-medium uppercase tracking-[0.18em] text-ink/35">
                    {s.note}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Narrative ────────────────────────────────────────────────── */}
      <section data-nav-theme="light" aria-label="The commission" className="relative bg-limestone py-24 text-ink md:py-32 lg:py-40">
        <div className="mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <Reveal>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/[0.08] pb-6">
              <IndexTag index="01" label="The Commission — Brief & Response" />
              <Meta className="text-ink/40">
                Sheet A—{project.index} · Rev. {project.year}
              </Meta>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-12 gap-x-5 gap-y-12 md:mt-16">
            <div className="col-span-12 lg:col-span-5">
              <Reveal>
                <p className="font-display text-[clamp(1.9rem,3.1vw,3.1rem)] font-light leading-[1.14] tracking-[-0.026em] text-ink">
                  {project.intro}
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ink/[0.08] pt-7">
                  {project.details.map((d) => (
                    <div key={d.label}>
                      <Meta className="text-ink/40">{d.label}</Meta>
                      <p className="mt-2 font-display text-[19px] font-light leading-[1.25] tracking-[-0.01em] text-ink/85">
                        {d.value}
                      </p>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <div className="col-span-12 lg:col-span-6 lg:col-start-7">
              <div className="space-y-7">
                {project.narrative.map((para, i) => (
                  <Reveal key={i} delay={i * 0.08}>
                    <div className="flex gap-6">
                      <span className="mt-1.5 shrink-0 font-sans text-[9px] font-semibold tracking-[0.16em] text-brass">
                        ¶0{i + 1}
                      </span>
                      <p className="max-w-[630px] font-sans text-[13.5px] font-light leading-[2] text-ink/68">
                        {para}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>

              {/* Palette */}
              <Reveal delay={0.12}>
                <div className="mt-12 border-t border-ink/[0.08] pt-8">
                  <div className="flex items-center justify-between gap-4">
                    <Meta className="text-ink/45">Material Palette</Meta>
                    <Meta className="text-ink/35">05 tones</Meta>
                  </div>
                  <div className="mt-5 grid grid-cols-5 gap-3">
                    {project.palette.map((c) => (
                      <div key={c.hex} className="group">
                        <div
                          className="aspect-square w-full rounded-[14px] shadow-[inset_0_0_0_1px_rgba(18,18,17,0.08)] transition-transform duration-700 ease-silk group-hover:-translate-y-1.5"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span className="mt-3 block font-sans text-[8.5px] font-semibold uppercase leading-[1.5] tracking-[0.14em] text-ink/65">
                          {c.name}
                        </span>
                        <span className="mt-0.5 block font-sans text-[8px] font-light uppercase tracking-[0.14em] text-ink/35">
                          {c.hex}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-7 flex flex-wrap gap-2">
                    {project.materials.map((m) => (
                      <span
                        key={m}
                        className="rounded-full border border-ink/12 px-3.5 py-2 font-sans text-[8.5px] font-medium uppercase tracking-[0.16em] text-ink/60"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── Axonometric 3D viewer ────────────────────────────────────── */}
      <section
        data-nav-theme="dark"
        aria-label={`Interactive 3D axonometric cutaway of ${project.title}`}
        className="relative overflow-hidden bg-[#15130f] py-20 text-limestone md:py-28"
      >
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-45" />
        <div
          className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-1000"
          style={{
            background:
              mode === 'day'
                ? 'radial-gradient(ellipse 65% 60% at 62% 42%, rgba(255,226,180,0.13), transparent 66%)'
                : 'radial-gradient(ellipse 65% 60% at 62% 42%, rgba(255,168,92,0.14), transparent 60%), linear-gradient(180deg, #131110 0%, #0e0c0a 100%)',
          }}
        />

        <div className="relative mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <IndexTag dark index="02" label="Axonometric Cutaway — Live 3D Study" />
              <h2 className="mt-5 font-display text-[clamp(2.5rem,5vw,5rem)] font-light leading-[0.93] tracking-[-0.032em] text-limestone">
                The plan, <span className="italic text-brass">lifted into volume.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="max-w-[360px] font-sans text-[12px] font-light leading-[1.85] text-limestone/55">
                A project-specific cutaway model drawn from our working drawings. Orbit with a drag, zoom with the
                scroll wheel, and switch between daylight and evening to watch the rooms change character.
              </p>
            </Reveal>
          </div>

          {/* Viewer frame */}
          <Reveal delay={0.1}>
            <div
              ref={axoRef}
              className="relative mt-10 overflow-hidden rounded-[26px] border border-limestone/12 bg-[#e9e2d6] shadow-[0_60px_140px_-50px_rgba(0,0,0,0.85)] md:mt-14"
            >
              <div className="relative h-[62vh] min-h-[430px] w-full md:h-[72vh] md:max-h-[780px]">
                <AxonometricScene project={project} mode={mode} active={axoInView} resetSignal={resetSignal} />
              </div>

              {/* overlay chrome */}
              <div className="pointer-events-none absolute inset-0">
                {/* top-left plate */}
                <div
                  className={`absolute left-4 top-4 rounded-2xl border px-4 py-3 backdrop-blur-xl transition-colors duration-700 md:left-6 md:top-6 ${
                    mode === 'day'
                      ? 'border-ink/10 bg-limestone/65 text-ink'
                      : 'border-limestone/15 bg-ink/50 text-limestone'
                  }`}
                >
                  <span className="block font-sans text-[8px] font-semibold uppercase tracking-[0.2em] opacity-55">
                    Drawing {project.index} · Axonometric
                  </span>
                  <span className="mt-1 block font-display text-[20px] font-light italic leading-none">
                    {project.title}
                  </span>
                </div>

                {/* top-right: segmented day / evening */}
                <div
                  className={`pointer-events-auto absolute right-4 top-4 flex items-center rounded-full border p-1 backdrop-blur-xl transition-colors duration-700 md:right-6 md:top-6 ${
                    mode === 'day' ? 'border-ink/10 bg-limestone/65' : 'border-limestone/15 bg-ink/50'
                  }`}
                  role="group"
                  aria-label="Lighting mode"
                >
                  {(
                    [
                      { id: 'day', label: 'Daylight', icon: 'sun' },
                      { id: 'evening', label: 'Evening', icon: 'moon' },
                    ] as { id: LightingMode; label: string; icon: 'sun' | 'moon' }[]
                  ).map((m) => {
                    const active = mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={active}
                        data-cursor="link"
                        onClick={() => setMode(m.id)}
                        className={`flex items-center gap-2 rounded-full px-4 py-2.5 font-sans text-[8.5px] font-semibold uppercase tracking-[0.16em] transition-all duration-500 ease-silk ${
                          active
                            ? mode === 'day'
                              ? 'bg-ink text-limestone'
                              : 'bg-brass text-ink'
                            : mode === 'day'
                              ? 'text-ink/55 hover:text-ink'
                              : 'text-limestone/55 hover:text-limestone'
                        }`}
                      >
                        {m.icon === 'sun' ? (
                          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                            <circle cx="6" cy="6" r="2.3" stroke="currentColor" strokeWidth="1" />
                            <path d="M6 0.6v1.6M6 9.8v1.6M0.6 6h1.6M9.8 6h1.6M2.2 2.2l1.1 1.1M8.7 8.7l1.1 1.1M9.8 2.2L8.7 3.3M3.3 8.7L2.2 9.8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                          </svg>
                        ) : (
                          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                            <path d="M9.8 7.2A4.6 4.6 0 0 1 4.8 2.2a4.6 4.6 0 1 0 5 5Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                          </svg>
                        )}
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                {/* bottom-left: interaction hints */}
                <div
                  className={`absolute bottom-4 left-4 hidden items-center gap-4 rounded-full border px-4 py-2.5 backdrop-blur-xl transition-colors duration-700 sm:flex md:bottom-6 md:left-6 ${
                    mode === 'day'
                      ? 'border-ink/10 bg-limestone/60 text-ink/65'
                      : 'border-limestone/15 bg-ink/50 text-limestone/65'
                  }`}
                >
                  <span className="flex items-center gap-2 font-sans text-[8px] font-semibold uppercase tracking-[0.16em]">
                    <span className="h-1.5 w-1.5 rounded-full bg-brass" />
                    Drag to orbit
                  </span>
                  <span className="h-3 w-px bg-current opacity-25" />
                  <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.16em]">Scroll to zoom</span>
                </div>

                {/* bottom-right: reset + spaces readout */}
                <div className="pointer-events-auto absolute bottom-4 right-4 flex items-center gap-2 md:bottom-6 md:right-6">
                  <div
                    className={`mr-1 hidden items-center gap-2.5 rounded-full border px-4 py-2.5 backdrop-blur-xl transition-colors duration-700 lg:flex ${
                      mode === 'day'
                        ? 'border-ink/10 bg-limestone/60 text-ink/70'
                        : 'border-limestone/15 bg-ink/50 text-limestone/70'
                    }`}
                  >
                    {project.spaces.map((s, i) => (
                      <span key={s.label} className="flex items-center gap-2.5 font-sans text-[8px] font-semibold uppercase tracking-[0.16em]">
                        {i > 0 && <span className="h-3 w-px bg-current opacity-25" />}
                        {s.label}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setResetSignal((n) => n + 1)}
                    data-cursor="link"
                    className={`flex items-center gap-2 rounded-full border px-4 py-2.5 font-sans text-[8px] font-semibold uppercase tracking-[0.16em] backdrop-blur-xl transition-all duration-500 ease-silk ${
                      mode === 'day'
                        ? 'border-ink/10 bg-limestone/60 text-ink/70 hover:bg-ink hover:text-limestone'
                        : 'border-limestone/15 bg-ink/50 text-limestone/70 hover:bg-brass hover:text-ink'
                    }`}
                  >
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M10.4 6a4.4 4.4 0 1 1-1.3-3.1M10.4 1.4v2.4H8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Reset view
                  </button>
                </div>
              </div>

              {/* corner registration ticks */}
              <span className="pointer-events-none absolute left-3 top-1/2 h-8 w-px -translate-y-1/2 bg-current opacity-15" />
              <span className="pointer-events-none absolute right-3 top-1/2 h-8 w-px -translate-y-1/2 bg-current opacity-15" />
            </div>
          </Reveal>

          {/* Spaces legends under the viewer */}
          <div className="mt-12 grid grid-cols-1 gap-x-5 gap-y-10 md:mt-16 md:grid-cols-2">
            {project.spaces.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08}>
                <div className="flex items-start gap-6 border-t border-limestone/12 pt-7">
                  <span className="font-display text-[46px] font-light leading-[0.8] tracking-[-0.03em] text-brass/80">
                    0{i + 1}
                  </span>
                  <div>
                    <Meta className="text-brass/85">{s.label}</Meta>
                    <h3 className="mt-3 font-display text-[clamp(1.6rem,2.3vw,2.1rem)] font-light leading-[1.08] tracking-[-0.02em] text-limestone">
                      {s.title}
                    </h3>
                    <p className="mt-3 max-w-[460px] font-sans text-[12px] font-light leading-[1.85] text-limestone/58">
                      {s.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Before / after curtain ───────────────────────────────────── */}
      <section data-nav-theme="light" aria-label="Raw shell to finished interior" className="relative bg-limestone py-24 text-ink md:py-32">
        <div className="mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-12 items-end gap-x-5 gap-y-6">
            <div className="col-span-12 lg:col-span-7">
              <Reveal>
                <IndexTag index="03" label="Transformation — Bare Shell to Finished Room" />
                <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,5rem)] font-light leading-[0.93] tracking-[-0.032em]">
                  From bare brick
                  <br />
                  to <span className="italic text-[#96744a]">finished light.</span>
                </h2>
              </Reveal>
            </div>
            <div className="col-span-12 lg:col-span-4 lg:col-start-9">
              <Reveal delay={0.08}>
                <p className="max-w-[360px] font-sans text-[12.5px] font-light leading-[1.9] text-ink/60">
                  Every commission passes through the same honest threshold: a measured shell of brick, screed and
                  conduit. Drag the brass curtain to see how {project.title} crossed it.
                </p>
              </Reveal>
            </div>
          </div>

          <div className="mt-12 md:mt-16">
            <BeforeAfter
              before={project.beforeImage}
              after={project.heroImage}
              alt={`${project.title}, ${project.location}`}
            />
          </div>
        </div>
      </section>

      {/* ── Gallery + quote ──────────────────────────────────────────── */}
      <section data-nav-theme="light" aria-label="Details and rooms" className="relative bg-[#ECE6DB] pb-24 pt-4 text-ink md:pb-32">
        <div className="mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-12 items-end gap-x-5 gap-y-14">
            {project.gallery.slice(0, 2).map((src, i) => (
              <Reveal
                key={src}
                delay={i * 0.1}
                className={`col-span-12 ${i === 0 ? 'md:col-span-7' : 'md:col-span-5'}`}
              >
                <div
                  className={`group relative overflow-hidden rounded-[22px] bg-travertine shadow-editorial ${
                    i === 0 ? 'aspect-[4/3]' : 'aspect-[4/5] md:mt-20'
                  }`}
                >
                  <ShaderImage
                    src={src}
                    alt={`${project.title} — interior detail ${i + 1}`}
                    className="h-full w-full"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
                  <div className="pointer-events-none absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
                    <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-limestone/85">
                      Plate {String(i + 1).padStart(2, '0')} — {project.location.split(',')[0]}
                    </span>
                    <span className="rounded-full border border-limestone/25 bg-ink/35 px-3 py-1.5 font-sans text-[8px] font-medium uppercase tracking-[0.16em] text-limestone/80 backdrop-blur-md">
                      Hover to bend the light
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Quote */}
          <Reveal>
            <figure className="mx-auto mt-24 max-w-[1120px] text-center md:mt-32">
              <span aria-hidden="true" className="block font-display text-[84px] font-light italic leading-[0.4] text-brass md:text-[110px]">
                “
              </span>
              <blockquote className="mt-8 font-display text-[clamp(2rem,4.2vw,4.2rem)] font-light italic leading-[1.16] tracking-[-0.026em] text-ink">
                {project.quote.text}
              </blockquote>
              <figcaption className="mt-8 flex items-center justify-center gap-4">
                <span className="h-px w-10 bg-ink/20" />
                <Meta className="text-ink/50">{project.quote.author}</Meta>
                <span className="h-px w-10 bg-ink/20" />
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ── Next project ─────────────────────────────────────────────── */}
      <section data-nav-theme="dark" aria-label={`Next commission — ${next.title}`} className="relative overflow-hidden bg-espresso text-limestone">
        <div className="group relative h-[78svh] min-h-[520px] w-full overflow-hidden">
          {/* Full-bleed click target sits beneath the copy layer */}
          <Link
            to={`/portfolio/${next.slug}`}
            data-cursor="VIEW CASE"
            aria-label={`Next commission — ${next.title}`}
            className="absolute inset-0 z-10 block"
          >
            <img
              src={next.heroImage}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="img-warm absolute inset-0 h-full w-full object-cover opacity-55 transition-all duration-[1800ms] ease-silk group-hover:scale-[1.05] group-hover:opacity-70"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-[#0c0b09] via-[#0c0b09]/55 to-[#0c0b09]/35" />
            <span className="absolute inset-0 blueprint-grid opacity-30" />
          </Link>

          <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-[1920px] flex-col justify-between px-5 py-12 md:px-8 md:py-16 lg:px-12">
            <div className="flex items-center justify-between gap-4">
              <Meta className="text-limestone/50">Next Commission</Meta>
              <Meta className="text-brass">
                {next.index} / 08 · {next.category}
              </Meta>
            </div>

            <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
              <div>
                <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.2em] text-brass">
                  {next.location} · {next.year}
                </span>
                <h2 className="mt-4 font-display text-[clamp(3rem,7.6vw,7.8rem)] font-light leading-[0.86] tracking-[-0.04em] text-limestone transition-transform duration-700 ease-silk group-hover:translate-x-2">
                  {next.title}
                </h2>
                <p className="mt-5 max-w-[480px] font-sans text-[12.5px] font-light leading-[1.85] text-limestone/60">
                  {next.subtitle}
                </p>
              </div>
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-limestone/30 bg-limestone/5 backdrop-blur-md transition-all duration-700 ease-silk group-hover:scale-110 group-hover:border-brass group-hover:bg-brass group-hover:text-ink md:h-20 md:w-20">
                <ArrowUpRight size={24} className="transition-transform duration-700 ease-silk group-hover:translate-x-1 group-hover:-translate-y-1" />
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-limestone/12 pt-6">
              <span className="font-display text-[22px] font-light italic text-limestone/70">
                Or return to the full index
              </span>
              <span className="pointer-events-auto">
                <PillButton to="/portfolio" variant="outline-light" cursor="EXPLORE">
                  View All Works
                </PillButton>
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
