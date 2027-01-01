import { useId } from 'react';
import type { Model3D } from '../three-d/model';
import {
  plankControls,
  plankIndex,
  plankLabel,
} from '@studytomy/game-engine/story-bridge';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Outdoor } from './backdrops';
import { bram, place } from './cast-3d';
import { bench } from './physics-kit';
import { sign, tree } from './set-3d';

const PLANK_COLOURS = ['#ae5a1c', '#2e7d6b', '#4b6ea6', '#9b5ea7'];
const PLANK_X = [82, 202, 322];

/** Bram the beaver, with tool belt, big teeth and a flat tail. */
function Bram({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M14 34q30 4 34 22q-22 10 -40 -2z"
        fill="#6b4a2f"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M22 40l18 12M34 38l8 16"
        stroke={ink}
        strokeWidth="1.4"
        opacity="0.5"
      />
      <ellipse
        cx="0"
        cy="26"
        rx="21"
        ry="27"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="34" rx="12" ry="18" fill="#d9b98a" />
      <rect
        x="-20"
        y="18"
        width="40"
        height="9"
        fill="#5d3d24"
        stroke={ink}
        strokeWidth="1.5"
      />
      <rect
        x="-6"
        y="19"
        width="12"
        height="7"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="1.2"
      />
      <circle
        cx="-15"
        cy="-20"
        r="7"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="15"
        cy="-20"
        r="7"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="0"
        cy="-4"
        r="19"
        fill="#a06a3c"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="7" rx="11" ry="9" fill="#e8cf9f" />
      <circle cx="-7" cy="-8" r="2.4" fill={ink} />
      <circle cx="7" cy="-8" r="2.4" fill={ink} />
      <ellipse cx="0" cy="2" rx="5" ry="3.6" fill={ink} />
      <rect
        x="-6"
        y="10"
        width="12"
        height="10"
        rx="2"
        fill="#ffffff"
        stroke={ink}
        strokeWidth="1.6"
      />
      <line x1="0" y1="10" x2="0" y2="20" stroke={ink} strokeWidth="1.4" />
      <Label x={0} y={70} size={14}>
        Bram
      </Label>
    </g>
  );
}

function Riverbank({ id, height }: { id: string; height: number }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#bfe3f2" />
          <stop offset="1" stopColor="#eaf6ec" />
        </linearGradient>
        <linearGradient id={`${id}river`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#4aa3c7" />
          <stop offset="1" stopColor="#2e7da8" />
        </linearGradient>
      </defs>
      <rect width="480" height={height} fill={`url(#${id})`} />
      <circle
        cx="42"
        cy="34"
        r="20"
        fill="#f7c948"
        stroke="#e0a81e"
        strokeWidth="2"
      />
      {list(4).map((i) => (
        <g
          key={i}
          transform={`translate(${70 + i * 118} ${30 + (i % 2) * 14})`}
        >
          <ellipse rx="26" ry="11" fill="#ffffff" opacity="0.9" />
          <ellipse cx="16" cy="4" rx="18" ry="9" fill="#ffffff" opacity="0.9" />
        </g>
      ))}
      <rect y={height - 74} width="480" height="74" fill={`url(#${id}river)`} />
      {list(9).map((i) => (
        <path
          key={i}
          d={`M${18 + i * 54} ${height - 52 + (i % 3) * 14}q14 -7 28 0`}
          stroke="#dff3fb"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          opacity="0.75"
        />
      ))}
      <path d={`M0 ${height - 74}h86l-14 74H0z`} fill="#7fae5a" />
      <path d={`M480 ${height - 74}h-86l14 74h72z`} fill="#7fae5a" />
    </>
  );
}

