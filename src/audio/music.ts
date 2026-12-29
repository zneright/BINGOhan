import type { ThemeId } from '../data/themes';
import { bell, getRig, hiss, subRig, tone, type Rig } from './engine';

type Player = (r: Rig, freq: number, at: number, length: number, peak: number) => void;

const VOICES = {
  /** Fairground organ */
  calliope: (r, f, at, length, peak) => {
    tone(r, f, { at, peak, attack: 0.03, decay: length, type: 'triangle' });
    tone(r, f * 2, { at, peak: peak * 0.4, attack: 0.03, decay: length * 0.8 });
  },
  /** Rondalla: each note is picked several times */
  banduria: (r, f, at, length, peak) => {
    for (let t = 0; t < length * 0.85; t += 0.085) tone(r, f, { at: at + t, peak: peak * (t ? 0.6 : 1), decay: 0.12, type: 'triangle' });
  },
  musicBox: (r, f, at, _length, peak) => bell(r, f, at, peak, 1.1),
  piano: (r, f, at, length, peak) => {
    tone(r, f, { at, peak, decay: length + 0.5, type: 'triangle' });
    tone(r, f * 2, { at, peak: peak * 0.25, decay: 0.4 });
  },
  strings: (r, f, at, length, peak) => {
    for (const detune of [0.997, 1.003]) tone(r, f * detune, { at, peak: peak * 0.6, attack: 0.15, decay: length, type: 'triangle' });
  },
  theremin: (r, f, at, length, peak) => tone(r, f * 0.97, { at, peak, attack: 0.12, decay: length * 1.2, to: f }),
  ukulele: (r, f, at, _length, peak) => {
    tone(r, f, { at, peak, decay: 0.45, type: 'triangle' });
    tone(r, f * 2, { at, peak: peak * 0.35, decay: 0.18, type: 'triangle' });
  },
  /** A small brass band, softened so it stays in the background */
  trumpet: (r, f, at, length, peak) => {
    tone(r, f, { at, peak: peak * 0.4, attack: 0.02, decay: length * 0.8, type: 'sawtooth' });
    tone(r, f, { at, peak: peak * 0.6, attack: 0.02, decay: length * 0.9, type: 'triangle' });
  },
  synth: (r, f, at, length, peak) => {
    for (const detune of [0.995, 1.005]) tone(r, f * detune, { at, peak: peak * 0.28, attack: 0.01, decay: length, type: 'square' });
  },
  marimba: (r, f, at, _length, peak) => {
    tone(r, f, { at, peak: peak * 1.3, decay: 0.35 });
    tone(r, f * 4, { at, peak: peak * 0.25, decay: 0.07 });
  },
  churchOrgan: (r, f, at, length, peak) => {
    for (const [times, level] of [[1, 0.7], [2, 0.35], [3, 0.12]]) tone(r, f * times, { at, peak: peak * level, attack: 0.05, decay: length * 1.1 });
  },
  /** Plucked with a small bend into the note */
  guzheng: (r, f, at, length, peak) => {
    tone(r, f * 0.985, { at, peak, decay: 0.5 + length * 0.4, to: f, type: 'triangle' });
    tone(r, f * 3, { at, peak: peak * 0.2, decay: 0.15 });
  },
} satisfies Record<string, Player>;

interface Track {
  /** Beats per minute, and beats in a bar. */
  bpm: number;
  meter: 3 | 4;
  /** Beats of melody before the first full bar. */
  pickup?: number;
  lead: keyof typeof VOICES;
  backing: keyof typeof VOICES;
  /** Note names with their length in beats, and R for a rest: "E5 G5:2 R". */
  melody: string;
  /** One chord per bar. */
  chords: string;
  /** Soft percussion on the off beats. */
  shaker?: boolean;
}

