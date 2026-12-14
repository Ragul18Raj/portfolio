import { about, owner } from '../data/content';
import { gsap, useEnv, useGsap } from '../hooks/env';
import { SectionLabel } from './fx';
import Tesseract from './Tesseract';

export default function About() {
  const { reduced } = useEnv();
  const ref = useGsap<HTMLElement>(
    (el) => {
      if (reduced) return;
      // words light up one by one as you scroll through the statement
      gsap.fromTo(
        el.querySelectorAll('.lit'),
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: el.querySelector('.statement'), start: 'top 78%', end: 'bottom 45%', scrub: true },
        },
      );
    },
    [reduced],
  );

  const statement = [about.lead, ...about.paragraphs].join(' ');

  return (
    <section ref={ref} id="about" className="relative px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <SectionLabel index="01" text="Transmission · About me" />
          <p className="statement mt-10 font-body text-[clamp(1.6rem,3.4vw,3.1rem)] font-medium leading-[1.18] tracking-tight">
            {statement.split(' ').map((w, i) => {
              const accent = /gamakas|Carnatic|music|language|deeply,|Tamil|IIT|Madras/.test(w);
              return (
                <span key={i} className={`lit ${accent ? 'font-serif italic text-gold' : ''}`}>
                  {w}{' '}
                </span>
              );
            })}
          </p>
        </div>

        <div className="relative" data-reveal>
          <div className="relative mx-auto aspect-square w-full max-w-[460px]">
            <Tesseract className="absolute inset-0 h-full w-full" />
            <div className="hud absolute left-0 top-0">Fig. 01 · Tesseract</div>
            <div className="hud absolute bottom-0 right-0 text-right">4 dimensions · move to spin</div>
          </div>
          <div className="glass mt-6 rounded-2xl p-5">
            <div className="hud text-ember">Base station</div>
            <p className="mt-2 text-[15px] leading-relaxed text-star/85">{owner.education}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
