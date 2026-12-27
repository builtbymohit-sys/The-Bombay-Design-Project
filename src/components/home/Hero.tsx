import { useRef, type MutableRefObject } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import HomeHeroScene from '../three/HomeHeroScene';
import { useInViewRef, usePrefersReducedMotion } from '../../lib/hooks';
import { useSite } from '../../context/SiteContext';
import { ArrowUpRight } from '../ui';

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];

const PINS = [
  {
    index: '01',
    kicker: 'Object — Tivoli stone',
    title: 'Travertine Plinth',
    body: 'Hand-thrown vessels on honed Roman travertine, catching the four o’clock sun.',
    position: 'right-7 bottom-5 w-[244px] origin-bottom-right',
  },
  {
    index: '02',
    kicker: 'Furniture — Bespoke',
    title: 'Bouclé Daybed',
    body: 'A low, generous silhouette in raw bouclé, lifted on unlacquered brass feet.',
    position: 'right-7 bottom-5 w-[232px] origin-bottom-right',
  },
  {
    index: '03',
    kicker: 'Light & Form — Hand-spun',
    title: 'Brass Mobile',
    body: 'Counterweighted by hand to drift with the sea breeze from the courtyard.',
    position: 'left-7 bottom-2 w-[242px] origin-bottom-left',
  },
];

