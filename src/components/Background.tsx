import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { BlackHole, type BlackHoleState } from '../fx/blackhole';
import { useEnv } from '../hooks/env';

/** Fixed full-screen black hole behind the whole page. Falls back to a CSS nebula without WebGL. */
export default function Background({
  state,
  api,
}: {
  state: MutableRefObject<BlackHoleState>;
  api: MutableRefObject<BlackHole | null>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { touch, reduced } = useEnv();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      const bh = new BlackHole(ref.current!, state.current, { mobile: touch, reducedMotion: reduced });
      api.current = bh;
      if (import.meta.env.DEV) (window as unknown as { __bh: BlackHole }).__bh = bh;
      bh.startLoop();
      return () => {
        bh.destroy();
        api.current = null;
      };
    } catch {
      setFailed(true);
    }
  }, [touch, reduced, state, api]);

  return (
    <div className="fixed inset-0 z-0" aria-hidden>
      {failed ? (
        <div
          className="h-full w-full"
          style={{
            background:
              'radial-gradient(ellipse 60% 18% at 50% 52%, rgba(255,138,61,0.55), transparent 70%), radial-gradient(circle at 50% 50%, #000 0 9%, transparent 9.5%), radial-gradient(circle at 50% 50%, rgba(255,196,107,0.5), transparent 22%), radial-gradient(circle at 20% 30%, rgba(155,93,229,0.25), transparent 40%), #05050a',
          }}
        />
      ) : (
        <canvas ref={ref} className="block h-full w-full" />
      )}
    </div>
  );
}
