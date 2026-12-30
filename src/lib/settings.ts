import type { BanterStyle } from '../data/banter';
import { CUSTOM_PATTERN_ID, PATTERNS } from '../data/patterns';
import { THEMES, type ThemeId } from '../data/themes';
import { MAX_BALL } from './bingo';
import type { Language } from './i18n';

export interface Settings {
  theme: ThemeId;
  language: Language;
  banter: boolean;
  banterStyle: BanterStyle;
  voice: boolean;
  sfx: boolean;
  music: boolean;
  /** Volumes run from 0 to 100. */
  voiceVolume: number;
  sfxVolume: number;
  musicVolume: number;
  /** A browser voice, '' for the best browser voice there is, or null for the recorded Pinoy caller. */
  voiceURI: string | null;
  rate: number;
  mode: 'manual' | 'auto';
  seconds: number;
  usePattern: boolean;
  patternId: string;
  customCells: number[];
  eventTitle: string;
  cardCount: number;
}

/** Leaves room to turn music and effects up as well as down. */
export const DEFAULT_VOLUME = 60;

export const DEFAULT_SETTINGS: Settings = {
  theme: 'perya',
  language: 'en',
  banter: false,
  banterStyle: 'straight',
  voice: true,
  sfx: true,
  music: true,
  voiceVolume: 100,
  sfxVolume: DEFAULT_VOLUME,
  musicVolume: DEFAULT_VOLUME,
  voiceURI: '',
  rate: 1,
  mode: 'manual',
  seconds: 8,
  usePattern: true,
  patternId: 'single-line',
  customCells: [],
  eventTitle: '',
  cardCount: 4,
};

export const SPEEDS = [3, 5, 8, 10, 15];
export const SECONDS_RANGE = { min: 2, max: 30 };
export const RATE_RANGE = { min: 0.6, max: 1.5 };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const inRange = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && v >= min && v <= max;

export function reviveSettings(saved: unknown): Settings {
  const d = DEFAULT_SETTINGS;
  if (!isRecord(saved)) return d;
  const flag = (key: 'banter' | 'voice' | 'sfx' | 'music' | 'usePattern') =>
    typeof saved[key] === 'boolean' ? saved[key] : d[key];
  const volume = (key: 'voiceVolume' | 'sfxVolume' | 'musicVolume') =>
    inRange(saved[key], 0, 100) ? saved[key] : d[key];
  return {
    theme: THEMES.find((t) => t.id === saved.theme)?.id ?? d.theme,
    language: saved.language === 'en' ? 'en' : 'fil',
    banter: flag('banter'),
    banterStyle: saved.banterStyle === 'witty' ? 'witty' : 'straight',
    voice: flag('voice'),
    sfx: flag('sfx'),
    music: flag('music'),
    voiceVolume: volume('voiceVolume'),
    sfxVolume: volume('sfxVolume'),
    musicVolume: volume('musicVolume'),
    voiceURI: typeof saved.voiceURI === 'string' ? saved.voiceURI : null,
    rate: inRange(saved.rate, RATE_RANGE.min, RATE_RANGE.max) ? saved.rate : d.rate,
    mode: saved.mode === 'auto' ? 'auto' : 'manual',
    seconds: inRange(saved.seconds, SECONDS_RANGE.min, SECONDS_RANGE.max) ? saved.seconds : d.seconds,
    usePattern: flag('usePattern'),
    patternId:
      saved.patternId === CUSTOM_PATTERN_ID || PATTERNS.some((p) => p.id === saved.patternId)
        ? String(saved.patternId)
        : d.patternId,
    customCells: Array.isArray(saved.customCells)
      ? saved.customCells.filter((c) => Number.isInteger(c) && c >= 0 && c < 25)
      : [],
    eventTitle: typeof saved.eventTitle === 'string' ? saved.eventTitle : '',
    cardCount: inRange(saved.cardCount, 1, 12) ? Math.round(saved.cardCount) : d.cardCount,
  };
}

export type CustomPhrases = Record<number, string>;

export function revivePhrases(saved: unknown): CustomPhrases {
  if (!isRecord(saved)) return {};
  return Object.fromEntries(
    Object.entries(saved).filter(
      (entry): entry is [string, string] =>
        inRange(Number(entry[0]), 1, MAX_BALL) && typeof entry[1] === 'string',
    ),
  );
}
