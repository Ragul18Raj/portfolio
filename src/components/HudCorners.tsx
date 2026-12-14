import { useEffect, useState } from 'react';

const fmt = () =>
  new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date());

/** Mission-control readouts pinned to the screen corners (desktop only). */
export default function HudCorners() {
  const [time, setTime] = useState(fmt);
  const [pct, setPct] = useState(0);
  const [show, setShow] = useState(true);
  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt()), 1000);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.round((window.scrollY / max) * 100) : 0);
      setShow(window.scrollY < window.innerHeight * 0.4);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearInterval(id);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[55] hidden justify-between px-8 pb-6 transition-opacity duration-700 md:flex"
      style={{ opacity: show ? 1 : 0 }} aria-hidden>
      <div className="hud space-y-1">
        <div>9.9252° N · 78.1198° E</div>
        <div>
          Madurai · <span className="text-star/80">{time}</span> IST
        </div>
      </div>
      <div className="hud flex items-end gap-3 text-right">
        <div>
          <div>Descent</div>
          <div className="text-star/80">{String(pct).padStart(3, '0')}%</div>
        </div>
        <div className="relative h-12 w-px bg-white/15">
          <div className="absolute left-0 top-0 w-px bg-ember" style={{ height: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}
