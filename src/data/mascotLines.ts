import type { Language } from '../lib/i18n';
import type { ThemeId } from './themes';

/** What the mascot says now and then. Keep each under about 40 letters, so it fits on a phone. */
export const MASCOT_LINES: Record<ThemeId, Record<Language, string[]>> = {
  perya: {
    fil: ['Isang bola na lang... kanina pa!', 'Libre sakay, basta may bingo!', 'Hawak sa card, iikot na tayo!'],
    en: ['Just one more ball... since earlier!', 'Free ride if you get bingo!', 'Hold on to your cards, here we go!'],
  },
  fiesta: {
    fil: ['Kain muna bago bingo!', 'Sino ang nagbalot ng lumpia?', 'Kapitbahay, may upuan pa rito!'],
    en: ['Eat first, bingo later!', 'Who took the lumpia home?', 'Neighbor, there is a seat here!'],
  },
  pasko: {
    fil: ['Ninong, nagtatago ka na naman!', 'Aguinaldo ko, nasaan na?', 'Hinay-hinay sa hamon!'],
    en: ['Ninong, are you hiding again?', 'So... where is my aguinaldo?', 'Easy on the ham!'],
  },
  birthday: {
    fil: ['Ilang taon ka na? Secret? Sige.', 'Hipan ang kandila, huwag ang card!', 'Pahaba-haba ng spaghetti!'],
    en: ['How old are you? Secret? Okay.', 'Blow the candle, not the card!', 'Long noodles, long life!'],
  },
  newyear: {
    fil: ['Talon na, baka tumangkad pa!', 'Bilog ang bola, suwerte iyan!', 'New Year, new card!'],
    en: ['Jump! You may still grow taller!', 'Round balls bring round luck!', 'New Year, new card!'],
  },
  valentine: {
    fil: ['Buti pa ang bola, tinatawag!', 'Card mo lang ang tapat sa iyo.', 'Single? Single line na lang!'],
    en: ['At least the balls get called!', 'Your card will never ghost you.', 'Single? Go for a single line!'],
  },
  halloween: {
    fil: ['Huwag lilingon... sa card ng iba!', 'Tabi-tabi po, bobola lang!', 'Mas nakakatakot ang walang bingo!'],
    en: ['No peeking... at the next card!', 'Excuse me, spirits. Just drawing!', 'Zero numbers? Now that is scary!'],
  },
  beach: {
    fil: ['Ang init! Halo-halo muna!', 'Sunblock muna bago bola!', 'Bingo muna, lubog mamaya!'],
    en: ['So hot! Halo-halo break?', 'Sunblock first, balls second!', 'Bingo now, swim later!'],
  },
  jeepney: {
    fil: ['Barya lang po sa umaga!', 'Usog-usog, kasya pa ang isa!', 'Para po! Bingo na ako!'],
    en: ['Coins only in the morning!', 'Scoot over, one more fits!', 'Stop please! I have bingo!'],
  },
  videoke: {
    fil: ['100 ang score! Sa lakas lang.', 'Isa pa! Sabi ko, isa pa!', 'Mic ko iyan, pila ka muna!'],
    en: ['Score: 100! For loudness only.', 'One more song! I said one more!', 'My mic. Please fall in line!'],
  },
  tindahan: {
    fil: ['Bawal utang ngayon. Bukas, puwede!', 'Pabili po! Isang bingo, tingi!', 'Candy na lang ang sukli, ha?'],
    en: ['No credit today. Come back tomorrow!', 'One bingo please, by the piece!', 'Is candy okay for your change?'],
  },
  kasalan: {
    fil: ['Ikaw, kailan ka ikakasal?', 'Saluhin ang bouquet, hindi ang bola!', 'Sabitan na ng pera iyan!'],
    en: ['So, when is your wedding?', 'Catch the bouquet, not the ball!', 'Pin the money, start the dance!'],
  },
  binondo: {
    fil: ['Tikoy muna, para dumikit ang suwerte!', 'Ang ampao, may laman ba?', 'Kung hei fat choi, bingo ko na!'],
    en: ['Eat tikoy so the luck sticks!', 'Is there anything in that ampao?', 'Kung hei fat choi, my turn to win!'],
  },
  classic: {
    fil: ['Huwag kukurap, baka matawag na!', 'Isa na lang ako! Pramis!', 'Hoy, gising! May bola na!'],
    en: ['Do not blink, it may be yours!', 'I only need one more! Promise!', 'Hey, wake up! Ball incoming!'],
  },
};
