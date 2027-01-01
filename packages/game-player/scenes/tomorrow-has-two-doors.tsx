import {
  doorCondition,
  doorSentences,
} from '@studytomy/game-engine/tomorrow-has-two-doors';
import type { Model3D, Solid } from '../three-d/model';
import { fitSize, type ModelProps, type SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, box3, useSvgId } from './grade7-kit';
import { stick, table } from './grade7-props';
import { DOOR_SKETCHES } from './door-sketches';

/** The condition the learner chose, drawn as a picture or a chalk sketch. */
function Sketch({
  about,
  x,
  y,
  size,
  chalk = false,
}: {
  about: string;
  x: number;
  y: number;
  size: number;
  chalk?: boolean;
}) {
  return (
    <path
      data-sketch={about}
      d={DOOR_SKETCHES[about]}
      transform={`translate(${x} ${y}) scale(${size / 48})`}
      fill="none"
      stroke={chalk ? '#eef4fa' : '#3a2210'}
      strokeWidth={chalk ? 2 : 2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Panelled wall, skirting and runner, so the doors stand in a real hall. */
function Hall({ runner }: { runner: readonly [number, number] }) {
  return (
    <g>
      <g fill="none" stroke="#b08e63" strokeWidth="1.5" opacity=".55">
        {[14, 74, 134, 194, 254, 314, 374, 434].map((x) => (
          <rect key={x} x={x} y="146" width="42" height="38" rx="2" />
        ))}
      </g>
      <g fill="#c9ad82" opacity=".35">
        {Array.from({ length: 21 }, (_, i) => (
          <path
            key={i}
            d={`M${12 + (i % 7) * 76 + (Math.floor(i / 7) % 2) * 38} ${22 + Math.floor(i / 7) * 42}l5 8-5 8-5-8z`}
          />
        ))}
      </g>
      <path
        d={`M${runner[0]} 195H${runner[1]}l26 65H${runner[0] - 26}z`}
        fill="#8f3b3a"
      />
      <path
        d={`M${runner[0] + 8} 195H${runner[1] - 8}l24 65H${runner[0] - 16}z`}
        fill="none"
        stroke="#e4b95c"
        strokeWidth="2"
      />
    </g>
  );
}

function SplitLine(text: string, max = 32): [string, string] {
  if (text.length <= max) return [text, ''];
  const at = text.lastIndexOf(' ', max);
  const idx = at > 10 ? at : max;
  return [text.slice(0, idx), text.slice(idx).trim()];
}

export function Scene({ level, setup, outcome, onSet, supported }: SceneProps) {
  const id = useSvgId('td');
  const solved = outcome === 'solved';
  const failed = outcome === 'try-again';
  const sentences = doorSentences(level, setup);
  const isBridge = level.mode === 'bridge';
  const isImagineSingle = !isBridge && level.goal.aux === 'would';
  const isReversed = level.goal.reversed === 1;

  const condition = doorCondition(
    level,
    String(isBridge ? setup.sRoute : setup.plaque),
  );
  const imagined = isBridge ? doorCondition(level, String(setup.cRoute)) : '';

  const [s0a, s0b] = SplitLine(sentences[0]);
  const [s1a, s1b] = isBridge ? SplitLine(sentences[1]) : ['', ''];

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2e7d3" />
          <stop offset="100%" stopColor="#d8c3a3" />
        </linearGradient>
        <linearGradient id={`${id}-solid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8a5a36" />
          <stop offset="100%" stopColor="#56351a" />
        </linearGradient>
        <linearGradient id={`${id}-chalk`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2e455c" />
          <stop offset="100%" stopColor="#192838" />
        </linearGradient>
        <radialGradient id={`${id}-sconce`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe8a3" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ffe8a3" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-wall)`} />
      {/* Wainscot timber panelling */}
      <rect
        x="0"
        y="138"
        width="480"
        height="58"
        fill="#c7ad8a"
        opacity="0.45"
      />
      <line
        x1="0"
        y1="138"
        x2="480"
        y2="138"
        stroke="#8a6340"
        strokeWidth="1.8"
      />
      <rect x="0" y="194" width="480" height="66" fill="#9c7550" />
      <line
        x1="0"
        y1="194"
        x2="480"
        y2="194"
        stroke="#56351a"
        strokeWidth="2.5"
      />

      <Hall runner={isBridge ? [214, 266] : [186, 294]} />

      {/* Warm brass wall sconce between doors */}
      <circle cx="240" cy="64" r="34" fill={`url(#${id}-sconce)`} />
      <path d="M236 64 h8 l2 10 h-12z" fill="#56351a" />
      <circle
        cx="240"
        cy="60"
        r="6"
        fill="#fff4cc"
        stroke="#c89b46"
        strokeWidth="1.5"
      />

      {!isBridge ? (
        <g>
          {/* Single arched doorway */}
          <g
            transform="translate(172 22)"
            className="ls-game-touch"
            onClick={() =>
              onSet('aux', setup.aux === 'will' ? 'would' : 'will')
            }
          >
            <Shadow dy={4} opacity={0.22}>
              <path d="M 0 172 V 62 A 68 62 0 0 1 136 62 V 172 Z" />
            </Shadow>
            <path
              d="M 0 172 V 62 A 68 62 0 0 1 136 62 V 172 Z"
              fill={isImagineSingle ? `url(#${id}-chalk)` : `url(#${id}-solid)`}
              stroke={
                solved ? '#1d6b3a' : isImagineSingle ? '#e8eef5' : '#3a2210'
              }
              strokeWidth={isImagineSingle ? 3 : 4}
              strokeDasharray={isImagineSingle ? '7 5' : undefined}
            />
            {isImagineSingle ? (
              <g>
                <text
                  x="68"
                  y="62"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#dbeafe"
                >
                  CHALK DOOR
                </text>
                <text
                  x="68"
                  y="80"
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="#bdd7f0"
                >
                  Imagined (past + would)
                </text>
                <Sketch about={condition} x={38} y={94} size={60} chalk />
              </g>
            ) : (
              <g>
                <rect
                  x="20"
                  y="62"
                  width="96"
                  height="44"
                  rx="4"
                  fill="#6f4627"
                  stroke="#3a2210"
                  strokeWidth="1.5"
                />
                <rect
                  x="20"
                  y="116"
                  width="96"
                  height="44"
                  rx="4"
                  fill="#6f4627"
                  stroke="#3a2210"
                  strokeWidth="1.5"
                />
                <circle
                  cx="109"
                  cy="110"
                  r="5.5"
                  fill="#f5c04e"
                  stroke="#3a2210"
                  strokeWidth="1.2"
                />
                <text
                  x="68"
                  y="45"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#fff0c8"
                >
                  SOLID DOOR
                </text>
              </g>
            )}
          </g>

          {/* What the guest can see hangs beside a solid door. */}
          {!isImagineSingle && (
            <g transform="translate(52 40)">
              <path d="M41 0v-12" stroke="#7a5a34" strokeWidth="2" />
              <rect
                width="82"
                height="82"
                rx="4"
                fill="#fff8e6"
                stroke="#a9773a"
                strokeWidth="6"
              />
              <Sketch about={condition} x={14} y={14} size={54} />
            </g>
          )}

          {/* Footprints vs chalk dashed outline */}
          {isImagineSingle ? (
            <path
              d="M240 198 v 14"
              stroke="#eef4fa"
              strokeWidth="3"
              strokeDasharray="3 3"
            />
          ) : (
            <g fill="#4a2e16" opacity="0.65">
              <ellipse cx="225" cy="200" rx="6" ry="3.2" />
              <ellipse cx="252" cy="203" rx="6" ry="3.2" />
            </g>
          )}

          {supported && (
            <Tab
              x={240}
              y={14}
              text={
                isImagineSingle
                  ? 'now · imagined: past + would'
                  : 'open plan: present + will'
              }
              fill="#fef3d6"
              color="#5e3b21"
              size={9.5}
              padding={3.5}
            />
          )}

          {/* Sentence banner */}
          <rect
            x="22"
            y="206"
            width="436"
            height="42"
            rx="12"
            fill="#fcf8ef"
            stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#8a5a36'}
            strokeWidth="2.4"
          />
          <text
            x="240"
            y="232"
            textAnchor="middle"
            fontSize={fitSize([`“${sentences[0]}”`], 13.5, 408)}
            fontWeight="800"
            fill={solved ? '#1d6b3a' : '#2a1d13'}
          >
            “{sentences[0]}”
          </text>
          {isReversed && (
            <Tab
              x={404}
              y={196}
              text="no comma before if"
              fill="#1f3a52"
              color="#fff"
              size={8.5}
              padding={3}
            />
          )}
        </g>
      ) : (
        <g>
          {/* Left solid door (Seen) */}
          <g transform="translate(32 22)">
            <Shadow dy={4} opacity={0.22}>
              <path d="M 0 144 V 52 A 80 52 0 0 1 160 52 V 144 Z" />
            </Shadow>
            <path
              d="M 0 144 V 52 A 80 52 0 0 1 160 52 V 144 Z"
              fill={`url(#${id}-solid)`}
              stroke={solved ? '#1d6b3a' : '#3a2210'}
              strokeWidth="3.5"
            />
            <rect
              x="22"
              y="54"
              width="116"
              height="36"
              rx="4"
              fill="#6f4627"
              stroke="#3a2210"
            />
            <rect
              x="22"
              y="98"
              width="116"
              height="36"
              rx="4"
              fill="#6f4627"
              stroke="#3a2210"
            />
            <circle cx="146" cy="94" r="5" fill="#f5c04e" stroke="#3a2210" />
            <rect
              x="46"
              y="50"
              width="68"
              height="60"
              rx="4"
              fill="#fff8e6"
              stroke="#c89b46"
              strokeWidth="3"
            />
            <Sketch about={condition} x={56} y={56} size={48} />
            <Tab
              x={80}
              y={32}
              text="SEEN · SOLID"
              fill="#1d6b3a"
              color="#fff"
              size={9.5}
              padding={4}
            />
            {solved && level.id === 'tomorrow-has-two-doors-l8' && (
              <Tab
                x={80}
                y={124}
                text={setup.sRoute === 'a' ? 'Bell swings!' : 'String shivers!'}
                fill="#ffe9a8"
                color="#3a2210"
                size={10}
                padding={4}
              />
            )}
          </g>

          {/* Right chalk door (Imagined) */}
          <g transform="translate(288 22)">
            <Shadow dy={4} opacity={0.2}>
              <path d="M 0 144 V 52 A 80 52 0 0 1 160 52 V 144 Z" />
            </Shadow>
            <path
              d="M 0 144 V 52 A 80 52 0 0 1 160 52 V 144 Z"
              fill={`url(#${id}-chalk)`}
              stroke="#eef4fa"
              strokeWidth="3"
              strokeDasharray="7 5"
            />
            <Tab
              x={80}
              y={32}
              text="IMAGINED · CHALK"
              fill="#476078"
              color="#eef4fa"
              size={9.5}
              padding={4}
            />
            <Sketch about={imagined} x={52} y={62} size={56} chalk />
          </g>

          {/* Paired conditional cards */}
          <rect
            x="16"
            y="176"
            width="216"
            height="72"
            rx="10"
            fill="#fcf8ef"
            stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#8a5a36'}
            strokeWidth="2"
          />
          <text
            x="124"
            y="196"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill="#1d6b3a"
          >
            SOLID · FIRST CONDITIONAL
          </text>
          <text
            x="124"
            y="216"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#2a1d13"
          >
            {s0a}
          </text>
          <text
            x="124"
            y="232"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#2a1d13"
          >
            {s0b}
          </text>

          <rect
            x="248"
            y="176"
            width="216"
            height="72"
            rx="10"
            fill="#eef4f9"
            stroke="#36536e"
            strokeWidth="2"
            strokeDasharray="5 3"
          />
          <text
            x="356"
            y="196"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill="#2a4661"
          >
            CHALK · SECOND CONDITIONAL
          </text>
          <text
            x="356"
            y="216"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#1b2c3d"
          >
            {s1a}
          </text>
          <text
            x="356"
            y="232"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#1b2c3d"
          >
            {s1b}
          </text>
        </g>
      )}
    </g>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    ...table({
      width: 5.0,
      depth: 2.6,
      height: 0.78,
      top: '#9c7550',
      legs: '#5b391e',
    }),
    // Wainscot back wall
    box3([0, 1.8, -0.75], [4.6, 2.0, 0.14], '#e8dcc8', { rough: 0.9 }),
    box3([0, 1.05, -0.68], [4.6, 0.55, 0.1], '#a8815c', { rough: 0.75 }),
    // Solid oak doorway + handle
    box3([-1.18, 1.56, -0.45], [1.22, 1.56, 0.2], '#784c2c', { rough: 0.6 }),
    box3([-1.18, 1.9, -0.34], [0.88, 0.55, 0.05], '#5e391e'),
    box3([-1.18, 1.25, -0.34], [0.88, 0.55, 0.05], '#5e391e'),
    ball3([-0.74, 1.4, -0.28], 0.12, '#f5c04e', { metal: true }),
    // Centre wall sconce mounted horizontally from back wall
    box3([0, 1.9, -0.68], [0.16, 0.24, 0.05], '#c89b46', { metal: true }),
    stick([0, 1.9, -0.68], [0, 1.9, -0.46], 0.045, '#c89b46', { metal: true }),
    ball3([0, 1.98, -0.44], 0.14, '#ffe9a8', { glow: 0.95 }),
    // Slate chalk doorway + dashed white frame posts
    box3([1.18, 1.56, -0.45], [1.22, 1.56, 0.14], '#24384c', { rough: 0.88 }),
    box3([1.18, 2.38, -0.42], [1.3, 0.1, 0.18], '#e6eef5'),
    box3([0.56, 1.56, -0.42], [0.08, 1.56, 0.18], '#e6eef5'),
    box3([1.8, 1.56, -0.42], [0.08, 1.56, 0.18], '#e6eef5'),
  ];
  if (solved && level.id === 'tomorrow-has-two-doors-l8') {
    solids.push(
      setup.sRoute === 'a'
        ? {
            shape: 'cone',
            at: [-1.18, 1.78, 0.08],
            size: [0.38, 0.44, 0.38],
            color: '#f5c04e',
            metal: true,
            glow: 0.3,
          }
        : stick([-1.18, 0.9, 0.08], [-1.18, 2.25, 0.08], 0.05, '#ffd166', {
            glow: 0.35,
          }),
    );
  }
  return {
    solids,
    focus: [0, 1.48, -0.25],
    distance: 4.95,
    lighting: 'studio',
    sky: '#e8dcc8',
    horizon: '#cbb08d',
    lamps: [
      { at: [0, 2.05, 0.2], color: '#ffe3a8', power: 2.4, reach: 7 },
      { at: [1.2, 1.9, 0.6], color: '#a8d8f5', power: 1.2, reach: 5 },
    ],
  };
}
