import { Bell, Bot, Hand, MessageCircle, Music, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { playPop } from '../audio/sfx';
import type { Phase } from '../hooks/useBingoGame';
import { SECONDS_RANGE, SPEEDS, type Settings } from '../lib/settings';
import { useText } from '../lib/i18n';
import { Segmented, Switch } from './controls';

export interface CallControls {
  mode: Settings['mode'];
  phase: Phase;
  running: boolean;
  finished: boolean;
  started: boolean;
  onDraw: () => void;
  onToggleRun: () => void;
}

/** "Bola Na!" in manual mode; start, pause, and resume in auto mode. */
export function MainButton({ mode, phase, running, finished, started, onDraw, onToggleRun, className = '' }: CallControls & { className?: string }) {
  const t = useText();
  if (finished) {
    return (
      <button type="button" className={`btn-draw ${className}`} disabled>
        {t.noBalls}
      </button>
    );
  }
  if (mode === 'auto') {
    return (
      <button type="button" className={`btn-draw ${className}`} onClick={onToggleRun}>
        {running ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        {running ? t.pause : started ? t.resume : t.start}
      </button>
    );
  }
  return (
    <button type="button" className={`btn-draw ${className}`} onClick={onDraw} disabled={phase === 'rolling'}>
      {phase === 'banter' ? t.reveal : t.draw}
    </button>
  );
}

interface SoundProps {
  icon: ReactNode;
  name: string;
  on: boolean;
  onToggle: (on: boolean) => void;
  volume: number;
  onVolume: (volume: number) => void;
  /** Plays a sample when the slider is let go. */
  onSample?: () => void;
}

function Sound({ icon, name, on, onToggle, volume, onVolume, onSample }: SoundProps) {
  const t = useText();
  return (
    <div>
      <Switch checked={on} onChange={onToggle}>
        {icon} {name}
      </Switch>
      <div className={`flex items-center gap-3 pb-2 text-sm font-semibold ${on ? '' : 'opacity-50'}`}>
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

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  started: boolean;
  onNewGame: () => void;
  onSampleVoice: () => void;
}

export function ControlPanel({ settings, onChange, started, onNewGame, onSampleVoice }: Props) {
  const t = useText();
  return (
    <section aria-label="Caller controls" className="panel flex flex-col gap-4 p-4">
      <Segmented
        label="Calling mode"
        value={settings.mode}
        onChange={(mode) => onChange({ mode })}
        options={[
          { value: 'manual', label: <><Hand size={18} /> {t.manual}</> },
          { value: 'auto', label: <><Bot size={18} /> {t.auto}</> },
        ]}
      />

      {settings.mode === 'auto' && (
        <div className="flex flex-col gap-2">
          <div role="group" aria-label="Seconds between balls" className="grid grid-cols-5 gap-1.5">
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
          <p className="text-sm text-muted">{t.countdownNote}</p>
        </div>
      )}

      <div className="flex flex-col gap-1 border-t border-line pt-3">
        <Switch checked={settings.banter} onChange={(banter) => onChange({ banter })} className="text-lg">
          <MessageCircle size={20} /> {t.banter}
        </Switch>
        {settings.banter && (
          <div className="pb-2">
            <Segmented
              label={t.banter}
              value={settings.banterStyle}
              onChange={(banterStyle) => onChange({ banterStyle })}
              options={[
                { value: 'straight', label: t.straight },
                { value: 'witty', label: t.witty },
              ]}
            />
          </div>
        )}
        <Sound
          icon={<Volume2 size={20} />}
          name={t.voice}
          on={settings.voice}
          onToggle={(voice) => onChange({ voice })}
          volume={settings.voiceVolume}
          onVolume={(voiceVolume) => onChange({ voiceVolume })}
          onSample={onSampleVoice}
        />
        <Sound
          icon={<Bell size={20} />}
          name={t.sfx}
          on={settings.sfx}
          onToggle={(sfx) => onChange({ sfx })}
          volume={settings.sfxVolume}
          onVolume={(sfxVolume) => onChange({ sfxVolume })}
          onSample={playPop}
        />
        <Sound
          icon={<Music size={20} />}
          name={t.music}
          on={settings.music}
          onToggle={(music) => onChange({ music })}
          volume={settings.musicVolume}
          onVolume={(musicVolume) => onChange({ musicVolume })}
        />
      </div>

      <button type="button" className="btn" onClick={onNewGame} disabled={!started}>
        <RotateCcw size={18} /> {t.newGame}
      </button>
    </section>
  );
}