const TRACKS: Record<ThemeId, Track> = {
  perya: {
    bpm: 138, meter: 3, lead: 'calliope', backing: 'calliope',
    melody: 'E5 G5 E5 C5:2 G4 A4 C5 A4 G4:3 F4 A4 D5 B4:2 G4 E5 D5 B4 C5:3',
    chords: 'C C F C Dm G G C',
  },
  // "Santa Clara Pinung-Pino", the Obando fertility dance (traditional)
  fiesta: {
    bpm: 138, meter: 3, pickup: 2, lead: 'banduria', backing: 'piano', shaker: true,
    melody:
      'G4 C5 E5:2 C5:1.5 G4:.5 A4 G4 F4:3 R D5 C5 B4:1.5 A4:.5 G4:1.5 G4:.5 A4:1.5 F4:.5 E4:3 ' +
      'R G4 C5 E5:1.5 D5:.5 C5:1.5 B4:.5 A4 G#4 A4:3 R D5 C5 B4:1.5 A4:.5 G4:1.5 G4:.5 A4 B4 C5:3 ' +
      'R E4 F4 G4:.5 G4:.5 C5 B4 A4:.5 A4:.5 D5 C5 B4 B4 A4:.5 B4:.5 C5 ' +
      'E4 F4 G4:.5 G4:.5 C5 B4 A4:.5 A4:.5 D5 C5 B4 B4 A4:.5 B4:.5 C5:4',
    chords: 'C C F G G G C C C E Am G G G C C C F G C C F G C C',
  },
  // "Jingle Bells" (traditional)
  pasko: {
    bpm: 112, meter: 4, lead: 'musicBox', backing: 'strings', shaker: true,
    melody:
      'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5 E5 D5 D5 E5 D5:2 G5:2 ' +
      'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5 G5 G5 F5 D5 C5:4',
    chords: 'C C C C F C G G C C C C F C G C',
  },
  // "Happy Birthday" (traditional)
  birthday: {
    bpm: 104, meter: 3, pickup: 1, lead: 'musicBox', backing: 'piano',
    melody:
      'G4:.75 G4:.25 A4 G4 C5 B4:2 G4:.75 G4:.25 A4 G4 D5 C5:2 G4:.75 G4:.25 G5 E5 C5 B4 A4 F5:.75 F5:.25 E5 C5 D5 C5:2',
    chords: 'C G G C C F C C',
  },
  // "Auld Lang Syne" (traditional)
  newyear: {
    bpm: 88, meter: 4, pickup: 1, lead: 'piano', backing: 'strings',
    melody:
      'G4 C5:1.5 C5:.5 C5 E5 D5:1.5 C5:.5 D5 E5 C5:1.5 C5:.5 E5 G5 A5:3 A5 G5:1.5 E5:.5 E5 C5 D5:1.5 C5:.5 D5 E5 C5:1.5 A4:.5 A4 G4 C5:3',
    chords: 'C G C F C G F C',
  },
  valentine: {
    bpm: 72, meter: 4, lead: 'piano', backing: 'strings',
    melody: 'E5:2 D5 C5 B4:3 G4 A4:2 C5 E5 D5:4 F5:2 E5 D5 E5:3 C5 A4:2 D5 B4 C5:4',
    chords: 'C Em F G Dm C G C',
  },
  halloween: {
    bpm: 84, meter: 4, lead: 'theremin', backing: 'musicBox',
    melody: 'A4 C5 E5 D#5 D5:3 B4 G#4 B4 D5 C5 A4:4 F5:2 E5 D#5 E5:3 C5 B4 D5 G#4 B4 A4:4',
    chords: 'Am Dm E Am F Am E Am',
  },
  beach: {
    bpm: 112, meter: 4, lead: 'ukulele', backing: 'ukulele', shaker: true,
    melody:
      'G4 C5 E5:1.5 D5:.5 E5 C5 A4:2 A4 C5 F5:1.5 E5:.5 D5:3 R G5 E5 C5:1.5 D5:.5 E5 D5 C5 A4 A4 C5 D5 B4 C5:3 R',
    chords: 'C Am F G C Am G C',
  },
  jeepney: {
    bpm: 132, meter: 4, lead: 'trumpet', backing: 'calliope', shaker: true,
    melody:
      'C5:.5 E5:.5 G5 G5:.5 E5:.5 C5 A4:.5 C5:.5 F5 F5:.5 C5:.5 A4 G4:.5 C5:.5 E5 D5:.5 C5:.5 G4 B4 D5 G4:2 ' +
      'C5:.5 E5:.5 G5 G5:.5 E5:.5 C5 A5 F5 C5:.5 D5:.5 F5 E5:.5 D5:.5 B4 G4 B4 C5:2 E5:.5 D5:.5 C5',
    chords: 'C F C G C F G C',
  },
  videoke: {
    bpm: 120, meter: 4, lead: 'synth', backing: 'synth', shaker: true,
    melody:
      'A4:.5 C5:.5 E5 E5:.5 D5:.5 C5 A4 C5 F5:1.5 E5:.5 G4:.5 C5:.5 E5 G5 E5 D5:3 R ' +
      'E5:.5 E5:.5 A5 G5:.5 E5:.5 C5 F5 E5 C5:2 E5 D5 B4 G#4 A4:3 R',
    chords: 'Am F C G Am F E Am',
  },
  tindahan: {
    bpm: 126, meter: 3, lead: 'marimba', backing: 'ukulele',
    melody: 'E5 G5 E5 C5:2 G4 A4 C5 A4 G4:3 B4 D5 F5 E5:2 C5 D5 B4 G4 C5:3',
    chords: 'C C F C G C G C',
  },
  // "Bridal Chorus" (Wagner, 1850)
  kasalan: {
    bpm: 80, meter: 4, lead: 'churchOrgan', backing: 'strings',
    melody:
      'G4 C5:.75 C5:.25 C5:2 G4 D5:.75 B4:.25 C5:2 G4 C5:.75 F5:.25 F5 E5:.75 D5:.25 C5 B4:.75 C5:.25 D5:2 ' +
      'G4 C5:.75 C5:.25 C5:2 G4 D5:.75 B4:.25 C5:2 G4 C5:.75 E5:.25 G5 E5:.75 C5:.25 A4 D5:.75 E5:.25 C5:2',
    chords: 'C C F G C C C F',
  },
  // "Mo Li Hua", Jasmine Flower (traditional)
  binondo: {
    bpm: 88, meter: 4, lead: 'guzheng', backing: 'guzheng',
    melody:
      'E5 E5:.5 G5:.5 A5:.5 C6:.5 C6:.5 A5:.5 G5 G5:.5 A5:.5 G5:2 E5 E5:.5 G5:.5 A5:.5 C6:.5 C6:.5 A5:.5 G5 G5:.5 A5:.5 G5:2 ' +
      'G5 G5 G5 E5:.5 G5:.5 A5 A5 G5:2 E5 D5:.5 E5:.5 G5 E5:.5 D5:.5 C5 C5:.5 D5:.5 C5:2 ' +
      'E5:.5 D5:.5 C5:.5 E5:.5 D5:1.5 E5:.5 G5 A5:.5 C6:.5 G5:2 D5 E5:.5 G5:.5 D5:.5 E5:.5 C5:.5 A4:.5 G4:2 A4 C5 ' +
      'D5:1.5 E5:.5 C5:.5 D5:.5 C5:.5 A4:.5 G4:4',
    chords: 'C C C C C Am C C G C Am G G C',
  },
  classic: {
    bpm: 92, meter: 4, lead: 'piano', backing: 'calliope',
    melody: 'G4:2 E5:2 C5:3 A4 F4 A4 D5:2 B4:4 E5:2 D5 C5 A4:3 C5 D5:2 B4:2 C5:4',
    chords: 'C Am Dm G C Am G C',
  },
};

