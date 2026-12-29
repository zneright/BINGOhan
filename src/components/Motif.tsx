import type { ReactNode } from 'react';
import type { ThemeId } from '../data/themes';

interface Tile {
  width: number;
  height: number;
  art: ReactNode;
}

const STAR = 'M0 -14 L4 -5 L13.500 -4.500 L6 1.500 L8.500 11.500 L0 6 L-8.500 11.500 L-6 1.500 L-13.500 -4.500 L-4 -5 Z';
const HEART = 'M0 9 C-17 -2 -9 -14 0 -6 C9 -14 17 -2 0 9 Z';
const BAT =
  'M0 -3 L2 -7 L4 -3 C8 -9 15 -9 21 -3 C16 -3 13 1 12 5 C9 1 6 2 4 5 L0 10 L-4 5 C-6 2 -9 1 -12 5 C-13 1 -16 -3 -21 -3 C-15 -9 -8 -9 -4 -3 L-2 -7 Z';

const delay = (i: number) => ({ animationDelay: `${i * 0.45}s` });

/** One repeating strip of decoration per theme, hung along the top of the page. */
const TILES: Record<ThemeId, Tile> = {
  // String lights
  perya: {
    width: 200,
    height: 34,
    art: (
      <>
        <path d="M0 4 Q50 20 100 4 Q150 20 200 4" fill="none" stroke="#4a5594" strokeWidth="2" />
        {['#ffc93c', '#ff4fa3', '#35d3f2', '#4fe08a'].map((color, i) => (
          <g key={color} className="twinkle" style={delay(i)}>
            <circle cx={25 + i * 50} cy="17" r="10" fill={color} opacity="0.25" />
            <circle cx={25 + i * 50} cy="17" r="5" fill={color} />
          </g>
        ))}
      </>
    ),
  },
  // Banderitas
  fiesta: {
    width: 200,
    height: 40,
    art: (
      <>
        {['#d3202f', '#1f46c2', '#0b7a40', '#ff8a00', '#c2257f'].map((color, i) => (
          <path key={color} className="sway" d={`M${i * 40 + 3} 3 h34 l-17 32 z`} fill={color} />
        ))}
        <path d="M0 3 H200" stroke="#2b1420" strokeWidth="2" />
      </>
    ),
  },
  // Parol with tails, between garland swags
  pasko: {
    width: 210,
    height: 58,
    art: (
      <>
        <path d="M0 3 Q52 22 105 3 Q157 22 210 3" fill="none" stroke="#2f8f5b" strokeWidth="7" strokeLinecap="round" strokeDasharray="1 6" />
        {['#d9304a', '#f0bf4c'].map((color, i) => (
          <g key={color} transform={`translate(${52 + i * 105} 28)`}>
            <path d="M0 -15 V-3" stroke="#2f8f5b" strokeWidth="2" />
            <g className="sway">
              <path d="M-7 11 L-11 27 M7 11 L11 27" stroke={color} strokeWidth="5" strokeDasharray="3 1.500" />
              <circle r="15" fill="none" stroke="#fdf5df" strokeWidth="2" />
              <path d={STAR} fill={color} />
              <circle className="twinkle" style={delay(i)} r="4" fill="#fdf5df" />
            </g>
          </g>
        ))}
      </>
    ),
  },
  // Balloons
  birthday: {
    width: 250,
    height: 56,
    art: ['#ff3d77', '#ffb800', '#6a28d9', '#12a878', '#ff7a1a'].map((color, i) => (
      <g key={color} className="sway" style={delay(i)}>
        <path d={`M${25 + i * 50} ${i % 2 ? 38 : 32} q5 6 0 11 q-4 5 1 9`} fill="none" stroke="#2a1a5e" strokeWidth="1.500" />
        <ellipse cx={25 + i * 50} cy={i % 2 ? 22 : 16} rx="13" ry="16" fill={color} />
        <ellipse cx={20 + i * 50} cy={i % 2 ? 15 : 9} rx="3" ry="5" fill="#fff" opacity="0.6" />
      </g>
    )),
  },
  // Fireworks
  newyear: {
    width: 240,
    height: 54,
    art: ['#e8c15a', '#f4f1e8', '#ff7d8f'].map((color, i) => (
      <g key={color} className="twinkle" style={delay(i * 1.4)} transform={`translate(${40 + i * 80} ${i % 2 ? 31 : 26})`}>
        {Array.from({ length: 12 }, (_, ray) => (
          <g key={ray} transform={`rotate(${ray * 30})`}>
            <path d={ray % 2 ? 'M0 -6 V-14' : 'M0 -6 V-19'} stroke={color} strokeWidth="2" strokeLinecap="round" />
            <circle cy={ray % 2 ? -18 : -23} r="1.500" fill={color} />
          </g>
        ))}
      </g>
    )),
  },
  // Hearts on a thread
  valentine: {
    width: 180,
    height: 42,
    art: (
      <>
        <path d="M0 2 H180" stroke="#d11149" strokeWidth="1.500" />
        {['#d11149', '#ffffff', '#f0628c'].map((color, i) => (
          <g key={color} transform={`translate(${30 + i * 60} ${i % 2 ? 28 : 22})`}>
            <path d={`M0 ${i % 2 ? -26 : -20} V-5`} stroke="#d11149" strokeWidth="1.500" />
            <path d={HEART} fill={color} className="sway" style={delay(i)} />
          </g>
        ))}
      </>
    ),
  },
  // Bats and jack-o'-lanterns
  halloween: {
    width: 220,
    height: 50,
    art: (
      <>
        <path d={BAT} transform="translate(40 18)" fill="#9a6ad0" />
        <path d={BAT} transform="translate(150 30) scale(0.75)" fill="#9a6ad0" />
        <g transform="translate(96 26)">
          <path d="M0 -12 q1 -7 6 -8" stroke="#8ee53f" strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="-7" rx="11" ry="13" fill="#ec6f0c" />
          <ellipse cx="7" rx="11" ry="13" fill="#ec6f0c" />
          <ellipse rx="9" ry="14" fill="#ff8a1f" />
          <g className="twinkle" fill="#ffe27a">
            <path d="M-10 -2 l4 -6 l4 6 z M2 -2 l4 -6 l4 6 z M-10 3 h20 q-3 7 -10 7 q-7 0 -10 -7 z" />
          </g>
        </g>
        <circle cx="198" cy="16" r="2" fill="#ffe27a" className="twinkle" />
      </>
    ),
  },
  // Rolling waves, with a sun, a palm and a sailboat
  beach: {
    width: 240,
    height: 48,
    art: (
      <>
        <g className="twinkle">
          <circle cx="40" cy="17" r="11" fill="#ffb52e" />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d="M40 2 V-1" stroke="#ffb52e" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 45} 40 17)`} />)}
        </g>
        <path d="M120 44 Q126 28 122 14" stroke="#8a5a2b" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M122 14 Q108 4 100 16 Q111 11 122 14 Q113 17 111 28 Q117 18 122 14 Q134 2 144 14 Q133 11 122 14 Q133 17 134 28 Q128 18 122 14" fill="#16804a" />
        <g className="sway"><path d="M196 34 V8 L216 30 H198" fill="#ffffff" stroke="#006d77" strokeWidth="1.500" /><path d="M192 9 L180 30 H192 Z" fill="#ff6b4a" /><path d="M176 33 H220 L212 41 H184 Z" fill="#cf3a22" /></g>
        <path d="M0 40 q15 -9 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V48 H0 Z" fill="#1597a5" />
        <path d="M0 45 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none" stroke="#ffffff" strokeWidth="2" />
      </>
    ),
  },
  // Jeepneys in traffic
  jeepney: {
    width: 220,
    height: 46,
    art: (
      <>
        <path d="M0 43 H220" stroke="#101820" strokeWidth="5" />
        <path d="M4 43 h22 M59 43 h22 M114 43 h22 M169 43 h22" stroke="#ffcf1a" strokeWidth="1.500" />
        {[['#c4161c', '#ffcf1a'], ['#1545b5', '#ff7a1a']].map(([body, trim], i) => (
          <g key={body} transform={`translate(${i * 110 + 8} 0)`}>
            <path d="M4 9 H70 L76 21 H92 V35 H4 Z" fill={body} />
            <path d="M2 6 H72 V10 H2 Z" fill="#dfe6ec" stroke="#101820" />
            {[10, 24, 38, 52].map((x) => <rect key={x} x={x} y="13" width="11" height="8" fill="#d8f1ff" />)}
            <path d="M4 26 H92" stroke={trim} strokeWidth="4" />
            <circle className="twinkle" style={delay(i)} cx="91" cy="25" r="3" fill="#fff6c2" stroke="#101820" strokeWidth="0.700" />
            {[19, 77].map((x) => <g key={x}><circle cx={x} cy="35" r="7" fill="#101820" /><circle cx={x} cy="35" r="3" fill="#dfe6ec" /></g>)}
          </g>
        ))}
      </>
    ),
  },
  // An equalizer and floating notes
  videoke: {
    width: 240,
    height: 40,
    art: (
      <>
        {Array.from({ length: 20 }, (_, i) => {
          const tall = [12, 22, 32, 18, 27, 36, 20, 30, 14, 24][i % 10];
          return <rect key={i} className="twinkle" style={delay(i % 5)} x={i * 12 + 2} y="0" width="8" height={tall} fill={['#ffe600', '#ff5ad1', '#3df5ff', '#66ff9c'][i % 4]} />;
        })}
      </>
    ),
  },
  // Snack sachets hanging from a string
  tindahan: {
    width: 230,
    height: 52,
    art: (
      <>
        <path d="M0 3 H230" stroke="#5a3a1c" strokeWidth="3" />
        {['#d62d20', '#1b6b3a', '#f2a900', '#1d5fae', '#c2468f'].map((color, i) => (
          <g key={color} className="sway" style={delay(i)}>
            <path d={`M${i * 46 + 23} 3 v6`} stroke="#5a3a1c" strokeWidth="1.500" />
            <path d={`M${i * 46 + 9} 9 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 V48 l-2 -2 l-2 2 l-2 -2 l-2 2 l-2 -2 l-2 2 l-2 -2 l-2 2 l-2 -2 l-2 2 l-2 -2 l-2 2 l-2 -2 l-2 2 Z`} fill={color} />
            <circle cx={i * 46 + 23} cy="27" r="9" fill="#fff6e0" />
            <circle cx={i * 46 + 23} cy="27" r="5" fill={color} />
          </g>
        ))}
      </>
    ),
  },
  // Garland of white flowers and leaves
  kasalan: {
    width: 180,
    height: 42,
    art: (
      <>
        <path d="M0 6 Q90 44 180 6" fill="none" stroke="#7d9a7f" strokeWidth="2.500" />
        {[[22, 15, -40], [50, 24, -60], [75, 27, -80], [105, 27, 80], [130, 24, 60], [158, 15, 40]].map(([x, y, turn]) => (
          <path key={x} d="M0 0 Q7 6 0 16 Q-7 6 0 0" fill="#7d9a7f" transform={`translate(${x} ${y}) rotate(${turn})`} />
        ))}
        {[[0, 8, 9], [36, 20, 6], [90, 25, 10], [144, 20, 6], [180, 8, 9]].map(([x, y, size]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cy={-size * 0.62} rx={size * 0.42} ry={size * 0.62} fill="#fffdf8" stroke="#d8cba8" strokeWidth="0.800" transform={`rotate(${i * 60})`} />)}
            <circle r={size * 0.3} fill="#d9a93a" />
          </g>
        ))}
      </>
    ),
  },
  // Red lanterns with gold tassels
  binondo: {
    width: 200,
    height: 60,
    art: (
      <>
        <path d="M0 3 Q50 13 100 3 Q150 13 200 3" fill="none" stroke="#ffcf4a" strokeWidth="2" />
        {[50, 150].map((x, i) => (
          <g key={x} className="sway" style={delay(i * 2)}>
            <path d={`M${x} 8 V14 M${x} 40 V58 M${x - 4} 42 V54 M${x + 4} 42 V54`} stroke="#ffcf4a" strokeWidth="2" />
            <ellipse cx={x} cy="27" rx="19" ry="13" fill="#e8232c" />
            <ellipse cx={x} cy="27" rx="10" ry="13" fill="none" stroke="#ffcf4a" />
            <path d={`M${x} 14 V40`} stroke="#ffcf4a" />
            <path d={`M${x - 8} 14 h16 M${x - 8} 40 h16`} stroke="#ffcf4a" strokeWidth="4" />
          </g>
        ))}
        {[0, 100, 200].map((x) => <path key={x} className="twinkle" d={`M${x} 10 l7 8 l-7 8 l-7 -8 z`} fill="#ffcf4a" />)}
      </>
    ),
  },
  // Bingo hall stripe
  classic: {
    width: 240,
    height: 8,
    art: ['#1450b8', '#c8102e', '#2b2b2b', '#0a7038', '#b34700'].map((color, i) => (
      <rect key={color} x={i * 48} width="48" height="8" fill={color} />
    )),
  },
};

const VIEW_WIDTH = 3840;

export function Motif({ theme }: { theme: ThemeId }) {
  const { width, height, art } = TILES[theme];
  return (
    <div className="no-print shrink-0 overflow-hidden" aria-hidden="true">
      <svg width={VIEW_WIDTH} height={height} className="block max-w-none">
        {Array.from({ length: Math.ceil(VIEW_WIDTH / width) }, (_, i) => (
          <g key={i} transform={`translate(${i * width} 0)`}>
            {art}
          </g>
        ))}
      </svg>
    </div>
  );
}
