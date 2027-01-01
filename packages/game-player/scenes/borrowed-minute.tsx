import { deepen } from '../contrast';
import {
  PANELS,
  ENDING_ORDER,
  LINE_ORDER,
  OPENING_ORDER,
  jokeMotive,
  minuteData,
  stripText,
  type MinuteData,
  type Motive,
} from '@studytomy/game-engine/borrowed-minute';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import {
  chair,
  lamp,
  place,
  planks,
  shelves,
  stick,
  table,
  type V3,
} from './grade7-props';

/*
 * The Borrowed Minute: a living comic strip pinned up at a night market.
 * Inked panels, halftone shading and one caption per window. The centre
 * illustration never changes; the crops either side of it do. The literal
 * joke is drawn across the gutter only after the page has been turned.
 */

const ink = '#1d1630';
const paper = '#fff6e3';
const coral = '#ff6b5e';
const gold = '#ffb43a';
const teal = '#2ec4b6';
const violet = '#7c5cff';
const pink = '#ff8fab';
const good = '#2fbf71';
const miss = '#e5484d';

const MOTIVE_COLOUR: Record<Motive, string> = {
  queue: teal,
  cover: coral,
  recover: gold,
  close: violet,
};

function wrap(text: string, width: number): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

function Caption({
  x,
  y,
  w,
  text,
  fill = ink,
  size = 10.5,
}: {
  x: number;
  y: number;
  w: number;
  text: string;
  fill?: string;
  size?: number;
}) {
  const lines = wrap(text, Math.floor(w / (size * 0.52)));
  return (
    <text
      x={x + w / 2}
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontWeight="650"
      fill={fill}
    >
      {lines.map((line, i) => (
        <tspan key={i} x={x + w / 2} dy={i === 0 ? 0 : size * 1.18}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** A comic figure: varied skin, hair and clothes, poseable arms. */
function Figure({
  x,
  y,
  s = 1,
  skin = '#c68642',
  hair = '#241a12',
  top = coral,
  legs = '#2b3a67',
  arms = [115, 65],
  seated = false,
  bun = false,
  cap = false,
  flip = false,
}: {
  x: number;
  y: number;
  s?: number;
  skin?: string;
  hair?: string;
  top?: string;
  legs?: string;
  arms?: readonly [number, number];
  seated?: boolean;
  bun?: boolean;
  cap?: boolean;
  flip?: boolean;
}) {
  const hip = seated ? y - 24 * s : y - 30 * s;
  const shoulder = hip - 27 * s;
  const head = shoulder - 12 * s;
  const arm = (angle: number, side: number) => {
    const a = (angle * Math.PI) / 180;
    const sx = x + side * 8 * s * (flip ? -1 : 1);
    return {
      x1: sx,
      y1: shoulder + 4 * s,
      x2: sx + Math.cos(a) * 23 * s * (flip ? -1 : 1),
      y2: shoulder + 4 * s + Math.sin(a) * 23 * s,
    };
  };
  const [a1, a2] = [arm(arms[0], -1), arm(arms[1], 1)];
  return (
    <g strokeLinecap="round">
      <ellipse
        cx={x}
        cy={y + 2}
        rx={17 * s}
        ry={3.4 * s}
        fill={ink}
        opacity="0.18"
        stroke="none"
      />
      {seated ? (
        <path
          d={`M${x - 5 * s} ${hip} h17 v${24 * s} M${x - 7 * s} ${hip} l-9 2 v${22 * s}`}
          stroke={legs}
          strokeWidth={5.4 * s}
          fill="none"
        />
      ) : (
        <path
          d={`M${x - 4 * s} ${hip} L${x - 7 * s} ${y} M${x + 4 * s} ${hip} L${x + 8 * s} ${y}`}
          stroke={legs}
          strokeWidth={5.4 * s}
          fill="none"
        />
      )}
      <path
        d={`M${x - 10 * s} ${hip + 2} L${x - 8 * s} ${shoulder} Q${x} ${shoulder - 4 * s} ${x + 8 * s} ${shoulder} L${x + 10 * s} ${hip + 2} Q${x} ${hip + 6 * s} ${x - 10 * s} ${hip + 2}z`}
        fill={top}
        stroke={ink}
        strokeWidth={1.6 * s}
      />
      {[a1, a2].map((a, i) => (
        <g key={i}>
          <line
            x1={a.x1}
            y1={a.y1}
            x2={a.x2}
            y2={a.y2}
            stroke={skin}
            strokeWidth={4.6 * s}
          />
          <circle
            cx={a.x2}
            cy={a.y2}
            r={3.2 * s}
            fill={skin}
            stroke={ink}
            strokeWidth={0.8}
          />
        </g>
      ))}
      <circle
        cx={x}
        cy={head}
        r={9.5 * s}
        fill={skin}
        stroke={ink}
        strokeWidth={1.5 * s}
      />
      <path
        d={`M${x - 9.5 * s} ${head - 1} a${9.5 * s} ${9.5 * s} 0 0 1 ${19 * s} 0 l0 ${-3 * s} q${-9.5 * s} ${-6 * s} ${-19 * s} 0z`}
        fill={hair}
      />
      {bun && (
        <circle
          cx={x + 8 * s}
          cy={head - 8 * s}
          r={4.4 * s}
          fill={hair}
          stroke={ink}
          strokeWidth={0.8}
        />
      )}
      {cap && (
        <path
          d={`M${x - 10 * s} ${head - 4 * s} a${10 * s} ${8 * s} 0 0 1 ${20 * s} 0 h${7 * s} v${3 * s} h${-27 * s}z`}
          fill={teal}
          stroke={ink}
          strokeWidth={1.2}
        />
      )}
      <circle
        cx={x - 3.4 * s}
        cy={head + 1}
        r={1.15 * s}
        fill={ink}
        stroke="none"
      />
      <circle
        cx={x + 3.4 * s}
        cy={head + 1}
        r={1.15 * s}
        fill={ink}
        stroke="none"
      />
      <path
        d={`M${x - 3 * s} ${head + 5 * s} q${3 * s} ${2.6 * s} ${6 * s} 0`}
        stroke={ink}
        strokeWidth={1.2 * s}
        fill="none"
      />
    </g>
  );
}

const Clock = ({
  x,
  y,
  r = 13,
  colour = gold,
}: {
  x: number;
  y: number;
  r?: number;
  colour?: string;
}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={paper} stroke={ink} strokeWidth="2.4" />
    <circle
      cx={x}
      cy={y}
      r={r - 3.4}
      fill="none"
      stroke={colour}
      strokeWidth="2"
      strokeDasharray="2.5 3.4"
    />
    <path
      d={`M${x} ${y} V${y - r + 4} M${x} ${y} L${x + r - 5} ${y + 3}`}
      stroke={ink}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle cx={x} cy={y} r="2" fill={coral} />
  </g>
);

const Sun = ({
  x,
  y,
  r = 14,
  sleepy = false,
}: {
  x: number;
  y: number;
  r?: number;
  sleepy?: boolean;
}) => (
  <g className="bm-sun">
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return (
        <line
          key={i}
          x1={x + Math.cos(a) * (r + 2)}
          y1={y + Math.sin(a) * (r + 2)}
          x2={x + Math.cos(a) * (r + 7)}
          y2={y + Math.sin(a) * (r + 7)}
          stroke={gold}
          strokeWidth="3"
          strokeLinecap="round"
        />
      );
    })}
    <circle cx={x} cy={y} r={r} fill={gold} stroke={ink} strokeWidth="2" />
    {sleepy ? (
      <path
        d={`M${x - 6} ${y - 1} q3 3 6 0 M${x + 2} ${y - 1} q3 3 6 0 M${x - 3} ${y + 6} q3 2 6 0`}
        stroke={ink}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
    ) : (
      <>
        <circle cx={x - 4} cy={y - 2} r="1.6" fill={ink} />
        <circle cx={x + 4} cy={y - 2} r="1.6" fill={ink} />
        <path
          d={`M${x - 4} ${y + 4} q4 4 8 0`}
          stroke={ink}
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
      </>
    )}
  </g>
);

/** Art for one panorama window, drawn in a 138 × 118 box at the origin. */
function MotiveArt({ motive, ending }: { motive: Motive; ending?: boolean }) {
  const c = MOTIVE_COLOUR[motive];
  return (
    <g>
      <rect width="138" height="118" fill={ending ? '#ffe9c9' : '#d9f2ee'} />
      <circle cx="116" cy="20" r="26" fill={c} opacity="0.28" />
      <path d="M0 96 Q34 84 69 94 T138 92 V118 H0z" fill={c} opacity="0.35" />
      <path
        d="M0 104 Q40 94 78 102 T138 100 V118 H0z"
        fill={ink}
        opacity="0.14"
      />
      {motive === 'queue' && (
        <g>
          <Clock x={108} y={34} r={15} />
          <rect
            x="14"
            y="30"
            width="34"
            height="22"
            rx="3"
            fill={paper}
            stroke={ink}
            strokeWidth="1.8"
          />
          <path
            d="M20 44 h22 M31 36 v12"
            stroke={teal}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text
            x="31"
            y="26"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            fill={ink}
          >
            RIDE 30
          </text>
          <rect
            x="22"
            y="82"
            width="72"
            height="7"
            rx="3"
            fill="#8a5a33"
            stroke={ink}
            strokeWidth="1.6"
          />
          <path
            d="M30 89 v14 M86 89 v14 M26 70 h64"
            stroke="#8a5a33"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <Figure
            x={58}
            y={84}
            s={0.92}
            seated
            top={teal}
            arms={[70, 25]}
            bun
          />
          <path
            d="M74 62 l16 8 l-4 12 l-15 -6z"
            fill={paper}
            stroke={ink}
            strokeWidth="1.6"
          />
          <path
            d="M78 68 q6 -4 10 2"
            stroke={coral}
            strokeWidth="1.8"
            fill="none"
          />
          {ending && (
            <g className="bm-slide">
              <rect
                x="92"
                y="66"
                width="42"
                height="26"
                rx="6"
                fill={coral}
                stroke={ink}
                strokeWidth="2"
              />
              <rect
                x="98"
                y="71"
                width="12"
                height="10"
                fill="#cfeffb"
                stroke={ink}
              />
              <rect
                x="114"
                y="71"
                width="12"
                height="10"
                fill="#cfeffb"
                stroke={ink}
              />
              <circle cx="103" cy="94" r="5" fill={ink} />
              <circle cx="124" cy="94" r="5" fill={ink} />
            </g>
          )}
        </g>
      )}
      {motive === 'cover' && (
        <g>
          <rect
            x="86"
            y="22"
            width="40"
            height="76"
            rx="4"
            fill={ending ? '#8a5a33' : '#5b4a8a'}
            stroke={ink}
            strokeWidth="2.2"
          />
          <path d="M106 22 v76" stroke={ink} strokeWidth="2" />
          {ending ? (
            <path
              d="M92 34 h12 M112 34 h12 M92 52 h12 M112 52 h12"
              stroke={gold}
              strokeWidth="4"
              strokeLinecap="round"
            />
          ) : (
            <>
              <rect
                x="92"
                y="34"
                width="28"
                height="14"
                fill={paper}
                stroke={ink}
              />
              <text
                x="106"
                y="44"
                textAnchor="middle"
                fontSize="8"
                fontWeight="800"
                fill={deepen(miss, '#fff6e3')}
              >
                WAIT
              </text>
            </>
          )}
          <Figure
            x={34}
            y={104}
            s={0.88}
            top={coral}
            arms={[-60, -120]}
            skin="#8d5524"
          />
          <Figure
            x={58}
            y={106}
            s={0.8}
            top={gold}
            arms={[-100, -40]}
            skin="#f1c27d"
            cap
          />
          <Figure
            x={76}
            y={104}
            s={0.84}
            top={violet}
            arms={[60, -90]}
            skin="#e0ac69"
            bun
          />
          <path
            d="M18 26 q8 -8 16 0 M44 18 q8 -8 16 0"
            stroke={ink}
            strokeWidth="1.6"
            fill="none"
            strokeDasharray="3 3"
          />
        </g>
      )}
      {motive === 'recover' && (
        <g>
          <rect
            x="78"
            y="16"
            width="46"
            height="58"
            rx="4"
            fill={paper}
            stroke={ink}
            strokeWidth="2"
            transform="rotate(4 101 45)"
          />
          <path
            d="M86 30 h30 M86 42 h30 M86 54 h22"
            stroke={ink}
            strokeWidth="2"
            opacity="0.55"
          />
          <path
            d="M84 24 l36 44"
            stroke={miss}
            strokeWidth="3"
            strokeLinecap="round"
            opacity={ending ? 0.25 : 0.9}
          />
          <Clock x={30} y={32} r={14} colour={coral} />
          <Figure
            x={52}
            y={106}
            s={0.95}
            top={gold}
            arms={[30, 55]}
            skin="#8d5524"
            cap
          />
          <path
            d="M66 66 l26 10 M66 78 l26 8 M66 90 l24 6"
            stroke={paper}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M66 66 l26 10 M66 78 l26 8 M66 90 l24 6"
            stroke={ink}
            strokeWidth="1"
            opacity="0.35"
          />
          {ending && (
            <path
              d="M84 88 l7 8 l14 -16"
              stroke={good}
              strokeWidth="4.4"
              fill="none"
              strokeLinecap="round"
            />
          )}
        </g>
      )}
      {motive === 'close' && (
        <g>
          <Sun x={108} y={34} r={15} sleepy />
          <path
            d="M0 78 h138"
            stroke={violet}
            strokeWidth="2"
            strokeDasharray="5 5"
            opacity="0.6"
          />
          <Figure
            x={48}
            y={106}
            s={0.95}
            top={violet}
            arms={[95, 80]}
            skin="#f1c27d"
            bun
          />
          <rect
            x="72"
            y="84"
            width="38"
            height="22"
            rx="4"
            fill="#8a5a33"
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M72 92 h38 M86 84 v-6 h10 v6"
            stroke={ink}
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M80 74 l6 10 M96 72 l-4 12"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {ending && (
            <path
              d="M14 104 q22 -12 40 -4 M96 108 q18 -8 32 -2"
              stroke={ink}
              strokeWidth="2"
              fill="none"
              strokeDasharray="4 4"
              opacity="0.5"
            />
          )}
        </g>
      )}
    </g>
  );
}

