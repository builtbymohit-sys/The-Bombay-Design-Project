import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import TotemScene from '../components/three/TotemScene';
import { getMaterial, materials, type MaterialId } from '../data/materials';
import { getMaterialSwatch } from '../lib/proceduralTextures';
import { useInViewRef, usePageMeta } from '../lib/hooks';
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

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];
const MIN_HOUR = 8;
const MAX_HOUR = 21;

const SUN_PRESETS: { h: number; label: string; time: string }[] = [
  { h: 8, label: 'Morning', time: '08:00' },
  { h: 13.5, label: 'High Sun', time: '13:30' },
  { h: 17.5, label: 'Golden Hour', time: '17:30' },
  { h: 19.5, label: 'Dusk', time: '19:30' },
  { h: 21, label: 'Candlelight', time: '21:00' },
];

function formatHour(h: number) {
  const hh = Math.floor(h + 0.0001);
  const mm = Math.round((h - hh) * 60);
  const m = mm >= 60 ? 0 : mm;
  const carry = mm >= 60 ? 1 : 0;
  return `${String(hh + carry).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function sunPhase(h: number) {
  if (h < 10.4) return { label: 'Morning Light', note: 'Low, raking sun from the east — long shadows, cool fill.' };
  if (h < 15) return { label: 'High Sun', note: 'Overhead daylight — true material colour, shortest shadows.' };
  if (h < 18.4) return { label: 'Golden Hour', note: 'Warm amber sun from the west grazing every surface.' };
  if (h < 20.1) return { label: 'Dusk', note: 'Sun below the horizon — blue hour with practicals rising.' };
  return { label: 'Candlelight', note: 'Cove and practical light only — 2200K warmth in the dark.' };
}

export default function Atelier() {
  usePageMeta(
    'The Material Atelier — Interactive 3D Configurator',
    'Step into The Bombay Design Project Material Atelier: five signature materials morphed in real time on a 3D totem, with a sun-angle slider from 08:00 to 21:00.',
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const stageInView = useInViewRef(stageRef, { rootMargin: '180px 0px' });
  const mainInView = useInViewRef(stageRef, { rootMargin: '420px 0px' });

  const [materialId, setMaterialId] = useState<MaterialId>('travertine');
  const [sunHour, setSunHour] = useState(17.5);
  const material = getMaterial(materialId);
  const phase = sunPhase(sunHour);
  const pct = ((sunHour - MIN_HOUR) / (MAX_HOUR - MIN_HOUR)) * 100;

  const swatches = useMemo(
    () => Object.fromEntries(materials.map((m) => [m.id, getMaterialSwatch(m.id)])) as Record<MaterialId, string>,
    [],
  );

  return (
    <>
      {/* ── Configurator ─────────────────────────────────────────────── */}
      <section
        data-nav-theme="dark"
        aria-label="The Material Atelier — interactive 3D material totem"
        className="relative overflow-hidden bg-[#100e0c] text-limestone"
      >
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-35" />

        <div className="relative mx-auto grid max-w-[1920px] grid-cols-12">
          {/* Left: editorial + controls */}
          <div className="relative z-10 col-span-12 flex flex-col px-5 pb-10 pt-[104px] md:px-8 lg:col-span-5 lg:min-h-[100svh] lg:justify-center lg:py-24 lg:pl-12 lg:pr-6">
            <Reveal>
              <IndexTag dark index="05" label="The Material Atelier — A Study in Tactility" />
            </Reveal>

            <h1 className="mt-7 font-display text-[clamp(3.1rem,5.6vw,5.6rem)] font-light leading-[0.86] tracking-[-0.038em] text-limestone">
              <LineReveal
                lines={[
                  'The Material',
                  <span className="italic text-brass">Atelier.</span>,
                ]}
              />
            </h1>

            <Reveal delay={0.1}>
              <p className="mt-7 max-w-[430px] font-sans text-[12.5px] font-light leading-[1.9] text-limestone/60">
                Five quiet signatures, kept in our Mumbai library and sourced from Tivoli to Kyoto. Choose a
                tactile swatch to watch the totem change grain, sheen and temperature — then draw the sun across
                the room from breakfast to candlelight.
              </p>
            </Reveal>

            {/* Active material readout */}
            <div className="relative mt-10 min-h-[228px] border-t border-limestone/12 pt-7 sm:min-h-[204px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={material.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: EASE_SILK }}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-[22px] items-center rounded-full border border-brass/50 bg-brass/10 px-2.5 font-sans text-[9px] font-semibold tracking-[0.16em] text-brass">
                      {material.index}
                    </span>
                    <Meta className="text-limestone/45">
                      {material.origin} · {material.finish}
                    </Meta>
                  </div>
                  <h2 className="mt-4 font-display text-[clamp(1.7rem,2.6vw,2.45rem)] font-light leading-[1.02] tracking-[-0.026em] text-limestone">
                    {material.name}
                  </h2>
                  <p className="mt-3 max-w-[450px] font-sans text-[12px] font-light leading-[1.85] text-limestone/60">
                    {material.description}
                  </p>
                  <p className="mt-4 font-sans text-[9px] font-medium uppercase tracking-[0.18em] text-limestone/40">
                    Applied to <span className="text-brass/90">{material.application}</span>
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Sun angle console */}
            <Reveal delay={0.06}>
              <div className="mt-8 rounded-[22px] border border-limestone/12 bg-limestone/[0.035] p-5 backdrop-blur-md md:p-6">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <Meta className="text-limestone/45">Sun Angle — Move the light</Meta>
                    <p className="mt-2 font-display text-[24px] font-light italic leading-none text-limestone">
                      {phase.label}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block font-display text-[clamp(2.4rem,4vw,3.1rem)] font-light leading-[0.8] tracking-[-0.03em] text-brass tabular-nums">
                      {formatHour(sunHour)}
                    </span>
                    <span className="mt-1.5 block font-sans text-[8px] font-medium uppercase tracking-[0.2em] text-limestone/35">
                      IST · Local sun
                    </span>
                  </div>
                </div>

                <div className="relative mt-7">
                  {/* track ticks */}
                  <div className="pointer-events-none absolute inset-x-0 -top-2 flex justify-between">
                    {SUN_PRESETS.map((p) => (
                      <span
                        key={p.h}
                        className="h-1.5 w-px"
                        style={{ background: sunHour >= p.h - 0.15 ? '#B89768' : 'rgba(245,242,235,0.2)' }}
                      />
                    ))}
                  </div>
                  <input
                    type="range"
                    min={MIN_HOUR}
                    max={MAX_HOUR}
                    step={0.05}
                    value={sunHour}
                    aria-label="Sun angle from 08:00 to 21:00"
                    aria-valuetext={`${formatHour(sunHour)} — ${phase.label}`}
                    data-cursor="DRAG"
                    onChange={(e) => setSunHour(parseFloat(e.target.value))}
                    className="tbdp-range w-full"
                    style={
                      {
                        '--range-fill': `linear-gradient(to right, #B89768 0%, #D6AE78 ${pct * 0.55}%, #FF9E55 ${Math.min(
                          100,
                          pct * 1.08,
                        )}%, rgba(245,242,235,0.16) ${Math.min(100, pct * 1.08)}%, rgba(245,242,235,0.16) 100%)`,
                      } as CSSProperties
                    }
                  />
                  <div className="mt-3 flex justify-between font-sans text-[8px] font-medium uppercase tracking-[0.16em] text-limestone/35">
                    <span>08:00</span>
                    <span className="hidden sm:inline">13:00</span>
                    <span>17:30</span>
                    <span className="hidden sm:inline">19:30</span>
                    <span>21:00</span>
                  </div>
                </div>

                {/* Phase chips */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {SUN_PRESETS.map((p) => {
                    const active = Math.abs(sunHour - p.h) < 0.45;
                    return (
                      <button
                        key={p.h}
                        type="button"
                        data-cursor="link"
                        onClick={() => setSunHour(p.h)}
                        className={`rounded-full border px-3 py-1.5 font-sans text-[8px] font-semibold uppercase tracking-[0.16em] transition-all duration-500 ease-silk ${
                          active
                            ? 'border-brass bg-brass text-ink'
                            : 'border-limestone/15 text-limestone/50 hover:border-limestone/40 hover:text-limestone'
                        }`}
                      >
                        {p.label} · {p.time}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 min-h-[18px] font-sans text-[10.5px] font-light leading-[1.6] text-limestone/45">
                  {phase.note}
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right: live 3D stage + swatch dock */}
          <div className="relative col-span-12 flex flex-col lg:col-span-7 lg:min-h-[100svh] lg:pl-2">
            <div
              ref={stageRef}
              className="relative h-[56svh] min-h-[430px] w-full overflow-hidden border-y border-limestone/10 lg:min-h-0 lg:flex-1 lg:border-y-0"
            >
              <TotemScene materialId={materialId} sunHour={sunHour} active={stageInView && mainInView} />

              {/* overlays */}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-4 top-4 rounded-2xl border border-limestone/12 bg-ink/45 px-4 py-3 backdrop-blur-xl md:left-6 md:top-6 lg:top-[104px]">
                  <span className="block font-sans text-[8px] font-semibold uppercase tracking-[0.2em] text-brass">
                    Totem No. 01 — Live 3D
                  </span>
                  <span className="mt-1 block font-display text-[20px] font-light italic leading-none text-limestone">
                    {material.shortName}
                  </span>
                </div>

                <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-limestone/12 bg-ink/45 px-3.5 py-2 backdrop-blur-xl md:right-6 md:top-6 lg:top-[104px]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brass opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brass" />
                  </span>
                  <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.18em] text-limestone/70">
                    Real-time shader
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 md:bottom-6 md:left-6 md:right-6">
                  <div className="rounded-full border border-limestone/12 bg-ink/45 px-4 py-2.5 font-sans text-[8px] font-semibold uppercase tracking-[0.18em] text-limestone/65 backdrop-blur-xl">
                    {sunHour < 18.4 ? 'Daylight rig' : sunHour < 20.1 ? 'Blue hour — practicals rising' : 'Cove & candlelight'}
                  </div>
                  <span className="hidden font-sans text-[8px] font-medium uppercase tracking-[0.2em] text-limestone/35 sm:block">
                    Move pointer to lean the camera
                  </span>
                </div>
              </div>
            </div>

            {/* Swatch dock */}
            <div className="relative border-t border-limestone/10 bg-[#0d0b0a]/80 px-4 py-4 backdrop-blur-xl md:px-6 md:py-5">
              <div className="mb-3 flex items-center justify-between gap-4">
                <Meta className="text-limestone/45">[ Select a tactile — 05 Swatches ]</Meta>
                <Meta className="text-limestone/35">
                  {String(materials.findIndex((m) => m.id === materialId) + 1).padStart(2, '0')} / 05
                </Meta>
              </div>
              <div className="grid grid-cols-5 gap-2 md:gap-3" role="group" aria-label="Material swatches">
                {materials.map((m) => {
                  const active = m.id === materialId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      data-cursor="link"
                      aria-pressed={active}
                      aria-label={`${m.name} — ${m.character}`}
                      onClick={() => setMaterialId(m.id)}
                      className={`group relative overflow-hidden rounded-[16px] border p-2 text-left transition-all duration-500 ease-silk md:p-2.5 ${
                        active
                          ? 'border-brass bg-brass/[0.12] shadow-[0_18px_40px_-20px_rgba(184,151,104,0.55)]'
                          : 'border-limestone/10 bg-limestone/[0.025] hover:border-limestone/30 hover:bg-limestone/[0.05]'
                      }`}
                    >
                      <div className="relative h-11 w-full overflow-hidden rounded-[10px] md:h-14">
                        <img
                          src={swatches[m.id]}
                          alt=""
                          aria-hidden="true"
                          className="h-full w-full object-cover transition-transform duration-700 ease-silk group-hover:scale-110"
                        />
                        <span className="absolute inset-0 rounded-[10px] ring-1 ring-inset ring-limestone/20" />
                        <span className="absolute inset-0 bg-gradient-to-t from-ink/45 to-transparent" />
                        <span className="absolute left-1.5 top-1.5 font-sans text-[7px] font-semibold tracking-[0.12em] text-limestone/85">
                          {m.index}
                        </span>
                        <span
                          className={`absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full border transition-all duration-500 ${
                            active ? 'border-brass bg-brass text-ink' : 'border-limestone/40 bg-ink/30 text-transparent'
                          }`}
                        >
                          <PlusMark size={8} />
                        </span>
                      </div>
                      <span
                        className={`mt-2 block truncate font-sans text-[8px] font-semibold uppercase tracking-[0.14em] transition-colors duration-500 md:text-[8.5px] ${
                          active ? 'text-brass' : 'text-limestone/60 group-hover:text-limestone'
                        }`}
                      >
                        {m.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Material dossier ─────────────────────────────────────────── */}
      <section
        data-nav-theme="dark"
        aria-label="Material specifications"
        className="relative border-t border-limestone/10 bg-[#131110] py-20 text-limestone md:py-28"
      >
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-30" />
        <div className="relative mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <IndexTag dark index="06" label="Material Dossier — The Working Numbers" />
              <h2 className="mt-5 font-display text-[clamp(2.4rem,4.6vw,4.6rem)] font-light leading-[0.94] tracking-[-0.03em] text-limestone">
                Every finish, <span className="italic text-brass">specified with care.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="max-w-[380px] font-sans text-[12px] font-light leading-[1.85] text-limestone/75">
                Each surface in the Atelier is documented like a building material — density, reaction to fire,
                wear and finish — so that beauty is never separated from performance.
              </p>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-12 gap-x-5 gap-y-10 md:mt-16">
            {/* left: swatch & name */}
            <div className="col-span-12 lg:col-span-5">
              <div className="relative overflow-hidden rounded-[24px] border border-limestone/12 bg-limestone/[0.03] p-6 md:p-8">
                <div className="relative h-[200px] overflow-hidden rounded-[16px] md:h-[240px]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={material.id}
                      src={swatches[material.id]}
                      alt={`${material.name} procedural swatch`}
                      initial={{ opacity: 0, scale: 1.08 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6, ease: EASE_SILK }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 rounded-[16px] ring-1 ring-inset ring-limestone/15" />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
                    <span className="rounded-full border border-limestone/25 bg-ink/40 px-3.5 py-2 font-sans text-[8.5px] font-semibold uppercase tracking-[0.18em] text-limestone/90 backdrop-blur-md">
                      {material.index} · {material.finish}
                    </span>
                    <span className="hidden rounded-full border border-limestone/25 bg-ink/40 px-3.5 py-2 font-sans text-[8.5px] font-semibold uppercase tracking-[0.18em] text-brass backdrop-blur-md sm:block">
                      {material.character}
                    </span>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.2em] text-brass">
                      {material.origin}
                    </span>
                    <h3 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.7rem)] font-light leading-[1] tracking-[-0.026em]">
                      {material.name}
                    </h3>
                  </div>
                  <SpiralSeal dark className="h-14 w-14 opacity-60" />
                </div>
                <p className="mt-4 max-w-[470px] font-sans text-[12px] font-light leading-[1.85] text-limestone/58">
                  {material.description}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {material.application.split(', ').map((a) => (
                    <span
                      key={a}
                      className="rounded-full border border-limestone/12 px-3.5 py-2 font-sans text-[8.5px] font-medium uppercase tracking-[0.16em] text-limestone/55"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* right: specs + composition + CTA */}
            <div className="col-span-12 lg:col-span-6 lg:col-start-7">
              <div className="border-t border-limestone/12">
                {[
                  { label: 'Composition', value: material.composition },
                  { label: 'Finish', value: material.finish },
                  { label: 'Origin', value: material.origin },
                  { label: 'Character', value: material.character },
                ].map((row) => (
                  <Reveal key={row.label}>
                    <div className="flex flex-col gap-1 border-b border-limestone/10 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
                      <Meta className="text-limestone/40">{row.label}</Meta>
                      <span className="font-display text-[21px] font-light tracking-[-0.01em] text-limestone/88 sm:text-right">
                        {row.value}
                      </span>
                    </div>
                  </Reveal>
                ))}
              </div>

              <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[20px] border border-limestone/12 bg-limestone/10 sm:grid-cols-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={material.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="contents"
                  >
                    {material.specs.map((s) => (
                      <div key={s.label} className="bg-[#15130f] p-5">
                        <span className="block font-sans text-[8px] font-semibold uppercase tracking-[0.18em] text-limestone/38">
                          {s.label}
                        </span>
                        <span className="mt-3 block font-display text-[22px] font-light leading-[1.05] tracking-[-0.02em] text-brass">
                          {s.value}
                        </span>
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-10 flex flex-col gap-6 rounded-[22px] border border-limestone/12 bg-limestone/[0.03] p-6 md:flex-row md:items-center md:justify-between md:p-7">
                <div>
                  <Meta className="text-brass">Sample Library</Meta>
                  <p className="mt-2.5 max-w-[380px] font-display text-[22px] font-light italic leading-[1.25] text-limestone/85">
                    Hold it in your hand — our five-swatch specimen box can be couriered to your door.
                  </p>
                </div>
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center md:flex-col md:items-end lg:flex-row">
                  <PillButton to="/inquire" variant="brass" cursor="EXPLORE">
                    Request a Specimen Box
                  </PillButton>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link
                  to="/services"
                  data-cursor="EXPLORE"
                  className="group inline-flex items-center gap-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-limestone/65 transition-colors hover:text-limestone"
                >
                  <span className="link-underline">Where these materials are made</span>
                  <ArrowUpRight size={12} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  to="/portfolio"
                  data-cursor="EXPLORE"
                  className="group inline-flex items-center gap-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-limestone/65 transition-colors hover:text-limestone"
                >
                  <span className="link-underline">See them in built work</span>
                  <ArrowUpRight size={12} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
