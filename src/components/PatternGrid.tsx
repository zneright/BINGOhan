import { useEffect, useState } from 'react';
import { FREE_CELL, type Pattern } from '../data/patterns';

/** Patterns with many winning lines show them one after another. */
export function useShownMask(pattern: Pattern): number[] {
  const [step, setStep] = useState(0);
  const total = pattern.masks.length;
  useEffect(() => {
    setStep(0);
    if (total < 2) return;
    const timer = setInterval(() => setStep((s) => s + 1), 1100);
    return () => clearInterval(timer);
  }, [pattern.id, total]);
  return total ? pattern.masks[step % total] : [];
}

interface Props {
  cells: number[];
  onToggle?: (cell: number) => void;
  className?: string;
}

export function PatternGrid({ cells, onToggle, className = '' }: Props) {
  const on = new Set(cells);
  const look = (cell: number) =>
    `grid aspect-square w-full place-items-center rounded-md border text-[5.5cqi] font-extrabold leading-none ${
      on.has(cell) ? 'border-transparent bg-pop text-pop-ink' : 'border-line bg-well text-muted'
    }`;
  return (
    <div className={`@container ${className}`}>
    <div className="grid grid-cols-5 gap-1" role="group" aria-label="Winning pattern">
      {Array.from({ length: 25 }, (_, cell) => {
        const label = cell === FREE_CELL ? 'FREE' : '';
        if (!onToggle) return <div key={cell} className={look(cell)}>{label}</div>;
        return (
          <button
            key={cell}
            type="button"
            className={`${look(cell)} hover:border-ink`}
            aria-pressed={on.has(cell)}
            aria-label={`Row ${Math.floor(cell / 5) + 1}, column ${'BINGO'[cell % 5]}`}
            onClick={() => onToggle(cell)}
          >
            {label}
          </button>
        );
      })}
    </div>
    </div>
  );
}
