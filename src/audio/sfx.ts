import type { ThemeId } from '../data/themes';
import { beatOf } from './music';
import {
  bamboo, bell, bones, brass, clink, clockTick, crowd, drum, firework, getRig, harp, heartbeat, hiss, jingle,
  knock, partyHorn, rustle, snare, subRig, tone, unlockAudio, type Hit, type Rig,
} from './engine';

interface SoundKit {
  /** What tumbles while the ball is drawn. */
  rattle: Hit;
  /** The ball comes out. */
  pop: (r: Rig) => void;
  /** Repeated faster and louder until the reveal. */
  pulse: Hit;
  /** The rising note under the pulses. */
  riser: { type: OscillatorType; peak: number };
  fanfare: (r: Rig) => void;
}

type Chord = [at: number, length: number, ...pitches: number[]];

const chords = (r: Rig, list: Chord[], bright = 6) => {
  for (const [at, length, ...pitches] of list) {
    pitches.forEach((pitch) => brass(r, pitch, at, length, 0.09, bright));
    brass(r, pitches[0] / 2, at, length, 0.09, bright);
  }
};
const bells = (r: Rig, at: number, pitches: number[], gap = 0.09, peak = 0.1) =>
  pitches.forEach((pitch, i) => bell(r, pitch, at + i * gap, peak, 1.1));
const cymbal = (r: Rig, at: number) => hiss(r, 'highpass', 5000, 0.7, { at, peak: 0.28, decay: 1.6 });

/** A wave rolling in and pulling back. */
const wave = (r: Rig, at: number, force = 1) => {
  hiss(r, 'lowpass', 350, 0.7, { at, peak: 0.5 * force, attack: 0.5, decay: 1.4, to: 1800 });
  hiss(r, 'highpass', 3500, 0.7, { at: at + 0.4, peak: 0.12 * force, attack: 0.3, decay: 1.2 });
};
/** The two-note horn of a jeepney. */
const horn = (r: Rig, at: number, length = 0.2) => [349, 440].forEach((f) => brass(r, f, at, length, 0.13, 7));
const gong = (r: Rig, at: number) => {
  for (const [f, peak] of [[98, 0.45], [147, 0.25], [233, 0.16], [371, 0.09]]) tone(r, f * 1.03, { at, peak, attack: 0.02, decay: 2.6, to: f });
  hiss(r, 'bandpass', 900, 0.8, { at, peak: 0.15, decay: 1.2, to: 300 });
};
const clap: Hit = (r, at, force) => {
  for (const late of [0, 0.012, 0.026]) hiss(r, 'bandpass', 1300, 1.2, { at: at + late, peak: 0.45 * force, decay: 0.05 });
};
const woodblock: Hit = (r, at, force) => {
  const f = [740, 880, 988][Math.floor(Math.random() * 3)];
  tone(r, f, { at, peak: 0.35 * force, decay: 0.05, to: f * 0.9, type: 'triangle' });
  hiss(r, 'bandpass', f * 2, 4, { at, peak: 0.25 * force, decay: 0.015 });
};
const firecrackers = (r: Rig, at: number, count: number) => {
  for (let i = 0; i < count; i++) {
    hiss(r, 'bandpass', 1200 + Math.random() * 2500, 0.8, { at: at + i * 0.06 + Math.random() * 0.04, peak: 0.3 + Math.random() * 0.35, decay: 0.04 });
  }
};

const TRIUMPH: Chord[] = [
  [0, 0.14, 392, 523, 659], [0.16, 0.14, 392, 523, 659], [0.32, 0.14, 392, 523, 659],
  [0.48, 0.42, 523, 659, 784], [0.94, 0.2, 440, 587, 698], [1.16, 1.3, 523, 784, 1047],
];

