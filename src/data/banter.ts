import { PINOY_CALLOUTS } from './pinoyCallouts';
import { PRONUNCIATION } from './pronunciation';
import { WITTY_CALLOUTS, WITTY_PRONUNCIATION } from './wittyCallouts';

export type BanterStyle = 'straight' | 'witty';

/** Each style's phrases, how to say them, and the first letter of its recordings in public/voice. */
export const BANTER = {
  straight: { phrases: PINOY_CALLOUTS, guide: PRONUNCIATION, clip: 'p' },
  witty: { phrases: WITTY_CALLOUTS, guide: WITTY_PRONUNCIATION, clip: 'w' },
} as const;
