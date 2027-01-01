import { useId } from 'react';
import type { Model3D } from '../three-d/model';
import { postMarks, renderPostText } from '@studytomy/game-engine/punctuation-post';
import {
  Label,
  fitSize,
  ink,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';
import { pippa, place } from './cast-3d';
import { bench } from './physics-kit';
import { posts, room, sign } from './set-3d';

const STAMP_COLOURS = ['#c0392b', '#2e7d6b', '#7b5ea7', '#a66410'];

/** Wrap text to a character width, keeping explicit line breaks. */
function wrap(text: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ')) {
      if (line && line.length + word.length + 1 > width) {
        lines.push(line);
        line = word;
      } else line = line ? `${line} ${word}` : word;
    }
    if (line) lines.push(line);
  }
  return lines.slice(0, 6);
}

/** Pippa the pigeon postmaster, with cap, satchel and a letter. */
function Pippa({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        cx="0"
        cy="34"
        rx="21"
        ry="27"
        fill="#8d99ae"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="42" rx="12" ry="18" fill="#dfe6ef" />
      <path
        d="M-20 22q-14 16 -6 34q10 -4 12 -22z"
        fill="#6c7a90"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M20 22q14 16 6 34q-10 -4 -12 -22z"
        fill="#6c7a90"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="0"
        cy="2"
        r="19"
        fill="#aeb9c9"
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M-15 12q15 12 30 0l-4 12q-11 7 -22 0z" fill="#2e7d6b" />
      <path
        d="M-19 -8q19 -16 38 0l-3 6q-16 -9 -32 0z"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="2"
      />
      <rect
        x="-8"
        y="-24"
        width="16"
        height="10"
        rx="3"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="2"
      />
      <circle cx="-7" cy="0" r="2.6" fill={ink} />
      <circle cx="7" cy="0" r="2.6" fill={ink} />
      <path
        d="M-6 7h12l-6 9z"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M-16 30l32 22" stroke="#7b5233" strokeWidth="5" />
      <rect
        x="8"
        y="44"
        width="24"
        height="18"
        rx="3"
        fill="#a67c44"
        stroke={ink}
        strokeWidth="2"
      />
      <rect
        x="12"
        y="40"
        width="16"
        height="10"
        fill="#fff8ec"
        stroke={ink}
        strokeWidth="1.5"
      />
    </g>
  );
}

function Postbox({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-20"
        y="-34"
        width="40"
        height="68"
        rx="8"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-20 -26q20 -18 40 0z"
        fill="#96281b"
        stroke={ink}
        strokeWidth="2"
      />
      <rect x="-13" y="-20" width="26" height="6" rx="3" fill={ink} />
      <rect
        x="-17"
        y="-6"
        width="34"
        height="18"
        fill="#fff8ec"
        stroke={ink}
        strokeWidth="1.5"
      />
      <Label x={0} y={7} size={11}>
        POST
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const lines = wrap(renderPostText(level, setup), 29);
  // The meaning choice is written on the letter, so only gaps get a stamp.
  const gaps = level.mode === 'finale-owners' ? 3 : undefined;
  const marks = postMarks(level, setup).slice(0, gaps);
  const solved = outcome === 'solved';
  return (
    <>
      <Room look="post" floor={222} />
      {/* Parcels on a shelf */}
      <g stroke={ink} strokeWidth="1.5">
        <rect x="16" y="34" width="30" height="26" rx="2" fill="#dcb583" />
        <rect x="50" y="42" width="30" height="18" rx="2" fill="#c9a06b" />
        <rect x="22" y="18" width="20" height="16" rx="2" fill="#e8c99a" />
      </g>
      <path
        d="M31 34v26M16 46h30M65 42v18M32 18v16"
        stroke="#a33d05"
        strokeWidth="2"
      />
      <rect x="10" y="60" width="78" height="7" rx="2" fill="#7b5233" />
      <path d="M20 67v9l9-9M78 67v9l-9-9" fill="#5d3d24" />
      {/* The letter on the counter */}
      <rect
        x="102"
        y="24"
        width="272"
        height="142"
        rx="8"
        fill="#5d3d24"
        opacity=".16"
      />
      <rect
        x="96"
        y="18"
        width="272"
        height="142"
        rx="8"
        fill="#fffdf6"
        stroke="#7b5233"
        strokeWidth="2.5"
      />
      <path d="M97 26q0-7 8-7h254q8 0 8 7v22H97z" fill="#f3e2c2" />
      <Label x={226} y={39} size={16}>
        {solved ? 'Ready to post!' : 'Stamp the gaps'}
      </Label>
      <g fill="#c0392b" transform="translate(344 34)" aria-hidden="true">
        <path d="M-11-10h22v20h-22z" />
        <path d="M-8-7h16v14h-16z" fill="#fff8ec" />
        <path d="M0-5l1.6 3.4 3.7.4-2.8 2.5.8 3.7L0 3.1-3.3 5l.8-3.7-2.8-2.5 3.7-.4z" />
      </g>
      {[0, 1, 2, 3, 4].map((row) => (
        <path
          key={row}
          d={`M112 ${82 + row * 19}h240`}
          stroke="#8fb3cc"
          strokeWidth="1"
          opacity=".35"
        />
      ))}
      {lines.map((line, index) => (
        <Label key={`${index}-${line}`} x={232} y={76 + index * 19} size={16}>
          {line}
        </Label>
      ))}
      {/* Stamp tray: one stamp per gap, changing with the setup */}
      <rect
        x="92"
        y="212"
        width={marks.length * 70 + 12}
        height="14"
        rx="5"
        fill="#5d3d24"
      />
      {marks.map((mark, index) => (
        <g key={index} transform={`translate(${132 + index * 70} 200)`}>
          <circle
            cy="-24"
            r="8"
            fill="#a86f3d"
            stroke={ink}
            strokeWidth="1.5"
          />
          <path
            d="M-6-19h12l3 6h-18z"
            fill="#8a5a33"
            stroke={ink}
            strokeWidth="1.5"
          />
          <rect
            x="-30"
            y="-14"
            width="60"
            height="32"
            rx="6"
            fill={STAMP_COLOURS[index % STAMP_COLOURS.length]}
            stroke={ink}
            strokeWidth="2"
          />
          <Label
            x={0}
            y={7}
            size={fitSize([mark], mark.length > 3 ? 13 : 19, 52)}
            fill="#ffffff"
          >
            {mark}
          </Label>
        </g>
      ))}
      <Pippa x={420} y={108} />
      <Label x={420} y={200} size={15}>
        Pippa
      </Label>
      <Postbox x={46} y={194} />
    </>
  );
}

export function Tools({ level, setup, readOnly }: SceneProps) {
  const text = renderPostText(level, setup);
  if (readOnly)
    return (
      <p style={{ whiteSpace: 'pre-line', margin: 0 }}>
        {`Your letter: ${text}`}
      </p>
    );
  return (
    <div className="grid gap-2">
      <p
        style={{
          borderInlineStart: '3px solid #c0392b',
          paddingInlineStart: 10,
          margin: 0,
          whiteSpace: 'pre-line',
          fontWeight: 600,
        }}
      >
        {`Your letter:\n${text}`}
      </p>
      <p style={{ margin: 0 }}>
        Read it aloud. Does each stamp match the sentence: telling, asking,
        feeling, listing or speaking?
      </p>
    </div>
  );
}

export function Opening() {
  const rawId = useId();
  const id = `post-open-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#f7ead2" />
          <stop offset="1" stopColor="#e8cf9f" />
        </linearGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id})`} />
      <rect y="152" width="480" height="28" fill="#a67c44" />
      <rect
        x="120"
        y="34"
        width="240"
        height="104"
        rx="10"
        fill="#fffdf6"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Label x={240} y={66} size={21}>
        The Punctuation Post
      </Label>
      <Label x={240} y={96} size={17}>
        Stamp . ? ! , and “ ”
      </Label>
      <Label x={240} y={122} size={15}>
        Letters that make sense can fly
      </Label>
      <Postbox x={62} y={112} />
      <Pippa x={420} y={74} scale={0.92} />
      <Label x={420} y={162} size={15}>
        Pippa
      </Label>
    </>
  );
}

