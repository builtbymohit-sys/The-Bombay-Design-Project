import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useMotionValue, useSpring } from 'framer-motion';

type CursorState = {
  label: string;
  hovered: boolean;
  hidden: boolean;
};

const INTERACTIVE_SELECTOR = '[data-cursor], a, button, [role="button"], summary, label';
const EDITABLE_SELECTOR = 'input[type="text"], input[type="email"], input[type="tel"], input[type="number"], textarea, select';

export default function Cursor() {
  const location = useLocation();
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<CursorState>({ label: '', hovered: false, hidden: false });
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 520, damping: 38, mass: 0.55 });
  const springY = useSpring(y, { stiffness: 520, damping: 38, mass: 0.55 });

  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setEnabled(fine.matches);
    update();
    fine.addEventListener?.('change', update);
    return () => fine.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    let scrollRaf = 0;
    let last: { x: number; y: number } | null = null;

    const evaluate = (cx: number, cy: number, rawTarget: EventTarget | null) => {
      const target = rawTarget instanceof Element ? rawTarget : null;
      const el = target?.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      const editable = target?.closest(EDITABLE_SELECTOR) as HTMLElement | null;
      const cursorAttr = el?.getAttribute('data-cursor');
      const label = cursorAttr && cursorAttr !== 'link' && cursorAttr !== 'hide' ? cursorAttr : '';
      const hovered = Boolean(el) && !editable && cursorAttr !== 'hide';
      const hidden = Boolean(editable) || cursorAttr === 'hide';

      let tx = cx;
      let ty = cy;

      // Subtle magnetic pull toward the centre of interactive elements.
      if (el && hovered && !label) {
        const rect = el.getBoundingClientRect();
        const midX = rect.left + rect.width / 2;
        const midY = rect.top + rect.height / 2;
        const dist = Math.hypot(cx - midX, cy - midY);
        const maxPull = Math.min(18, Math.max(0, 80 - rect.width / 2) * 0.22);
        if (dist > 0 && dist < 220) {
          const pull = 1 - dist / 220;
          tx += ((midX - cx) / dist) * maxPull * pull;
          ty += ((midY - cy) / dist) * maxPull * pull;
        }
      }
      x.set(tx);
      y.set(ty);

      const next = { label, hovered, hidden };
      const prev = stateRef.current;
      if (prev.label !== next.label || prev.hovered !== next.hovered || prev.hidden !== next.hidden) {
        setState(next);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      last = { x: e.clientX, y: e.clientY };
      setVisible(true);
      evaluate(e.clientX, e.clientY, e.target);
    };

    // Content can scroll or swap underneath a stationary pointer — re-check what is under it.
    const recheck = () => {
      scrollRaf = 0;
      if (!last) return;
      const under = document.elementFromPoint(last.x, last.y);
      evaluate(last.x, last.y, under);
    };
    const onScroll = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(recheck);
    };

    const onLeave = () => {
      setVisible(false);
      stateRef.current = { label: '', hovered: false, hidden: false };
      setState(stateRef.current);
    };
    const onEnter = () => setVisible(true);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onBlur = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('blur', onBlur);

    return () => {
      cancelAnimationFrame(scrollRaf);
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [enabled, x, y]);

  // A clicked link may unmount under a stationary pointer — drop the stale label on navigation.
  useEffect(() => {
    stateRef.current = { label: '', hovered: false, hidden: false };
    setState(stateRef.current);
  }, [location.pathname]);

  if (!enabled) return null;

  const { label, hovered, hidden } = state;
  const showRing = !label && !hidden && visible;
  const ringSize = hovered ? 54 : 28;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[220] hidden md:block"
      style={{ x: springX, y: springY, opacity: visible ? 1 : 0 }}
    >
      {/* Default reticle — difference blend so it reads on any surface */}
      <motion.div
        className="absolute left-0 top-0 flex items-center justify-center"
        style={{ x: '-50%', y: '-50%', mixBlendMode: 'difference' }}
        animate={{
          width: ringSize,
          height: ringSize,
          opacity: showRing ? 1 : 0,
          scale: pressed ? 0.82 : 1,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 30, mass: 0.5 }}
      >
        <div className="absolute inset-0 rounded-full border border-[#F5F2EB]" />
        <motion.div
          className="rounded-full bg-[#F5F2EB]"
          animate={{ width: hovered ? 4 : 5, height: hovered ? 4 : 5, opacity: hovered ? 0.9 : 1 }}
          transition={{ duration: 0.2 }}
        />
        {!hovered && (
          <>
            <span className="absolute left-1/2 top-[-5px] h-[4px] w-px -translate-x-1/2 bg-[#F5F2EB]" />
            <span className="absolute left-1/2 bottom-[-5px] h-[4px] w-px -translate-x-1/2 bg-[#F5F2EB]" />
            <span className="absolute top-1/2 left-[-5px] h-px w-[4px] -translate-y-1/2 bg-[#F5F2EB]" />
            <span className="absolute top-1/2 right-[-5px] h-px w-[4px] -translate-y-1/2 bg-[#F5F2EB]" />
          </>
        )}
      </motion.div>

      {/* Contextual label morph */}
      <motion.div
        className="absolute left-0 top-0 flex items-center justify-center rounded-full"
        style={{ x: '-50%', y: '-50%' }}
        animate={{
          width: label ? 96 : 40,
          height: label ? 96 : 40,
          opacity: label && visible && !hidden ? 1 : 0,
          scale: label ? (pressed ? 0.9 : 1) : 0.4,
          backgroundColor: 'rgba(184, 151, 104, 0.96)',
          boxShadow: label ? '0 10px 40px rgba(18,18,17,0.22), inset 0 0 0 1px rgba(245,242,235,0.35)' : 'none',
        }}
        transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.55 }}
      >
        <span className="pointer-events-none select-none whitespace-nowrap px-2 text-center font-sans text-[9px] font-semibold uppercase leading-none tracking-[0.2em] text-[#121211]">
          {label}
        </span>
        <span className="pointer-events-none absolute inset-[7px] rounded-full border border-[#121211]/15" />
      </motion.div>
    </motion.div>
  );
}
