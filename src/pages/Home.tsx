import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/home/Hero';
import BlueprintStory from '../components/home/BlueprintStory';
import Showcase from '../components/home/Showcase';
import Manifesto from '../components/home/Manifesto';
import { materials } from '../data/materials';
import { getMaterialSwatch } from '../lib/proceduralTextures';
import {
  ArrowUpRight,
  IndexTag,
  LineReveal,
  Magnetic,
  Meta,
  PillButton,
  PlusMark,
  Reveal,
  Rule,
} from '../components/ui';

/* ------------------------------------------------------------------ */
/*  Editorial marquee                                                   */
/* ------------------------------------------------------------------ */

function MarqueeRow({
  items,
  dark = false,
  reverse = false,
  slow = false,
  className = '',
}: {
  items: string[];
  dark?: boolean;
  reverse?: boolean;
  slow?: boolean;
  className?: string;
}) {
  const row = [...items, ...items];
  return (
    <div className={`marquee-paused w-full overflow-hidden ${className}`} aria-label={items.join(' · ')}>
      <div className={`marquee-track ${reverse ? 'reverse' : ''} ${slow ? 'slow' : ''}`} aria-hidden="true">
        {row.map((item, i) => (
          <span key={i} className="flex shrink-0 items-center">
            <span
              className={`whitespace-nowrap font-display text-[clamp(1.2rem,2vw,1.85rem)] font-light italic tracking-[-0.01em] ${
                dark ? 'text-limestone/75' : 'text-ink/70'
              }`}
            >
              {item}
            </span>
            <span className={`mx-7 inline-flex md:mx-10 ${dark ? 'text-brass' : 'text-brass'}`}>
              <PlusMark size={11} />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Practice introduction                                               */
/* ------------------------------------------------------------------ */

const STATS = [
  { value: '16+', label: 'Years of practice', note: 'Founded 2009' },
  { value: '48', label: 'Commissions delivered', note: 'Across 9 cities' },
  { value: '11', label: 'Design awards', note: 'AD100 · Wallpaper*' },
  { value: '33', label: 'Artisans & makers', note: 'Long-term collaborators' },
];

function PracticeIntro() {
  return (
    <section data-nav-theme="light" aria-label="The practice" className="relative bg-limestone text-ink">
      {/* ticker */}
      <div className="border-y border-limestone/10 bg-espresso py-4 text-limestone">
        <MarqueeRow
          dark
          items={[
            'Private Residences',
            'Penthouses',
            'Cultural & Hospitality',
            'Collectible Objects',
            'Bespoke Furniture',
            'Lighting Design',
          ]}
        />
      </div>

      <div className="relative mx-auto max-w-[1920px] px-5 py-24 md:px-8 md:py-32 lg:px-12 lg:py-40">
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <IndexTag index="01" label="The Practice — A Studio of Architects & Interior Makers" />
            <Meta className="text-ink/40">Mumbai · Alibaug · Goa · Udaipur</Meta>
          </div>
        </Reveal>

        <div className="mt-10 md:mt-14">
          <h2 className="max-w-[1380px] font-display text-[clamp(2.55rem,5.7vw,5.9rem)] font-light leading-[0.98] tracking-[-0.032em] text-ink">
            <LineReveal
              lines={[
                'We shape quiet, luminous rooms',
                <>
                  for lives lived with <span className="italic text-[#96744a]">intention.</span>
                </>,
              ]}
            />
          </h2>
        </div>

        <div className="mt-16 grid grid-cols-12 items-center gap-x-5 gap-y-14 md:mt-20">
          {/* Portrait of a room */}
          <div className="col-span-12 md:col-span-5">
            <Reveal>
              <div className="relative mx-auto w-[86%] max-w-[460px] md:mx-0 md:w-[88%]">
                <div className="pointer-events-none absolute -left-5 -top-5 h-28 w-28 border-l border-t border-ink/15" />
                <div className="group relative aspect-[4/5] overflow-hidden rounded-[20px] bg-travertine shadow-editorial">
                  <img
                    src="/images/final/extra-sage-salon.webp"
                    alt="A sage-toned salon interior with layered natural textures"
                    loading="lazy"
                    decoding="async"
                    className="img-warm h-full w-full object-cover transition-transform duration-[1400ms] ease-silk group-hover:scale-[1.045]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full border border-limestone/25 bg-ink/35 px-3.5 py-2 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-brass" />
                    <span className="font-sans text-[8.5px] font-medium uppercase tracking-[0.18em] text-limestone/90">
                      The Sage Salon — Alibaug
                    </span>
                  </div>
                </div>
                <div className="glass-card absolute -bottom-7 -right-2 w-[186px] rounded-2xl p-4 text-ink md:-right-8">
                  <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.2em] text-ink/45">
                    Recognition
                  </span>
                  <p className="mt-2 font-display text-[24px] font-medium leading-none tracking-[-0.02em]">AD100 India</p>
                  <p className="mt-1.5 font-sans text-[9px] uppercase tracking-[0.16em] text-ink/55">
                    2025 Honoree · Residential
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Narrative */}
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <Reveal delay={0.08}>
              <p className="font-display text-[clamp(1.55rem,2.1vw,2.05rem)] font-light italic leading-[1.35] tracking-[-0.015em] text-ink/85">
                The Bombay Design Project is an architecture and interior studio working at the intersection of
                heritage craft and contemporary restraint.
              </p>
              <div className="mt-7 grid gap-5 font-sans text-[12.5px] font-light leading-[1.9] text-ink/60 sm:grid-cols-2">
                <p>
                  From private residences and penthouses to retreats and collectible objects, we take a single
                  hand to every scale — drawing each arch, joinery profile and light fitting in-house, then making
                  it with artisans we know by name.
                </p>
                <p>
                  Our work is led by founding partners Ar. Kabir Mehra and Ar. Ira Sethna, supported by a close
                  studio of architects, material researchers and makers in Mumbai’s Kala Ghoda arts precinct.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <PillButton to="/studio" variant="outline-dark" cursor="EXPLORE">
                  Meet the Studio
                </PillButton>
                <Link
                  to="/services"
                  data-cursor="EXPLORE"
                  className="group inline-flex items-center gap-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/60 transition-colors hover:text-ink"
                >
                  <span className="link-underline">How we work</span>
                  <ArrowUpRight size={12} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Numbers */}
        <div className="mt-24 md:mt-32">
          <Rule />
          <div className="grid grid-cols-2 md:grid-cols-4">
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.07}>
                <div
                  className={`flex h-full flex-col justify-between gap-8 py-8 pr-5 md:py-10 ${
                    i % 2 === 1 ? 'border-l border-ink/[0.08] pl-5 md:pl-7' : ''
                  } ${i > 0 ? 'md:border-l md:border-ink/[0.08] md:pl-7' : ''}`}
                >
                  <span className="font-display text-[clamp(3rem,4.8vw,4.7rem)] font-light leading-[0.8] tracking-[-0.04em] text-ink">
                    {s.value}
                    <span className="text-brass">.</span>
                  </span>
                  <div>
                    <span className="block font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/80">
                      {s.label}
                    </span>
                    <span className="mt-1.5 block font-sans text-[10px] font-light uppercase tracking-[0.16em] text-ink/40">
                      {s.note}
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Rule />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Material Atelier teaser                                             */
/* ------------------------------------------------------------------ */

function AtelierTeaser() {
  const swatches = useMemo(
    () => materials.map((m) => ({ material: m, src: getMaterialSwatch(m.id) })),
    [],
  );
  const [active, setActive] = useState<string>('travertine');

  return (
    <section
      data-nav-theme="light"
      aria-label="The Material Atelier"
      className="relative overflow-hidden bg-[#EAE4D8] py-24 text-ink md:py-32 lg:py-36"
    >
      <div className="pointer-events-none absolute inset-0 blueprint-grid-ink opacity-70" />
      <div className="relative mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
        <div className="grid grid-cols-12 gap-x-5 gap-y-12">
          {/* Copy */}
          <div className="col-span-12 lg:col-span-5">
            <Reveal>
              <IndexTag index="05" label="The Material Atelier" />
              <h2 className="mt-7 font-display text-[clamp(2.8rem,5vw,5.2rem)] font-light leading-[0.94] tracking-[-0.032em]">
                The Material
                <br />
                <span className="italic text-[#96744a]">Atelier.</span>
              </h2>
              <p className="mt-6 max-w-[390px] font-sans text-[12.5px] font-light leading-[1.9] text-ink/60">
                Five signature tactiles, sourced from Tivoli to Kyoto and kept in our Mumbai library for every
                commission. Step inside our live 3D study: change the stone, draw the brass, and move the sun from
                breakfast to candlelight.
              </p>
              <ul className="mt-8 space-y-3">
                {['Five tactile swatches morphed in real time', 'Sun angle from 08:00 to 21:00', 'Physically based light, shadow & cove glow'].map(
                  (line, i) => (
                    <li key={line} className="flex items-center gap-3 font-sans text-[11px] font-light text-ink/65">
                      <span className="font-sans text-[8.5px] font-semibold tracking-[0.12em] text-brass">
                        0{i + 1}
                      </span>
                      <span className="h-px w-5 bg-ink/15" />
                      {line}
                    </li>
                  ),
                )}
              </ul>
              <div className="mt-9">
                <Magnetic strength={0.16}>
                  <Link
                    to="/atelier"
                    data-cursor="EXPLORE"
                    className="group inline-flex items-center gap-5 rounded-full bg-ink py-2 pl-7 pr-2 text-limestone transition-colors duration-500 ease-silk hover:bg-brass hover:text-ink"
                  >
                    <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em]">
                      Configure in 3D
                    </span>
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-limestone/10 transition-all duration-500 group-hover:bg-ink group-hover:text-limestone">
                      <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </Link>
                </Magnetic>
              </div>
            </Reveal>
          </div>

          {/* Swatch shelf */}
          <div className="col-span-12 lg:col-span-7">
            <Reveal delay={0.1}>
              <div className="mb-5 flex items-center justify-between gap-4">
                <Meta className="text-ink/45">[ Select a tactile — live preview ]</Meta>
                <Meta className="text-ink/45">
                  {String(materials.findIndex((m) => m.id === active) + 1).padStart(2, '0')} / 05
                </Meta>
              </div>
              <div className="flex gap-3 overflow-x-auto hide-scrollbar md:min-h-[470px]">
                {swatches.map(({ material: m, src }) => {
                  const isActive = active === m.id;
                  return (
                    <Link
                      key={m.id}
                      to="/atelier"
                      data-cursor="EXPLORE"
                      onMouseEnter={() => setActive(m.id)}
                      onFocus={() => setActive(m.id)}
                      className={`group relative min-h-[380px] min-w-[150px] flex-1 overflow-hidden rounded-[22px] border border-ink/10 transition-all duration-700 ease-silk md:min-h-0 ${
                        isActive ? 'md:flex-[2.1]' : 'md:flex-1 md:hover:flex-[1.5]'
                      }`}
                      aria-label={`${m.name} — open the Atelier`}
                    >
                      <div
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-[1600ms] ease-silk group-hover:scale-[1.06]"
                        style={{
                          backgroundImage: `linear-gradient(155deg, ${m.swatch[0]}d9 0%, ${m.swatch[1]}b8 48%, ${m.swatch[2]}ee 100%), url(${src})`,
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-ink/25" />
                      <div className="absolute inset-0 rounded-[22px] ring-1 ring-inset ring-limestone/20" />

                      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                        <span className="flex h-6 items-center rounded-full border border-limestone/30 bg-ink/25 px-2.5 font-sans text-[8px] font-semibold tracking-[0.14em] text-limestone backdrop-blur-sm">
                          {m.index}
                        </span>
                        <span className="text-limestone/80">
                          <PlusMark size={12} />
                        </span>
                      </div>

                      <div className="absolute bottom-4 left-4">
                        <span className="block whitespace-nowrap font-display text-[20px] font-medium leading-none text-limestone [writing-mode:vertical-rl] [transform:rotate(180deg)] md:text-[22px]">
                          {m.shortName}
                        </span>
                      </div>

                      <div className="absolute bottom-4 right-4 hidden w-[42%] max-w-[175px] translate-y-2 flex-col gap-2 text-right opacity-0 transition-all duration-700 ease-silk group-hover:translate-y-0 group-hover:opacity-100 md:flex">
                        <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.18em] text-brass">
                          {m.finish}
                        </span>
                        <span className="font-display text-[17px] font-light italic leading-[1.2] text-limestone/90">
                          {m.character}
                        </span>
                        <span className="font-sans text-[8.5px] uppercase tracking-[0.16em] text-limestone/50">
                          {m.origin}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <Meta className="text-ink/40">Honed stone · Charred oak · Raw flax · Satin brass · Limewash</Meta>
                <Meta className="text-ink/40">Tap a material to open the Atelier</Meta>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Services teaser                                                     */
/* ------------------------------------------------------------------ */

const SERVICE_ROWS = [
  { no: 'I', title: 'Spatial Intelligence & Feasibility', note: 'Brief, site & light audit' },
  { no: 'II', title: 'Photorealistic Digital Twin', note: 'Walk the rooms before we build' },
  { no: 'III', title: 'Bespoke Millwork & Global Sourcing', note: 'Drawn in-house, made by hand' },
  { no: 'IV', title: 'White-Glove Turnkey Execution', note: 'One accountable hand to handover' },
];

function ServicesTeaser() {
  return (
    <section data-nav-theme="light" aria-label="Services and process" className="relative bg-limestone py-24 text-ink md:py-32 lg:py-36">
      <div className="mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
        {/* Header */}
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/[0.08] pb-6">
            <IndexTag index="06" label="Services & Process — One Studio, Four Disciplines" />
            <Meta className="text-ink/40">Typical journey — 14 to 28 months</Meta>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-12 gap-x-5 gap-y-14 md:mt-16">
          {/* Image */}
          <div className="col-span-12 lg:col-span-5">
            <Reveal>
              <div className="relative">
                <div className="group relative aspect-[4/5] overflow-hidden rounded-[22px] bg-travertine shadow-editorial">
                  <img
                    src="/images/final/extra-stair-house.webp"
                    alt="A sculptural staircase and sunlit interior by The Bombay Design Project"
                    loading="lazy"
                    decoding="async"
                    className="img-warm h-full w-full object-cover transition-transform duration-[1500ms] ease-silk group-hover:scale-[1.05]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-ink/10" />
                  <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-limestone/25 bg-ink/35 px-3.5 py-2 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-brass" />
                    <span className="font-sans text-[8.5px] font-medium uppercase tracking-[0.18em] text-limestone/90">
                      On site — Alibaug
                    </span>
                  </div>
                </div>
                <div className="glass-dark absolute -bottom-6 right-4 flex w-[230px] items-center gap-4 rounded-2xl p-5 text-limestone md:right-8">
                  <span className="font-display text-[46px] font-light leading-[0.8] tracking-[-0.03em] text-brass">
                    48
                  </span>
                  <span className="font-sans text-[9px] font-medium uppercase leading-[1.7] tracking-[0.18em] text-limestone/70">
                    Completed commissions across India since 2009
                  </span>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Copy + rows */}
          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <h2 className="font-display text-[clamp(2.6rem,4.8vw,4.9rem)] font-light leading-[0.95] tracking-[-0.032em]">
                One hand, from first
                <br />
                sketch to <span className="italic text-[#96744a]">final placement.</span>
              </h2>
              <p className="mt-6 max-w-[470px] font-sans text-[12.5px] font-light leading-[1.9] text-ink/60">
                We are deliberately small and fiercely accountable. Architecture, interiors, joinery and styling sit
                at one table — so nothing is lost in translation between the drawing and the room you walk into.
              </p>
            </Reveal>

            <div className="mt-10 border-t border-ink/[0.08]">
              {SERVICE_ROWS.map((row, i) => (
                <Reveal key={row.no} delay={i * 0.05}>
                  <Link
                    to="/services"
                    data-cursor="EXPLORE"
                    className="group flex items-center gap-5 border-b border-ink/[0.08] py-5 transition-colors duration-500 hover:bg-ink/[0.025] md:py-6"
                  >
                    <span className="w-7 shrink-0 font-sans text-[9px] font-semibold tracking-[0.16em] text-brass">
                      {row.no}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[clamp(1.3rem,2vw,1.85rem)] font-normal leading-[1.1] tracking-[-0.02em] text-ink transition-transform duration-500 ease-silk group-hover:translate-x-2">
                        {row.title}
                      </span>
                      <span className="mt-1 block font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-ink/40">
                        {row.note}
                      </span>
                    </span>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 transition-all duration-500 ease-silk group-hover:border-brass group-hover:bg-brass">
                      <ArrowUpRight size={14} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.1}>
              <div className="mt-9 flex flex-wrap items-center gap-5">
                <PillButton to="/services" variant="solid" cursor="EXPLORE">
                  Services &amp; Process
                </PillButton>
                <span className="font-display text-[20px] font-light italic text-ink/55">
                  Fees scoped to scale &amp; sensitivity.
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Press strip                                                         */
/* ------------------------------------------------------------------ */

const PRESS = [
  'Architectural Digest',
  'Wallpaper*',
  'Elle Decor',
  'Dezeen',
  'Monocle',
  'AD India',
  'Vogue Living',
  'Designboom',
  'Elle Decor India',
];

function PressStrip() {
  return (
    <section data-nav-theme="light" aria-label="Press and recognition" className="relative overflow-hidden border-t border-ink/[0.08] bg-limestone py-10 md:py-12">
      <div className="mx-auto mb-7 flex max-w-[1920px] items-center justify-center gap-4 px-5">
        <span className="h-px w-10 bg-ink/15" />
        <Meta className="text-ink/45">As published in</Meta>
        <span className="h-px w-10 bg-ink/15" />
      </div>
      <MarqueeRow
        slow
        items={PRESS}
        className="[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                                */
/* ------------------------------------------------------------------ */

export default function Home() {
  return (
    <>
      <Hero />
      <PracticeIntro />
      <BlueprintStory />
      <Showcase />
      <Manifesto />
      <AtelierTeaser />
      <ServicesTeaser />
      <PressStrip />
    </>
  );
}
