import type { CSSProperties } from 'react';
import { letterOf } from '../lib/bingo';

export function Ball({ n, className = '' }: { n: number; className?: string }) {
  return (
    <div className={`ball ${className}`} data-letter={letterOf(n)}>
      <div className="ball-face">
        <span className="ball-letter">{letterOf(n)}</span>
        <span className="ball-number">{n}</span>
      </div>
    </div>
  );
}

/** The drawn ball while the banter is still teasing it. */
export function SecretBall({ className = '' }: { className?: string }) {
  return (
    <div className={`ball anim-secret ${className}`} style={{ '--ball': 'var(--accent)' } as CSSProperties}>
      <div className="ball-face">
        <span style={{ fontSize: '42cqi' }}>?</span>
      </div>
    </div>
  );
}
