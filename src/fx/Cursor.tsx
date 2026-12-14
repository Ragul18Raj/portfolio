import { useEffect, useRef } from 'react';

/**
 * A quiet, professional cursor that blends into the page.
 *
 *  • dot     – small and sharp, inverts what's under it (mix-blend-mode: difference)
 *  • ring    – follows smoothly and changes shape with context:
 *              default  → thin ring
 *              text     → slim text-caret bar sized to the line height
 *              buttons  → wraps around the button like a frame and leans toward the pointer
 *              labelled → solid disc with a word (data-cursor="OPEN")
 *  • glow    – a soft warm light that brightens the page around the pointer (screen blend)
 *
 * Opt-in hooks: data-cursor="LABEL" for a labelled disc, data-cursor-stick to make any element wrap.
 */
type Mode = 'default' | 'text' | 'stick' | 'label';

const STICK = '.btn, [data-cursor-stick]';
const TEXT = 'p, li, dd, dt, h1, h2, h3, blockquote';

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const label = labelRef.current!;
    const glow = glowRef.current!;
    document.documentElement.classList.add('custom-cursor');

    const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
    const r = { x: mouse.x, y: mouse.y, w: 30, h: 30, rad: 15, fill: 0 };
    const g = { x: mouse.x, y: mouse.y };
    let mode: Mode = 'default';
    let target: HTMLElement | null = null;
    let visible = false;
    let press = 0;

    const show = (on: boolean) => {
      visible = on;
      const o = on ? '1' : '0';
      dot.style.opacity = o;
      ring.style.opacity = o;
      glow.style.opacity = on ? '1' : '0';
    };

    const classify = (el: HTMLElement | null) => {
      const stick = el?.closest(STICK) as HTMLElement | null;
      if (stick) return { mode: 'stick' as Mode, el: stick };
      const lab = el?.closest('[data-cursor]') as HTMLElement | null;
      if (lab) return { mode: 'label' as Mode, el: lab };
      const txt = el?.closest(TEXT) as HTMLElement | null;
      if (txt && !txt.closest('a, button')) return { mode: 'text' as Mode, el: txt };
      return { mode: 'default' as Mode, el: null };
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!visible) {
        r.x = g.x = mouse.x;
        r.y = g.y = mouse.y;
        show(true);
      }
      const c = classify(e.target as HTMLElement | null);
      if (c.el !== target || c.mode !== mode) {
        mode = c.mode;
        target = c.el;
        const text = mode === 'label' ? target?.dataset.cursor ?? '' : '';
        label.textContent = text;
        ring.dataset.mode = mode;
      }
    };
    const onDown = () => (press = 1);
    const onLeave = () => show(false);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let raf = 0;
    let prev = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      press = Math.max(0, press - dt * 5);

      // where the ring wants to be, and what shape
      let tx = mouse.x;
      let ty = mouse.y;
      let tw = 30;
      let th = 30;
      let trad = 15;
      let tfill = 0;
      if (mode === 'stick' && target?.isConnected) {
        const b = target.getBoundingClientRect();
        const pad = 6;
        const cx = b.left + b.width / 2;
        const cy = b.top + b.height / 2;
        tx = cx + (mouse.x - cx) * 0.12;
        ty = cy + (mouse.y - cy) * 0.12;
        tw = b.width + pad * 2;
        th = b.height + pad * 2;
        const br = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
        trad = Math.min(th / 2, br + pad);
      } else if (mode === 'text' && target?.isConnected) {
        const lh = parseFloat(getComputedStyle(target).lineHeight) || 24;
        tw = 2;
        th = Math.max(16, Math.min(56, lh * 0.9));
        trad = 1;
        tfill = 1;
      } else if (mode === 'label') {
        const hasText = !!label.textContent;
        tw = th = hasText ? 84 : 56;
        trad = tw / 2;
        tfill = 1;
      }

      const kp = 1 - Math.exp(-dt * (mode === 'text' ? 30 : 16));
      const ks = 1 - Math.exp(-dt * 14);
      r.x += (tx - r.x) * kp;
      r.y += (ty - r.y) * kp;
      r.w += (tw - r.w) * ks;
      r.h += (th - r.h) * ks;
      r.rad += (trad - r.rad) * ks;
      r.fill += (tfill - r.fill) * ks;
      const s = 1 - press * 0.18;

      ring.style.transform = `translate3d(${r.x - r.w / 2}px, ${r.y - r.h / 2}px, 0) scale(${s})`;
      ring.style.width = `${r.w}px`;
      ring.style.height = `${r.h}px`;
      ring.style.borderRadius = `${r.rad}px`;
      ring.style.backgroundColor = `rgba(255,255,255,${r.fill.toFixed(3)})`;
      ring.style.borderColor = `rgba(255,255,255,${(mode === 'stick' ? 0.9 : 0.55 * (1 - r.fill)).toFixed(3)})`;

      const dotHidden = mode === 'text' || mode === 'label';
      dot.style.transform = `translate3d(${mouse.x - 3}px, ${mouse.y - 3}px, 0) scale(${dotHidden ? 0 : 1 - press * 0.4})`;

      const kg = 1 - Math.exp(-dt * 5);
      g.x += (mouse.x - g.x) * kg;
      g.y += (mouse.y - g.y) * kg;
      glow.style.transform = `translate3d(${g.x - 260}px, ${g.y - 260}px, 0)`;

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseleave', onLeave);
      document.documentElement.classList.remove('custom-cursor');
    };
  }, []);

  return (
    <>
      <div ref={glowRef} className="cursor-glow" aria-hidden />
      <div ref={ringRef} className="cursor-ring" data-mode="default" aria-hidden>
        <span ref={labelRef} className="cursor-label" />
      </div>
      <div ref={dotRef} className="cursor-dot" aria-hidden />
    </>
  );
}
