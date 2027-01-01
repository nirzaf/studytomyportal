import { useId } from 'react';
import {
  choiceLabel,
  creatureLabel,
  habitatLabel,
} from '@studytomy/game-engine/hedgerow-homes';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';

const ZONES = ['pond', 'hedgerow', 'woodland', 'seashore'] as const;
const zoneX = (habitat: string) =>
  60 + Math.max(0, ZONES.indexOf(habitat as never)) * 120;

/* ---------------- the living things, each about 80 wide ---------------- */

const outline = {
  stroke: ink,
  strokeWidth: 2,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

function Eye({ x, y, r = 3.4 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={ink} />
      <circle cx={x + r * 0.3} cy={y - r * 0.35} r={r * 0.35} fill="#fff" />
    </g>
  );
}

const ART: Readonly<Record<string, React.ReactNode>> = {
  frog: (
    <g {...outline}>
      <path
        d="M-30 28 q-14 -6 -6 -20 q8 -12 24 -8 l6 26z"
        fill="#4f9a41"
        strokeWidth="1.8"
      />
      <path
        d="M-28 16 q0 -30 26 -36 q10 -4 18 -2 q22 4 20 22 q-2 14 -20 18 q-10 10 -24 9 q-20 0 -20 -11z"
        fill="#6cb856"
      />
      <path
        d="M32 6 q-10 10 -24 10 q-12 12 -4 11 q12 0 14 -9 q14 -4 14 -12z"
        fill="#e9f2c8"
        stroke="none"
      />
      <path d="M10 6 q12 5 25 -4" fill="none" />
      <path
        d="M-36 28 q8 -5 18 -3 l16 0 q4 4 -2 5 h-30z M10 16 q6 6 3 12 h14 q2 -4 -6 -5 l-2 -8z"
        fill="#4f9a41"
        strokeWidth="1.8"
      />
      <circle cx="16" cy="-21" r="8" fill="#6cb856" />
      <circle cx="17" cy="-22" r="5" fill="#ffe08a" strokeWidth="1.4" />
      <ellipse cx="18" cy="-22" rx="3" ry="2" fill={ink} stroke="none" />
      <g fill="#4f9a41" stroke="none">
        <ellipse cx="-14" cy="-3" rx="5" ry="3.4" />
        <ellipse cx="-2" cy="-10" rx="4" ry="2.8" />
        <ellipse cx="-16" cy="9" rx="4" ry="2.6" />
      </g>
    </g>
  ),
  dormouse: (
    <g {...outline}>
      <path
        d="M-20 22 q-24 4 -22 -16 q2 -16 14 -14"
        fill="none"
        stroke={ink}
        strokeWidth="13"
      />
      <path
        d="M-20 22 q-24 4 -22 -16 q2 -16 14 -14"
        fill="none"
        stroke="#d69a4e"
        strokeWidth="9"
      />
      <path
        d="M-24 28 q-6 -34 20 -36 q24 0 20 26 q0 10 -8 10z"
        fill="#dba458"
      />
      <path
        d="M4 28 q-14 -8 -4 -28 q14 4 14 20 q0 8 -4 8z"
        fill="#f8e6c4"
        stroke="none"
      />
      <circle cx="-2" cy="-23" r="7.5" fill="#dba458" />
      <circle cx="-2" cy="-23" r="4" fill="#f0b9a2" stroke="none" />
      <path
        d="M-8 -8 q0 -18 18 -18 q12 0 24 16 q-4 12 -20 12 q-20 2 -22 -10z"
        fill="#dba458"
      />
      <path
        d="M34 -10 q-6 9 -18 11 q0 -8 18 -11z"
        fill="#f8e6c4"
        stroke="none"
      />
      <circle cx="33.5" cy="-10.5" r="2.6" fill="#c9766a" strokeWidth="1" />
      <Eye x={15} y={-14} r={4.4} />
      <path
        d="M28 -6 l14 -3 M28 -4 l14 3"
        strokeWidth="1"
        opacity="0.6"
        fill="none"
      />
      <path d="M8 6 q12 0 14 6 M-14 28 h24" fill="none" />
    </g>
  ),
  woodlouse: (
    <g {...outline}>
      {/* seven pairs of legs: the seven on this side */}
      {list(7).map((i) => (
        <path
          key={i}
          d={`M${-20 + i * 7} 16 l${-3 + i} 12`}
          fill="none"
          strokeWidth="2.2"
        />
      ))}
      <path d="M32 6 q10 -10 14 -2 M31 9 q10 0 13 7" fill="none" />
      <path
        d="M-38 18 q0 -34 36 -34 q34 0 36 28 q0 8 -8 8 h-56 q-8 0 -8 -2z"
        fill="#7d8792"
      />
      {list(7).map((i) => (
        <path
          key={i}
          d={`M${-26 + i * 8} ${[-6, -11, -14, -15, -14, -11, -5][i]} q7 14 1 ${[24, 30, 33, 34, 33, 30, 24][i]}`}
          fill="none"
          stroke="#56606a"
          strokeWidth="2"
        />
      ))}
      <path
        d="M-20 -8 q16 -10 34 -2"
        fill="none"
        stroke="#b9c3cc"
        strokeWidth="3"
      />
      <Eye x={29} y={4} r={2.4} />
    </g>
  ),
  crab: (
    <g {...outline}>
      {/* four walking legs on each side, then the two claws */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          {list(4).map((i) => (
            <path
              key={i}
              d={`M${20 - i * 3} ${12 + i * 3} q${18 - i * 2} ${-8 + i * 3} ${20 - i * 3} ${12 + i * 1.5}`}
              fill="none"
              stroke="#b8442d"
              strokeWidth="4"
            />
          ))}
          <path
            d="M22 2 q14 -4 14 -16"
            fill="none"
            stroke="#b8442d"
            strokeWidth="6"
          />
          <path
            d="M30 -14 q-6 -16 8 -20 q-4 8 2 11 q0 -8 6 -8 q6 16 -10 19z"
            fill="#e8694a"
          />
          <path d="M8 -8 v-9" fill="none" strokeWidth="2.6" />
          <circle cx="8" cy="-19" r="4" fill="#fff" strokeWidth="1.6" />
          <circle cx="8" cy="-19" r="1.8" fill={ink} stroke="none" />
        </g>
      ))}
      <path
        d="M-30 4 q4 -14 30 -14 q26 0 30 14 q-4 20 -30 20 q-26 0 -30 -20z"
        fill="#e8694a"
      />
      <path
        d="M-18 -2 q18 -8 36 0"
        fill="none"
        stroke="#ffb096"
        strokeWidth="3"
      />
      <path d="M-7 12 q7 5 14 0" fill="none" />
    </g>
  ),
  bluebell: (
    <g>
      <path
        d="M-34 30 q6 -30 -4 -44 M-8 30 q-12 -26 -22 -30 M10 30 q16 -26 28 -30 M26 30 q14 -10 16 -26"
        fill="none"
        stroke="#3f8a45"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {[-20, 4, 28].map((x, n) => (
        <g key={x} transform={`translate(${x} ${n === 1 ? -6 : 2})`}>
          <path
            d={`M-6 ${n === 1 ? 36 : 28} V-14 q0 -20 20 -18`}
            fill="none"
            stroke="#4b9a4f"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          {[
            [13, -30],
            [4, -22],
            [0, -9],
          ].map(([bx, by]) => (
            <path
              key={by}
              d={`M${bx - 4} ${by} q4 -5 8 0 q0 8 4 12 q-4 -1 -5 2 q-3 -3 -6 0 q-1 -3 -5 -2 q4 -4 4 -12z`}
              fill="#6b7fe0"
              stroke="#3c4aa3"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          ))}
        </g>
      ))}
    </g>
  ),
  ladybird: (
    <g {...outline}>
      {/* six legs, seven spots */}
      <path
        d="M-22 14 l-8 12 M-4 20 l-2 10 M14 18 l6 11"
        fill="none"
        strokeWidth="3.4"
      />
      <path d="M33 -4 q8 -12 13 -10 M36 0 q10 -6 14 -1" fill="none" />
      <path d="M20 -12 q20 2 18 18 q-2 12 -16 12z" fill={ink} />
      <circle cx="32" cy="1" r="3.4" fill="#fff" stroke="none" />
      <circle cx="33" cy="1" r="1.6" fill={ink} stroke="none" />
      <path d="M-36 18 q-2 -38 30 -40 q30 0 34 40z" fill="#e23b2c" />
      <path
        d="M-30 -2 q10 -14 24 -15"
        fill="none"
        stroke="#ff9b8c"
        strokeWidth="3"
      />
      <path d="M-4 -22 q8 20 4 40" fill="none" />
      <g fill={ink} stroke="none">
        <circle cx="-14" cy="-6" r="4.6" />
        <circle cx="-25" cy="7" r="4.4" />
        <circle cx="-10" cy="10" r="4.8" />
        <circle cx="12" cy="-6" r="4.2" />
        <circle cx="17" cy="9" r="4.4" />
      </g>
    </g>
  ),
  hedgehog: (
    <g {...outline}>
      <path d="M-18 24 v6 h8 M12 24 v6 h8" fill="#e2bd8f" />
      <path d="M10 26 q-2 -26 12 -28 q12 2 24 18 q0 6 -8 8z" fill="#e8c89c" />
      <path
        d={`M18 26 h-46 l-10 -3 6 -5 -9 -5 8 -4 -6 -8 9 -1 -3 -9 9 2 1 -9 8 5 4 -9 6 7 7 -7 4 8 8 -4 1 9 8 -1 -2 8 6 3 -6 5z`}
        fill="#7a5a3a"
      />
      <path
        d="M-24 12 l-5 -5 M-14 4 l-5 -7 M-4 -2 l-3 -8 M6 2 l1 -8 M-12 18 l-6 -4 M-2 12 l-4 -6 M8 12 l-1 -7"
        fill="none"
        stroke="#d9bd94"
        strokeWidth="2"
      />
      <circle cx="21" cy="0" r="5" fill="#c99a6a" />
      <Eye x={30} y={8} r={3} />
      <circle cx="46" cy="16" r="3.4" fill={ink} stroke="none" />
      <path d="M32 20 q5 3 9 0" fill="none" strokeWidth="1.6" />
    </g>
  ),
  robin: (
    <g {...outline}>
      <path d="M0 22 v8 M8 22 v8 M-4 30 h7 M5 30 h8" fill="none" />
      <path d="M-20 8 l-24 10 q-2 -8 4 -10 l14 -10z" fill="#7d5a3c" />
      <path
        d="M-24 6 q4 -22 24 -26 q10 -12 22 -4 q8 6 5 18 q-2 28 -26 30 q-20 0 -25 -18z"
        fill="#93694a"
      />
      <path
        d="M27 -14 q3 24 -10 30 q-14 0 -14 -14 q0 -20 12 -22 q9 -1 12 6z"
        fill="#e8632f"
        stroke="none"
      />
      <path
        d="M17 16 q-8 9 -22 5 q2 -8 9 -10 q6 6 13 5z"
        fill="#f6ead8"
        stroke="none"
      />
      <path d="M26 -17 l11 3 -10 4z" fill="#4a4038" strokeWidth="1.4" />
      <Eye x={18} y={-18} r={3} />
      <path d="M-20 4 q14 16 24 2 q-4 -14 -14 -12z" fill="#7d5a3c" />
    </g>
  ),
  earthworm: (
    <g fill="none" strokeLinecap="round">
      <path
        d="M-38 20 q16 -34 34 -10 q16 24 40 -8"
        stroke={ink}
        strokeWidth="16"
      />
      <path
        d="M-38 20 q16 -34 34 -10 q16 24 40 -8"
        stroke="#dd8f9c"
        strokeWidth="12"
      />
      <path
        d="M-38 20 q16 -34 34 -10 q16 24 40 -8"
        stroke="#c06f80"
        strokeWidth="12"
        strokeLinecap="butt"
        strokeDasharray="1.6 5"
      />
      {/* the saddle, a smooth band nearer the head */}
      <path
        d="M12 16 q6 1 12 -3"
        stroke="#f0b0a8"
        strokeWidth="13"
        strokeLinecap="butt"
      />
    </g>
  ),
  newt: (
    <g {...outline}>
      <path
        d="M-8 14 l-8 14 M14 14 l8 14"
        fill="none"
        stroke={ink}
        strokeWidth="7"
      />
      <path
        d="M-8 14 l-8 14 M14 14 l8 14"
        fill="none"
        stroke="#7b8f45"
        strokeWidth="4"
      />
      <path
        d="M-46 -10 q10 20 28 12 q18 -10 34 -6 q8 -8 20 -4 q12 6 6 12 q-8 6 -20 6 q-18 8 -36 6 q-28 2 -32 -26z"
        fill="#8ba24e"
      />
      <path
        d="M-14 14 q18 4 36 -4 q-14 -1 -36 4z"
        fill="#f2a13c"
        stroke="none"
      />
      <g fill="#55672c" stroke="none">
        <circle cx="-8" cy="5" r="2.4" />
        <circle cx="4" cy="2" r="2.4" />
        <circle cx="14" cy="4" r="2.2" />
        <circle cx="-22" cy="7" r="2.2" />
      </g>
      <path
        d="M-6 16 l-2 12 M20 12 l12 12"
        fill="none"
        stroke={ink}
        strokeWidth="7"
      />
      <path
        d="M-6 16 l-2 12 M20 12 l12 12"
        fill="none"
        stroke="#8ba24e"
        strokeWidth="4"
      />
      <Eye x={32} y={-5} r={2.6} />
      <path d="M32 4 q6 1 10 -2" fill="none" strokeWidth="1.4" />
    </g>
  ),
};

