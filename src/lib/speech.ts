import { useEffect, useState } from 'react';

const synth: SpeechSynthesis | null =
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

const PREFERRED = [/^(fil|tl)\b/i, /^en[-_]PH/i, /^en[-_]US/i, /^en/i];

const rank = (voice: SpeechSynthesisVoice): number => {
  const i = PREFERRED.findIndex((re) => re.test(voice.lang));
  return i === -1 ? PREFERRED.length : i;
};

/** The chosen voice, or else a good one: English for plain numbers, Filipino first for the phrases. */
export function pickVoice(voices: SpeechSynthesisVoice[], uri: string | null, english: boolean): SpeechSynthesisVoice | null {
  const best = english
    ? (voices.find((v) => v.name === 'Google US English') ??
      voices.find((v) => /^en[-_]US/i.test(v.lang)) ??
      voices.find((v) => /^en/i.test(v.lang)))
    : undefined;
  return voices.find((v) => v.voiceURI === uri) ?? best ?? voices[0] ?? null;
}

/** Installed voices, Filipino first. Browsers often load these late. */
export function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!synth) return;
    const load = () => setVoices([...synth.getVoices()].sort((a, b) => rank(a) - rank(b)));
    load();
    synth.addEventListener('voiceschanged', load);
    return () => synth.removeEventListener('voiceschanged', load);
  }, []);
  return voices;
}

let volume = 1;
/** 0 to 1. A recording that is playing changes at once; a browser voice changes on its next line. */
export function setVoiceVolume(level: number): void {
  volume = level;
  if (current?.source instanceof HTMLAudioElement) current.source.volume = level;
}

// Holding the utterance stops Chrome from collecting it before `onend` fires.
let current: { source: SpeechSynthesisUtterance | HTMLAudioElement; finish: () => void } | null = null;

export function stopSpeaking(): void {
  if (synth && (synth.speaking || synth.pending)) synth.cancel();
  if (current?.source instanceof HTMLAudioElement) current.source.pause();
  current?.finish();
}

/** Plays a recorded line from public/voice. Resolves false if it could not be played. */
export function playClip(id: string, rate: number): Promise<boolean> {
  stopSpeaking();
  return new Promise((resolve) => {
    const clip = new Audio(`${import.meta.env.BASE_URL}voice/${id}.mp3`);
    const end = (played: boolean) => {
      if (current?.source === clip) current = null;
      resolve(played);
    };
    // Being stopped counts as played, so the backup voice does not start talking.
    current = { source: clip, finish: () => end(true) };
    clip.playbackRate = rate;
    clip.volume = volume;
    clip.onended = () => end(true);
    clip.onerror = () => end(false);
    clip.play().catch((error: DOMException) => end(error.name === 'AbortError'));
  });
}

/** Resolves when speech ends, fails, is stopped, or takes far too long. */
export function speak(text: string, voice: SpeechSynthesisVoice | null, rate: number): Promise<void> {
  stopSpeaking();
  if (!synth) return Promise.resolve();
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    utterance.rate = rate;
    utterance.volume = volume;
    const finish = () => {
      clearTimeout(timer);
      if (current?.source === utterance) current = null;
      resolve();
    };
    const timer = setTimeout(finish, 1500 + (text.length * 100) / rate);
    utterance.onend = finish;
    utterance.onerror = finish;
    current = { source: utterance, finish };
    synth.speak(utterance);
  });
}
