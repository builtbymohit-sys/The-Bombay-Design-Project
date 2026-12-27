import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  IndexTag,
  LineReveal,
  Meta,
  PillButton,
  PlusMark,
  Reveal,
  SpiralSeal,
} from '../components/ui';
import { usePageMeta } from '../lib/hooks';

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];

const FOUNDERS = [
  {
    id: 'kabir',
    index: '01',
    name: 'Kabir Mehra',
    role: 'Founding Partner — Architecture & Design Direction',
    place: 'Bombay · Cambridge',
    bw: '/images/final/partner-kabir-bw.webp',
    color: '/images/final/partner-kabir.webp',
    bio: 'Trained as an architect between Bombay and Cambridge, Kabir spent a decade shaping hotels and private houses before co-founding the studio in 2009. He draws the first section by hand, then argues with it until the light agrees.',
    quote: 'A room should feel inevitable — as if it could not have been arranged any other way.',
    facts: [
      ['20 yrs', 'In practice'],
      ['48', 'Commissions delivered'],
      ['4', 'Phases led personally'],
    ],
  },
  {
    id: 'ira',
    index: '02',
    name: 'Ira Sethna',
    role: 'Founding Partner — Interiors, Material & Atelier',
    place: 'Bombay · Kortrijk',
    bw: '/images/final/partner-ira-bw.webp',
    color: '/images/final/partner-ira.webp',
    bio: 'Ira leads the material library and the millwork atelier, travelling the stone and textile belts from Tivoli to Jaipur every year. She believes a finish is not chosen for a photograph but for how it will look in the fifteenth year.',
    quote: 'Tactility is a kind of honesty. You should be able to read a material with your eyes closed.',
    facts: [
      ['5', 'Signature materials'],
      ['6', 'Countries sourced'],
      ['1 yr', 'Aftercare promised'],
    ],
  },
];

const TIMELINE = [
  {
    year: '2009',
    title: 'A flat in Kalaghoda',
    kicker: 'The studio opens with two desks',
    image: '/images/final/extra-sage-salon.webp',
    body: 'Kabir and Ira sign their first lease above a bookstore on Rampart Row, with one drafting board, a borrowed lathe and a rule that every project would be drawn by a partner.',
  },
  {
    year: '2012',
    title: 'The first private residence',
    kicker: 'A sea-facing flat at Malabar Hill',
    image: '/images/final/extra-stair-house.webp',
    body: 'The commission that shaped our model: architecture, joinery, sourcing and styling under one hand. It is still lived in by the same family, and still serviced by us.',
  },
  {
    year: '2015',
    title: 'The Atelier opens its doors',
    kicker: 'Joinery brought in-house',
    image: '/images/final/extra-brass-lamp.webp',
    body: 'We set up our own millwork workshop on the edge of the city, bringing pattern-making, brass-spinning and finishing under direct studio control.',
  },
  {
    year: '2018',
    title: 'Noor Bagh Retreat',
    kicker: 'The first landscape retreat',
    image: '/images/final/noor-bagh.webp',
    body: 'A walled garden house in Udaipur completed from first sketch to first monsoon. It taught us to design rooms around water, shade and seasonal light.',
  },
  {
    year: '2021',
    title: 'Four continents, one library',
    kicker: 'Tivoli · Kyoto · Kortrijk · Jaipur',
    image: '/images/final/extra-desert-resort.webp',
    body: 'The Material Atelier formalises direct relationships with family quarries and mills — five signature surfaces, each traceable to a single source and batch.',
  },
  {
    year: '2023',
    title: 'The digital twin practice',
    kicker: 'Photoreal 3D becomes standard',
    image: '/images/final/extra-noir-kitchen.webp',
    body: 'Every commission is now built first as a measured digital twin, letting clients walk the rooms, move the sun and approve materials in true light before construction.',
  },
  {
    year: '2026',
    title: 'Six rooms a year, and no more',
    kicker: 'Forty-eight commissions delivered',
    image: '/images/final/extra-moody-lounge.webp',
    body: 'We remain deliberately small. A founding partner leads every project, a single director carries it through site, and one team returns after handover to keep it cared for.',
  },
];

