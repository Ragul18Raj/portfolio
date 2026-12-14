import { useEffect, useRef, useState } from 'react';
import { languages, skills, type SkillGroup } from '../data/content';
import { SectionLabel, SplitWords } from './fx';

/** Languages orbiting a glowing core. Hover pauses the system. */
function Orbits() {
  const radii = [80, 140, 200];
  const durs = [22, 34, 48];
  return (
    <div className="orbits relative mx-auto aspect-square w-full max-w-[420px]" data-reveal>
      <div className="absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black shadow-[0_0_60px_12px_rgba(255,138,61,0.45)]">
        <span className="font-mono text-sm text-gold">{'{ code }'}</span>
      </div>
      {languages.map((lang, i) => {
        const ring = i % 3;
        const r = radii[ring];
        const start = Math.floor(i / 3) * 180 + ring * 60;
        return (
          <div
            key={lang}
            className="orbit"
            style={{
              width: `${(r * 2) / 4.2}%`,
              height: `${(r * 2) / 4.2}%`,
              ['--dur' as string]: `${durs[ring]}s`,
              ['--start' as string]: `${start}deg`,
            }}
          >
            <div className="orbit-item">
              <span className="block whitespace-nowrap rounded-full border border-white/20 bg-void/80 px-3 py-1.5 font-mono text-[12px] text-star shadow-[0_0_20px_rgba(124,196,255,0.25)] backdrop-blur">
                {lang}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function seeded(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** One skill group drawn as a constellation; each star is a skill. */
function Constellation({ g, i }: { g: SkillGroup; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  const [hot, setHot] = useState<number | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setDrawn(true), { threshold: 0.35 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  const rnd = seeded(g.group);
  const stars = g.items.map((_, k) => {
    const t = (k + 0.5) / g.items.length;
    return { x: 14 + t * 172 + (rnd() - 0.5) * 14, y: 16 + rnd() * 68 };
  });

  return (
    <div ref={ref} className="glass group relative rounded-3xl p-5 transition-colors duration-500 hover:border-ion/40 sm:p-6" data-reveal>
      <div className="flex items-baseline justify-between">
        <span className="hud text-ember">C-{String(i + 1).padStart(2, '0')}</span>
        <span className="hud">{g.items.length} stars</span>
      </div>
      <svg viewBox="0 0 200 100" className={`constellation mt-3 h-24 w-full ${drawn ? 'is-drawn' : ''}`} aria-hidden>
        {stars.slice(1).map((s, k) => (
          <line
            key={k}
            x1={stars[k].x}
            y1={stars[k].y}
            x2={s.x}
            y2={s.y}
            pathLength={1}
            stroke="rgba(124,196,255,0.45)"
            strokeWidth="0.6"
            style={{ transitionDelay: `${k * 90}ms` }}
          />
        ))}
        {stars.map((s, k) => (
          <g key={k}>
            <circle cx={s.x} cy={s.y} r={hot === k ? 6 : 3.4} fill="rgba(255,196,107,0.18)" />
            <circle cx={s.x} cy={s.y} r={hot === k ? 2.6 : 1.5} fill={hot === k ? '#ffc46b' : '#f5f1e8'} />
          </g>
        ))}
      </svg>
      <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight">{g.group}</h3>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {g.items.map((s, k) => (
          <li
            key={s}
            onMouseEnter={() => setHot(k)}
            onMouseLeave={() => setHot(null)}
            className={`chip transition-colors duration-300 ${hot === k ? 'border-gold/70 text-gold' : ''}`}
          >
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="relative px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto max-w-[1400px]">
        <SectionLabel index="05" text="Toolkit · Languages & skills" />
        <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h2 className="reveal-words font-display text-[clamp(2.1rem,7vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
              <SplitWords text="Instruments" /> <SplitWords text="on board." wordClass="font-serif font-normal italic text-gold" />
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-star/75" data-reveal>
              Six languages in orbit, and every skill group mapped as its own constellation. Hover a skill to find its star.
            </p>
          </div>
          <Orbits />
        </div>
        <div className="mt-20 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {skills.map((g, i) => (
            <Constellation key={g.group} g={g} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
