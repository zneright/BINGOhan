# BINGOhan

Pinoy bingo caller and card generator for reunions, fiestas, and Christmas parties.

```
npm install
npm run dev      # start the app
npm test         # run the unit tests
npm run build    # type-check and build into dist/
```

- Banter phrases: `src/data/pinoyCallouts.ts` (hosts can also edit them in Settings)
- Witty phrases, and how to say them: `src/data/wittyCallouts.ts`
- How to say each straight phrase: `src/data/pronunciation.ts` (also shown under each phrase in Settings)
- Winning patterns: `src/data/patterns.ts`
- Theme colours: the CSS variables at the top of `src/index.css`

The game, settings, custom phrases, and cards are saved in the browser's `localStorage`.

The caller's voice is recorded in `public/voice` with `tools/make_voices.py` (see the notes at the top of that file).
Phrases that a host edits in Settings are read by a browser voice instead.

While the caller says a phrase, a 3D picture of it appears (`src/lib/pictures3d.ts`). Edited phrases show the mystery ball instead,
because the picture may no longer fit. Only the BINGOhan tab that was clicked last plays sound.