const PRINCIPLES = [
  {
    no: 'I',
    title: 'Light first',
    body: 'We study a site’s sun, shade and views for weeks before drawing a wall. Every opening is placed for the hour you will love it most.',
  },
  {
    no: 'II',
    title: 'Proportion over scale',
    body: 'Luxury is not how much room you have, but how exactly the height, width and threshold of it agree with the human body.',
  },
  {
    no: 'III',
    title: 'Materials that age',
    body: 'We favour stone, timber, lime, linen and unlacquered brass — surfaces that record a life, rather than resist it.',
  },
  {
    no: 'IV',
    title: 'One accountable hand',
    body: 'No handoffs, no anonymous teams. The partner who drew your first sketch signs off your final placement.',
  },
];

const AWARDS = [
  { year: '2026', title: 'AD100 India', note: 'Most Influential Designers of the Year', pub: 'Architectural Digest', featured: true },
  { year: '2025', title: 'Best Bespoke Interior', note: 'Noor Bagh Retreat — Citation', pub: 'Wallpaper* Design Awards', featured: true },
  { year: '2024', title: 'Interior of the Year', note: 'Girgaon Sky Residence', pub: 'Elle Decor India', featured: true },
  { year: '2024', title: 'Residential Interior, Longlist', note: 'The Arched House', pub: 'Dezeen Awards', featured: false },
  { year: '2023', title: 'The Quiet Powerhouses', note: 'Profile — Indian Design Special', pub: 'Monocle', featured: false },
  { year: '2023', title: 'Material Innovation', note: 'Honourable Mention — The Atelier', pub: 'Frame Awards', featured: false },
  { year: '2022', title: 'Residential Interiors — Gold', note: 'Villa Aurelia', pub: 'IIID Anchor Awards', featured: false },
  { year: '2021', title: 'The A-List — Material Masters', note: 'Annual crafts supplement', pub: 'Wallpaper*', featured: false },
  { year: '2020', title: 'Cover Feature', note: '“Homes that hold their silence”', pub: 'AD Great Indian Homes', featured: false },
  { year: '2019', title: 'Best Use of Natural Light', note: 'The Connaught Salon', pub: 'Elle Decor India', featured: false },
];

const PRESS_MARQUEE = [
  'Architectural Digest',
  'Wallpaper*',
  'Elle Decor',
  'Dezeen',
  'Monocle',
  'Frame',
  'AD100 India',
  'IIID Awards',
];

