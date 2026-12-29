import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isDeck, MAX_BALL, newDeck } from '../lib/bingo';
import { playPop, playRattle, startThrill, stopThrill } from '../audio/sfx';
import { usePersistentState } from './usePersistentState';

interface Game {
  /** All 75 balls in the order they will come out. */
  deck: number[];
  /** How many have been drawn. */
  count: number;
}

/** rolling: draw machine runs. banter: phrase is out, ball still secret. revealed: ball is showing. */
export type Phase = 'idle' | 'rolling' | 'banter' | 'revealed';

const ROLL_MS = 1600;
const SUSPENSE_MS = 800;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function reviveGame(saved: unknown): Game {
  const game = saved as Partial<Game> | null;
  if (game && isDeck(game.deck) && Number.isInteger(game.count) && game.count! >= 0 && game.count! <= MAX_BALL) {
    return { deck: game.deck, count: game.count! };
  }
  return { deck: newDeck(), count: 0 };
}

interface Options {
  /** The phrase for a ball, or null to call the number straight away. */
  phraseFor: (n: number) => string | null;
  /** These speak, and resolve when done (at once if the voice is off). */
  sayPhrase: (text: string, n: number) => Promise<void>;
  sayBall: (n: number) => Promise<void>;
  hush: () => void;
}

export function useBingoGame(options: Options) {
  const [game, setGame] = usePersistentState('bingohan:game', reviveGame);
  // A refresh in the middle of a call simply shows the ball that was drawn.
  const [phase, setPhaseState] = useState<Phase>(game.count > 0 ? 'revealed' : 'idle');

  const phaseRef = useRef(phase);
  const gameRef = useRef(game);
  const optionsRef = useRef(options);
  const callId = useRef(0);
  const skip = useRef<() => void>(() => {});
  useEffect(() => {
    optionsRef.current = options;
  });

  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  const update = useCallback(
    (next: Game) => {
      gameRef.current = next;
      setGame(next);
    },
    [setGame],
  );

  /** Draws the next ball. During the banter, it reveals the ball early instead. */
  const draw = useCallback(async () => {
    if (phaseRef.current === 'banter') return skip.current();
    if (phaseRef.current === 'rolling') return;
    const { deck, count } = gameRef.current;
    if (count >= MAX_BALL) return;

    const id = ++callId.current;
    const cancelled = () => id !== callId.current;
    const ball = deck[count];
    optionsRef.current.hush();
    setPhase('rolling');
    update({ deck, count: count + 1 });
    playRattle(ROLL_MS / 1000);
    startThrill();
    await wait(ROLL_MS);
    if (cancelled()) return;

    const phrase = optionsRef.current.phraseFor(ball);
    if (phrase) {
      setPhase('banter');
      const skipped = new Promise<void>((resolve) => {
        skip.current = resolve;
      });
      const readingTime = Math.max(1600, phrase.split(/\s+/).length * 280);
      const banter = Promise.all([optionsRef.current.sayPhrase(phrase, ball), wait(readingTime)]).then(() =>
        wait(SUSPENSE_MS),
      );
      await Promise.race([banter, skipped]);
      if (cancelled()) return;
    }

    setPhase('revealed');
    stopThrill();
    playPop();
    void optionsRef.current.sayBall(ball);
  }, [setPhase, update]);

  const reset = useCallback(() => {
    callId.current++;
    stopThrill();
    optionsRef.current.hush();
    update({ deck: newDeck(), count: 0 });
    setPhase('idle');
  }, [setPhase, update]);

  const busy = phase === 'rolling' || phase === 'banter';
  // While a call is in progress its ball stays off the board, so nothing is spoiled.
  const called = useMemo(
    () => game.deck.slice(0, busy ? game.count - 1 : game.count),
    [game, busy],
  );

  return {
    phase,
    busy,
    called,
    count: game.count,
    /** The ball being called. Do not show its number until phase is "revealed". */
    current: game.count > 0 ? game.deck[game.count - 1] : null,
    finished: game.count >= MAX_BALL,
    draw,
    reset,
  };
}
