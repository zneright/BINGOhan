/**
 * How to say each phrase in `pinoyCallouts.ts`. Capital letters are stressed,
 * and ' is a short catch in the throat.
 *
 * Every stress was checked in two dictionaries: diksiyonaryo.ph (the UP Diksiyonaryong Filipino)
 * and Wiktionary. Where they differ, this uses a stress that both accept. Forms with no entry,
 * such as "nakaluhod", follow their root word. No dictionary has Bestre, Gudoy, Sixto, or Tentay,
 * so those are a best guess, and the host picked Tapwe by ear.
 * samples/pronunciation.html lists every word with its source.
 */
export const PRONUNCIATION: Readonly<Record<number, string>> = {
  // B
  1: 'u-NAT', 2: 'na-ka-lu-HOD', 3: 'BES-tre', 4: 'ba-POR', 5: 'pam-bi-LI nang PU-to',
  6: 'SEK-si', 7: 'LA-ki SE-ven', 8: 'pi-li-PIT', 9: 'ba-BA-e', 10: 'bi-TIN',
  11: 'U-hog', 12: 'i-SANG do-SE-na', 13: 'HU-das', 14: "A-raw nang ma-NGA PU-so'", 15: 'su-WEL-do',
  // I
  16: 'swit siks-TIN', 17: 'DAN-sing KWIN', 18: 'de-BU', 19: 'E-bat a-DAN', 20: "bin-TI'",
  21: "bi-NA-ta'", 22: 'da-la-WANG na-ka-lu-HOD', 23: 'ma-NOK', 24: 'BIS-pe-ras', 25: 'pas-KO',
  26: 'ta-POS na ang pas-KO', 27: 'DO-bol BLEYD', 28: "ba-HA'", 29: 'pa-TAY', 30: 'tren',
  // N
  31: 'ma-ba-IT', 32: 'kum-PLE-to ang NGI-pin', 33: 'e-DAD ni he-SUS', 34: 'trak', 35: 'ma-YA-man',
  36: 'hap-LAS', 37: 'HWE-teng', 38: 'may lag-NAT', 39: "ba-BA-eng ga-LA'", 40: "bu-WA' nang ni-YOG",
  41: 'ban-DE-rang ka-POS', 42: 'pa-A', 43: 'kwa-RES-ma', 44: 'ga-MOT sa u-BO', 45: 'pu-mu-pu-TOK',
  // G
  46: 'ma-hin-HIN', 47: 'ma-LA-pit nang mag-sing-KWEN-ta', 48: 'ku-LOT', 49: 'i-SA na LANG, sing-KWEN-ta na', 50: 'TAP-we',
  51: 'ti-YAN', 52: 'GU-doy', 53: 'lam-PAS sing-KWEN-ta', 54: 'HAY-wey', 55: 'sar-DI-nas',
  56: 'pa-U-tang', 57: 'dal-da-LE-ra', 58: 'ka-BAN', 59: 'ma-LA-pit nang mag-SIN-yor', 60: 'bun-TIS',
  // O
  61: 'BA-gong SIN-yor', 62: 'SIKS-to', 63: 'sas-TRE', 64: "dam-bu-HA-la'", 65: 'an-YE-ho',
  66: 'sik-SIK', 67: "PO-gi'", 68: 'hom a-PLA-yan-ses', 69: 'ba-lik-TA-ran', 70: 'kal-BO',
  71: 'i-SA ang bu-HOK', 72: 'TSIS-mis', 73: 'TEN-tay pa-TIS', 74: 'PLAN-tsa', 75: "ma-tan-DA'",
};

/** Spellings the recorder reads more reliably. Used by tools/make_voices.py only. */
export const SPOKEN_AS: Readonly<Record<number, string>> = {
  19: 'Ebat Adan',
  27: 'Dobol bleyd',
  37: 'Huweteng',
  50: 'Tápwe',
  65: 'Anyeho',
};