export default function Studio() {
  usePageMeta(
    'Studio & Heritage — An Architectural Practice Measured in Patience',
    'Founded in Mumbai in 2009 by Ar. Kabir Mehra and Ar. Ira Sethna, The Bombay Design Project is a deliberately small atelier of architecture, interiors, joinery and curation. Explore our story, people, timeline and publications.',
  );

  const [era, setEra] = useState(TIMELINE.length - 1);
  const activeEra = TIMELINE[era];

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section
        data-nav-theme="dark"
        aria-label="The Studio — introduction"
        className="relative flex min-h-[92svh] flex-col justify-end overflow-hidden bg-espresso pb-12 pt-40 text-limestone md:pb-16"
      >
        <img
          src="/images/final/extra-sage-salon.webp"
          alt=""
          aria-hidden="true"
          className="img-warm absolute inset-0 h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0b09] via-[#0c0b09]/72 to-[#0c0b09]/35" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_20%,rgba(184,151,104,0.22),transparent_55%)]" />
        <div className="absolute inset-0 blueprint-grid opacity-35" />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-[92px] hidden select-none font-display text-[15vw] font-light italic leading-none tracking-[-0.05em] text-stroke-light opacity-45 lg:block"
        >
          Studio
        </span>

        <div className="relative mx-auto w-full max-w-[1920px] px-5 md:px-8 lg:px-12">
          <Reveal>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <IndexTag dark index="04" label="Studio & Heritage — The Monograph" />
              <Meta className="text-limestone/40">Est. 2009 · Kalaghoda, Bombay</Meta>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-12 items-end gap-x-5 gap-y-8">
            <div className="col-span-12 lg:col-span-9">
              <h1 className="font-display text-[clamp(3.5rem,9vw,9.2rem)] font-light leading-[0.83] tracking-[-0.042em] text-limestone">
                <LineReveal
                  lines={[
                    <>An architectural practice</>,
                    <>
                      measured in <span className="italic text-brass">patience.</span>
                    </>,
                  ]}
                />
              </h1>
            </div>
            <div className="col-span-12 lg:col-span-3">
              <Reveal delay={0.2}>
                <p className="max-w-[300px] font-sans text-[12px] font-light leading-[1.9] text-limestone/60 lg:ml-auto">
                  Seventeen years, forty-eight homes, two founding partners and a single conviction — that
                  rooms shape the people who live in them.
                </p>
                <div className="mt-5 flex items-center gap-3 font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-brass lg:justify-end">
                  <span className="h-px w-8 bg-brass/60" />
                  Scroll to read the monograph
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── Chapter 01 — The story ──────────────────────────────────── */}
      <section
        data-nav-theme="light"
        aria-label="The studio story"
        className="relative bg-limestone py-24 text-ink md:py-32 lg:py-40"
      >
        <div className="mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-12 gap-x-5 gap-y-12">
            <div className="col-span-12 lg:col-span-4">
              <Reveal>
                <IndexTag index="01" label="The Story — How We Began" />
                <h2 className="mt-7 font-display text-[clamp(2.4rem,4vw,4.1rem)] font-light leading-[0.95] tracking-[-0.03em]">
                  Begun above a
                  <br />
                  bookshop, with one
                  <br />
                  <span className="italic text-[#96744a]">borrowed lathe.</span>
                </h2>
                <div className="mt-9 hidden lg:block">
                  <SpiralSeal className="h-[104px] w-[104px] opacity-50" />
                </div>
              </Reveal>
            </div>

            <div className="col-span-12 lg:col-span-5 lg:col-start-6">
              <Reveal delay={0.08}>
                <p className="font-display text-[clamp(1.5rem,2.1vw,2rem)] font-light leading-[1.35] tracking-[-0.015em] text-ink/85">
                  The Bombay Design Project was founded in 2009 by architect Kabir Mehra and interior designer
                  Ira Sethna, on the belief that a home is not decorated but{' '}
                  <span className="italic text-[#96744a]">composed</span> — in light, proportion, and things
                  made slowly by hand.
                </p>
                <div className="mt-8 space-y-5 font-sans text-[13px] font-light leading-[1.95] text-ink/62">
                  <p>
                    We are deliberately small. A founding partner leads every commission; a single project
                    director carries it from first measurement to the day the keys change hands. Because
                    nothing is passed between strangers, nothing is diluted between the drawing and the room.
                  </p>
                  <p>
                    Our work has taken us from sea-facing apartments on Malabar Hill to courtyard houses in
                    Udaipur and penthouses on the Worli sea-face. What binds them is not a style but a method:
                    measure honestly, draw patiently, choose materials that improve with age, and finish what
                    you begin.
                  </p>
                  <p>
                    We accept a maximum of six new commissions each year. It is the only way we know to give
                    each home the unhurried attention it asks for.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.12}>
                <div className="mt-12 grid grid-cols-3 gap-5 border-t border-ink/10 pt-7">
                  {[
                    ['17', 'Years in practice'],
                    ['48', 'Homes delivered'],
                    ['06', 'Commissions a year'],
                  ].map(([n, l]) => (
                    <div key={l}>
                      <span className="block font-display text-[clamp(2.6rem,4vw,3.8rem)] font-light leading-[0.8] tracking-[-0.03em] text-ink">
                        {n}
                      </span>
                      <span className="mt-3 block max-w-[110px] font-sans text-[8.5px] font-medium uppercase leading-[1.6] tracking-[0.18em] text-ink/45">
                        {l}
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <div className="col-span-12 lg:col-span-2 lg:col-start-11">
              <Reveal delay={0.16}>
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-[22px]">
                    <img
                      src="/images/final/extra-atelier-stool.webp"
                      alt="An atelier stool in travertine and brass at the Mumbai studio"
                      className="img-warm aspect-[3/4] w-full object-cover transition-transform duration-[1400ms] ease-silk hover:scale-[1.04]"
                    />
                  </div>
                  <Meta className="block text-ink/35">Fig. 01 — Atelier stool, travertine &amp; brass</Meta>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pull-quote (dark) ───────────────────────────────────────── */}
      <section
        data-nav-theme="dark"
        aria-label="Studio philosophy in one sentence"
        className="relative overflow-hidden bg-espresso py-24 text-limestone md:py-36"
      >
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-30" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brass/[0.07] blur-[110px]" />
        <div className="relative mx-auto max-w-[1320px] px-5 text-center md:px-8">
          <Reveal>
            <Meta className="text-brass">[ House Belief — No. 01 ]</Meta>
            <blockquote className="mt-8 font-display text-[clamp(2.3rem,5.2vw,5.2rem)] font-light leading-[1.05] tracking-[-0.032em] text-limestone/92">
              “Luxury is not more.
              <br />
              It is <span className="italic text-brass">exactly enough</span>,
              <br />
              in the right light.”
            </blockquote>
            <div className="mt-9 flex items-center justify-center gap-4">
              <span className="h-px w-10 bg-brass/50" />
              <Meta className="text-limestone/45">Kabir Mehra &amp; Ira Sethna · Founding Partners</Meta>
              <span className="h-px w-10 bg-brass/50" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Founders ────────────────────────────────────────────────── */}
      <section
        data-nav-theme="light"
        aria-label="The founding partners"
        className="relative bg-limestone py-24 text-ink md:py-32 lg:py-40"
      >
        <div className="mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-12 items-end gap-x-5 gap-y-6">
            <div className="col-span-12 lg:col-span-8">
              <Reveal>
                <IndexTag index="02" label="The Partners — Two Hands, One Table" />
                <h2 className="mt-7 font-display text-[clamp(2.8rem,5.6vw,5.6rem)] font-light leading-[0.9] tracking-[-0.034em]">
                  Drawn by the people
                  <br />
                  <span className="italic text-[#96744a]">who sign it.</span>
                </h2>
              </Reveal>
            </div>
            <div className="col-span-12 lg:col-span-4">
              <Reveal delay={0.08}>
                <p className="max-w-[340px] font-sans text-[12.5px] font-light leading-[1.9] text-ink/58 lg:ml-auto">
                  Hover a portrait, and the room warms. Every commission is led personally by one of our two
                  founding partners, from the first measured line to the final placement.
                </p>
              </Reveal>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-12 gap-x-5 gap-y-20 md:mt-20">
            {FOUNDERS.map((f, i) => (
              <article
                key={f.id}
                className={`col-span-12 md:col-span-6 ${
                  i === 0 ? 'lg:col-span-5' : 'lg:col-span-5 lg:col-start-8 lg:mt-44'
                }`}
              >
                <Reveal delay={i * 0.08}>
                  <div className="group relative">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-ink/5 shadow-editorial">
                      <img
                        src={f.bw}
                        alt={`Portrait of ${f.name}`}
                        className="absolute inset-0 h-full w-full object-cover object-[50%_22%]"
                      />
                      <img
                        src={f.color}
                        alt=""
                        aria-hidden="true"
                        className="img-warm absolute inset-0 h-full w-full object-cover object-[50%_22%] opacity-0 transition-opacity duration-[1100ms] ease-silk group-hover:opacity-100"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent opacity-70" />

                      <span className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-limestone/40 bg-ink/25 font-sans text-[9px] font-semibold tracking-[0.14em] text-limestone backdrop-blur-md">
                        {f.index}
                      </span>
                      <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 md:inset-x-7 md:bottom-7">
                        <div>
                          <span className="block font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-brass">
                            {f.place}
                          </span>
                          <h3 className="mt-2 font-display text-[clamp(2.2rem,3.4vw,3.1rem)] font-light leading-[0.92] tracking-[-0.026em] text-limestone">
                            {f.name}
                          </h3>
                        </div>
                        <span className="hidden items-center gap-2 rounded-full border border-limestone/25 bg-ink/25 px-3.5 py-2 font-sans text-[8px] font-semibold uppercase tracking-[0.18em] text-limestone/75 backdrop-blur-md sm:inline-flex">
                          <PlusMark size={8} />
                          In colour
                        </span>
                      </div>
                    </div>

                    <div className="mt-7 flex items-center justify-between gap-4 border-b border-ink/10 pb-5">
                      <Meta className="text-[#96744a]">{f.role}</Meta>
                    </div>

                    <p className="mt-6 max-w-[500px] font-sans text-[13px] font-light leading-[1.95] text-ink/62">
                      {f.bio}
                    </p>

                    <blockquote className="mt-7 max-w-[480px] border-l border-brass pl-5 font-display text-[clamp(1.35rem,1.9vw,1.75rem)] font-light italic leading-[1.35] tracking-[-0.012em] text-ink/82">
                      “{f.quote}”
                    </blockquote>

                    <div className="mt-8 grid max-w-[460px] grid-cols-3 gap-4 border-t border-ink/[0.08] pt-5">
                      {f.facts.map(([n, l]) => (
                        <div key={l}>
                          <span className="block font-display text-[27px] font-light leading-none tracking-[-0.02em] text-ink">
                            {n}
                          </span>
                          <span className="mt-2 block font-sans text-[8px] font-medium uppercase leading-[1.5] tracking-[0.16em] text-ink/40">
                            {l}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Values ──────────────────────────────────────────────────── */}
      <section
        data-nav-theme="light"
        aria-label="Our four principles"
        className="relative overflow-hidden border-y border-ink/[0.06] bg-[#EAE4D8] py-24 text-ink md:py-32"
      >
        <div className="pointer-events-none absolute inset-0 blueprint-grid-ink opacity-70" />
        <div className="relative mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-12 items-end gap-x-5 gap-y-6">
            <div className="col-span-12 lg:col-span-7">
              <Reveal>
                <IndexTag index="03" label="The Four Principles — What Never Changes" />
                <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,5rem)] font-light leading-[0.92] tracking-[-0.032em]">
                  Four rules we
                  <br />
                  <span className="italic text-[#96744a]">do not bend.</span>
                </h2>
              </Reveal>
            </div>
            <div className="col-span-12 lg:col-span-4 lg:col-start-9">
              <Reveal delay={0.08}>
                <p className="max-w-[340px] font-sans text-[12.5px] font-light leading-[1.9] text-ink/58">
                  Styles may move with the decade. These four principles have guided every drawing that has
                  left the studio since 2009.
                </p>
              </Reveal>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-[26px] border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((p, i) => (
              <Reveal key={p.no} delay={i * 0.06}>
                <div className="group relative flex h-full min-h-[300px] flex-col justify-between bg-[#EFEAE0] p-7 transition-colors duration-700 ease-silk hover:bg-ink md:p-8">
                  <div className="flex items-start justify-between">
                    <span className="font-display text-[42px] font-light leading-none tracking-[-0.02em] text-[#96744a] transition-colors duration-700 group-hover:text-brass">
                      {p.no}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 text-ink/40 transition-all duration-700 group-hover:rotate-90 group-hover:border-brass/40 group-hover:text-brass">
                      <PlusMark size={10} />
                    </span>
                  </div>
                  <div className="mt-14">
                    <h3 className="font-display text-[clamp(1.6rem,2.2vw,2.05rem)] font-light leading-[1.05] tracking-[-0.02em] transition-colors duration-700 group-hover:text-limestone">
                      {p.title}
                    </h3>
                    <p className="mt-4 font-sans text-[12px] font-light leading-[1.85] text-ink/58 transition-colors duration-700 group-hover:text-limestone/60">
                      {p.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Interactive timeline ────────────────────────────────────── */}
      <section
        data-nav-theme="light"
        aria-label="Studio timeline"
        className="relative bg-limestone py-24 text-ink md:py-32 lg:py-40"
      >
        <div className="mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-12 items-end gap-x-5 gap-y-6">
            <div className="col-span-12 lg:col-span-7">
              <Reveal>
                <IndexTag index="04" label="The Timeline — 2009 to 2026" />
                <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,5rem)] font-light leading-[0.92] tracking-[-0.032em]">
                  Seventeen years,
                  <br />
                  <span className="italic text-[#96744a]">one long sitting.</span>
                </h2>
              </Reveal>
            </div>
            <div className="col-span-12 lg:col-span-4 lg:col-start-9">
              <Reveal delay={0.08}>
                <p className="max-w-[330px] font-sans text-[12.5px] font-light leading-[1.9] text-ink/58">
                  Select a year to leaf through the studio’s ledger — from a first rented drafting table to a
                  digital twin practice.
                </p>
              </Reveal>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-12 gap-x-5 gap-y-10 md:mt-18">
            {/* year rail */}
            <div className="col-span-12 lg:col-span-4">
              <div className="flex overflow-x-auto border-t border-ink/10 lg:flex-col lg:overflow-visible hide-scrollbar" role="tablist" aria-label="Studio timeline years">
                {TIMELINE.map((t, i) => {
                  const active = i === era;
                  return (
                    <button
                      key={t.year}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      data-cursor="link"
                      onClick={() => setEra(i)}
                      className={`group relative flex shrink-0 items-center justify-between gap-6 border-b border-ink/[0.08] px-1 py-5 text-left transition-colors duration-500 lg:px-0 lg:py-6 ${
                        active ? 'text-ink' : 'text-ink/35 hover:text-ink/70'
                      }`}
                    >
                      <span
                        className={`absolute inset-y-0 left-0 hidden w-[2px] origin-top bg-brass transition-transform duration-700 ease-silk lg:block ${
                          active ? 'scale-y-100' : 'scale-y-0'
                        }`}
                      />
                      <span className="flex items-baseline gap-5 lg:pl-6">
                        <span
                          className={`font-display text-[clamp(2rem,3.2vw,3.1rem)] font-light leading-none tracking-[-0.03em] transition-all duration-500 ${
                            active ? 'text-ink' : ''
                          }`}
                        >
                          {t.year}
                        </span>
                        <span
                          className={`hidden font-sans text-[9px] font-medium uppercase tracking-[0.18em] sm:inline ${
                            active ? 'text-[#96744a]' : 'text-ink/30'
                          }`}
                        >
                          {t.kicker}
                        </span>
                      </span>
                      <span
                        className={`hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-500 lg:flex ${
                          active
                            ? 'rotate-90 border-brass bg-brass text-ink'
                            : 'border-ink/15 text-ink/30 group-hover:border-ink/35'
                        }`}
                      >
                        <PlusMark size={9} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* detail card */}
            <div className="col-span-12 lg:col-span-8">
              <div className="relative grid grid-cols-1 overflow-hidden rounded-[28px] border border-ink/10 bg-[#EFEAE0] shadow-editorial sm:grid-cols-12">
                <div className="relative min-h-[260px] sm:col-span-7 sm:min-h-[480px]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeEra.year}
                      src={activeEra.image}
                      alt={`${activeEra.title} — ${activeEra.kicker}`}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8, ease: EASE_SILK }}
                      className="img-warm absolute inset-0 h-full w-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-[#EFEAE0]/25" />
                  <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-limestone/30 bg-ink/35 px-3.5 py-2 backdrop-blur-md">
                    <span className="h-1 w-1 rounded-full bg-brass" />
                    <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.18em] text-limestone/85">
                      Archive · {String(era + 1).padStart(2, '0')} / {String(TIMELINE.length).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-between p-7 sm:col-span-5 md:p-9">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeEra.year}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.5, ease: EASE_SILK }}
                    >
                      <span className="font-display text-[clamp(3.2rem,6vw,5.4rem)] font-light leading-[0.8] tracking-[-0.04em] text-[#96744a]">
                        {activeEra.year}
                      </span>
                      <Meta className="mt-6 block text-ink/40">{activeEra.kicker}</Meta>
                      <h3 className="mt-3 font-display text-[clamp(1.9rem,2.8vw,2.6rem)] font-light leading-[1.02] tracking-[-0.026em] text-ink">
                        {activeEra.title}
                      </h3>
                      <p className="mt-5 font-sans text-[12.5px] font-light leading-[1.9] text-ink/62">
                        {activeEra.body}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-9 flex items-center justify-between gap-4 border-t border-ink/10 pt-5">
                    <button
                      type="button"
                      data-cursor="link"
                      onClick={() => setEra((v) => Math.max(0, v - 1))}
                      disabled={era === 0}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-all duration-500 hover:border-brass hover:bg-brass disabled:pointer-events-none disabled:opacity-25"
                      aria-label="Previous year"
                    >
                      <svg width="15" height="15" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                        <path d="M15.5 9H2.5M2.5 9L8 3.5M2.5 9L8 14.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/35">
                      Step through the ledger
                    </span>
                    <button
                      type="button"
                      data-cursor="link"
                      onClick={() => setEra((v) => Math.min(TIMELINE.length - 1, v + 1))}
                      disabled={era === TIMELINE.length - 1}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-all duration-500 hover:border-brass hover:bg-brass disabled:pointer-events-none disabled:opacity-25"
                      aria-label="Next year"
                    >
                      <svg width="15" height="15" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                        <path d="M2.5 9H15.5M15.5 9L10 3.5M15.5 9L10 14.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Awards & publications ledger ────────────────────────────── */}
      <section
        data-nav-theme="dark"
        aria-label="Awards and publications"
        className="relative overflow-hidden bg-[#131110] py-24 text-limestone md:py-32 lg:py-36"
      >
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-30" />
        <div className="relative mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-12 items-end gap-x-5 gap-y-6">
            <div className="col-span-12 lg:col-span-7">
              <Reveal>
                <IndexTag dark index="05" label="Recognition — Awards &amp; Publications" />
                <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,5rem)] font-light leading-[0.92] tracking-[-0.032em] text-limestone">
                  Kind words,
                  <br />
                  <span className="italic text-brass">quietly earned.</span>
                </h2>
              </Reveal>
            </div>
            <div className="col-span-12 lg:col-span-4 lg:col-start-9">
              <Reveal delay={0.08}>
                <p className="max-w-[340px] font-sans text-[12.5px] font-light leading-[1.9] text-limestone/55">
                  We do not enter awards for their own sake. When our rooms are noticed, we are grateful — and
                  then we return to the drawing board.
                </p>
              </Reveal>
            </div>
          </div>

          {/* Ledger */}
          <div className="mt-14 border-t border-limestone/12">
            <div className="hidden grid-cols-12 gap-4 border-b border-limestone/10 py-4 font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-limestone/30 md:grid">
              <span className="col-span-1">Year</span>
              <span className="col-span-4">Recognition</span>
              <span className="col-span-4">Project / Note</span>
              <span className="col-span-3">Publication</span>
            </div>
            {AWARDS.map((a, i) => (
              <Reveal key={`${a.year}-${a.title}`} delay={Math.min(i, 6) * 0.03} y={18}>
                <div className="group relative grid grid-cols-12 items-baseline gap-x-4 gap-y-1.5 border-b border-limestone/[0.08] py-5 transition-colors duration-500 md:py-6">
                  <span className="col-span-2 font-display text-[24px] font-light italic leading-none text-brass md:col-span-1 md:text-[22px]">
                    {a.year}
                  </span>
                  <span className="col-span-10 md:col-span-4">
                    <span className="flex items-center gap-2.5 font-display text-[clamp(1.3rem,1.8vw,1.65rem)] font-light leading-[1.15] tracking-[-0.014em] text-limestone/92 transition-transform duration-500 ease-silk group-hover:translate-x-1.5">
                      {a.title}
                      {a.featured && (
                        <span className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-brass sm:inline-block" />
                      )}
                    </span>
                  </span>
                  <span className="col-span-12 font-sans text-[11.5px] font-light leading-[1.6] text-limestone/48 md:col-span-4">
                    {a.note}
                  </span>
                  <span className="col-span-12 flex items-center justify-between gap-3 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] text-limestone/55 md:col-span-3">
                    {a.pub}
                    <ArrowUpRight
                      size={12}
                      className="text-brass opacity-0 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    />
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-brass/60 transition-transform duration-700 ease-silk group-hover:scale-x-100"
                  />
                </div>
              </Reveal>
            ))}
          </div>

          {/* Press marquee */}
          <div className="marquee-paused relative mt-16 overflow-hidden border-y border-limestone/10 py-5">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#131110] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#131110] to-transparent" />
            <div className="marquee-track slow">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
                  {PRESS_MARQUEE.map((name) => (
                    <span key={`${dup}-${name}`} className="flex items-center">
                      <span className="whitespace-nowrap px-8 font-display text-[26px] font-light italic tracking-[-0.01em] text-limestone/45 md:text-[32px]">
                        {name}
                      </span>
                      <span className="h-1 w-1 rounded-full bg-brass/60" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Closing CTA ─────────────────────────────────────────────── */}
      <section
        data-nav-theme="light"
        aria-label="Visit the studio or begin a commission"
        className="relative bg-limestone py-24 text-ink md:py-32"
      >
        <div className="mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-12 items-center gap-x-5 gap-y-12">
            <div className="col-span-12 lg:col-span-6">
              <Reveal>
                <IndexTag index="06" label="Visit & Commission" />
                <h2 className="mt-6 font-display text-[clamp(2.8rem,5.4vw,5.4rem)] font-light leading-[0.9] tracking-[-0.034em]">
                  Tea at the studio,
                  <br />
                  <span className="italic text-[#96744a]">or a call this week.</span>
                </h2>
                <p className="mt-7 max-w-[460px] font-sans text-[12.5px] font-light leading-[1.9] text-ink/58">
                  Our Kalaghoda studio keeps the material library open by appointment. Walk the five signature
                  finishes in your hand, see the current digital twin, and meet a founding partner.
                </p>
                <div className="mt-9 flex flex-wrap gap-4">
                  <PillButton to="/inquire" variant="solid" cursor="EXPLORE">
                    Begin a Commission
                  </PillButton>
                  <PillButton to="/portfolio" variant="outline-dark" cursor="EXPLORE">
                    View Selected Works
                  </PillButton>
                </div>
              </Reveal>
            </div>

            <div className="col-span-12 lg:col-span-5 lg:col-start-8">
              <Reveal delay={0.1}>
                <div className="overflow-hidden rounded-[26px] border border-ink/10 bg-white/40">
                  <div className="grid grid-cols-2 divide-x divide-ink/10 border-b border-ink/10">
                    <div className="p-6 md:p-7">
                      <Meta className="text-ink/35">Mumbai — HQ</Meta>
                      <p className="mt-3 font-display text-[21px] font-light italic leading-[1.3] text-ink/85">
                        Studio 402, Kalaghoda Arts Precinct, Kala Ghoda, Mumbai 400001
                      </p>
                    </div>
                    <div className="p-6 md:p-7">
                      <Meta className="text-ink/35">London — By Appt.</Meta>
                      <p className="mt-3 font-display text-[21px] font-light italic leading-[1.3] text-ink/85">
                        c/o The Design Council, 34 Bow Street, London WC2E
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 px-6 py-5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-ink/50 sm:flex-row sm:items-center sm:justify-between md:px-7">
                    <a href="mailto:hello@bombaydesignproject.com" data-cursor="link" className="link-underline hover:text-ink">
                      hello@bombaydesignproject.com
                    </a>
                    <a href="tel:+912240001908" data-cursor="link" className="hover:text-ink">
                      +91 22 4000 1908
                    </a>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={0.16}>
                <div className="mt-6 flex items-center justify-between px-1">
                  <Link
                    to="/services"
                    data-cursor="EXPLORE"
                    className="group inline-flex items-center gap-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/60 transition-colors hover:text-ink"
                  >
                    <span className="link-underline">How we work — Services &amp; Process</span>
                    <ArrowUpRight size={12} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                  <SpiralSeal className="h-12 w-12 opacity-40" />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