const KITS: Record<ThemeId, SoundKit> = {
  perya: {
    rattle: knock,
    pop: (r) => {
      tone(r, 260, { peak: 0.4, decay: 0.22, to: 1050 });
      bells(r, 0.12, [1047, 1319, 1568], 0.06, 0.12);
    },
    pulse: snare,
    riser: { type: 'triangle', peak: 0.07 },
    fanfare: (r) => {
      chords(r, TRIUMPH);
      for (const [at] of TRIUMPH) drum(r, at, 0.8);
      cymbal(r, 1.16);
      bells(r, 1.25, [1047, 1319, 1568, 2093, 2637]);
      crowd(r, 0.5, 3);
    },
  },
  fiesta: {
    rattle: bamboo,
    pop: (r) => {
      drum(r, 0, 0.9);
      [523, 659, 784, 1047].forEach((f, i) => tone(r, f, { at: 0.05 + i * 0.05, peak: 0.2, decay: 0.3, type: 'triangle' }));
    },
    pulse: (r, at, force) => {
      drum(r, at, force * 0.7);
      bamboo(r, at + 0.05, force * 0.5);
    },
    riser: { type: 'triangle', peak: 0.06 },
    fanfare: (r) => {
      // A marching band coming around the corner.
      chords(r, [
        [0, 0.2, 392, 494, 587], [0.24, 0.1, 392, 494, 587], [0.36, 0.2, 440, 523, 659], [0.6, 0.2, 494, 587, 698],
        [0.84, 0.3, 523, 659, 784], [1.2, 0.14, 392, 523, 659], [1.36, 1.1, 523, 659, 1047],
      ], 8);
      for (let i = 0; i < 12; i++) (i % 2 ? snare : drum)(r, i * 0.12, 0.8);
      cymbal(r, 1.36);
      crowd(r, 0.4, 3);
    },
  },
  pasko: {
    rattle: jingle,
    pop: (r) => {
      jingle(r, 0, 1);
      bells(r, 0.03, [1319, 1568, 2093], 0.09, 0.13);
    },
    pulse: jingle,
    riser: { type: 'sine', peak: 0.05 },
    fanfare: (r) => {
      // Church bells over the band.
      [523, 494, 440, 392, 523, 659, 784].forEach((f, i) => bell(r, f, i * 0.2, 0.2, 2));
      chords(r, [[1.4, 1.6, 523, 659, 784]], 4);
      for (let i = 0; i < 24; i++) jingle(r, i * 0.13, 0.7);
      crowd(r, 1.2, 2.4);
    },
  },
  birthday: {
    rattle: rustle,
    pop: (r) => {
      // A balloon bursting, then a squeaky horn.
      hiss(r, 'highpass', 900, 0.7, { peak: 0.9, decay: 0.06 });
      tone(r, 180, { peak: 0.5, decay: 0.08, to: 70 });
      tone(r, 520, { at: 0.08, peak: 0.16, decay: 0.2, to: 1040, type: 'triangle' });
    },
    pulse: (r, at, force) => {
      hiss(r, 'bandpass', 1500, 1.6, { at, peak: 0.45 * force, decay: 0.045 });
      hiss(r, 'bandpass', 1900, 1.6, { at: at + 0.015, peak: 0.3 * force, decay: 0.04 });
    },
    riser: { type: 'triangle', peak: 0.07 },
    fanfare: (r) => {
      [330, 415, 494].forEach((f, i) => partyHorn(r, i * 0.22, f));
      [0.9, 1.05, 1.2].forEach((at) => partyHorn(r, at, 587));
      bells(r, 0.7, [784, 988, 1175, 1568, 1976]);
      for (const at of [0, 0.35, 0.8, 1.3]) hiss(r, 'highpass', 900, 0.7, { at, peak: 0.6, decay: 0.05 });
      crowd(r, 0.3, 3.2);
    },
  },
  newyear: {
    rattle: clink,
    pop: (r) => {
      // A cork, then the glasses.
      tone(r, 300, { peak: 0.6, decay: 0.07, to: 900 });
      hiss(r, 'highpass', 4000, 0.7, { at: 0.06, peak: 0.12, decay: 0.7 });
      bells(r, 0.1, [2093, 2637, 3136], 0.05, 0.07);
    },
    pulse: clockTick,
    riser: { type: 'sawtooth', peak: 0.025 },
    fanfare: (r) => {
      [0, 0.35, 0.8, 1.2, 1.7, 2.3].forEach((at, i) => firework(r, at, i % 2 ? 0.7 : 1));
      chords(r, TRIUMPH.map(([at, ...rest]): Chord => [at + 0.4, ...rest]));
      [220, 247].forEach((f, i) => partyHorn(r, 1.6 + i * 0.3, f));
      crowd(r, 0.5, 3.5);
    },
  },
  valentine: {
    rattle: harp,
    pop: (r) => {
      [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(r, f, { at: i * 0.045, peak: 0.15, decay: 0.8, type: 'triangle' }));
      hiss(r, 'bandpass', 2600, 2, { peak: 0.2, decay: 0.07, to: 4200 });
    },
    pulse: heartbeat,
    riser: { type: 'sine', peak: 0.08 },
    fanfare: (r) => {
      for (let i = 0; i < 20; i++) {
        tone(r, 262 * 2 ** ([0, 4, 7, 12, 16][i % 5] / 12 + Math.floor(i / 5) * 0.5), { at: i * 0.05, peak: 0.12, decay: 0.9, type: 'triangle' });
      }
      chords(r, [[0.9, 0.6, 349, 440, 523], [1.5, 0.6, 392, 494, 587], [2.1, 1.6, 523, 659, 784]], 3);
      bells(r, 2.1, [1047, 1319, 1568, 2093]);
      crowd(r, 1.2, 2.4);
    },
  },
  halloween: {
    rattle: bones,
    pop: (r) => {
      drum(r, 0, 1);
      for (const f of [311, 440, 622]) tone(r, f, { peak: 0.12, decay: 0.7, to: f * 0.94, type: 'sawtooth' });
      hiss(r, 'bandpass', 700, 1.5, { peak: 0.3, decay: 0.6, to: 200 });
    },
    pulse: (r, at, force) => {
      heartbeat(r, at, force);
      tone(r, 110, { at, peak: 0.07 * force, decay: 0.2, type: 'sawtooth' });
      tone(r, 116.5, { at: at + 0.12, peak: 0.07 * force, decay: 0.2, type: 'sawtooth' });
    },
    riser: { type: 'sine', peak: 0.09 },
    fanfare: (r) => {
      // A haunted organ, thunder, and a cackle.
      chords(r, [[0, 0.5, 440, 523, 659], [0.55, 0.25, 415, 494, 659], [0.85, 0.25, 440, 523, 698], [1.15, 1.8, 440, 554, 659]], 9);
      hiss(r, 'lowpass', 500, 0.7, { peak: 0.9, decay: 2.4, to: 60 });
      for (let i = 0; i < 8; i++) tone(r, 760 - i * 38, { at: 1.5 + i * 0.13, peak: 0.12, decay: 0.09, to: 540 - i * 30, type: 'sawtooth' });
      crowd(r, 1.4, 2.4);
    },
  },
  beach: {
    // Shells in a net.
    rattle: (r, at, force) => {
      const f = 1500 + Math.random() * 1300;
      tone(r, f, { at, peak: 0.14 * force, decay: 0.05, type: 'triangle' });
      hiss(r, 'bandpass', f * 1.6, 3, { at, peak: 0.22 * force, decay: 0.03 });
    },
    pop: (r) => {
      // Out of the water.
      tone(r, 240, { peak: 0.4, decay: 0.16, to: 900 });
      hiss(r, 'bandpass', 1400, 0.8, { at: 0.04, peak: 0.4, decay: 0.5, to: 4200 });
      [523, 659, 784, 1047].forEach((f, i) => tone(r, f, { at: 0.12 + i * 0.05, peak: 0.16, decay: 0.4, type: 'triangle' }));
    },
    pulse: (r, at, force) => {
      tone(r, 196, { at, peak: 0.45 * force, decay: 0.14, to: 165 });
      hiss(r, 'highpass', 5000, 0.7, { at: at + 0.06, peak: 0.12 * force, decay: 0.05 });
    },
    riser: { type: 'sine', peak: 0.08 },
    fanfare: (r) => {
      wave(r, 0);
      wave(r, 1.5);
      chords(r, [[0.3, 0.2, 392, 523, 659], [0.55, 0.2, 440, 587, 698], [0.8, 0.2, 494, 659, 784], [1.05, 1.4, 523, 659, 1047]], 4);
      for (let i = 0; i < 16; i++) (i % 4 ? bamboo : drum)(r, 0.3 + i * 0.12, 0.7);
      crowd(r, 0.6, 3);
    },
  },
  jeepney: {
    // Loose change being passed to the driver.
    rattle: clink,
    pop: (r) => {
      horn(r, 0, 0.1);
      horn(r, 0.15, 0.22);
      hiss(r, 'highpass', 2500, 0.7, { at: 0.35, peak: 0.15, decay: 0.3 });
    },
    // The engine picking up speed.
    pulse: (r, at, force) => {
      for (const late of [0, 0.07]) {
        tone(r, 74, { at: at + late, peak: 0.32 * force, decay: 0.07, to: 58, type: 'sawtooth' });
        hiss(r, 'lowpass', 500, 0.7, { at: at + late, peak: 0.3 * force, decay: 0.05 });
      }
    },
    riser: { type: 'sawtooth', peak: 0.03 },
    fanfare: (r) => {
      // The musical horn, then every other jeep answers.
      [392, 523, 659, 784, 659, 784].forEach((f, i) => brass(r, f, i * 0.14 + (i > 3 ? 0.1 : 0), i === 5 ? 0.6 : 0.12, 0.15, 9));
      for (const at of [1.3, 1.5, 1.85]) horn(r, at, 0.14);
      chords(r, [[1.6, 1.2, 523, 659, 1047]], 8);
      for (let i = 0; i < 14; i++) (i % 2 ? snare : drum)(r, i * 0.14, 0.7);
      crowd(r, 0.6, 3);
    },
  },
  videoke: {
    rattle: (r, at, force) => hiss(r, 'highpass', 6500, 0.8, { at, peak: 0.3 * force, decay: 0.035 }),
    pop: (r) => {
      tone(r, 1400, { peak: 0.25, decay: 0.25, to: 180, type: 'square' });
      clap(r, 0.08, 1);
      bells(r, 0.12, [880, 1319, 1760], 0.05, 0.1);
    },
    pulse: (r, at, force) => {
      drum(r, at, force * 0.8);
      clap(r, at + 0.12, force * 0.35);
    },
    riser: { type: 'sawtooth', peak: 0.03 },
    fanfare: (r) => {
      // The score counting up, then a perfect 100.
      for (let i = 0; i < 18; i++) tone(r, 440 * 2 ** (i / 12), { at: i * 0.05, peak: 0.1, decay: 0.05, type: 'square' });
      chords(r, [[1, 0.16, 440, 554, 659], [1.2, 0.16, 494, 622, 740], [1.4, 1.5, 554, 659, 880]], 8);
      for (let i = 0; i < 10; i++) clap(r, 1 + i * 0.2, 0.7);
      bells(r, 1.45, [1760, 2217, 2637, 3520], 0.08);
      crowd(r, 1, 3);
    },
  },
  tindahan: {
    // Candies in a glass jar.
    rattle: (r, at, force) => {
      if (Math.random() < 0.5) rustle(r, at, force);
      else tone(r, 2100 + Math.random() * 900, { at, peak: 0.13 * force, decay: 0.06 });
    },
    pop: (r) => {
      // The lid twists off, and a coin lands on the counter.
      tone(r, 420, { peak: 0.45, decay: 0.08, to: 900 });
      [0.12, 0.24, 0.32, 0.37, 0.4].forEach((at, i) => clink(r, at, 1.6 - i * 0.25));
    },
    // Knocking on the counter: "Pabili po!"
    pulse: (r, at, force) => {
      knock(r, at, force);
      knock(r, at + 0.09, force * 0.6);
    },
    riser: { type: 'triangle', peak: 0.08 },
    fanfare: (r) => {
      // Ka-ching!
      for (const at of [0, 0.12]) hiss(r, 'highpass', 3000, 0.7, { at, peak: 0.3, decay: 0.05 });
      bells(r, 0.2, [2093, 2637], 0.02, 0.18);
      for (let i = 0; i < 26; i++) clink(r, 0.4 + Math.random() * 1.4, 1);
      chords(r, [[0.5, 0.2, 392, 523, 659], [0.75, 0.2, 440, 523, 698], [1, 1.4, 523, 659, 784]], 5);
      crowd(r, 0.6, 2.8);
    },
  },
  kasalan: {
    // Rice being thrown.
    rattle: (r, at, force) => hiss(r, 'bandpass', 5000 + Math.random() * 3500, 4, { at, peak: 0.4 * force, decay: 0.018 }),
    pop: (r) => {
      bells(r, 0, [784, 1047, 1319, 1568], 0.08, 0.13);
      hiss(r, 'highpass', 6000, 0.7, { peak: 0.08, attack: 0.1, decay: 0.7 });
    },
    // Spoons on glasses, asking for a kiss.
    pulse: clink,
    riser: { type: 'sine', peak: 0.07 },
    fanfare: (r) => {
      for (let i = 0; i < 12; i++) bell(r, [523, 659, 587, 392][i % 4], i * 0.26, 0.17, 1.8);
      chords(r, [[0.5, 0.7, 349, 440, 523], [1.25, 0.7, 392, 494, 587], [2, 1.8, 523, 659, 784]], 3);
      for (let i = 0; i < 14; i++) clink(r, 0.4 + Math.random() * 2, 0.8);
      crowd(r, 1, 3);
    },
  },
  binondo: {
    rattle: woodblock,
    pop: (r) => {
      gong(r, 0);
      [523, 587, 659, 784, 880, 1047].forEach((f, i) => tone(r, f, { at: 0.05 + i * 0.045, peak: 0.16, decay: 0.4, type: 'triangle' }));
    },
    // Lion dance drums.
    pulse: (r, at, force) => {
      drum(r, at, force);
      woodblock(r, at + 0.1, force * 0.6);
    },
    riser: { type: 'triangle', peak: 0.07 },
    fanfare: (r) => {
      gong(r, 0);
      firecrackers(r, 0.3, 40);
      for (let i = 0; i < 20; i++) drum(r, i * 0.13, i % 4 ? 0.5 : 1);
      for (let i = 0; i < 10; i++) hiss(r, 'highpass', 4500, 0.8, { at: i * 0.26, peak: 0.25, decay: 0.2 });
      chords(r, [[0.6, 0.2, 392, 587, 784], [0.85, 0.2, 440, 659, 880], [1.1, 1.5, 523, 784, 1047]], 7);
      gong(r, 1.1);
      crowd(r, 0.8, 3);
    },
  },
  classic: {
    rattle: knock,
    pop: (r) => {
      knock(r, 0, 1);
      knock(r, 0.11, 0.5);
      knock(r, 0.18, 0.25);
      bell(r, 1175, 0.05, 0.16, 1);
    },
    pulse: snare,
    riser: { type: 'triangle', peak: 0.12 },
    fanfare: (r) => {
      for (let i = 0; i < 22; i++) bell(r, 1568, i * 0.055, 0.1, 0.25);
      chords(r, [[1.2, 0.25, 392, 494, 587], [1.5, 1.2, 523, 659, 784]], 4);
      cymbal(r, 1.5);
      crowd(r, 1, 2.4);
    },
  },
};

