import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Monogram } from './ui';
import { startScroll, stopScroll } from '../lib/scroll';

const NAV = [
  { to: '/portfolio', label: 'Portfolio', index: '01' },
  { to: '/atelier', label: 'Atelier', index: '02' },
  { to: '/services', label: 'Services', index: '03' },
  { to: '/studio', label: 'Studio', index: '04' },
];

export default function Header() {
  const location = useLocation();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useLayoutEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let rafCancel = 0;
    let io: IntersectionObserver | null = null;
    const probeY = 50;

    const measure = () => {
      let current: 'light' | 'dark' = 'light';
      const nodes = document.querySelectorAll<HTMLElement>('[data-nav-theme]');
      nodes.forEach((node) => {
        const r = node.getBoundingClientRect();
        if (r.top <= probeY && r.bottom > probeY) {
          current = node.dataset.navTheme === 'dark' ? 'dark' : 'light';
        }
      });
      setTheme(current);
      setScrolled(window.scrollY > 28);
    };
    const schedule = () => {
      cancelAnimationFrame(rafCancel);
      rafCancel = requestAnimationFrame(() => {
        measure();
      });
    };

    // Watch for any section crossing the probe line (scroll, page slide-in, filter re-layout).
    const observeAll = () => {
      if (!io) return;
      io.disconnect();
      document.querySelectorAll('[data-nav-theme]').forEach((n) => io!.observe(n));
    };
    const buildObserver = () => {
      io?.disconnect();
      io = null;
      if (!('IntersectionObserver' in window)) return;
      io = new IntersectionObserver(() => measure(), {
        rootMargin: `-${probeY}px 0px -${Math.max(0, window.innerHeight - probeY - 1)}px 0px`,
        threshold: 0,
      });
      observeAll();
    };

    buildObserver();
    measure();

    // Route swaps mount a fresh page under the curtain; pick up its sections as they arrive.
    const mo = new MutationObserver(() => {
      observeAll();
      schedule();
    });
    mo.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('scroll', schedule, { passive: true });
    const onResize = () => {
      buildObserver();
      schedule();
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(rafCancel);
      io?.disconnect();
      mo.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
    };
  }, [location.pathname, location.key]);

  useEffect(() => {
    if (menuOpen) stopScroll();
    else startScroll();
    return () => {
      if (menuOpen) startScroll();
    };
  }, [menuOpen]);

  const dark = menuOpen || theme === 'dark';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[85] border-b transition-[background-color,border-color,color,backdrop-filter] duration-500 ${
          dark ? 'text-limestone' : 'text-ink'
        } ${
          menuOpen
            ? 'border-transparent bg-espresso'
            : scrolled
              ? dark
                ? 'border-limestone/10 bg-[#161513]/80 backdrop-blur-xl'
                : 'border-ink/[0.08] bg-[#F5F2EB]/85 backdrop-blur-xl'
              : 'border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1920px] items-center justify-between px-5 md:h-[84px] md:px-8 lg:px-12">
          {/* Brand */}
          <Link
            to="/"
            aria-label="The Bombay Design Project — Home"
            data-cursor="link"
            className="group flex shrink-0 items-center gap-3"
            onClick={() => setMenuOpen(false)}
          >
            <Monogram className="h-[22px] w-[31px] transition-transform duration-700 ease-silk group-hover:scale-[1.06] md:h-[26px] md:w-[36px]" />
            <span className="flex flex-col gap-[3px] font-sans text-[8px] font-semibold uppercase leading-none tracking-[0.22em] md:text-[9px]">
              <span>The Bombay</span>
              <span className="opacity-65">Design Project</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 lg:flex" aria-label="Primary">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                data-cursor="link"
                className={({ isActive }) =>
                  `group relative flex items-baseline gap-1.5 py-2 font-sans text-[10px] font-medium uppercase tracking-[0.18em] transition-opacity duration-300 ${
                    isActive ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="mr-0.5 font-sans text-[7px] tracking-[0.08em] text-brass">{item.index}</span>
                    <span className="relative">
                      {item.label}
                      <span
                        className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-brass transition-transform duration-500 ease-silk ${
                          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right */}
          <div className="flex items-center gap-3">
            <Link
              to="/inquire"
              data-cursor="EXPLORE"
              className={`group hidden items-center gap-3 rounded-full border px-5 py-2.5 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] transition-all duration-500 ease-silk md:inline-flex ${
                dark
                  ? 'border-limestone/25 hover:border-brass hover:bg-brass hover:text-ink'
                  : 'border-ink/20 hover:border-ink hover:bg-ink hover:text-limestone'
              }`}
            >
              <span>Begin a Commission</span>
              <ArrowUpRight size={12} className="transition-transform duration-500 ease-silk group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              data-cursor="link"
              onClick={() => setMenuOpen((v) => !v)}
              className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-500 lg:hidden ${
                dark ? 'border-limestone/25' : 'border-ink/20'
              }`}
            >
              <span className="relative block h-[9px] w-[15px]">
                <span
                  className={`absolute left-0 h-px w-full bg-current transition-all duration-500 ease-silk ${
                    menuOpen ? 'top-1/2 rotate-45' : 'top-0'
                  }`}
                />
                <span
                  className={`absolute left-0 h-px w-full bg-current transition-all duration-500 ease-silk ${
                    menuOpen ? 'top-1/2 -rotate-45' : 'bottom-0'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[80] flex flex-col justify-between overflow-y-auto bg-espresso px-6 pb-8 pt-[104px] text-limestone lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{ background: 'radial-gradient(ellipse at 80% 10%, rgba(184,151,104,0.16), transparent 55%)' }}
            />
            <nav className="relative flex flex-col" aria-label="Mobile">
              {NAV.map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, y: 34 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.18 + i * 0.07 }}
                  className="border-b border-limestone/10"
                >
                  <Link
                    to={item.to}
                    className="flex items-baseline justify-between py-4"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-sans text-[9px] tracking-[0.18em] text-brass">{item.index}</span>
                      <span className="font-display text-[clamp(2.6rem,11vw,4.2rem)] font-light leading-[0.95] tracking-[-0.03em]">
                        {item.label}
                      </span>
                    </span>
                    <ArrowUpRight size={18} className="text-brass" />
                  </Link>
                </motion.div>
              ))}
            </nav>

            <motion.div
              className="relative mt-10 flex flex-col gap-5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.46 }}
            >
              <Link
                to="/inquire"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between rounded-full bg-brass px-6 py-4 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-ink"
              >
                Begin a Commission
                <ArrowUpRight size={14} />
              </Link>
              <div className="flex items-center justify-between font-sans text-[9px] uppercase tracking-[0.18em] text-limestone/45">
                <span>Mumbai · Est. 2009</span>
                <span>hello@bombaydesignproject.com</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
