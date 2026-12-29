import { Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { BANTER } from '../data/banter';
import { ballName, LETTERS, numbersIn, type Letter } from '../lib/bingo';
import { RATE_RANGE, type CustomPhrases, type Settings } from '../lib/settings';
import { useText, type Text } from '../lib/i18n';
import { Modal, Segmented } from './controls';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  phrases: CustomPhrases;
  onPhrases: (next: CustomPhrases) => void;
  voices: SpeechSynthesisVoice[];
  /** Speaks a sample even when the voice is switched off. */
  onTest: (text: string, n: number) => void;
  onClose: () => void;
}

const SHORTCUTS: [key: string, action: keyof Text][] = [
  ['Space', 'keyDraw'],
  ['V', 'keyVerify'],
  ['F', 'tvMode'],
  ['B', 'keyBanter'],
  ['M', 'keyVoice'],
  ['Esc', 'keyEsc'],
];

export function SettingsModal({ settings, onChange, phrases, onPhrases, voices, onTest, onClose }: Props) {
  const t = useText();
  const banter = BANTER[settings.banterStyle];
  const [letter, setLetter] = useState<Letter>('B');

  const restore = (n: number) => {
    const next = { ...phrases };
    delete next[n];
    onPhrases(next);
  };

  return (
    <Modal title={t.settings} onClose={onClose} className="max-w-3xl">
      <div className="flex flex-col gap-8">
        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-extrabold">{t.voice}</h3>
              <select
                aria-label="Voice"
                className="field"
                value={voices.some((v) => v.voiceURI === settings.voiceURI) ? settings.voiceURI! : ''}
                onChange={(e) => onChange({ voiceURI: e.target.value || null })}
              >
                <option value="">{t.recorded}</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
                ))}
              </select>
              <p className="text-sm text-muted">{t.editedNote}</p>
              <label className="flex items-center gap-3 font-semibold">
                {t.speed}
                <input
                  type="range"
                  className="min-w-0 flex-1"
                  min={RATE_RANGE.min}
                  max={RATE_RANGE.max}
                  step={0.05}
                  value={settings.rate}
                  onChange={(e) => onChange({ rate: Number(e.target.value) })}
                />
                <output className="w-12 text-right tabular-nums">{settings.rate.toFixed(2)}x</output>
              </label>
              <button type="button" className="btn self-start" onClick={() => onTest(banter.phrases[1], 1)}>
                <Play size={16} /> {t.testVoice}
              </button>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-extrabold">{t.phrases}</h3>
            <button
              type="button"
              className="btn"
              disabled={Object.keys(phrases).length === 0}
              onClick={() => {
                if (confirm(t.restoreConfirm)) onPhrases({});
              }}
            >
              {t.restoreAll}
            </button>
          </div>
          <p className="text-sm text-muted">
            {t.phrasesNote} {t.sayItNote}
          </p>
          <Segmented
            label={t.banter}
            value={settings.banterStyle}
            onChange={(banterStyle) => onChange({ banterStyle })}
            options={[
              { value: 'straight', label: t.straight },
              { value: 'witty', label: t.witty },
            ]}
          />
          <Segmented
            label="Letter"
            value={letter}
            onChange={setLetter}
            options={LETTERS.map((l) => ({ value: l, label: l }))}
          />
          <ul className="flex flex-col gap-2">
            {numbersIn(LETTERS.indexOf(letter)).map((n) => {
              const value = phrases[n] ?? banter.phrases[n];
              return (
                <li key={n} className="grid grid-cols-[3.5rem_1fr_auto_auto] items-center gap-2">
                  <label htmlFor={`phrase-${n}`} className="font-extrabold tabular-nums">{ballName(n)}</label>
                  <input
                    id={`phrase-${n}`}
                    className="field"
                    value={value}
                    maxLength={140}
                    onChange={(e) => onPhrases({ ...phrases, [n]: e.target.value })}
                  />
                  <button type="button" className="btn px-2.5" aria-label={`Play ${ballName(n)}`} disabled={!value.trim()} onClick={() => onTest(value, n)}>
                    <Play size={16} />
                  </button>
                  <button type="button" className="btn px-2.5" aria-label={`Restore ${ballName(n)}`} disabled={!(n in phrases)} onClick={() => restore(n)}>
                    <RotateCcw size={16} />
                  </button>
                  {value === banter.phrases[n] && (
                    <p className="col-span-3 col-start-2 -mt-1 text-sm text-muted">{t.sayIt}: {banter.guide[n]}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-extrabold">{t.shortcuts}</h3>
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
            {SHORTCUTS.map(([key, action]) => (
              <div key={key} className="contents">
                <dt><kbd className="rounded-md border border-line bg-well px-2 py-0.5 font-sans font-bold">{key}</kbd></dt>
                <dd>{t[action]}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </Modal>
  );
}
