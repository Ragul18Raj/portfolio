import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { detectEnv, EnvContext, gsap, ScrollContext, ScrollTrigger, type ScrollApi } from './hooks/env';
import type { BlackHole, BlackHoleState } from './fx/blackhole';
import Background from './components/Background';
import Cursor from './fx/Cursor';
import Loader from './components/Loader';
import Nav from './components/Nav';
import HudCorners from './components/HudCorners';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import About from './components/About';
import Mission from './components/Mission';
import Projects from './components/Projects';
import Signals from './components/Signals';
import Skills from './components/Skills';
import Contact from './components/Contact';

const BAND_1 = ['Data Science', 'Music AI', 'Carnatic', 'Deep Learning', 'Full-Stack', 'Research'];
const BAND_2 = ['PyTorch', 'React', 'TypeScript', 'FastAPI', 'librosa', 'Supabase', 'LLMs'];

export default function App() {
  const env = useMemo(detectEnv, []);
  const [ready, setReady] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const bhApi = useRef<BlackHole | null>(null);
  const bhState = useRef<BlackHoleState>({ mouse: { x: 0.5, y: 0.5 }, hover: false, scrollY: 0, docH: 1 });

  // smooth scrolling, wired into GSAP's ScrollTrigger
  useEffect(() => {
    if (env.reduced) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [env.reduced]);

  // keep the black hole in sync with scroll, pointer and taps
  useEffect(() => {
    const s = bhState.current;
    const onScroll = () => {
      s.scrollY = window.scrollY;
      s.docH = document.documentElement.scrollHeight;
    };
    const onMove = (e: PointerEvent) => {
      s.mouse.x = e.clientX / window.innerWidth;
      s.mouse.y = e.clientY / window.innerHeight;
      s.hover = e.pointerType === 'mouse';
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('a, button, input, [role="dialog"]')) return;
      bhApi.current?.pulse(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0.8 : 1);
    };
    const onLeave = () => (s.hover = false);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseleave', onLeave);
      ro.disconnect();
    };
  }, []);

  // page-wide reveal animations
  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      const d = env.reduced ? 0 : 1;
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 50 * d, opacity: 0, filter: d ? 'blur(10px)' : 'none' },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 1.3 * d,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 88%' },
            clearProps: 'filter',
          },
        );
      });
      gsap.utils.toArray<HTMLElement>('.reveal-words').forEach((el) => {
        gsap.fromTo(
          el.querySelectorAll('.word-inner'),
          { yPercent: 110, rotate: 4 * d },
          { yPercent: 0, rotate: 0, duration: 1.2 * d, ease: 'expo.out', stagger: 0.07 * d, scrollTrigger: { trigger: el, start: 'top 85%' } },
        );
      });
    });
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      clearTimeout(id);
      ctx.revert();
    };
  }, [ready, env.reduced]);

  const scrollTo = useCallback((target: string | number) => {
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(target, { duration: 1.8, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    else if (typeof target === 'number') window.scrollTo({ top: target });
    else document.querySelector(target)?.scrollIntoView();
  }, []);
  const scrollApi: ScrollApi = useMemo(() => ({ lenis: lenisRef, scrollTo }), [scrollTo]);

  return (
    <EnvContext.Provider value={env}>
      <ScrollContext.Provider value={scrollApi}>
        <a href="#about" className="btn btn-solid sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[99]">
          <span>Skip to content</span>
        </a>
        <Background state={bhState} api={bhApi} />
        <div className="grain" aria-hidden />
        {!env.touch && <Cursor />}
        <Loader onDone={() => setReady(true)} />
        <Nav ready={ready} />
        <main className="relative">
          <Hero ready={ready} />
          <Marquee words={BAND_1} />
          <About />
          <Mission />
          <Marquee words={BAND_2} reverse tone="outline" />
          <Projects />
          <Signals />
          <Skills />
          <Contact />
        </main>
        <HudCorners />
      </ScrollContext.Provider>
    </EnvContext.Provider>
  );
}