const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "D#5" to Hz */
function pitch(name: string): number {
  const semitone = STEPS[name[0]] + (name[1] === '#' ? 1 : 0);
  return 440 * 2 ** ((semitone - 9) / 12 + Number(name.at(-1)) - 4);
}

type Event = { beat: number; play: (r: Rig, at: number, beatLength: number) => void };

/** Bars with only the backing after each melody, so the loop does not wear out. */
const BREATH = 4;

export function compose(track: Track): { events: Event[]; beats: number } {
  const { meter, pickup = 0 } = track;
  const events: Event[] = [];
  let beat = 0;
  for (const token of track.melody.split(' ')) {
    const [name, length = '1'] = token.split(':');
    const beats = Number(length);
    if (name !== 'R') {
      const freq = pitch(name);
      events.push({ beat, play: (r, at, b) => VOICES[track.lead](r, freq, at, beats * b, 0.11) });
    }
    beat += beats;
  }
  const bars = track.chords.split(' ');
  for (let bar = 0; bar < bars.length + BREATH; bar++) {
    const chord = bars[bar % bars.length];
    const root = pitch(`${chord[0]}3`);
    const third = root * 2 ** ((chord.endsWith('m') ? 3 : 4) / 12);
    const fifth = root * 2 ** (7 / 12);
    const start = pickup + bar * meter;
    events.push({ beat: start, play: (r, at, b) => VOICES.piano(r, root / 2, at, b, 0.12) });
    for (let i = 1; i < meter; i++) {
      events.push({
        beat: start + i,
        play: (r, at, b) => {
          VOICES[track.backing](r, third, at, b * 0.8, 0.035);
          VOICES[track.backing](r, fifth, at, b * 0.8, 0.035);
          if (track.shaker) hiss(r, 'highpass', 7000, 0.7, { at, peak: 0.03, decay: 0.05 });
        },
      });
    }
  }
  return { events: events.sort((a, b) => a.beat - b.beat), beats: pickup + (bars.length + BREATH) * meter };
}

