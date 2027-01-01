import { useId } from 'react';
import type { Model3D } from '../three-d/model';
import { cratesFor, dockSign, loadedText } from '@studytomy/game-engine/spelling-harbour';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
  fitSize,
} from '../scene-kit';
import { Sea } from './backdrops';
import { place, sam } from './cast-3d';
import { bench } from './physics-kit';
import { posts, sign } from './set-3d';

const CRATE_COLOURS = ['#d9a05b', '#c98a4b', '#e3b06e', '#b87a3f'];

/** Sam the seal harbour master, sailor hat and clipboard ready. */
function Sam({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M-16 52q-20 10 -30 2q12 -12 30 -10zM16 52q20 10 30 2q-12 -12 -30 -10z"
        fill="#7d8fa3"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse
        cx="0"
        cy="30"
        rx="21"
        ry="28"
        fill="#93a7bb"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="38" rx="12" ry="18" fill="#e8eef4" />
      <ellipse
        cx="0"
        cy="0"
        rx="20"
        ry="18"
        fill="#a9bccd"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-17 -13q17 -12 34 0l-3 7h-28z"
        fill="#ffffff"
        stroke={ink}
        strokeWidth="2"
      />
      <rect x="-14" y="-8" width="28" height="5" fill="#2e5f8a" />
      <circle cx="-8" cy="-1" r="2.6" fill={ink} />
      <circle cx="8" cy="-1" r="2.6" fill={ink} />
      <ellipse cx="0" cy="8" rx="9" ry="6.5" fill="#e8eef4" />
      <ellipse cx="0" cy="5" rx="4" ry="3" fill={ink} />
      <path
        d="M0 8q0 4 -5 4M0 8q0 4 5 4"
        fill="none"
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M-8 8l-14 -3M-8 11l-14 1M8 8l14 -3M8 11l14 1"
        stroke={ink}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <g transform="translate(27 34) rotate(8)">
        <rect
          x="-11"
          y="-15"
          width="22"
          height="30"
          rx="3"
          fill="#f7f0dc"
          stroke={ink}
          strokeWidth="2"
        />
        <rect x="-5" y="-18" width="10" height="6" rx="2" fill="#b8860b" />
        <path d="M-7 -6h14M-7 0h14M-7 6h9" stroke="#7d8fa3" strokeWidth="2" />
      </g>
      <Label x={0} y={76} size={15}>
        Sam
      </Label>
    </g>
  );
}

function Lighthouse({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-15 70L-9 -34h18l6 104z"
        fill="#ffffff"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-11.4 8h22.8l1.1 18h-25zM-9.7 -22h19.4l.8 14h-21z"
        fill="#c0392b"
      />
      <rect
        x="-9"
        y="-48"
        width="18"
        height="14"
        fill="#f7e8a0"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-13 -48L0 -60l13 12z"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="2"
      />
      <rect x="-4" y="42" width="8" height="16" rx="4" fill={ink} />
    </g>
  );
}

