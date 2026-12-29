import { describe, expect, it } from 'vitest';
import { BANTER } from './banter';

describe.each(Object.entries(BANTER))('%s banter', (_, { phrases, guide }) => {
  it('has 75 different phrases, each with a pronunciation guide', () => {
    expect(new Set(Object.values(phrases)).size).toBe(75);
    expect(Object.keys(guide)).toEqual(Object.keys(phrases));
  });
});
