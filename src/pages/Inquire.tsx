import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import InquiryScene from '../components/three/InquiryScene';
import {
  ArrowLeft,
  ArrowRight,
  IndexTag,
  Meta,
  Monogram,
  PlusMark,
  Reveal,
  SpiralSeal,
} from '../components/ui';
import { useInViewRef, usePageMeta } from '../lib/hooks';
import { scrollToElement, startScroll, stopScroll } from '../lib/scroll';
import { useSite } from '../context/SiteContext';

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];

const MIN_AREA = 2500;
const MAX_AREA = 25000;
const AREA_STEP = 500;

const STEPS = ['Typology', 'Scale & Place', 'Sensibility', 'Engagement'];
const STEP_SHORT = ['Typology', 'Scale', 'Style', 'Tier'];
const STEP_TITLES = ['The Typology', 'The Scale', 'The Sensibility', 'The Engagement'];

type TypoIconName = 'house' | 'tower' | 'leaf' | 'arch' | 'column' | 'lamp';

const TYPOLOGIES: { id: string; name: string; note: string; icon: TypoIconName }[] = [
  { id: 'residence', name: 'Private Residence', note: 'A family home, ground-up or wholly reimagined', icon: 'house' },
  { id: 'penthouse', name: 'Sky Penthouse', note: 'A high-floor apartment with a view to frame', icon: 'tower' },
  { id: 'retreat', name: 'Weekend Retreat', note: 'A farmhouse, beach house or hillside villa', icon: 'leaf' },
  { id: 'hospitality', name: 'Boutique Hospitality', note: 'A small hotel, members’ club or dining room', icon: 'arch' },
  { id: 'cultural', name: 'Cultural & Gallery', note: 'An institution, gallery or collector’s space', icon: 'column' },
  { id: 'object', name: 'Bespoke Object', note: 'A single piece of furniture, light or collection', icon: 'lamp' },
];

const SENSIBILITIES = [
  { id: 'warm-minimal', name: 'Warm Minimalism', note: 'Limewash, travertine, pale oak, long soft light', palette: ['#E6DAC6', '#D8C9B5', '#B89768'] },
  { id: 'heritage', name: 'Heritage Revival', note: 'Colonial bones, arches, brass and deep patina', palette: ['#7A4B32', '#B89768', '#E9DFCE'] },
  { id: 'organic', name: 'Organic Modern', note: 'Sculpted forms, raw stone, courtyards and green', palette: ['#6E7B5E', '#C8B69B', '#2F2B25'] },
  { id: 'opulence', name: 'Quiet Opulence', note: 'Dark timber, marble, velvet and layered lamplight', palette: ['#2A211C', '#5E4A38', '#C9A66F'] },
  { id: 'gallery', name: 'Gallery Neutral', note: 'White walls, calm proportion, room for art', palette: ['#F3EFE7', '#DDD5C6', '#8C857A'] },
];

const ENGAGEMENTS = [
  {
    id: 'advisory',
    name: 'Advisory & Concept',
    frame: '₹18–35 Lakhs',
    note: 'Feasibility, spatial strategy & concept direction',
    duration: '3–5 months',
  },
  {
    id: 'full',
    name: 'Full Architectural Interiors',
    frame: '₹8,500–14,000 / sq. ft.',
    note: 'Every phase, turnkey to final placement',
    duration: '14–28 months',
  },
  {
    id: 'collection',
    name: 'Bespoke Furniture & Art Curation',
    frame: 'From ₹6 Lakhs / piece',
    note: 'Collectible pieces for rooms already loved',
    duration: '4–9 months',
  },
];

const TIMELINES = ['Ready to begin', 'Next 3–6 months', '6–12 months', 'Still exploring'];

const SITE_STATUS = ['New build', 'Shell & core', 'Full renovation', 'Site not yet chosen'];
const CITIES = ['Mumbai', 'Delhi', 'Udaipur', 'Goa', 'Dubai', 'London'];

interface Brief {
  typology: string;
  area: number;
  location: string;
  siteStatus: string;
  sensibility: string;
  engagement: string;
  timeline: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
}

interface Dossier {
  brief: Brief;
  ref: string;
  issued: string;
}

const stepVariants: Variants = {
  enter: (dir: number) => ({ x: dir * 64, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -44, opacity: 0 }),
};

const inputCls =
  'w-full rounded-[14px] border border-limestone/12 bg-limestone/[0.04] px-4 py-3 font-sans text-[12.5px] font-light text-limestone outline-none transition-colors duration-500 placeholder:text-limestone/25 focus:border-brass/70 focus:bg-limestone/[0.06]';

const labelCls = 'mb-2 block font-sans text-[8.5px] font-semibold uppercase tracking-[0.18em] text-limestone/40';

const dossierBtnCls =
  'rounded-full border border-limestone/20 px-4 py-2 font-sans text-[8.5px] font-semibold uppercase tracking-[0.16em] text-limestone/75 transition-all duration-500 ease-silk hover:border-brass hover:bg-brass hover:text-ink';

function formatSqft(n: number) {
  return Math.round(n).toLocaleString('en-US');
}

function formatINR(v: number) {
  if (v >= 1e7) return `₹${(v / 1e7).toFixed(2)} Cr`;
  if (v >= 1e5) return `₹${(v / 1e5).toFixed(1)} L`;
  return `₹${Math.round(v).toLocaleString('en-IN')}`;
}

function areaNote(a: number) {
  if (a < 4500) return 'An intimate apartment or a single considered floor.';
  if (a < 9000) return 'A generous city residence with room for guests.';
  if (a < 15000) return 'A large residence, penthouse or family estate.';
  if (a < 20000) return 'An estate, farmhouse or boutique hospitality project.';
  return 'A landmark commission — 25,000 sq ft and beyond.';
}

