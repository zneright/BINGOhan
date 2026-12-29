import { FREE_CELL, type Pattern } from '../data/patterns';

export const LETTERS = ['B', 'I', 'N', 'G', 'O'] as const;
export type Letter = (typeof LETTERS)[number];
export const MAX_BALL = 75;

export const columnOf = (n: number): number => Math.floor((n - 1) / 15);
export const letterOf = (n: number): Letter => LETTERS[columnOf(n)];
export const ballName = (n: number): string => `${letterOf(n)}-${n}`;
export const numbersIn = (column: number): number[] =>
  Array.from({ length: 15 }, (_, i) => column * 15 + i + 1);

/** Unbiased random integer in [0, max). */
function randomInt(max: number): number {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return buffer[0] % max;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const newDeck = (): number[] =>
  shuffle(Array.from({ length: MAX_BALL }, (_, i) => i + 1));

export function isDeck(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === MAX_BALL &&
    new Set(value).size === MAX_BALL &&
    value.every((n) => Number.isInteger(n) && n >= 1 && n <= MAX_BALL)
  );
}

/** 25 cells in reading order; 0 marks the FREE space. */
export type Card = number[];

export function makeCard(): Card {
  const columns = LETTERS.map((_, c) => shuffle(numbersIn(c)).slice(0, 5));
  return Array.from({ length: 25 }, (_, i) =>
    i === FREE_CELL ? 0 : columns[i % 5][Math.floor(i / 5)],
  );
}

export function makeCards(count: number): Card[] {
  const unique = new Map<string, Card>();
  while (unique.size < count) {
    const card = makeCard();
    unique.set(card.join(), card);
  }
  return [...unique.values()];
}

/** How many numbers a mask needs from each of B, I, N, G, O (FREE is given). */
function columnNeeds(mask: number[]): number[] {
  const needs = [0, 0, 0, 0, 0];
  for (const cell of mask) if (cell !== FREE_CELL) needs[cell % 5]++;
  return needs;
}

/** `needs` lists what the pattern asks for, or is null when any whole line will do. */
export type Verdict =
  | { status: 'empty' }
  | { status: 'not-called'; missing: number[] }
  | { status: 'too-few'; needs: string | null }
  | { status: 'winner' };

/**
 * Checks a claimed win. The host enters only numbers, not their positions, so
 * a pattern is checked by how many numbers it needs in each column.
 */
export function verify(picked: number[], called: number[], pattern: Pattern | null): Verdict {
  if (picked.length === 0) return { status: 'empty' };
  const calledSet = new Set(called);
  const missing = picked.filter((n) => !calledSet.has(n));
  if (missing.length) return { status: 'not-called', missing };

  if (pattern && pattern.masks.length) {
    const have = [0, 0, 0, 0, 0];
    for (const n of picked) have[columnOf(n)]++;
    const options = pattern.masks.map(columnNeeds);
    if (!options.some((needs) => needs.every((need, c) => have[c] >= need))) {
      const needs =
        options.length > 1
          ? null
          : options[0].flatMap((need, c) => (need ? [`${need} ${LETTERS[c]}`] : [])).join(', ');
      return { status: 'too-few', needs };
    }
  }
  return { status: 'winner' };
}

/** Pulls valid ball numbers out of free text such as "B12, 33 o-70". */
export function parseNumbers(text: string): { valid: number[]; invalid: string[] } {
  const valid: number[] = [];
  const invalid: string[] = [];
  for (const token of text.match(/\d+/g) ?? []) {
    const n = Number(token);
    if (n >= 1 && n <= MAX_BALL) valid.push(n);
    else invalid.push(token);
  }
  return { valid: [...new Set(valid)], invalid };
}

const ONES = [
  '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven',
  'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy'];

/** Spelled out, so every voice reads the number the same way. */
export function spokenBall(n: number): string {
  const words = n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}`.trim();
  return `${letterOf(n)}, ${words}!`;
}

/** Trails off, unless the phrase already ends with its own punctuation. */
export const suspend = (phrase: string): string => (/[.!?…]$/.test(phrase) ? phrase : `${phrase}...`);
