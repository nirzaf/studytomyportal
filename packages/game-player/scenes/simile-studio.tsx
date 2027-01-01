import { useId } from 'react';
import type { Model3D } from '../three-d/model';
import { paintingText } from '@studytomy/game-engine/simile-studio';
import {
  Label,
  fitSize,
  ink,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';
import { cleo, place } from './cast-3d';
import { bench } from './physics-kit';
import { room } from './set-3d';

const PALETTES: Readonly<Record<string, [string, string, string]>> = {
  sunny: ['#bfe8f5', '#7ec850', '#f2b01e'],
  night: ['#2b3a67', '#49648f', '#f7e8a0'],
  meadow: ['#cdeffd', '#8fd45e', '#e67e22'],
  cave: ['#4a4258', '#6b5f7d', '#f2b01e'],
  forest: ['#33473a', '#4f7257', '#c9d66b'],
  sea: ['#a8dcf0', '#2e8fb8', '#ffffff'],
  snow: ['#dceefb', '#ffffff', '#7fb3d9'],
  sunset: ['#f7c59f', '#e07a5f', '#f2b01e'],
  festival: ['#5b4a8a', '#8a6fc9', '#f7b731'],
};

const paletteFor = (level: SceneProps['level']): [string, string, string] =>
  PALETTES[String(level.goal.palette)] ?? PALETTES.sunny;

/** Wrap the painted sentence into short lines for the canvas. */
function wrap(text: string, width = 30): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

/** Cleo the chameleon artist, paintbrush in hand and tail curled. */
function Cleo({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M14 44q34 6 30 -18q-3 -18 -18 -13q-12 4 -6 15"
        fill="none"
        stroke="#2e9e5b"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <ellipse
        cx="0"
        cy="34"
        rx="21"
        ry="27"
        fill="#3cb371"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-15 20h30l-4 34h-22z"
        fill="#f7f0dc"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle cx="-6" cy="34" r="4" fill="#e74c3c" />
      <circle cx="7" cy="44" r="4" fill="#2e8fb8" />
      <circle cx="2" cy="27" r="3" fill="#f2b01e" />
      <path
        d="M-19 -6q4 -20 19 -20t19 20q-19 -8 -38 0z"
        fill="#2e9e5b"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse
        cx="0"
        cy="2"
        rx="20"
        ry="17"
        fill="#57c785"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="-10"
        cy="-4"
        r="7"
        fill="#3cb371"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle
        cx="10"
        cy="-4"
        r="7"
        fill="#3cb371"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle cx="-10" cy="-4" r="2.6" fill={ink} />
      <circle cx="10" cy="-4" r="2.6" fill={ink} />
      <path
        d="M-9 9q9 7 18 0"
        fill="none"
        stroke={ink}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="-15" cy="7" r="3.5" fill="#f2a0b5" />
      <circle cx="15" cy="7" r="3.5" fill="#f2a0b5" />
      <g transform="translate(24 30) rotate(24)">
        <rect x="-2" y="-26" width="5" height="30" rx="2" fill="#a67c44" />
        <path
          d="M-3 4h7l-3.5 12z"
          fill="#e74c3c"
          stroke={ink}
          strokeWidth="1"
        />
      </g>
      <Label x={0} y={76} size={15}>
        Cleo
      </Label>
    </g>
  );
}

/** What each level's picture shows, inside a 252 by 78 canvas. */
function Subject({ level, setup }: Pick<SceneProps, 'level' | 'setup'>) {
  const line = {
    stroke: ink,
    strokeWidth: 1.6,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  } as const;
  const sun = (x: number, y: number) => (
    <g>
      <circle cx={x} cy={y} r="24" fill="#ffd94d" opacity=".35" />
      <circle cx={x} cy={y} r="13" fill="#f7b928" />
    </g>
  );
  const moon = (
    <path d="M206 12a14 14 0 1 0 12 22a11 11 0 1 1-12-22z" fill="#fff3c4" />
  );
  switch (level.id.replace('simile-studio-', '')) {
    case 'l1':
      return (
        <>
          {sun(44, 22)}
          <path d="M0 54q60-16 130-4t122-6v36H0z" fill="#8fd062" />
          <ellipse cx="164" cy="64" rx="52" ry="9" fill="#cdeefa" {...line} />
          <path d="M136 62h26M166 67h24" stroke="#fff" strokeWidth="2.5" />
          {[24, 48, 78, 232].map((x, k) => (
            <g key={x} transform={`translate(${x} ${66 - (k % 2) * 6})`}>
              <path d="M0 0v10" stroke="#3c8a3a" strokeWidth="2.5" />
              <circle r="5" fill={k % 2 ? '#e86a92' : '#fff'} />
              <circle r="2" fill="#f2b01e" />
            </g>
          ))}
        </>
      );
    case 'l2':
      return (
        <>
          {moon}
          <path d="M0 48h252v30H0z" fill="#31508a" />
          <path
            d="M184 54h50M194 61h32M200 68h20"
            stroke="#fff3c4"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity=".8"
          />
          <path
            d="M14 60q10-6 20 0t20 0M84 68q10-6 20 0t20 0M120 56q10-6 20 0t20 0"
            fill="none"
            stroke="#a9c4ec"
            strokeWidth="2"
          />
          {[22, 60, 96, 140, 168].map((x, k) => (
            <circle key={x} cx={x} cy={12 + (k % 3) * 9} r="1.8" fill="#fff" />
          ))}
        </>
      );
    case 'l3':
      return (
        <>
          <path d="M0 56q70-14 140-2t112-6v30H0z" fill="#8fd062" />
          <path
            d="M20 46v30M56 46v30M92 46v30M128 46v30M12 54h126M12 66h126"
            stroke="#a87b50"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <g transform="translate(150 30) rotate(-8)">
            <path d="M-46-4q-24 0-30 14q18 6 34-4z" fill="#f08a3c" {...line} />
            <path d="M-76 10q8-8 14-6l-2 8z" fill="#fff" />
            <path
              d="M-44 0q22-12 44-6l14-12 4 8 12 8-10 6q-14 10-34 8t-30-12z"
              fill="#f08a3c"
              {...line}
            />
            <path
              d="M-34 6l-14 14M-26 8l-8 14M4 4l18 12M-4 6l12 16"
              stroke={ink}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <circle cx="17" cy="-4" r="1.7" fill={ink} />
          </g>
          <path
            d="M170 60h70M182 68h58"
            stroke="#fff"
            strokeWidth="7"
            strokeLinecap="round"
            opacity=".6"
          />
        </>
      );
    case 'l4':
      return (
        <>
          <path
            d="M0 0h252v14l-14 16-10-14-16 24-14-22-18 12-16-16-20 20-16-18-22 26-14-24-20 14-18-18-16 22-18-20-20 18z"
            fill="#352d44"
          />
          <path d="M0 66q120-14 252 0v12H0z" fill="#352d44" />
          <circle cx="72" cy="52" r="30" fill="#ffd36b" opacity=".35" />
          <g transform="translate(60 50)">
            <path d="M-7 4h14l4 18h-22z" fill="#e86a92" {...line} />
            <circle cy="-3" r="8" fill="#c98a5e" {...line} />
            <path d="M-8-5q0-9 8-8t8 8q-8-5-16 0z" fill="#3a2418" />
            <path d="M7 8l8-3v4" fill="none" {...line} />
            <path d="M13 5h6v8h-6z" fill="#ffe28a" {...line} />
          </g>
          <path
            d="M128 72q2-34 24-34t26 34zM178 72q4-24 22-24t22 24z"
            fill="#7b6f90"
            {...line}
          />
          <path
            d="M143 54q3 3 6 0M156 54q3 3 6 0M192 60q3 2 5 0M203 60q3 2 5 0M148 63q5 3 9 0"
            fill="none"
            {...line}
          />
        </>
      );
    case 'l5':
      return (
        <>
          <path
            d="M96 78q20-20 44-26t62-14l4 5q-40 10-52 18t-10 17z"
            fill="#8a8465"
          />
          <path d="M198 40v-16l12-9 12 9v16z" fill="#2a3630" stroke="#1b2520" />
          <path d="M206 28h7v7h-7z" fill="#ffd36b" />
          {[24, 66, 150, 240].map((x, k) => (
            <path
              key={x}
              transform={`translate(${x} 78) scale(${k % 2 ? -0.86 : 1} ${1 - (k % 2) * 0.12})`}
              d="M-6 0q4-18-2-32q-12-4-16-16M-6-28q0-18 8-30q0 12 4 16q8-4 10-16q4 16-10 26q0 18 4 32z"
              fill="#1f2c25"
              stroke="#1f2c25"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          ))}
        </>
      );
    case 'l6':
    case 'l8': {
      const storm = level.id.endsWith('l6') || setup.mood === 'stormy';
      const ship = level.id.endsWith('l6');
      return (
        <>
          {storm && (
            <path
              d="M0 0h252v12q-14 12-30 4-10 12-28 4-14 10-30 0-14 12-32 2-14 10-30-2-14 10-30 0-12 10-30 0-14 8-42-2z"
              fill="#55677a"
            />
          )}
          {!storm && sun(206, 24)}
          {ship && (
            <g transform="translate(118 48) rotate(-9)">
              <path d="M0 0v-40" stroke="#5d3d24" strokeWidth="4" />
              <path
                d="M3-38q30 8 26 28h-26zM-3-34q-22 8-20 24h20z"
                fill="#fff8ec"
                {...line}
              />
              <path
                d="M-42-2h84q-6 24-20 24h-44q-14 0-20-24z"
                fill="#8a4f2a"
                {...line}
              />
            </g>
          )}
          {storm ? (
            <path
              d="M0 60q16-22 36-8q-10 2-6 10q26 2 44-12q14-10 28 0q-8 2-6 9q24 4 46-9q18-12 32 0q-8 2-6 9q30 2 84-9v28H0z"
              fill="#1f6f97"
              stroke="#e3f6fc"
              strokeWidth="2.5"
            />
          ) : (
            <>
              <path d="M0 50h252v28H0z" fill="#5fb3d6" />
              <path
                d="M184 56h44M192 63h28M20 62h40M90 70h52"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity=".7"
              />
            </>
          )}
        </>
      );
    }
    case 'l7':
      return (
        <>
          <path
            d="M0 10h16v8h12v-8h16v8h12v-8h16v8h12v-8h16v8h12v-8h16v8h12v-8h16v8h12v-8h16v8h12v-8h16v8h12v-8h20v68H0z"
            fill="#857a98"
            stroke="#5b5270"
            strokeWidth="1.5"
          />
          <path d="M92 78V46a22 22 0 0 1 44 0v32z" fill="#2c2438" />
          <path d="M28 34h12v18H28zM200 34h12v18h-12z" fill="#ffd36b" />
          <g transform="translate(172 58)">
            <path d="M-6 2h12l3 18H-9z" fill="#3a86c8" {...line} />
            <circle cy="-5" r="7.5" fill="#e8b48c" {...line} />
            <path d="M-8-6q0-8 8-8t8 8q-8-4-16 0z" fill="#7a4a28" />
          </g>
          <g transform="translate(66 20)">
            <path d="M-9 8q0-16 9-16t9 16z" fill="#f2b01e" {...line} />
            <circle cy="10" r="3" fill="#a87b1e" {...line} />
          </g>
        </>
      );
    case 'r1':
      return (
        <>
          <path d="M0 60q80-14 160-2t92-4v24H0z" fill="#fff" />
          <path d="M92 34h84v32H92z" fill="#b5613f" {...line} />
          <path
            d="M80 36l54-30 54 30q-10 6-18 0t-18 0-18 0-18 0-18 0-18 0z"
            fill="#fff"
            {...line}
          />
          <path
            d="M98 39l3 14 3-14zM114 39l3 11 3-11zM146 39l3 15 3-15zM162 39l3 11 3-11z"
            fill="#c5e8f8"
            stroke="#6fa9c9"
          />
          <path d="M126 46h16v20h-16z" fill="#7a4a28" {...line} />
          {[18, 44, 66, 200, 222, 240].map((x, k) => (
            <circle key={x} cx={x} cy={14 + (k % 3) * 14} r="2.6" fill="#fff" />
          ))}
        </>
      );
    case 'r2':
      return (
        <>
          <path
            d="M20 78V40h8v6h8v-6h8v6h10V24h7v6h8v-6h8v22h10v-6h8v6h8v-6h8v38z"
            fill="#6a4a6e"
            {...line}
          />
          <path
            d="M30 66v-8a5 5 0 0 1 10 0v8zM60 48v-7a5 5 0 0 1 10 0v7zM88 66v-8a5 5 0 0 1 10 0v8z"
            fill="#7fe0d2"
            {...line}
          />
          <g transform="translate(176 34) rotate(-6)">
            <path
              d="M2-2q14-30 44-26q-8 6-6 14-10-2-14 6-10-2-16 10zM-6-2q-4-28-28-28q4 8 0 14 8 2 8 10 8 0 14 8z"
              fill="#c0392b"
              {...line}
            />
            <path
              d="M-46 12q-10-4-14 2 2 8 16 6 4 8 26 6 30 2 46-12q14-10 26-4-8-14-28-6-14 6-30 4-18-8-30-2z"
              fill="#3f9e5a"
              {...line}
            />
            <circle cx="-46" cy="13" r="1.8" fill={ink} />
            <path d="M-62 18l-22 4 14-8-14-4 20 2z" fill="#ff9a3c" />
          </g>
        </>
      );
    case 'r3':
      return (
        <>
          <path
            d="M0 14q126 30 252 0"
            stroke="#fff3c4"
            strokeWidth="2"
            fill="none"
          />
          {[30, 78, 126, 174, 222].map((x, k) => (
            <g
              key={x}
              transform={`translate(${x} ${[20, 27, 29, 27, 20][k]}) rotate(${k % 2 ? 10 : -10})`}
            >
              <circle cy="10" r="17" fill="#ffd36b" opacity=".35" />
              <ellipse cy="10" rx="10" ry="11" fill="#f7b928" {...line} />
              <path d="M-5-1h10M-5 21h10" {...line} strokeWidth="3" />
            </g>
          ))}
          <path
            d="M0 78V60h34v-8h30v10h40v-8h34v10h36V52h36v8h42v18z"
            fill="#3c2f66"
          />
        </>
      );
    case 'bonus':
      return (
        <>
          <circle cx="126" cy="54" r="34" fill="#ffd94d" opacity=".5" />
          <path
            d="M0 78V62l22-12 22 12h22l20-14 20 14h40l22-14 22 14h20l22-12 20 10v18z"
            fill="#6b3b4a"
          />
          <g transform="translate(126 34)">
            <path
              d="M0 4q-20-26-62-24 10 10 24 12-8 4-14 4 14 12 34 10-6 6-12 6 16 6 30-4zM0 4q20-26 62-24-10 10-24 12 8 4 14 4-14 12-34 10 6 6 12 6-16 6-30-4z"
              fill="#ff7a2e"
              stroke="#a33d05"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M0 6q-10 14-4 32 2-8 4-12 2 6 4 12 6-18-4-32z"
              fill="#f7b928"
              stroke="#a33d05"
            />
            <path
              d="M-6 6q-2-20 6-24t6 24q-6 6-12 0z"
              fill="#ffb23e"
              stroke="#a33d05"
              strokeWidth="1.6"
            />
            <path d="M5-14l9 2-8 3z" fill="#f2b01e" stroke="#a33d05" />
            <circle cx="2" cy="-13" r="1.5" fill={ink} />
          </g>
        </>
      );
    default:
      return (
        <>
          {sun(206, 24)}
          <path d="M0 58q64-26 130-6t122-10v36H0z" fill="#8fd062" />
          <path d="M34 58q8-26 26-26t26 26z" fill="#5fae5a" />
        </>
      );
  }
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const id = useId();
  const [sky, ground] = paletteFor(level);
  const lines = wrap(paintingText(level, setup), 34);
  const solved = outcome === 'solved';
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset="1" stopColor={ground} stopOpacity=".75" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <rect width="252" height="78" rx="4" />
        </clipPath>
      </defs>
      <Room look="studio" floor={214} />
      {/* Easel, with the painting above the words that made it */}
      <path
        d="M150 206l-28 40M302 206l28 40M226 210v26"
        stroke="#7b5233"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <rect
        x="88"
        y="8"
        width="276"
        height="198"
        rx="8"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="4"
      />
      <g
        transform="translate(100 18)"
        clipPath={`url(#${id}c)`}
        style={solved ? undefined : { filter: 'grayscale(1)', opacity: 0.5 }}
      >
        <rect width="252" height="78" fill={`url(#${id})`} />
        <Subject level={level} setup={setup} />
      </g>
      <text
        x="226"
        textAnchor="middle"
        fontSize={fitSize(lines, 14, 256)}
        fontWeight="700"
        fill={ink}
      >
        {lines.map((line, i) => (
          <tspan key={i} x="226" y={156 + (i - (lines.length - 1) / 2) * 18}>
            {line}
          </tspan>
        ))}
      </text>
      <rect x="80" y="200" width="292" height="9" rx="4" fill="#8a5a33" />
      {/* Paint pots on the shelf */}
      {['#e74c3c', '#f2b01e', '#3cb371', '#2e8fb8'].map((colour, i) => (
        <g
          key={colour}
          transform={`translate(${24 + (i % 2) * 34} ${130 + (i > 1 ? 58 : 0)})`}
        >
          <path
            d="M-11 0h22l-2 22h-18z"
            fill="#eef2f4"
            stroke={ink}
            strokeWidth="1.6"
          />
          <ellipse
            rx="11"
            ry="4"
            fill={colour}
            stroke={ink}
            strokeWidth="1.6"
          />
          <path d="M-7 3q1 10 4 10t3-9z" fill={colour} />
        </g>
      ))}
      <path
        d="M6 153h70M6 211h70"
        stroke="#8a7fb3"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Cleo x={424} y={112} />
      <Label x={226} y={253} size={14}>
        {level.mode === 'finale-painting'
          ? `Mood: ${String(setup.mood)}`
          : solved
            ? 'Your words brought it to life!'
            : 'Paint the sketch with words'}
      </Label>
    </>
  );
}