function BridgeDeck({
  level,
  setup,
  onSet,
  readOnly,
  outcome,
  deckY,
}: SceneProps & { deckY: number }) {
  const controls = plankControls(level);
  const solved = outcome === 'solved';
  return (
    <>
      {/* The finished ends of the bridge, on each bank */}
      {[
        [-4, 26],
        [384, 100],
      ].map(([x, width]) => (
        <rect
          key={x}
          x={x}
          y={deckY + 4}
          width={width}
          height="26"
          fill="#9a6b42"
          stroke={ink}
          strokeWidth="2"
        />
      ))}
      <path
        d={`M18 ${deckY - 44}q184 74 368 0`}
        stroke="#7b5233"
        strokeWidth="5"
        fill="none"
      />
      {PLANK_X.flatMap((x) => [x - 40, x + 40]).map((x) => {
        const t = (x - 18) / 368;
        return (
          <path
            key={x}
            d={`M${x} ${deckY - 44 + 148 * t * (1 - t)}V${deckY + 4}`}
            stroke="#a87b50"
            strokeWidth="3"
          />
        );
      })}
      {[18, 386].map((x) => (
        <g key={x}>
          <rect
            x={x - 7}
            y={deckY - 52}
            width="14"
            height="92"
            rx="3"
            fill="#7b5233"
            stroke={ink}
            strokeWidth="1.6"
          />
          <circle cx={x} cy={deckY - 55} r="7" fill="#f2b01e" />
        </g>
      ))}
      {controls.map((control, index) => {
        const x = PLANK_X[index] ?? 82 + index * 120;
        const tilt = solved ? 0 : [-2.4, 1.8, -1.6][index % 3];
        return (
          <g key={control.key}>
            <g transform={`rotate(${tilt} ${x} ${deckY + 17})`}>
              <rect
                x={x - 58}
                y={deckY}
                width="116"
                height="34"
                rx="5"
                fill={PLANK_COLOURS[index % PLANK_COLOURS.length]}
                stroke={ink}
                strokeWidth="2.5"
              />
              <path
                d={`M${x - 50} ${deckY + 7}h72M${x - 34} ${deckY + 28}h84`}
                stroke="#fff"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity=".35"
              />
              {[-49, 49].map((dx) => (
                <circle
                  key={dx}
                  cx={x + dx}
                  cy={deckY + 17}
                  r="2.6"
                  fill="#fff3d6"
                  stroke={ink}
                />
              ))}
              <Label x={x} y={deckY + 22} size={14} fill="#ffffff">
                {control.short}
              </Label>
            </g>
            {!readOnly && onSet && (
              <rect
                className="ls-game-touch"
                x={x - 58}
                y={deckY - 8}
                width="116"
                height="50"
                fill="transparent"
                onClick={() => {
                  const current = plankIndex(
                    level,
                    control.key,
                    setup[control.key],
                  );
                  const next =
                    control.options[(current + 1) % control.options.length];
                  if (next) onSet(control.key, next.value);
                }}
              />
            )}
          </g>
        );
      })}
    </>
  );
}

/** The river and its banks below the bridge. */
function River() {
  const id = useId();
  return (
    <Outdoor look="river" horizon={178} sun={[216, 26]}>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#7cc6df" />
          <stop offset="1" stopColor="#3487b0" />
        </linearGradient>
      </defs>
      <path d="M36 178H372q14 40 44 82H-8q34-42 44-82z" fill={`url(#${id})`} />
      <path
        d="M30 200q12-6 24 0t24 0M150 250q12-6 24 0t24 0M352 226q12-6 24 0t24 0M262 190q12-6 24 0t24 0"
        stroke="#e3f6fc"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        opacity=".8"
      />
    </Outdoor>
  );
}

function wrap(text: string, max: number): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > max) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