/** Bars it takes the suspense to climb. Then the last bar repeats, higher and busier. */
const CLIMB = 4;

/** The theme's own instruments, climbing on the chord that wants to go home (the dominant). */
export function composeTension(track: Track): { events: Event[]; beats: number } {
  const events: Event[] = [];
  const home = track.chords.split(' ')[0];
  const root = pitch(`${home[0]}3`) * 2 ** (-5 / 12);
  const steps = [0, 4, 7, 10];
  const bars = CLIMB * 2;
  for (let half = 0; half < bars * track.meter * 2; half++) {
    const climb = Math.min(1, half / (CLIMB * track.meter * 2));
    const beat = half / 2;
    const note = half % 8;
    const step = steps[note < 4 ? note : 7 - note];
    const lift = 1 + Math.floor(climb * 1.99);
    const freq = root * 2 ** (lift + step / 12);
    events.push({ beat, play: (r, at, b) => VOICES[track.lead](r, freq, at, b * 0.45, 0.05 + climb * 0.06) });
    // The bass moves from every beat to every half beat.
    if (half % 2 === 0 || climb === 1) {
      events.push({ beat, play: (r, at, b) => VOICES.piano(r, root / (root > 130 ? 2 : 1), at, b * 0.3, 0.08 + climb * 0.06) });
    }
  }
  return { events, beats: bars * track.meter };
}

export const songs = TRACKS;

/** Seconds in one beat, so other sounds can keep time with the music. */
export const beatOf = (theme: ThemeId): number => 60 / TRACKS[theme].bpm;

/* ---------- Player ---------- */

/** Loudness at the default volume, and while the caller speaks. */
const NORMAL = 1.6;
const DUCKED = 0.25;
/** Long enough to keep playing while the browser slows timers in a background tab. */
const LOOKAHEAD = 1.3;

export type Mood = 'calm' | 'tense';

