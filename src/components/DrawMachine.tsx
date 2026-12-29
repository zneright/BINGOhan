import type { ReactNode } from 'react';
import type { ThemeId } from '../data/themes';

const BALLS: [x: number, y: number, letter: string][] = [
  [62, 118, 'B'], [84, 132, 'I'], [108, 134, 'N'], [131, 122, 'G'], [72, 96, 'O'],
  [96, 112, 'B'], [120, 102, 'I'], [142, 98, 'O'], [100, 88, 'G'],
];
const HEART = 'M100 168 C10 110 28 34 74 34 C92 34 100 48 100 56 C100 48 108 34 126 34 C172 34 190 110 100 168 Z';
const STAR = 'M100 18 L122 74 L182 78 L136 116 L151 174 L100 142 L49 174 L64 116 L18 78 L78 74 Z';

function MiniBalls() {
  return BALLS.map(([x, y, letter], i) => (
    <g key={i} data-letter={letter}>
      <circle cx={x} cy={y} r="14" fill="var(--ball)" />
      <circle cx={x} cy={y} r="8" fill="#fff" />
    </g>
  ));
}

/** The wire cage of a real bingo hall. */
const tambiolo = (
  <>
    <path d="M100 92 L52 190 M100 92 L148 190 M38 190 H162" stroke="var(--accent)" strokeWidth="9" strokeLinecap="round" fill="none" />
    <g className="machine-spin">
      <circle cx="100" cy="92" r="78" fill="var(--well)" />
      <MiniBalls />
      <g fill="none" stroke="var(--ink)" strokeWidth="2.500" opacity="0.75">
        <circle cx="100" cy="92" r="78" strokeWidth="5" />
        <ellipse cx="100" cy="92" rx="48" ry="78" />
        <ellipse cx="100" cy="92" rx="16" ry="78" />
        <ellipse cx="100" cy="92" rx="78" ry="42" />
        <path d="M22 92 H178" />
      </g>
    </g>
    <circle cx="100" cy="92" r="9" fill="var(--pop)" />
  </>
);

