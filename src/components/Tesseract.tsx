import { useEffect, useRef } from 'react';
import { useEnv } from '../hooks/env';

/** A rotating 4D hypercube projected to 2D. Moving the cursor speeds up its rotation. */
export default function Tesseract({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { reduced } = useEnv();

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const verts: number[][] = [];
    for (let i = 0; i < 16; i++) verts.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
    const edges: [number, number][] = [];
    for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) { const j = i ^ (1 << b); if (i < j) edges.push([i, j]); }

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let speed = 1;
    let lastX = 0;
    const onMove = (e: PointerEvent) => {
      speed = Math.min(6, speed + Math.abs(e.clientX - lastX) * 0.02);
      lastX = e.clientX;
    };
    window.addEventListener('pointermove', onMove);

    let a = 0.6;
    let raf = 0;
    let prev = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (visible) {
        if (!reduced) a += dt * 0.45 * speed;
        speed += (1 - speed) * 0.04;
        const c1 = Math.cos(a), s1 = Math.sin(a);
        const c2 = Math.cos(a * 0.7), s2 = Math.sin(a * 0.7);
        const c3 = Math.cos(a * 0.4), s3 = Math.sin(a * 0.4);
        const scale = Math.min(w, h) * 0.2;
        const pts = verts.map(([x, y, z, ww]) => {
          // XW, YW and ZX rotations
          let x1 = x * c1 - ww * s1;
          const w1 = x * s1 + ww * c1;
          const y1 = y * c2 - w1 * s2;
          const w2 = y * s2 + w1 * c2;
          const z1 = z * c3 - x1 * s3;
          x1 = z * s3 + x1 * c3;
          const k4 = 1.8 / (3 - w2);
          const X = x1 * k4, Y = y1 * k4, Z = z1 * k4;
          const k3 = 3.2 / (5 - Z);
          return { x: w / 2 + X * k3 * scale, y: h / 2 + Y * k3 * scale, d: w2 };
        });
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.lineWidth = 1.2;
        for (const [i, j] of edges) {
          const p = pts[i], q = pts[j];
          const g = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
          g.addColorStop(0, p.d > 0 ? 'rgba(255,138,61,0.9)' : 'rgba(124,196,255,0.7)');
          g.addColorStop(1, q.d > 0 ? 'rgba(255,138,61,0.9)' : 'rgba(124,196,255,0.7)');
          ctx.strokeStyle = g;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
        for (const p of pts) {
          ctx.fillStyle = p.d > 0 ? '#ffc46b' : '#c9e6ff';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [reduced]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