export function Scene(props: SceneProps) {
  const { level, setup } = props;
  const controls = plankControls(level);
  return (
    <>
      <River />
      <BridgeDeck {...props} deckY={88} />
      {controls.map((control, index) => {
        const x = PLANK_X[index] ?? 82 + index * 120;
        const lines = wrap(
          plankLabel(level, control.key, setup[control.key]),
          16,
        );
        return (
          <g key={control.key}>
            <path
              d={`M${x - 36} 122v16M${x + 36} 122v16`}
              stroke="#a87b50"
              strokeWidth="3"
            />
            <rect
              x={x - 58}
              y="136"
              width="116"
              height="112"
              rx="9"
              fill="#fff8ec"
              stroke="#7b5233"
              strokeWidth="2"
            />
            <text
              x={x}
              textAnchor="middle"
              fontSize="11.6"
              fontWeight="700"
              fill={ink}
            >
              {lines.map((line, row) => (
                <tspan
                  key={row}
                  x={x}
                  y={196 + (row - (lines.length - 1) / 2) * 15.5}
                >
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
      <Bram x={432} y={54} scale={0.86} />
    </>
  );
}

export function Tools({ level, setup, readOnly }: SceneProps) {
  const controls = plankControls(level);
  return (
    <>
      <p>
        <strong>Your story bridge so far:</strong>{' '}
        {controls
          .map(
            (control) =>
              `${control.short.toLowerCase()} — ${plankLabel(level, control.key, setup[control.key])}`,
          )
          .join('; ')}
        .
      </p>
      {!readOnly && (
        <p>
          Change any plank below, or tap a plank in the picture to try its next
          idea.
        </p>
      )}
    </>
  );
}

export function Opening() {
  const id = useId();
  const labels: [string, string][] = [
    ['Opening', PLANK_COLOURS[0]],
    ['Problem', PLANK_COLOURS[1]],
    ['Ending', PLANK_COLOURS[2]],
  ];
  return (
    <>
      <style>{`@media (prefers-reduced-motion: no-preference) {
        @keyframes river-drift {0% {transform:translateX(0)} 100% {transform:translateX(18px)}}
        .river-drift {animation:river-drift 2.6s ease-in-out infinite alternate}
      }`}</style>
      <Riverbank id={id} height={180} />
      <g className="river-drift">
        {list(6).map((i) => (
          <path
            key={i}
            d={`M${30 + i * 76} ${146 + (i % 2) * 16}q14 -7 28 0`}
            stroke="#ffffff"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            opacity="0.8"
          />
        ))}
      </g>
      {[70, 190, 310, 400].map((x) => (
        <rect
          key={x}
          x={x}
          y="104"
          width="12"
          height="44"
          fill="#7b5233"
          stroke={ink}
          strokeWidth="1.6"
        />
      ))}
      {labels.map(([label, colour], index) => {
        const x = PLANK_X[index];
        return (
          <g key={label}>
            <rect
              x={x - 58}
              y="72"
              width="116"
              height="34"
              rx="5"
              fill={colour}
              stroke={ink}
              strokeWidth="2.5"
            />
            <Label x={x} y={94} size={14} fill="#ffffff">
              {label}
            </Label>
          </g>
        );
      })}
      <path
        d="M24 56h432"
        stroke="#7b5233"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <Bram x={438} y={34} scale={0.72} />
    </>
  );
}

export function model({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, ball, disc, rod } = b;
  // The river runs from the back to the front, between two grassy banks.
  box(0, -0.14, 0, 6.4, 0.16, 3.8, '#3f9ac0', { rough: 0.25 });
  for (let i = 0; i < 9; i++)
    box(
      -1.7 + (i % 3) * 1.6 + (i % 2) * 0.2,
      -0.05,
      -1.5 + Math.floor(i / 3) * 1.45,
      0.5,
      0.02,
      0.07,
      '#d9f1fa',
      {
        castShadow: false,
      },
    );
  for (const side of [-1, 1]) {
    box(side * 2.72, 0, 0, 1, 0.36, 3.8, '#8a6a42');
    box(side * 2.72, 0.2, 0, 1.06, 0.08, 3.86, '#86bd62');
  }
  for (const [x, z, s] of [
    [-2.2, 1.35, 0.4],
    [2.15, -1.3, 0.34],
    [-2.18, -1.5, 0.3],
  ])
    ball(x, 0.02, z, s, s * 0.7, s, '#9aa3a0', { rough: 0.95 });
  tree(b, -2.75, -1.35, 0.95);
  tree(b, 2.85, -1.45, 0.85);
  // Three planks of the story, from the opening on the left to the ending.
  for (const z of [-0.95, -0.15]) box(0, 0.86, z, 4.9, 0.12, 0.12, '#6b4a2e');
  for (const x of [-2.1, -0.7, 0.7, 2.1])
    for (const z of [-0.95, -0.15])
      disc(x, 0.62, z, 0.15, 1.6, 0.15, '#7b5233');
  plankControls(level).forEach((control, index) => {
    const x = -1.4 + index * 1.4;
    const color = PLANK_COLOURS[index % PLANK_COLOURS.length];
    for (let i = 0; i < 4; i++)
      box(x - 0.51 + i * 0.34, 0.97, -0.55, 0.32, 0.08, 1.02, color);
    sign(b, [x, 1.56, -1], [1.26, 0.3], control.short, {
      board: color,
      ink: '#ffffff',
      letters: 0.18,
    });
    for (const side of [-0.52, 0.52])
      rod(x + side, 1, x + side, 0.78, -0.02, 0.02, '#e8d6a8');
    sign(
      b,
      [x, 0.36, 0.02],
      [1.26, 0.92],
      plankLabel(level, control.key, setup[control.key]),
      { letters: 0.16 },
    );
  });
  rod(-2.45, 1.75, 2.45, 1.75, -1, 0.05, '#d9b87a');
  solids.push(...place(bram(), [2.6, 0.24, 0.85], 0.75, -26));
  return {
    solids,
    focus: [0, 0.85, 0],
    distance: 6.5,
    sky: '#a9dbf5',
    horizon: '#fdf0d5',
    lighting: 'day',
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.8,
  };
}