const PEOPLE_STYLE = [
  { skin: '#c68642', hair: '#241a12', top: teal, bun: true },
  { skin: '#8d5524', hair: '#120d0a', top: gold, cap: true },
  { skin: '#f1c27d', hair: '#5a3a1a', top: coral },
  { skin: '#e0ac69', hair: '#2e1f16', top: violet, bun: true },
] as const;

/** Four people in the centre panorama; returns their head positions. */
function Cast({
  data,
  selected,
  onPick,
  solved,
}: {
  data: Extract<MinuteData, { mode: 'voice' }>;
  selected: string;
  onPick: (name: string) => void;
  solved: boolean;
}) {
  const spots = [
    [27, 99],
    [61, 100],
    [95, 99],
    [128, 100],
  ] as const;
  const order = [0, 1, 2, 3];
  return (
    <g>
      <rect width="148" height="118" fill="#ffe3ec" />
      <path
        d="M0 30 L24 12 L48 30 L72 12 L96 30 L120 12 L148 30 V0 H0z"
        fill={coral}
        opacity="0.85"
      />
      <path
        d="M0 30 L24 12 L48 30 L72 12 L96 30 L120 12 L148 30"
        fill="none"
        stroke={ink}
        strokeWidth="2"
      />
      <rect
        x="8"
        y="86"
        width="132"
        height="9"
        rx="3"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="1.6"
      />
      <path d="M16 95 v16 M132 95 v16" stroke="#6e4525" strokeWidth="4" />
      {order.map((i) => {
        const person = data.people[i];
        const [x, y] = spots[i];
        const style = PEOPLE_STYLE[i % PEOPLE_STYLE.length];
        const active = person.name === selected;
        return (
          <g
            key={person.name}
            onClick={solved ? undefined : () => onPick(person.name)}
            style={{ cursor: solved ? 'default' : 'pointer' }}
          >
            <rect
              x={x - 21}
              y={y - 86}
              width="42"
              height="90"
              fill="transparent"
            />
            {active && (
              <circle
                cx={x}
                cy={y - 38}
                r="27"
                fill={gold}
                opacity="0.4"
                className="bm-pulse"
              />
            )}
            <Figure
              x={x}
              y={y}
              s={0.68}
              skin={style.skin}
              hair={style.hair}
              top={style.top}
              bun={'bun' in style && style.bun}
              cap={'cap' in style && style.cap}
              seated={person.motive === 'queue'}
              arms={
                person.motive === 'recover'
                  ? [35, 55]
                  : person.motive === 'cover'
                    ? [-70, -115]
                    : person.motive === 'close'
                      ? [80, 45]
                      : [65, 30]
              }
            />
            <Tab
              x={x}
              y={109}
              text={person.name}
              size={8.5}
              padding={3}
              fill={active ? ink : 'rgba(29,22,48,0.72)'}
            />
          </g>
        );
      })}
    </g>
  );
}

