import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/hooks';
import { ArrowUpRight, Meta, PillButton } from '../components/ui';

export default function NotFound() {
  usePageMeta('404 — Room Not Found', 'This room is not on the drawings.');
  return (
    <section
      data-nav-theme="dark"
      aria-label="Page not found"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-espresso py-32 text-limestone"
    >
      <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-50" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,rgba(184,151,104,0.16),transparent_58%)]" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 top-1/2 hidden -translate-y-1/2 select-none font-display text-[38vw] font-light leading-[0.7] tracking-[-0.06em] text-stroke-light opacity-50 lg:block"
      >
        404
      </span>

      <div className="relative mx-auto w-full max-w-[1920px] px-5 md:px-8 lg:px-12">
        <div className="flex items-center gap-3">
          <span className="flex h-[22px] items-center rounded-full border border-limestone/25 px-2.5 font-sans text-[9px] font-semibold tracking-[0.16em] text-brass">
            ✕
          </span>
          <Meta className="text-limestone/55">Sheet not found — Revision pending</Meta>
        </div>

        <h1 className="mt-8 max-w-[980px] font-display text-[clamp(3.6rem,9vw,8.8rem)] font-light leading-[0.86] tracking-[-0.042em]">
          This room isn’t
          <br />
          <span className="italic text-brass">on the drawings.</span>
        </h1>

        <p className="mt-8 max-w-[440px] font-sans text-[13px] font-light leading-[1.9] text-limestone/60">
          The page you were looking for has been moved, renamed, or was never built. Allow us to walk you back to
          the atrium.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-6">
          <PillButton to="/" variant="brass" cursor="EXPLORE">
            Return to the Atrium
          </PillButton>
          <Link
            to="/portfolio"
            data-cursor="EXPLORE"
            className="group inline-flex items-center gap-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-limestone/65 transition-colors hover:text-limestone"
          >
            <span className="link-underline">Browse the Portfolio</span>
            <ArrowUpRight size={12} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
