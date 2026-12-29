import { useEffect, useRef, useState } from 'react';

interface Options {
  /** True while the countdown should tick. */
  active: boolean;
  seconds: number;
  /** Changes with every ball, which starts a full countdown. */
  cycle: number;
  onFire: () => void;
}

export interface Countdown {
  totalMs: number;
  /** When the next ball drops, or null while paused. */
  deadline: number | null;
  /** Time left when the countdown was last paused or reset. */
  remainingMs: number;
}

/** Counts down between balls. Pausing keeps the time left; resuming continues from it. */
export function useAutoCaller({ active, seconds, cycle, onFire }: Options): Countdown {
  const totalMs = seconds * 1000;
  const remaining = useRef(totalMs);
  const fire = useRef(onFire);
  const [clock, setClock] = useState({ deadline: null as number | null, remainingMs: totalMs });

  useEffect(() => {
    fire.current = onFire;
  });

  // Must stay above the timer effect: it refills the time the timer then uses.
  useEffect(() => {
    remaining.current = totalMs;
    setClock({ deadline: null, remainingMs: totalMs });
  }, [totalMs, cycle]);

  useEffect(() => {
    if (!active) return;
    const deadline = Date.now() + remaining.current;
    setClock({ deadline, remainingMs: remaining.current });
    const timer = setTimeout(() => fire.current(), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, deadline - Date.now());
      setClock({ deadline: null, remainingMs: remaining.current });
    };
  }, [active, totalMs, cycle]);

  return { totalMs, ...clock };
}