/** The bubble's tail, ending beside the head of whoever speaks. */
const BUBBLE_TAIL: Record<string, string> = {
  marquee: '66,46 84,46 62,62',
  stapler: '60,46 78,46 56,64',
  poet: '74,46 92,46 68,60',
  vendor: '66,46 84,46 88,62',
  courier: '68,46 86,46 63,63',
  apron: '68,46 86,46 63,64',
};
const SEATED_TAIL = '78,46 96,46 70,60';

/** The fixed centre illustration for frame and twist levels, 148 × 118. */
function CentreArt({
  centre,
  solved,
  opening,
}: {
  centre: string;
  solved: boolean;
  opening: Motive;
}) {
  return (
    <g>
      <rect width="148" height="118" fill="#fff1d6" />
      <circle cx="128" cy="18" r="30" fill={gold} opacity="0.3" />
      <path d="M0 100 Q40 90 76 98 T148 96 V118 H0z" fill="#f3c98b" />
      {/* Drawn low enough that the speech bubble never hides a face. */}
      <g transform="translate(23.7 38) scale(.68)">
        {centre === 'marquee' && (
          <g>
            <path
              d="M62 96 V34 L104 18 L146 34 V96z"
              fill={violet}
              stroke={ink}
              strokeWidth="2.2"
            />
            <path
              d="M62 34 L104 18 L146 34"
              fill="none"
              stroke={gold}
              strokeWidth="5"
            />
            <rect
              x="88"
              y="58"
              width="32"
              height="38"
              fill="#4a3796"
              stroke={ink}
              strokeWidth="2"
            />
            <path d="M96 66 h16 M96 76 h16" stroke={gold} strokeWidth="3" />
            <Figure
              x={38}
              y={108}
              s={1}
              top={coral}
              arms={[-55, 40]}
              skin="#8d5524"
            />
            <path d="M52 58 l14 -6 l3 9 l-14 5z" fill={ink} />
            <circle cx="70" cy="55" r="4" fill={gold} stroke={ink} />
          </g>
        )}
        {centre === 'stapler' && (
          <g>
            <path
              d="M52 108 L60 62 Q74 48 92 62 L100 108z"
              fill={teal}
              stroke={ink}
              strokeWidth="2.2"
            />
            <path
              d="M62 62 Q76 44 90 62"
              fill="none"
              stroke={ink}
              strokeWidth="3.4"
            />
            <path
              d="M56 84 h40"
              stroke={ink}
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <g transform="rotate(-18 76 58)">
              <rect
                x="58"
                y="50"
                width="38"
                height="10"
                rx="5"
                fill={coral}
                stroke={ink}
                strokeWidth="2"
              />
              <rect x="58" y="60" width="38" height="5" fill={ink} />
            </g>
            <Figure x={28} y={108} s={0.92} top={violet} arms={[70, 45]} bun />
            <Sun x={126} y={28} r={13} sleepy />
          </g>
        )}
        {centre === 'poet' && (
          <g>
            <rect
              x="96"
              y="14"
              width="44"
              height="84"
              fill="#d9f2ee"
              stroke={ink}
              strokeWidth="2"
            />
            <path
              d="M102 26 h32 M102 44 h32 M102 62 h32"
              stroke={violet}
              strokeWidth="3"
              opacity="0.6"
            />
            <Figure
              x={118}
              y={104}
              s={0.8}
              top={violet}
              arms={[-80, -110]}
              skin="#e0ac69"
              bun
            />
            <rect
              x="18"
              y="82"
              width="66"
              height="8"
              rx="3"
              fill="#8a5a33"
              stroke={ink}
              strokeWidth="1.6"
            />
            <Figure
              x={44}
              y={84}
              s={0.95}
              seated
              top={coral}
              arms={[55, 30]}
              skin="#8d5524"
              cap
            />
            <path
              d="M56 66 q16 10 30 4"
              stroke={ink}
              strokeWidth="2.2"
              fill="none"
              className={solved ? 'bm-draw' : undefined}
            />
            <path d="M84 62 l8 -8 l2 10z" fill={gold} stroke={ink} />
          </g>
        )}
        {centre === 'vendor' && (
          <g>
            <path
              d="M14 34 h72 l-8 14 H22z"
              fill={coral}
              stroke={ink}
              strokeWidth="2"
            />
            <path d="M24 48 v40 M78 48 v40" stroke={ink} strokeWidth="3" />
            <rect
              x="16"
              y="76"
              width="70"
              height="8"
              fill="#8a5a33"
              stroke={ink}
            />
            <Figure
              x={112}
              y={104}
              s={0.92}
              seated
              top={teal}
              arms={[60, 35]}
              bun
            />
            <path
              d="M96 108 q18 8 38 0 l-6 8 H102z"
              fill={paper}
              stroke={ink}
              strokeWidth="1.8"
            />
            <path
              d="M114 108 V92 l12 12z"
              fill="#cfeffb"
              stroke={ink}
              strokeWidth="1.6"
            />
            <ellipse
              cx="116"
              cy="116"
              rx="26"
              ry="3"
              fill={teal}
              opacity="0.45"
            />
            <Clock x={36} y={64} r={11} />
          </g>
        )}
        {(centre === 'sketch' || centre === 'story') && (
          <g>
            {solved && opening === 'queue' && (
              <g>
                <rect
                  x="88"
                  y="12"
                  width="52"
                  height="62"
                  rx="9"
                  fill="#cfeffb"
                  stroke={ink}
                  strokeWidth="2.4"
                />
                <path d="M88 44 h52 M114 12 v62" stroke={ink} strokeWidth="2" />
                <circle cx="101" cy="28" r="7" fill={gold} />
                <path
                  d="M92 66 q10 -10 20 0 q10 -10 24 0"
                  stroke={teal}
                  strokeWidth="3"
                  fill="none"
                />
                <Tab
                  x={122}
                  y={84}
                  text="ready"
                  size={11.5}
                  padding={3}
                  fill={teal}
                  color={ink}
                />
                <Tab
                  x={122}
                  y={100}
                  text="all along"
                  size={11.5}
                  padding={3}
                  fill={teal}
                  color={ink}
                />
              </g>
            )}
            {solved && opening === 'recover' && (
              <g>
                <path
                  d="M92 78 L118 66 L142 78 V30 L118 18 L92 30z"
                  fill={paper}
                  stroke={ink}
                  strokeWidth="2.2"
                />
                <path d="M118 66 V18" stroke={ink} strokeWidth="2" />
                <path
                  d="M98 36 q8 -4 14 0 M98 48 q8 -4 14 0 M124 36 q8 -4 12 0 M124 48 q8 -4 12 0"
                  stroke={ink}
                  strokeWidth="1.8"
                  fill="none"
                  opacity="0.6"
                />
                <Tab
                  x={122}
                  y={90}
                  text="last page,"
                  size={11.5}
                  padding={3}
                  fill={gold}
                  color={ink}
                />
                <Tab
                  x={122}
                  y={106}
                  text="finished"
                  size={11.5}
                  padding={3}
                  fill={gold}
                  color={ink}
                />
              </g>
            )}
            {solved && opening === 'cover' && (
              <g>
                <path
                  d="M90 10 h52 v66 q-13 -8 -26 0 q-13 -8 -26 0z"
                  fill={coral}
                  stroke={ink}
                  strokeWidth="2.2"
                />
                <path
                  d="M103 10 v60 M129 10 v60"
                  stroke="#c94f43"
                  strokeWidth="4"
                />
                <Tab
                  x={122}
                  y={88}
                  text="curtain"
                  size={11.5}
                  padding={3}
                  fill={coral}
                />
                <Tab
                  x={122}
                  y={104}
                  text="lifts"
                  size={11.5}
                  padding={3}
                  fill={coral}
                />
              </g>
            )}
            <rect
              x="18"
              y="86"
              width="62"
              height="7"
              rx="3"
              fill="#8a5a33"
              stroke={ink}
              strokeWidth="1.6"
            />
            <Figure
              x={48}
              y={88}
              s={0.98}
              seated
              top={centre === 'story' ? coral : violet}
              arms={[48, 28]}
              bun
              skin="#c68642"
            />
            <path
              d="M58 66 l24 8 l-4 16 l-23 -7z"
              fill={paper}
              stroke={ink}
              strokeWidth="1.8"
            />
            <path
              d="M64 74 q8 -6 14 2 M64 82 q8 -4 12 2"
              stroke={ink}
              strokeWidth="1.6"
              fill="none"
              opacity="0.65"
            />
            <path
              d="M72 60 l12 -10"
              stroke={gold}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path d="M84 50 l4 -3 l-1 6z" fill={ink} />
            {!solved && <Clock x={122} y={36} r={16} />}
          </g>
        )}
        {centre === 'courier' && (
          <g>
            <rect
              x="70"
              y="16"
              width="66"
              height="58"
              rx="4"
              fill={paper}
              stroke={ink}
              strokeWidth="2"
              transform="rotate(3 103 45)"
            />
            <path
              d="M78 58 q14 -26 28 -14 q12 10 24 -16"
              stroke={teal}
              strokeWidth="3"
              fill="none"
              strokeDasharray="5 4"
            />
            <circle cx="78" cy="58" r="4" fill={coral} stroke={ink} />
            <path
              d="M124 24 l3 7 l7 1 l-5 5 l1 7 l-6 -4 l-6 4 l1 -7 l-5 -5 l7 -1z"
              fill={gold}
              stroke={ink}
            />
            <Figure
              x={40}
              y={106}
              s={0.98}
              top={gold}
              arms={[35, 60]}
              cap
              skin="#8d5524"
            />
            <Clock x={30} y={30} r={13} colour={coral} />
          </g>
        )}
        {centre === 'apron' && (
          <g>
            <path d="M92 18 v14" stroke={ink} strokeWidth="3.4" />
            <circle cx="92" cy="16" r="4" fill={gold} stroke={ink} />
            <path
              d="M76 34 q16 -8 32 0 l6 58 q-22 8 -44 0z"
              fill={teal}
              stroke={ink}
              strokeWidth="2.2"
            />
            <path
              d="M80 62 h24 v20 H80z"
              fill="#25a99b"
              stroke={ink}
              strokeWidth="1.6"
            />
            <Figure x={40} y={108} s={0.96} top={coral} arms={[85, 60]} bun />
            <Sun x={128} y={30} r={12} sleepy />
          </g>
        )}
      </g>
    </g>
  );
}

