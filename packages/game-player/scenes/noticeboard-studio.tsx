import { useId } from 'react';
import type { Model3D } from '../three-d/model';
import {
  noticeboardStudio,
  renderNoticeText,
} from '@studytomy/game-engine/noticeboard-studio';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';
import { place, polly } from './cast-3d';
import { bench } from './physics-kit';
import { room } from './set-3d';

const PIN_COLOURS = ['#c0392b', '#2e7d6b', '#7b5ea7', '#d98a1f'];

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
  return lines;
}

/** Polly the parrot announcer on her perch, crest up and bow tie on. */
function Polly({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        transform="translate(0 19)"
        d="M-6 -34q-16 -18 -24 -14q10 16 18 24zM2 -38q-4 -22 -14 -26q2 18 8 28zM10 -34q6 -20 16 -22q-2 18 -10 28z"
        fill="#d98a1f"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <ellipse
        cx="0"
        cy="36"
        rx="20"
        ry="27"
        fill="#2e9e5b"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="44" rx="11" ry="17" fill="#bfe8c9" />
      <path
        d="M-19 24q-15 14 -8 34q10 -5 12 -24z"
        fill="#1f7a45"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M19 24q15 14 8 34q-10 -5 -12 -24z"
        fill="#1f7a45"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="0"
        cy="2"
        r="19"
        fill="#35b567"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="-11" cy="9" rx="6" ry="5" fill="#f6c453" opacity="0.85" />
      <ellipse cx="11" cy="9" rx="6" ry="5" fill="#f6c453" opacity="0.85" />
      <circle cx="-7" cy="0" r="2.6" fill={ink} />
      <circle cx="7" cy="0" r="2.6" fill={ink} />
      <path
        d="M-7 6q7 -4 14 0q-1 11 -7 13q-6 -2 -7 -13z"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M0 26l-12 -6v12zM0 26l12 -6v12z"
        fill="#7b5ea7"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <line
        x1="-26"
        y1="66"
        x2="26"
        y2="66"
        stroke="#7b5233"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <line
        x1="0"
        y1="66"
        x2="0"
        y2="86"
        stroke="#7b5233"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </g>
  );
}