export default function Hero() {
  const { ready } = useSite();
  const sectionRef = useRef<HTMLElement>(null);
  const pinsRef = useRef<(HTMLElement | null)[]>([]);
  const inView = useInViewRef(sectionRef, { rootMargin: '120px 0px' });
  const reduced = usePrefersReducedMotion();

  return (
    <section
      ref={sectionRef}
      data-nav-theme="dark"
      aria-label="The Atrium — an introduction to The Bombay Design Project"
      className="relative h-[100svh] min-h-[690px] w-full overflow-hidden bg-[#161310] text-limestone"
    >
      {/* Real-time volumetric atrium */}
      <div className="absolute inset-0">
        <HomeHeroScene active={inView && ready} pinsRef={pinsRef as MutableRefObject<(HTMLElement | null)[]>} />
      </div>

      {/* Cinematic grading overlays — the atrium stays luminous up top while the editorial block holds contrast */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(11,9,7,0.95) 0%, rgba(11,9,7,0.80) 16%, rgba(11,9,7,0.44) 38%, rgba(11,9,7,0.12) 60%, rgba(11,9,7,0) 78%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(98deg, rgba(11,9,7,0.76) 0%, rgba(11,9,7,0.48) 30%, rgba(11,9,7,0.12) 54%, rgba(11,9,7,0) 72%)',
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[#0b0907]/80 via-[#0b0907]/32 to-transparent" />

      {/* Projected 3D pins → frosted glass cards */}
      <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
        {PINS.map((pin, i) => (
          <div
            key={pin.index}
            ref={(el) => {
              pinsRef.current[i] = el;
            }}
            className="absolute left-0 top-0 hidden will-change-transform xl:block"
          >
            {/* pin reticle */}
            <span className="absolute -left-[9px] -top-[9px] flex h-[18px] w-[18px] items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-limestone/80 bg-ink/25 backdrop-blur-sm" />
              <span className="absolute inset-0 animate-ping rounded-full border border-brass/60" />
              <span className="relative h-[5px] w-[5px] rounded-full bg-brass" />
            </span>
            <span className="absolute left-[9px] top-0 h-px w-7 bg-limestone/55" />
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={ready ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 18, scale: 0.94 }}
              transition={{ duration: 1.05, ease: EASE_SILK, delay: 0.65 + i * 0.14 }}
              className={`glass-card absolute rounded-[20px] p-5 text-ink ${pin.position}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.2em] text-ink/50">
                  {pin.kicker}
                </span>
                <span className="flex h-5 items-center rounded-full border border-ink/15 px-2 font-sans text-[8px] font-semibold tracking-[0.14em] text-ink/70">
                  {pin.index}
                </span>
              </div>
              <div className="mt-3 h-px w-full bg-ink/10" />
              <h3 className="mt-3 font-display text-[26px] font-medium leading-none tracking-[-0.025em] text-ink">
                {pin.title}
              </h3>
              <p className="mt-2 font-sans text-[11px] font-light leading-[1.65] text-ink/70">{pin.body}</p>
            </motion.div>
          </div>
        ))}
      </div>

      {/* Editorial overlay */}
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1920px] flex-col px-5 md:px-8 lg:px-12">
        {/* Top meta */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 0.25 }}
          className="mt-[92px] flex items-start justify-between gap-6 md:mt-[116px]"
        >
          <div className="flex items-center gap-3">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brass opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brass" />
            </span>
            <span className="font-sans text-[9.5px] font-medium uppercase tracking-[0.22em] text-limestone/80">
              The Atrium — A Living Study in Light
            </span>
          </div>
          <div className="hidden text-right sm:block">
            <span className="block font-sans text-[9px] font-medium uppercase tracking-[0.2em] text-limestone/75">
              Est. 2009 — Mumbai, India
            </span>
            <span className="mt-1.5 block font-sans text-[9px] font-light uppercase tracking-[0.2em] text-limestone/55">
              18.9220° N · 72.8347° E
            </span>
          </div>
        </motion.div>

        {/* Lower composition */}
        <div className="mt-auto flex flex-col gap-7 pb-[86px] lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:pb-[92px]">
          <div className="max-w-[1050px]">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.9, ease: EASE_SILK, delay: 0.35 }}
              className="mb-5 hidden items-center gap-4 md:flex"
            >
              <span className="h-px w-10 bg-brass/80" />
              <span className="font-sans text-[9.5px] font-medium uppercase tracking-[0.24em] text-brass">
                Architectural Interiors · Furniture · Objects
              </span>
            </motion.div>

            <h1
              aria-label="Architecture for the senses. Interiors for a lifetime."
              className="font-display text-[clamp(3.55rem,8vw,7.6rem)] font-light leading-[0.86] tracking-[-0.038em] text-limestone [text-shadow:0_2px_36px_rgba(10,8,6,0.35)]"
            >
              <span className="block overflow-hidden pb-[0.055em]">
                <motion.span
                  className="block will-change-transform"
                  initial={{ y: '110%' }}
                  animate={ready ? { y: '0%' } : {}}
                  transition={{ duration: 1.3, ease: EASE_SILK, delay: 0.42 }}
                >
                  Architecture
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.075em]">
                <motion.span
                  className="block italic text-brass will-change-transform"
                  initial={{ y: '110%' }}
                  animate={ready ? { y: '0%' } : {}}
                  transition={{ duration: 1.3, ease: EASE_SILK, delay: 0.54 }}
                >
                  for the senses.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, ease: EASE_SILK, delay: 0.86 }}
              className="mt-4 font-display text-[clamp(1.25rem,1.9vw,1.75rem)] font-light italic tracking-[-0.01em] text-limestone/80 md:mt-5"
            >
              Interiors for a lifetime.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.05, ease: EASE_SILK, delay: 0.95 }}
            className="pointer-events-auto max-w-[330px] shrink-0"
          >
            <p className="hidden font-sans text-[12px] font-light leading-[1.85] text-limestone/85 [text-shadow:0_1px_18px_rgba(10,8,6,0.55)] md:block">
              An award-winning studio shaping private residences, penthouses and hospitality across India —
              from the first measured drawing to the final brass fitting.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 md:mt-7">
              <Link
                to="/portfolio"
                data-cursor="EXPLORE"
                className="group inline-flex items-center gap-3 rounded-full border border-limestone/35 bg-limestone/[0.07] px-5 py-3 font-sans text-[9.5px] font-semibold uppercase tracking-[0.18em] text-limestone backdrop-blur-md transition-all duration-500 ease-silk hover:border-brass hover:bg-brass hover:text-ink"
              >
                View Selected Works
                <ArrowUpRight
                  size={13}
                  className="transition-transform duration-500 ease-silk group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
              <Link
                to="/studio"
                data-cursor="EXPLORE"
                className="link-underline px-1 py-3 font-sans text-[9.5px] font-medium uppercase tracking-[0.18em] text-limestone/65 transition-colors hover:text-limestone"
              >
                The Studio
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom instrument strip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ duration: 1, delay: 1.15 }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 border-t border-limestone/10 bg-[#0e0d0b]/35 backdrop-blur-md"
      >
        <div className="mx-auto flex h-[46px] max-w-[1920px] items-center justify-between px-5 font-sans text-[8.5px] font-medium uppercase tracking-[0.2em] text-limestone/50 md:px-8 lg:px-12">
          <span className="flex items-center gap-3">
            <span className="text-brass">[ 00 ]</span> The Atrium
          </span>
          <span className="hidden md:inline">Travertine · Bouclé · Unlacquered Brass</span>
          <span className="flex items-center gap-3">
            {reduced ? 'Scroll' : 'Scroll to enter the light'}
            <span className="relative block h-3.5 w-px overflow-hidden bg-limestone/15">
              <span className="scroll-line absolute inset-0 block text-brass" />
            </span>
          </span>
        </div>
      </motion.div>

      {/* left-edge caption */}
      <div className="pointer-events-none absolute bottom-[120px] left-6 z-10 hidden -rotate-90 origin-bottom-left font-sans text-[8.5px] font-medium uppercase tracking-[0.28em] text-limestone/35 2xl:block">
        Courtyard Pavilion — 17:42 IST
      </div>
    </section>
  );
}
