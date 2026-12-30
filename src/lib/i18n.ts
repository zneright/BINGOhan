import { createContext, useContext } from 'react';

const en = {
  caller: 'Caller', cards: 'Cards', tvMode: 'TV Mode', exitTv: 'Exit TV Mode', volume: 'Volume', straight: 'Straight', witty: 'Witty', sayIt: 'Say', sayItNote: 'CAPITALS are the stressed part.',
  menu: 'Menu', settings: 'Settings', theme: 'Theme', language: 'Language', close: 'Close',
  ready: 'Are your cards ready?', pressSpace: 'Press Space for the first ball.', tapFirst: 'Tap the button for the first ball.', rolling: 'Here it comes...', last5: 'Last 5',
  board: 'Master Board', draw: 'Draw!', reveal: 'Reveal it!', noBalls: 'All balls are out',
  start: 'Start', pause: 'Pause', resume: 'Resume', manual: 'Manual', auto: 'Auto-Call', custom: 'Custom',
  voice: 'Voice', sfx: 'Sound Effects', music: 'Music', newGame: 'New Game',
  newGameConfirm: 'Start a new game? The balls called so far will be cleared.',
  usePattern: 'Use Pattern', freePlay: 'Free Play', freeNote: 'No set pattern. The host decides how to win.',
  customPattern: 'Custom Pattern', customHint: 'Drawn by the host', customEmpty: 'Tap the squares to draw',
  tapToEdit: 'Tap the squares to make your own.', clear: 'Clear', randomize: 'Randomize Pattern',
  verifyTitle: 'Verify Winner', compare: 'Compare the card with the called numbers.', enterNumbers: "Enter the card's winning numbers.",
  pattern: 'Pattern', freeCentre: 'The centre is free.', example: 'Example: 5 18 47 62', add: 'Add',
  notInRange: 'Not between 1 and 75', nothingPicked: 'No numbers picked yet.', notYet: 'Not bingo yet!', notCalled: 'Not called yet',
  tooFew: 'All called, but the pattern is not complete.', needs: 'Needs', wholeLine: 'one whole line',
  allCalled: 'Correct! Every number has been called.', checkPlaces: 'Check on the card that they are in the right places.',
  checkByNumber: 'Check by number', back: 'Back to game', confirmBingo: 'Confirm BINGO!',
  winner: 'We have a winner! Congrats!', ballsCalled: 'balls called', keepPlaying: 'Keep playing for 2nd prize',
  recorded: 'Zephyr (recorded Pinoy caller)', editedNote: 'Phrases you change are read by a browser voice.', speed: 'Speed', testVoice: 'Test voice',
  phrases: 'What the caller says for each number', phrasesNote: 'Leave out the letter and number, since they are called after the phrase. If blank, only the number is called.',
  restoreAll: 'Restore all', restoreConfirm: 'Restore the 75 original phrases of this style? Your changes will be lost.',
  shortcuts: 'Keyboard shortcuts', keyDraw: 'Draw, or pause and resume in Auto-Call', keyVerify: 'Verify winner', keyBanter: 'Phrases on or off',
  keyVoice: 'Voice on or off', keyEsc: 'Close a window or leave TV mode',
  eventName: 'Event name', eventExample: 'Example: Santos Family Reunion', howMany: 'How many cards', newCards: 'New cards', print: 'Print',
  welcome: 'Welcome to BINGOhan!', pickStyle: 'How should the caller talk?', pickTheme: 'Pick a theme', letsPlay: "Let's play!",
  changeLater: 'You can change these any time in Settings.',
  tabGame: 'Game', tabSound: 'Sound', tabCaller: 'Caller', tabPhrases: 'Phrases',
  howCalled: 'How are the balls called?', manualNote: 'You press the button for each ball.',
  autoNote: 'The balls come out by themselves. The countdown starts when a ball comes out.', secondsBetween: 'Seconds before the next ball',
  howToWin: 'How do you win?', voiceNote: 'Calls the phrase and the number.', musicNote: 'Plays in the background.', sfxNote: 'The rolling, the pop, and the cheering.',
  numberOnly: 'Number only', phrasesOff: 'The caller says only the number now.', turnOn: 'Use the phrases', whoseVoice: 'Whose voice?', browserVoice: 'Browser voice (automatic)',
};

export type Text = typeof en;
export type Language = 'en' | 'fil';

