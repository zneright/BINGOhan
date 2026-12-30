import { Bell, Bot, Dices, Hand, MessageCircle, Mic, Music, Play, RotateCcw, Volume2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { playPop } from '../audio/sfx';
import { BANTER } from '../data/banter';
import { ballName, LETTERS, numbersIn, type Letter } from '../lib/bingo';
import { RATE_RANGE, SECONDS_RANGE, SPEEDS, type CustomPhrases, type Settings } from '../lib/settings';
import { useText, type Text } from '../lib/i18n';
import { Modal, Segmented, Switch } from './controls';
import { StylePicker, type CallStyle } from './StylePicker';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  phrases: CustomPhrases;
  onPhrases: (next: CustomPhrases) => void;
  voices: SpeechSynthesisVoice[];
  /** Reads a phrase aloud, even when the voice is switched off. */
  onTest: (text: string, n: number) => void;
  /** Plays one call in this style, or as it is set now. */
  onSample: (style?: CallStyle) => void;
  /** The winning pattern picker. */
  pattern: ReactNode;
  onClose: () => void;
}

const TABS = [
  { id: 'game', Icon: Dices, label: 'tabGame' },
  { id: 'sound', Icon: Volume2, label: 'tabSound' },
  { id: 'caller', Icon: Mic, label: 'tabCaller' },
  { id: 'phrases', Icon: MessageCircle, label: 'tabPhrases' },
] as const;
type Tab = (typeof TABS)[number]['id'];

const SHORTCUTS: [key: string, action: keyof Text][] = [
  ['Space', 'keyDraw'],
  ['V', 'keyVerify'],
  ['F', 'tvMode'],
  ['B', 'keyBanter'],
  ['M', 'keyVoice'],
  ['Esc', 'keyEsc'],
];

export function SettingsModal({ pattern, onClose, ...props }: Props) {
  const t = useText();
  const [tab, setTab] = useState<Tab>('game');

  const bar = (
    <div
      role="tablist"
      aria-label={t.settings}
      className="grid shrink-0 grid-cols-4 gap-1 border-b border-line p-2 sm:px-5"
      onKeyDown={(e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        const next = TABS[(TABS.findIndex(({ id }) => id === tab) + step + TABS.length) % TABS.length].id;
        setTab(next);
        document.getElementById(`tab-${next}`)?.focus();
      }}
    >
      {TABS.map(({ id, Icon, label }) => (
        <button
          key={id}
          id={`tab-${id}`}
          type="button"
          role="tab"
          aria-selected={tab === id}
          aria-controls="settings-panel"
          tabIndex={tab === id ? 0 : -1}
          onClick={() => setTab(id)}
          className={`segment flex min-h-12 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-sm font-bold sm:flex-row sm:gap-2 sm:text-base ${
            tab === id ? 'bg-accent text-accent-ink' : 'text-muted hover:text-ink'
          }`}
        >
          <Icon size={20} /> {t[label]}
        </button>
      ))}
    </div>
  );

  return (
    <Modal title={t.settings} onClose={onClose} className="max-w-2xl" bar={bar}>
      {/* Keyed, so each tab starts at the top. The height stays about the same from tab to tab. */}
      <div key={tab} id="settings-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="flex min-h-[min(30rem,60dvh)] flex-col gap-8">
        {tab === 'game' && <GameTab {...props} pattern={pattern} />}
        {tab === 'sound' && <SoundTab {...props} />}
        {tab === 'caller' && <CallerTab {...props} />}
        {tab === 'phrases' && <PhrasesTab {...props} />}
      </div>
    </Modal>
  );
}

type TabProps = Omit<Props, 'pattern' | 'onClose'>;

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h3 className="text-lg font-extrabold">{title}</h3>
        {note && <p className="text-sm text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function GameTab({ settings, onChange, pattern }: TabProps & { pattern: ReactNode }) {
  const t = useText();
  return (
    <>
      <Group title={t.howCalled}>
        <Segmented
          label={t.howCalled}
          value={settings.mode}
          onChange={(mode) => onChange({ mode })}
          options={[
            { value: 'manual', label: <><Hand size={18} /> {t.manual}</> },
            { value: 'auto', label: <><Bot size={18} /> {t.auto}</> },
          ]}
        />
        <p className="text-sm text-muted">{settings.mode === 'auto' ? t.autoNote : t.manualNote}</p>
        {settings.mode === 'auto' && (
          <>
            <div role="group" aria-label={t.secondsBetween} className="flex flex-col gap-2">
              <p className="font-semibold">{t.secondsBetween}</p>
              <div className="grid grid-cols-5 gap-1.5">
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={settings.seconds === s}
                    onClick={() => onChange({ seconds: s })}
                    className={`btn px-0 ${settings.seconds === s ? 'btn-accent' : ''}`}
                  >
                    {s}s
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm font-semibold">
              {t.custom}
              <input
                type="range"
                className="min-w-0 flex-1"
                min={SECONDS_RANGE.min}
                max={SECONDS_RANGE.max}
                value={settings.seconds}
                onChange={(e) => onChange({ seconds: Number(e.target.value) })}
              />
              <output className="w-8 text-right tabular-nums">{settings.seconds}s</output>
            </label>
          </>
        )}
      </Group>
      <Group title={t.howToWin}>{pattern}</Group>
      {/* Phones and tablets have no keyboard. */}
      <div className="pointer-coarse:hidden">
        <Group title={t.shortcuts}>
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
            {SHORTCUTS.map(([key, action]) => (
              <div key={key} className="contents">
                <dt><kbd className="rounded-md border border-line bg-well px-2 py-0.5 font-sans font-bold">{key}</kbd></dt>
                <dd>{t[action]}</dd>
              </div>
            ))}
          </dl>
        </Group>
      </div>
    </>
  );
}

