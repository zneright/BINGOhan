import { Check } from 'lucide-react';
import { THEMES } from '../data/themes';
import { LETTERS } from '../lib/bingo';
import { useText } from '../lib/i18n';
import type { Settings } from '../lib/settings';
import { MascotArt } from './Mascot';
import { Modal, Segmented } from './controls';
import { StylePicker, type CallStyle } from './StylePicker';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  /** Speaks a sample in the style that was picked. */
  onSample: (style: CallStyle) => void;
  onDone: () => void;
}

/** Shown on the first visit. Every choice takes effect at once, so the host sees and hears it. */
export function WelcomeModal({ settings, onChange, onSample, onDone }: Props) {
  const t = useText();
  return (
    <Modal title={t.welcome} onClose={onDone} className="max-w-3xl">
      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-2">
          <MascotArt theme={settings.theme} className="mascot-hop mx-auto mt-3 h-32 short:h-20" key={settings.theme} />
          <h3 className="font-extrabold">Language / Wika</h3>
          <Segmented
            label="Language / Wika"
            value={settings.language}
            onChange={(language) => onChange({ language })}
            options={[{ value: 'en', label: 'English' }, { value: 'fil', label: 'Tagalog' }]}
          />
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="font-extrabold">{t.pickStyle}</h3>
          <StylePicker settings={settings} onChange={onChange} onSample={onSample} />
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="font-extrabold">{t.pickTheme}</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {THEMES.map(({ id, name }) => {
              const on = settings.theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-theme={id}
                  aria-pressed={on}
                  className={`relative flex min-h-18 flex-col justify-between gap-1.5 rounded-xl border-2 bg-page p-2.5 text-left text-ink ${on ? 'border-accent' : 'border-line'}`}
                  onClick={() => onChange({ theme: id })}
                >
                  <span className="pr-5 font-display leading-tight">{name}</span>
                  <span className="flex gap-1" aria-hidden="true">
                    {LETTERS.map((letter) => (
                      <span key={letter} data-letter={letter} className="size-3.5 rounded-full border border-ink/30 bg-[var(--ball)]" />
                    ))}
                  </span>
                  {on && (
                    <span className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-accent text-accent-ink">
                      <Check size={14} strokeWidth={4} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <div className="sticky -bottom-5 -mx-5 -mb-5 border-t border-line bg-panel px-5 py-3">
          <button type="button" className="btn btn-accent min-h-12 w-full text-lg font-extrabold" onClick={onDone}>
            {t.letsPlay}
          </button>
          <p className="mt-1.5 text-center text-sm text-muted">{t.changeLater}</p>
        </div>
      </div>
    </Modal>
  );
}