let wanted: ThemeId | null = null;
let mood: Mood = 'calm';
let ducked = false;
let volume = 1;
const loudness = () => (ducked ? DUCKED : NORMAL) * volume;
let playing: { theme: ThemeId; mood: Mood; gain: GainNode; timer: ReturnType<typeof setInterval>; bar: () => number } | null = null;
/** Where each tune picks up again after a draw. */
const resumeAt: Partial<Record<ThemeId, number>> = {};

function stop(): void {
  const old = playing;
  if (!old) return;
  playing = null;
  clearInterval(old.timer);
  // Notes are scheduled ahead, so cut them off too: a quick fade, then silence.
  old.gain.gain.cancelScheduledValues(old.gain.context.currentTime);
  old.gain.gain.setTargetAtTime(0, old.gain.context.currentTime, 0.05);
  setTimeout(() => old.gain.disconnect(), 250);
}

/** Starts on a beat right now, so a draw or a reveal lands exactly on the click. */
function start(theme: ThemeId, next: Mood, entrance: boolean): void {
  const r = getRig();
  if (!r) return;
  const track = TRACKS[theme];
  const { rig, gain } = subRig(r, entrance ? loudness() : 0);
  if (!entrance) gain.gain.setTargetAtTime(loudness(), r.ctx.currentTime, 0.5);
  const { events, beats } = next === 'tense' ? composeTension(track) : compose(track);
  const beatLength = 60 / track.bpm;
  const pickup = next === 'tense' ? 0 : (track.pickup ?? 0);
  const from = next === 'calm' && resumeAt[theme] ? pickup + resumeAt[theme] * track.meter : 0;
  let origin = r.ctx.currentTime + 0.02 - from * beatLength;
  let i = events.findIndex((e) => e.beat >= from);
  const tick = () => {
    while (origin + events[i].beat * beatLength < r.ctx.currentTime + LOOKAHEAD) {
      const at = origin + events[i].beat * beatLength - r.ctx.currentTime;
      if (at >= -0.05) events[i].play(rig, Math.max(0, at), beatLength);
      if (++i === events.length) {
        i = 0;
        origin += beats * beatLength;
      }
    }
  };
  const bar = () => (((r.ctx.currentTime - origin) / beatLength + beats) % beats - pickup) / track.meter;
  playing = { theme, mood: next, gain, timer: setInterval(tick, 200), bar };
  tick();
}

/**
 * Plays a theme's background music, or fades it out with null. Safe to call again at any time.
 * "tense" holds the tune on its unresolved chord during a draw; "calm" resolves it and plays on.
 */
export function setMusic(theme: ThemeId | null, next: Mood = 'calm'): void {
  wanted = theme;
  mood = next;
  if (playing && playing.theme === theme && playing.mood === next) return;
  const same = playing?.theme === theme;
  if (playing?.mood === 'calm') {
    // Come back at the start of the next four-bar phrase, so frequent draws still move the tune along.
    const length = TRACKS[playing.theme].chords.split(' ').length;
    const phrase = Math.ceil(Math.max(0, playing.bar()) / 4) * 4;
    resumeAt[playing.theme] = same && phrase < length ? phrase : 0;
  }
  stop();
  if (theme) start(theme, next, same || next === 'tense');
}

/** Starts music that was waiting for the first click or key press. */
export function wakeMusic(): void {
  setMusic(wanted, mood);
}

/** Lowers the music while the caller speaks. */
export function duckMusic(on: boolean): void {
  ducked = on;
  playing?.gain.gain.setTargetAtTime(loudness(), playing.gain.context.currentTime, on ? 0.08 : 0.6);
}

/** 1 is the default loudness. Squared, so the top of the slider is properly loud. */
export function setMusicVolume(level: number): void {
  volume = level ** 2;
  if (playing) playing.gain.gain.setTargetAtTime(loudness(), playing.gain.context.currentTime, 0.05);
}

// While developing, an edited copy of this file must not leave the old one playing.
import.meta.hot?.dispose(stop);
