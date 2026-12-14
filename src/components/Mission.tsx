import { internship } from '../data/content';
import { gsap, useEnv, useGsap, useScrollApi } from '../hooks/env';
import { Magnetic, SectionLabel, SplitWords } from './fx';

export default function Mission() {
  const { reduced } = useEnv();
  const { scrollTo } = useScrollApi();
  const ref = useGsap<HTMLElement>(
    (el) => {
      // count-up stats
      el.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => {
        const to = parseFloat(n.dataset.count!);
        const dec = parseInt(n.dataset.dec || '0', 10);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: to,
          duration: reduced ? 0 : 2.2,
          ease: 'expo.out',
          onUpdate: () => (n.textContent = obj.v.toFixed(dec)),
          scrollTrigger: { trigger: n, start: 'top 88%' },
        });
      });
      if (reduced) return;
      // timeline spine grows as you read
      gsap.fromTo(
        el.querySelector('.spine'),
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el.querySelector('.log'), start: 'top 75%', end: 'bottom 60%', scrub: true } },
      );
      el.querySelectorAll('.log-item').forEach((li) => {
        gsap.fromTo(li, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 85%' } });
      });
    },
    [reduced],
  );

  return (
    <section ref={ref} id="mission" className="relative px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto max-w-[1400px]">
        <SectionLabel index="02" text="Mission log · Internship" />
        <h2 className="reveal-words mt-8 font-display text-[clamp(2.1rem,7vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
          <SplitWords text="Six months" />
          <br />
          <SplitWords text="at IIT Madras." wordClass="text-plasma" />
        </h2>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.25fr]">
          <div className="glass rounded-3xl p-6 sm:p-8" data-reveal>
            <dl className="space-y-5">
              {[
                ['Role', internship.role],
                ['Lab', `${internship.lab}, ${internship.org}`],
                ['Guide', internship.guide],
                ['Duration', `${internship.duration} · ${internship.months} months`],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[90px_1fr] gap-4 border-b border-white/10 pb-4 last:border-0 last:pb-0">
                  <dt className="hud pt-1 text-ember">{k}</dt>
                  <dd className="text-[16px] leading-snug text-star/90">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {internship.stats.map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="font-display text-4xl font-extrabold tracking-tight text-gold sm:text-5xl">
                    <span data-count={s.value} data-dec={s.decimals}>
                      {reduced ? s.value.toFixed(s.decimals) : '0'}
                    </span>
                  </div>
                  <div className="hud mt-2 normal-case tracking-[0.12em]">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="log relative pl-8 sm:pl-12">
            <div className="absolute bottom-2 left-[7px] top-2 w-px bg-white/10 sm:left-[11px]" />
            <div className="spine absolute bottom-2 left-[7px] top-2 w-px origin-top bg-gradient-to-b from-ember via-gold to-ion sm:left-[11px]" />
            <p className="log-item font-serif text-2xl italic leading-snug text-star sm:text-3xl">{internship.summary}</p>
            <ul className="mt-8 space-y-6">
              {internship.bullets.map((b, i) => (
                <li key={i} className="log-item relative">
                  <span className="absolute -left-8 top-1.5 grid h-4 w-4 place-items-center rounded-full border border-ember bg-void sm:-left-12 sm:h-6 sm:w-6">
                    <span className="h-1.5 w-1.5 rounded-full bg-ember" />
                  </span>
                  <div className="hud text-ion">Log entry · 0{i + 1}</div>
                  <p className="mt-1.5 text-[17px] leading-relaxed text-star/85">{b}</p>
                </li>
              ))}
            </ul>
            <div className="log-item mt-8 flex flex-wrap gap-2">
              {internship.tech.map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
            </div>
            <div className="log-item mt-8 flex flex-wrap gap-3">
              {internship.links.map((l) => (
                <Magnetic key={l.url}>
                  <a className="btn" href={l.url} target="_blank" rel="noopener noreferrer" data-cursor="OPEN">
                    <span>{l.label}</span>
                    <span aria-hidden>↗</span>
                  </a>
                </Magnetic>
              ))}
              <Magnetic>
                <a className="btn" href="#projects" data-cursor="GO" onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#project-gamaka');
                  }}>
                  <span>See the gamaka project</span>
                  <span aria-hidden>→</span>
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
