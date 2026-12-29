/** Web Audio building blocks. Every sound in the app is made from these, with no audio files. */
export interface Rig {
  ctx: AudioContext;
  /** Where notes go: straight out, and into the room's echo. */
  dry: AudioNode;
  hall: AudioNode;
  noise: AudioBuffer;
}

export interface Note {
  /** Seconds from now. */
  at?: number;
  peak: number;
  decay: number;
  attack?: number;
  /** Slide to this frequency. */
  to?: number;
  type?: OscillatorType;
}

let rig: Rig | null = null;

function build(): Rig {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0.8;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -14;
  limiter.ratio.value = 5;
  master.connect(limiter).connect(ctx.destination);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  const echo = ctx.createBuffer(2, ctx.sampleRate * 1.4, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = echo.getChannelData(channel);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3.5;
  }
  const reverb = ctx.createConvolver();
  reverb.buffer = echo;
  const hall = ctx.createGain();
  hall.gain.value = 0.28;
  hall.connect(reverb).connect(master);
  return { ctx, dry: master, hall, noise };
}

/** Browsers only allow sound after a click or key press, so call this from one. */
export async function unlockAudio(): Promise<void> {
  if (typeof AudioContext === 'undefined') return;
  rig ??= build();
  if (rig.ctx.state !== 'running') await rig.ctx.resume();
}

/** Only one BINGOhan tab makes sound at a time: the last one that was clicked. */
const tabs = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('bingohan:sound');

/** Call this from a click or key press. Turns this tab's sound on and tells the other tabs to go quiet. */
export function claimSound(): Promise<void> {
  tabs?.postMessage('mine');
  return unlockAudio();
}

/** Runs when another tab takes over the sound. Music and effects are already paused by then. */
export function onSoundTaken(react: () => void): () => void {
  const listener = () => {
    void rig?.ctx.suspend();
    react();
  };
  tabs?.addEventListener('message', listener);
  return () => tabs?.removeEventListener('message', listener);
}

export const getRig = (): Rig | null => (rig?.ctx.state === 'running' ? rig : null);

/** A rig whose sounds share one volume, so they can be faded or cut together. */
export function subRig(r: Rig, volume: number): { rig: Rig; gain: GainNode } {
  const gain = r.ctx.createGain();
  gain.gain.value = volume;
  gain.connect(r.dry);
  const send = r.ctx.createGain();
  gain.connect(send).connect(r.hall);
  return { rig: { ...r, dry: gain, hall: r.ctx.createGain() }, gain };
}

function envelope({ ctx, dry, hall }: Rig, start: number, peak: number, attack: number, decay: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
  gain.connect(dry);
  gain.connect(hall);
  return gain;
}

export function tone(r: Rig, freq: number, { at = 0, peak, decay, attack = 0.003, to, type = 'sine' }: Note): void {
  const start = r.ctx.currentTime + at;
  const osc = r.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + attack + decay);
  osc.connect(envelope(r, start, peak, attack, decay));
  osc.start(start);
  osc.stop(start + attack + decay + 0.05);
}

export function hiss(r: Rig, type: BiquadFilterType, freq: number, q: number, { at = 0, peak, decay, attack = 0.002, to }: Note): void {
  const start = r.ctx.currentTime + at;
  const source = r.ctx.createBufferSource();
  source.buffer = r.noise;
  source.loop = true;
  const filter = r.ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(freq, start);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, start + attack + decay);
  source.connect(filter).connect(envelope(r, start, peak, attack, decay));
  source.start(start, Math.random());
  source.stop(start + attack + decay + 0.05);
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/* ---------- Instruments: (rig, when, how hard) ---------- */

export type Hit = (r: Rig, at: number, force: number) => void;

/** Wooden balls hitting each other. */
export const knock: Hit = (r, at, force) => {
  const pitch = rand(850, 1750);
  hiss(r, 'bandpass', pitch * 2.2, 2.5, { at, peak: 0.5 * force, decay: 0.018 });
  tone(r, pitch, { at, peak: 0.22 * force, decay: 0.045, to: pitch * 0.85 });
};

/** Bamboo tubes, lower and hollower than the balls. */
export const bamboo: Hit = (r, at, force) => {
  const pitch = [392, 440, 523, 587, 659][Math.floor(Math.random() * 5)];
  tone(r, pitch, { at, peak: 0.3 * force, decay: 0.09 });
  tone(r, pitch * 2.8, { at, peak: 0.08 * force, decay: 0.03 });
  hiss(r, 'bandpass', 1800, 2, { at, peak: 0.2 * force, decay: 0.012 });
};

/** A shake of sleigh bells. */
export const jingle: Hit = (r, at, force) => {
  hiss(r, 'bandpass', 7200, 3, { at, peak: 0.35 * force, decay: 0.09 });
  for (const f of [4310, 5480, 6890]) tone(r, f * rand(0.98, 1.02), { at, peak: 0.035 * force, decay: 0.12 });
};

