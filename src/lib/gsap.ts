import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, CustomEase);
  const create = (id: string, path: string) => {
    try {
      if (!CustomEase.get(id)) CustomEase.create(id, path);
    } catch {
      /* already registered */
    }
  };
  create('arch', 'M0,0 C0.76,0 0.24,1 1,1');
  create('silk', 'M0,0 C0.16,1 0.3,1 1,1');
  create('heavy', 'M0,0 C0.87,0 0.13,1 1,1');
  create('drape', 'M0,0 C0.25,0.1 0.25,1 1,1');
}

export { gsap, ScrollTrigger, CustomEase };
