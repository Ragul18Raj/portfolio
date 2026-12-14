import { useEffect, useRef } from 'react';
import { useEnv, useScrollApi } from '../hooks/env';

/** An endless band of words that skews with scroll speed. */
export default function Marquee({ words, reverse = false, tone = 'light' }: { words: string[]; reverse?: boolean; tone?: 'light' | 'outline' }) {
  const { reduced } = useEnv();
  const { lenis } = useScrollApi();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let skew = 0;
    const loop = () => {
      const v = lenis.current?.velocity ?? 0;
      const target = Math.max(-12, Math.min(12, v * 0.35));
      skew += (target - skew) * 0.1;
      if (ref.current) ref.current.style.transform = `skewX(${(-skew).toFixed(2)}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced, lenis]);

  const row = (
    <div className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={i} className="flex items-center">
          <span
            className={`px-6 font-display text-5xl font-extrabold uppercase tracking-tight sm:text-7xl ${tone === 'outline' ? 'text-stroke' : 'text-star'}`}
          >
            {w}
          </span>
          <span className="text-3xl text-ember sm:text-4xl" aria-hidden>
            ✦
          </span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-void/40 py-6 backdrop-blur-sm" aria-hidden>
      <div ref={ref}>
        <div className="marquee" style={{ animationDirection: reverse ? 'reverse' : 'normal' }}>
          {row}
          {row}
        </div>
      </div>
    </div>
  );
}
