import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from '../../lib/gsap';
import { usePrefersReducedMotion } from '../../lib/hooks';
import { ArrowUpRight, Meta, SpiralSeal } from '../ui';

const LEAD =
  'We believe a home is not a collection of rooms, but a choreography of light, material and memory. Every threshold should slow you down. Every surface should invite your hand.';
const ACCENT = 'And every room should feel as though it had always been waiting for you.';

export default function Manifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const reduced = usePrefersReducedMotion();

  const leadWords = useMemo(() => LEAD.split(' '), []);
  const accentWords = useMemo(() => ACCENT.split(' '), []);

  useEffect(() => {
    const section = sectionRef.current;
    const panel = panelRef.current;
    const text = textRef.current;
    if (!section || !panel || !text) return;
    const words = text.querySelectorAll<HTMLElement>('[data-word]');
    if (!words.length) return;

    if (reduced) {
      words.forEach((w) => (w.style.opacity = '1'));
      panel.style.borderTopLeftRadius = '0px';
      panel.style.borderTopRightRadius = '0px';
      return;
    }

    const ctx = gsap.context(() => {
      const radius = window.innerWidth < 768 ? 40 : 76;
      gsap.fromTo(
        panel,
        { borderTopLeftRadius: radius, borderTopRightRadius: radius },
        {
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: panel,
            start: 'top 90%',
            end: 'top 24%',
            scrub: 0.5,
          },
        },
      );

      gsap.fromTo(
        words,
        { opacity: 0.13 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: {
            trigger: text,
            start: 'top 80%',
            end: 'bottom 58%',
            scrub: 0.6,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={sectionRef} aria-label="Our manifesto" className="relative bg-limestone pt-[9vh]">
      <div
        ref={panelRef}
        data-nav-theme="dark"
        className="relative overflow-hidden rounded-t-[48px] bg-espresso text-limestone md:rounded-t-[76px]"
      >
        {/* Atmosphere */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 78% 6%, rgba(184,151,104,0.16), transparent 60%), radial-gradient(ellipse 55% 50% at 8% 92%, rgba(184,151,104,0.09), transparent 64%)',
          }}
        />
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-40" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-px w-[86%] -translate-x-1/2 bg-gradient-to-r from-transparent via-brass/40 to-transparent" />

        <div className="relative mx-auto max-w-[1920px] px-5 py-24 md:px-8 md:py-36 lg:px-12 lg:py-44">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="flex h-[22px] items-center rounded-full border border-limestone/25 px-2.5 font-sans text-[9px] font-semibold tracking-[0.16em] text-brass">
                04
              </span>
              <Meta className="text-limestone/60">A Belief — Written on the Studio Wall</Meta>
            </div>
            <Meta className="text-limestone/35">Est. 2009 · Mumbai</Meta>
          </div>

          <div className="relative mt-16 md:mt-24">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 -top-16 select-none font-display text-[16rem] font-light italic leading-none text-brass/[0.07] md:-top-24 md:text-[24rem]"
            >
              “
            </span>

            <p
              ref={textRef}
              className="relative max-w-[1280px] font-display text-[clamp(1.85rem,4.15vw,4.35rem)] font-light leading-[1.2] tracking-[-0.028em] text-limestone"
            >
              {leadWords.map((word, i) => (
                <span key={`lead-${i}`} data-word className="inline-block opacity-[0.13] will-change-[opacity]">
                  {word}
                  <span className="inline-block w-[0.24em]" />
                </span>
              ))}
              <span className="block h-[0.35em] md:h-[0.42em]" />
              {accentWords.map((word, i) => (
                <span
                  key={`accent-${i}`}
                  data-word
                  className="inline-block font-normal italic text-brass opacity-[0.13] will-change-[opacity]"
                >
                  {word}
                  <span className="inline-block w-[0.22em]" />
                </span>
              ))}
            </p>
          </div>

          {/* Signature row */}
          <div className="mt-16 flex flex-col gap-10 border-t border-limestone/10 pt-8 md:mt-24 md:flex-row md:items-end md:justify-between">
            <div className="flex items-center gap-5">
              <SpiralSeal dark className="h-[88px] w-[88px] shrink-0 opacity-80" />
              <div>
                <p className="font-display text-[26px] font-light italic leading-none text-limestone/90">
                  Kabir Mehra &amp; Ira Sethna
                </p>
                <p className="mt-2 font-sans text-[9px] font-medium uppercase tracking-[0.22em] text-limestone/40">
                  Founding Partners · Ar. Kabir Mehra, Ar. Ira Sethna
                </p>
              </div>
            </div>

            <Link
              to="/studio"
              data-cursor="EXPLORE"
              className="group inline-flex w-fit items-center gap-4 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-limestone/75 transition-colors hover:text-limestone"
            >
              <span className="relative">
                Inside the studio
                <span className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-100 bg-brass transition-transform duration-500 ease-silk group-hover:scale-x-0" />
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-limestone/25 transition-all duration-500 ease-silk group-hover:border-brass group-hover:bg-brass group-hover:text-ink">
                <ArrowUpRight size={14} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
