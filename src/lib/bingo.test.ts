import { describe, expect, it } from 'vitest';
import { PATTERNS, resolvePattern } from '../data/patterns';
import { PINOY_CALLOUTS } from '../data/pinoyCallouts';
import { ballName, isDeck, makeCards, newDeck, parseNumbers, spokenBall, verify } from './bingo';

const pattern = (id: string) => resolvePattern(id, []);

describe('callouts', () => {
  it('has a unique phrase for all 75 balls', () => {
    const phrases = Array.from({ length: 75 }, (_, i) => PINOY_CALLOUTS[i + 1]);
    expect(phrases.every((p) => p?.trim())).toBe(true);
    expect(new Set(phrases).size).toBe(75);
  });
});

describe('balls', () => {
  it('draws every ball exactly once', () => {
    for (let i = 0; i < 50; i++) expect(isDeck(newDeck())).toBe(true);
  });
  it('names column edges correctly', () => {
    expect([1, 15, 16, 30, 31, 45, 46, 60, 61, 75].map(ballName)).toEqual([
      'B-1', 'B-15', 'I-16', 'I-30', 'N-31', 'N-45', 'G-46', 'G-60', 'O-61', 'O-75',
    ]);
  });
  it('spells numbers for speech', () => {
    expect([9, 13, 20, 75].map(spokenBall)).toEqual([
      'B, nine!', 'B, thirteen!', 'I, twenty!', 'O, seventy five!',
    ]);
  });
});

describe('cards', () => {
  it('makes unique cards with each number in its own column', () => {
    const cards = makeCards(12);
    expect(new Set(cards.map(String)).size).toBe(12);
    for (const card of cards) {
      expect(new Set(card).size).toBe(25);
      card.forEach((n, i) => {
        if (i === 12) return expect(n).toBe(0);
        expect(Math.floor((n - 1) / 15)).toBe(i % 5);
      });
    }
  });
});

describe('patterns', () => {
  it('has the expected mask sizes', () => {
    const sizes = Object.fromEntries(PATTERNS.map((p) => [p.id, [p.masks.length, p.masks[0].length]]));
    expect(sizes).toEqual({
      'single-line': [12, 5], 'all-straights': [12, 5], 'four-corners': [1, 4], 'letter-x': [1, 9],
      'letter-t': [1, 9], 'letter-l': [1, 9], cross: [1, 9], 'picture-frame': [1, 16],
      'small-diamond': [1, 4], blackout: [1, 25],
    });
  });
});

describe('verify', () => {
  const corners = [1, 2, 61, 62];
  it('rejects numbers that were not called', () => {
    expect(verify([1, 2], [1], null)).toEqual({ status: 'not-called', missing: [2] });
  });
  it('accepts any called numbers in free play', () => {
    expect(verify([1], [1], null).status).toBe('winner');
    expect(verify([], [1], null).status).toBe('empty');
  });
  it('checks that the pattern has enough numbers', () => {
    expect(verify(corners, corners, pattern('four-corners')).status).toBe('winner');
    expect(verify([1, 2, 61], corners, pattern('four-corners'))).toEqual({ status: 'too-few', needs: '2 B, 2 O' });
  });
  it('gives the FREE space for lines through the centre', () => {
    const line = [1, 16, 46, 61];
    expect(verify(line, line, pattern('single-line')).status).toBe('winner');
    expect(verify([31, 32, 33, 34], [31, 32, 33, 34], pattern('single-line')).status).toBe('winner');
    expect(verify([1, 2, 3, 4], [1, 2, 3, 4], pattern('single-line')).status).toBe('too-few');
  });
});

describe('parseNumbers', () => {
  it('reads messy input', () => {
    expect(parseNumbers('B12, 33 o-70 12 99 0')).toEqual({ valid: [12, 33, 70], invalid: ['99', '0'] });
  });
});
