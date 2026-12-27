import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import ShaderImage from '../ShaderImage';
import { featuredProjects, type Project } from '../../data/projects';
import { ArrowUpRight, Meta, PillButton, Reveal } from '../ui';

interface Layout {
  image: string;
  aspect: string;
  info: string;
  item?: string;
  infoOrder?: string;
}

const LAYOUTS: Layout[] = [
  {
    image: 'lg:col-span-8 lg:col-start-1',
    aspect: 'aspect-[4/5] sm:aspect-[16/11]',
    info: 'lg:col-span-3 lg:col-start-9 lg:row-start-1 lg:self-end lg:pb-6 lg:pt-28',
    infoOrder: '',
  },
  {
    image: 'lg:col-span-7 lg:col-start-6 lg:row-start-1',
    aspect: 'aspect-[4/5] sm:aspect-[16/11]',
    info: 'lg:col-span-3 lg:col-start-2 lg:row-start-1 lg:self-start lg:pt-24',
    infoOrder: 'order-1 lg:order-none',
    item: 'lg:mt-28',
  },
  {
    image: 'lg:col-span-6 lg:col-start-2 lg:row-start-1',
    aspect: 'aspect-[4/5]',
    info: 'lg:col-span-3 lg:col-start-9 lg:row-start-1 lg:self-center',
    infoOrder: 'order-1 lg:order-none',
    item: 'lg:-mt-10',
  },
  {
    image: 'lg:col-span-7 lg:col-start-6 lg:row-start-1',
    aspect: 'aspect-[4/5] sm:aspect-[16/11] lg:aspect-[5/4]',
    info: 'lg:col-span-3 lg:col-start-2 lg:row-start-1 lg:self-center',
    infoOrder: 'order-1 lg:order-none',
    item: 'lg:mt-20',
  },
];

