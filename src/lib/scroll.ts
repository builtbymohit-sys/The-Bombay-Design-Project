import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;

export function initSmoothScroll() {
  if (typeof window === 'undefined') return null;
  if (lenis) return lenis;

  lenis = new Lenis({
    lerp: 0.078,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.5,
    smoothWheel: true,
    syncTouch: false,
    gestureOrientation: 'vertical',
  });

  if (import.meta.env.DEV) {
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
  }
  lenis.on('scroll', ScrollTrigger.update);

  tickerFn = (time: number) => {
    lenis?.raf(time * 1000);
  };
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

export function destroySmoothScroll() {
  if (tickerFn) gsap.ticker.remove(tickerFn);
  tickerFn = null;
  lenis?.destroy();
  lenis = null;
  if (typeof window !== 'undefined') delete (window as unknown as { __lenis?: Lenis }).__lenis;
}

export function getLenis() {
  return lenis;
}

export function stopScroll() {
  lenis?.stop();
}

export function startScroll() {
  lenis?.start();
}

export function scrollToTop(immediate = true) {
  if (immediate) {
    lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  } else {
    lenis?.scrollTo(0, { duration: 1.1, force: true });
  }
}

export function scrollToElement(target: string | HTMLElement, offset = -24) {
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.4 });
  } else if (typeof target !== 'string') {
    target.scrollIntoView({ behavior: 'smooth' });
  }
}
