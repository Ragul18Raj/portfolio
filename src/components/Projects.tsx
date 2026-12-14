import { useEffect, useRef, useState } from 'react';
import { projects, type Project } from '../data/content';
import { gsap, useEnv, useGsap, useScrollApi } from '../hooks/env';
import { Magnetic, Scramble, SectionLabel, SplitWords } from './fx';

function Planet({ p, size }: { p: Project; size: string }) {
  const [c1, c2, c3] = p.planet.colors;
  return (
    <div className={`planet-wrap relative ${size}`}>
      <div
        className="planet h-full w-full"
        style={{ ['--c1' as string]: c1, ['--c2' as string]: c2, ['--c3' as string]: c3, ['--glow' as string]: `${c2}66`, background: c3 }}
      >
        <div className="planet-surface" />
        <div className="planet-shade" />
      </div>
      {p.planet.ring && <div className="planet-ring" />}
      {/* a little moon in orbit */}
      <div className="pointer-events-none absolute inset-[-14%] animate-spin rounded-full border border-dashed border-white/10" style={{ animationDuration: '22s' }}>
        <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-star shadow-[0_0_12px_2px_rgba(255,255,255,0.6)]" />
      </div>
    </div>
  );
}

/** Card that tilts toward the cursor and carries a spotlight under it. */
function TiltCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const { touch, reduced } = useEnv();
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    if (touch || reduced) return;
    el.style.transform = `perspective(1200px) rotateY(${(x - 0.5) * 7}deg) rotateX(${(0.5 - y) * 7}deg)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = 'perspective(1200px) rotateY(0deg) rotateX(0deg)';
  };
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`group relative overflow-hidden transition-transform duration-500 ease-out ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(500px circle at var(--mx, 50%) var(--my, 50%), rgba(255,196,107,0.14), transparent 45%)' }}
      />
      {children}
    </div>
  );
}

