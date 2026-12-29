import { Dices, Eraser } from 'lucide-react';
import { CUSTOM_PATTERN_ID, PATTERNS, type Pattern } from '../data/patterns';
import type { Settings } from '../lib/settings';
import { useLanguage, useText } from '../lib/i18n';
import { Segmented } from './controls';
import { PatternGrid, useShownMask } from './PatternGrid';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  /** The chosen pattern, or the one flashing by while the randomizer spins. */
  pattern: Pattern;
  spinning: boolean;
  onSpin: () => void;
}

export function PatternPanel({ settings, onChange, pattern, spinning, onSpin }: Props) {
  const t = useText();
  const language = useLanguage();
  const shown = useShownMask(pattern);
  const isCustom = pattern.id === CUSTOM_PATTERN_ID;

  /** Tapping a preset copies it into the custom pattern, ready to edit. */
  const toggle = (cell: number) =>
    onChange({
      patternId: CUSTOM_PATTERN_ID,
      customCells: shown.includes(cell) ? shown.filter((c) => c !== cell) : [...shown, cell],
    });

  return (
    <section aria-label="Winning condition" className="panel flex flex-col gap-3 p-4">
      <Segmented
        label="Winning condition"
        value={settings.usePattern ? 'pattern' : 'free'}
        onChange={(value) => onChange({ usePattern: value === 'pattern' })}
        options={[
          { value: 'pattern', label: t.usePattern },
          { value: 'free', label: t.freePlay },
        ]}
      />
      {!settings.usePattern ? (
        <p className="text-muted">{t.freeNote}</p>
      ) : (
        <>
          <select
            aria-label="Winning pattern"
            className="field font-bold"
            value={pattern.id}
            disabled={spinning}
            onChange={(e) => onChange({ patternId: e.target.value })}
          >
            {PATTERNS.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
            <option value={CUSTOM_PATTERN_ID}>{t.customPattern}</option>
          </select>
          <div className="flex items-center gap-4">
            <PatternGrid cells={shown} onToggle={spinning ? undefined : toggle} className="w-36 shrink-0" />
            <div className="flex flex-col gap-2 text-sm">
              <p className="font-semibold">{pattern.hint?.[language] ?? (shown.length ? t.customHint : t.customEmpty)}</p>
              {!isCustom && <p className="text-muted">{t.tapToEdit}</p>}
              {isCustom && shown.length > 0 && (
                <button type="button" className="btn self-start px-3" onClick={() => onChange({ customCells: [] })}>
                  <Eraser size={16} /> {t.clear}
                </button>
              )}
            </div>
          </div>
          <button type="button" className="btn" onClick={onSpin} disabled={spinning}>
            <Dices size={20} className={spinning ? 'animate-spin' : ''} /> {t.randomize}
          </button>
        </>
      )}
    </section>
  );
}
