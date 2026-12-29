import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { MASCOT_LINES } from '../data/mascotLines';
import type { ThemeId } from '../data/themes';
import { useLanguage } from '../lib/i18n';

const CONE = 'M256 56C300 96 400 168 452 214Q256 160 60 214C112 168 212 96 256 56Z';
const BRIM = 'M256 56C300 96 400 168 452 214Q470 238 436 240Q256 196 76 240Q42 238 60 214C112 168 212 96 256 56Z';
const HEART = 'M0 9C-17 -2 -9 -14 0 -6C9 -14 17 -2 0 9Z';
const STAR = 'M0 -14L4 -5L13.5 -4.5L6 1.5L8.5 11.5L0 6L-8.5 11.5L-6 1.5L-13.5 -4.5L-4 -5Z';
const INK = '#0d1226';
/** Points along the front edge of the salakot, from left to right. */
const EDGE = [[88, 226], [130, 215], [172, 207], [214, 202], [256, 200], [298, 202], [340, 207], [382, 215], [424, 226]] as const;

const at = (x: number, y: number, size = 1, turn = 0) => `translate(${x} ${y}) rotate(${turn}) scale(${size})`;
const spokes = (color: string, width = 7) => (
  <path d="M256 62V178M256 62Q206 120 168 190M256 62Q306 120 344 190M178 118Q256 96 334 118M120 164Q256 124 392 164" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
);
/** Tent stripes that fan out from the tip. */
const stripes = (color: string) => (
  <path d="M256 56L20 200L90 240ZM256 56L150 250L215 250ZM256 56L297 250L362 250ZM256 56L422 240L492 200Z" fill={color} />
);
const dots = (color: string, size = 11) =>
  [[256, 104], [214, 134], [298, 134], [164, 174], [232, 168], [286, 172], [348, 174], [112, 200], [400, 200]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={size} fill={color} />);
const flower = (x: number, y: number, petal: string, middle: string, size = 1) => (
  <g transform={at(x, y, size)}>
    {[0, 72, 144, 216, 288].map((turn) => <ellipse key={turn} cy="-17" rx="12" ry="17" fill={petal} stroke="#0003" transform={`rotate(${turn})`} />)}
    <circle r="9" fill={middle} />
  </g>
);

const eyes = (
  <g className="mascot-blink">
    <g fill={INK}><ellipse cx="216" cy="292" rx="16" ry="22" /><ellipse cx="296" cy="292" rx="16" ry="22" /></g>
    <g fill="#fff"><circle cx="222" cy="284" r="6" /><circle cx="302" cy="284" r="6" /></g>
  </g>
);
const smile = (
  <>
    <path d="M196 334H316A60 60 0 0 1 196 334Z" fill={INK} />
    <path d="M226 384a42 30 0 0 1 60 0a60 60 0 0 1-60 0z" fill="#ff4fa3" />
  </>
);

interface Outfit {
  /** The salakot, and its shaded edge. */
  hat: string;
  edge: string;
  /** Painted on the salakot, and cut to its shape. */
  pattern?: ReactNode;
  /** On the tip. */
  top: ReactNode;
  eyes?: ReactNode;
  mouth?: ReactNode;
  /** Hanging from the salakot, or held. Drawn last. */
  extra?: ReactNode;
  /** Drawn behind the ball. */
  behind?: ReactNode;
}