function Creature({
  kind,
  x,
  y,
  scale = 1,
}: {
  kind: string;
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="31" rx="38" ry="5" fill={ink} opacity="0.18" />
      {ART[kind]}
    </g>
  );
}

/* ---------------- things to count, each about 28 wide ---------------- */

const leaf = (x: number, y: number, turn: number, fill: string) => (
  <path
    key={`${x} ${y} ${turn}`}
    transform={`translate(${x} ${y}) rotate(${turn})`}
    d="M-9 0 q9 -9 18 0 q-9 9 -18 0z"
    fill={fill}
    stroke={ink}
    strokeOpacity="0.35"
    strokeWidth="0.8"
  />
);

const COUNTED: Readonly<Record<string, React.ReactNode>> = {
  'Lily pads': (
    <>
      <path
        d="M0 0 L12 -6 A14 9 0 1 0 14 2z"
        fill="#4fa355"
        stroke="#2c6b38"
        strokeWidth="1.6"
      />
      <path d="M-8 -2 q4 -8 8 -2 q4 -6 6 2z" fill="#f7b6d2" />
    </>
  ),
  'Berry bushes': (
    <>
      <path d="M0 4 V14" stroke="#6b4a2a" strokeWidth="4" />
      <path
        d="M-13 6 q-5 -9 4 -12 q3 -9 11 -6 q11 0 9 9 q5 8 -5 9z"
        fill="#3f8a45"
        stroke="#2c6b38"
        strokeWidth="1.4"
      />
      {[
        [-7, 0],
        [0, -6],
        [6, 1],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.6" fill="#d3352f" />
      ))}
    </>
  ),
  Logs: (
    <>
      <rect
        x="-14"
        y="-7"
        width="26"
        height="15"
        rx="7"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="1.6"
      />
      <ellipse
        cx="9"
        cy="0.5"
        rx="5"
        ry="7.5"
        fill="#d9b07c"
        stroke={ink}
        strokeWidth="1.6"
      />
      <ellipse cx="9" cy="0.5" rx="2" ry="3.4" fill="none" stroke="#8a5a33" />
    </>
  ),
  'Rock pools': (
    <>
      <path
        d="M-15 6 q-1 -14 13 -13 q17 -3 17 10 q-2 9 -16 8 q-13 1 -14 -5z"
        fill="#8f98a0"
        stroke={ink}
        strokeWidth="1.6"
      />
      <ellipse cx="0" cy="2" rx="9.5" ry="5.5" fill="#58b7dc" />
      <path d="M-5 1 q3 -2 6 0" fill="none" stroke="#fff" strokeWidth="1.4" />
    </>
  ),
  'Reed clumps': (
    <>
      <path
        d="M-8 13 q0 -14 -4 -20 M-2 13 V-9 M4 13 q0 -14 4 -18 M9 13 q1 -8 5 -12"
        fill="none"
        stroke="#4b8a3f"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <rect x="-4.5" y="-12" width="5" height="10" rx="2.5" fill="#7a4a26" />
      <rect x="5.4" y="-9" width="5" height="9" rx="2.5" fill="#7a4a26" />
    </>
  ),
  'Shady patches': (
    <>
      <ellipse cx="0" cy="9" rx="15" ry="5" fill="#4a3522" />
      <path d="M0 8 V-2" stroke="#6b4a2a" strokeWidth="4" />
      <circle cx="-5" cy="-3" r="7" fill="#3f7a3f" />
      <circle cx="5" cy="-4" r="7.5" fill="#4b8a46" />
    </>
  ),
  'Leaf clusters': (
    <>
      <path d="M0 13 V-4" stroke="#3f8a45" strokeWidth="2.4" />
      {leaf(-7, 3, 24, '#5cb350')}
      {leaf(7, 1, -24, '#5cb350')}
      {leaf(0, -8, -90, '#79c866')}
    </>
  ),
  'Leaf piles': (
    <>
      {leaf(-7, 8, 8, '#a8622c')}
      {leaf(7, 8, -10, '#c7782e')}
      {leaf(0, 3, 20, '#d9953a')}
      {leaf(-4, -2, -24, '#b5532a')}
      {leaf(4, -3, 32, '#e0a94a')}
    </>
  ),
  'Pondweed clumps': (
    <>
      <path
        d="M-7 13 q-6 -10 0 -16 q5 -5 1 -9 M0 13 q-5 -12 1 -18 q3 -4 1 -8 M7 13 q6 -9 1 -15 q-3 -4 1 -9"
        fill="none"
        stroke="#2f8f6a"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </>
  ),
};

