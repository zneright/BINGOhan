import { useEffect, useRef } from 'react';
import { useText } from '../lib/i18n';
import { Confetti } from './Confetti';

interface Props {
  /** null when the round had no set pattern. */
  patternName: string | null;
  ballCount: number;
  onNewGame: () => void;
  onContinue: () => void;
}

export function WinnerModal({ patternName, ballCount, onNewGame, onContinue }: Props) {
  const t = useText();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    dialog?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="BINGO!"
      onCancel={(e) => {
        e.preventDefault();
        onContinue();
      }}
      className="winner m-0 h-dvh max-h-none w-screen max-w-none bg-transparent text-white"
    >
      <Confetti />
      <div className="grid h-full place-items-center p-6 text-center">
        <div className="flex flex-col items-center gap-6">
          <div className="anim-pop flex gap-[1vw]" aria-hidden="true">
            {[...'BINGO'].map((letter) => (
              <div key={letter} className="ball w-[min(17vw,28vh)]" data-letter={letter}>
                <div className="ball-face"><span style={{ fontSize: '42cqi' }}>{letter}</span></div>
              </div>
            ))}
          </div>
          <p className="text-[clamp(1.8rem,5vw,4rem)] leading-tight font-extrabold">{t.winner}</p>
          <p className="text-xl">
            {patternName && `${patternName}, `}{ballCount} {t.ballsCalled}
          </p>
          <div className="relative z-20 flex flex-wrap justify-center gap-3">
            <button type="button" className="btn btn-accent min-h-13 px-6 text-lg" onClick={onNewGame}>{t.newGame}</button>
            {/* Focused first, so a stray Space cannot wipe the game. */}
            <button type="button" data-autofocus className="btn min-h-13 px-6 text-lg" onClick={onContinue}>{t.keepPlaying}</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