const OUTFITS: Record<ThemeId, Outfit> = {
  classic: { hat: '#c98240', edge: '#a8642a', pattern: spokes('#8a4d1c'), top: <circle cx="256" cy="54" r="17" fill="#c8102e" /> },
  // A circus tent with light bulbs
  perya: {
    hat: '#fff4e0', edge: '#ffc93c', pattern: stripes('#ff4fa3'),
    top: <path className="mascot-flap" d="M256 60V6L306 20L256 36" fill="#35d3f2" stroke="#35d3f2" strokeWidth="8" strokeLinejoin="round" />,
    extra: EDGE.map(([x, y], i) => <circle key={x} className="twinkle" style={{ animationDelay: `${(i % 3) * 0.6}s` }} cx={x} cy={y + 6} r="11" fill={['#35d3f2', '#4fe08a', '#ff4fa3'][i % 3]} stroke={INK} strokeWidth="3" />),
  },
  // Banderitas around the edge, and a stick of barbecue
  fiesta: {
    hat: '#ffd447', edge: '#e39a1c', pattern: spokes('#d3202f', 10), top: flower(256, 48, '#d3202f', '#ffd447', 1.1),
    extra: <>{EDGE.slice(0, -1).map(([x, y], i) => <path key={x} className="sway" d={`M${x} ${y + 6}L${EDGE[i + 1][0]} ${EDGE[i + 1][1] + 6}L${x + 21} ${y + 46}Z`} fill={['#d3202f', '#1f46c2', '#0b7a40', '#c2257f'][i % 4]} />)}<g className="mascot-flap"><path d="M398 474L398 322" stroke="#e8c987" strokeWidth="9" strokeLinecap="round" />{[346, 380, 414].map((y, i) => <rect key={y} x="374" y={y - 15} width="48" height="30" rx="11" fill={i % 2 ? '#c4552a' : '#8a3414'} stroke="#5a1f0a" strokeWidth="4" />)}</g></>,
  },
  // Santa's salakot, with a parol on top
  pasko: {
    hat: '#d9304a', edge: '#ffffff',
    top: <g transform="translate(256 42)"><g className="mascot-flap"><circle r="32" fill="none" stroke="#f0bf4c" strokeWidth="6" /><path d={STAR} transform="scale(2)" fill="#f0bf4c" /><circle className="twinkle" r="8" fill="#fff" /></g></g>,
    extra: <><path d="M72 230Q256 180 440 230" fill="none" stroke="#fff" strokeWidth="34" strokeLinecap="round" /><path d="M72 230Q256 180 440 230" fill="none" stroke="#dfe7ee" strokeWidth="34" strokeLinecap="round" strokeDasharray="1 32" /><path d="M150 348Q256 480 362 348Q320 388 256 386Q192 388 150 348Z" fill="#fff" stroke="#dfe7ee" strokeWidth="5" /></>,
  },
  // Sprinkles, a candle, and icing
  birthday: {
    hat: '#7fd6f5', edge: '#ff7ab0',
    pattern: ['#ff3d77', '#ffb800', '#6a28d9', '#12a878', '#fff', '#ff3d77', '#6a28d9', '#ffb800', '#12a878'].map((color, i) => <rect key={i} x="-13" y="-5" width="26" height="10" rx="5" fill={color} transform={at([256, 214, 298, 164, 232, 286, 348, 112, 400][i], [110, 138, 134, 178, 170, 176, 176, 200, 202][i], 1, i * 47)} />),
    top: <><rect x="246" y="22" width="20" height="44" rx="4" fill="#fff" stroke="#ff3d77" strokeWidth="5" strokeDasharray="8 7" /><path className="mascot-flap" d="M256 22Q236 6 256 -18Q276 6 256 22Z" fill="#ffb800" /></>,
    extra: <path d="M66 224Q256 170 446 224Q448 262 424 262Q406 262 404 234Q384 222 376 232Q374 256 356 256Q338 256 338 222Q300 208 296 222Q294 246 276 246Q258 246 258 212Q220 208 214 218Q212 254 194 254Q176 254 176 222Q140 218 136 232Q132 270 112 268Q92 266 94 236Q66 250 66 224Z" fill="#ff7ab0" />,
  },
  // Lucky polka dots, and a torotot
  newyear: {
    hat: '#1d1b22', edge: '#e8c15a', pattern: dots('#e8c15a', 14), top: <path className="twinkle" d={STAR} transform={at(256, 42, 2.1)} fill="#e8c15a" />,
    mouth: <><circle cx="256" cy="352" r="20" fill={INK} /><g className="mascot-toot"><path d="M250 344L396 300V412L250 364Z" fill="#e8c15a" stroke="#8a6a1c" strokeWidth="5" strokeLinejoin="round" /><path d="M300 330V376M346 316V392" stroke="#d3202f" strokeWidth="13" /></g></>,
  },
  // Heart eyes
  valentine: {
    hat: '#ff9dbb', edge: '#d11149', pattern: [[256, 116, 1.8], [190, 160, 2], [322, 160, 2], [256, 176, 1.6], [122, 196, 1.4], [390, 196, 1.4]].map(([x, y, size]) => <path key={x + y} d={HEART} transform={at(x, y, size)} fill="#fff" />),
    top: <path className="mascot-pulse" d={HEART} transform={at(256, 44, 3)} fill="#d11149" />,
    eyes: <g fill="#d11149"><path className="mascot-pulse" d={HEART} transform={at(214, 294, 2.5)} /><path className="mascot-pulse" d={HEART} transform={at(298, 294, 2.5)} /></g>,
    behind: <g className="mascot-flap"><path d="M30 412L470 330" stroke="#7a1650" strokeWidth="10" strokeLinecap="round" /><path d="M470 330l-42 -12l16 48z" fill="#7a1650" /><path d="M30 412l6 -34M52 408l6 -34" stroke="#7a1650" strokeWidth="9" strokeLinecap="round" /></g>,
  },
  // A patched witch's salakot, and vampire teeth
  halloween: {
    hat: '#4a2a78', edge: '#2b1650', pattern: <><path d="M140 150l54 -18l16 40l-54 20z" fill="#ff8a1f" /><path d="M136 160l14 -4M148 184l14 -5M184 128l4 14M206 160l-14 5" stroke="#ffe27a" strokeWidth="5" /><path d="M300 90Q330 110 330 140M330 110Q360 120 380 170" stroke="#8ee53f" strokeWidth="6" fill="none" /></>,
    top: <path d="M236 74Q246 30 296 22Q330 20 336 40Q304 34 282 74Z" fill="#4a2a78" stroke="#2b1650" strokeWidth="5" />,
    mouth: <>{smile}<path d="M206 334h26l-13 28zM280 334h26l-13 28z" fill="#fff" /></>,
    extra: <g className="mascot-dangle"><path d="M404 226V300" stroke="#fff" strokeWidth="3" /><circle cx="404" cy="312" r="16" fill={INK} /><path d="M390 304l-14 -8M390 314h-16M392 322l-12 10M418 304l14 -8M418 314h16M416 322l12 10" stroke={INK} strokeWidth="5" strokeLinecap="round" /><circle cx="399" cy="310" r="3" fill="#8ee53f" /><circle cx="409" cy="310" r="3" fill="#8ee53f" /></g>,
  },
  // Shades and a gumamela
  beach: {
    hat: '#f0d48c', edge: '#cda253', pattern: spokes('#cda253', 6), top: <circle cx="256" cy="54" r="15" fill="#cf3a22" />,
    eyes: <g fill={INK}><path d="M160 270H352V282H346Q344 324 304 324Q266 324 262 288H250Q246 324 208 324Q168 324 166 282H160Z" /><path d="M184 284l22 26M284 284l22 26" stroke="#5fd6d6" strokeWidth="9" strokeLinecap="round" /></g>,
    extra: <>{flower(374, 196, '#ff4f6d', '#ffd447', 1.7)}<g transform="rotate(16 352 420)"><path d="M322 380H386L374 448H334Z" fill="#a8642a" /><ellipse cx="354" cy="380" rx="32" ry="11" fill="#fff6e0" /><path d="M362 380L380 332" stroke="#cf3a22" strokeWidth="8" strokeLinecap="round" /></g></>,
  },
  // Chrome, side mirrors, headlights, and a coin for the fare
  jeepney: {
    hat: '#dfe6ec', edge: '#8795a3', pattern: <><path d="M60 208Q256 146 452 208" stroke="#c4161c" strokeWidth="18" fill="none" /><path d="M90 180Q256 122 422 180" stroke="#ffcf1a" strokeWidth="13" fill="none" /><path d="M130 146Q256 104 382 146" stroke="#1545b5" strokeWidth="13" fill="none" /></>,
    top: <><path d="M222 66Q230 30 250 34L290 22Q286 50 262 56L296 66Z" fill="#aab6c1" stroke="#101820" strokeWidth="5" strokeLinejoin="round" /></>,
    extra: <>{[[74, 236], [438, 236]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="27" fill="#1545b5" stroke="#101820" strokeWidth="5" /><circle className="twinkle" cx={x} cy={y} r="16" fill="#fff6c2" /></g>)}<g className="mascot-flap"><circle cx="394" cy="404" r="32" fill="#ffcf1a" stroke="#a87b1c" strokeWidth="6" /><path d="M386 424V386H398a11 11 0 0 1 0 22H386M378 392H414M378 402H414" stroke="#7a5510" strokeWidth="5" fill="none" /></g></>,
  },
  // Headphones and a mic
  videoke: {
    hat: '#2f45ff', edge: '#0a1690', pattern: <>{dots('#3df5ff', 8)}<path d="M120 164Q256 124 392 164" stroke="#ff6ad5" strokeWidth="9" fill="none" /></>,
    top: <><circle cx="256" cy="44" r="29" fill="#cfd6ff" stroke="#fff" strokeWidth="4" /><path className="twinkle" d="M228 44H284M256 16V72M236 26Q256 40 276 26M236 62Q256 48 276 62" stroke="#5a74ff" strokeWidth="4" fill="none" /></>,
    extra: <>{[[88, 306], [424, 306]].map(([x, y]) => <rect key={x} x={x - 20} y={y - 42} width="40" height="84" rx="19" fill="#ff6ad5" stroke="#0a1690" strokeWidth="6" />)}<g className="mascot-flap"><path d="M320 392L352 380L400 470L376 482Z" fill="#cfd6ff" stroke="#0a1690" strokeWidth="5" /><circle cx="322" cy="374" r="33" fill="#7a86d9" stroke="#0a1690" strokeWidth="6" /><path d="M296 366L342 352M294 384L350 366M306 400L352 386" stroke="#fff" strokeWidth="4" /></g></>,
  },
  // A bottle cap on top, and sachets for sale
  tindahan: {
    hat: '#c9a06a', edge: '#8a5a2b', pattern: spokes('#8a5a2b'),
    top: <path d="M222 66L228 36L240 42L250 32L262 32L272 42L284 36L290 66Z" fill="#c5281c" stroke="#7a1810" strokeWidth="5" strokeLinejoin="round" />,
    extra: [[92, '#c5281c'], [140, '#1b6b3a'], [372, '#1d5fae'], [420, '#f2a900']].map(([x, color], i) => <g key={x} className="sway" style={{ animationDelay: `${i * 0.4}s` }}><path d={`M${x} 226v18`} stroke="#5a3a1c" strokeWidth="4" /><path d={`M${Number(x) - 21} 244h42v62h-42z`} fill={String(color)} stroke="#fff6e0" strokeWidth="4" strokeDasharray="5 4" /><circle cx={x} cy="275" r="11" fill="#fff6e0" /></g>),
  },
  // A veil and flowers
  kasalan: {
    hat: '#fffdf8', edge: '#dccb95', pattern: spokes('#e6d9b0', 6), top: flower(256, 50, '#ffffff', '#d9a93a', 1.3),
    behind: <path className="mascot-flap" d="M70 216Q0 340 20 476Q130 440 256 462Q382 440 492 476Q512 340 442 216Z" fill="#ffffff" stroke="#dccb95" strokeWidth="5" opacity="0.9" />,
    extra: <>{[[120, 214], [178, 202], [334, 202], [392, 214]].map(([x, y]) => <g key={x}>{flower(x, y, '#ffd9e2', '#d9a93a', 0.95)}</g>)}{flower(256, 200, '#ffffff', '#d9a93a', 1.25)}</>,
  },
  // Gold trim, tassels, and an ampao
  binondo: {
    hat: '#d32a24', edge: '#ffcf4a', pattern: <path d="M150 172a28 28 0 0 1 56 0M228 156a28 28 0 0 1 56 0M306 172a28 28 0 0 1 56 0M190 128a28 28 0 0 1 56 0M266 128a28 28 0 0 1 56 0" fill="none" stroke="#ffcf4a" strokeWidth="7" />,
    top: <><circle cx="256" cy="46" r="21" fill="#ffcf4a" /><path className="mascot-flap" d="M256 26Q250 0 270 -8M256 26Q276 6 292 8" stroke="#2fc895" strokeWidth="8" strokeLinecap="round" fill="none" /></>,
    extra: <>{[84, 428].map((x) => <g key={x} className="sway"><path d={`M${x} 232V262`} stroke="#ffcf4a" strokeWidth="6" /><circle cx={x} cy="266" r="11" fill="#2fc895" /><path d={`M${x - 10} 274h20l5 52h-30z`} fill="#ffcf4a" /></g>)}<g className="mascot-flap"><rect x="338" y="366" width="66" height="92" rx="8" fill="#d32a24" stroke="#ffcf4a" strokeWidth="6" transform="rotate(12 370 410)" /><circle cx="370" cy="410" r="15" fill="#ffcf4a" /></g></>,
  },
};

