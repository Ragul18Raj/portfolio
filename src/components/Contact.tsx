import { useState } from 'react';
import { contact, owner } from '../data/content';
import { useScrollApi } from '../hooks/env';
import { Magnetic, SectionLabel } from './fx';

/** Each letter starts as an outline and fills with light on hover. */
function FillText({ text }: { text: string }) {
  return (
    <span aria-label={text}>
      {text.split(' ').map((w, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden>
          {[...w].map((ch, i) => (
            <span key={i} className="text-stroke inline-block transition-all duration-300 hover:-translate-y-2 hover:text-gold hover:[-webkit-text-stroke:0px]">
              {ch}
            </span>
          ))}
          &nbsp;
        </span>
      ))}
    </span>
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const { scrollTo } = useScrollApi();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(owner.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${owner.email}`;
    }
  };

  return (
    <section id="contact" className="relative flex min-h-[100svh] flex-col justify-between px-5 pb-10 pt-28 sm:px-8 sm:pt-40">
      <div className="mx-auto w-full max-w-[1400px]">
        <SectionLabel index="06" text="Event horizon · Contact" />
        <h2 className="mt-8 font-display text-[clamp(2.1rem,9.5vw,9rem)] font-extrabold leading-[0.9] tracking-[-0.04em]" data-reveal>
          <FillText text={contact.heading} />
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-star/75" data-reveal>
          {contact.sub}
        </p>

        <div className="mt-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between" data-reveal>
          <div className="space-y-6">
          <button onClick={copy} className="group block text-left" data-cursor={copied ? 'COPIED' : 'COPY'} aria-label={`Copy email address ${owner.email}`}>
            <span className="hud block">{copied ? 'Copied to clipboard ✓' : 'Click to copy my email'}</span>
            <span className="mt-2 block break-all font-body text-[clamp(1.25rem,4.6vw,3.6rem)] font-bold tracking-tight text-star transition-colors duration-300 group-hover:text-gold">
              {owner.email}
            </span>
            <span className="mt-1 block h-px w-0 bg-gold transition-all duration-700 group-hover:w-full" />
          </button>
          <a href={owner.phoneHref} className="group block w-fit" data-cursor="CALL">
            <span className="hud block">Phone</span>
            <span className="mt-1 block font-body text-[clamp(1.25rem,2.6vw,2.2rem)] font-bold tracking-tight text-star transition-colors duration-300 group-hover:text-gold">
              {owner.phone}
            </span>
          </a>
          </div>
          <div className="flex flex-wrap gap-3">
            <Magnetic>
              <a className="btn btn-solid" href={owner.resume} target="_blank" rel="noopener noreferrer" data-cursor="OPEN">
                <span>Resume</span>
                <span aria-hidden>↗</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a className="btn" href={owner.linkedin} target="_blank" rel="noopener noreferrer" data-cursor="OPEN">
                <span>LinkedIn</span>
                <span aria-hidden>↗</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a className="btn" href={owner.github} target="_blank" rel="noopener noreferrer" data-cursor="OPEN">
                <span>GitHub</span>
                <span aria-hidden>↗</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a className="btn" href={`mailto:${owner.email}`} data-cursor="MAIL">
                <span>Email</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a className="btn" href={owner.phoneHref} data-cursor="CALL">
                <span>Call</span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <footer className="mx-auto mt-24 flex w-full max-w-[1400px] flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <span className="hud">© {new Date().getFullYear()} {owner.name} · Designed & built in {owner.location.split(',')[0]}</span>
        <button className="hud text-left transition-colors hover:text-gold sm:text-right" onClick={() => scrollTo(0)} data-cursor="UP">
          Back to orbit ↑
        </button>
      </footer>
    </section>
  );
}