/* ---------------- the four habitats, each 120 wide, y 34 to 214 -------- */

const Water = ({ y }: { y: number }) => (
  <g>
    <rect y={y} width="120" height={214 - y} fill="#4da3cf" />
    <rect y={y + 46} width="120" height={214 - y - 46} fill="#3585b4" />
    <rect y={y} width="120" height="5" fill="#a9dcf0" />
  </g>
);

const HABITAT_ART: Readonly<Record<string, React.ReactNode>> = {
  pond: (
    <>
      <rect y="34" width="120" height="180" fill="#cdeaf7" />
      <path
        d="M0 92 q20 -18 42 -8 q24 -16 46 -4 q18 -8 32 4 V116 H0z"
        fill="#8cc48a"
      />
      <path d="M0 104 q34 -10 60 -2 q34 -8 60 2 V116 H0z" fill="#5fa862" />
      <Water y={110} />
      <path
        d="M10 128 h22 M78 124 h26 M26 198 h20 M80 204 h24"
        stroke="#bfe6f5"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* the pad that carries a visitor */}
      <ellipse cx="60" cy="168" rx="50" ry="13" fill="#2c7a46" />
      <path d="M60 164 L104 156 A50 12 0 1 0 110 168z" fill="#52ab58" />
      <path
        d="M60 164 L24 157 M60 164 L30 173 M60 164 L70 175"
        stroke="#3d8a48"
        strokeWidth="2"
      />
      <ellipse cx="24" cy="194" rx="16" ry="5.5" fill="#52ab58" />
      <path
        d="M96 190 q-9 -4 -4 -10 q4 2 4 6 q0 -8 4 -9 q4 2 3 9 q2 -5 6 -5 q3 6 -5 9z"
        fill="#f7a8c8"
      />
      {[
        [7, 176, 74],
        [15, 180, 88],
        [106, 176, 82],
        [114, 180, 70],
      ].map(([x, y1, y2]) => (
        <g key={x}>
          <path d={`M${x} ${y1} V${y2}`} stroke="#4b8a3f" strokeWidth="3.4" />
          <rect
            x={x - 3.4}
            y={y2 - 4}
            width="6.8"
            height="17"
            rx="3.4"
            fill="#7a4a26"
          />
        </g>
      ))}
    </>
  ),
  hedgerow: (
    <>
      <rect y="34" width="120" height="180" fill="#d8eefa" />
      <path
        d="M0 166 V78 q8 -16 24 -12 q10 -14 28 -8 q14 -12 30 0 q18 -4 24 10 q12 2 14 14 V166z"
        fill="#2f6f3a"
      />
      {[
        [16, 86],
        [42, 74],
        [70, 72],
        [98, 82],
        [28, 108],
        [60, 100],
        [92, 110],
        [14, 134],
        [108, 136],
      ].map(([x, y], i) => (
        <path
          key={i}
          transform={`translate(${x} ${y})`}
          d="M-13 4 q-5 -9 4 -12 q5 -7 11 -1 q10 0 8 9 q-6 8 -12 5 q-8 4 -11 -1z"
          fill={i % 2 ? '#4f9a4b' : '#438b43'}
        />
      ))}
      {[
        [22, 78],
        [50, 88],
        [84, 78],
        [102, 98],
        [12, 112],
        [36, 122],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3.8" fill="#d3352f" stroke="#8f1d1a" />
      ))}
      <path d="M0 156 q30 -9 60 -2 q34 -8 60 2 V214 H0z" fill="#7cb859" />
      <path
        d="M0 190 q28 -10 58 0 q34 10 62 -2 V206 q-30 10 -62 0 q-32 -8 -58 2z"
        fill="#5fb4dc"
      />
      <path
        d="M12 194 q14 -5 24 0 M70 200 q14 4 26 -1"
        fill="none"
        stroke="#d5f0fb"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M8 166 l-3 -9 M11 166 l1 -11 M14 166 l5 -8 M104 170 l-4 -9 M107 170 l1 -11 M110 170 l5 -8"
        stroke="#4b8a3f"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </>
  ),
  woodland: (
    <>
      <rect y="34" width="120" height="180" fill="#bcd9a9" />
      <path
        d="M36 34 V170 M62 34 V166 M82 34 V170"
        stroke="#8fae7e"
        strokeWidth="7"
      />
      <path d="M8 178 q6 -60 3 -144 h20 q-2 84 6 144z" fill="#6b4a2f" />
      <path d="M90 176 q6 -70 3 -142 h16 q-1 80 7 142z" fill="#5d4029" />
      <path
        d="M17 60 q3 30 0 52 M24 84 q-2 30 2 60 M100 58 q3 40 0 72"
        fill="none"
        stroke="#3f2a1a"
        strokeWidth="1.8"
      />
      <path
        d="M0 34 H120 V70 q-12 12 -24 2 q-10 14 -24 3 q-12 12 -24 0 q-14 12 -26 -1 q-12 8 -22 -4z"
        fill="#3f7d40"
      />
      <path
        d="M0 34 H120 V52 q-14 10 -28 1 q-14 12 -30 1 q-16 10 -30 0 q-18 8 -32 -4z"
        fill="#559a50"
      />
      <path d="M0 164 q30 -8 60 -2 q32 -6 60 2 V214 H0z" fill="#5a4028" />
      <path d="M0 184 q34 -6 60 0 q30 6 60 -2 V214 H0z" fill="#46301d" />
      {list(12).map((i) =>
        leaf(
          8 + ((i * 37) % 106),
          178 + ((i * 13) % 30),
          (i * 47) % 180,
          ['#b5632c', '#d18a37', '#8f4e26'][i % 3],
        ),
      )}
      <path
        d="M10 170 q-6 -16 -8 -18 M10 170 q0 -18 2 -22 M10 170 q8 -14 13 -15"
        fill="none"
        stroke="#4f9a4b"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M100 168 v-7" stroke="#f2e3c9" strokeWidth="5" />
      <path d="M90 162 q10 -14 20 0z" fill="#c9442f" />
    </>
  ),
  seashore: (
    <>
      <rect y="34" width="120" height="180" fill="#c5e8f8" />
      <rect y="86" width="120" height="50" fill="#3f9cc9" />
      <path
        d="M10 98 h18 M50 104 h22 M88 96 h18 M26 114 h20"
        stroke="#a9dcf0"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M0 124 q18 -8 34 0 q18 8 36 0 q18 -8 50 0 V214 H0z"
        fill="#fff"
      />
      <path
        d="M0 130 q18 -8 34 0 q18 8 36 0 q18 -8 50 0 V214 H0z"
        fill="#eed29b"
      />
      <path
        d="M2 214 q-4 -22 18 -26 q10 -12 34 -8 q26 -8 44 6 q20 4 20 28z"
        fill="#8a939b"
      />
      <path
        d="M16 200 q8 -12 40 -11 q38 -2 46 10 q-6 13 -44 12 q-38 1 -42 -11z"
        fill="#4aa9d2"
      />
      <path
        d="M30 198 q12 -5 24 0 M66 204 q12 4 22 -1"
        fill="none"
        stroke="#d5f0fb"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M10 196 q-7 -12 -2 -20 M14 194 q-1 -10 5 -16"
        fill="none"
        stroke="#5c7a2c"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M104 152 l3 -7 3 7 7 0 -5 5 2 7 -7 -4 -7 4 2 -7 -5 -5z"
        fill="#ef8a4b"
        stroke="#b8562a"
      />
      <path
        d="M12 160 q-6 -10 6 -12 q11 2 5 12z"
        fill="#fbe9dc"
        stroke="#b98f7a"
      />
      <path d="M15 159 l3 -10 M18 159 l2 -9" stroke="#b98f7a" />
    </>
  ),
};