function ShowcaseItem({ project, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const layout = LAYOUTS[index % LAYOUTS.length];
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-4.5%', '4.5%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['26px', '-26px']);

  return (
    <div ref={ref} className={`relative ${layout.item ?? ''}`}>
      <Link
        to={`/portfolio/${project.slug}`}
        data-cursor="VIEW CASE"
        aria-label={`View case study — ${project.title}`}
        className="group grid grid-cols-12 gap-x-5 gap-y-7 md:gap-x-6 lg:gap-y-0"
      >
        {/* Image */}
        <div className={`relative col-span-12 ${layout.image} ${layout.infoOrder === 'order-1 lg:order-none' ? 'order-2 lg:order-none' : ''}`}>
          <div
            className={`relative w-full overflow-hidden rounded-[22px] bg-travertine shadow-editorial ring-1 ring-ink/[0.06] ${layout.aspect}`}
          >
            <motion.div style={{ y: imageY }} className="absolute inset-x-0 -inset-y-[7%]">
              <ShaderImage
                src={project.heroImage}
                alt={`${project.title} — ${project.location}`}
                className="h-full w-full"
                imgClassName="object-cover"
              />
            </motion.div>

            {/* Editorial grading */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-ink/15 opacity-80 transition-opacity duration-700 group-hover:opacity-55" />
            <div className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-limestone/15" />

            {/* Corner labels */}
            <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between md:inset-x-6 md:top-6">
              <span className="rounded-full border border-limestone/25 bg-ink/35 px-3.5 py-2 font-sans text-[8.5px] font-medium uppercase tracking-[0.18em] text-limestone/90 backdrop-blur-md">
                {project.category}
              </span>
              <span className="flex h-9 items-center rounded-full border border-limestone/25 bg-ink/35 px-3.5 font-sans text-[9px] font-semibold tracking-[0.16em] text-limestone backdrop-blur-md">
                {project.index} <span className="mx-1 opacity-40">/</span> 08
              </span>
            </div>

            <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 md:inset-x-6 md:bottom-6">
              <div className="flex items-center gap-2.5">
                {project.palette.slice(0, 4).map((c) => (
                  <span
                    key={c.hex}
                    title={c.name}
                    className="h-2.5 w-2.5 rounded-full ring-1 ring-limestone/50"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                <span className="ml-1.5 font-sans text-[8.5px] font-medium uppercase tracking-[0.18em] text-limestone/75">
                  Material palette
                </span>
              </div>
              <span className="hidden items-center gap-2 rounded-full border border-limestone/25 bg-limestone/10 px-4 py-2 font-sans text-[8.5px] font-semibold uppercase tracking-[0.18em] text-limestone backdrop-blur-md opacity-0 transition-all duration-500 ease-silk group-hover:opacity-100 sm:flex">
                Hover to bend the light
              </span>
            </div>
          </div>
        </div>

        {/* Caption */}
        <motion.div
          style={{ y: textY }}
          className={`col-span-12 lg:row-start-1 ${layout.info} ${layout.infoOrder ?? ''}`}
        >
          <div className="flex items-center gap-3">
            <span className="font-sans text-[9px] font-semibold tracking-[0.18em] text-brass">{project.index}</span>
            <span className="h-px w-8 bg-ink/20" />
            <Meta className="text-ink/50">
              {project.location} · {project.year}
            </Meta>
          </div>

          <h3 className="mt-4 font-display text-[clamp(2.1rem,3.2vw,3.45rem)] font-light leading-[0.98] tracking-[-0.03em] text-ink">
            {project.title}
          </h3>

          <p className="mt-4 max-w-[340px] font-sans text-[12.5px] font-light leading-[1.8] text-ink/60">
            {project.subtitle}
          </p>

          <div className="mt-6 h-px w-full bg-ink/[0.08]" />

          <div className="mt-4 flex items-center justify-between gap-4">
            <span className="font-sans text-[9.5px] font-medium uppercase tracking-[0.18em] text-ink/50">
              {project.area} {project.areaUnit ?? 'Sq. Ft.'} · {project.leadArchitect}
            </span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-all duration-500 ease-silk group-hover:border-brass group-hover:bg-brass group-hover:text-ink">
              <ArrowUpRight
                size={14}
                className="transition-transform duration-500 ease-silk group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </span>
          </div>
          <span className="mt-4 inline-block font-sans text-[9.5px] font-semibold uppercase tracking-[0.2em] text-ink/70 transition-colors duration-500 group-hover:text-brass">
            <span className="link-underline">View case study</span>
          </span>
        </motion.div>
      </Link>
    </div>
  );
}

export default function Showcase() {
  return (
    <section data-nav-theme="light" aria-label="Selected works" className="relative overflow-hidden bg-limestone py-24 text-ink md:py-32 lg:py-40">
      {/* drafting marks */}
      <div className="pointer-events-none absolute inset-y-0 left-5 hidden w-px bg-ink/[0.05] md:block md:left-8 lg:left-12" />
      <div className="pointer-events-none absolute inset-y-0 right-5 hidden w-px bg-ink/[0.05] md:block md:right-8 lg:right-12" />

      <div className="relative mx-auto max-w-[1920px] px-5 md:px-8 lg:px-12">
        {/* Section masthead */}
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/[0.08] pb-6">
            <div className="flex items-center gap-3">
              <span className="flex h-[22px] items-center rounded-full border border-ink/15 px-2.5 font-sans text-[9px] font-semibold tracking-[0.16em] text-ink/70">
                03
              </span>
              <Meta className="text-ink/60">Selected Works — 2023 / 2026</Meta>
            </div>
            <Meta className="text-ink/40">Mumbai · Alibaug · Goa · Jaisalmer · Udaipur</Meta>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-12 gap-x-5 gap-y-8 md:mt-14">
          <div className="col-span-12 lg:col-span-8">
            <Reveal>
              <h2 className="font-display text-[clamp(2.8rem,5.8vw,6rem)] font-light leading-[0.93] tracking-[-0.032em] text-ink">
                Selected works,
                <br />
                made to be <span className="italic text-[#96744a]">inhabited.</span>
              </h2>
            </Reveal>
          </div>
          <div className="col-span-12 flex flex-col justify-end gap-6 lg:col-span-4 lg:pb-2">
            <Reveal delay={0.12}>
              <p className="max-w-[340px] font-sans text-[12.5px] font-light leading-[1.85] text-ink/60">
                Four commissions from the last three years — each begun with a measured drawing and finished with
                the grain of a hand. Hover any image to disturb the light across its surface.
              </p>
              <div className="mt-6">
                <PillButton to="/portfolio" variant="outline-dark" cursor="EXPLORE">
                  All 8 Projects
                </PillButton>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Asymmetric showcase */}
        <div className="mt-20 flex flex-col gap-24 md:mt-28 md:gap-32 lg:gap-36">
          {featuredProjects.map((project, i) => (
            <ShowcaseItem key={project.slug} project={project} index={i} />
          ))}
        </div>

        {/* Footer of section */}
        <div className="mt-24 flex flex-col items-start justify-between gap-6 border-t border-ink/[0.08] pt-8 md:flex-row md:items-center">
          <p className="max-w-[430px] font-display text-[24px] font-light italic leading-[1.25] text-ink/70">
            Four further residences, retreats and editions are catalogued in the full index.
          </p>
          <PillButton to="/portfolio" variant="solid" cursor="EXPLORE">
            Explore the Portfolio
          </PillButton>
        </div>
      </div>
    </section>
  );
}
