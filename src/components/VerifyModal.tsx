import { Check, ListChecks, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { Pattern } from '../data/patterns';
import { ballName, LETTERS, numbersIn, parseNumbers, verify } from '../lib/bingo';
import { useText } from '../lib/i18n';
import { Modal } from './controls';
import { MasterBoard } from './MasterBoard';

interface Props {
  called: number[];
  pattern: Pattern | null;
  onClose: () => void;
  onWinner: () => void;
}

/**
 * The host checks the card by eye against the called numbers and confirms.
 * Typing the card's numbers in is an optional second check.
 */
export function VerifyModal({ called, pattern, onClose, onWinner }: Props) {
  const t = useText();
  const [checking, setChecking] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const [text, setText] = useState('');
  const [invalid, setInvalid] = useState<string[]>([]);
  const calledSet = new Set(called);
  const verdict = verify(picked, called, pattern);

  const toggle = (n: number) =>
    setPicked((now) => (now.includes(n) ? now.filter((p) => p !== n) : [...now, n]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseNumbers(text);
    setPicked((now) => [...new Set([...now, ...parsed.valid])]);
    setInvalid(parsed.invalid);
    setText('');
  };

  return (
    <Modal title={t.verifyTitle} onClose={onClose} className="max-w-4xl">
      <div className="flex flex-col gap-4">
        <p className="text-lg">
          {checking ? t.enterNumbers : t.compare}
          {pattern && <> {t.pattern}: <strong>{pattern.hint ? pattern.name : t.customPattern}</strong>. {t.freeCentre}</>}
        </p>

        {!checking && <MasterBoard called={called} latest={null} />}

        {checking && (<>
        <form onSubmit={submit} className="flex gap-2">
          <input
            autoFocus
            className="field text-lg"
            inputMode="text"
            aria-label="Card numbers"
            placeholder={t.example}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn btn-accent" disabled={!text.trim()}>{t.add}</button>
        </form>
        {invalid.length > 0 && (
          <p role="alert" className="font-semibold">{t.notInRange}: {invalid.join(', ')}</p>
        )}

        <div className="flex flex-col gap-2">
          {LETTERS.map((letter, column) => (
            <div key={letter} data-letter={letter} className="grid grid-cols-[1.5rem_1fr] items-center gap-2">
              <span className="font-display text-xl" style={{ color: 'var(--ball)' }}>{letter}</span>
              <div className="grid grid-cols-8 gap-1 sm:grid-cols-[repeat(15,1fr)]">
                {numbersIn(column).map((n) => {
                  const on = picked.includes(n);
                  const ok = calledSet.has(n);
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={on}
                      aria-label={on ? `${n}, ${ok ? 'called' : 'not called'}` : String(n)}
                      onClick={() => toggle(n)}
                      className={`relative h-10 rounded-lg border text-lg font-bold ${
                        !on
                          ? 'border-line bg-well hover:border-ink'
                          : ok
                            ? 'border-transparent bg-[var(--ball)] text-[var(--ball-ink)]'
                            : 'border-2 border-dashed border-ink bg-panel line-through'
                      }`}
                    >
                      {n}
                      {on && (
                        <span className="absolute top-0 right-0.5">
                          {ok ? <Check size={11} strokeWidth={4} /> : <X size={11} strokeWidth={4} />}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div aria-live="polite" className="min-h-18 rounded-xl border border-line bg-well px-4 py-3">
          {verdict.status === 'empty' && <p className="text-muted">{t.nothingPicked}</p>}
          {verdict.status === 'not-called' && (
            <>
              <p className="text-xl font-extrabold">{t.notYet}</p>
              <p>{t.notCalled}: <strong>{verdict.missing.map(ballName).join(', ')}</strong></p>
            </>
          )}
          {verdict.status === 'too-few' && (
            <>
              <p className="text-xl font-extrabold">{t.tooFew}</p>
              <p>{t.needs}: <strong>{verdict.needs ?? t.wholeLine}</strong></p>
            </>
          )}
          {verdict.status === 'winner' && (
            <>
              <p className="text-xl font-extrabold">{t.allCalled}</p>
              {pattern && <p>{t.checkPlaces}</p>}
            </>
          )}
        </div>

        </>)}

        <div className="flex flex-wrap justify-end gap-2">
          {checking ? (
            <button type="button" className="btn sm:mr-auto" onClick={() => { setPicked([]); setInvalid([]); }} disabled={!picked.length}>
              {t.clear}
            </button>
          ) : (
            <button type="button" className="btn sm:mr-auto" onClick={() => setChecking(true)}>
              <ListChecks size={18} /> {t.checkByNumber}
            </button>
          )}
          <button type="button" data-autofocus className="btn" onClick={onClose}>{t.back}</button>
          <button type="button" className="btn btn-pop" onClick={onWinner} disabled={checking && verdict.status !== 'winner'}>
            {t.confirmBingo}
          </button>
        </div>
      </div>
    </Modal>
  );
}