/** The literal joke, drawn in the gutter after a test. */
function Joke({ motive }: { motive: Motive }) {
  return (
    <g className="bm-joke">
      <circle r="17" fill={paper} stroke={ink} strokeWidth="2.4" />
      <circle
        r="13.5"
        fill="none"
        stroke={MOTIVE_COLOUR[motive]}
        strokeWidth="2"
        strokeDasharray="3 3"
      />
      {motive === 'queue' && (
        <g>
          <Clock x={0} y={-2} r={9} />
          <path
            d="M-13 9 q13 7 26 0"
            stroke={ink}
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}
      {motive === 'cover' && (
        <g>
          <rect
            x="-11"
            y="-4"
            width="22"
            height="14"
            rx="3"
            fill={violet}
            stroke={ink}
            strokeWidth="1.8"
          />
          <circle
            cx="0"
            cy="-9"
            r="6"
            fill={gold}
            stroke={ink}
            strokeWidth="1.8"
          />
          <text
            x="0"
            y="-6"
            textAnchor="middle"
            fontSize="8"
            fontWeight="900"
            fill={ink}
          >
            1
          </text>
          <path d="M-6 4 h12" stroke={paper} strokeWidth="2.4" />
        </g>
      )}
      {motive === 'recover' && (
        <g>
          <rect
            x="-11"
            y="-12"
            width="22"
            height="24"
            rx="2"
            fill={paper}
            stroke={ink}
            strokeWidth="1.8"
          />
          <path
            d="M0 -12 l-4 8 l8 6 l-6 10"
            stroke={miss}
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M-8 -6 l6 4 M-6 4 l7 3"
            stroke={teal}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      )}
      {motive === 'close' && (
        <g>
          <Sun x={5} y={-5} r={8} sleepy />
          <path
            d="M-13 6 q4 -10 10 -8 l2 6 q-6 2 -6 6 l6 4 q-8 4 -12 -8z"
            fill={ink}
          />
        </g>
      )}
    </g>
  );
}

const nextIn = <T,>(order: readonly T[], value: T): T =>
  order[(order.indexOf(value) + 1) % order.length];

export function Scene(props: SceneProps) {
  const { level, setup, outcome, misconception, onSet, supported } = props;
  const id = useSvgId('minute');
  const data = minuteData(level);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const strip = stripText(data, setup);

  const opening: Motive =
    data.mode === 'voice'
      ? (data.people.find((p) => p.name === setup.speaker)?.motive ?? 'queue')
      : ((setup.opening as Motive) ?? 'queue');
  const line: Motive =
    data.mode === 'frame' ? data.fixed : ((setup.line as Motive) ?? 'queue');
  const ending: Motive =
    data.mode === 'voice' ? line : ((setup.ending as Motive) ?? 'queue');

  const disputed =
    !tested || solved
      ? null
      : misconception?.includes('ending') || misconception?.includes('crossed')
        ? 'ending'
        : misconception?.includes('line') || misconception?.includes('delay')
          ? 'line'
          : 'opening';

  const cycleOpening = () => {
    if (solved || data.mode === 'voice') return;
    onSet('opening', nextIn(OPENING_ORDER, opening));
  };
  const cycleEnding = () => {
    if (solved || data.mode === 'voice') return;
    onSet('ending', nextIn(ENDING_ORDER, ending));
  };
  const cycleLine = () => {
    if (solved || data.mode === 'frame') return;
    onSet('line', nextIn(LINE_ORDER, line));
  };

  const panel = (
    x: number,
    art: React.ReactNode,
    caption: string,
    label: string,
    colour: string,
    onClick?: () => void,
    alarm = false,
  ) => (
    <g
      transform={`translate(${x} 30)`}
      onClick={onClick}
      style={{ cursor: onClick && !solved ? 'pointer' : 'default' }}
    >
      <rect
        x="-3"
        y="3"
        width="144"
        height="196"
        rx="7"
        fill={ink}
        opacity="0.35"
      />
      <rect
        width="138"
        height="196"
        rx="6"
        fill={paper}
        stroke={ink}
        strokeWidth="3"
      />
      <g clipPath={`url(#${id}-side)`}>{art}</g>
      <rect
        width="138"
        height="118"
        fill={`url(#${id}-halftone)`}
        opacity="0.16"
        pointerEvents="none"
      />
      <rect width="138" height="118" fill="none" stroke={ink} strokeWidth="2" />
      <rect y="118" width="138" height="78" fill={paper} />
      <path d="M0 118 h138" stroke={ink} strokeWidth="2.4" />
      <Tab
        x={34}
        y={132}
        text={label}
        size={8.5}
        padding={4}
        fill={colour}
        color={colour === gold ? ink : '#fff'}
      />
      <Caption x={6} y={152} w={126} text={caption} />
      {alarm && (
        <rect
          width="138"
          height="196"
          rx="6"
          fill="none"
          stroke={miss}
          strokeWidth="4"
          className="bm-alarm"
        />
      )}
      {solved && (
        <rect
          width="138"
          height="196"
          rx="6"
          fill="none"
          stroke={good}
          strokeWidth="3"
          opacity="0.75"
        />
      )}
    </g>
  );

  return (
    <>
      <style>{`
        .bm-twinkle { animation: bmTwinkle 2.6s ease-in-out infinite alternate; }
        .bm-pulse { animation: bmPulse 1.8s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }
        .bm-joke { animation: bmPop .45s cubic-bezier(.2,1.6,.4,1) both; transform-origin: center; transform-box: fill-box; }
        .bm-stamp { animation: bmStamp .5s cubic-bezier(.2,1.4,.4,1) both; transform-origin: center; transform-box: fill-box; }
        .bm-alarm { animation: bmAlarm .5s ease-in-out 3 alternate; }
        .bm-slide { animation: bmSlide 1.2s ease-out both; }
        .bm-draw { stroke-dasharray: 60; animation: bmDraw 1.1s ease-out both; }
        .bm-sun { animation: bmPulse 3.4s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }
        @keyframes bmTwinkle { from { opacity: .45; } to { opacity: 1; } }
        @keyframes bmPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.06); } }
        @keyframes bmPop { from { transform: scale(.2) rotate(-24deg); opacity: 0; } to { transform: scale(1) rotate(0); opacity: 1; } }
        @keyframes bmStamp { from { transform: scale(2.1) rotate(-16deg); opacity: 0; } to { transform: scale(1) rotate(-8deg); opacity: 1; } }
        @keyframes bmAlarm { from { opacity: .25; } to { opacity: 1; } }
        @keyframes bmSlide { from { transform: translateX(34px); } to { transform: translateX(0); } }
        @keyframes bmDraw { from { stroke-dashoffset: 60; } to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) {
          .bm-twinkle,.bm-pulse,.bm-joke,.bm-stamp,.bm-alarm,.bm-slide,.bm-draw,.bm-sun { animation: none !important; }
        }
      `}</style>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#241a4d" />
          <stop offset="0.55" stopColor="#4a2560" />
          <stop offset="1" stopColor="#8a3b5e" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`${id}-halftone`}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.15" fill={ink} />
        </pattern>
        <clipPath id={`${id}-side`}>
          <rect width="138" height="118" />
        </clipPath>
        <clipPath id={`${id}-clip`}>
          <rect width="148" height="118" />
        </clipPath>
      </defs>

      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      <rect width="480" height="260" fill={`url(#${id}-glow)`} />
      {/* Night-market silhouettes and string lights */}
      <path
        d="M0 260 V196 L34 178 L66 198 V260z M414 260 V192 L446 172 L480 196 V260z"
        fill="#180f33"
        opacity="0.8"
      />
      {[0, 1, 2].map((row) => (
        <g key={row}>
          <path
            d={`M-10 ${8 + row * 9} Q240 ${34 + row * 8} 490 ${6 + row * 9}`}
            fill="none"
            stroke="#0f0a24"
            strokeWidth="1.6"
          />
          {Array.from({ length: 13 }, (_, i) => {
            const x = 16 + i * 37;
            const y = 14 + row * 9 + Math.sin((i / 12) * Math.PI) * 13;
            return (
              <g
                key={i}
                className="bm-twinkle"
                style={{ animationDelay: `${(i + row * 3) * 0.22}s` }}
              >
                <circle
                  cx={x}
                  cy={y}
                  r="5.5"
                  fill={['#ffb43a', '#ff8fab', '#2ec4b6'][i % 3]}
                  opacity="0.35"
                />
                <circle
                  cx={x}
                  cy={y}
                  r="2.6"
                  fill={['#ffd166', '#ffb3c6', '#7bf1e3'][i % 3]}
                />
              </g>
            );
          })}
        </g>
      ))}
      <Tab
        x={240}
        y={17}
        text="THE BORROWED MINUTE · ISSUE ONE"
        size={9.5}
        padding={6}
        fill={ink}
        color={gold}
      />

      {panel(
        12,
        <g key={opening} className="bm-slide">
          <MotiveArt motive={opening} />
        </g>,
        strip.opening,
        data.mode === 'voice' ? strip.speaker.toUpperCase() : 'OPENING',
        MOTIVE_COLOUR[opening],
        data.mode === 'voice' ? undefined : cycleOpening,
        disputed === 'opening',
      )}

      {/* Centre panel: the fixed illustration and its speech bubble */}
      <g transform="translate(166 30)">
        <rect
          x="-3"
          y="3"
          width="154"
          height="196"
          rx="7"
          fill={ink}
          opacity="0.35"
        />
        <rect
          width="148"
          height="196"
          rx="6"
          fill={paper}
          stroke={ink}
          strokeWidth="3.4"
        />
        <g clipPath={`url(#${id}-clip)`}>
          {data.mode === 'voice' ? (
            <Cast
              data={data}
              selected={strip.speaker}
              solved={solved}
              onPick={(name) => onSet('speaker', name)}
            />
          ) : (
            <CentreArt centre={data.centre} solved={solved} opening={opening} />
          )}
        </g>
        <rect
          width="148"
          height="118"
          fill={`url(#${id}-halftone)`}
          opacity="0.13"
          pointerEvents="none"
        />
        <rect
          width="148"
          height="118"
          fill="none"
          stroke={ink}
          strokeWidth="2"
        />
        <rect y="118" width="148" height="78" fill={paper} />
        <path d="M0 118 h148" stroke={ink} strokeWidth="2.4" />
        <Tab
          x={data.mode === 'voice' ? 42 : 41}
          y={132}
          text={data.mode === 'voice' ? 'WHO SPEAKS?' : 'THE DRAWING'}
          size={8.5}
          padding={4}
          fill={ink}
          color={gold}
        />
        <Caption
          x={6}
          y={152}
          w={136}
          text={
            data.mode === 'voice'
              ? `${strip.speaker} ${data.people.find((p) => p.name === strip.speaker)?.action ?? ''}.`
              : data.centreScene
          }
          size={9.8}
        />
        {/* Speech bubble with a high-contrast outlined tail */}
        <g
          onClick={cycleLine}
          style={{
            cursor: data.mode !== 'frame' && !solved ? 'pointer' : 'default',
          }}
          className="bm-joke"
          key={line + strip.speaker}
        >
          <polygon
            points={
              data.mode === 'voice'
                ? `62,44 88,44 ${
                    [27, 61, 95, 128][
                      Math.max(
                        0,
                        data.people.findIndex((p) => p.name === strip.speaker),
                      )
                    ]
                  },58`
                : (BUBBLE_TAIL[data.centre] ?? SEATED_TAIL)
            }
            fill="#ffffff"
            stroke={ink}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <polygon
            points={
              data.mode === 'voice'
                ? `62,44 88,44 ${
                    [27, 61, 95, 128][
                      Math.max(
                        0,
                        data.people.findIndex((p) => p.name === strip.speaker),
                      )
                    ]
                  },58`
                : (BUBBLE_TAIL[data.centre] ?? SEATED_TAIL)
            }
            fill="#ffffff"
          />
          <rect
            x="14"
            y="6"
            width="120"
            height="40"
            rx="17"
            fill="#ffffff"
            stroke={disputed === 'line' ? miss : ink}
            strokeWidth={disputed === 'line' ? 4.4 : 3}
          />
          <rect
            x="17.5"
            y="9.5"
            width="113"
            height="33"
            rx="14"
            fill="none"
            stroke={MOTIVE_COLOUR[line]}
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <Caption x={18} y={24} w={112} text={`“${strip.line}”`} size={11.5} />
          {data.mode === 'frame' && (
            <Tab
              x={124}
              y={46}
              text="locked"
              size={7.5}
              padding={3}
              fill={violet}
            />
          )}
        </g>
        {disputed === 'opening' && data.mode === 'voice' && (
          <rect
            width="148"
            height="196"
            rx="6"
            fill="none"
            stroke={miss}
            strokeWidth="4"
            className="bm-alarm"
          />
        )}
      </g>

      {panel(
        330,
        <g key={ending} className="bm-slide">
          <MotiveArt motive={ending} ending />
        </g>,
        strip.ending,
        'ENDING',
        MOTIVE_COLOUR[ending],
        data.mode === 'voice' ? undefined : cycleEnding,
        disputed === 'ending',
      )}

      {/* Gutters: the literal joke appears only once the page is turned */}
      {tested && (
        <g transform="translate(322 88)">
          <Joke motive={jokeMotive(data, setup)} />
        </g>
      )}
      {tested && (
        <g transform="translate(158 88)">
          <circle r="10" fill={paper} stroke={ink} strokeWidth="2.2" />
          <path
            d="M-4 -5 L3 0 L-4 5"
            fill="none"
            stroke={ink}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {supported && !solved && (
        <g>
          <rect
            x="8"
            y="26"
            width="464"
            height="204"
            rx="10"
            fill="none"
            stroke={gold}
            strokeWidth="2.4"
            strokeDasharray="7 5"
          />
          <path
            d="M81 238 Q240 252 399 238"
            fill="none"
            stroke={gold}
            strokeWidth="2.4"
            strokeDasharray="5 4"
          />
          <Tab
            x={81}
            y={240}
            text={PANELS[opening].need}
            size={8.5}
            padding={4}
            fill={gold}
            color={ink}
          />
          <Tab
            x={240}
            y={248}
            text="same drawing"
            size={8.5}
            padding={4}
            fill={ink}
            color={gold}
          />
          <Tab
            x={399}
            y={240}
            text={PANELS[ending].need}
            size={8.5}
            padding={4}
            fill={gold}
            color={ink}
          />
        </g>
      )}

      {/* Yara, the guide, with her literal ink pot */}
      <g transform="translate(456 230) scale(0.51)">
        <Figure
          x={0}
          y={56}
          s={0.72}
          top={pink}
          skin="#c68642"
          bun
          arms={[60, 95]}
        />
        <rect
          x="-26"
          y="34"
          width="17"
          height="15"
          rx="3"
          fill={ink}
          stroke={gold}
          strokeWidth="1.6"
        />
        <path
          d="M-24 34 q6 -7 13 0"
          stroke={gold}
          strokeWidth="2.4"
          fill="none"
        />
        <circle cx="-17" cy="28" r="3" fill={violet} className="bm-pulse" />
        {!supported && (
          <Tab
            x={-84}
            y={35}
            text="Yara"
            size={16}
            padding={3}
            fill={ink}
            color={pink}
          />
        )}
      </g>

      {solved && (
        <g>
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M0 -6 L1.8 -1.8 L6 -1.8 L2.6 1 L4 5.4 L0 2.8 L-4 5.4 L-2.6 1 L-6 -1.8 L-1.8 -1.8z"
              fill={i % 2 ? gold : pink}
              transform={`translate(${26 + i * 33} ${i % 2 ? 238 : 246}) rotate(${i * 24})`}
              className="bm-twinkle"
              style={{ animationDelay: `${i * 0.13}s` }}
            />
          ))}
          <g transform="translate(240 243)" className="bm-stamp">
            <rect
              x="-118"
              y="-11"
              width="236"
              height="22"
              rx="6"
              fill={ink}
              stroke={good}
              strokeWidth="3.4"
            />
            <text
              textAnchor="middle"
              y="5"
              fontSize="13"
              fontWeight="900"
              fill={good}
              letterSpacing="1.5"
            >
              {level.id.endsWith('l8')
                ? opening === 'recover'
                  ? 'COVER · CAUGHT UP'
                  : 'COVER · TIME TO SPARE'
                : level.id.endsWith('bonus')
                  ? opening === 'cover'
                    ? 'STORY · FOR THE TEAM'
                    : 'STORY · FOR HERSELF'
                  : 'PINNED TO ISSUE ONE'}
            </text>
          </g>
        </g>
      )}
      {!solved && !supported && (
        <Tab
          x={240}
          y={248}
          text={
            data.mode === 'voice'
              ? 'Tap a person, then tap the bubble to letter it'
              : data.mode === 'frame'
                ? 'Tap the side panels to recrop the strip'
                : 'Tap panels and the bubble to re-edit the strip'
          }
          size={9}
          padding={5}
          fill="rgba(15,10,36,0.82)"
          color="#ffe9c9"
        />
      )}
    </>
  );
}

