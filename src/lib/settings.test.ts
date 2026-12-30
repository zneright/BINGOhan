import { expect, test } from 'vitest';
import { DEFAULT_SETTINGS, reviveSettings } from './settings';

test('a first visit starts in English, with only the number, in a browser voice', () => {
  expect(reviveSettings(null)).toMatchObject({ language: 'en', banter: false, voiceURI: '' });
});

test('saved choices are kept', () => {
  const saved = { ...DEFAULT_SETTINGS, language: 'fil', banter: true, banterStyle: 'witty', voiceURI: null };
  expect(reviveSettings(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
});