/** The BINGOhan ball, dressed for the theme. */
export function MascotArt({ theme, className = '' }: { theme: ThemeId; className?: string }) {
  const clip = useId();
  const outfit = OUTFITS[theme];
  return (
    <svg viewBox="4 -24 504 516" className={`overflow-visible ${className}`} aria-hidden="true">
      {outfit.behind}
      <circle cx="256" cy="304" r="164" fill="#ff4fa3" />
      <path d="M92 304a164 164 0 0 0 328 0a164 134 0 0 1-328 0z" fill="#d92c80" />
      <circle cx="256" cy="312" r="112" fill="#fff" />
      <g fill="#ffb3d6"><circle cx="180" cy="326" r="14" /><circle cx="332" cy="326" r="14" /></g>
      {outfit.eyes ?? eyes}
      {outfit.mouth ?? smile}
      <g className="mascot-hat">
        <clipPath id={clip}><path d={CONE} /></clipPath>
        <path d={BRIM} fill={outfit.edge} />
        <path d={CONE} fill={outfit.hat} />
        <g clipPath={`url(#${clip})`}>{outfit.pattern}</g>
        {outfit.top}
      </g>
      {outfit.extra}
    </svg>
  );
}

const MOVES = ['hop', 'wiggle', 'spin', 'tip', 'peek'] as const;
type Move = (typeof MOVES)[number];
const MOVE_MS = 1400;
const LINE_MS = 4500;
const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: readonly T[], not?: T | null): T => {
  const others = list.filter((item) => item !== not);
  return others[Math.floor(Math.random() * others.length)];
};