function Crate({
  x,
  y,
  word,
  colour,
  width,
}: {
  x: number;
  y: number;
  word: string;
  colour: string;
  width: number;
}) {
  const half = width / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={-half}
        y="-26"
        width={width}
        height="52"
        rx="4"
        fill={colour}
        stroke="#6d4727"
        strokeWidth="2.5"
      />
      <path
        d={`M${-half} -15h${width}M${-half} 15h${width}`}
        stroke="#6d4727"
        strokeWidth="1.5"
        opacity=".6"
      />
      <path
        d={`M${8 - half} -26v52M${half - 8} -26v52`}
        stroke="#fff"
        strokeWidth="3"
        opacity=".18"
      />
      <rect
        x={3 - half}
        y="-14"
        width={width - 6}
        height="28"
        rx="3"
        fill="#fff8ec"
        stroke="#a87b50"
      />
      <Label x={0} y={5.5} size={fitSize([word], 16, width - 14)}>
        {word}
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const crates = cratesFor(level, setup);
  const card = dockSign(level, setup);
  const spacing = crates.length > 3 ? 82 : 104;
  const startX = 210 - ((crates.length - 1) * spacing) / 2;
  const width = crates.length > 3 ? 78 : 92;
  return (
    <>
      <Sea surface={184} sun={[442, 34]}>
        <path d="M-6 190q34-26 76 0z" fill="#8d8f86" />
        <g transform="translate(30 104) scale(.94)">
          <Lighthouse x={0} y={0} />
        </g>
      </Sea>
      {/* Boat carrying the word-crates, each named on the hull below it */}
      <path d="M206 48v124" stroke="#7b5233" strokeWidth="7" />
      <path
        d="M213 52q58 26 62 58h-62zM199 60q-40 20-46 50h46z"
        fill="#fffdf6"
        stroke={ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M206 48l22-7v12z" fill="#c0392b" />
      {crates.map((crate, i) => (
        <Crate
          key={i}
          x={startX + i * spacing}
          y={143}
          word={crate.word}
          width={width}
          colour={CRATE_COLOURS[i % CRATE_COLOURS.length]}
        />
      ))}
      <path
        d="M34 170h352q-10 34-36 48H78Q48 204 34 170z"
        fill="#7a4a28"
        stroke={ink}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M38 177h344" stroke="#ff9a3c" strokeWidth="4" />
      {crates.map((crate, i) => (
        <Label
          key={i}
          x={startX + i * spacing}
          y={196}
          size={crates.length > 3 ? 11.5 : 12.5}
          fill="#ffffff"
        >
          {crate.label}
        </Label>
      ))}
      <path
        d="M0 214q20-9 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V260H0z"
        fill="#2478a0"
      />
      <path
        d="M0 214q20-9 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0"
        fill="none"
        stroke="#d3eef8"
        strokeWidth="2.5"
      />
      <Label x={214} y={30} size={17}>
        {card}
      </Label>
      <rect x="392" y="198" width="92" height="12" rx="2" fill="#8a5a33" />
      <path d="M404 210v40M452 210v40" stroke="#5d3d24" strokeWidth="9" />
      <Sam x={434} y={120} />
      <Label x={196} y={245} size={15} fill="#ffffff">
        {outcome === 'solved'
          ? 'Loaded and ready to sail!'
          : 'Load the correctly spelled crates'}
      </Label>
    </>
  );
}

export function Tools({ level, setup, readOnly, onSet }: SceneProps) {
  const crates = cratesFor(level, setup);
  return (
    <>
      <p>
        <strong>Loaded on the boat:</strong>{' '}
        {crates.map((crate) => crate.word).join(' · ')}
      </p>
      <p>{loadedText(level, setup)}</p>
      <p>
        {level.mode === 'finale-cargo'
          ? 'Two complete orders can sail. Do not mix crates from both orders.'
          : level.mode === 'design-cargo'
            ? 'Choose one spelling pattern and load three words that all follow it.'
            : 'Say each word slowly and check it against its spelling pattern.'}
      </p>
      {!readOnly && (
        <button
          type="button"
          onClick={() => {
            for (const [key, value] of Object.entries(level.start))
              onSet(key, value);
          }}
        >
          Unload the crates
        </button>
      )}
    </>
  );
}

export function Opening() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#bfe8f5" />
          <stop offset="1" stopColor="#e8f6fb" />
        </linearGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id})`} />
      <Lighthouse x={40} y={82} />
      <rect y="132" width="480" height="48" fill="#2e8fb8" />
      {list(3).map((i) => (
        <path
          key={i}
          d={`M0 ${144 + i * 12}q30 -8 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0`}
          fill="none"
          stroke="#a8dcf0"
          strokeWidth="2.5"
        />
      ))}
      <path
        d="M92 124h252l-28 30H120z"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="206" y="24" width="7" height="86" fill="#7b5233" />
      <path
        d="M213 28l46 38h-46z"
        fill="#ffffff"
        stroke={ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Crate x={140} y={92} width={88} word="hopping" colour="#d9a05b" />
      <Crate x={238} y={92} width={88} word="their" colour="#c98a4b" />
      <Crate x={330} y={92} width={88} word="boxes" colour="#e3b06e" />
      <Sam x={428} y={62} scale={0.88} />
      <Label x={196} y={172} size={16} fill="#ffffff">
        Load the word-crates
      </Label>
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, ball, disc, cone, plate } = b;
  box(0, -0.14, 0, 6.4, 0.2, 3.9, '#2f8fb8', { rough: 0.25 });
  for (let i = 0; i < 9; i++)
    box(
      -2.5 + ((i * 1.37) % 4.6),
      -0.03,
      -1.6 + (i % 4) * 1.05,
      0.5,
      0.02,
      0.06,
      '#cfeefa',
      {
        castShadow: false,
      },
    );
  // The lighthouse on its rock.
  ball(-2.55, 0, -1.3, 1.3, 0.6, 1.1, '#8d8f86', { rough: 0.95 });
  for (let i = 0; i < 4; i++)
    disc(
      -2.55,
      0.5 + i * 0.4,
      -1.3,
      0.6 - i * 0.07,
      0.4,
      0.6 - i * 0.07,
      i % 2 ? '#c0392b' : '#fffdf6',
      {
        taper: 0.88,
      },
    );
  disc(-2.55, 1.94, -1.3, 0.5, 0.06, 0.5, '#4d5965');
  disc(-2.55, 2.1, -1.3, 0.28, 0.28, 0.28, '#ffe28a', { glow: 0.9 });
  cone(-2.55, 2.36, -1.3, 0.44, 0.26, 0.44, '#c0392b');
  // The boat: a deep hull, a mast and two sails.
  plate(-0.4, 0.36, 0, 4.6, 0.72, 1.25, '#7a4a28', {
    outline: [
      [-0.42, -0.5],
      [0.42, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ],
  });
  box(-0.4, 0.75, 0, 4.7, 0.09, 1.36, '#a8693c');
  disc(-0.4, 1.85, -0.4, 0.09, 2.2, 0.09, '#6b4a2e');
  plate(0.42, 2.18, -0.4, 1.5, 1.35, 0.04, '#fffdf6', {
    outline: [
      [-0.5, -0.5],
      [0.5, -0.5],
      [-0.5, 0.5],
    ],
  });
  plate(-1.02, 2.08, -0.4, 1.1, 1.1, 0.04, '#f3e2c2', {
    outline: [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
    ],
  });
  box(-0.24, 2.95, -0.4, 0.32, 0.16, 0.03, '#c0392b');
  // Word-crates on deck, each named on the hull below it.
  const crates = cratesFor(level, setup);
  const gap = 4.3 / crates.length;
  const wide = Math.min(gap - 0.1, 1.25);
  crates.forEach((crate, index) => {
    const x = -0.4 + (index - (crates.length - 1) / 2) * gap;
    const color = CRATE_COLOURS[index % CRATE_COLOURS.length];
    box(x, 1.1, 0.2, wide, 0.62, 0.62, color);
    for (const y of [0.83, 1.37])
      box(x, y, 0.2, wide + 0.04, 0.09, 0.66, '#8a5a2f');
    box(x, 1.1, 0.52, wide - 0.06, 0.4, 0.03, '#fff3d9', {
      print: { text: crate.word, letters: 0.24 },
    });
    box(x, 0.45, 0.65, wide, 0.32, 0.04, '#fff8ec', {
      print: { text: crate.label, letters: 0.16 },
    });
  });
  sign(
    b,
    [2.35, 1.85, -1.3],
    [1.35, 0.55],
    outcome === 'solved' ? 'Ready to sail!' : 'Load the correct spellings',
    {
      letters: 0.17,
    },
  );
  posts(b, 2.35, -1.38, 1, 1.6);
  // Sam waits on the jetty.
  for (let i = 0; i < 9; i++)
    box(
      2.55,
      0.12,
      -1.7 + i * 0.42,
      1.15,
      0.09,
      0.38,
      i % 2 ? '#a8693c' : '#b57a48',
    );
  for (const z of [-1.5, 0, 1.6])
    disc(2.02, 0.12, z, 0.14, 0.5, 0.14, '#6b4a2e');
  solids.push(...place(sam(), [2.6, 0.17, 0.75], 0.78, -26));
  return {
    solids,
    focus: [0, 1.2, 0],
    distance: 6.7,
    sky: '#a9dbf5',
    horizon: '#fdf0d5',
    lighting: 'day',
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.8,
  };
}
