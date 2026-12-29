import { describe, expect, it } from 'vitest';
import { compose, composeTension, songs } from './music';

describe('background music', () => {
  it.each(Object.entries(songs))('%s: the melody fills its bars exactly', (_, track) => {
    const melody = track.melody.split(' ').reduce((sum, t) => sum + Number(t.split(':')[1] ?? 1), 0);
    // With a pickup, the last bar is left short to make room for it.
    expect(melody).toBe(track.chords.split(' ').length * track.meter);
    const { events, beats } = compose(track);
    expect(events.every((e) => e.beat >= 0 && e.beat < beats)).toBe(true);
    const tension = composeTension(track);
    expect(tension.events.every((e) => e.beat >= 0 && e.beat < tension.beats)).toBe(true);
  });
});