const fil: Text = {
  caller: 'Bolahan', cards: 'Mga Card', tvMode: 'TV Mode', exitTv: 'Isara ang TV Mode', volume: 'Lakas', straight: 'Diretso', witty: 'Pakwela', sayIt: 'Bigkas', sayItNote: 'Ang MALALAKING TITIK ang binibigyan ng diin.',
  menu: 'Menu', settings: 'Settings', theme: 'Tema', language: 'Wika', close: 'Isara',
  ready: 'Handa na ba ang mga card ninyo?', pressSpace: 'Pindutin ang Space para sa unang bola.', tapFirst: 'Pindutin ang button para sa unang bola.', rolling: 'Ayan na, ayan na...', last5: 'Huling 5',
  board: 'Mga Natawag', draw: 'Bola Na!', reveal: 'Ilabas na!', noBalls: 'Ubos na ang bola',
  start: 'Simulan', pause: 'Sandali', resume: 'Ituloy', manual: 'Manual', auto: 'Auto-Call', custom: 'Iba pa',
  voice: 'Boses', sfx: 'Sound Effects', music: 'Tugtog', newGame: 'Bagong Laro',
  newGameConfirm: 'Magsimula ng bagong laro? Mabubura ang mga natawag na bola.',
  usePattern: 'May Pattern', freePlay: 'Free Play', freeNote: 'Walang nakatakdang pattern. Ang host ang magsasabi kung paano mananalo.',
  customPattern: 'Sariling Pattern', customHint: 'Sariling gawa ng host', customEmpty: 'I-tap ang mga kahon para gumuhit',
  tapToEdit: 'I-tap ang mga kahon para gumawa ng sarili.', clear: 'Burahin', randomize: 'Bunutin ang Pattern',
  verifyTitle: 'Bingo ba talaga?', compare: 'Ikumpara ang card sa mga natawag na numero.', enterNumbers: 'Ilagay ang mga panalong numero sa card.',
  pattern: 'Pattern', freeCentre: 'Libre na ang gitna.', example: 'Halimbawa: 5 18 47 62', add: 'Idagdag',
  notInRange: 'Hindi kasama sa 1 hanggang 75', nothingPicked: 'Wala pang napiling numero.', notYet: 'Hindi pa bingo!', notCalled: 'Hindi pa natatawag',
  tooFew: 'Natawag na lahat, pero kulang pa sa pattern.', needs: 'Kailangan', wholeLine: 'isang buong linya',
  allCalled: 'Tama! Natawag na ang lahat ng numero.', checkPlaces: 'Tingnan din sa card kung tama ang puwesto ng mga numero.',
  checkByNumber: 'I-check ang numero', back: 'Balik sa laro', confirmBingo: 'BINGO nga!',
  winner: 'May nanalo na! Congrats!', ballsCalled: 'bola ang natawag', keepPlaying: 'Tuloy pa, may 2nd prize',
  recorded: 'Zephyr (recorded na Pinoy caller)', editedNote: 'Ang mga phrase na binago mo ay babasahin ng boses ng browser.', speed: 'Bilis', testVoice: 'Subukan',
  phrases: 'Ang sinasabi sa bawat numero', phrasesNote: 'Huwag isama ang letra at numero, dahil sinasabi ito pagkatapos ng phrase. Kapag blangko, diretso numero ang tawag.',
  restoreAll: 'Ibalik lahat', restoreConfirm: 'Ibalik ang lahat ng 75 phrases sa original? Mabubura ang mga binago mo.',
  shortcuts: 'Keyboard shortcuts', keyDraw: 'Bumola, o i-pause at ituloy sa Auto-Call', keyVerify: 'I-check ang nanalo', keyBanter: 'Mga linya on o off',
  keyVoice: 'Boses on o off', keyEsc: 'Isara ang window o ang TV mode',
  eventName: 'Pangalan ng event', eventExample: 'Halimbawa: Santos Family Reunion', howMany: 'Ilang card', newCards: 'Bagong cards', print: 'I-print',
  welcome: 'Tuloy po kayo sa BINGOhan!', pickStyle: 'Paano magsasalita ang caller?', pickTheme: 'Pumili ng tema', letsPlay: 'Tara, laro na!',
  changeLater: 'Puwede mo itong palitan kahit kailan sa Settings.',
  tabGame: 'Laro', tabSound: 'Tunog', tabCaller: 'Caller', tabPhrases: 'Linya',
  howCalled: 'Paano lalabas ang bola?', manualNote: 'Ikaw ang pipindot sa bawat bola.',
  autoNote: 'Kusang lalabas ang mga bola. Nagsisimula ang bilang paglabas ng bola.', secondsBetween: 'Ilang segundo bago ang susunod na bola',
  howToWin: 'Paano mananalo?', voiceNote: 'Ang tumatawag ng linya at numero.', musicNote: 'Tumutugtog habang naglalaro.', sfxNote: 'Ang pag-ikot, paglabas ng bola, at palakpakan.',
  numberOnly: 'Numero lang', phrasesOff: 'Numero lang ang sinasabi ng caller ngayon.', turnOn: 'Gamitin ang mga linya', whoseVoice: 'Kaninong boses?', browserVoice: 'Boses ng browser (automatic)',
};

export const TEXT: Record<Language, Text> = { en, fil };

export const LanguageContext = createContext<Language>('fil');
export const useLanguage = (): Language => useContext(LanguageContext);
export const useText = (): Text => TEXT[useLanguage()];