let enabled = true;
let volume = 1;
/** All effects go through one volume control. */
let bus: { rig: Rig; gain: GainNode } | null = null;
let kit = KITS.perya;
let current: ThemeId = 'perya';

export function setSfx(theme: ThemeId, on: boolean): void {
  kit = KITS[theme];
  current = theme;
  enabled = on;
  if (!on) stopThrill();
}

function ready(): Rig | null {
  if (!enabled) return null;
  void unlockAudio();
  const r = getRig();
  if (!r) return null;
  bus ??= subRig(r, volume);
  return bus.rig;
}

/** 1 is the default loudness. */
export function setSfxVolume(level: number): void {
  volume = level;
  if (bus) bus.gain.gain.value = level;
}

export function playRattle(seconds: number): void {
  const r = ready();
  if (!r) return;
  for (let t = 0; t < seconds; t += 0.02 + Math.random() * 0.06) kit.rattle(r, t, 0.35 + Math.random() * 0.5);
}

export function playPop(): void {
  const r = ready();
  if (r) kit.pop(r);
}

export function playTick(): void {
  const r = ready();
  if (r) kit.rattle(r, 0, 1);
}

export function playFanfare(): void {
  const r = ready();
  if (r) kit.fanfare(r);
}

/* ---------- Suspense ---------- */