/** Wrapping paper and a rubbery squeak. */
export const rustle: Hit = (r, at, force) => {
  hiss(r, 'bandpass', rand(2500, 6000), 1.4, { at, peak: 0.28 * force, decay: 0.035 });
  if (Math.random() < 0.18) tone(r, rand(700, 1000), { at, peak: 0.08 * force, decay: 0.08, to: rand(1200, 1600), type: 'triangle' });
};

/** Coins and glasses. */
export const clink: Hit = (r, at, force) => {
  const f = rand(2600, 4800);
  tone(r, f, { at, peak: 0.07 * force, decay: 0.2 });
  tone(r, f * 1.52, { at, peak: 0.04 * force, decay: 0.12 });
};

/** One plucked harp string from a major chord. */
export const harp: Hit = (r, at, force) => {
  const f = [523, 659, 784, 1047, 1319][Math.floor(Math.random() * 5)];
  tone(r, f, { at, peak: 0.13 * force, decay: 0.45, type: 'triangle' });
};

/** Dry bones. */
export const bones: Hit = (r, at, force) => {
  const pitch = rand(1300, 2600);
  tone(r, pitch, { at, peak: 0.16 * force, decay: 0.03, type: 'square' });
  hiss(r, 'bandpass', pitch, 5, { at, peak: 0.5 * force, decay: 0.025 });
};

export const snare: Hit = (r, at, force) => {
  hiss(r, 'highpass', 1900, 0.7, { at, peak: 0.3 * force, decay: 0.07 });
  tone(r, 210, { at, peak: 0.18 * force, decay: 0.05, to: 150 });
};

export const drum: Hit = (r, at, force) => {
  tone(r, 130, { at, peak: 0.7 * force, decay: 0.24, to: 46 });
  hiss(r, 'lowpass', 900, 0.7, { at, peak: 0.25 * force, decay: 0.05 });
};

export const clockTick: Hit = (r, at, force) => {
  hiss(r, 'bandpass', 3200, 6, { at, peak: 0.8 * force, decay: 0.02 });
  tone(r, 1900, { at, peak: 0.1 * force, decay: 0.03 });
};

export const heartbeat: Hit = (r, at, force) => {
  tone(r, 72, { at, peak: 0.9 * force, decay: 0.16, to: 42 });
  tone(r, 64, { at: at + 0.17, peak: 0.6 * force, decay: 0.18, to: 38 });
};

export function bell(r: Rig, freq: number, at: number, peak: number, decay: number): void {
  [[1, 1], [2.01, 0.45], [3.02, 0.22], [4.2, 0.12]].forEach(([ratio, level], i) =>
    tone(r, freq * ratio, { at, peak: peak * level, decay: decay / (1 + i * 0.7) }),
  );
}

/** A section of saws whose tone opens as the note starts. `bright` sets how brassy or reedy it is. */
export function brass(r: Rig, freq: number, at: number, length: number, peak: number, bright = 6): void {
  const start = r.ctx.currentTime + at;
  const filter = r.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 1.5, start);
  filter.frequency.exponentialRampToValueAtTime(freq * bright, start + 0.06);
  filter.frequency.exponentialRampToValueAtTime(freq * bright * 0.5, start + length);
  const gain = envelopeHeld(r, start, length, peak);
  filter.connect(gain);
  for (const detune of [-8, 0, 7]) {
    const osc = r.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    osc.detune.value = detune;
    osc.connect(filter);
    osc.start(start);
    osc.stop(start + length + 0.05);
  }
}

function envelopeHeld({ ctx, dry, hall }: Rig, start: number, length: number, peak: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.03);
  gain.gain.setValueAtTime(peak, start + length * 0.7);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  gain.connect(dry);
  gain.connect(hall);
  return gain;
}

export function firework(r: Rig, at: number, force: number): void {
  tone(r, 500, { at, peak: 0.06 * force, attack: 0.1, decay: 0.4, to: 2200 });
  hiss(r, 'lowpass', 1600, 0.7, { at: at + 0.5, peak: 0.9 * force, decay: 0.6, to: 120 });
  tone(r, 95, { at: at + 0.5, peak: 0.7 * force, decay: 0.35, to: 35 });
  for (let i = 0; i < 16; i++) {
    hiss(r, 'bandpass', rand(3000, 7000), 4, { at: at + 0.6 + Math.random() * 0.8, peak: 0.18 * force, decay: 0.02 });
  }
}

/** A paper party horn unrolling. */
export function partyHorn(r: Rig, at: number, freq = 330): void {
  brass(r, freq, at, 0.5, 0.12, 12);
  hiss(r, 'bandpass', 1400, 1, { at, peak: 0.12, attack: 0.05, decay: 0.4 });
}

export function crowd(r: Rig, at: number, seconds: number): void {
  hiss(r, 'bandpass', 900, 0.8, { at, peak: 0.28, attack: 0.6, decay: seconds, to: 650 });
  for (let i = 0; i < seconds * 40; i++) {
    hiss(r, 'bandpass', rand(1000, 2300), 1.8, { at: at + 0.2 + Math.random() ** 1.4 * seconds, peak: rand(0.05, 0.17), decay: 0.03 });
  }
}
