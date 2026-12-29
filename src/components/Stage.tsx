import type { BanterStyle } from '../data/banter';
import type { Phase } from '../hooks/useBingoGame';
import type { ThemeId } from '../data/themes';
import { ballName, suspend } from '../lib/bingo';
import { useText } from '../lib/i18n';
import { Ball, SecretBall } from './Ball';
import { Ball3D } from './Ball3D';
import { DrawMachine } from './DrawMachine';

interface Props {
  phase: Phase;
  current: number | null;
  /** The banter for the current ball, or null when banter is off. */
  phrase: string | null;
  /** False if the host changed the phrase, since its picture may no longer fit. */
  pictured: BanterStyle | null;
  called: number[];
  tv: boolean;
  theme: ThemeId;
}

export function Stage({ phase, current, phrase, pictured, called, tv, theme }: Props) {
  const t = useText();
  const recent = called.slice(-5).reverse();
  const ballSize = tv ? 'w-[min(27vw,40vh)]' : 'w-44 sm:w-48 short:w-36';
  const phraseSize = tv ? 'text-[clamp(1.8rem,min(4.2vw,7vh),6rem)]' : 'text-3xl xl:text-4xl';
  const nameSize = tv ? 'text-[clamp(2rem,min(6vw,10vh),8rem)]' : 'text-5xl xl:text-6xl';

  return (
    <section
      aria-label="Current ball"
      className={`flex flex-col items-center gap-x-8 gap-y-4 sm:[flex-direction:var(--stage-direction,row)] ${tv ? 'h-full min-h-0' : ''}`}
    >
      <div className={`shrink-0 ${ballSize}`}>
        <Ball3D key={theme} theme={theme} phase={phase} ball={current} pictured={pictured} phrase={phrase}>
          {(phase === 'idle' || phase === 'rolling') && <DrawMachine theme={theme} rolling={phase === 'rolling'} />}
          {phase === 'banter' && <SecretBall />}
          {phase === 'revealed' && current !== null && <Ball key={current} n={current} className="anim-pop" />}
        </Ball3D>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-4 short:gap-2 text-center sm:text-left">
        <div
          aria-live="polite"
          className={`flex flex-col justify-center gap-2 ${tv ? '' : 'min-h-28 short:min-h-24'}`}
        >
          {phase === 'idle' && (
            <>
              <p className={`font-bold text-balance leading-tight ${phraseSize}`}>{t.ready}</p>
              <p className="text-lg text-muted">
                <span className="pointer-coarse:hidden">{t.pressSpace}</span>
                <span className="hidden pointer-coarse:inline">{t.tapFirst}</span>
              </p>
            </>
          )}
          {phase === 'rolling' && (
            <p className={`font-bold text-muted leading-tight ${phraseSize}`}>{t.rolling}</p>
          )}
          {(phase === 'banter' || phase === 'revealed') && phrase && (
            <p key={current} className={`anim-rise font-bold text-balance leading-tight ${phraseSize}`}>
              {suspend(phrase)}
            </p>
          )}
          {phase === 'revealed' && current !== null && (
            <p className={`anim-rise font-display leading-none text-accent ${nameSize}`}>{ballName(current)}!</p>
          )}
        </div>

        {recent.length > 0 && (
          <div className="flex items-center justify-center gap-3 sm:justify-start">
            <span className={`font-semibold text-muted ${tv ? 'text-[clamp(0.9rem,1.3vw,1.8rem)]' : 'text-sm'}`}>{t.last5}</span>
            <ol className="flex items-center gap-2" aria-label="Last 5 balls, newest first">
              {recent.map((n, i) => (
                <li key={n} className={tv ? 'w-[min(6vw,9vh)]' : 'w-12 short:w-9'} style={{ opacity: 1 - i * 0.08 }}>
                  <Ball n={n} />
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
