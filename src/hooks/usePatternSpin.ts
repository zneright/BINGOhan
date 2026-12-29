import { useCallback, useEffect, useRef, useState } from 'react';
import { PATTERNS } from '../data/patterns';
import { shuffle } from '../lib/bingo';
import { playPop, playTick } from '../audio/sfx';

const STEPS = 18;

/** Slot-machine pick: flips through the patterns, slows down, then lands on one. */
export function usePatternSpin(onLand: (patternId: string) => void) {
  const [spinningId, setSpinningId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const land = useRef(onLand);
  useEffect(() => {
    land.current = onLand;
  });
  useEffect(() => () => clearTimeout(timer.current), []);

  const spin = useCallback(() => {
    clearTimeout(timer.current);
    const order = shuffle(PATTERNS);
    const step = (i: number) => {
      const { id } = order[i % order.length];
      if (i === STEPS) {
        setSpinningId(null);
        land.current(id);
        playPop();
        return;
      }
      setSpinningId(id);
      playTick();
      timer.current = setTimeout(() => step(i + 1), 50 + (i / STEPS) ** 3 * 300);
    };
    step(0);
  }, []);

  return { spinningId, spin };
}
