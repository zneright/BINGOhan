import { Pause, Play } from 'lucide-react';
import type { Phase } from '../hooks/useBingoGame';
import type { Settings } from '../lib/settings';
import { useText } from '../lib/i18n';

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