export function model({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, ball, disc } = b;
  room(b, 6.2, 3.6, 3.2, {
    wall: '#dbe9ee',
    floor: '#b98a5c',
    trim: '#7b5233',
  });
  // Parcels on a shelf.
  box(-2.35, 1.5, -1.45, 1.25, 0.08, 0.5, '#7b5233');
  for (const [x, y, w, h, color] of [
    [-2.6, 1.75, 0.5, 0.42, '#dcb583'],
    [-2.05, 1.69, 0.42, 0.3, '#c9a06b'],
    [-2.56, 2.1, 0.36, 0.28, '#e8c99a'],
  ] as const) {
    box(x, y, -1.45, w, h, 0.38, color);
    box(x, y, -1.45, 0.05, h + 0.01, 0.39, '#c0392b');
  }
  // The postbox.
  disc(-2.4, 0.55, -0.75, 0.66, 1.1, 0.66, '#c0392b', { rough: 0.4 });
  ball(-2.4, 1.1, -0.75, 0.7, 0.36, 0.7, '#a93226', { rough: 0.4 });
  box(-2.4, 0.88, -0.43, 0.4, 0.06, 0.06, '#2a1a1c');
  box(-2.4, 0.56, -0.42, 0.34, 0.26, 0.03, '#fff8ec', {
    print: { text: 'POST', letters: 0.12 },
  });
  // The letter, as large as a poster, with every mark in its place.
  sign(b, [0.2, 1.95, -1.2], [3.5, 1.75], renderPostText(level, setup), {
    letters: 0.23,
    board: '#fffdf6',
  });
  posts(b, 0.2, -1.28, 2.8, 1.2);
  // The counter, with one stamp for each gap.
  box(0.1, 0.36, 0.25, 3.3, 0.72, 0.8, '#a8693c', {
    print: { grid: [4, 1], ink: '#7b4a28' },
  });
  box(0.1, 0.75, 0.25, 3.44, 0.08, 0.92, '#7b4a28');
  const gaps = level.mode === 'finale-owners' ? 3 : undefined;
  const marks = postMarks(level, setup).slice(0, gaps);
  marks.forEach((mark, index) => {
    const x = 0.1 + (index - (marks.length - 1) / 2) * 0.8;
    const color = STAMP_COLOURS[index % STAMP_COLOURS.length];
    box(x, 0.98, 0.3, 0.68, 0.38, 0.36, color, {
      print: { text: mark, ink: '#ffffff', letters: 0.3 },
    });
    disc(x, 1.25, 0.3, 0.12, 0.18, 0.12, '#8a5a33');
    ball(x, 1.38, 0.3, 0.22, 0.2, 0.22, '#a86f3d');
  });
  solids.push(...place(pippa(), [2.4, 0, 0.8], 0.8, -26));
  return {
    solids,
    focus: [0, 1.2, 0],
    distance: 7,
    sky: '#eaf3f6',
    horizon: '#dcc7a4',
    lighting: 'day',
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.8,
  };
}
