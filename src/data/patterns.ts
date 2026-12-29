import type { Language } from '../lib/i18n';

/** Cells are numbered 0 to 24, left to right, top to bottom. 12 is the FREE space. */
export const FREE_CELL = 12;

export interface Pattern {
  id: string;
  name: string;
  /** null for the custom pattern, whose text depends on what is drawn. */
  hint: Record<Language, string> | null;
  /** Covering every cell of ANY one of these masks wins. */
  masks: number[][];
}

/** Draw a mask as five rows of five characters, with # for a required cell. */
function mask(...rows: [string, string, string, string, string]): number[] {
  return [...rows.join('')].flatMap((ch, i) => (ch === '#' ? [i] : []));
}

const span = [0, 1, 2, 3, 4];
const ROWS = span.map((r) => span.map((c) => r * 5 + c));
const COLUMNS = span.map((c) => span.map((r) => r * 5 + c));
const DIAGONALS = [span.map((i) => i * 6), span.map((i) => (i + 1) * 4)];
const ANY_LINE = [...ROWS, ...COLUMNS, ...DIAGONALS];

export const PATTERNS: readonly Pattern[] = [
  {
    id: 'single-line',
    name: 'Classic Single Line',
    hint: { en: 'One line: across, down, or diagonal', fil: 'Isang linya: pahalang, pababa, o pahilis' },
    masks: ANY_LINE,
  },
  {
    id: 'all-straights',
    name: 'All Straights',
    hint: { en: 'Any straight line wins', fil: 'Kahit anong tuwid na linya, panalo' },
    masks: ANY_LINE,
  },
  {
    id: 'four-corners',
    name: 'Four Corners',
    hint: { en: 'Just the four corners', fil: 'Apat na sulok lang' },
    masks: [mask('#...#', '.....', '.....', '.....', '#...#')],
  },
  {
    id: 'letter-x',
    name: 'Letter X',
    hint: { en: 'Both diagonals', fil: 'Dalawang pahilis, parang ekis' },
    masks: [mask('#...#', '.#.#.', '..#..', '.#.#.', '#...#')],
  },
  {
    id: 'letter-t',
    name: 'Letter T',
    hint: { en: 'Top row and middle column', fil: 'Taas at gitna' },
    masks: [mask('#####', '..#..', '..#..', '..#..', '..#..')],
  },
  {
    id: 'letter-l',
    name: 'Letter L',
    hint: { en: 'Left column and bottom row', fil: 'Kaliwa at ibaba' },
    masks: [mask('#....', '#....', '#....', '#....', '#####')],
  },
  {
    id: 'cross',
    name: 'Cross (+)',
    hint: { en: 'Middle row and middle column', fil: 'Gitnang pahalang at gitnang pababa' },
    masks: [mask('..#..', '..#..', '#####', '..#..', '..#..')],
  },
  {
    id: 'picture-frame',
    name: 'Picture Frame',
    hint: { en: 'The whole outer edge', fil: 'Buong gilid ng card' },
    masks: [mask('#####', '#...#', '#...#', '#...#', '#####')],
  },
  {
    id: 'small-diamond',
    name: 'Small Diamond',
    hint: { en: 'Four squares around the centre', fil: 'Maliit na diyamante sa gitna' },
    masks: [mask('.....', '..#..', '.#.#.', '..#..', '.....')],
  },
  {
    id: 'blackout',
    name: 'Blackout / Full Card',
    hint: { en: 'Cover the whole card', fil: 'Punuin ang buong card' },
    masks: [mask('#####', '#####', '#####', '#####', '#####')],
  },
];

export const CUSTOM_PATTERN_ID = 'custom';

export function resolvePattern(id: string, customCells: number[]): Pattern {
  const preset = PATTERNS.find((p) => p.id === id);
  if (preset) return preset;
  return {
    id: CUSTOM_PATTERN_ID,
    name: 'Custom Pattern',
    hint: null,
    masks: customCells.length ? [customCells] : [],
  };
}