/** Seconds for the build-up to reach its peak. It then holds there until the reveal. */
const BUILD = 5;
let stopCurrent: (() => void) | null = null;

export function stopThrill(): void {
  stopCurrent?.();
  stopCurrent = null;
}

/** Builds tension from the draw until `stopThrill` is called at the reveal. */
export function startThrill(): void {
  stopThrill();
  const r = ready();
  if (!r) return;
  const { pulse, riser } = kit;
  const beat = beatOf(current);
  // Slides up an octave on the note the music is leaning on.
  const from = current === 'halloween' || current === 'videoke' ? 165 : 196;
  const { rig, gain } = subRig(r, 0.75);
  const { ctx } = r;
  const start = ctx.currentTime;

  const osc = ctx.createOscillator();
  const level = ctx.createGain();
  const wobble = ctx.createOscillator();
  const depth = ctx.createGain();
  osc.type = riser.type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(from * 2, start + BUILD);
  level.gain.setValueAtTime(0.0001, start);
  level.gain.exponentialRampToValueAtTime(riser.peak, start + BUILD * 0.7);
  wobble.frequency.value = 6;
  depth.gain.value = from * 0.012;
  wobble.connect(depth).connect(osc.frequency);
  osc.connect(level).connect(gain);
  osc.start();
  wobble.start();

  let next = start + 0.02;
  const timer = setInterval(() => {
    while (next < ctx.currentTime + 0.3) {
      const build = Math.min(1, (next - start) / BUILD);
      pulse(rig, Math.max(0, next - ctx.currentTime), 0.25 + build * 0.6);
      // On the beat, then twice, then four times as fast.
      next += build < 0.35 ? beat : build < 0.8 ? beat / 2 : beat / 4;
    }
  }, 60);

  stopCurrent = () => {
    clearInterval(timer);
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    osc.stop(ctx.currentTime + 0.3);
    wobble.stop(ctx.currentTime + 0.3);
    setTimeout(() => gain.disconnect(), 400);
  };
}