interface SoundProps {
  icon: ReactNode;
  name: string;
  note: string;
  on: boolean;
  onToggle: (on: boolean) => void;
  volume: number;
  onVolume: (volume: number) => void;
  /** Plays a sample when the slider is let go. */
  onSample?: () => void;
}

function Sound({ icon, name, note, on, onToggle, volume, onVolume, onSample }: SoundProps) {
  const t = useText();
  return (
    <div className="border-b border-line pb-4 last:border-0">
      <Switch checked={on} onChange={onToggle} className="text-lg">
        {icon} {name}
      </Switch>
      <p className="text-sm text-muted">{note}</p>
      <div className={`mt-2 flex items-center gap-3 text-sm font-semibold ${on ? '' : 'opacity-50'}`}>
        <input
          type="range"
          aria-label={`${t.volume}: ${name}`}
          className="min-w-0 flex-1"
          min={0}
          max={100}
          step={5}
          value={volume}
          disabled={!on}
          onChange={(e) => onVolume(Number(e.target.value))}
          onPointerUp={onSample}
          onKeyUp={onSample}
        />
        <output className="w-11 text-right tabular-nums">{volume}%</output>
      </div>
    </div>
  );
}

function SoundTab({ settings, onChange, onSample }: TabProps) {
  const t = useText();
  return (
    <div className="flex flex-col gap-4">
      <Sound
        icon={<Mic size={20} />}
        name={t.voice}
        note={t.voiceNote}
        on={settings.voice}
        onToggle={(voice) => onChange({ voice })}
        volume={settings.voiceVolume}
        onVolume={(voiceVolume) => onChange({ voiceVolume })}
        onSample={() => onSample()}
      />
      <Sound
        icon={<Music size={20} />}
        name={t.music}
        note={t.musicNote}
        on={settings.music}
        onToggle={(music) => onChange({ music })}
        volume={settings.musicVolume}
        onVolume={(musicVolume) => onChange({ musicVolume })}
      />
      <Sound
        icon={<Bell size={20} />}
        name={t.sfx}
        note={t.sfxNote}
        on={settings.sfx}
        onToggle={(sfx) => onChange({ sfx })}
        volume={settings.sfxVolume}
        onVolume={(sfxVolume) => onChange({ sfxVolume })}
        onSample={playPop}
      />
    </div>
  );
}

function CallerTab({ settings, onChange, voices, onSample }: TabProps) {
  const t = useText();
  return (
    <>
      <Group title={t.pickStyle}>
        <StylePicker settings={settings} onChange={onChange} onSample={onSample} />
      </Group>
      <Group title={t.whoseVoice}>
        <select
          aria-label={t.whoseVoice}
          className="field"
          value={settings.voiceURI === null ? 'recorded' : voices.some((v) => v.voiceURI === settings.voiceURI) ? settings.voiceURI : ''}
          onChange={(e) => onChange({ voiceURI: e.target.value === 'recorded' ? null : e.target.value })}
        >
          <option value="">{t.browserVoice}</option>
          <option value="recorded">{t.recorded}</option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
          ))}
        </select>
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
        <button type="button" className="btn self-start" onClick={() => onSample()}>
          <Play size={16} /> {t.testVoice}
        </button>
      </Group>
    </>
  );
}

function PhrasesTab({ settings, onChange, phrases, onPhrases, onTest }: TabProps) {
  const t = useText();
  const banter = BANTER[settings.banterStyle];
  const [letter, setLetter] = useState<Letter>('B');

  const restore = (n: number) => {
    const next = { ...phrases };
    delete next[n];
    onPhrases(next);
  };

  return (
    <Group title={t.phrases} note={`${t.phrasesNote} ${t.editedNote} ${t.sayItNote}`}>
      {!settings.banter && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-well p-3">
          <p className="font-semibold">{t.phrasesOff}</p>
          <button type="button" className="btn btn-accent" onClick={() => onChange({ banter: true })}>{t.turnOn}</button>
        </div>
      )}
      <Segmented
        label={t.phrases}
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
      <button
        type="button"
        className="btn self-start"
        disabled={Object.keys(phrases).length === 0}
        onClick={() => {
          if (confirm(t.restoreConfirm)) onPhrases({});
        }}
      >
        <RotateCcw size={16} /> {t.restoreAll}
      </button>
    </Group>
  );
}