/** What the ball comes out of, one for each theme. */
const MACHINES: Record<ThemeId, ReactNode> = {
  classic: tambiolo,
  // A Ferris wheel whose cabins are bingo balls
  perya: (
    <>
      <path d="M100 95 L55 192 M100 95 L145 192 M38 192 H162" stroke="var(--accent)" strokeWidth="8" strokeLinecap="round" fill="none" />
      <g className="machine-spin">
        <circle cx="100" cy="95" r="68" fill="none" stroke="#35d3f2" strokeWidth="5" />
        <circle cx="100" cy="95" r="40" fill="none" stroke="#ff5fab" strokeWidth="3" />
        {['B', 'I', 'N', 'G', 'O', 'B', 'I', 'O'].map((letter, i) => (
          <g key={i} data-letter={letter} transform={`rotate(${i * 45} 100 95)`}>
            <path d="M100 95 V27" stroke="#8d98d8" strokeWidth="2.500" />
            <circle cx="100" cy="25" r="16" fill="var(--ball)" />
            <circle cx="100" cy="25" r="8" fill="#fff" />
          </g>
        ))}
      </g>
      <circle cx="100" cy="95" r="11" fill="var(--accent)" />
    </>
  ),
  // Pukpok-palayok
  fiesta: (
    <>
      <path d="M10 14 Q100 30 190 14" fill="none" stroke="#7a4a1c" strokeWidth="6" strokeLinecap="round" />
      <g className="machine-swing">
        <path d="M100 22 L66 70 M100 22 L134 70" stroke="#7a4a1c" strokeWidth="4" />
        <path d="M62 66 H138 L132 84 C176 100 176 176 100 182 C24 176 24 100 68 84 Z" fill="#b5562a" />
        <path d="M34 122 Q100 146 166 122 L165 142 Q100 166 35 142 Z" fill="#ffd447" />
        {[50, 75, 100, 125, 150].map((x, i) => (
          <circle key={x} cx={x} cy={136 + (i % 2 ? 3 : 0) + (i === 2 ? 6 : 0)} r="6" fill={i % 2 ? '#1f46c2' : '#d3202f'} />
        ))}
        <rect x="58" y="60" width="84" height="13" rx="6" fill="#8f3f1b" />
      </g>
    </>
  ),
  // Parol
  pasko: (
    <>
      <path d="M100 0 V18" stroke="var(--accent)" strokeWidth="4" />
      <g className="machine-swing">
        <circle cx="100" cy="100" r="82" fill="none" stroke="var(--accent)" strokeWidth="5" />
        <circle className="twinkle" cx="100" cy="100" r="82" fill="none" stroke="#fdf5df" strokeWidth="7" strokeLinecap="round" strokeDasharray="0.1 25.700" />
        <path d="M52 168 L38 198 M60 173 L56 200 M148 168 L162 198 M140 173 L144 200" stroke="#d9304a" strokeWidth="5" strokeLinecap="round" />
        <g className="machine-spin-slow">
          <path d={STAR} fill="#d9304a" stroke="var(--accent)" strokeWidth="5" strokeLinejoin="round" />
          <circle cx="100" cy="102" r="26" fill="var(--accent)" />
          <circle cx="100" cy="102" r="15" fill="#fdf5df" />
        </g>
      </g>
    </>
  ),
  // A shaking gift
  birthday: (
    <g className="machine-shake">
      <rect x="34" y="88" width="132" height="98" rx="10" fill="#ff3d77" />
      <rect x="24" y="66" width="152" height="34" rx="10" fill="#d81b5c" />
      <rect x="88" y="66" width="24" height="120" fill="#ffd447" />
      <path d="M100 66 C60 60 44 20 72 18 C94 18 100 48 100 66 C100 48 106 18 128 18 C156 20 140 60 100 66 Z" fill="none" stroke="#ffd447" strokeWidth="12" strokeLinejoin="round" />
      {[[56, 124], [66, 160], [138, 118], [146, 158]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill="#fff" />)}
    </g>
  ),
  // A clock about to strike twelve
  newyear: (
    <>
      <circle cx="100" cy="100" r="90" fill="var(--well)" stroke="var(--accent)" strokeWidth="6" />
      <circle cx="100" cy="100" r="78" fill="none" stroke="var(--accent)" strokeWidth="1.500" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={i % 3 ? 'M100 26 V36' : 'M100 24 V44'} stroke="var(--accent)" strokeWidth={i % 3 ? 3 : 7} transform={`rotate(${i * 30} 100 100)`} />
      ))}
      <path d="M100 100 L82 54" stroke="var(--pop)" strokeWidth="8" strokeLinecap="round" />
      <path className="machine-spin" d="M100 112 V34" stroke="#ff9ab0" strokeWidth="5" strokeLinecap="round" />
      <circle cx="100" cy="100" r="8" fill="var(--accent)" />
    </>
  ),
  valentine: (
    <g className="machine-beat">
      <path d={HEART} fill="#d11149" />
      <path d="M56 62 C46 70 44 86 50 98" stroke="#fff" strokeWidth="9" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M2 150 L70 104 M198 46 L142 84" stroke="#7a1650" strokeWidth="6" strokeLinecap="round" />
      <path d="M198 46 l-22 2 l12 18 z M2 150 l4 -16 M2 150 l16 2" stroke="#7a1650" strokeWidth="5" fill="#7a1650" strokeLinejoin="round" />
    </g>
  ),
  // A beach ball on the sand
  beach: (
    <>
      <ellipse cx="100" cy="184" rx="94" ry="14" fill="#e8c987" />
      <g className="machine-spin">
        <circle cx="100" cy="95" r="80" fill="#ffffff" />
        {['var(--ball-i)', 'var(--ball-b)', 'var(--ball-g)'].map((color, i) => (
          <path key={color} d="M100 95 Q80 45 100 15 A80 80 0 0 1 169.300 55 Q130 60 100 95" fill={color} transform={`rotate(${i * 120} 100 95)`} />
        ))}
        <circle cx="100" cy="95" r="80" fill="none" stroke="var(--ink)" strokeWidth="3" />
        <circle cx="100" cy="95" r="11" fill="#fff" stroke="var(--ink)" strokeWidth="3" />
      </g>
    </>
  ),
  // The King of the Road, seen from the front
  jeepney: (
    <g className="machine-shake">
      <rect x="28" y="160" width="28" height="34" rx="6" fill="#101820" />
      <rect x="144" y="160" width="28" height="34" rx="6" fill="#101820" />
      <path d="M36 34 H164 L172 100 H28 Z" fill="#c4161c" stroke="#101820" strokeWidth="4" />
      <rect x="30" y="10" width="140" height="28" rx="6" fill="#ffcf1a" stroke="#101820" strokeWidth="4" />
      <text x="100" y="31" textAnchor="middle" fontSize="20" fontFamily="var(--display)" fill="#101820">BINGO</text>
      <path d="M44 46 H96 V88 H38 Z M104 46 H156 L162 88 H104 Z" fill="#cfeeff" stroke="#101820" strokeWidth="3" />
      <rect x="22" y="98" width="156" height="66" rx="10" fill="#e6ecf1" stroke="#101820" strokeWidth="4" />
      {[74, 84, 94, 104, 114, 124].map((x) => <path key={x} d={`M${x} 108 V150`} stroke="#101820" strokeWidth="4" />)}
      {[46, 154].map((x) => (
        <g key={x}>
          <circle cx={x} cy="128" r="17" fill="#1545b5" stroke="#101820" strokeWidth="3" />
          <circle className="twinkle" cx={x} cy="128" r="11" fill="#fff6c2" />
        </g>
      ))}
      <rect x="14" y="160" width="172" height="13" rx="6" fill="#aab6c1" stroke="#101820" strokeWidth="3" />
      {['B', 'I', 'N', 'G', 'O'].map((letter, i) => <circle key={letter} data-letter={letter} cx={60 + i * 20} cy="166" r="5" fill="var(--ball)" />)}
    </g>
  ),
  // The machine, with a mic beside it
  videoke: (
    <g className="machine-shake">
      <rect x="16" y="18" width="142" height="112" rx="12" fill="#10104a" stroke="#3df5ff" strokeWidth="5" />
      <rect x="28" y="30" width="118" height="88" rx="5" fill="#1238ff" />
      <text x="87" y="70" textAnchor="middle" fontSize="28" fontFamily="var(--display)" fill="#ffe600">BINGO</text>
      <path d="M42 88 H132" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
      <path className="twinkle" d="M42 88 H92" stroke="#ff5ad1" strokeWidth="6" strokeLinecap="round" />
      <path d="M52 104 H122" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
      <rect x="24" y="136" width="126" height="56" rx="8" fill="#10104a" stroke="#ff5ad1" strokeWidth="5" />
      {[56, 118].map((x) => <g key={x}><circle cx={x} cy="164" r="19" fill="#2a2a8a" stroke="#3df5ff" strokeWidth="3" /><circle className="twinkle" cx={x} cy="164" r="7" fill="#ffe600" /></g>)}
      <g transform="translate(-8 0) rotate(14 176 110)">
        <path d="M168 112 H186 L182 176 H172 Z" fill="#cfd6ff" />
        <circle cx="177" cy="96" r="19" fill="#7a86d9" stroke="#fff" strokeWidth="3" />
        <path d="M160 96 H194 M163 87 H191 M163 105 H191" stroke="#fff" strokeWidth="2" />
      </g>
    </g>
  ),
  // A garapon of candies
  tindahan: (
    <g className="machine-shake">
      <path d="M50 46 H150 C184 62 180 188 156 192 H44 C20 188 16 62 50 46 Z" fill="#eefaff" stroke="#5a3a1c" strokeWidth="4" />
      {[[52, 172, 'B'], [82, 174, 'I'], [112, 172, 'N'], [142, 170, 'G'], [46, 144, 'O'], [74, 146, 'G'], [104, 144, 'B'], [134, 142, 'O'], [156, 148, 'I'], [60, 118, 'N'], [92, 118, 'O'], [124, 116, 'I']].map(([x, y, letter], i) => (
        <g key={i} data-letter={letter} transform={`translate(${x} ${y}) rotate(${i * 37})`}>
          <path d="M-11 0 L-20 -7 V7 Z M11 0 L20 -7 V7 Z" fill="var(--ball)" opacity="0.7" />
          <circle r="13" fill="var(--ball)" />
          <circle r="6" fill="#fff" />
        </g>
      ))}
      <path d="M42 70 C34 100 34 140 42 164" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none" />
      <rect x="42" y="16" width="116" height="34" rx="8" fill="#d62d20" stroke="#5a3a1c" strokeWidth="4" />
      {[62, 82, 100, 118, 138].map((x) => <path key={x} d={`M${x} 22 V44`} stroke="#fff6e0" strokeWidth="3" />)}
    </g>
  ),
  // Two wedding bells under a ribbon
  kasalan: (
    <>
      {[[64, 14], [136, -14]].map(([x, turn], i) => (
        <g key={x} transform={`rotate(${turn} 100 20)`}>
          <g className="machine-swing" style={{ animationDelay: `${i * -1.3}s` }}>
            <path d="M100 24 C70 24 72 74 66 112 C62 134 48 142 46 154 H154 C152 142 138 134 134 112 C128 74 130 24 100 24 Z" fill={i ? '#e3bd5c' : '#f0d27c'} stroke="#8a6212" strokeWidth="4" />
            <circle cx="100" cy="164" r="13" fill="#8a6212" />
            <path d="M80 60 C78 84 76 104 70 126" stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.8" />
          </g>
        </g>
      ))}
      <path d="M100 26 C70 -4 40 4 46 24 C50 42 82 36 100 26 C130 -4 160 4 154 24 C150 42 118 36 100 26 Z M96 30 L74 66 M104 30 L126 66" fill="#fffdf8" stroke="#4f6b52" strokeWidth="5" strokeLinejoin="round" />
    </>
  ),
  // A dancing lion
  binondo: (
    <g className="machine-shake">
      <circle cx="38" cy="58" r="20" fill="#ffcf4a" /><circle cx="162" cy="58" r="20" fill="#ffcf4a" />
      <circle cx="38" cy="58" r="10" fill="#e8232c" /><circle cx="162" cy="58" r="10" fill="#e8232c" />
      <path d="M100 16 C168 16 184 74 174 124 C168 158 142 164 100 164 C58 164 32 158 26 124 C16 74 32 16 100 16 Z" fill="#e8232c" stroke="#ffcf4a" strokeWidth="6" />
      <path d="M100 6 L112 34 L100 48 L88 34 Z" fill="#12a074" stroke="#ffcf4a" strokeWidth="4" />
      {[64, 136].map((x) => (
        <g key={x}>
          <path d={`M${x - 28} 62 Q${x} 34 ${x + 28} 62`} stroke="#fff" strokeWidth="11" strokeLinecap="round" fill="none" />
          <circle cx={x} cy="82" r="21" fill="#fff" stroke="#ffcf4a" strokeWidth="4" />
          <circle cx={x} cy="85" r="10" fill="#1a0406" />
          <circle cx={x + 4} cy="81" r="3.500" fill="#fff" />
        </g>
      ))}
      <ellipse cx="100" cy="112" rx="19" ry="13" fill="#ffcf4a" />
      <path d="M36 128 Q100 146 164 128 Q162 180 100 184 Q38 180 36 128 Z" fill="#5a070c" stroke="#ffcf4a" strokeWidth="5" />
      <path d="M58 136 l8 13 l9 -11 l9 13 l8 -12 l8 12 l8 -12 l8 12 l9 -13 l9 11 l8 -13" fill="#fff" />
      <path d="M58 180 Q100 200 142 180" stroke="#fff" strokeWidth="12" strokeLinecap="round" fill="none" />
    </g>
  ),
  // A bubbling cauldron
  halloween: (
    <>
      <path d="M70 186 L58 198 M130 186 L142 198" stroke="#0c0714" strokeWidth="12" strokeLinecap="round" />
      <g className="machine-shake">
        <circle className="twinkle" cx="72" cy="44" r="12" fill="#8ee53f" />
        <circle className="twinkle" style={{ animationDelay: '0.5s' }} cx="106" cy="26" r="8" fill="#8ee53f" />
        <circle className="twinkle" style={{ animationDelay: '1s' }} cx="132" cy="50" r="15" fill="#8ee53f" />
        <path d="M34 84 C10 150 50 192 100 192 C150 192 190 150 166 84 Z" fill="#0c0714" stroke="#66458f" strokeWidth="4" />
        <ellipse cx="100" cy="82" rx="76" ry="18" fill="#0c0714" stroke="#66458f" strokeWidth="5" />
        <ellipse cx="100" cy="82" rx="62" ry="11" fill="#8ee53f" />
        <path d="M66 118 l14 -12 l14 12 z M106 118 l14 -12 l14 12 z M62 138 H138 l-10 12 l-9 -7 l-10 11 l-9 -11 l-10 11 l-9 -11 l-9 7 z" fill="#ff8a1f" />
      </g>
    </>
  ),
};

/** Moves gently while waiting and wildly while a ball is being drawn. */
export function DrawMachine({ theme, rolling }: { theme: ThemeId; rolling: boolean }) {
  return (
    <svg viewBox="0 0 200 200" className={`w-full ${rolling ? 'machine-on' : ''}`} aria-hidden="true">
      {MACHINES[theme]}
    </svg>
  );
}
