import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import Preloader from './components/Preloader';
import Cursor from './components/Cursor';
import Header from './components/Header';
import Footer from './components/Footer';
import { SiteContext } from './context/SiteContext';
import { destroySmoothScroll, initSmoothScroll, scrollToTop, startScroll, stopScroll } from './lib/scroll';
import { ScrollTrigger } from './lib/gsap';

import Home from './pages/Home';
import Portfolio from './pages/Portfolio';
import CaseStudy from './pages/CaseStudy';
import Atelier from './pages/Atelier';
import Services from './pages/Services';
import Studio from './pages/Studio';
import Inquire from './pages/Inquire';
import NotFound from './pages/NotFound';

type CurtainPhase = 'hidden' | 'covering' | 'revealing';

const PANELS = 5;
const COVER_MS = 560;
const REVEAL_MS = 940;
const EASE_ARCH: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];

function RouteCurtain({
  phase,
  label,
}: {
  phase: CurtainPhase;
  label: string;
}) {
  const active = phase !== 'hidden';
  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[140] overflow-hidden ${active ? '' : 'invisible'}`}
      aria-hidden="true"
    >
      {Array.from({ length: PANELS }).map((_, i) => {
        const covering = phase === 'covering' || phase === 'hidden';
        return (
          <motion.div
            key={i}
            className="absolute top-0 h-full w-1/5 will-change-transform"
            style={{
              left: `${i * 20}%`,
              background:
                i % 2 === 0
                  ? 'linear-gradient(180deg, #191816 0%, #141311 55%, #181614 100%)'
                  : 'linear-gradient(180deg, #151412 0%, #11100f 60%, #161412 100%)',
            }}
            initial={false}
            animate={{ y: covering ? '0%' : '-101%' }}
            transition={{
              duration: covering ? 0.5 : 0.72,
              ease: EASE_ARCH,
              delay: covering ? i * 0.045 : (PANELS - 1 - i) * 0.04,
            }}
          >
            <div className="absolute inset-y-0 left-0 w-px bg-limestone/[0.055]" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-brass/50" />
            <div className="absolute inset-x-0 top-0 h-px bg-limestone/[0.06]" />
          </motion.div>
        );
      })}

      {/* Centre plate while covered */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center gap-4"
        initial={false}
        animate={{ opacity: phase === 'covering' ? 1 : 0 }}
        transition={{ duration: 0.3, delay: phase === 'covering' ? 0.26 : 0 }}
      >
        <span className="font-sans text-[9px] font-medium uppercase tracking-[0.26em] text-brass">
          The Bombay Design Project
        </span>
        <span className="h-8 w-px bg-limestone/15" />
        <span className="font-display text-[clamp(1.8rem,3.4vw,2.9rem)] font-light italic tracking-[-0.02em] text-limestone/85">
          {label}
        </span>
      </motion.div>

      {/* Brass progress hairline at the base of the closed curtain */}
      <motion.div
        className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-brass"
        initial={false}
        animate={{ scaleX: phase === 'covering' ? 1 : 0 }}
        transition={{ duration: 0.45, ease: EASE_ARCH, delay: phase === 'covering' ? 0.18 : 0 }}
      />
    </div>
  );
}

const ROUTE_LABELS: Record<string, string> = {
  '/': 'The Studio',
  '/portfolio': 'Selected Works',
  '/atelier': 'Material Atelier',
  '/services': 'Services & Process',
  '/studio': 'Studio & Heritage',
  '/inquire': 'Private Commission',
};

export default function App() {
  const location = useLocation();
  const [showPreloader, setShowPreloader] = useState(true);
  const [ready, setReady] = useState(false);
  const [displayedLocation, setDisplayedLocation] = useState(location);
  const [curtain, setCurtain] = useState<CurtainPhase>('hidden');
  const [exiting, setExiting] = useState(false);

  const readyRef = useRef(false);
  readyRef.current = ready;
  const transitioningRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const pendingRef = useRef<typeof location | null>(null);

  /* Smooth scroll lifecycle */
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    initSmoothScroll();
    stopScroll();
    return () => {
      destroySmoothScroll();
    };
  }, []);

  useEffect(() => {
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const routeLabel = useMemo(() => {
    if (location.pathname.startsWith('/portfolio/')) return 'Case Study';
    if (location.pathname.startsWith('/portfolio')) return 'Selected Works';
    return ROUTE_LABELS[location.pathname] ?? 'The Studio';
  }, [location.pathname]);

  const runTransition = useCallback((next: typeof location) => {
    clearTimers();
    transitioningRef.current = true;
    stopScroll();
    setExiting(true);
    setCurtain('covering');

    timersRef.current.push(
      window.setTimeout(() => {
        // Curtain is now fully closed — swap the page and reset the scroll position underneath.
        scrollToTop(true);
        setDisplayedLocation(next);
        setExiting(false);
        setCurtain('revealing');
        window.setTimeout(() => ScrollTrigger.refresh(), 60);
        window.setTimeout(() => ScrollTrigger.refresh(), 700);
        startScroll();
      }, COVER_MS),
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setCurtain('hidden');
        transitioningRef.current = false;
        if (pendingRef.current && pendingRef.current.key !== next.key) {
          const p = pendingRef.current;
          pendingRef.current = null;
          runTransition(p);
        }
      }, COVER_MS + REVEAL_MS + 60),
    );
  }, []);

  useEffect(() => {
    if (location.key === displayedLocation.key) return;
    if (!readyRef.current) {
      setDisplayedLocation(location);
      return;
    }
    if (transitioningRef.current) {
      pendingRef.current = location;
      return;
    }
    pendingRef.current = null;
    runTransition(location);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const handleReveal = useCallback(() => {
    setReady(true);
    startScroll();
    scrollToTop(true);
    window.setTimeout(() => ScrollTrigger.refresh(), 80);
    window.setTimeout(() => ScrollTrigger.refresh(), 600);
  }, []);

  const handlePreloaderFinished = useCallback(() => {
    setShowPreloader(false);
    ScrollTrigger.refresh();
  }, []);

  const pathname = displayedLocation.pathname;

  return (
    <SiteContext.Provider value={{ ready, setReady }}>
      {showPreloader && <Preloader onReveal={handleReveal} onFinished={handlePreloaderFinished} />}

      <Cursor />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-brass focus:px-5 focus:py-3 focus:font-sans focus:text-[10px] focus:font-semibold focus:uppercase focus:tracking-[0.18em] focus:text-ink"
      >
        Skip to content
      </a>

      <Header />

      <div
        className={`relative min-h-screen origin-center bg-espresso transition-[transform,opacity,filter] duration-[560ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
          exiting ? 'scale-[0.96] opacity-40 blur-[1.5px]' : 'scale-100 opacity-100 blur-0'
        }`}
      >
        <main id="main-content">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pathname}
              initial={{ y: 84, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.95, ease: EASE_SILK, delay: 0.08 }}
            >
              <Routes location={displayedLocation}>
                <Route path="/" element={<Home />} />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="/portfolio/:slug" element={<CaseStudy />} />
                <Route path="/atelier" element={<Atelier />} />
                <Route path="/services" element={<Services />} />
                <Route path="/studio" element={<Studio />} />
                <Route path="/inquire" element={<Inquire />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer />
      </div>

      <RouteCurtain phase={curtain} label={routeLabel} />

      <div className="grain-overlay" aria-hidden="true" />
    </SiteContext.Provider>
  );
}
