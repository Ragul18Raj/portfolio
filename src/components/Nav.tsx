import { useEffect, useRef, useState } from 'react';
import { owner } from '../data/content';
import { gsap, useEnv, useScrollApi } from '../hooks/env';
import { Magnetic } from './fx';

export const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'mission', label: 'Mission' },
  { id: 'projects', label: 'Projects' },
  { id: 'signals', label: 'Signals' },
  { id: 'skills', label: 'Toolkit' },
  { id: 'contact', label: 'Contact' },
];

function RollLink({ label, index, onClick }: { label: string; index: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group relative flex items-baseline gap-1.5 overflow-hidden rounded-full px-1" data-cursor-stick>
      <span className="font-mono text-[9px] text-ember">{index}</span>
      <span className="relative block h-[1.25em] overflow-hidden font-body text-[13px] font-medium">
        <span className="block transition-transform duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] group-hover:-translate-y-full">{label}</span>
        <span className="absolute left-0 top-full block text-gold transition-transform duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] group-hover:-translate-y-full">
          {label}
        </span>
      </span>
    </button>
  );
}

export default function Nav({ ready }: { ready: boolean }) {
  const { scrollTo } = useScrollApi();
  const { reduced } = useEnv();
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // scroll progress bar
  useEffect(() => {
    const f = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  useEffect(() => {
    if (!ready || !navRef.current) return;
    gsap.fromTo(navRef.current, { yPercent: -120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: reduced ? 0 : 1.2, ease: 'expo.out', delay: 0.5 });
  }, [ready, reduced]);

  useEffect(() => {
    if (!open || !menuRef.current) return;
    gsap.fromTo(
      menuRef.current.querySelectorAll('.menu-link'),
      { yPercent: 110 },
      { yPercent: 0, duration: reduced ? 0 : 0.9, ease: 'expo.out', stagger: 0.06 },
    );
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, reduced]);

  const go = (id: string) => {
    setOpen(false);
    scrollTo(`#${id}`);
  };

  return (
    <>
      <div className="fixed left-0 right-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-ember via-gold to-ion" ref={barRef} />
      <header ref={navRef} className="fixed left-0 right-0 top-0 z-[65] opacity-0">
        <nav className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 sm:px-8 sm:py-5" aria-label="Main">
          <button onClick={() => scrollTo(0)} className="flex items-center gap-3" data-cursor="TOP" aria-label="Back to top">
            <span className="relative grid h-9 w-9 place-items-center rounded-full border border-white/20">
              <span className="absolute inset-[9px] rounded-full bg-black shadow-[0_0_14px_3px_rgba(255,138,61,0.7)]" />
            </span>
            <span className="font-display text-sm font-extrabold tracking-[0.18em]">RRT</span>
          </button>

          <div className="glass hidden items-center gap-6 rounded-full px-6 py-3 lg:flex">
            {SECTIONS.map((s, i) => (
              <RollLink key={s.id} label={s.label} index={`0${i + 1}`} onClick={() => go(s.id)} />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Magnetic>
              <a href={owner.resume} target="_blank" rel="noopener noreferrer" className="btn btn-solid hidden sm:inline-flex" data-cursor="OPEN">
                <span>Resume</span>
                <span aria-hidden>↗</span>
              </a>
            </Magnetic>
            <button
              className="glass grid h-11 w-11 place-items-center rounded-full lg:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              <span className="relative block h-3 w-5">
                <span className={`absolute left-0 top-0 h-px w-5 bg-star transition-transform duration-300 ${open ? 'translate-y-1.5 rotate-45' : ''}`} />
                <span className={`absolute bottom-0 left-0 h-px w-5 bg-star transition-transform duration-300 ${open ? '-translate-y-1.5 -rotate-45' : ''}`} />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {open && (
        <div ref={menuRef} id="mobile-menu" className="fixed inset-0 z-[64] flex flex-col justify-between bg-void/95 px-6 pb-10 pt-28 backdrop-blur-xl lg:hidden">
          <ul className="space-y-1">
            {SECTIONS.map((s, i) => (
              <li key={s.id} className="overflow-hidden">
                <button onClick={() => go(s.id)} className="menu-link flex items-baseline gap-3 py-1 text-left">
                  <span className="font-mono text-xs text-ember">0{i + 1}</span>
                  <span className="font-display text-5xl font-extrabold tracking-tight">{s.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <a className="btn btn-solid" href={owner.resume} target="_blank" rel="noopener noreferrer">
              <span>Resume ↗</span>
            </a>
            <a className="btn" href={`mailto:${owner.email}`}>
              <span>Email</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
