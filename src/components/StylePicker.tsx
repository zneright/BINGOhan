import { Volume2 } from 'lucide-react';
import { BANTER, type BanterStyle } from '../data/banter';
import { ballName, suspend } from '../lib/bingo';
import { useText } from '../lib/i18n';
import type { Settings } from '../lib/settings';

/** The ball that shows the difference between the styles. */
export const SAMPLE_BALL = 4;

/** 'none' calls only the letter and number. */
export type CallStyle = 'none' | BanterStyle;

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  /** Plays one call in the style that was picked. */
  onSample: (style: CallStyle) => void;
}

/** What the caller says for each ball. Picking a style also plays it. */
export function StylePicker({ settings, onChange, onSample }: Props) {
  const t = useText();
  const chosen: CallStyle = settings.banter ? settings.banterStyle : 'none';
  const number = `${ballName(SAMPLE_BALL)}!`;
  const styles: { id: CallStyle; name: string; line: string }[] = [
    { id: 'none', name: t.numberOnly, line: number },
    { id: 'straight', name: t.straight, line: `${suspend(BANTER.straight.phrases[SAMPLE_BALL])} ${number}` },
    { id: 'witty', name: t.witty, line: `${suspend(BANTER.witty.phrases[SAMPLE_BALL])} ${number}` },
  ];
  return (
    <div role="group" aria-label={t.pickStyle} className="flex flex-col gap-2">
      {styles.map(({ id, name, line }) => (
        <button
          key={id}
          type="button"
          aria-pressed={chosen === id}
          className={`btn min-h-14 !justify-between text-left ${chosen === id ? 'btn-accent' : ''}`}
          onClick={() => {
            onChange(id === 'none' ? { banter: false } : { banter: true, banterStyle: id });
            onSample(id);
          }}
        >
          <span className="min-w-0">
            <span className="block leading-tight font-extrabold">{name}</span>
            <span className="block text-sm leading-tight">“{line}”</span>
          </span>
          <Volume2 size={20} className="shrink-0" />
        </button>
      ))}
    </div>
  );
}
