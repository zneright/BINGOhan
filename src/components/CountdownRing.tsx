import { useEffect, useState } from 'react';
import type { Countdown } from '../hooks/useAutoCaller';

const RADIUS = 20;
const LENGTH = 2 * Math.PI * RADIUS;

/** Time until the next ball. It redraws itself, so the rest of the app stays still. */
export function CountdownRing({ countdown, size = 56 }: { countdown: Countdown; size?: number }) {
  const { deadline, remainingMs, totalMs } = countdown;
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (deadline === null) return;
    let frame = 0;
    const tick = () => {
      setNow(Date.now());
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [deadline]);

  const left = deadline === null ? remainingMs : Math.min(totalMs, Math.max(0, deadline - now));
  return (
    <div role="timer" aria-label="Next ball countdown" className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" className="size-full -rotate-90">
        <circle cx="24" cy="24" r={RADIUS} fill="none" stroke="var(--line)" strokeWidth="5" />
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="var(--pop)"
          strokeWidth="5"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - left / totalMs)}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-lg font-extrabold tabular-nums">
        {Math.ceil(left / 1000)}
      </span>
    </div>
  );
}