function MiniPoster({
  x,
  y,
  colour,
  text,
}: {
  x: number;
  y: number;
  colour: string;
  text: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-30"
        y="-38"
        width="60"
        height="76"
        rx="5"
        fill="#fffdf6"
        stroke={ink}
        strokeWidth="1.5"
      />
      <rect x="-30" y="-38" width="60" height="18" rx="5" fill={colour} />
      <circle
        cx="0"
        cy="-34"
        r="4"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="1"
      />
      <Label x={0} y={2} size={12}>
        {text}
      </Label>
      <path
        d="M-20 12h40M-20 22h32"
        stroke="#8d99ae"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Bullet points and numbered steps each start a line of their own. */
const listed = (text: string) => text.replace(/ (?=• |[23]\. )/g, '\n');

/** The chosen line for each part of the notice, in reading order. */
function sections(level: SceneProps['level'], setup: SceneProps['setup']) {
  return noticeboardStudio.controls(level, setup).flatMap((control) => {
    if (control.kind !== 'choice') return [];
    const line = control.options.find(
      (option) => option.value === setup[control.key],
    );
    return [{ key: control.key, line: listed(line?.label ?? '…') }];
  });
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const parts = sections(level, setup);
  const roomy = parts.reduce((sum, part) => sum + part.line.length, 0) < 150;
  const size = roomy ? 15 : 13;
  const step = roomy ? 18 : 15;
  const gap = parts.length > 3 ? 7 : 10;
  const wrapped = parts.map((part) => wrap(part.line, roomy ? 38 : 44));
  const rows = wrapped.reduce((sum, lines) => sum + lines.length, 0);
  const height = rows * step + (parts.length - 1) * gap;
  const tops = wrapped.map(
    (_, index) =>
      130 -
      height / 2 +
      wrapped.slice(0, index).reduce((sum, w) => sum + w.length, 0) * step +
      index * gap,
  );
  const solved = outcome === 'solved';
  return (
    <>
      <Room look="studio" floor={236} />
      {/* Cork noticeboard with the notice pinned part by part */}
      <rect
        x="10"
        y="8"
        width="362"
        height="222"
        rx="10"
        fill="#c99a63"
        stroke="#7b5233"
        strokeWidth="5"
      />
      {list(26).map((i) => (
        <circle
          key={i}
          cx={20 + ((i * 131) % 342)}
          cy={18 + ((i * 47) % 200)}
          r={1.5 + (i % 3) * 0.6}
          fill="#8f6235"
          opacity=".35"
        />
      ))}
      <rect x="29" y="43" width="330" height="182" rx="4" opacity=".2" />
      <rect
        x="25"
        y="38"
        width="332"
        height="184"
        rx="4"
        fill="#fffdf6"
        stroke="#d8c8a8"
        strokeWidth="1.5"
      />
      <rect
        x="96"
        y="13"
        width="190"
        height="24"
        rx="6"
        fill={solved ? '#2e7d6b' : '#01304c'}
      />
      <Label x={191} y={30} size={15} fill="#ffffff">
        {solved ? 'Pinned and ready!' : 'Design the notice'}
      </Label>
      {parts.map((part, index) => {
        const lines = wrapped[index];
        const colour = PIN_COLOURS[index % PIN_COLOURS.length];
        return (
          <g key={part.key}>
            <rect
              x="36"
              y={tops[index]}
              width="5"
              height={lines.length * step - 2}
              rx="2.5"
              fill={colour}
            />
            <circle
              cx="38.5"
              cy={tops[index] + 3}
              r="6"
              fill={colour}
              stroke={ink}
              strokeWidth="1.5"
            />
            <text fontSize={size} fontWeight="700" fill={ink}>
              {lines.map((line, row) => (
                <tspan key={row} x="52" y={tops[index] + (row + 0.76) * step}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
      <Polly x={426} y={106} />
      <Label x={426} y={214} size={15}>
        Polly
      </Label>
      <Label x={191} y={253} size={14}>
        Purpose + audience = the right words
      </Label>
    </>
  );
}

export function Tools({ level, setup, readOnly }: SceneProps) {
  const text = renderNoticeText(level, setup);
  if (readOnly)
    return (
      <p style={{ whiteSpace: 'pre-line', margin: 0 }}>
        {`Your notice: ${text}`}
      </p>
    );
  return (
    <div className="grid gap-2">
      <p
        style={{
          borderInlineStart: '3px solid #2e7d6b',
          paddingInlineStart: 10,
          margin: 0,
          whiteSpace: 'pre-line',
          fontWeight: 600,
        }}
      >
        {`Your notice:\n${text}`}
      </p>
      <p style={{ margin: 0 }}>
        Read it as your audience. Does every line fit the purpose and the
        readers?
      </p>
    </div>
  );
}

export function Opening() {
  const rawId = useId();
  const id = `board-open-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#e8f3ec" />
          <stop offset="1" stopColor="#bcdcc9" />
        </linearGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id})`} />
      <rect y="154" width="480" height="26" fill="#7b5233" />
      <rect
        x="104"
        y="20"
        width="272"
        height="122"
        rx="10"
        fill="#c99a63"
        stroke="#7b5233"
        strokeWidth="4"
      />
      <rect
        x="120"
        y="34"
        width="240"
        height="94"
        rx="6"
        fill="#fffdf6"
        stroke={ink}
        strokeWidth="2"
      />
      <Label x={240} y={66} size={20}>
        The Noticeboard Studio
      </Label>
      <Label x={240} y={94} size={16}>
        Inform · persuade · instruct
      </Label>
      <Label x={240} y={118} size={15}>
        The right words for the right readers
      </Label>
      {PIN_COLOURS.map((colour, index) => (
        <circle
          key={colour}
          cx={140 + index * 66}
          cy={28}
          r="8"
          fill={colour}
          stroke={ink}
          strokeWidth="2"
        />
      ))}
      <MiniPoster x={52} y={86} colour="#7b5ea7" text="READ" />
      <Polly x={428} y={66} scale={0.88} />
      <Label x={428} y={164} size={15}>
        Polly
      </Label>
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, ball, disc } = b;
  room(b, 6.2, 3.6, 3.3, {
    wall: '#e6e0f2',
    floor: '#b98a5c',
    trim: '#7b5233',
  });
  // The cork board, with each part of the notice pinned in reading order.
  box(-0.35, 1.75, -1.42, 4.3, 2.66, 0.08, '#7b4a28');
  box(-0.35, 1.75, -1.37, 4.14, 2.5, 0.06, '#c99a63');
  box(
    -0.35,
    2.83,
    -1.3,
    2.3,
    0.28,
    0.04,
    outcome === 'solved' ? '#2e7d6b' : '#01304c',
    {
      print: {
        text: outcome === 'solved' ? 'Pinned and ready!' : 'Design the notice',
        ink: '#ffffff',
        letters: 0.18,
      },
    },
  );
  const parts = sections(level, setup);
  // A longer part gets a taller sheet, so all the words stay one size.
  const lines = parts.map(({ line }) => wrap(line, 44).length);
  const share =
    (2.08 - (parts.length - 1) * 0.07) / lines.reduce((a, n) => a + n + 0.6, 0);
  let top = 2.65;
  parts.forEach((part, index) => {
    const high = Math.min((lines[index] + 0.6) * share, 0.95);
    box(-0.35, top - high / 2, -1.32, 3.9, high, 0.03, '#fffdf6', {
      print: { text: part.line, letters: 0.19 },
    });
    ball(
      -2.22,
      top - 0.09,
      -1.27,
      0.13,
      0.13,
      0.1,
      PIN_COLOURS[index % PIN_COLOURS.length],
      {
        rough: 0.3,
      },
    );
    top -= high + 0.07;
  });
  // A craft table with card, scissors handles and pots of paint.
  box(-0.9, 0.5, 0.35, 2.3, 0.08, 0.85, '#a8693c');
  for (const x of [-1.95, 0.15])
    for (const z of [0.02, 0.68]) box(x, 0.23, z, 0.1, 0.46, 0.1, '#7b4a28');
  ['#f2b01e', '#e88ca0', '#7fb5b5'].forEach((color, i) =>
    box(-1.55 + i * 0.12, 0.56 + i * 0.02, 0.35, 0.6, 0.02, 0.44, color, {
      turn: [i * 11 - 10, 0],
    }),
  );
  PIN_COLOURS.forEach((color, i) => {
    disc(-0.6 + i * 0.22, 0.64, 0.45, 0.17, 0.2, 0.17, '#eef2f4');
    disc(-0.6 + i * 0.22, 0.745, 0.45, 0.14, 0.02, 0.14, color);
  });
  solids.push(...place(polly(), [2.4, 0, 0.7], 0.82, -26));
  return {
    solids,
    focus: [0, 1.3, 0],
    distance: 7.1,
    sky: '#efeaf8',
    horizon: '#dcc7a4',
    lighting: 'day',
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.8,
  };
}