/* ---------------- tiny homes, close up, 480 wide, y 34 to 214 ---------- */

const Sun = () => (
  <g>
    <circle cx="430" cy="72" r="34" fill="#ffe9a3" opacity="0.6" />
    <circle cx="430" cy="72" r="21" fill="#ffc933" />
  </g>
);
const Soil = ({ y }: { y: number }) => (
  <>
    <rect y={y} width="480" height={214 - y} fill="#5a4028" />
    {list(16).map((i) => (
      <ellipse
        key={i}
        cx={14 + i * 31}
        cy={y + 14 + ((i * 29) % Math.max(10, 200 - y - 14))}
        rx={3 + (i % 3) * 2}
        ry={2.4 + (i % 2)}
        fill={i % 2 ? '#7d5c3d' : '#3f2b1a'}
      />
    ))}
  </>
);

const SPOT_ART: Readonly<Record<string, React.ReactNode>> = {
  'under-log': (
    <>
      <rect y="34" width="480" height="180" fill="#a9c79a" />
      <Soil y={122} />
      <path
        d="M84 206 q0 -84 156 -84 q156 0 156 84 v8 H84z"
        stroke="#33231a"
        strokeWidth="5"
        fill="#7a5c40"
      />
      <path d="M40 74 h360 q24 26 0 56 H40 q-22 -28 0 -56z" fill="#7d5230" />
      <path
        d="M60 88 h120 M210 84 h150 M80 104 h170 M280 106 h96 M70 120 h110 M220 121 h140"
        stroke="#5a3820"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <ellipse
        cx="402"
        cy="102"
        rx="17"
        ry="28"
        fill="#d9b07c"
        stroke="#5a3820"
        strokeWidth="3"
      />
      <ellipse
        cx="402"
        cy="102"
        rx="9"
        ry="16"
        fill="none"
        stroke="#a87a48"
        strokeWidth="2"
      />
      <path d="M40 74 q40 -12 90 -2 q30 -9 60 2z" fill="#5fa04e" />
      {/* damp: drops hang under the bark */}
      {[126, 178, 318, 356].map((x, i) => (
        <path
          key={x}
          d={`M${x} ${136 + (i % 2) * 8} q-6 9 0 12 q6 -3 0 -12z`}
          fill="#7cc8ea"
        />
      ))}
      <path d="M66 176 v-14 M430 184 v-14" stroke="#f2e3c9" strokeWidth="7" />
      <path d="M50 164 q16 -22 32 0z M414 172 q16 -22 32 0z" fill="#d98f4a" />
    </>
  ),
  'leaf-litter': (
    <>
      <rect y="34" width="480" height="180" fill="#a9c79a" />
      <path
        d="M0 34 h34 q8 80 -6 130 H0z M430 34 h50 V164 h-34 q-20 -50 -16 -130z"
        fill="#6b4a2f"
      />
      <Soil y={150} />
      {list(64).map((i) => (
        <g
          key={i}
          transform={`translate(${(i * 83) % 480} ${116 + ((i * 41) % 88)}) scale(1.9)`}
        >
          {leaf(
            0,
            0,
            (i * 53) % 180,
            ['#b5632c', '#d18a37', '#8f4e26', '#c79a45'][i % 4],
          )}
        </g>
      ))}
      <ellipse
        cx="240"
        cy="172"
        rx="92"
        ry="34"
        fill="#3a2718"
        opacity="0.72"
      />
      {[60, 150, 340, 410].map((x, i) => (
        <circle key={x} cx={x} cy={128 + (i % 2) * 30} r="4" fill="#bfe6f5" />
      ))}
    </>
  ),
  'dark-soil': (
    <>
      <rect y="34" width="480" height="24" fill="#d8eefa" />
      <Soil y={56} />
      <rect y="52" width="480" height="8" fill="#5fa04e" />
      {list(48).map((i) => (
        <path
          key={i}
          d={`M${5 + i * 10} 54 l${(i % 3) - 1} -9`}
          stroke="#5fa04e"
          strokeWidth="2.4"
        />
      ))}
      <path
        d="M70 58 q10 40 -8 70 M76 60 q22 30 20 64 M400 58 q-8 44 12 78 M394 60 q-20 22 -22 52"
        fill="none"
        stroke="#c9a877"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M96 176 q60 -64 150 -44 q90 -26 140 34 q-20 48 -140 44 q-110 8 -150 -34z"
        fill="#2a1c12"
      />
    </>
  ),
  'sunny-leaves': (
    <>
      <rect y="34" width="480" height="180" fill="#cdeaf7" />
      <Sun />
      <path
        d="M40 214 q110 -60 210 -60 q110 0 200 -50"
        fill="none"
        stroke="#3f8a45"
        strokeWidth="8"
      />
      <path
        d="M96 184 q40 -76 150 -66 q100 2 136 54 q-60 42 -150 36 q-90 0 -136 -24z"
        fill="#5cb350"
        stroke="#2c6b38"
        strokeWidth="2.4"
      />
      <path
        d="M100 184 q140 -24 278 -12 M190 174 l-20 -36 M250 170 l-4 -48 M310 170 l24 -34 M200 176 l-10 20 M280 172 l16 28"
        fill="none"
        stroke="#8ed47a"
        strokeWidth="2.6"
      />
      <path
        d="M0 128 q40 -44 96 -22 q-20 44 -96 22z M392 128 q40 -34 88 -16 v18 q-50 22 -88 -2z M20 62 q40 -22 70 4 q-36 24 -70 -4z"
        fill="#79c866"
        stroke="#2c6b38"
        strokeWidth="2"
      />
      {/* aphids, the ladybird's food */}
      {[
        [138, 176],
        [152, 164],
        [322, 160],
        [338, 172],
        [350, 162],
        [60, 118],
        [426, 122],
      ].map(([x, y]) => (
        <g key={x}>
          <path
            d={`M${x - 5} ${y + 5} l2 -4 M${x + 5} ${y + 5} l-2 -4`}
            stroke="#4b7a2c"
            strokeWidth="1.2"
          />
          <ellipse
            cx={x}
            cy={y}
            rx="5"
            ry="3.6"
            fill="#c7e86a"
            stroke="#4b7a2c"
          />
        </g>
      ))}
    </>
  ),
  'sunny-path': (
    <>
      <rect y="34" width="480" height="180" fill="#cdeaf7" />
      <Sun />
      <path d="M0 118 q120 -20 240 -8 q130 -14 240 6 V214 H0z" fill="#8cc265" />
      <path
        d="M150 116 q60 -8 120 0 q30 50 190 98 H20 q100 -50 130 -98z"
        fill="#e8cd98"
      />
      <path
        d="M170 150 l14 8 -4 12 M300 160 l-16 8 10 12 M210 200 l18 -8 M350 196 l-20 -6"
        fill="none"
        stroke="#b7935a"
        strokeWidth="2.4"
      />
      {list(9).map((i) => (
        <ellipse
          key={i}
          cx={130 + ((i * 47) % 220)}
          cy={138 + ((i * 23) % 66)}
          rx="7"
          ry="4"
          fill="#c9b08a"
        />
      ))}
    </>
  ),
  'hot-stone': (
    <>
      <rect y="34" width="480" height="180" fill="#cdeaf7" />
      <Sun />
      <path d="M0 142 q120 -16 240 -4 q130 -14 240 4 V214 H0z" fill="#d9bd84" />
      <path
        d="M92 206 q-14 -48 60 -62 q90 -24 170 0 q76 16 64 62z"
        fill="#a3a9ae"
        stroke="#6d757c"
        strokeWidth="2.6"
      />
      <path
        d="M130 158 q60 -22 140 -14"
        fill="none"
        stroke="#d3d8db"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M130 116 q-8 -10 0 -20 q8 -10 0 -20 M350 122 q-8 -10 0 -20 q8 -10 0 -20"
        fill="none"
        stroke="#f08a3c"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  ),
  'pond-water': (
    <>
      <rect y="34" width="480" height="180" fill="#cdeaf7" />
      <rect y="70" width="480" height="144" fill="#4da3cf" />
      <rect y="150" width="480" height="64" fill="#3585b4" />
      <rect y="70" width="480" height="6" fill="#a9dcf0" />
      <path
        d="M50 74 h60 M330 72 h70"
        stroke="#52ab58"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M50 214 q-14 -40 0 -66 q12 -24 2 -44 M76 214 q14 -34 2 -60 M410 214 q14 -40 0 -70 q-12 -20 0 -40 M436 214 q-10 -30 2 -58"
        fill="none"
        stroke="#2f8f6a"
        strokeWidth="8"
        strokeLinecap="round"
      />
      {[
        [150, 112],
        [160, 96],
        [332, 128],
        [344, 106],
      ].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="5"
          fill="none"
          stroke="#d5f0fb"
          strokeWidth="2"
        />
      ))}
      <path
        d="M0 214 q60 -16 120 -6 q120 -12 240 0 q70 -10 120 6z"
        fill="#8a7a55"
      />
    </>
  ),
  'beach-sand': (
    <>
      <rect y="34" width="480" height="180" fill="#cdeaf7" />
      <Sun />
      <rect y="100" width="480" height="24" fill="#3f9cc9" />
      <path d="M0 122 q120 -12 240 0 q120 12 240 -2 V214 H0z" fill="#f0d9a4" />
      <path
        d="M40 150 q30 -8 60 0 M330 146 q30 -8 60 0 M70 196 q30 -8 60 0 M360 192 q30 -8 60 0"
        fill="none"
        stroke="#d3b377"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M96 176 q-12 -20 10 -24 q22 4 10 24z"
        fill="#fbe9dc"
        stroke="#b98f7a"
        strokeWidth="2"
      />
      <path
        d="M102 174 l3 -20 M110 174 l0 -20"
        stroke="#b98f7a"
        strokeWidth="1.6"
      />
    </>
  ),
};

