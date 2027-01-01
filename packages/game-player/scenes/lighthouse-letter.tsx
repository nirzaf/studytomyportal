import type { ReactNode } from 'react';
import {
  BRIGHT,
  MAKES_LIGHT,
  OBJECTS,
  SCENES,
  harbourLight,
  mirrorSends,
} from '@studytomy/game-engine/lighthouse-letter';
import { items } from '@studytomy/game-engine/level';
import type { Model3D, Solid } from '../three-d/model';
import {
  Arrow,
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

import { place, stick } from './grade7-props';

const night = '#1d2b4f';
const day = '#cfe8f7';
const glow = '#ffd166';

function Room({
  dark = true,
  children,
}: {
  dark?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <rect width="480" height="260" fill={dark ? night : day} />
      <rect
        y="210"
        width="480"
        height="50"
        fill={dark ? '#14213d' : '#9fc5a8'}
      />
      {dark &&
        list(36).map((i) => (
          <circle
            key={i}
            cx={8 + i * 13}
            cy={5 + ((i * 47) % 179)}
            r={i % 4 ? 0.9 : 1.6}
            fill="#aaceff"
            opacity=".6"
          />
        ))}
      {/* The harbour outside: a headland, its quay and ripples. */}
      <path
        d="M0 210v-12q38-20 84-8t70 20zM480 210v-20q-46-10-84 6t-62 14z"
        fill={dark ? '#182443' : '#7fb08c'}
      />
      <path
        d="M20 224h52M118 236h70M214 220h44M300 240h62M392 226h60M60 250h38M240 252h30M420 250h34"
        stroke={dark ? '#4d6aa3' : '#c9e3d0'}
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".28"
      />
      {children}
    </>
  );
}

/** A soft Sun symbol with its safety reminder, never drawn bright enough to dazzle. */
function Sun({ x, y, r = 26 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      {list(12).map((i) => (
        <path
          key={i}
          transform={`translate(${x} ${y}) rotate(${i * 30})`}
          d={`M0 ${r + 3}v7`}
          stroke="#ffcf62"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      <circle cx={x} cy={y} r={r + 10} fill={glow} opacity="0.3" />
      <circle cx={x} cy={y} r={r} fill="#f4b740" stroke={ink} strokeWidth="2" />
    </g>
  );
}

function Flame({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle r="16" fill={glow} opacity="0.35" />
      <path
        d="M0 -14C8 -4 7 6 0 8C-7 6 -8 -4 0 -14z"
        fill="#f59e0b"
        stroke={ink}
        strokeWidth="1.5"
      />
      <rect
        x="-5"
        y="8"
        width="10"
        height="26"
        fill="#f8f1e5"
        stroke={ink}
        strokeWidth="1.5"
      />
    </g>
  );
}

function LightObject({ id }: { id: string }) {
  const silver = '#b7d1de',
    warm = '#ffb63e';
  switch (id) {
    case 'mirror':
      return (
        <>
          <rect
            x="-19"
            y="-25"
            width="38"
            height="50"
            rx="7"
            stroke="#cc8050"
            strokeWidth="5"
            fill={silver}
          />
          <path d="M-14 4L5-18M-5 13l18-19" stroke="#fff" strokeWidth="4" />
        </>
      );
    case 'candle':
    case 'candles':
      return <Flame x={0} y={-9} scale={1.05} />;
    case 'sun':
      return <Sun x={0} y={0} r={17} />;
    case 'headlights':
      return (
        <g stroke={ink} strokeWidth="2">
          <path d="M-26 15v-18l6-4 6-13h28l6 13 6 4v18z" fill="#ef6549" />
          <path d="M-15-7l5-10h20l5 10z" fill="#b0dced" />
          {[-17, 17].map((x) => (
            <g key={x}>
              <rect x={x - 6} y="12" width="12" height="9" rx="3" fill={ink} />
              <circle cx={x} cy="3" r="7" fill="#fff7a9" />
            </g>
          ))}
          <path d="M-6 2H6M-6 7H6" />
        </g>
      );
    case 'puddle':
      return (
        <>
          <path
            d="M-26-2Q-16-13 2-7Q28-11 24 2Q31 14 8 12Q-19 15-20 8Q-32 4-26-2"
            fill="#62addd"
          />
          <path
            d="M-18 1q4-4 15-4M-3 6q8 3 14 0"
            stroke="white"
            fill="none"
            strokeWidth="2"
          />
        </>
      );
    case 'tv':
      return (
        <>
          <path d="M0 12v9M-14 21h28" stroke={silver} strokeWidth="5" />
          <rect
            x="-26"
            y="-21"
            width="52"
            height="35"
            rx="3"
            fill="#7bd3f5"
            stroke="#111b36"
            strokeWidth="4"
          />
          <path d="M-22 9L-6-10 3 1 11-7 22 9" fill="#2e7d5d" />
          <circle cx="9" cy="-11" r="5" fill="#ffdb79" />
        </>
      );
    case 'bulb':
      return (
        <>
          <path
            d="M-8 11Q-8 8-15-3C-26-38 26-38 15-3Q8 8 8 11Z"
            fill="#ffdd6a"
            stroke="#fff6ce"
            strokeWidth="3"
          />
          <path
            d="M-7-8L0 8 7-8"
            stroke="#ed8e31"
            fill="none"
            strokeWidth="3"
          />
          <path d="M-8 15H8M-8 20H8M-4 25H4" stroke={silver} strokeWidth="4" />
        </>
      );
    case 'tap':
      return (
        <g stroke={silver} strokeWidth="8" fill="none">
          <path d="M-17 24V1Q-17-5-9-5H8Q19-5 19 8M-25 23H-8M-15-18H4M-5-18V-4" />
          <path d="M19 12l-5 8a5 5 0 0 0 10 0z" stroke="none" fill="#88d9fa" />
        </g>
      );
    case 'lava':
      return (
        <>
          <path d="M-28 19l19-31H8l20 31" fill="#913630" />
          <path d="M-8-12h16l8 20-11-8-4 14-5-13-12 7z" fill="#ff6930" />
          <path d="M-4-15l-5-8M6-16l4-10" stroke={warm} strokeWidth="4" />
        </>
      );
    case 'torch':
      return (
        <g transform="rotate(37)">
          <rect x="-8" y="-7" width="16" height="37" rx="6" fill="#ee7045" />
          <path d="M-16-18H16L10-3H-10z" fill={silver} />
          <ellipse cy="-18" rx="17" ry="5" fill="#fff59b" />
          <circle cy="7" r="4" fill={ink} />
        </g>
      );
    case 'fabric':
      return (
        <>
          <path d="M-21-21l38 4 7 35-39 4z" fill="#b366bb" />
          {[-11, 0, 11].map((x, i) => (
            <path
              key={x}
              transform={`translate(${x} ${i % 2 ? 8 : -6})`}
              d="M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2z"
              fill="#ffeac3"
            />
          ))}
        </>
      );
    case 'fireworks':
      return (
        <>
          {list(12).map((i) => (
            <g key={i} transform={`rotate(${i * 30})`}>
              <path
                d="M0-6V-19"
                stroke={i % 2 ? '#ffc64a' : '#ff8ba7'}
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cy="-25" r="1.8" fill="#ffefac" />
            </g>
          ))}
        </>
      );
    case 'floodlights':
      return (
        <>
          <path d="M0 0V26M-9 25H9" stroke={silver} strokeWidth="5" />
          <rect x="-25" y="-24" width="50" height="31" rx="3" fill={ink} />
          {list(6).map((i) => (
            <circle
              key={i}
              cx={(i % 3) * 15 - 15}
              cy={-15 + Math.floor(i / 3) * 13}
              r="6"
              fill="#fff5b3"
            />
          ))}
        </>
      );
    case 'lanterns':
      return (
        <>
          <path d="M0-27V27" stroke="#ed9231" strokeWidth="4" />
          <ellipse rx="18" ry="21" fill="#ef7954" />
          <path
            d="M-12-16H12M-18-5H18M-18 5H18M-12 16H12"
            stroke="#ffcd73"
            strokeWidth="3"
          />
        </>
      );
  }
}

function Kitten() {
  return (
    <g fill="#f29e45" stroke={ink} strokeWidth="1.7">
      <path d="M-19-20l2-14 12 10Q0-26 5-24l12-10 2 14Q26 7 0 7Q-26 7-19-20Z" />
      <path d="M-12 4Q-24 22 0 22Q24 22 12 4" />
      <path
        d="M13 13q21 3 16-13"
        stroke="#f29e45"
        strokeWidth="6"
        fill="none"
      />
      <ellipse cy="-5" rx="10" ry="6" fill="#ffe8c1" stroke="none" />
      <path d="M-3-8H3L0-5Z" fill={ink} />
      {[-9, 9].map((x) => (
        <circle key={x} cx={x} cy="-13" r="2.2" fill={ink} />
      ))}
    </g>
  );
}

/** One object on the tray, drawn glowing when it makes light and shiny when it does not. */
function Thing({
  id,
  x,
  y,
  picked,
}: {
  id: string;
  x: number;
  y: number;
  picked?: string;
}) {
  const makes = MAKES_LIGHT.has(id);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-34"
        y="-34"
        width="68"
        height="68"
        rx="10"
        fill={makes ? '#3b4a74' : '#2b3a63'}
        stroke={
          picked === 'yes' ? glow : picked === 'no' ? '#9aa5b1' : '#56648c'
        }
        strokeWidth="3"
      />
      {makes && <circle r="28" fill={glow} opacity=".13" />}
      <LightObject id={id} />
      <Label x={0} y={107} size={13} fill={picked === 'yes' ? glow : '#d4e5fa'}>
        {picked === 'yes' ? 'Yes' : 'No'}
      </Label>
      <Lines x={0} y={50} text={OBJECTS[id]} size={11} width={14} fill="#fff" />
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'sources') {
    const things = items(goal.items);
    return (
      <Room>
        <Label x={240} y={28} fill="#fff">
          Which things make their own light?
        </Label>
        {things.map((id, i) => (
          <Thing
            key={id}
            id={id}
            x={45 + i * 78}
            y={110}
            picked={String(setup[id] ?? '')}
          />
        ))}
      </Room>
    );
  }

  if (mode === 'jobs') {
    const power = (value: unknown) =>
      value === 'high' ? 1 : value === 'low' ? 0.35 : 0;
    const pitch = power(setup.pitch);
    const cabin = power(setup.cabin);
    return (
      <Room>
        <rect
          x="20"
          y="50"
          width="210"
          height="150"
          rx="10"
          fill="#2f7d4f"
          opacity={0.35 + pitch * 0.65}
        />
        <path
          d="M32 64H218V187H32ZM125 64V187M32 96H55V154H32M218 96H195V154H218"
          stroke="#e2ffdc"
          strokeWidth="2"
          opacity={0.2 + pitch * 0.7}
          fill="none"
        />
        <circle
          cx="125"
          cy="125"
          r="25"
          fill="none"
          stroke="white"
          opacity={pitch}
        />
        {[70, 180].map((x) => (
          <g key={x}>
            <path d={`M${x} 34V64`} stroke="#8d9ab5" strokeWidth="5" />
            <ellipse
              cx={x}
              cy="26"
              rx="38"
              ry="22"
              fill={glow}
              opacity={pitch * 0.35}
            />
            <rect
              x={x - 26}
              y="12"
              width="52"
              height="26"
              rx="4"
              fill="#41506f"
              stroke="#8d9ab5"
              strokeWidth="2"
            />
            {list(6).map((i) => (
              <g
                key={i}
                transform={`translate(${x - 16 + (i % 3) * 16} ${19 + Math.floor(i / 3) * 12})`}
              >
                <circle r="4.5" fill="#66728c" />
                <circle r="4.5" fill="#fff3bf" opacity={pitch} />
              </g>
            ))}
          </g>
        ))}
        <g
          transform="translate(125 125)"
          opacity={0.3 + pitch * 0.7}
          stroke={ink}
          strokeWidth="1.4"
        >
          <circle r="9" fill="#fff" />
          <path d="M0-4L4-1L2.500 4H-2.500L-4-1z" fill={ink} />
          <path d="M0-4V-9M4-1L8.500-3M2.500 4L5.300 7.300M-2.500 4L-5.300 7.300M-4-1L-8.500-3" />
        </g>
        <Label x={125} y={230} fill="#fff">
          Football pitch
        </Label>
        <rect
          x="250"
          y="70"
          width="210"
          height="110"
          rx="50"
          fill="#d8dee9"
          opacity={0.25 + cabin * 0.75}
        />
        <rect x="272" y="73" width="166" height="7" rx="3.5" fill="#66728c" />
        <rect
          x="272"
          y="73"
          width="166"
          height="7"
          rx="3.5"
          fill="#fff3bf"
          opacity={Math.min(1, cabin * 1.4)}
        />
        <path
          d="M268 80H442L456 150Q440 178 410 178H300Q270 178 254 150z"
          fill={glow}
          opacity={cabin * 0.28}
        />
        {/* Four seats, each beside its own window on the night sky. */}
        {list(4).map((i) => (
          <g key={i} transform={`translate(${280 + i * 44} 0)`}>
            <rect
              x="3"
              y="86"
              width="20"
              height="26"
              rx="9"
              fill="#14213d"
              stroke="#aab6c9"
              strokeWidth="2.5"
            />
            <circle cx="10" cy="96" r="1.2" fill="#fff" />
            <circle cx="16" cy="103" r="1" fill="#fff" />
            <path
              d="M0 126q0-8 7-8t7 8v24h16q4 0 4 5v7H4q-4 0-4-5z"
              fill="#4a6fae"
              stroke={ink}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M14 144h18"
              stroke="#d6dfee"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        ))}
        <Label x={355} y={230} fill="#fff">
          Plane cabin
        </Label>
      </Room>
    );
  }

  if (mode === 'candle') {
    return (
      <Room>
        <rect x="40" y="170" width="400" height="16" fill="#8a5a2b" />
        <rect
          x="250"
          y="40"
          width="160"
          height="130"
          rx="8"
          fill="#9fb6c9"
          stroke="#e5edf3"
          strokeWidth="6"
        />
        <Flame x={170} y={135} />
        <g transform="translate(91 147)">
          <Kitten />
        </g>
        <g opacity=".83">
          <Flame x={297} y={135} />
          <g transform="translate(364 147) scale(-1 1)">
            <Kitten />
          </g>
          <path
            d="M262 109l52-57M299 98l36-43"
            stroke="white"
            strokeWidth="4"
            opacity=".64"
          />
        </g>
        <Label x={330} y={30} fill="#fff">
          Mirror
        </Label>
        {tested && (
          <Lines
            x={240}
            y={220}
            text="Cover the mirror: one flame is left."
            size={14}
            width={40}
            fill="#fff"
          />
        )}
      </Room>
    );
  }

  if (mode === 'bright') {
    return (
      <Room>
        {items(goal.items).map((id, i) => {
          const bright = BRIGHT[id];
          const picked = setup[id];
          return (
            <g key={id} transform={`translate(${60 + i * 120} 110)`}>
              <circle
                r={bright ? 44 : 24}
                fill={glow}
                opacity={bright ? 0.5 : 0.25}
              />
              <g transform="scale(1.55)">
                <LightObject id={id} />
              </g>
              <Label x={0} y={80} size={13} fill="#fff">
                {SCENES[id]}
              </Label>
              {picked && (
                <Label x={0} y={98} size={12} fill={glow}>
                  {String(picked)}
                </Label>
              )}
            </g>
          );
        })}
      </Room>
    );
  }

  if (mode === 'corner') {
    const on = setup.lamp === 'on';
    const open = setup.shutter === 'open';
    const goes = mirrorSends(String(setup.tilt));
    const targetY = goal.target === 'north' ? 40 : 220;
    const endY = goes === 'north' ? 40 : goes === 'south' ? 220 : 130;
    const reached = on && open && goes === goal.target;
    return (
      <Room>
        {on && <circle cx="55" cy="130" r="42" fill={glow} opacity=".22" />}
        <g stroke={ink} strokeWidth="2" strokeLinejoin="round">
          <path
            d="M42 100a13 13 0 0 1 26 0"
            fill="none"
            stroke="#8d9ab5"
            strokeWidth="4"
          />
          <path d="M32 110l8-10h30l8 10z" fill="#d1563f" />
          <rect
            x="34"
            y="110"
            width="42"
            height="38"
            fill={on ? '#fff3bf' : '#6b7280'}
          />
          <path d="M48 110v38M62 110v38" stroke="#41506f" />
          <path
            d="M55 120q8 9 0 18q-8-9 0-18z"
            fill={on ? '#f59e0b' : '#41506f'}
          />
          <rect x="30" y="148" width="50" height="8" rx="2" fill="#d1563f" />
        </g>
        <rect
          x="150"
          y="100"
          width="12"
          height="60"
          fill={open ? 'none' : '#475569'}
          stroke="#94a3b8"
          strokeWidth="2"
        />
        <line
          x1="280"
          y1={goes === 'north' ? 150 : 110}
          x2="320"
          y2={goes === 'north' ? 110 : 150}
          stroke="#e5edf3"
          strokeWidth="8"
          transform={goes === 'back' ? 'rotate(45 300 130)' : undefined}
        />
        <polygon
          points={`300,${targetY - 16} 306,${targetY - 4} 318,${targetY - 2} 308,${targetY + 6} 312,${targetY + 18} 300,${targetY + 10} 288,${targetY + 18} 292,${targetY + 6} 282,${targetY - 2} 294,${targetY - 4}`}
          fill={reached && tested ? glow : '#94a3b8'}
        />
        {on && (
          <Arrow
            from={[80, 130]}
            to={open ? [290, 130] : [148, 130]}
            color={glow}
          />
        )}
        {on &&
          open &&
          tested &&
          (goes === 'back' ? (
            <Arrow from={[290, 130]} to={[180, 130]} color={glow} dashed />
          ) : (
            <Arrow
              from={[300, 130]}
              to={[300, endY + (goes === 'north' ? 20 : -20)]}
              color={glow}
            />
          ))}
        <Label x={55} y={175} size={13} fill="#fff">
          Lamp
        </Label>
        <Label x={156} y={185} size={13} fill="#fff">
          Shutter
        </Label>
      </Room>
    );
  }

  if (mode === 'cave') {
    const light =
      setup.colours === 'bright' ? 1 : setup.colours === 'dim' ? 0.4 : 0;
    return (
      <Room>
        {/* A rocky mouth, with a shelf of books inside. */}
        <path
          d="M0 260V74L52 48 96 52 150 18 214 26 262 10 330 30 372 26 428 56 480 66V260z"
          fill="#39425f"
        />
        <path
          d="M34 260V120L66 84 118 66 168 46 240 38 316 46 366 68 416 88 446 126V260z"
          fill="#0b1020"
        />
        <path
          d="M14 110l26-20M70 62l30-4M176 34l40-2M296 28l36 12M424 72l26 14M456 120l12 22M8 170l20-8"
          stroke="#56618a"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse
          cx="150"
          cy="120"
          rx="112"
          ry="78"
          fill={glow}
          opacity={light * 0.16}
        />
        <g transform="translate(120 66)">
          <path d="M0-24V-8" stroke="#8d9ab5" strokeWidth="3" />
          <path d="M-12-2L0-10 12-2z" fill="#8d9ab5" />
          <rect x="-9" y="-2" width="18" height="22" fill="#41506f" />
          <rect
            x="-9"
            y="-2"
            width="18"
            height="22"
            fill={glow}
            opacity={light}
          />
          <path d="M-12 20h24M0-2v22" stroke="#8d9ab5" strokeWidth="3" />
        </g>
        <g opacity={light} stroke={ink} strokeWidth="2" strokeLinejoin="round">
          <path d="M150 196H330V206H150z" fill="#8a5a2b" />
          {(
            [
              ['#e63946', '#777'],
              ['#2a9d8f', '#666'],
              ['#f4a261', '#888'],
              ['#3a7bd5', '#6f6f6f'],
            ] as const
          ).map(([colour, grey], i) => (
            <g
              key={colour}
              transform={`translate(${168 + i * 26} ${i % 2 ? 122 : 130})`}
            >
              <rect
                width="24"
                height={i % 2 ? 74 : 66}
                rx="2"
                fill={light > 0.5 ? colour : grey}
              />
              <path d="M4 12H20M4 18H20" stroke="#fff" />
            </g>
          ))}
          <path
            d="M278 190Q292 180 304 190Q316 180 330 190V170Q316 160 304 170Q292 160 278 170z"
            fill={light > 0.5 ? '#fff6df' : '#bbb'}
          />
          <path d="M304 170V190" />
        </g>
        <Label x={240} y={240} fill="#fff">
          The Reading Cave
        </Label>
      </Room>
    );
  }

  if (mode === 'studio') {
    const sunX = goal.sun === 'left' ? 70 : 410;
    const litLeft = setup.lit === 'left';
    return (
      <Room>
        <Sun x={sunX} y={120} />
        <circle
          cx="240"
          cy="120"
          r="70"
          fill="#1e3a5f"
          stroke={ink}
          strokeWidth="3"
        />
        <path
          d={
            goal.sun === 'left'
              ? 'M240 50A70 70 0 0 0 240 190z'
              : 'M240 50A70 70 0 0 1 240 190z'
          }
          fill="#3fa7d6"
        />
        {(setup.lit === 'all' ? [200, 280] : [litLeft ? 200 : 280]).map((x) => (
          <Label
            key={x}
            x={x}
            y={125}
            size={13}
            fill={(x === 200) === (goal.sun === 'left') ? '#0b1f33' : '#fff'}
          >
            Lit?
          </Label>
        ))}
        <Lines
          x={240}
          y={225}
          text="Never look straight at the Sun."
          size={14}
          width={40}
          fill="#fff"
        />
      </Room>
    );
  }

  if (mode === 'harbours') {
    const turn = Number(setup.turn ?? 0);
    const light = harbourLight(turn);
    const rad = (turn * Math.PI) / 180;
    const museum = [
      240 - 60 * Math.cos(rad),
      130 - 20 * Math.sin(rad),
    ] as const;
    const other = [240 + 60 * Math.cos(rad), 130 + 20 * Math.sin(rad)] as const;
    return (
      <Room>
        <Sun x={50} y={130} r={22} />
        <circle
          cx="240"
          cy="130"
          r="70"
          fill="#1e3a5f"
          stroke={ink}
          strokeWidth="3"
        />
        <path d="M240 60A70 70 0 0 0 240 200z" fill="#3fa7d6" />
        <circle
          cx={museum[0]}
          cy={museum[1]}
          r="9"
          fill="#e63946"
          stroke="#fff"
          strokeWidth="2"
        />
        <circle
          cx={other[0]}
          cy={other[1]}
          r="9"
          fill="#2a9d8f"
          stroke="#fff"
          strokeWidth="2"
        />
        <path
          d="M240 60V200"
          stroke="#f1f6ff"
          strokeDasharray="3 4"
          opacity=".65"
        />
        <circle cx="326" cy="65" r="5" stroke="white" fill="#e63946" />
        <circle cx="326" cy="90" r="5" stroke="white" fill="#2a9d8f" />
        <Label x={338} y={70} size={13} fill="#fff" anchor="start">
          {`Museum: ${light}`}
        </Label>
        <Label x={338} y={95} size={13} fill="#fff" anchor="start">
          {`Other harbour: ${harbourLight(turn + 180)}`}
        </Label>
        {light === 'edge' && (
          <Label x={240} y={238} fill="#fff" size={14}>
            Both are on the edge between day and night.
          </Label>
        )}
        <circle cx="420" cy="190" r="16" fill="#e5e7eb" />
        <Label x={420} y={230} size={12} fill="#fff">
          Moon
        </Label>
      </Room>
    );
  }

  // The letter desk: our window and their picture side by side.
  return (
    <Room dark={false}>
      <rect
        x="40"
        y="40"
        width="180"
        height="140"
        rx="8"
        fill={night}
        stroke={ink}
        strokeWidth="4"
      />
      {list(6).map((i) => (
        <circle
          key={i}
          cx={60 + i * 28}
          cy={60 + (i % 3) * 30}
          r="3"
          fill="#fff"
        />
      ))}
      <rect
        x="260"
        y="40"
        width="180"
        height="140"
        rx="8"
        fill={day}
        stroke={ink}
        strokeWidth="4"
      />
      <Sun x={400} y={80} r={18} />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${42 + i * 220} 42)`}>
          <path
            d="M0 106q22-9 44 0t44 0t44 0t44 0v30H0z"
            fill={i ? '#369cc2' : '#153557'}
          />
          <path d="M32 112l8-47h21l8 47z" fill={i ? '#fff5cb' : '#c4cfde'} />
          <path d="M36 86H64L66 96H34Z" fill="#e2593d" />
          <rect
            x="37"
            y="49"
            width="27"
            height="18"
            fill={i ? '#84c9e5' : glow}
            stroke={ink}
            strokeWidth="3"
          />
          <path d="M30 49l20-14 20 14z" fill="#da4b36" />
          {!i && <path d="M64 52L173 18V84L64 62Z" fill={glow} opacity=".26" />}
        </g>
      ))}
      <Label x={130} y={205}>
        Our window
      </Label>
      <Label x={350} y={205}>
        Their picture
      </Label>
    </Room>
  );
}

const box = (
  at: Solid['at'],
  size: Solid['size'],
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({
  shape: 'box',
  at,
  size,
  color,
  ...extra,
});
const ball = (
  at: Solid['at'],
  r: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({
  shape: 'sphere',
  at,
  size: [r, r, r],
  color,
  ...extra,
});

const steel = '#9cbdcd';
const sculpt = (
  shape: Solid['shape'],
  at: Solid['at'],
  size: Solid['size'],
  color: string,
  extra: Partial<Solid> = {},
): Solid => box(at, size, color, { shape, ...extra });
function source(id: string): Solid[] {
  const hot = '#fff0a2',
    copper = '#d77a44',
    amber = '#fcb956';
  const s: Solid[] = [];
  switch (id) {
    case 'sun':
    case 'fireworks':
      for (const i of list(12)) {
        const a = (i * Math.PI) / 6;
        const c = id === 'sun' ? amber : ['#ff779f', hot, '#86ddff'][i % 3];
        s.push(
          stick(
            [0.119 * Math.cos(a), 0.354 + 0.119 * Math.sin(a), 0],
            [0.304 * Math.cos(a), 0.354 + 0.304 * Math.sin(a), 0],
            0.026,
            c,
            { glow: 0.86 },
          ),
        );
        if (id === 'fireworks')
          s.push(
            ball(
              [0.367 * Math.cos(a), 0.354 + 0.367 * Math.sin(a), 0],
              0.046,
              c,
              { glow: 1 },
            ),
          );
      }
      s.push(
        ball([0, 0.354, 0], id === 'sun' ? 0.399 : 0.08, hot, { glow: 0.78 }),
      );
      break;
    case 'mirror':
      s.push(
        box([0, 0.353, 0], [0.506, 0.706, 0.09], copper),
        box([0, 0.356, 0.049], [0.414, 0.605, 0.022], steel, {
          metal: true,
          rough: 0.2,
        }),
        stick([-0.15, 0.328, 0.065], [0.071, 0.587, 0.065], 0.038, '#fffdf8'),
      );
      break;
    case 'candle':
    case 'candles':
      s.push(
        sculpt('cylinder', [0, 0.047, 0], [0.42, 0.094, 0.42], copper, {
          metal: true,
        }),
        sculpt('cylinder', [0, 0.258, 0], [0.223, 0.395, 0.223], '#fff2dc'),
        stick([0, 0.449, 0], [0, 0.533, 0], 0.035, ink),
        sculpt('sphere', [0, 0.572, 0], [0.151, 0.221, 0.148], amber, {
          glow: 1,
        }),
        sculpt('cone', [0, 0.668, 0], [0.143, 0.236, 0.141], hot, { glow: 1 }),
      );
      break;
    case 'bulb':
      s.push(
        ball([0, 0.456, 0], 0.472, hot, { glow: 1 }),
        sculpt('cylinder', [0, 0.216, 0], [0.212, 0.182, 0.216], amber, {
          taper: 1.377,
          glow: 0.68,
        }),
      );
      for (const y of [0.039, 0.097, 0.155])
        s.push(
          sculpt('cylinder', [0, y, 0], [0.279, 0.049, 0.278], steel, {
            metal: true,
          }),
        );
      break;
    case 'puddle':
      for (const i of list(3))
        s.push(
          sculpt(
            'sphere',
            [-0.123 + i * 0.119, 0.028, i % 2 ? 0.074 : -0.069],
            [0.437, 0.046, 0.339],
            '#338dd4',
            { rough: 0.064 },
          ),
        );
      s.push(
        sculpt(
          'torus',
          [0.055, 0.058, 0.051],
          [0.253, 0.013, 0.214],
          '#c0ebfa',
        ),
      );
      break;
    case 'headlights':
      s.push(
        box([0, 0.26, 0], [0.623, 0.242, 0.405], '#cd4132'),
        box([0, 0.446, 0], [0.467, 0.209, 0.266], '#d74632'),
        box([0, 0.457, 0.134], [0.391, 0.146, 0.04], '#619fc5'),
      );
      for (const k of [-1, 1])
        s.push(
          sculpt(
            'cylinder',
            [0.228 * k, 0.135, 0.073],
            [0.145, 0.26, 0.145],
            ink,
          ),
          ball([0.207 * k, 0.272, 0.221], 0.127, hot, { glow: 1 }),
        );
      for (const y of [0.229, 0.279, 0.329])
        s.push(box([0, y, 0.21], [0.207, 0.021, 0.022], ink));
      break;
    case 'tv':
      s.push(
        box([0, 0.035, 0], [0.323, 0.056, 0.251], ink),
        stick([0, 0.044, 0], [0, 0.259, 0], 0.066, ink),
        box([0, 0.388, 0], [0.657, 0.453, 0.089], ink),
        box([0, 0.388, 0.051], [0.568, 0.371, 0.023], '#5bcff1', {
          glow: 0.47,
        }),
        sculpt(
          'cone',
          [-0.089, 0.305, 0.067],
          [0.304, 0.202, 0.046],
          '#2c8774',
        ),
        ball([0.139, 0.484, 0.076], 0.115, hot, { glow: 0.74 }),
      );
      break;
    case 'tap':
      s.push(
        stick([-0.141, 0, 0], [-0.141, 0.42, 0], 0.146, steel, { metal: true }),
        stick([-0.207, 0.426, 0], [0.205, 0.426, 0], 0.146, steel, {
          metal: true,
        }),
        stick([0.145, 0.452, 0], [0.145, 0.287, 0], 0.136, steel, {
          metal: true,
        }),
        stick([-0.107, 0.458, 0], [-0.107, 0.616, 0], 0.061, steel, {
          metal: true,
        }),
        stick([-0.269, 0.62, 0], [0.063, 0.62, 0], 0.076, steel, {
          metal: true,
        }),
        sculpt('sphere', [0.146, 0.169, 0], [0.084, 0.131, 0.085], '#42beef'),
      );
      break;
    case 'lava':
      s.push(
        sculpt('cylinder', [0, 0.17, 0], [0.697, 0.34, 0.66], '#833528', {
          sides: 7,
          taper: 0.484,
        }),
        sculpt('cylinder', [0, 0.339, 0], [0.326, 0.039, 0.319], '#ff671c', {
          glow: 1,
        }),
      );
      for (const k of [-1, 0, 1])
        s.push(
          stick(
            [0, 0.387, 0.103],
            [k * 0.181, 0.081, 0.26],
            0.055,
            k ? '#ff7a17' : '#ffc313',
            { glow: 1 },
          ),
          ball([k * 0.107, 0.512 - k * 0.054, 0.03], 0.056, amber, { glow: 1 }),
        );
      break;
    case 'torch':
      s.push(
        sculpt('cylinder', [0, 0.235, 0], [0.234, 0.465, 0.234], '#c74933'),
        ball([0, 0.26, 0.116], 0.087, ink),
        sculpt('cylinder', [0, 0.525, 0], [0.236, 0.196, 0.236], steel, {
          metal: true,
          taper: 1.69,
        }),
        sculpt('cylinder', [0, 0.632, 0], [0.364, 0.029, 0.364], hot, {
          glow: 1,
        }),
      );
      break;
    case 'fabric':
      for (const i of list(7))
        s.push(
          sculpt(
            'capsule',
            [i * 0.068 - 0.201, 0.289, 0],
            [0.079, 0.542, 0.068],
            '#ad61cb',
          ),
          ball(
            [i * 0.068 - 0.201, 0.196 + (i % 2) * 0.168, 0.046],
            0.055,
            '#ffefbd',
            { metal: true },
          ),
        );
      break;
    case 'floodlights':
      s.push(
        stick([0, 0, 0], [0, 0.59, 0], 0.066, steel),
        box([0, 0.569, 0], [0.626, 0.342, 0.089], ink),
      );
      for (const i of list(6))
        s.push(
          ball(
            [
              -0.197 + (i % 3) * 0.197,
              0.491 + Math.floor(i / 3) * 0.155,
              0.054,
            ],
            0.145,
            hot,
            { glow: 1 },
          ),
        );
      break;
    case 'lanterns':
      s.push(
        sculpt('sphere', [0, 0.381, 0], [0.424, 0.573, 0.424], '#e96a46', {
          glow: 0.37,
        }),
        stick([0, 0.017, 0], [0, 0.724, 0], 0.091, copper),
      );
      for (const i of list(5))
        s.push(
          sculpt(
            'torus',
            [0, 0.176 + i * 0.102, 0],
            [0.461 - 0.031 * (i - 2) ** 2, 0.036, 0.461 - 0.031 * (i - 2) ** 2],
            amber,
          ),
        );
      break;
  }
  return s;
}
function kitten(): Solid[] {
  const ginger = '#f3a35d';
  return [
    sculpt('sphere', [0, 0.194, 0], [0.361, 0.412, 0.274], ginger),
    ball([0, 0.466, 0], 0.455, ginger),
    ball([0, 0.417, 0.183], 0.162, '#ffebda'),
    ball([0, 0.427, 0.261], 0.043, ink),
    stick([0.119, 0.088, 0], [0.348, 0.23, 0], 0.073, ginger),
    ...[-1, 1].flatMap((k) => [
      sculpt('cone', [k * 0.152, 0.659, 0], [0.176, 0.225, 0.155], ginger, {
        sides: 3,
      }),
      ball([k * 0.095, 0.509, 0.192], 0.064, ink),
      ball([k * 0.111, 0.046, 0.102], 0.129, '#f9bc83'),
    ]),
  ];
}

/** A small world on a table: lamps glow, mirrors shine and the globe can turn. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome);
  const { mode, goal } = level;
  const table = box([0, -0.1, 0], [3.4, 0.1, 2], '#5a3a20');
  const nightView = (solids: Solid[], distance: number): Model3D => ({
    solids: place(solids, [0, 0, 0], 25),
    focus: [0, 0.342, 0],
    distance,
    lighting: 'studio',
    sky: '#0d1d40',
    horizon: '#32416b',
    sun: [2, 4, 4],
  });
  if (mode === 'sources' || mode === 'bright') {
    const ids = items(goal.items),
      n = ids.length;
    const solids: Solid[] = [
      box([0, -0.125, 0], [n * 0.833, 0.135, 0.864], '#784938'),
      box([0, -0.14, 0.44], [n * 0.822, 0.037, 0.03], '#eeb757'),
    ];
    for (const [i, id] of ids.entries()) {
      const x = (i - (n - 1) / 2) * 0.83;
      const yes = setup[id] === 'yes' || setup[id] === 'bright';
      solids.push(
        sculpt(
          'cylinder',
          [x, -0.022, 0],
          [0.761, 0.081, 0.761],
          yes ? '#f3bf47' : '#8a9eb8',
        ),
        ...place(source(id), [x, 0.021, 0], -7),
      );
    }
    return nightView(solids, n === 6 ? 4.14 : 3.09);
  }
  if (mode === 'jobs') {
    const power = (v: unknown) => (v === 'high' ? 1 : v === 'low' ? 0.23 : 0);
    const pitch = power(setup.pitch),
      cabin = power(setup.cabin);
    const solids: Solid[] = [
      table,
      box(
        [-0.82, -0.011, 0],
        [1.412, 0.083, 1.41],
        pitch === 1 ? '#348143' : '#275540',
      ),
      box([0.789, 0.053, 0], [1.25, 0.102, 0.929], '#bcc9d8'),
      box([0.789, 0.422, -0.386], [1.25, 0.77, 0.084], '#d1e3f3'),
    ];
    for (const k of [-1, 1]) {
      const x = -0.819 + k * 0.567;
      solids.push(
        ...place(
          source('floodlights').map((b) =>
            b.glow
              ? {
                  ...b,
                  glow: pitch,
                  color: pitch === 1 ? '#fff4a9' : '#887d70',
                }
              : b,
          ),
          [x, 0.033, -0.533],
          0,
          0.759,
        ),
        box([x, 0.039, 0], [0.028, 0.014, 1.229], '#ebf2da'),
        box([-0.82, 0.039, k * 0.61], [1.157, 0.015, 0.026], '#eff6df'),
      );
    }
    solids.push(
      sculpt('torus', [-0.82, 0.053, 0], [0.522, 0.03, 0.522], '#fff7d4'),
      ball([-0.646, 0.124, 0.131], 0.152, '#ffefe4'),
    );
    for (const i of list(3)) {
      const x = 0.402 + i * 0.387;
      solids.push(
        box([x, 0.199, 0.018], [0.321, 0.183, 0.343], '#435887'),
        box([x, 0.353, -0.109], [0.319, 0.396, 0.114], '#506597'),
        sculpt('capsule', [x, 0.652, -0.333], [0.19, 0.215, 0.036], '#223258'),
      );
    }
    solids.push(
      box(
        [0.79, 0.821, -0.199],
        [1.244, 0.072, 0.435],
        cabin === 1 ? '#fff6c7' : '#b3a883',
        { glow: cabin },
      ),
    );
    return {
      ...nightView(solids, 3.37),
      lamps: [
        {
          at: [-0.83, 0.944, 0.18],
          color: '#fff4c3',
          power: pitch * 2,
          reach: 1.74,
        },
        {
          at: [0.738, 0.759, 0.081],
          color: '#ffcc91',
          power: cabin,
          reach: 1.05,
        },
      ],
    };
  }
  if (mode === 'candle') {
    const s = [
      table,
      ...place(kitten(), [-1.148, 0, 0.206], 13),
      ...place(source('candle'), [-0.476, 0, 0.22]),
      box([0.704, 0.457, -0.208], [1.334, 1.054, 0.119], '#b8794f'),
      box([0.704, 0.45, -0.118], [1.217, 0.918, 0.054], '#88a6ba', {
        metal: true,
        rough: 0.27,
      }),
    ];
    // Flatten the reflected silhouettes into the glass so orbiting reveals only one real candle.
    const reflected = [
      ...place(source('candle'), [0.409, 0.062, 0], 0, 0.907),
      ...place(kitten(), [0.922, 0.062, 0], -11, 0.907),
    ];
    for (const body of reflected)
      s.push({
        ...body,
        at: [body.at[0], body.at[1], -0.07 + 0.091 * body.at[2]],
        size: [body.size[0], body.size[1], body.size[2] * 0.089],
        clear: 0.28,
        glow: 0,
      });
    return {
      ...nightView(s, 2.915),
      lamps: [
        {
          at: [-0.48, 0.591, 0.231],
          color: '#ff9c49',
          power: 0.58,
          reach: 1.3,
        },
      ],
    };
  }
  if (mode === 'corner') {
    const on = setup.lamp === 'on';
    const open = setup.shutter === 'open';
    const goes = mirrorSends(String(setup.tilt));
    const beam: Solid[] = [];
    if (on)
      beam.push(
        box(
          [open ? -0.45 : -0.9, 0.15, 0],
          [open ? 1.5 : 0.6, 0.03, 0.03],
          glow,
          { glow: 1, clear: 0.5 },
        ),
      );
    if (on && open && tested && goes === 'back') {
      // A return arrow lies on the incoming ray for a head-on reflection.
      for (const z of [-0.085, 0.085])
        beam.push(
          stick([-0.12, 0.15, z], [-0.28, 0.15, 0], 0.037, glow, { glow: 0.9 }),
        );
    }
    if (on && open && tested && goes !== 'back')
      beam.push(
        box(
          [0.3, 0.15, goes === 'north' ? -0.4 : 0.4],
          [0.03, 0.03, 0.8],
          glow,
          { glow: 1, clear: 0.5 },
        ),
      );
    return {
      solids: [
        table,
        box([-1.3, 0.15, 0], [0.3, 0.25, 0.25], on ? glow : '#6b7280', {
          glow: on ? 0.8 : 0,
        }),
        ...(open ? [] : [box([-0.6, 0.15, 0], [0.04, 0.35, 0.35], '#475569')]),
        box([0.3, 0.15, 0], [0.5, 0.16, 0.04], '#e5edf3', {
          metal: true,
          // Incoming light runs along +x. The mirror bisects it and the return direction, with north at −z.
          turn: [goes === 'north' ? 45 : goes === 'south' ? -45 : 90, 0],
        }),
        box(
          [0.3, 0.15, goal.target === 'north' ? -0.8 : 0.8],
          [0.25, 0.25, 0.05],
          on && open && tested && goes === goal.target ? glow : '#94a3b8',
          {
            glow: on && open && tested && goes === goal.target ? 1 : 0,
          },
        ),
        ...beam,
      ],
      focus: [0, 0.1, 0],
      distance: 3.95,
      sky: night,
    };
  }
  if (mode === 'cave') {
    const light =
      setup.colours === 'bright' ? 1 : setup.colours === 'dim' ? 0.4 : 0;
    return {
      solids: [
        table,
        ball([0, 0.4, -0.6], 1.4, '#0b1020'),
        ...(light > 0
          ? [
              box(
                [0, 0.12, 0.3],
                [0.7, 0.04, 0.5],
                light === 1 ? '#ffffff' : '#a1a1a1',
              ),
              box(
                [-0.15, 0.15, 0.3],
                [0.25, 0.02, 0.2],
                light === 1 ? '#e63946' : '#666666',
              ),
              box(
                [0.15, 0.15, 0.3],
                [0.25, 0.02, 0.2],
                light === 1 ? '#2a9d8f' : '#777777',
              ),
              ball([-0.6, 0.5, 0.3], 0.08, glow, { glow: light }),
            ]
          : []),
      ],
      focus: [0, 0.2, 0.3],
      distance: 2.6,
      sky: night,
    };
  }
  if (mode === 'studio' || mode === 'harbours') {
    const sunLeft = mode === 'harbours' || goal.sun === 'left';
    const turn = mode === 'harbours' ? Number(setup.turn ?? 0) : 0;
    const rad = (turn * Math.PI) / 180;
    // Start with both markers in view, looking down the globe’s axis.
    const yaw = 25;
    const angle = (yaw * Math.PI) / 180;
    const side = sunLeft ? -1 : 1;
    const sx = side * 1.32;
    const radius = 0.5;
    const markers: Solid[] = [];
    if (mode === 'harbours') {
      for (const sign of [1, -1]) {
        const x = -sign * radius * Math.cos(rad),
          along = sign * radius * Math.sin(rad);
        markers.push(
          ball(
            [
              x,
              0.5 + along * Math.cos((22 * Math.PI) / 180),
              -along * Math.sin((22 * Math.PI) / 180),
            ],
            0.102,
            sign === 1 ? '#e63946' : '#2a9d8f',
            {
              glow: 0.36,
            },
          ),
        );
      }
      markers.push(ball([1.2, 0.8, -0.4], 0.19, '#e5e7eb'));
    }
    return {
      solids: place(
        [
          ball([sx, 0.5, 0], 0.37, '#f4b740', { glow: 1 }),
          ball([0, 0.5, 0], radius * 2, '#3fa7d6'),
          ...markers,
        ],
        [0, 0, 0],
        yaw,
      ),
      focus: [0, 0.5, 0],
      distance: 3.4,
      sun: [side * 6 * Math.cos(angle), 0, -side * 6 * Math.sin(angle)],
      lamps: [
        {
          at: [
            side * 4.5 * Math.cos(angle),
            0.5,
            -side * 4.5 * Math.sin(angle),
          ],
          power: 15,
          color: '#fff2ce',
          reach: 10,
        },
      ],
      lighting: 'night',
      sky: night,
    };
  }
  const harbour: Solid[] = [table];
  for (const k of [-1, 1]) {
    const x = k * 0.787;
    harbour.push(
      box([x, 0.565, 0], [1.478, 1.235, 0.129], '#77462f'),
      box([x, 0.575, 0.075], [1.348, 1.073, 0.058], k < 0 ? night : day),
      box(
        [x, 0.147, 0.12],
        [1.341, 0.194, 0.117],
        k < 0 ? '#153654' : '#1a9ab7',
      ),
      sculpt(
        'cylinder',
        [x - 0.177, 0.431, 0.176],
        [0.347, 0.589, 0.287],
        '#ecead0',
        { taper: 0.57 },
      ),
      sculpt(
        'cylinder',
        [x - 0.177, 0.407, 0.176],
        [0.302, 0.105, 0.286],
        '#cf4835',
        { taper: 0.916 },
      ),
      box(
        [x - 0.177, 0.782, 0.163],
        [0.228, 0.157, 0.149],
        k < 0 ? glow : '#73adbc',
        { glow: k < 0 ? 0.92 : 0 },
      ),
      sculpt(
        'cone',
        [x - 0.177, 0.915, 0.174],
        [0.33, 0.162, 0.289],
        '#ae3e34',
      ),
    );
    if (k < 0)
      for (const i of list(8))
        harbour.push(
          ball(
            [x + 0.037 + 0.073 * i, 0.605 + 0.113 * ((i * 7) % 4), 0.138],
            0.033,
            '#fff6d0',
            { glow: 0.92 },
          ),
        );
    else harbour.push(...place(source('sun'), [1.132, 0.691, 0.135], 0, 0.522));
  }
  return nightView(harbour, 3.36);
}
