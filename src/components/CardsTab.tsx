import { Printer, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import { useText } from '../lib/i18n';
import { LETTERS, makeCards, type Card } from '../lib/bingo';
import type { Settings } from '../lib/settings';

const reviveCards = (saved: unknown): Card[] =>
  Array.isArray(saved) &&
  saved.every((c) => Array.isArray(c) && c.length === 25 && c.every((n) => Number.isInteger(n)))
    ? saved
    : [];

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}

export function CardsTab({ settings, onChange }: Props) {
  const t = useText();
  const [saved, setCards] = usePersistentState('bingohan:cards', reviveCards);
  const [starter] = useState(() => makeCards(settings.cardCount));
  const cards = saved.length ? saved : starter;
  const title = settings.eventTitle.trim() || 'BINGOhan';

  const generate = (count: number) => {
    onChange({ cardCount: count });
    setCards(makeCards(count));
  };

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Card options" className="no-print panel flex flex-wrap items-end gap-4 p-4">
        <label className="flex min-w-56 flex-1 flex-col gap-1 font-semibold">
          {t.eventName}
          <input
            className="field"
            placeholder={t.eventExample}
            maxLength={40}
            value={settings.eventTitle}
            onChange={(e) => onChange({ eventTitle: e.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          {t.howMany}
          <select className="field w-24" value={cards.length} onChange={(e) => generate(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>{i + 1}</option>
            ))}
          </select>
        </label>
        <button type="button" className="btn" onClick={() => generate(cards.length)}>
          <Shuffle size={18} /> {t.newCards}
        </button>
        <button type="button" className="btn btn-accent" onClick={() => { setCards(cards); window.print(); }}>
          <Printer size={18} /> {t.print}
        </button>
      </section>

      <div className="print-grid grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-5">
        {cards.map((card, i) => (
          <article
            key={card.join()}
            aria-label={`Bingo card ${i + 1}`}
            className="sheet overflow-hidden rounded-2xl border-4 border-accent bg-white text-[#14141c]"
          >
            <h3 className="truncate bg-accent px-3 py-1.5 text-center text-lg font-extrabold text-accent-ink">{title}</h3>
            <div className="grid grid-cols-5 gap-1 p-2">
              {LETTERS.map((letter) => (
                <div
                  key={letter}
                  data-letter={letter}
                  className="grid h-11 place-items-center rounded-md bg-[var(--ball)] font-display text-2xl text-[var(--ball-ink)]"
                >
                  {letter}
                </div>
              ))}
              {card.map((n, cell) => (
                <div
                  key={cell}
                  className={`grid aspect-square place-items-center rounded-md border border-[#77778a] font-extrabold tabular-nums ${
                    n ? 'text-3xl' : 'border-transparent bg-pop text-sm text-pop-ink'
                  }`}
                >
                  {n || 'FREE'}
                </div>
              ))}
            </div>
            <p className="pb-1.5 text-center text-xs font-semibold">Card {i + 1}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
