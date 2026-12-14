import { signals } from '../data/content';
import { Magnetic, SectionLabel, SplitWords } from './fx';

/** An oscilloscope trace that scrolls endlessly. */
function Wave({ seed }: { seed: number }) {
  const pts: string[] = [];
  for (let x = 0; x <= 800; x += 4) {
    const t = x / 800;
    const y =
      30 +
      Math.sin(t * Math.PI * 8 + seed) * 10 * Math.sin(t * Math.PI * 2) +
      Math.sin(t * Math.PI * 23 + seed * 2) * 4 +
      (Math.sin(t * Math.PI * 2 * 3 + seed) > 0.95 ? -14 : 0);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  const d = `M${pts.join(' L')}`;
  return (
    <div className="relative h-16 overflow-hidden" aria-hidden>
      <div className="flex w-[200%] animate-[scan_6s_linear_infinite]">
        {[0, 1].map((k) => (
          <svg key={k} viewBox="0 0 800 60" preserveAspectRatio="none" className="h-16 w-1/2">
            <path d={d} fill="none" stroke="url(#sig)" strokeWidth="1.6" />
            <defs>
              <linearGradient id="sig" x1="0" x2="1">
                <stop offset="0" stopColor="#7cc4ff" />
                <stop offset="0.5" stopColor="#ffc46b" />
                <stop offset="1" stopColor="#7cc4ff" />
              </linearGradient>
            </defs>
          </svg>
        ))}
      </div>
      <style>{`@keyframes scan { to { transform: translateX(-50%) } }`}</style>
    </div>
  );
}

export default function Signals() {
  return (
    <section id="signals" className="relative px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto max-w-[1400px]">
        <SectionLabel index="04" text="Signals received · Hackathons" />
        <h2 className="reveal-words mt-8 font-display text-[clamp(2.1rem,7vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
          <SplitWords text="Built under" /> <SplitWords text="the clock." wordClass="text-plasma" />
        </h2>
        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {signals.map((s, i) => (
            <article key={s.id} className="glass group relative overflow-hidden rounded-3xl p-6 transition-colors duration-500 hover:border-gold/40 sm:p-8" data-reveal>
              <div className="flex items-center justify-between">
                <span className="hud text-ember">Signal · 0{i + 1}</span>
                <span className="hud flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-ion" /> Live
                </span>
              </div>
              <div className="mt-4 opacity-70 transition-opacity duration-500 group-hover:opacity-100">
                <Wave seed={i * 2.3 + 1} />
              </div>
              <h3 className="chroma mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{s.title}</h3>
              <p className="mt-3 font-serif text-2xl italic text-gold">{s.hook}</p>
              <p className="mt-4 text-[16px] leading-relaxed text-star/80">{s.body}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                {s.links.map((l) => (
                  <Magnetic key={l.url + l.label}>
                    <a className="btn" href={l.url} target="_blank" rel="noopener noreferrer" data-cursor="OPEN">
                      <span>{l.label}</span>
                      <span aria-hidden>↗</span>
                    </a>
                  </Magnetic>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
