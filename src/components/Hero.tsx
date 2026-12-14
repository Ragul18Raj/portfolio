import { useEffect, useRef } from 'react';
import { owner } from '../data/content';
import { gsap, useEnv, useScrollApi } from '../hooks/env';
import { Magnetic, Scramble } from './fx';

/** Name letters that drift away from the cursor like matter near a gravity well. */
function GravityWord({ text, className, letterClass = '' }: { text: string; className: string; letterClass?: string }) {
  const { touch, reduced } = useEnv();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reduced) return;
    const letters = Array.from(ref.current!.querySelectorAll<HTMLSpanElement>('.g-inner'));
    const state = letters.map(() => ({ x: 0, y: 0, r: 0 }));
    const mouse = { x: -9999, y: -9999 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('pointermove', onMove);
    let raf = 0;
    const loop = (now: number) => {
      letters.forEach((el, i) => {
        const s = state[i];
        let tx = 0;
        let ty = 0;
        let tr = 0;
        if (!touch) {
          const r = el.parentElement!.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const dx = cx - mouse.x;
          const dy = cy - mouse.y;
          const d = Math.hypot(dx, dy) || 1;
          const f = Math.max(0, 1 - d / 320);
          const push = f * f * 46;
          tx = (dx / d) * push;
          ty = (dy / d) * push;
          tr = (dx / d) * f * 14;
        }
        // idle floating, like weightlessness
        ty += Math.sin(now / 1100 + i * 0.8) * 3;
        s.x += (tx - s.x) * 0.12;
        s.y += (ty - s.y) * 0.12;
        s.r += (tr - s.r) * 0.12;
        el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.r.toFixed(2)}deg)`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [touch, reduced]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden className="g-outer inline-block" style={{ perspective: '600px' }}>
          <span className={`g-inner hero-letter ${letterClass}`}>{ch === ' ' ? ' ' : ch}</span>
        </span>
      ))}
    </span>
  );
}

export default function Hero({ ready }: { ready: boolean }) {
  const { reduced } = useEnv();
  const { scrollTo } = useScrollApi();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ready) return;
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const d = reduced ? 0 : 1;
      gsap.fromTo(
        '.g-outer',
        { yPercent: 120, rotateX: -90, opacity: 0, filter: 'blur(12px)' },
        { yPercent: 0, rotateX: 0, opacity: 1, filter: 'blur(0px)', duration: 1.6 * d, ease: 'expo.out', stagger: 0.06 * d, delay: 0.15 },
      );
      gsap.fromTo('.hero-fade', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2 * d, ease: 'expo.out', stagger: 0.12 * d, delay: 0.9 * d });
      // scroll away: name drifts up and blurs as you descend
      if (!reduced) {
        gsap.to('.hero-name', {
          yPercent: -35,
          opacity: 0.15,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
        });
      }
    }, el);
    return () => ctx.revert();
  }, [ready, reduced]);

  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-5 pb-24 pt-28 sm:px-8">
      <div className="pointer-events-none absolute left-5 top-24 hud hero-fade opacity-0 sm:left-8 sm:top-28">
        <div>Mission · Portfolio-01</div>
        <div className="mt-1 text-ion">Status · In orbit</div>
      </div>
      <div className="pointer-events-none absolute right-5 top-24 hidden text-right hud hero-fade opacity-0 sm:right-8 sm:top-28 sm:block">
        <div>Gravitational lensing · on</div>
        <div className="mt-1">Move your cursor · bend the light</div>
      </div>

      <h1 className="hero-name relative select-none text-center font-display font-extrabold leading-[0.82] tracking-[-0.04em]">
        <GravityWord text={owner.first} className="block whitespace-nowrap text-[clamp(3.2rem,min(13.5vw,22vh),15rem)] text-white blend-diff" />
        <GravityWord text={owner.last} className="block whitespace-nowrap text-[clamp(3.2rem,min(13.5vw,22vh),15rem)]" letterClass="text-plasma" />
      </h1>

      <div className="relative mx-auto mt-8 flex max-w-3xl flex-col items-center text-center">
        <p className="hero-fade opacity-0 font-serif text-3xl italic text-star sm:text-5xl">“{owner.tagline}”</p>
        <p className="hero-fade mt-5 opacity-0 font-mono text-[11px] uppercase tracking-[0.3em] text-gold sm:text-xs">
          <Scramble text={owner.subtitle} delay={1200} />
        </p>
        <div className="hero-fade mt-9 flex flex-wrap justify-center gap-3 opacity-0">
          <Magnetic>
            <button className="btn btn-solid" onClick={() => scrollTo('#projects')} data-cursor="GO">
              <span>Explore my worlds</span>
              <span aria-hidden>↓</span>
            </button>
          </Magnetic>
          <Magnetic>
            <button className="btn" onClick={() => scrollTo('#contact')} data-cursor="SAY HI">
              <span>Get in touch</span>
            </button>
          </Magnetic>
        </div>
      </div>

      <button
        onClick={() => scrollTo('#about')}
        className="hero-fade absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 opacity-0 [@media(max-height:720px)]:hidden"
        aria-label="Scroll to about"
        data-cursor="DIVE"
      >
        <span className="hud">Scroll to descend</span>
        <span className="relative block h-12 w-px overflow-hidden bg-white/15">
          <span className="absolute left-0 top-0 block h-1/2 w-px animate-[drop_1.8s_ease-in-out_infinite] bg-ember" />
        </span>
      </button>
      <style>{`@keyframes drop { 0% { transform: translateY(-100%) } 100% { transform: translateY(220%) } }`}</style>
    </section>
  );
}
