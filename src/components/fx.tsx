// Small reusable motion pieces: split-word headings, scramble text, magnetic wrappers, section labels.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useEnv } from '../hooks/env';

/** Splits text into words wrapped for a masked slide-up reveal (animated by the section). */
export function SplitWords({ text, className = '', wordClass = '' }: { text: string; className?: string; wordClass?: string }) {
  const words = text.split(' ');
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i}>
          <span aria-hidden className="inline-block overflow-hidden pb-[0.1em] align-bottom">
            <span className={`word-inner inline-block ${wordClass}`}>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}

const GLYPHS = '∑∫∂∆λπΩ01<>/#*+=_';

/** Text that decodes from random glyphs when it scrolls into view (or on hover). */
export function Scramble({ text, className = '', delay = 0, hover = false }: { text: string; className?: string; delay?: number; hover?: boolean }) {
  const { reduced } = useEnv();
  const ref = useRef<HTMLSpanElement>(null);
  const [out, setOut] = useState(reduced ? text : text.replace(/\S/g, ' '));
  const running = useRef(false);

  const run = () => {
    if (reduced || running.current) return;
    running.current = true;
    const start = performance.now() + delay;
    const dur = 700 + text.length * 22;
    const tick = (now: number) => {
      const t = Math.max(0, now - start) / dur;
      let s = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const reveal = i / text.length < t * 1.15 - 0.1;
        if (ch === ' ' || reveal) s += ch;
        else if (now < start) s += ' ';
        else s += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setOut(s);
      if (t < 1) requestAnimationFrame(tick);
      else {
        setOut(text);
        running.current = false;
      }
    };
    requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (reduced) return;
    const el = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span ref={ref} className={className} aria-label={text} onMouseEnter={hover ? run : undefined}>
      <span aria-hidden>{out}</span>
    </span>
  );
}

/** Pulls its child toward the cursor when the cursor is near (desktop only). */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const { touch, reduced } = useEnv();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (touch || reduced) return;
    const el = ref.current!;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const reach = Math.max(r.width, r.height) * 0.9 + 40;
      if (Math.hypot(dx, dy) < reach) {
        tx = dx * strength;
        ty = dy * strength;
      } else {
        tx = 0;
        ty = 0;
      }
    };
    const loop = () => {
      x += (tx - x) * 0.15;
      y += (ty - y) * 0.15;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', onMove);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [touch, reduced, strength]);
  return (
    <span ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  );
}

/** "01 — TRANSMISSION" style section label. */
export function SectionLabel({ index, text }: { index: string; text: string }) {
  return (
    <div className="hud flex items-center gap-3" data-reveal>
      <span className="text-ember">{index}</span>
      <span className="h-px w-10 bg-white/25" />
      <Scramble text={text} />
    </div>
  );
}
