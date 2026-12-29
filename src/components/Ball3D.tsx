import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { BanterStyle } from '../data/banter';
import type { ThemeId } from '../data/themes';
import type { Phase } from '../hooks/useBingoGame';
import { suspend } from '../lib/bingo';
import type { BallScene } from '../lib/scene3d';

interface Props {
  theme: ThemeId;
  phase: Phase;
  ball: number | null;
  /** Show a picture of the phrase while it is spoken. */
  pictured: BanterStyle | null;
  phrase: string | null;
  /** The flat version, shown while 3D loads or where it is not available. */
  children: ReactNode;
}

/** How long the called ball stays in the middle before it flies home, and how long each trip takes. */
const HOLD_MS = 450;
const TRIP_MS = 700;

const wantsStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The move that takes the canvas from its own spot to the middle of the screen. */
function toCenter(home: DOMRect, canvasSize: number) {
  const width = document.documentElement.clientWidth;
  const size = Math.min(width, innerHeight * 0.85);
  const scale = Math.max(1, size / canvasSize);
  const x = width / 2 - (home.left + home.width / 2);
  // A little above the middle, to leave room for the phrase.
  const y = innerHeight * 0.43 - (home.top + home.height / 2);
  return { scale, transform: `translate(${x}px, ${y}px) scale(${scale})` };
}

/** Mount with key={theme}: each theme builds its own ball. */
export function Ball3D({ theme, phase, ball, pictured, phrase, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<BallScene | null>(null);

  useEffect(() => {
    if (wantsStill() || !canvas.current) return;
    const target = canvas.current;
    let gone = false;
    let made: BallScene | null = null;
    import('../lib/scene3d')
      .then(({ createBallScene }) => (gone ? null : createBallScene(target, theme)))
      .then((next) => {
        if (gone) next?.dispose();
        else setScene((made = next));
      })
      .catch(() => {
        // No WebGL on this device: the flat ball stays.
      });
    return () => {
      gone = true;
      made?.dispose();
    };
  }, [theme]);

  useEffect(() => {
    if (phase !== 'idle') scene?.show(phase, ball, pictured);
  }, [scene, phase, ball, pictured]);

  // The draw takes center stage. When the number is called, the ball flies back to its own spot.
  const centered = scene !== null && (phase === 'rolling' || phase === 'banter');
  useEffect(() => {
    const target = canvas.current;
    const home = box.current;
    if (!scene || !target || !home) return;
    if (centered) {
      const place = (trip: number) => {
        const { scale, transform } = toCenter(home.getBoundingClientRect(), target.offsetWidth);
        target.style.transition = `transform ${trip}ms cubic-bezier(0.3, 1.2, 0.5, 1)`;
        target.style.transform = transform;
        scene.sharpen(scale);
      };
      const stay = () => place(0);
      place(TRIP_MS);
      addEventListener('resize', stay);
      addEventListener('scroll', stay, { passive: true });
      return () => {
        removeEventListener('resize', stay);
        removeEventListener('scroll', stay);
      };
    }
    const leave = setTimeout(() => {
      target.style.transition = `transform ${TRIP_MS}ms cubic-bezier(0.5, 0, 0.2, 1)`;
      target.style.transform = '';
    }, HOLD_MS);
    const arrive = setTimeout(() => scene.sharpen(1), HOLD_MS + TRIP_MS + 50);
    return () => {
      clearTimeout(leave);
      clearTimeout(arrive);
    };
  }, [scene, centered]);

  const in3d = scene !== null && phase !== 'idle';
  return (
    <div ref={box} className="relative aspect-square">
      {/* Dims the page behind the draw. The text is a copy for the crowd; screen readers get the one on the stage. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-30 flex items-end justify-center bg-page/85 px-6 pb-[9vh] transition-opacity duration-500 ${centered ? '' : 'opacity-0'}`}
      >
        {centered && phase === 'banter' && phrase && (
          <p className="anim-rise text-center text-[clamp(1.8rem,min(6vw,8vh),6rem)] leading-tight font-bold text-balance text-ink">{suspend(phrase)}</p>
        )}
      </div>
      {/* Larger than its box, so the ball has room to fly toward the viewer. */}
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-1/4 z-40 size-[150%] max-w-none ${in3d ? '' : 'invisible'}`}
      />
      {!in3d && children}
    </div>
  );
}
