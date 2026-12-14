import { createContext, useContext, useLayoutEffect, useRef, type DependencyList, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export interface Env {
  /** Touch-first device (phones, tablets): no custom cursor, lighter effects. */
  touch: boolean;
  reduced: boolean;
}

const mq = (q: string) => typeof window !== 'undefined' && window.matchMedia(q).matches;

export function detectEnv(): Env {
  return {
    touch: mq('(hover: none), (pointer: coarse)'),
    reduced: mq('(prefers-reduced-motion: reduce)'),
  };
}

export const EnvContext = createContext<Env>({ touch: false, reduced: false });
export const useEnv = () => useContext(EnvContext);

export interface ScrollApi {
  lenis: RefObject<Lenis | null>;
  scrollTo: (target: string | number) => void;
}
export const ScrollContext = createContext<ScrollApi>({
  lenis: { current: null },
  scrollTo: () => undefined,
});
export const useScrollApi = () => useContext(ScrollContext);

/** Runs GSAP code scoped to a container and reverts it on unmount. */
export function useGsap<T extends HTMLElement>(fn: (self: T) => void, deps: DependencyList = []) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const ctx = gsap.context(() => fn(el), el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

export { gsap, ScrollTrigger };