interface Props {
  theme: ThemeId;
  /** A ball is being drawn: it bounces along, and keeps quiet. */
  busy: boolean;
  className?: string;
}

/** Moves every few seconds, and says something funny now and then. Tap it for another line. */
export function Mascot({ theme, busy, className = '' }: Props) {
  const language = useLanguage();
  const [move, setMove] = useState<Move | null>(null);
  const [line, setLine] = useState<number | null>(null);
  const last = useRef<number | null>(null);

  const talk = () => {
    const next = pick(MASCOT_LINES[theme][language].map((_, i) => i), last.current);
    last.current = next;
    setLine(next);
    setMove('hop');
  };

  useEffect(() => {
    if (!move) return;
    const timer = setTimeout(() => setMove(null), MOVE_MS);
    return () => clearTimeout(timer);
  }, [move]);
  useEffect(() => {
    if (line === null) return;
    const timer = setTimeout(() => setLine(null), LINE_MS);
    return () => clearTimeout(timer);
  }, [line]);
  useEffect(() => {
    setLine(null);
    if (busy) return;
    let timer: ReturnType<typeof setTimeout>;
    let turns = 0;
    const next = () => {
      timer = setTimeout(() => {
        // Every third time it also talks.
        if (++turns % 3 === 0) talk();
        else setMove(pick(MOVES));
        next();
      }, between(6000, 11000));
    };
    next();
    return () => clearTimeout(timer);
  }, [busy, theme, language]);

  return (
    <span className={`no-print relative ${className}`}>
      <button type="button" tabIndex={-1} aria-hidden="true" className={`block size-full ${busy ? 'mascot-busy' : move ? `mascot-${move}` : ''}`} onClick={talk}>
        <MascotArt theme={theme} className="size-full" />
      </button>
      {line !== null && !busy && (
        <span className="mascot-says anim-rise" aria-hidden="true">{MASCOT_LINES[theme][language][line]}</span>
      )}
    </span>
  );
}