/* ---------- 3D: Yara's night-market comic stall ---------- */

const FLOOR = -0.95;

function figure3(at: V3, top: string, skin: string, seated = false): Solid[] {
  const [x, y, z] = at;
  const hip = y + (seated ? 0.42 : 0.52);
  return [
    ...(seated
      ? [
          stick(
            [x - 0.07, hip, z],
            [x - 0.07, hip, z + 0.24],
            0.075,
            '#2b3a67',
          ),
          stick(
            [x + 0.07, hip, z],
            [x + 0.07, hip, z + 0.24],
            0.075,
            '#2b3a67',
          ),
          stick(
            [x - 0.07, hip, z + 0.24],
            [x - 0.07, y, z + 0.24],
            0.07,
            '#2b3a67',
          ),
          stick(
            [x + 0.07, hip, z + 0.24],
            [x + 0.07, y, z + 0.24],
            0.07,
            '#2b3a67',
          ),
        ]
      : [
          stick([x - 0.07, hip, z], [x - 0.1, y, z], 0.08, '#2b3a67'),
          stick([x + 0.07, hip, z], [x + 0.1, y, z], 0.08, '#2b3a67'),
        ]),
    {
      shape: 'capsule',
      at: [x, hip + 0.24, z],
      size: [0.3, 0.52, 0.2],
      color: top,
      rough: 0.75,
    },
    stick(
      [x - 0.15, hip + 0.4, z],
      [x - 0.3, hip + 0.12, z + 0.08],
      0.065,
      skin,
    ),
    stick([x + 0.15, hip + 0.4, z], [x + 0.3, hip + 0.2, z + 0.1], 0.065, skin),
    ball3([x, hip + 0.66, z], 0.27, skin, { rough: 0.6 }),
    ball3([x, hip + 0.74, z - 0.03], 0.28, '#241a12', {
      size: [0.28, 0.2, 0.28],
      rough: 0.9,
    }),
  ];
}

