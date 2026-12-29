import { Fragment, memo } from 'react';
import { LETTERS, numbersIn } from '../lib/bingo';

interface Props {
  called: number[];
  /** The newest ball, once it has been revealed. */
  latest: number | null;
  fill?: boolean;
}

/** 1 to 75 in five rows. On phones it turns on its side so the numbers stay readable. */
export const MasterBoard = memo(function MasterBoard({ called, latest, fill = false }: Props) {
  const calledSet = new Set(called);
  return (
    <div className={`board ${fill ? 'h-full' : 'fit:h-full'}`}>
      <div
        role="group"
        aria-label={`Master board, ${called.length} of 75 called`}
        className={`grid grid-flow-col grid-rows-[repeat(16,1.9rem)] gap-1 [grid-auto-columns:1fr] sm:grid-flow-row sm:grid-cols-[1.2fr_repeat(15,1fr)] ${
          fill
            ? 'sm:h-full sm:gap-[0.6cqi] sm:grid-rows-[repeat(5,minmax(0,1fr))]'
            : 'sm:grid-rows-[repeat(5,clamp(2rem,5.2cqi,4rem))] fit:h-full fit:grid-rows-[repeat(5,minmax(0,1fr))]'
        }`}
      >
        {LETTERS.map((letter, column) => (
          <Fragment key={letter}>
            <div className="board-letter" data-letter={letter}>
              {letter}
            </div>
            {numbersIn(column).map((n) => {
              const isCalled = calledSet.has(n);
              return (
                <div
                  key={n}
                  data-letter={letter}
                  data-called={isCalled}
                  aria-label={isCalled ? `${n}, called` : undefined}
                  className={`board-cell ${n === latest ? 'anim-latest' : ''}`}
                >
                  {n}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
});