function ProjectRow({ p, i, onOpen }: { p: Project; i: number; onOpen: (p: Project, x: number, y: number) => void }) {
  const flip = i % 2 === 1;
  const shown = p.tech.slice(0, 7);
  return (
    <article id={`project-${p.id}`} className={`project-row grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${flip ? 'lg:[&>*:first-child]:order-2' : ''}`}>
      <div className="relative flex justify-center py-6">
        <div className="planet-parallax">
          <Planet p={p} size="h-[230px] w-[230px] sm:h-[340px] sm:w-[340px] xl:h-[400px] xl:w-[400px]" />
        </div>
        <span className="text-stroke pointer-events-none absolute -top-4 left-0 font-display text-[7rem] font-extrabold leading-none sm:text-[11rem]" aria-hidden>
          {p.index}
        </span>
      </div>

      <TiltCard className="glass rounded-3xl p-6 sm:p-9">
        <div className="relative">
          <div className="hud flex flex-wrap items-center gap-3">
            <span className="text-ember">World {p.index}</span>
            {p.badges?.map((b) => (
              <span key={b} className="rounded-full border border-ember/50 px-2 py-0.5 text-[9px] text-gold">
                {b}
              </span>
            ))}
          </div>
          <h3 className="reveal-words mt-4 font-display text-[clamp(1.6rem,2.7vw,2.6rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
            <SplitWords text={p.title} />
          </h3>
          <p className="mt-3 font-serif text-2xl italic text-gold sm:text-[1.7rem]">{p.hook}</p>
          <p className="mt-5 text-[16px] leading-relaxed text-star/80">{p.intro}</p>
          {p.stats && (
            <div className="mt-6 flex flex-wrap gap-2">
              {p.stats.map((s) => (
                <span key={s} className="rounded-xl border border-gold/40 bg-gold/10 px-3 py-2 font-mono text-[12px] text-gold">
                  {s}
                </span>
              ))}
            </div>
          )}
          <div className="mt-6 flex flex-wrap gap-2">
            {shown.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
            {p.tech.length > shown.length && <span className="chip text-dim">+{p.tech.length - shown.length} more</span>}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Magnetic>
              <button
                className="btn btn-solid"
                data-cursor="ENTER"
                onClick={(e) => {
                  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  onOpen(p, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
                }}
              >
                <span>Enter this world</span>
                <span aria-hidden>→</span>
              </button>
            </Magnetic>
            {p.links.map((l) => (
              <Magnetic key={l.url}>
                <a className="btn" href={l.url} target="_blank" rel="noopener noreferrer" data-cursor="CODE">
                  <span>{l.label}</span>
                  <span aria-hidden>↗</span>
                </a>
              </Magnetic>
            ))}
          </div>
        </div>
      </TiltCard>
    </article>
  );
}

/** Full project details, opened through a circular "wormhole" from the click point. */
function Wormhole({ p, origin, onClose }: { p: Project; origin: { x: number; y: number }; onClose: () => void }) {
  const { lenis } = useScrollApi();
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    lenis.current?.stop();
    const id = requestAnimationFrame(() => setOpen(true));
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('keydown', onKey);
      lenis.current?.start();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => {
    setOpen(false);
    window.setTimeout(onClose, 650);
  };

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wormhole-title"
      data-lenis-prevent
      className={`wormhole fixed inset-0 z-[80] overflow-y-auto bg-void ${open ? 'is-open' : ''}`}
      style={{ ['--cx' as string]: `${origin.x}px`, ['--cy' as string]: `${origin.y}px` }}
    >
      <div
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{ background: `radial-gradient(circle at 80% 20%, ${p.planet.colors[1]}55, transparent 45%), radial-gradient(circle at 10% 90%, ${p.planet.colors[2]}aa, transparent 50%)` }}
      />
      <div className="relative mx-auto max-w-5xl px-5 pb-24 pt-8 sm:px-8">
        <div className="sticky top-0 z-10 -mx-5 flex items-center justify-between bg-void/70 px-5 py-4 backdrop-blur-md sm:-mx-8 sm:px-8">
          <span className="hud text-ember">World {p.index} · Surface scan</span>
          <button ref={closeRef} onClick={close} className="btn" data-cursor="EXIT">
            <span>Close</span>
            <span aria-hidden>✕</span>
          </button>
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_260px] md:items-start">
          <div>
            <h2 id="wormhole-title" className="font-display text-[clamp(2.4rem,6vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
              {p.title}
            </h2>
            <p className="mt-4 font-serif text-3xl italic text-gold">{p.hook}</p>
          </div>
          <div className="mx-auto">
            <Planet p={p} size="h-[200px] w-[200px]" />
          </div>
        </div>

        <p className="mt-10 max-w-3xl text-xl leading-relaxed text-star/90">{p.intro}</p>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {p.bullets.map((b, i) => (
            <li key={i} className="glass rounded-2xl p-5">
              <div className="hud text-ion">Finding · 0{i + 1}</div>
              <p className="mt-2 text-[16px] leading-relaxed text-star/90">{b}</p>
            </li>
          ))}
        </ul>

        {p.stats && (
          <div className="mt-10 flex flex-wrap gap-3">
            {p.stats.map((s) => (
              <span key={s} className="rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3 font-display text-xl font-extrabold text-gold">
                {s}
              </span>
            ))}
          </div>
        )}

        <h3 className="hud mt-12">
          <Scramble text="Instruments on board" />
        </h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {p.tech.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          {p.links.map((l) => (
            <a key={l.url} className="btn btn-solid" href={l.url} target="_blank" rel="noopener noreferrer" data-cursor="CODE">
              <span>{l.label}</span>
              <span aria-hidden>↗</span>
            </a>
          ))}
          <button className="btn" onClick={close} data-cursor="EXIT">
            <span>Back to orbit</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const { reduced } = useEnv();
  const [active, setActive] = useState<{ p: Project; x: number; y: number } | null>(null);
  const ref = useGsap<HTMLElement>(
    (el) => {
      if (reduced) return;
      el.querySelectorAll<HTMLElement>('.project-row').forEach((row) => {
        const planet = row.querySelector('.planet-parallax');
        gsap.fromTo(
          planet,
          { yPercent: 18, rotate: -12, scale: 0.85 },
          { yPercent: -18, rotate: 12, scale: 1.05, ease: 'none', scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });
    },
    [reduced],
  );

  return (
    <section ref={ref} id="projects" className="relative px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto max-w-[1400px]">
        <SectionLabel index="03" text="Worlds explored · Projects" />
        <h2 className="reveal-words mt-8 max-w-5xl font-display text-[clamp(2.1rem,7vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
          <SplitWords text="Three worlds" /> <SplitWords text="I built." wordClass="font-serif font-normal italic text-gold" />
        </h2>
        <div className="mt-20 space-y-28 sm:space-y-40">
          {projects.map((p, i) => (
            <ProjectRow key={p.id} p={p} i={i} onOpen={(pp, x, y) => setActive({ p: pp, x, y })} />
          ))}
        </div>
      </div>
      {active && <Wormhole p={active.p} origin={{ x: active.x, y: active.y }} onClose={() => setActive(null)} />}
    </section>
  );
}