export function Tools({ level, setup, readOnly, onSet }: SceneProps) {
  return (
    <>
      <p>
        <strong>On the canvas:</strong> “{paintingText(level, setup)}”
      </p>
      <p>
        {level.mode === 'finale-painting'
          ? 'One sea, two possible moods. Every word must match the mood you choose.'
          : level.mode === 'design-painting'
            ? 'Choose a place, then keep every word in that one place.'
            : 'Read the sentence aloud. Does every word fit the picture and its mood?'}
      </p>
      {!readOnly && (
        <button
          type="button"
          onClick={() => {
            for (const [key, value] of Object.entries(level.start))
              onSet(key, value);
          }}
        >
          Clear the canvas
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
          <stop offset="1" stopColor="#8fd45e" />
        </linearGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id})`} />
      <circle
        cx="58"
        cy="42"
        r="24"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M0 146q110 -30 230 -12t250 -4v50H0z" fill="#7ec850" />
      <path
        d="M150 166l44 -132 44 132M136 132h116"
        fill="none"
        stroke="#7b5233"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect
        x="132"
        y="24"
        width="224"
        height="116"
        rx="8"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="4"
      />
      <Label x={244} y={58} size={19}>
        As bright as a gold coin
      </Label>
      <Label x={244} y={88} size={17}>
        the pond shone like a mirror
      </Label>
      <g transform="translate(244 118)">
        {['#e74c3c', '#f2b01e', '#3cb371', '#2e8fb8'].map((colour, i) => (
          <circle
            key={colour}
            cx={-45 + i * 30}
            cy="0"
            r="9"
            fill={colour}
            stroke={ink}
            strokeWidth="1.5"
          />
        ))}
      </g>
      <Cleo x={414} y={66} scale={0.9} />
      <Label x={150} y={168} size={16}>
        Paint with words
      </Label>
    </>
  );
}

/** Grey for a sketch that is not painted yet, as light as its real colour. */
function sketch(color: string): string {
  const [r, g, b] = [1, 3, 5].map((at) =>
    parseInt(color.slice(at, at + 2), 16),
  );
  const light = Math.round(130 + (0.3 * r + 0.59 * g + 0.11 * b) * 0.42);
  const pair = light.toString(16).padStart(2, '0');
  return `#${pair}${pair}${pair}`;
}

/**
 * The painting in low relief. It shows the subject of the level, never the
 * learner's words, and stays a grey sketch until the words are right.
 */
function relief(
  b: ReturnType<typeof bench>,
  { level, setup, outcome }: ModelProps,
  [cx, cy, cz]: readonly [number, number, number],
) {
  const solved = outcome === 'solved';
  const [sky, ground] = paletteFor(level);
  const ink3d = (color: string) => (solved ? color : sketch(color));
  const flat =
    (shape: 'box' | 'ball' | 'cone' | 'disc') =>
    (
      x: number,
      y: number,
      w: number,
      h: number,
      color: string,
      {
        lift = 0,
        tilt = 0,
        sides,
      }: { lift?: number; tilt?: number; sides?: number } = {},
    ) =>
      b[shape](cx + x, cy + y, cz + 0.05 + lift, w, h, 0.08, ink3d(color), {
        turn: [0, 0, tilt],
        sides,
        castShadow: false,
      });
  const box = flat('box');
  const ball = flat('ball');
  const cone = flat('cone');
  b.box(cx, cy, cz, 3.3, 1.2, 0.05, ink3d(sky));
  box(0, -0.42, 3.3, 0.36, ground);
  const id = level.id.replace('simile-studio-', '');
  const wave = (y: number, color: string, high = 0.12) => {
    for (let i = 0; i < 7; i++) ball(-1.38 + i * 0.46, y, 0.46, high, color);
  };
  const house = (
    x: number,
    y: number,
    s: number,
    wall: string,
    roof: string,
  ) => {
    box(x, y + 0.2 * s, 0.5 * s, 0.4 * s, wall, { lift: 0.02 });
    cone(x, y + 0.53 * s, 0.68 * s, 0.28 * s, roof, { lift: 0.02 });
    box(x, y + 0.13 * s, 0.13 * s, 0.24 * s, '#5b3a22', { lift: 0.07 });
  };
  if (id === 'l1') {
    ball(-1, 0.3, 0.36, 0.36, '#f2b01e');
    ball(0.55, -0.36, 1.35, 0.24, '#8fd3ee', { lift: 0.04 });
    ball(0.4, -0.33, 0.5, 0.04, '#ffffff', { lift: 0.08 });
    for (const x of [-1.35, -0.95, -0.5, 1.45]) {
      box(x, -0.28, 0.025, 0.18, '#3f8248', { lift: 0.04 });
      ball(x, -0.17, 0.13, 0.13, '#e88ca0', { lift: 0.05 });
    }
  } else if (id === 'l2') {
    ball(-0.9, 0.25, 0.42, 0.42, '#f7e8a0');
    ball(-0.76, 0.3, 0.34, 0.34, sky, { lift: 0.03 });
    for (let i = 0; i < 7; i++)
      ball(-0.3 + i * 0.27, 0.42 - (i % 3) * 0.16, 0.05, 0.05, '#ffffff');
    wave(-0.25, '#5f7fb0');
    wave(-0.42, '#7f9cc8');
  } else if (id === 'l3') {
    for (let i = 0; i < 9; i++)
      box(-0.1 + i * 0.2, -0.22, 0.09, 0.4, '#a8693c');
    for (const y of [-0.12, -0.28])
      box(0.7, y, 1.8, 0.05, '#8a5a2f', { lift: 0.03 });
    ball(0.45, 0.2, 0.62, 0.26, '#e2703a', { lift: 0.06, tilt: 14 });
    ball(0.82, 0.34, 0.26, 0.24, '#e2703a', { lift: 0.08 });
    ball(0.98, 0.31, 0.16, 0.09, '#fff3e0', { lift: 0.1 });
    cone(0.76, 0.48, 0.1, 0.14, '#b8502a', { lift: 0.08 });
    cone(0.88, 0.48, 0.1, 0.14, '#b8502a', { lift: 0.08 });
    ball(-0.02, 0.08, 0.5, 0.16, '#fff3e0', { lift: 0.05, tilt: 24 });
    for (const [x, y] of [
      [-1.1, -0.1],
      [-0.6, 0.1],
      [1.35, 0],
    ])
      ball(x, y, 0.8, 0.14, '#ffffff');
  } else if (id === 'l4' || id === 'l7') {
    // Rocks round a cave mouth, and a small child with a torch.
    for (const [x, w, h] of [
      [-1.28, 0.7, 0.9],
      [1.28, 0.7, 1],
      [-0.75, 0.6, 0.5],
      [0.8, 0.55, 0.45],
    ])
      ball(x, h / 2 - 0.59, w, h, '#8a7a9c');
    for (const x of [-1.2, -0.5, 0.3, 1.1])
      cone(x, 0.46, 0.22, 0.28, '#7d6d90', { tilt: 180 });
    box(0, -0.16, 0.2, 0.3, id === 'l4' ? '#e88ca0' : '#3a86c8', {
      lift: 0.05,
    });
    ball(0, 0.1, 0.24, 0.24, '#c98a5c', { lift: 0.07 });
    ball(0, 0.17, 0.27, 0.16, '#3a2418', { lift: 0.06 });
    ball(0.24, -0.02, 0.24, 0.24, '#f2b01e', { lift: 0.05 });
    for (const x of [-0.05, 0.05])
      box(x, -0.36, 0.07, 0.14, '#2f3f55', { lift: 0.05 });
  } else if (id === 'l5') {
    for (const [x, tilt] of [
      [-1.35, 8],
      [-0.85, -10],
      [-0.35, 12],
      [1.4, -8],
    ]) {
      box(x, 0, 0.13, 0.9, '#3a2a20', { tilt });
      box(x + 0.12, 0.2, 0.36, 0.06, '#3a2a20', { tilt: 38 });
      box(x - 0.13, 0.32, 0.34, 0.06, '#3a2a20', { tilt: -40 });
    }
    house(0.85, -0.25, 0.9, '#6b7a70', '#3a2a20');
    box(0.35, -0.45, 1.3, 0.09, '#a89a78', { lift: 0.04, tilt: 8 });
  } else if (id === 'l6' || id === 'l8') {
    const storm = id === 'l6' || setup.mood === 'stormy';
    if (storm)
      for (const [x, y] of [
        [-1, 0.42],
        [-0.55, 0.46],
        [0.9, 0.44],
        [1.3, 0.4],
      ])
        ball(x, y, 0.6, 0.26, '#6d7f8c');
    else ball(-1, 0.28, 0.34, 0.34, '#ffd45c');
    wave(-0.22, '#58aed0', storm ? 0.34 : 0.08);
    wave(-0.4, '#2e8fb8', storm ? 0.28 : 0.08);
    if (id === 'l6') {
      box(0.1, -0.12, 1, 0.22, '#7a4a28', { lift: 0.06 });
      box(0.1, 0.22, 0.05, 0.6, '#5b3a22', { lift: 0.06 });
      cone(0.32, 0.22, 0.42, 0.46, '#fffdf6', { lift: 0.07 });
      ball(-0.2, 0.12, 0.14, 0.14, '#c98a5c', { lift: 0.08 });
      box(-0.2, 0, 0.13, 0.13, '#c0392b', { lift: 0.08 });
    }
  } else if (id === 'r1') {
    house(0.55, -0.28, 1.25, '#c98a5c', '#ffffff');
    for (let i = 0; i < 6; i++)
      cone(0.2 + i * 0.14, 0.16, 0.05, 0.15, '#bfe4f5', {
        lift: 0.1,
        tilt: 180,
      });
    for (const x of [-1.2, -0.75]) {
      cone(x, 0, 0.5, 0.6, '#5f9a86');
      cone(x, 0.18, 0.32, 0.26, '#ffffff', { lift: 0.03 });
    }
    for (let i = 0; i < 9; i++)
      ball(
        -1.45 + i * 0.36,
        0.45 - ((i * 5) % 4) * 0.13,
        0.05,
        0.05,
        '#ffffff',
        { lift: 0.05 },
      );
  } else if (id === 'r2') {
    box(0.75, -0.08, 0.8, 0.44, '#9a8fa8');
    for (const x of [0.35, 1.15]) {
      box(x, 0, 0.26, 0.66, '#867b96', { lift: 0.03 });
      cone(x, 0.45, 0.36, 0.26, '#7a3f5a', { lift: 0.03 });
    }
    for (const [x, color] of [
      [0.62, '#e74c3c'],
      [0.75, '#f2b01e'],
      [0.88, '#2e8fb8'],
    ] as const)
      box(x, -0.02, 0.1, 0.22, color, { lift: 0.05 });
    ball(-0.6, 0.18, 0.7, 0.24, '#3f9a5c', { lift: 0.05, tilt: -14 });
    ball(-0.2, 0.05, 0.26, 0.2, '#4fb06c', { lift: 0.08 });
    cone(-0.62, 0.38, 0.4, 0.4, '#2f7a48', { lift: 0.04, tilt: 24 });
    cone(-1.05, 0.28, 0.14, 0.5, '#3f9a5c', { lift: 0.04, tilt: 76 });
  } else if (id === 'r3') {
    box(0, 0.42, 3.2, 0.02, '#fff3d6');
    ['#f2b01e', '#ffd45c', '#f7b731', '#ffd45c', '#f2b01e', '#f7b731'].forEach(
      (color, i) => {
        box(-1.3 + i * 0.52, 0.36, 0.02, 0.12, '#fff3d6');
        ball(-1.3 + i * 0.52, 0.22, 0.22, 0.26, color, { lift: 0.03 });
      },
    );
    ['#e74c3c', '#3cb371', '#3a86c8', '#e88ca0', '#f7b731'].forEach(
      (color, i) => {
        const x = -1.1 + i * 0.54;
        box(x, -0.24, 0.17, 0.28, color, { lift: 0.04, tilt: i % 2 ? 7 : -7 });
        ball(x, -0.02, 0.18, 0.18, ['#c98a5c', '#8a5a3c', '#e8b88a'][i % 3], {
          lift: 0.05,
        });
      },
    );
  } else {
    // The phoenix rising over the rooftops.
    for (const x of [-1.3, -0.75, 0.75, 1.3])
      house(x, -0.42, 0.75, '#b8806a', '#8a4a3c');
    ball(0, 0.02, 0.24, 0.5, '#f2801e', { lift: 0.06 });
    ball(0, 0.33, 0.2, 0.2, '#f7b731', { lift: 0.07 });
    for (const side of [-1, 1])
      for (const [i, color] of ['#e74c3c', '#f2801e', '#ffd45c'].entries())
        ball(
          side * (0.42 - i * 0.04),
          0.2 - i * 0.12,
          0.7 - i * 0.14,
          0.14,
          color,
          {
            lift: 0.04 + i * 0.01,
            tilt: side * (26 - i * 14),
          },
        );
    for (const x of [-0.1, 0, 0.1])
      cone(x, -0.34, 0.1, 0.34, '#e74c3c', { lift: 0.05, tilt: 180 });
  }
}

export function model(props: ModelProps): Model3D {
  const { level, setup } = props;
  const b = bench();
  const { solids, box, ball, disc, rod } = b;
  room(b, 6.2, 3.6, 3.3, {
    wall: '#e9e4f5',
    floor: '#b0a0cc',
    trim: '#7d6da6',
  });
  // The easel, with the painting above the words that made it.
  for (const side of [-1, 1])
    rod(-0.4 + side * 1.1, 2.9, -0.4 + side * 1.45, 0, -0.85, 0.1, '#7b5233');
  box(-0.4, 1.82, -0.72, 3.66, 2.42, 0.07, '#8a5a33');
  box(-0.4, 1.82, -0.67, 3.52, 2.28, 0.05, '#fff8ec');
  relief(b, props, [-0.4, 2.28, -0.63]);
  box(-0.4, 1.17, -0.63, 3.36, 0.9, 0.03, '#fff8ec', {
    print: { text: paintingText(level, setup), letters: 0.21 },
  });
  box(-0.4, 0.58, -0.6, 3.8, 0.1, 0.26, '#7b5233');
  // Pots of paint on a low table, and a palette.
  box(-1.3, 0.32, 0.75, 1.9, 0.07, 0.6, '#a8693c');
  for (const x of [-2.1, -0.5]) box(x, 0.15, 0.75, 0.09, 0.3, 0.45, '#7b4a28');
  ['#e74c3c', '#f2b01e', '#3cb371', '#2e8fb8'].forEach((color, i) => {
    disc(-2 + i * 0.32, 0.47, 0.68, 0.24, 0.24, 0.24, '#eef2f4', {
      taper: 1.15,
    });
    disc(-2 + i * 0.32, 0.6, 0.68, 0.22, 0.02, 0.22, color);
  });
  disc(-0.65, 0.38, 0.78, 0.5, 0.04, 0.42, '#d9a05b');
  ['#e74c3c', '#f2b01e', '#2e8fb8'].forEach((color, i) =>
    ball(-0.78 + i * 0.13, 0.41, 0.72 + (i % 2) * 0.1, 0.1, 0.04, 0.1, color),
  );
  solids.push(...place(cleo(), [2.35, 0, 0.75], 0.85, -26));
  return {
    solids,
    focus: [0, 1.25, 0],
    distance: 7.1,
    sky: '#f3effb',
    horizon: '#cfc3e6',
    lighting: 'day',
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.8,
  };
}
