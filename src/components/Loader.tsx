import { useEffect, useRef, useState } from 'react';
import { gsap, useEnv } from '../hooks/env';

const STEPS = ['T – 03', 'T – 02', 'T – 01', 'LIFTOFF'];

/** Short launch countdown that wipes away to reveal the page. */
export default function Loader({ onDone }: { onDone: () => void }) {
  const { reduced } = useEnv();
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const per = reduced ? 80 : 380;
    const timers = STEPS.map((_, i) => window.setTimeout(() => setStep(i), i * per));
    const end = window.setTimeout(() => {
      onDone();
      if (!ref.current) return;
      gsap.to(ref.current, {
        clipPath: 'inset(0 0 100% 0)',
        duration: reduced ? 0.01 : 1.1,
        ease: 'expo.inOut',
        onComplete: () => setGone(true),
      });
    }, STEPS.length * per + 150);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(end);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  const pct = Math.round(((step + 1) / STEPS.length) * 100);
  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-void"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      role="status"
      aria-label="Loading"
    >
      <div className="relative h-28 w-28">
        <div className="absolute inset-0 animate-spin rounded-full border border-dashed border-white/20" style={{ animationDuration: '6s' }} />
        <div className="absolute inset-6 rounded-full bg-black shadow-[0_0_40px_8px_rgba(255,138,61,0.55)]" />
        <div className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember" />
      </div>
      <div className="mt-10 font-display text-5xl font-extrabold tracking-tight text-star sm:text-7xl">{STEPS[step]}</div>
      <div className="mt-6 h-px w-56 bg-white/10">
        <div className="h-px bg-ember transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>
      <div className="hud mt-4">Initiating launch sequence · {pct}%</div>
    </div>
  );
}