/* ---------------- the scene ---------------- */

function Zone({ habitat, active }: { habitat: string; active: boolean }) {
  const x = zoneX(habitat) - 60;
  return (
    <g>
      <g transform={`translate(${x} 0)`}>{HABITAT_ART[habitat]}</g>
      {!active && (
        <rect
          x={x}
          y="34"
          width="120"
          height="180"
          fill="#fff"
          opacity="0.28"
        />
      )}
      <Label x={x + 60} y={24} size={15}>
        {habitatLabel(habitat)}
      </Label>
    </g>
  );
}

/** One of the learner's choices, written on a card with a small heading. */
function Choice({
  y,
  heading,
  text,
}: {
  y: number;
  heading: string;
  text: string;
}) {
  return (
    <g>
      <rect
        x="254"
        y={y}
        width="212"
        height="69"
        rx="12"
        fill="#fffaf0"
        stroke="#b8864a"
        strokeWidth="2"
      />
      <text
        x="360"
        y={y + 19}
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="700"
        fill="#8a5a1d"
      >
        {heading}
      </text>
      <Lines
        x={360}
        y={y + (text.length > 24 ? 39 : 47)}
        text={text}
        size={14.5}
        width={26}
      />
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const clip = `hh-${useId().replace(/\W/g, '')}`;
  const tested = wasTested(outcome);
  const creature = String(level.goal.creature ?? '');
  const chosen = choiceLabel(setup);
  const label = String(level.goal.qtyLabel);
  const qty = Number(setup.qty ?? 1);
  const habitat = String(
    level.mode === 'home' ? setup.habitat : level.goal.habitat,
  );

  return (
    <>
      <rect width="480" height="260" fill="#e9f4ea" />
      {level.mode === 'home' && (
        <>
          {ZONES.map((zone) => (
            <Zone key={zone} habitat={zone} active={zone === habitat} />
          ))}
          <rect
            x={zoneX(habitat) - 57}
            y="37"
            width="114"
            height="174"
            rx="4"
            fill="none"
            stroke="#e2711d"
            strokeWidth="6"
          />
          <Creature kind={creature} x={zoneX(habitat)} y={134} />
          <Label x={zoneX(habitat)} y={84} size={16}>
            {creatureLabel(creature)}
          </Label>
        </>
      )}
      {level.mode === 'needs' && (
        <>
          <clipPath id={clip}>
            <rect x="14" y="34" width="228" height="180" rx="12" />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <g transform="translate(8 -146) scale(2 1.72)">
              {HABITAT_ART[habitat]}
            </g>
            <Creature kind={creature} x={128} y={136} scale={1.5} />
          </g>
          <rect
            x="14"
            y="34"
            width="228"
            height="180"
            rx="12"
            fill="none"
            stroke="#e2711d"
            strokeWidth="5"
          />
          <Label x={128} y={24} size={15}>
            {`${creatureLabel(creature)} · ${habitatLabel(habitat)}`}
          </Label>
          <Choice y={67} heading="Your food" text={chosen.food} />
          <Choice y={143} heading="Your shelter" text={chosen.shelter} />
        </>
      )}
      {level.mode === 'micro' && (
        <>
          {SPOT_ART[String(setup.spot)]}
          <Creature kind={creature} x={240} y={158} scale={1.2} />
          <Label x={122} y={24} size={15}>
            {chosen.spot}
          </Label>
          <Label x={466} y={24} size={13.5} anchor="end">
            {chosen.condition}
          </Label>
        </>
      )}
      {/* what the learner has put out, one drawing for each */}
      <rect y="214" width="480" height="46" fill="#fffaf0" />
      <path d="M0 214 H480" stroke="#b8864a" strokeWidth="2.4" />
      <g data-count={label}>
        {list(qty).map((i) => (
          <g key={i} transform={`translate(${34 + i * 38} 237) scale(1.15)`}>
            {COUNTED[label]}
          </g>
        ))}
      </g>
      <Label x={466} y={243} size={15} anchor="end">
        {`${label}: ${qty}`}
      </Label>
      {tested && (
        <>
          <rect
            x="112"
            y="33"
            width="256"
            height="27"
            rx="13"
            fill="#fff"
            stroke={ink}
            strokeWidth="2"
          />
          <Label x={240} y={52} size={16}>
            {outcome === 'solved'
              ? level.mode === 'needs'
                ? 'Food, water and shelter!'
                : 'A home that fits!'
              : 'Something is missing…'}
          </Label>
        </>
      )}
      {level.mode === 'home' &&
        ZONES.map((zone) => (
          <rect
            key={zone}
            className="ls-game-touch"
            x={zoneX(zone) - 60}
            y="34"
            width="120"
            height="180"
            fill="transparent"
            onClick={() => onSet('habitat', zone)}
          />
        ))}
    </>
  );
}
