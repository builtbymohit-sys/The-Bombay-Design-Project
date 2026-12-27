import { useRef, type ReactNode, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/* ------------------------------------------------------------------ */
/*  Scroll reveal                                                      */
/* ------------------------------------------------------------------ */

export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 30,
  duration = 1,
  once = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
  once?: boolean;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '0px 0px -8% 0px' }}
      transition={{ duration, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

/** Masked line-by-line heading reveal. Pass each line as a child. */
export function LineReveal({
  lines,
  className = '',
  lineClassName = '',
  delay = 0,
  dark = false,
}: {
  lines: ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  dark?: boolean;
}) {
  return (
    <motion.span
      className={`block ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
    >
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.42em] -mb-[0.42em] pt-[0.12em] -mt-[0.12em]">
          <motion.span
            className={`block will-change-transform ${lineClassName}`}
            variants={{
              hidden: { y: '190%', rotate: 1.2 },
              show: { y: '0%', rotate: 0 },
            }}
            transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1], delay: delay + i * 0.09 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/*  Magnetic wrapper                                                   */
/* ------------------------------------------------------------------ */

export function Magnetic({
  children,
  className = '',
  strength = 0.22,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 22, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 22, mass: 0.6 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className}`}
      style={{ x: sx, y: sy }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Typography / metadata atoms                                        */
/* ------------------------------------------------------------------ */

export function Meta({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`font-sans text-[10px] font-medium uppercase leading-none tracking-[0.18em] ${className}`}>
      {children}
    </span>
  );
}

export function IndexTag({
  index,
  label,
  dark = false,
  className = '',
}: {
  index: string;
  label: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className={`flex h-[22px] items-center rounded-full border px-2.5 font-sans text-[9px] font-semibold tracking-[0.16em] ${dark ? 'border-limestone/25 text-brass' : 'border-ink/15 text-ink/70'}`}>
        {index}
      </span>
      <Meta className={dark ? 'text-limestone/70' : 'text-ink/60'}>{label}</Meta>
    </div>
  );
}

export function Rule({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  return <div className={`h-px w-full ${dark ? 'bg-limestone/12' : 'bg-ink/[0.08]'} ${className}`} />;
}

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */

export function ArrowUpRight({ className = '', size = 16 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path d="M3.5 12.5L12.5 3.5M12.5 3.5H5M12.5 3.5V11" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowRight({ className = '', size = 18 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <path d="M2.5 9H15.5M15.5 9L10 3.5M15.5 9L10 14.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowLeft({ className = '', size = 18 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <path d="M15.5 9H2.5M2.5 9L8 3.5M2.5 9L8 14.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlusMark({ className = '', size = 12 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" className={className} aria-hidden="true">
      <path d="M6 0V12M0 6H12" stroke="currentColor" strokeWidth="0.75" />
    </svg>
  );
}

export function Monogram({ className = '', color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 44 32" fill="none" className={className} aria-hidden="true">
      <path d="M2 30V2h9.4c5.8 0 9.2 2.6 9.2 7.2 0 3-1.5 5.2-4.3 6.3 3.4.9 5.3 3.3 5.3 6.9 0 5.1-3.7 7.6-10.1 7.6H2Zm6-17.1h3.6c2.4 0 3.7-1.2 3.7-3.2s-1.3-3.1-3.7-3.1H8v6.3Zm0 11.9h4c2.7 0 4.1-1.3 4.1-3.5 0-2.2-1.4-3.4-4.1-3.4h-4v6.9Z" fill={color} />
      <path d="M28 30V2h9.6c8.2 0 12.9 5.2 12.9 14s-4.7 14-12.9 14H28Zm6-5.4h3.3c4.2 0 6.6-3 6.6-8.6s-2.4-8.6-6.6-8.6H34v17.2Z" fill={color} />
      <path d="M25.2 8.5h1.6v15h-1.6z" fill="#B89768" />
    </svg>
  );
}

export function SpiralSeal({ className = '', dark = false }: { className?: string; dark?: boolean }) {
  const id = useRef(`seal-${Math.random().toString(36).slice(2)}`).current;
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <defs>
        <path id={id} d="M80,80 m-58,0 a58,58 0 1,1 116,0 a58,58 0 1,1 -116,0" />
      </defs>
      <circle cx="80" cy="80" r="76" fill="none" stroke={dark ? '#F5F2EB' : '#121211'} strokeOpacity="0.2" />
      <circle cx="80" cy="80" r="50" fill="none" stroke={dark ? '#F5F2EB' : '#121211'} strokeOpacity="0.2" />
      <text fill={dark ? '#F5F2EB' : '#121211'} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.3" fontWeight="500" letterSpacing="2.9">
        <textPath href={`#${id}`} startOffset="0%">
          THE BOMBAY DESIGN PROJECT · ARCHITECTURAL INTERIORS · EST. 2009 · MUMBAI ·
        </textPath>
      </text>
      <g transform="translate(63 67) scale(0.42)">
        <path d="M2 30V2h9.4c5.8 0 9.2 2.6 9.2 7.2 0 3-1.5 5.2-4.3 6.3 3.4.9 5.3 3.3 5.3 6.9 0 5.1-3.7 7.6-10.1 7.6H2Zm6-17.1h3.6c2.4 0 3.7-1.2 3.7-3.2s-1.3-3.1-3.7-3.1H8v6.3Zm0 11.9h4c2.7 0 4.1-1.3 4.1-3.5 0-2.2-1.4-3.4-4.1-3.4h-4v6.9Z" fill={dark ? '#F5F2EB' : '#121211'} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  CTAs                                                               */
/* ------------------------------------------------------------------ */

export function ArrowLink({
  to,
  children,
  dark = false,
  cursor = 'EXPLORE',
  className = '',
}: {
  to: string;
  children: ReactNode;
  dark?: boolean;
  cursor?: string;
  className?: string;
}) {
  return (
    <Link
      to={to}
      data-cursor={cursor}
      className={`group inline-flex items-center gap-3.5 ${dark ? 'text-limestone' : 'text-ink'} ${className}`}
    >
      <span className="relative font-sans text-[11px] font-medium uppercase tracking-[0.18em]">
        {children}
        <span className={`absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-100 transition-transform duration-700 ease-arch group-hover:scale-x-0 ${dark ? 'bg-limestone/40' : 'bg-ink/30'}`} />
        <span className={`absolute -bottom-1.5 left-0 h-px w-full origin-right scale-x-0 transition-transform duration-700 ease-arch group-hover:origin-left group-hover:scale-x-100 ${dark ? 'bg-brass' : 'bg-brass'}`} />
      </span>
      <span className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-500 ease-silk group-hover:border-brass group-hover:bg-brass group-hover:text-ink ${dark ? 'border-limestone/25' : 'border-ink/20'}`}>
        <ArrowUpRight className="transition-transform duration-500 ease-silk group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" size={14} />
      </span>
    </Link>
  );
}

export function PillButton({
  to,
  children,
  variant = 'solid',
  cursor = 'EXPLORE',
  className = '',
}: {
  to: string;
  children: ReactNode;
  variant?: 'solid' | 'outline-light' | 'outline-dark' | 'brass';
  cursor?: string;
  className?: string;
}) {
  const styles = {
    solid: 'bg-ink text-limestone border-ink hover:bg-brass hover:text-ink hover:border-brass',
    brass: 'bg-brass text-ink border-brass hover:bg-ink hover:text-limestone hover:border-ink',
    'outline-light': 'bg-transparent text-limestone border-limestone/30 hover:bg-limestone hover:text-ink hover:border-limestone',
    'outline-dark': 'bg-transparent text-ink border-ink/25 hover:bg-ink hover:text-limestone hover:border-ink',
  }[variant];
  return (
    <Magnetic strength={0.18}>
      <Link
        to={to}
        data-cursor={cursor}
        className={`group inline-flex items-center gap-4 rounded-full border px-6 py-3.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] transition-all duration-500 ease-silk ${styles} ${className}`}
      >
        <span>{children}</span>
        <span className="relative flex h-5 w-5 items-center justify-center overflow-hidden rounded-full">
          <ArrowUpRight className="transition-transform duration-500 ease-silk group-hover:translate-x-5 group-hover:-translate-y-5" size={13} />
          <ArrowUpRight className="absolute -translate-x-5 translate-y-5 transition-transform duration-500 ease-silk group-hover:translate-x-0 group-hover:translate-y-0" size={13} />
        </span>
      </Link>
    </Magnetic>
  );
}
