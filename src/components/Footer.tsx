import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Magnetic, Meta, Monogram, SpiralSeal } from './ui';

const footerNav = [
  { to: '/portfolio', label: 'Portfolio', index: '01' },
  { to: '/atelier', label: 'Material Atelier', index: '02' },
  { to: '/services', label: 'Services & Process', index: '03' },
  { to: '/studio', label: 'Studio & Heritage', index: '04' },
  { to: '/inquire', label: 'Private Commission', index: '05' },
];

export default function Footer() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const update = () => {
      try {
        const t = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setTime(t);
      } catch {
        setTime('');
      }
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer data-nav-theme="dark" className="relative overflow-hidden bg-espresso text-limestone">
      <div className="pointer-events-none absolute inset-0 opacity-70" style={{ background: 'radial-gradient(ellipse at 78% 8%, rgba(184,151,104,0.14), transparent 48%)' }} />

      {/* CTA */}
      <div className="relative border-b border-limestone/10">
        <div className="mx-auto max-w-[1920px] px-5 pb-16 pt-20 md:px-8 md:pb-24 md:pt-28 lg:px-12">
          <div className="grid grid-cols-12 gap-x-5">
            <div className="col-span-12 flex items-center justify-between md:col-span-8">
              <Meta className="text-limestone/50">[ Next Chapter — 2026 ]</Meta>
              <span className="hidden h-px flex-1 mx-6 bg-limestone/10 md:block" />
              <Meta className="hidden text-brass md:block">Commissions open · Q3</Meta>
            </div>
            <div className="col-span-12 mt-8 md:mt-12">
              <Link to="/inquire" data-cursor="EXPLORE" className="group block">
                <h2 className="font-display text-[clamp(3rem,7.6vw,7.4rem)] font-light leading-[0.94] tracking-[-0.03em] text-limestone">
                  Let&apos;s make something
                  <br />
                  <span className="italic text-brass transition-colors duration-700 group-hover:text-limestone">that outlasts us.</span>
                </h2>
              </Link>
            </div>
            <div className="col-span-12 mt-10 flex flex-col items-start justify-between gap-8 md:mt-14 md:flex-row md:items-end">
              <p className="max-w-sm font-sans text-[13px] font-light leading-[1.85] text-limestone/60">
                We accept a limited number of private commissions each year, working directly with homeowners, developers and hospitality founders from first sketch to final placement.
              </p>
              <Magnetic strength={0.2}>
                <Link
                  to="/inquire"
                  data-cursor="EXPLORE"
                  className="group flex items-center gap-5"
                  aria-label="Begin a private commission"
                >
                  <span className="flex h-[112px] w-[112px] items-center justify-center rounded-full border border-brass/60 bg-brass/10 font-sans text-[9px] font-semibold uppercase tracking-[0.2em] text-brass transition-all duration-700 ease-silk group-hover:bg-brass group-hover:text-ink md:h-[136px] md:w-[136px]">
                    Begin a
                    <br />
                    Commission
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-limestone/20 transition-all duration-500 group-hover:border-brass group-hover:bg-brass group-hover:text-ink">
                    <ArrowUpRight size={15} />
                  </span>
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="relative mx-auto max-w-[1920px] px-5 py-14 md:px-8 md:py-20 lg:px-12">
        <div className="grid grid-cols-12 gap-x-5 gap-y-12">
          <div className="col-span-12 md:col-span-4 lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3.5" data-cursor="link">
              <Monogram className="h-8 w-11" />
              <span className="flex flex-col gap-1 font-sans text-[9px] font-semibold uppercase leading-none tracking-[0.22em]">
                <span>The Bombay</span>
                <span className="opacity-60">Design Project</span>
              </span>
            </Link>
            <p className="mt-7 max-w-[290px] font-display text-[24px] font-light italic leading-[1.25] text-limestone/75">
              Architecture for the senses. Interiors for a lifetime.
            </p>
            <div className="mt-8">
              <SpiralSeal className="h-[86px] w-[86px] opacity-70" dark />
            </div>
          </div>

          <div className="col-span-6 md:col-span-3 lg:col-span-3 lg:col-start-6">
            <Meta className="text-limestone/35">[ Studios ]</Meta>
            <div className="mt-6 space-y-5 font-sans text-[12px] font-light leading-[1.8] text-limestone/65">
              <p>
                <span className="mb-1 block font-sans text-[9px] font-medium uppercase tracking-[0.18em] text-limestone/90">Mumbai — Headquarters</span>
                Studio 402, Kalaghoda Arts Precinct
                <br />
                Kala Ghoda, Mumbai 400001
              </p>
              <p>
                <span className="mb-1 block font-sans text-[9px] font-medium uppercase tracking-[0.18em] text-limestone/90">London — By Appointment</span>
                c/o The Design Council
                <br />
                34 Bow Street, London WC2E
              </p>
            </div>
          </div>

          <div className="col-span-6 md:col-span-2 lg:col-span-2">
            <Meta className="text-limestone/35">[ Navigate ]</Meta>
            <ul className="mt-6 space-y-3.5">
              {footerNav.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    data-cursor="link"
                    className="group inline-flex items-baseline gap-2 font-sans text-[11px] font-light tracking-[0.04em] text-limestone/65 transition-colors duration-300 hover:text-limestone"
                  >
                    <span className="font-sans text-[7px] tracking-[0.1em] text-brass/80">{item.index}</span>
                    <span className="relative">
                      {item.label}
                      <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-brass transition-transform duration-500 ease-silk group-hover:scale-x-100" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-12 md:col-span-3 lg:col-span-2 lg:col-start-11">
            <Meta className="text-limestone/35">[ Enquiries ]</Meta>
            <div className="mt-6 space-y-4 font-sans text-[12px] font-light leading-[1.7] text-limestone/65">
              <a href="mailto:hello@bombaydesignproject.com" data-cursor="link" className="block underline decoration-limestone/20 underline-offset-4 transition-colors hover:text-brass">
                hello@bombaydesignproject.com
              </a>
              <a href="tel:+912240001908" data-cursor="link" className="block transition-colors hover:text-brass">
                +91 22 4000 1908
              </a>
              <div className="flex items-center gap-2 pt-2 font-sans text-[9px] uppercase tracking-[0.18em] text-limestone/40">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brass opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brass" />
                </span>
                {time ? `${time} IST` : 'Mumbai'} — Studio hours
              </div>
            </div>
          </div>
        </div>

        {/* Ghost wordmark */}
        <div className="pointer-events-none mt-16 select-none overflow-hidden md:mt-24" aria-hidden="true">
          <div className="whitespace-nowrap text-center font-display text-[19.5vw] font-light italic leading-[0.68] tracking-[-0.045em] text-limestone/[0.055]">
            Bombay
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-limestone/10 pt-6 font-sans text-[9px] font-medium uppercase tracking-[0.16em] text-limestone/35 md:flex-row md:items-center md:justify-between">
          <span>© 2026 The Bombay Design Project. All rights reserved.</span>
          <span className="hidden md:inline">Architecture · Interiors · Objects</span>
          <span>Conceived &amp; built in Mumbai, India</span>
        </div>
      </div>
    </footer>
  );
}