function TypoIcon({ name }: { name: TypoIconName }) {
  const common = {
    width: 26,
    height: 26,
    viewBox: '0 0 28 28',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  if (name === 'house')
    return (
      <svg {...common}>
        <path d="M4 13.5 14 5l10 8.5" />
        <path d="M6.5 12v10.5h15V12" />
        <path d="M11.5 22.5v-6h5v6" />
      </svg>
    );
  if (name === 'tower')
    return (
      <svg {...common}>
        <path d="M8 24V8.5h8V24" />
        <path d="M16 24V4h5v20" />
        <path d="M4 24h20M10.5 12h3M10.5 15.5h3M10.5 19h3M18 8h1M18 11.5h1M18 15h1" />
      </svg>
    );
  if (name === 'leaf')
    return (
      <svg {...common}>
        <path d="M5 23C5 12 12 5 23 5c0 11-6.5 18-18 18Z" />
        <path d="M5 23 15.5 12.5M9.5 18.5H15M12.5 15.5V10.5" />
      </svg>
    );
  if (name === 'arch')
    return (
      <svg {...common}>
        <path d="M5 24V13a9 9 0 0 1 18 0v11" />
        <path d="M10 24V14a4 4 0 0 1 8 0v10" />
        <path d="M3 24h22M14 5V2.5" />
      </svg>
    );
  if (name === 'column')
    return (
      <svg {...common}>
        <path d="M5 6h18M6.5 24h15M7 9.5h14" />
        <path d="M9.5 9.5v11M14 9.5v11M18.5 9.5v11" />
        <path d="M7.5 24v-3.5h13V24" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M14 4v6M7.5 15.5 14 10l6.5 5.5" />
      <path d="M8.5 15.5h11l-2 5h-7l-2-5ZM14 20.5V24M9.5 24h9" />
    </svg>
  );
}

function buildDossierText({ brief, ref, issued }: Dossier) {
  const typology = TYPOLOGIES.find((t) => t.id === brief.typology)?.name ?? '—';
  const sensibility = SENSIBILITIES.find((s) => s.id === brief.sensibility)?.name ?? '—';
  const engagement = ENGAGEMENTS.find((e) => e.id === brief.engagement);
  const frame =
    engagement?.id === 'full'
      ? `${formatINR(brief.area * 8500)} – ${formatINR(brief.area * 14000)} (at ₹8,500–14,000 / sq. ft. × ${formatSqft(brief.area)}${brief.area >= MAX_AREA ? '+' : ''} sq ft)`
      : (engagement?.frame ?? '—');

  const lines = [
    'THE BOMBAY DESIGN PROJECT',
    'PRIVATE COMMISSION DOSSIER',
    `Ref. ${ref}  ·  Issued ${issued}`,
    '',
    'PREPARED FOR',
    `Name:       ${brief.name.trim()}`,
    `Email:      ${brief.email.trim()}`,
    `Phone:      ${brief.phone.trim() || '—'}`,
    '',
    'THE BRIEF',
    `Typology:     ${typology}`,
    `Scale:        ${formatSqft(brief.area)}${brief.area >= MAX_AREA ? '+' : ''} sq ft`,
    `Location:     ${brief.location.trim()}`,
    `Site status:  ${brief.siteStatus || 'To be confirmed'}`,
    `Sensibility:  ${sensibility}`,
    `Engagement:   ${engagement?.name ?? '—'}`,
    `Timeline:     ${brief.timeline}`,
    `Indicative investment frame: ${frame}`,
    '',
  ];
  if (brief.notes.trim()) {
    lines.push('NOTES FROM THE CLIENT', brief.notes.trim(), '');
  }
  lines.push(
    'WHAT HAPPENS NEXT',
    '01 — A founding partner reads this brief personally and replies within two working days.',
    '02 — A 45-minute conversation, followed by a site or site-brief walk when it feels right.',
    '03 — A written concept proposal with scope, fee confirmation and programme.',
    '',
    'The Bombay Design Project · Studio 402, Kalaghoda Arts Precinct, Mumbai 400001',
    'hello@bombaydesignproject.com · +91 22 4000 1908 · bombaydesignproject.com',
    '',
    'This dossier is a summary of an expression of interest and does not constitute a contract.',
  );
  return lines.join('\n');
}

export default function Inquire() {
  usePageMeta(
    'Private Commission — Begin a Brief',
    'Begin a private commission with The Bombay Design Project. A four-step brief builder — typology, scale, sensibility and engagement — with a live 3D brass-and-stone study, producing a formatted Commission Dossier.',
  );

  const routeLocation = useLocation();
  const presetName = (routeLocation.state as { engagement?: string } | null)?.engagement;
  const presetEngagement = ENGAGEMENTS.find((e) => e.name === presetName)?.id ?? 'full';

  const stageRef = useRef<HTMLDivElement>(null);
  const builderRef = useRef<HTMLDivElement>(null);
  const stageInView = useInViewRef(stageRef, { rootMargin: '180px 0px' });
  const mainInView = useInViewRef(stageRef, { rootMargin: '420px 0px' });
  const { ready } = useSite();

  const [{ step, dir }, setPair] = useState<{ step: number; dir: number }>({ step: 0, dir: 1 });
  const [brief, setBrief] = useState<Brief>(() => ({
    typology: '',
    area: 6500,
    location: '',
    siteStatus: '',
    sensibility: '',
    engagement: presetEngagement,
    timeline: '',
    name: '',
    email: '',
    phone: '',
    notes: '',
  }));
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<Dossier | null>(null);
  const [copied, setCopied] = useState(false);
  const [printHint, setPrintHint] = useState('');

  const atMax = brief.area >= MAX_AREA;
  const pct = ((brief.area - MIN_AREA) / (MAX_AREA - MIN_AREA)) * 100;

  const typologyName = TYPOLOGIES.find((t) => t.id === brief.typology)?.name;
  const sensibilityName = SENSIBILITIES.find((s) => s.id === brief.sensibility)?.name;
  const engagementInfo = ENGAGEMENTS.find((e) => e.id === brief.engagement);

  let readout = '';
  if (step === 0)
    readout = typologyName
      ? `${typologyName} · ${formatSqft(brief.area)}${atMax ? '+' : ''} sq ft`
      : 'Awaiting typology — choose the room you have in mind';
  if (step === 1)
    readout = `${formatSqft(brief.area)}${atMax ? '+' : ''} sq ft${brief.location.trim() ? ` · ${brief.location.trim()}` : ' · location to confirm'}`;
  if (step === 2)
    readout = sensibilityName
      ? `${sensibilityName} · ${typologyName ?? 'Typology to confirm'}`
      : 'Awaiting sensibility — what should the room feel like?';
  if (step === 3)
    readout = `${engagementInfo?.name ?? 'Engagement'}${brief.timeline ? ` · ${brief.timeline}` : ''}${brief.name.trim() ? ` · ${brief.name.trim()}` : ''}`;

  useEffect(() => {
    if (submitted) {
      stopScroll();
      document.body.classList.add('dossier-open');
    } else {
      document.body.classList.remove('dossier-open');
    }
    return () => {
      document.body.classList.remove('dossier-open');
    };
  }, [submitted]);

  const closeDossier = () => {
    setSubmitted(null);
    startScroll();
  };

  useEffect(() => {
    if (!submitted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDossier();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [submitted]);

  const update = <K extends keyof Brief>(key: K, value: Brief[K]) => {
    setBrief((b) => ({ ...b, [key]: value }));
    if (error) setError('');
  };

  const validate = (s: number): string => {
    if (s === 0 && !brief.typology) return 'Choose the typology that best fits your commission.';
    if (s === 1 && brief.location.trim().length < 2) return 'Tell us where the project is located — a city is enough for now.';
    if (s === 2 && !brief.sensibility) return 'Choose the sensibility that draws you in.';
    if (s === 3) {
      if (!brief.engagement) return 'Choose an engagement frame.';
      if (!brief.timeline) return 'Let us know your preferred timeline.';
      if (brief.name.trim().length < 2) return 'Please share your full name.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(brief.email.trim())) return 'Please enter a valid email address.';
    }
    return '';
  };

  const scrollBuilderOnMobile = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches && builderRef.current) {
      scrollToElement(builderRef.current, -72);
    }
  };

  const goNext = () => {
    const err = validate(step);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    if (step < 3) {
      setPair({ step: step + 1, dir: 1 });
      scrollBuilderOnMobile();
    }
  };

  const goBack = () => {
    setError('');
    setPair({ step: Math.max(0, step - 1), dir: -1 });
    scrollBuilderOnMobile();
  };

  const jump = (target: number) => {
    if (target === step) return;
    if (target > step) {
      for (let s = step; s < target; s++) {
        const err = validate(s);
        if (err) {
          setError(err);
          return;
        }
      }
    }
    setError('');
    setPair({ step: target, dir: target > step ? 1 : -1 });
    scrollBuilderOnMobile();
  };

  const finalize = () => {
    const err = validate(3);
    if (err) {
      setError(err);
      return;
    }
    const now = new Date();
    const issued = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }).format(now);
    const ref = `TBD/${String(now.getFullYear()).slice(2)}/${Math.floor(1000 + Math.random() * 9000)}`;
    setError('');
    setCopied(false);
    setSubmitted({ brief: { ...brief }, ref, issued });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 3) goNext();
    else finalize();
  };

  const copyDossier = async () => {
    if (!submitted) return;
    const text = buildDossierText(submitted);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        const ok = document.execCommand('copy');
        setCopied(ok);
      } catch {
        setCopied(false);
      }
      document.body.removeChild(ta);
    }
    window.setTimeout(() => setCopied(false), 2200);
  };

  const downloadDossier = () => {
    if (!submitted) return;
    const blob = new Blob([buildDossierText(submitted)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${submitted.ref.replace(/[^\w]+/g, '-')}-commission-dossier.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const printDossier = () => {
    setPrintHint('In the print dialog choose “Save as PDF” to keep a copy.');
    window.setTimeout(() => setPrintHint(''), 4200);
    window.setTimeout(() => window.print(), 60);
  };

  const sliderStyle = {
    '--range-fill': `linear-gradient(to right, #B89768 0%, #DDB67E ${pct}%, rgba(245,242,235,0.16) ${pct}%, rgba(245,242,235,0.16) 100%)`,
  } as CSSProperties;

  const engagementHere = engagementInfo ?? ENGAGEMENTS[1];
  const frameHere =
    engagementHere.id === 'full'
      ? `${formatINR(brief.area * 8500)} – ${formatINR(brief.area * 14000)}`
      : engagementHere.frame;

  return (
    <>
      <section
        data-nav-theme="dark"
        aria-label="Begin a private commission — brief builder"
        className="relative overflow-hidden bg-[#110f0d] text-limestone"
      >
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-30" />

        <div className="relative mx-auto grid max-w-[1920px] grid-cols-12">
          {/* ── Left: the brief builder ─────────────────────────────── */}
          <div
            ref={builderRef}
            className="order-2 col-span-12 flex flex-col px-5 pb-10 pt-9 md:px-8 lg:order-1 lg:col-span-7 lg:min-h-[100svh] lg:pl-12 lg:pr-8 lg:pt-[100px] xl:pl-16 xl:pr-14"
          >
            <Reveal y={18}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <IndexTag dark index="08" label="Private Commission — The Brief Builder" />
                <Meta className="hidden text-limestone/35 sm:block">Six commissions a year · 2026–27 open</Meta>
              </div>
              <h1 className="mt-5 font-display text-[clamp(2.3rem,4.2vw,4rem)] font-light leading-[0.9] tracking-[-0.034em] text-limestone">
                Begin a <span className="italic text-brass">private commission.</span>
              </h1>
              <p className="mt-4 max-w-[500px] font-sans text-[12px] font-light leading-[1.85] text-limestone/55">
                Four short movements. Answer as much as you know today — the studio reads every brief personally
                and replies within two working days.
              </p>
            </Reveal>

            {/* Progress rail */}
            <Reveal y={12} delay={0.08}>
              <div className="mt-7 grid grid-cols-4 gap-1.5">
                {STEPS.map((s, i) => {
                  const active = i === step;
                  const done = i < step;
                  return (
                    <button
                      key={s}
                      type="button"
                      data-cursor="link"
                      aria-current={active ? 'step' : undefined}
                      aria-label={`Step ${i + 1}: ${s}`}
                      onClick={() => jump(i)}
                      className="group text-left"
                    >
                      <span
                        className={`block h-[2px] w-full rounded-full transition-all duration-700 ease-silk ${
                          active ? 'bg-brass' : done ? 'bg-brass/55' : 'bg-limestone/12 group-hover:bg-limestone/30'
                        }`}
                      />
                      <span
                        className={`mt-2.5 flex items-baseline gap-2 font-sans text-[8px] font-semibold uppercase tracking-[0.14em] transition-colors duration-500 sm:text-[8.5px] ${
                          active ? 'text-brass' : done ? 'text-limestone/55' : 'text-limestone/28'
                        }`}
                      >
                        <span>0{i + 1}</span>
                        <span className="truncate">
                          <span className="sm:hidden">{STEP_SHORT[i]}</span>
                          <span className="hidden sm:inline">{s}</span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </Reveal>

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate className="mt-7 flex flex-1 flex-col">
              <div className="relative flex-1">
                <AnimatePresence mode="wait" custom={dir} initial={false}>
                  <motion.div
                    key={step}
                    custom={dir}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.42, ease: EASE_SILK }}
                  >
                    {/* ── Step 1 · Typology ─────────────────────────── */}
                    {step === 0 && (
                      <fieldset>
                        <legend className="font-display text-[clamp(1.5rem,2.2vw,1.95rem)] font-light leading-[1.1] tracking-[-0.02em] text-limestone/92">
                          What kind of room are we making?
                        </legend>
                        <p className="mt-1.5 font-sans text-[11px] font-light text-limestone/60">
                          Choose the closest typology — we will refine it together.
                        </p>
                        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {TYPOLOGIES.map((t, i) => {
                            const selected = brief.typology === t.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                data-cursor="link"
                                aria-pressed={selected}
                                onClick={() => update('typology', t.id)}
                                className={`group relative flex items-start gap-4 rounded-[18px] border p-4 text-left transition-all duration-500 ease-silk md:p-4.5 ${
                                  selected
                                    ? 'border-brass bg-brass/[0.1] shadow-[0_20px_44px_-26px_rgba(184,151,104,0.7)]'
                                    : 'border-limestone/10 bg-limestone/[0.025] hover:border-limestone/28 hover:bg-limestone/[0.05]'
                                }`}
                              >
                                <span
                                  className={`mt-0.5 shrink-0 transition-colors duration-500 ${
                                    selected ? 'text-brass' : 'text-limestone/45 group-hover:text-limestone/80'
                                  }`}
                                >
                                  <TypoIcon name={t.icon} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-baseline justify-between gap-3">
                                    <span
                                      className={`font-display text-[22px] font-light leading-none tracking-[-0.015em] transition-colors duration-500 ${
                                        selected ? 'text-limestone' : 'text-limestone/88'
                                      }`}
                                    >
                                      {t.name}
                                    </span>
                                    <span
                                      className={`font-sans text-[8px] font-semibold tracking-[0.16em] ${
                                        selected ? 'text-brass' : 'text-limestone/25'
                                      }`}
                                    >
                                      0{i + 1}
                                    </span>
                                  </span>
                                  <span className="mt-2 block font-sans text-[10.5px] font-light leading-[1.55] text-limestone/48">
                                    {t.note}
                                  </span>
                                </span>
                                <span
                                  className={`absolute bottom-3.5 right-3.5 flex h-[18px] w-[18px] items-center justify-center rounded-full border transition-all duration-500 ${
                                    selected ? 'border-brass bg-brass text-ink' : 'border-limestone/15 text-transparent'
                                  }`}
                                >
                                  <PlusMark size={8} />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                    )}

                    {/* ── Step 2 · Scale & Place ────────────────────── */}
                    {step === 1 && (
                      <div>
                        <h2 className="font-display text-[clamp(1.5rem,2.2vw,1.95rem)] font-light leading-[1.1] tracking-[-0.02em] text-limestone/92">
                          How much space, and where?
                        </h2>
                        <p className="mt-1.5 font-sans text-[11px] font-light text-limestone/42">
                          A rough footprint is enough — slide to the nearest scale.
                        </p>

                        {/* Area readout */}
                        <div className="mt-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                          <div className="flex items-baseline gap-2.5">
                            <span className="font-display text-[clamp(3.2rem,6vw,4.9rem)] font-light leading-[0.78] tracking-[-0.04em] text-limestone tabular-nums">
                              {formatSqft(brief.area)}
                              {atMax && <span className="text-brass">+</span>}
                            </span>
                            <span className="pb-1 font-sans text-[9px] font-semibold uppercase tracking-[0.2em] text-limestone/40">
                              sq ft
                            </span>
                          </div>
                          <p className="pb-1 font-display text-[17px] font-light italic leading-[1.25] text-brass/90">
                            {areaNote(brief.area)}
                          </p>
                        </div>

                        {/* Slider */}
                        <div className="relative mt-4">
                          <div className="pointer-events-none absolute inset-x-0 top-[1px] flex justify-between">
                            {[0, 0.333, 0.667, 1].map((p) => (
                              <span key={p} className="h-1.5 w-px bg-limestone/20" />
                            ))}
                          </div>
                          <input
                            type="range"
                            min={MIN_AREA}
                            max={MAX_AREA}
                            step={AREA_STEP}
                            value={brief.area}
                            aria-label="Approximate area in square feet, from 2,500 to 25,000 and above"
                            aria-valuetext={`${formatSqft(brief.area)}${atMax ? ' or more' : ''} square feet`}
                            data-cursor="DRAG"
                            style={sliderStyle}
                            onChange={(e) => update('area', parseFloat(e.target.value))}
                            className="tbdp-range relative w-full"
                          />
                          <div className="mt-1 flex justify-between font-sans text-[8px] font-medium uppercase tracking-[0.16em] text-limestone/32">
                            <span>2,500</span>
                            <span>10,000</span>
                            <span>18,000</span>
                            <span>25,000+</span>
                          </div>
                        </div>

                        {/* Location */}
                        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div>
                            <label htmlFor="brief-location" className={labelCls}>
                              Location — City &amp; Country
                            </label>
                            <input
                              id="brief-location"
                              type="text"
                              autoComplete="off"
                              list="tbdp-city-list"
                              value={brief.location}
                              onChange={(e) => update('location', e.target.value)}
                              placeholder="e.g. Worli, Mumbai"
                              className={inputCls}
                            />
                            <datalist id="tbdp-city-list">
                              {CITIES.map((c) => (
                                <option key={c} value={c} />
                              ))}
                            </datalist>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {CITIES.map((c) => {
                                const active = brief.location.trim() === c;
                                return (
                                  <button
                                    key={c}
                                    type="button"
                                    data-cursor="link"
                                    onClick={() => update('location', c)}
                                    className={`rounded-full border px-3 py-1.5 font-sans text-[8px] font-semibold uppercase tracking-[0.14em] transition-all duration-500 ${
                                      active
                                        ? 'border-brass bg-brass text-ink'
                                        : 'border-limestone/12 text-limestone/45 hover:border-limestone/35 hover:text-limestone'
                                    }`}
                                  >
                                    {c}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <span className={labelCls}>Site status — Where it stands today</span>
                            <div className="grid grid-cols-2 gap-2">
                              {SITE_STATUS.map((s) => {
                                const active = brief.siteStatus === s;
                                return (
                                  <button
                                    key={s}
                                    type="button"
                                    data-cursor="link"
                                    aria-pressed={active}
                                    onClick={() => update('siteStatus', active ? '' : s)}
                                    className={`rounded-[14px] border px-3.5 py-3 text-left font-sans text-[10px] font-medium leading-[1.35] tracking-[0.02em] transition-all duration-500 ease-silk ${
                                      active
                                        ? 'border-brass bg-brass/[0.1] text-limestone'
                                        : 'border-limestone/10 bg-limestone/[0.025] text-limestone/55 hover:border-limestone/28 hover:text-limestone/85'
                                    }`}
                                  >
                                    {s}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ── Step 3 · Sensibility ──────────────────────── */}
                    {step === 2 && (
                      <fieldset>
                        <legend className="font-display text-[clamp(1.5rem,2.2vw,1.95rem)] font-light leading-[1.1] tracking-[-0.02em] text-limestone/92">
                          What should it feel like to live in?
                        </legend>
                        <p className="mt-1.5 font-sans text-[11px] font-light text-limestone/42">
                          Pick the sensibility that draws you in — not a style, a temperature.
                        </p>
                        <div className="mt-5 space-y-2.5" role="group" aria-label="Sensibility options">
                          {SENSIBILITIES.map((s, i) => {
                            const selected = brief.sensibility === s.id;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                data-cursor="link"
                                aria-pressed={selected}
                                onClick={() => update('sensibility', s.id)}
                                className={`group flex w-full items-center gap-4 rounded-[18px] border p-3.5 text-left transition-all duration-500 ease-silk md:gap-5 md:px-5 md:py-4 ${
                                  selected
                                    ? 'border-brass bg-brass/[0.1] shadow-[0_20px_44px_-26px_rgba(184,151,104,0.7)]'
                                    : 'border-limestone/10 bg-limestone/[0.025] hover:border-limestone/28 hover:bg-limestone/[0.05]'
                                }`}
                              >
                                <span className="flex shrink-0 -space-x-1.5">
                                  {s.palette.map((c) => (
                                    <span
                                      key={c}
                                      className="h-8 w-8 rounded-full border border-limestone/20 shadow-[0_4px_12px_rgba(0,0,0,0.4)] md:h-9 md:w-9"
                                      style={{ background: c }}
                                    />
                                  ))}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-baseline gap-3">
                                    <span className="font-sans text-[8px] font-semibold tracking-[0.16em] text-limestone/28">
                                      0{i + 1}
                                    </span>
                                    <span
                                      className={`font-display text-[clamp(1.35rem,2vw,1.65rem)] font-light leading-none tracking-[-0.018em] ${
                                        selected ? 'text-limestone' : 'text-limestone/88'
                                      }`}
                                    >
                                      {s.name}
                                    </span>
                                  </span>
                                  <span className="mt-1.5 block font-sans text-[10.5px] font-light leading-[1.55] text-limestone/48">
                                    {s.note}
                                  </span>
                                </span>
                                <span
                                  className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border transition-all duration-500 ${
                                    selected
                                      ? 'rotate-90 border-brass bg-brass text-ink'
                                      : 'border-limestone/15 text-limestone/35 group-hover:border-limestone/40 group-hover:text-limestone'
                                  }`}
                                >
                                  <PlusMark size={9} />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                    )}

                    {/* ── Step 4 · Engagement & client ──────────────── */}
                    {step === 3 && (
                      <div>
                        <h2 className="font-display text-[clamp(1.5rem,2.2vw,1.95rem)] font-light leading-[1.1] tracking-[-0.02em] text-limestone/92">
                          How would you like to commission it?
                        </h2>
                        <p className="mt-1.5 font-sans text-[11px] font-light text-limestone/42">
                          Choose a frame now — the exact scope is shaped together after we speak.
                        </p>

                        {/* Engagement options */}
                        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3" role="group" aria-label="Engagement frame">
                          {ENGAGEMENTS.map((e) => {
                            const selected = brief.engagement === e.id;
                            return (
                              <button
                                key={e.id}
                                type="button"
                                data-cursor="link"
                                aria-pressed={selected}
                                onClick={() => update('engagement', e.id)}
                                className={`relative flex flex-col rounded-[18px] border p-4 text-left transition-all duration-500 ease-silk ${
                                  selected
                                    ? 'border-brass bg-brass/[0.1] shadow-[0_20px_44px_-26px_rgba(184,151,104,0.7)]'
                                    : 'border-limestone/10 bg-limestone/[0.025] hover:border-limestone/28 hover:bg-limestone/[0.05]'
                                }`}
                              >
                                <span className="flex items-center justify-between gap-2">
                                  <span
                                    className={`font-sans text-[8px] font-semibold uppercase tracking-[0.18em] ${
                                      selected ? 'text-brass' : 'text-limestone/30'
                                    }`}
                                  >
                                    {e.frame}
                                  </span>
                                  <span
                                    className={`flex h-4 w-4 items-center justify-center rounded-full border transition-all duration-500 ${
                                      selected ? 'border-brass bg-brass text-ink' : 'border-limestone/15 text-transparent'
                                    }`}
                                  >
                                    <PlusMark size={7} />
                                  </span>
                                </span>
                                <span className="mt-2.5 font-display text-[21px] font-light leading-[1.05] tracking-[-0.015em] text-limestone/92">
                                  {e.name}
                                </span>
                                <span className="mt-2 block font-sans text-[9.5px] font-light leading-[1.55] text-limestone/45">
                                  {e.note}
                                </span>
                                <span className="mt-3 block font-sans text-[8px] font-medium uppercase tracking-[0.16em] text-limestone/30">
                                  {e.duration}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Timeline */}
                        <div className="mt-5">
                          <span className={labelCls}>Preferred timeline</span>
                          <div className="flex flex-wrap gap-2" role="group" aria-label="Preferred timeline">
                            {TIMELINES.map((t) => {
                              const active = brief.timeline === t;
                              return (
                                <button
                                  key={t}
                                  type="button"
                                  data-cursor="link"
                                  aria-pressed={active}
                                  onClick={() => update('timeline', t)}
                                  className={`rounded-full border px-4 py-2.5 font-sans text-[9px] font-semibold uppercase tracking-[0.14em] transition-all duration-500 ${
                                    active
                                      ? 'border-brass bg-brass text-ink'
                                      : 'border-limestone/12 text-limestone/50 hover:border-limestone/35 hover:text-limestone'
                                  }`}
                                >
                                  {t}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Client details */}
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label htmlFor="brief-name" className={labelCls}>
                              Full name *
                            </label>
                            <input
                              id="brief-name"
                              type="text"
                              autoComplete="name"
                              value={brief.name}
                              onChange={(e) => update('name', e.target.value)}
                              placeholder="Your name"
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label htmlFor="brief-email" className={labelCls}>
                              Email *
                            </label>
                            <input
                              id="brief-email"
                              type="email"
                              autoComplete="email"
                              value={brief.email}
                              onChange={(e) => update('email', e.target.value)}
                              placeholder="you@example.com"
                              className={inputCls}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label htmlFor="brief-notes" className={labelCls}>
                              A line about the site, the brief or a room you already love (optional)
                            </label>
                            <textarea
                              id="brief-notes"
                              rows={2}
                              value={brief.notes}
                              onChange={(e) => update('notes', e.target.value)}
                              placeholder="e.g. A sea-facing 4BHK in Worli; we want long evenings and a room for my mother’s books."
                              className={`${inputCls} resize-none leading-[1.65]`}
                            />
                          </div>
                        </div>
                        <p className="mt-3 flex items-start gap-2 font-sans text-[9.5px] font-light leading-[1.6] text-limestone/32">
                          <span className="mt-[2px] block h-1 w-1 shrink-0 rounded-full bg-brass/70" />
                          This brief stays in your browser until you seal it. Sealing prepares a dossier on this
                          device — nothing is transmitted automatically.
                        </p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Error */}
              <div aria-live="polite" className="min-h-[26px]">
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2.5 pt-3 font-sans text-[10.5px] font-medium leading-[1.5] tracking-[0.02em] text-[#E4A777]"
                  >
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#E4A777]/60 font-display text-[11px] italic leading-none">
                      !
                    </span>
                    {error}
                  </motion.p>
                )}
              </div>

              {/* Controls */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-limestone/10 pt-5">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={goBack}
                    data-cursor="link"
                    className="group inline-flex items-center gap-2.5 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] text-limestone/50 transition-colors hover:text-limestone"
                  >
                    <ArrowLeft size={14} className="transition-transform duration-500 group-hover:-translate-x-1" />
                    Back
                  </button>
                ) : (
                  <span className="font-sans text-[8.5px] font-medium uppercase tracking-[0.18em] text-limestone/28">
                    Indicative fees · final proposal after our first conversation
                  </span>
                )}

                <div className="ml-auto flex items-center gap-5">
                  <span className="hidden font-sans text-[8.5px] font-medium uppercase tracking-[0.2em] text-limestone/35 sm:block">
                    {String(step + 1).padStart(2, '0')} / 04
                  </span>
                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={goNext}
                      data-cursor="EXPLORE"
                      className="group inline-flex items-center gap-4 rounded-full border border-brass bg-brass px-6 py-3.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-ink transition-all duration-500 ease-silk hover:border-limestone hover:bg-limestone"
                    >
                      Continue
                      <ArrowRight size={15} className="transition-transform duration-500 ease-silk group-hover:translate-x-1" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      data-cursor="EXPLORE"
                      className="group inline-flex items-center gap-3.5 rounded-full border border-brass bg-brass px-6 py-3.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-ink transition-all duration-500 ease-silk hover:border-limestone hover:bg-limestone"
                    >
                      <span>Seal &amp; Request Commission</span>
                      <SpiralSeal className="h-5 w-5 opacity-80 transition-transform duration-700 group-hover:rotate-90" />
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* ── Right: live 3D centrepiece ─────────────────────────── */}
          <div className="relative order-1 col-span-12 lg:sticky lg:top-0 lg:order-2 lg:col-span-5 lg:h-[100svh] lg:self-start">
            <div
              ref={stageRef}
              className="relative h-[48svh] min-h-[340px] w-full overflow-hidden border-b border-limestone/10 lg:h-full lg:border-b-0"
            >
              <InquiryScene active={stageInView && mainInView && ready} step={step} />

              <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-4 top-[88px] rounded-2xl border border-limestone/12 bg-[#0c0b09]/55 px-4 py-3 backdrop-blur-xl md:left-6 lg:top-[104px]">
                  <span className="block font-sans text-[8px] font-semibold uppercase tracking-[0.2em] text-brass">
                    Commission Study — No. 08
                  </span>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={step}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.3, ease: EASE_SILK }}
                      className="mt-1.5 block font-display text-[20px] font-light italic leading-none text-limestone"
                    >
                      {STEP_TITLES[step]}
                    </motion.span>
                  </AnimatePresence>
                </div>

                <div className="absolute right-4 top-[88px] flex items-center gap-2 rounded-full border border-limestone/12 bg-[#0c0b09]/55 px-3.5 py-2 backdrop-blur-xl md:right-6 lg:top-[104px]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brass opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brass" />
                  </span>
                  <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.18em] text-limestone/70">
                    Real-time 3D
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090807] via-[#090807]/82 to-transparent px-4 pb-5 pt-24 lg:px-6 lg:pb-6">
                  <div className="flex items-end justify-between gap-5">
                    <div className="min-w-0">
                      <span className="block font-sans text-[8px] font-semibold uppercase tracking-[0.2em] text-brass/90">
                        Your brief, so far — step 0{step + 1} / 04
                      </span>
                      <motion.p
                        key={step}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE_SILK }}
                        className="mt-2 truncate font-display text-[clamp(1.15rem,1.9vw,1.5rem)] font-light italic leading-none text-limestone/90"
                      >
                        {readout}
                      </motion.p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 pb-1">
                      {STEPS.map((_, i) => (
                        <span
                          key={i}
                          className={`h-1.5 rounded-full transition-all duration-700 ease-silk ${
                            i === step ? 'w-5 bg-brass' : i < step ? 'w-1.5 bg-brass/50' : 'w-1.5 bg-limestone/20'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 hidden font-sans text-[8px] font-medium uppercase tracking-[0.2em] text-limestone/30 sm:block">
                    Travertine &amp; unlacquered brass · A study for your first room
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Commission Dossier overlay (portalled to <body> so it sits above the fixed header) ── */}
      {submitted &&
        createPortal(
          <div
            id="commission-dossier"
            role="dialog"
            aria-modal="true"
            aria-label="Commission dossier summary"
            data-lenis-prevent
            className="fixed inset-0 z-[130] overflow-y-auto bg-[#090807]/90 px-3 py-5 backdrop-blur-xl md:px-8 md:py-10"
          >
          <div className="mx-auto w-full max-w-[900px]">
            {/* Toolbar */}
            <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
              <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-limestone/55">
                [ Commission Dossier — {submitted.ref} ]
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={printDossier} data-cursor="link" className={dossierBtnCls}>
                  Print / Save PDF
                </button>
                <button type="button" onClick={downloadDossier} data-cursor="link" className={dossierBtnCls}>
                  Download .txt
                </button>
                <button type="button" onClick={copyDossier} data-cursor="link" className={dossierBtnCls}>
                  {copied ? 'Copied ✓' : 'Copy summary'}
                </button>
                <button
                  type="button"
                  onClick={closeDossier}
                  data-cursor="link"
                  className="rounded-full border border-brass bg-brass px-4 py-2 font-sans text-[8.5px] font-semibold uppercase tracking-[0.16em] text-ink transition-all duration-500 ease-silk hover:border-limestone hover:bg-limestone"
                >
                  ← Edit brief
                </button>
              </div>
            </div>
            {printHint && (
              <p className="no-print mb-3 text-right font-sans text-[9px] font-medium uppercase tracking-[0.16em] text-brass/80">
                {printHint}
              </p>
            )}

            {/* Paper */}
            <motion.article
              initial={{ opacity: 0, y: 26, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: EASE_SILK }}
              className="dossier-paper dossier-sheet relative overflow-hidden rounded-[6px] px-6 py-8 text-ink shadow-[0_60px_140px_-40px_rgba(0,0,0,0.8)] md:px-14 md:py-12"
            >
              {/* decorative hairlines */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-brass" />
              <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-ink/[0.05]" />
              <div className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full border border-ink/[0.06]" />

              {/* Letterhead */}
              <header className="relative flex flex-wrap items-start justify-between gap-6 border-b border-ink/15 pb-6">
                <div className="flex items-center gap-3.5">
                  <Monogram className="h-8 w-11" />
                  <span className="flex flex-col gap-1 font-sans text-[8.5px] font-semibold uppercase leading-none tracking-[0.22em] text-ink">
                    <span>The Bombay</span>
                    <span className="text-ink/55">Design Project</span>
                  </span>
                </div>
                <div className="text-right">
                  <span className="block font-sans text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#96744a]">
                    Commission Dossier
                  </span>
                  <span className="mt-1.5 block font-sans text-[9px] font-medium uppercase tracking-[0.16em] text-ink/50">
                    Ref. {submitted.ref} · Issued {submitted.issued}
                  </span>
                </div>
              </header>

              {/* Title */}
              <div className="relative mt-8 grid grid-cols-12 items-end gap-x-5 gap-y-4 md:mt-10">
                <div className="col-span-12 md:col-span-8">
                  <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/40">
                    Prepared for {submitted.brief.name.trim()}
                  </span>
                  <h2 className="mt-3 font-display text-[clamp(2.3rem,5vw,4.1rem)] font-light leading-[0.92] tracking-[-0.03em] text-ink">
                    A brief for {submitted.brief.typology === 'object' ? 'an' : 'a'}{' '}
                    <span className="italic text-[#96744a]">
                      {TYPOLOGIES.find((t) => t.id === submitted.brief.typology)?.name.toLowerCase() ?? 'commission'}
                    </span>
                    <span className="text-ink">,</span>
                  </h2>
                  <p className="mt-3 max-w-[480px] font-sans text-[11.5px] font-light leading-[1.8] text-ink/58">
                    A summary of your expression of interest, as received by the studio. A founding partner will
                    read this personally and reply within two working days.
                  </p>
                </div>
                <div className="col-span-12 flex justify-start md:col-span-4 md:justify-end">
                  <SpiralSeal className="h-[104px] w-[104px] opacity-70" />
                </div>
              </div>

              <div className="mt-8 h-px w-full bg-ink/12" />

              {/* Brief ledger */}
              <div className="mt-8 grid grid-cols-12 gap-x-8 gap-y-8">
                <div className="col-span-12 md:col-span-7">
                  <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/40">
                    [ 01 — The Brief ]
                  </span>
                  <dl className="mt-4">
                    {[
                      ['Typology', TYPOLOGIES.find((t) => t.id === submitted.brief.typology)?.name ?? '—'],
                      [
                        'Scale',
                        `${formatSqft(submitted.brief.area)}${submitted.brief.area >= MAX_AREA ? '+' : ''} sq ft`,
                      ],
                      ['Location', submitted.brief.location.trim()],
                      ['Site status', submitted.brief.siteStatus || 'To be confirmed with the studio'],
                      ['Sensibility', SENSIBILITIES.find((s) => s.id === submitted.brief.sensibility)?.name ?? '—'],
                      [
                        'Engagement',
                        ENGAGEMENTS.find((e) => e.id === submitted.brief.engagement)?.name ?? '—',
                      ],
                      ['Timeline', submitted.brief.timeline],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex flex-col gap-1 border-b border-ink/[0.08] py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                      >
                        <dt className="shrink-0 font-sans text-[8.5px] font-semibold uppercase tracking-[0.18em] text-ink/40">
                          {label}
                        </dt>
                        <dd className="font-display text-[20px] font-light leading-[1.15] tracking-[-0.012em] text-ink sm:text-right">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="col-span-12 md:col-span-5">
                  <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/40">
                    [ 02 — Investment Frame ]
                  </span>
                  <div className="mt-4 rounded-[16px] border border-ink/12 bg-ink/[0.035] p-5">
                    <span className="block font-sans text-[8px] font-semibold uppercase tracking-[0.18em] text-[#96744a]">
                      Indicative · {engagementHere.name}
                    </span>
                    <span className="mt-2 block whitespace-nowrap font-display text-[clamp(1.6rem,2.6vw,2.25rem)] font-light leading-[1.05] tracking-[-0.025em] text-ink">
                      {frameHere}
                    </span>
                    <span className="mt-2.5 block font-sans text-[9.5px] font-light leading-[1.65] text-ink/50">
                      {engagementHere.id === 'full'
                        ? `At ₹8,500–14,000 / sq. ft. × ${formatSqft(submitted.brief.area)}${submitted.brief.area >= MAX_AREA ? '+' : ''} sq ft. Exclusive of GST; confirmed after site review.`
                        : 'Indicative start, exclusive of GST; confirmed in the written proposal after our first conversation.'}
                    </span>
                    <div className="mt-4 flex items-center gap-2 border-t border-ink/10 pt-3.5 font-sans text-[8.5px] font-semibold uppercase tracking-[0.16em] text-ink/45">
                      <span className="h-1 w-1 rounded-full bg-[#96744a]" />
                      Typ. duration {engagementHere.duration}
                    </div>
                  </div>

                  <span className="mt-6 block font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/40">
                    [ 03 — Client ]
                  </span>
                  <div className="mt-3 space-y-2 font-sans text-[11.5px] font-light leading-[1.6] text-ink/70">
                    <p className="font-display text-[21px] font-light leading-none text-ink">
                      {submitted.brief.name.trim()}
                    </p>
                    <p>{submitted.brief.email.trim()}</p>
                    {submitted.brief.phone.trim() && <p>{submitted.brief.phone.trim()}</p>}
                  </div>
                </div>
              </div>

              {/* Notes */}
              {submitted.brief.notes.trim() && (
                <div className="mt-8 rounded-[16px] border-l-2 border-[#96744a] bg-ink/[0.025] px-5 py-5">
                  <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/40">
                    [ 04 — Notes from the Client ]
                  </span>
                  <p className="mt-3 max-w-[660px] font-display text-[20px] font-light italic leading-[1.45] text-ink/82">
                    “{submitted.brief.notes.trim()}”
                  </p>
                </div>
              )}

              {/* Next steps */}
              <div className="mt-9">
                <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/40">
                  [ 05 — What Happens Next ]
                </span>
                <div className="mt-4 grid grid-cols-1 gap-6 border-t border-ink/12 pt-5 sm:grid-cols-3">
                  {[
                    ['01', 'A personal reply', 'A founding partner reads this brief and replies within two working days.'],
                    ['02', 'A first conversation', 'Forty-five unhurried minutes, then a site or site-brief walk when it feels right.'],
                    ['03', 'A written proposal', 'Concept direction, scope, fee confirmation and programme — before any commitment.'],
                  ].map(([n, t, b]) => (
                    <div key={n}>
                      <span className="font-display text-[26px] font-light italic leading-none text-[#96744a]">
                        {n}
                      </span>
                      <h3 className="mt-2.5 font-display text-[21px] font-light leading-[1.1] tracking-[-0.012em] text-ink">
                        {t}
                      </h3>
                      <p className="mt-2 font-sans text-[10.5px] font-light leading-[1.75] text-ink/55">{b}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Signatures */}
              <footer className="mt-10 border-t border-ink/15 pt-6">
                <div className="flex flex-wrap items-end justify-between gap-6">
                  <div>
                    <span className="font-display text-[26px] font-light italic leading-none text-ink/80">
                      Kabir Mehra &amp; Ira Sethna
                    </span>
                    <span className="mt-2 block font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/40">
                      Founding Partners — The Bombay Design Project
                    </span>
                  </div>
                  <div className="font-sans text-[8.5px] font-medium uppercase leading-[1.8] tracking-[0.16em] text-ink/45 sm:text-right">
                    Studio 402, Kalaghoda Arts Precinct, Mumbai 400001
                    <br />
                    hello@bombaydesignproject.com · +91 22 4000 1908
                  </div>
                </div>
                <p className="mt-6 max-w-[620px] font-sans text-[8.5px] font-light leading-[1.7] tracking-[0.02em] text-ink/38">
                  This dossier summarises an expression of interest prepared on this device and does not
                  constitute a contract. Fees are indicative and exclusive of GST. Your details remain in this
                  browser until you choose to send them to the studio.
                </p>
              </footer>
            </motion.article>

            <p className="no-print mt-5 text-center font-sans text-[8.5px] font-medium uppercase tracking-[0.2em] text-limestone/35">
              Press Esc or “Edit brief” to return to the builder
            </p>
          </div>
        </div>,
          document.body,
        )}
    </>
  );
}