function panel3(
  x: number,
  colour: string,
  accent: string,
  solved: boolean,
): Solid[] {
  const z = -0.85;
  return [
    box3([x, 0.55, z - 0.04], [1.02, 1.5, 0.06], ink),
    box3([x, 0.55, z], [0.94, 1.42, 0.05], paper, {
      glow: solved ? 0.28 : 0.12,
      rough: 0.9,
    }),
    box3([x, 0.86, z + 0.04], [0.82, 0.72, 0.03], colour, { rough: 0.85 }),
    disc3([x + 0.24, 1.06, z + 0.07], 0.3, 0.03, accent, {
      turn: [0, 90, 0],
      glow: 0.35,
    }),
    ...figure3([x - 0.14, 0.52, z + 0.1], accent, '#c68642', true).map(
      (part) => ({
        ...part,
        at: [part.at[0], part.at[1] - 0.18, part.at[2]] as const,
        size: [
          part.size[0] * 0.62,
          part.size[1] * 0.62,
          part.size[2] * 0.62,
        ] as const,
      }),
    ),
    box3([x, 0.12, z + 0.04], [0.78, 0.1, 0.02], ink, { rough: 0.9 }),
    box3([x, -0.02, z + 0.04], [0.62, 0.07, 0.02], '#8a7d6b', { rough: 0.9 }),
  ];
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = minuteData(level);
  const solved = outcome === 'solved';
  const opening: Motive =
    data.mode === 'voice'
      ? (data.people.find((p) => p.name === setup.speaker)?.motive ?? 'queue')
      : ((setup.opening as Motive) ?? 'queue');
  const ending: Motive =
    data.mode === 'voice'
      ? ((setup.line as Motive) ?? 'queue')
      : ((setup.ending as Motive) ?? 'queue');
  const solids: Solid[] = [
    ...planks(7, 5.4, ['#3a2450', '#33204a'], 12, FLOOR).map((plank) => ({
      ...plank,
      at: [plank.at[0], plank.at[1], plank.at[2] - 0.1] as const,
    })),
    box3([0, 0.7, -1.65], [6.4, 3.6, 0.12], '#241a4d', { rough: 0.95 }),
    // Stall canopy with scalloped stripes.
    ...Array.from({ length: 9 }, (_, i) =>
      box3(
        [-2.2 + i * 0.55, 1.72, -0.55],
        [0.56, 0.09, 1.7],
        i % 2 ? paper : coral,
        {
          turn: [0, 12, 0],
          rough: 0.85,
        },
      ),
    ),
    stick([-2.35, FLOOR, 0.15], [-2.35, 1.72, -0.1], 0.07, '#6e4525'),
    stick([2.35, FLOOR, 0.15], [2.35, 1.72, -0.1], 0.07, '#6e4525'),
    stick([-2.35, FLOOR, -1.25], [-2.35, 1.86, -1.25], 0.07, '#6e4525'),
    stick([2.35, FLOOR, -1.25], [2.35, 1.86, -1.25], 0.07, '#6e4525'),
    // The three-panel strip on its board.
    box3([0, 0.52, -0.95], [3.5, 1.72, 0.08], '#5b3a6e', { rough: 0.8 }),
    ...panel3(-1.14, '#d9f2ee', MOTIVE_COLOUR[opening], solved),
    ...panel3(0, '#fff1d6', coral, solved),
    ...panel3(1.14, '#ffe9c9', MOTIVE_COLOUR[ending], solved),
    // Speech bubble floating over the centre panel.
    ball3([0, 1.52, -0.55], 0.62, '#ffffff', {
      size: [0.95, 0.42, 0.16],
      glow: 0.22,
      rough: 0.55,
    }),
    {
      shape: 'cone',
      at: [-0.16, 1.22, -0.55],
      size: [0.2, 0.34, 0.1],
      color: '#ffffff',
      turn: [0, 0, 145],
      glow: 0.18,
    },
    // Counter with ink pots, brushes and stacked issues.
    ...place(
      table({
        width: 3.4,
        depth: 0.85,
        height: 0.82,
        top: '#8a5a33',
        legs: '#5e3c20',
      }),
      [0, FLOOR, 0.55],
    ),
    ...[-1.25, -0.95, 1.05].map((x, i) =>
      disc3([x, FLOOR + 0.9, 0.48], 0.17, 0.16, [ink, violet, teal][i], {
        rough: 0.35,
      }),
    ),
    ball3([-1.25, FLOOR + 1.0, 0.48], 0.11, violet, {
      glow: solved ? 0.9 : 0.45,
    }),
    ...[0, 1, 2].map((i) =>
      box3(
        [1.42, FLOOR + 0.86 + i * 0.055, 0.62],
        [0.52, 0.045, 0.38],
        [paper, pink, gold][i],
        {
          turn: [i * 7 - 7, 0, 0],
          rough: 0.9,
        },
      ),
    ),
    stick([-0.55, FLOOR + 0.85, 0.66], [-0.2, FLOOR + 0.86, 0.5], 0.03, gold),
    stick([-0.5, FLOOR + 0.85, 0.72], [-0.18, FLOOR + 0.86, 0.6], 0.03, coral),
    // Yara beside the counter, and a reader on a stool.
    ...figure3([1.95, FLOOR, 0.75], pink, '#c68642'),
    ball3([2.06, FLOOR + 1.34, 0.7], 0.15, '#241a12'),
    ...chair([-1.95, FLOOR, 0.8], '#5c3a22', 35),
    ...figure3([-1.95, FLOOR + 0.06, 0.8], teal, '#8d5524', true),
    // Shelves of back issues.
    ...place(
      shelves([0, FLOOR, 0], 1.15, 1.75, 4, '#4a2f5e'),
      [-2.75, 0, -0.9],
      90,
    ),
    ...place(
      shelves([0, FLOOR, 0], 1.15, 1.75, 4, '#4a2f5e'),
      [2.75, 0, -0.9],
      -90,
    ),
  ];
  for (const side of [-1, 1])
    for (let shelf = 0; shelf < 4; shelf += 1)
      for (let i = 0; i < 4; i += 1)
        solids.push(
          box3(
            [side * 2.68, FLOOR + 0.28 + shelf * 0.44, -1.28 + i * 0.26],
            [0.05, 0.34, 0.2],
            [coral, gold, teal, violet, pink][(shelf + i) % 5],
            { rough: 0.85 },
          ),
        );
  // String lights across the stall front.
  for (let i = 0; i < 15; i += 1) {
    const x = -2.45 + i * 0.35;
    const y = 1.62 - Math.sin((i / 14) * Math.PI) * 0.22;
    solids.push(
      ball3([x, y, 0.28], 0.085, ['#ffd166', '#ffb3c6', '#7bf1e3'][i % 3], {
        glow: solved ? 1.1 : 0.75,
      }),
    );
    if (i > 0) {
      const px = -2.45 + (i - 1) * 0.35;
      const py = 1.62 - Math.sin(((i - 1) / 14) * Math.PI) * 0.22;
      solids.push(
        stick([px, py + 0.05, 0.28], [x, y + 0.05, 0.28], 0.012, '#120d24'),
      );
    }
  }
  solids.push(...lamp([-1.7, FLOOR + 0.82, 0.35], 0.5, '#2f6f62'));
  return {
    solids,
    focus: [0, 0.35, -0.25],
    distance: 5.95,
    sky: '#241a4d',
    horizon: '#8a3b5e',
    lighting: 'night',
    shadowSpan: 3.4,
    sun: [2, 4, 3],
    lamps: [
      { at: [0, 1.7, 0.7], color: '#ffd9a0', power: 2.2, reach: 5 },
      {
        at: [-1.7, FLOOR + 1.35, 0.4],
        color: '#ffe8bc',
        power: 1.1,
        reach: 2.4,
      },
      { at: [2.1, 1.2, 0.9], color: '#ff8fab', power: 0.9, reach: 2.6 },
    ],
  };
}
