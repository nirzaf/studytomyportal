import { deepen } from '../contrast';
import type { ReactNode } from 'react';
import {
  DAYS,
  DAY_NAMES,
  FOCI,
  FOCUS_NAMES,
  FOCUS_WORDS,
  NAMES,
  PEOPLE,
  carriageData,
  firstMismatch,
  type CarriageData,
  type Day,
  type Evidence,
  type Field,
  type Focus,
  type Person,
  type Promise,
  type Question,
} from '@studytomy/game-engine/vanishing-carriage';
import type { Setup } from '@studytomy/game-engine/types';
import type { Lamp, Model3D, Solid } from '../three-d/model';
import {
  fitSize,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Shadow, ball3, box3, disc3, useSvgId } from './grade7-kit';
import {
  lamp,
  place,
  planks,
  rope,
  stick,
  table,
  type V3,
} from './grade7-props';

/* ---------- palette: a museum archive at dusk, warm paper on deep teal ---------- */

const ink = '#1f2a33';
const soft = '#5d6b75';
const paper = '#f7f0e1';
const paperEdge = '#d8c7a4';
const brass = '#d4a54a';
const gold = '#f4b740';
const miss = '#d64545';
const good = '#2f9e63';
const woodDark = '#4a2e19';

const PERSON: Readonly<
  Record<Person, { color: string; dark: string; skin: string; hair: string }>
> = {
  aya: { color: '#e07a5f', dark: '#a8452f', skin: '#c98a5e', hair: '#2b1d17' },
  beni: { color: '#3d85c6', dark: '#22578a', skin: '#8d5a3b', hair: '#1c1512' },
  kit: { color: '#4f9d69', dark: '#2d6b41', skin: '#e0b48a', hair: '#6b3f22' },
};

type Mark = 'plain' | 'stop' | 'ok';
const shortDay = (day: unknown) =>
  (DAY_NAMES[day as Day] ?? String(day)).slice(0, 3);
const who = (value: unknown) => NAMES[value as Person] ?? String(value);
const isPerson = (value: unknown): value is Person =>
  PEOPLE.includes(value as Person);

/** The first wrong control, but only once the setup has been tested and failed. */
function stopOf(data: CarriageData, props: SceneProps): Field | null {
  if (!wasTested(props.outcome) || props.outcome === 'solved') return null;
  return firstMismatch(data, props.setup);
}

/* ---------- small shared drawings ---------- */

/** Aya’s triangle, Beni’s square or Kit’s circle. */
function Badge({
  person,
  x,
  y,
  s = 10,
  stroke = '#ffffff',
}: {
  person: Person;
  x: number;
  y: number;
  s?: number;
  stroke?: string;
}) {
  const fill = PERSON[person].color;
  const common = { fill, stroke, strokeWidth: 1.6 };
  if (person === 'aya')
    return (
      <path
        d={`M${x} ${y - s * 0.62} L${x + s * 0.6} ${y + s * 0.45} L${x - s * 0.6} ${y + s * 0.45}z`}
        {...common}
        strokeLinejoin="round"
      />
    );
  if (person === 'beni')
    return (
      <rect
        x={x - s * 0.46}
        y={y - s * 0.46}
        width={s * 0.92}
        height={s * 0.92}
        rx="1.5"
        {...common}
      />
    );
  return <circle cx={x} cy={y} r={s * 0.5} {...common} />;
}

/** A volunteer’s head and shoulders, drawn for a circle of radius 26 at the origin. */
function Face({ person }: { person: Person }) {
  const { skin, hair, color, dark } = PERSON[person];
  return (
    <g>
      <path d="M-24 30 Q-22 12 0 10 Q22 12 24 30z" fill={color} />
      <path d="M-8 11 L0 20 L8 11" fill="none" stroke={dark} strokeWidth="2" />
      {person === 'aya' && (
        <path
          d="M-15 -4 Q-19 -22 0 -23 Q19 -22 15 -4 L17 14 Q12 8 11 -4 L-11 -4 Q-12 8 -17 14z"
          fill={hair}
        />
      )}
      <rect x="-5" y="2" width="10" height="9" fill={skin} />
      <ellipse cx="0" cy="-4" rx="12" ry="13.5" fill={skin} />
      <circle cx="-4.5" cy="-4" r="1.6" fill={ink} />
      <circle cx="4.5" cy="-4" r="1.6" fill={ink} />
      <path
        d="M-4 3 Q0 6 4 3"
        fill="none"
        stroke={ink}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {person === 'aya' && (
        <path
          d="M-12 -9 Q-6 -18 4 -15 Q10 -14 12 -9 Q4 -12 -12 -9z"
          fill={hair}
        />
      )}
      {person === 'beni' && (
        <g fill={hair}>
          {[-10, -5, 0, 5, 10].map((x) => (
            <circle key={x} cx={x} cy={-15 + Math.abs(x) * 0.25} r="5.2" />
          ))}
          <circle cx="-12" cy="-9" r="3.6" />
          <circle cx="12" cy="-9" r="3.6" />
        </g>
      )}
      {person === 'beni' && (
        <g fill="none" stroke={ink} strokeWidth="1.2">
          <circle cx="-4.5" cy="-4" r="3.6" />
          <circle cx="4.5" cy="-4" r="3.6" />
          <path d="M-0.9 -4 h1.8" />
        </g>
      )}
      {person === 'kit' && (
        <g>
          <path d="M-12 -8 Q-12 -21 0 -21 Q12 -21 12 -8z" fill={hair} />
          <path d="M-13 -9 Q0 -14 13 -9 L13 -6 Q0 -11 -13 -6z" fill={color} />
          <path
            d="M-6 -20 l3 3 M0 -21 l2 4 M6 -20 l1 4"
            stroke="#8a5531"
            strokeWidth="1.2"
          />
        </g>
      )}
    </g>
  );
}

/** A framed portrait with the volunteer’s badge and name. */
function Portrait({
  id,
  person,
  x,
  y,
  r,
  ring,
  speaking,
  onClick,
  nameY,
}: {
  id: string;
  person: Person;
  x: number;
  y: number;
  r: number;
  ring?: 'gold' | 'stop' | 'ok';
  speaking?: boolean;
  onClick?: () => void;
  nameY?: number;
}) {
  const k = r / 26;
  const ringColor =
    ring === 'stop'
      ? miss
      : ring === 'ok'
        ? good
        : ring === 'gold'
          ? gold
          : null;
  const label = nameY ?? y + r + 14;
  return (
    <g
      className={onClick ? 'ls-game-touch' : undefined}
      onClick={onClick}
      aria-hidden="true"
    >
      <Shadow dy={3} opacity={0.3}>
        <circle cx={x} cy={y} r={r + 3} />
      </Shadow>
      {ringColor && (
        <circle
          cx={x}
          cy={y}
          r={r + 6}
          fill="none"
          stroke={ringColor}
          strokeWidth="3"
          strokeDasharray={ring === 'stop' ? '5 3' : undefined}
        />
      )}
      <circle cx={x} cy={y} r={r + 3} fill={`url(#${id}-brass)`} />
      <circle cx={x} cy={y} r={r} fill={`url(#${id}-glow-${person})`} />
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <g clipPath={`url(#${id}-clip)`}>
          <Face person={person} />
        </g>
      </g>
      <Badge person={person} x={x + r * 0.74} y={y + r * 0.7} s={r * 0.5} />
      {speaking && (
        <g transform={`translate(${x - r - 5} ${y - r * 0.62})`}>
          <path
            d="M-9 -7 h18 a3 3 0 0 1 3 3 v7 a3 3 0 0 1 -3 3 h-10 l-5 4 v-4 h-3 a3 3 0 0 1 -3 -3 v-7 a3 3 0 0 1 3 -3z"
            fill={paper}
            stroke={ink}
            strokeWidth="1.2"
          />
          <path d="M-5 -1 h10 M-5 2 h6" stroke={ink} strokeWidth="1.2" />
        </g>
      )}
      <rect
        x={x - 24}
        y={label - 10}
        width="48"
        height="15"
        rx="7.5"
        fill="rgba(12,27,34,0.88)"
      />
      <text
        x={x}
        y={label + 1.5}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#f7f0e1"
      >
        {NAMES[person]}
      </text>
    </g>
  );
}

/** A rounded tag with text, used for chips, ribbons and tabs. */
function Chip({
  x,
  y,
  w,
  h = 18,
  text,
  fill = '#22404c',
  color = '#f7f0e1',
  stroke,
  dashed,
  size = 11,
  anchor = 'middle',
  icon,
  onClick,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  text: string;
  fill?: string;
  color?: string;
  stroke?: string;
  dashed?: boolean;
  size?: number;
  anchor?: 'middle' | 'start';
  icon?: ReactNode;
  onClick?: () => void;
}) {
  const tx =
    anchor === 'middle' ? x + w / 2 + (icon ? 7 : 0) : x + (icon ? 22 : 8);
  return (
    <g className={onClick ? 'ls-game-touch' : undefined} onClick={onClick}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={h / 2}
        fill={fill}
        stroke={stroke}
        strokeWidth={stroke ? 2 : 0}
        strokeDasharray={dashed ? '4 3' : undefined}
      />
      {icon}
      <text
        x={tx}
        y={y + h / 2 + size * 0.36}
        textAnchor={anchor}
        fontSize={fitSize([text], size, w - (icon ? 26 : 12))}
        fontWeight="800"
        fill={color}
      >
        {text}
      </text>
    </g>
  );
}

/* ---------- icons for the lens ---------- */

function PinIcon({
  x,
  y,
  s = 1,
  color = miss,
}: {
  x: number;
  y: number;
  s?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 8 L-1 -1 L1 -1z" fill={ink} />
      <circle cx="0" cy="-5" r="5" fill={color} stroke={ink} strokeWidth="1" />
      <circle cx="-1.6" cy="-6.4" r="1.5" fill="#ffffff" opacity="0.7" />
    </g>
  );
}
function ClockIcon({
  x,
  y,
  s = 1,
  noon = false,
}: {
  x: number;
  y: number;
  s?: number;
  noon?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r="7" fill="#fffaf0" stroke={ink} strokeWidth="1.5" />
      {[0, 90, 180, 270].map((a) => (
        <path
          key={a}
          d="M0 -6 v1.6"
          stroke={ink}
          strokeWidth="1"
          transform={`rotate(${a})`}
        />
      ))}
      <path
        d={noon ? 'M0 0 V-5 M0 0 V-4' : 'M0 0 V-5 M0 0 L3.5 1.5'}
        stroke={ink}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </g>
  );
}
function StampIcon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect
        x="-8"
        y="-6"
        width="16"
        height="12"
        rx="2"
        fill="#fffaf0"
        stroke={ink}
        strokeWidth="1.3"
      />
      <path d="M-5 0 l2 2 l3 -4" fill="none" stroke={good} strokeWidth="1.6" />
      <path d="M2 -2 l4 4 M6 -2 l-4 4" stroke={miss} strokeWidth="1.4" />
    </g>
  );
}
const FOCUS_ICON: Readonly<
  Record<Focus, (x: number, y: number, s?: number) => ReactNode>
> = {
  place: (x, y, s) => <PinIcon x={x} y={y + 2} s={s} />,
  time: (x, y, s) => <ClockIcon x={x} y={y} s={s} />,
  check: (x, y, s) => <StampIcon x={x} y={y} s={s} />,
};
function CameraIcon({
  x,
  y,
  s = 1,
  lit = false,
}: {
  x: number;
  y: number;
  s?: number;
  lit?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-8" y="-5" width="16" height="11" rx="2" fill={ink} />
      <rect x="-4" y="-8" width="6" height="4" rx="1" fill={ink} />
      <circle
        cx="0.5"
        cy="0.5"
        r="3.6"
        fill={lit ? '#fff3c4' : '#8fa3b0'}
        stroke="#f7f0e1"
        strokeWidth="1"
      />
    </g>
  );
}

/* ---------- the transferred objects ---------- */

function Token({
  object,
  x,
  y,
  s = 1,
}: {
  object: string;
  x: number;
  y: number;
  s?: number;
}) {
  const body: Record<string, ReactNode> = {
    paint: (
      <g>
        <rect
          x="-8"
          y="-6"
          width="16"
          height="12"
          rx="2"
          fill="#9aa6b0"
          stroke={ink}
          strokeWidth="1"
        />
        <ellipse
          cx="0"
          cy="-6"
          rx="8"
          ry="2.6"
          fill="#3f7fc4"
          stroke={ink}
          strokeWidth="1"
        />
        <path d="M-8 -1 h16" stroke="#ffffff" strokeWidth="1" opacity="0.6" />
      </g>
    ),
    ruler: (
      <g transform="rotate(-12)">
        <rect
          x="-13"
          y="-3.5"
          width="26"
          height="7"
          rx="1"
          fill="#e9c46a"
          stroke={ink}
          strokeWidth="1"
        />
        {[-9, -5, -1, 3, 7, 11].map((t) => (
          <path key={t} d={`M${t} -3.5 v3`} stroke={ink} strokeWidth="0.8" />
        ))}
      </g>
    ),
    bell: (
      <g>
        <path
          d="M-7 5 Q-7 -7 0 -7 Q7 -7 7 5z"
          fill={brass}
          stroke={ink}
          strokeWidth="1"
        />
        <circle cx="0" cy="6.5" r="2" fill={ink} />
        <path d="M-9 5 h18" stroke={ink} strokeWidth="1.4" />
      </g>
    ),
    key: (
      <g>
        <circle
          cx="-6"
          cy="0"
          r="4.5"
          fill="none"
          stroke={brass}
          strokeWidth="2.6"
        />
        <path d="M-2 0 h11 M6 0 v4 M9 0 v3" stroke={brass} strokeWidth="2.4" />
      </g>
    ),
    parcel: (
      <g>
        <rect
          x="-9"
          y="-7"
          width="18"
          height="14"
          rx="1.5"
          fill="#c79a63"
          stroke={ink}
          strokeWidth="1"
        />
        <path d="M0 -7 v14 M-9 0 h18" stroke="#7a4f2e" strokeWidth="1.2" />
        <rect x="2" y="-5" width="6" height="4" fill="#fffaf0" />
      </g>
    ),
    frame: (
      <g>
        <rect
          x="-10"
          y="-7"
          width="20"
          height="14"
          fill="#8ec5e8"
          stroke={brass}
          strokeWidth="2.4"
        />
        <path
          d="M-6 5 v-4 a6 6 0 0 1 12 0 v4"
          fill="none"
          stroke="#7a6a58"
          strokeWidth="1.6"
        />
      </g>
    ),
    ticket: (
      <g>
        <path
          d="M-10 -6 h20 v4 a2 2 0 0 0 0 4 v4 h-20 v-4 a2 2 0 0 0 0 -4z"
          fill="#fdf1c7"
          stroke={ink}
          strokeWidth="1"
        />
        <path
          d="M-5 -6 v12"
          stroke={ink}
          strokeWidth="0.8"
          strokeDasharray="1.5 1.5"
        />
      </g>
    ),
    mirror: (
      <g>
        <ellipse
          cx="0"
          cy="-2"
          rx="7"
          ry="9"
          fill="#cfe6f2"
          stroke={brass}
          strokeWidth="2.2"
        />
        <path d="M-3 -6 l4 -3" stroke="#ffffff" strokeWidth="1.4" />
        <path d="M0 7 v4 M-4 11 h8" stroke={brass} strokeWidth="2" />
      </g>
    ),
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle
        r="13"
        fill="#fffaf0"
        stroke={ink}
        strokeWidth="1.2"
        opacity="0.95"
      />
      {body[object] ?? null}
    </g>
  );
}

/* ---------- the recording cards ---------- */

const SPEAKER_WORDS = new Set(['I', 'me', 'my', 'My']);
const LISTENER_WORDS = new Set(['you', 'your', 'Your', 'You']);

/** The quotation with its pronouns marked by owner, when the labels are on. */
function Quote({
  x,
  y,
  quote,
  speaker,
  listener,
  mark,
  width,
  size = 12.5,
}: {
  x: number;
  y: number;
  quote: string;
  speaker: Person;
  listener: Person;
  mark: boolean;
  /** The space on the card. A long line is made smaller to stay inside it. */
  width: number;
  size?: number;
}) {
  const words = `“${quote}”`.split(' ');
  return (
    <text
      x={x}
      y={y}
      fontSize={fitSize([`“${quote}”`], size, width)}
      fontFamily="Georgia, 'Times New Roman', serif"
      fontStyle="italic"
      fill={ink}
    >
      {words.map((word, i) => {
        const bare = word.replace(/[“”.,?!]/g, '');
        const owner = SPEAKER_WORDS.has(bare)
          ? speaker
          : LISTENER_WORDS.has(bare)
            ? listener
            : null;
        const text = i < words.length - 1 ? `${word} ` : word;
        return (
          <tspan
            key={`${i}-${word}`}
            fill={mark && owner ? PERSON[owner].dark : ink}
            fontWeight={mark && owner ? 800 : 400}
            textDecoration={mark && owner ? 'underline' : undefined}
          >
            {text}
          </tspan>
        );
      })}
    </text>
  );
}

function CardTab({
  x,
  y,
  text,
  dot = false,
}: {
  x: number;
  y: number;
  text: string;
  dot?: boolean;
}) {
  const w = text.length * 8.1 + (dot ? 26 : 16);
  return (
    <g>
      <rect x={x} y={y} width={w} height="16" rx="4" fill="#22404c" />
      {dot && <circle cx={x + 9} cy={y + 8} r="3.5" fill={miss} />}
      <text
        x={x + (dot ? 17 : 8)}
        y={y + 12}
        fontSize="11"
        fontWeight="800"
        fill={paper}
        letterSpacing="0.6"
      >
        {text}
      </text>
    </g>
  );
}

/** One recorded conversation: day, speaker, listener and the quotation in a bubble. */
function RecordingCard({
  x,
  y,
  w,
  day,
  person,
  verb,
  quote,
  mark,
  tailX,
  compact = false,
  first = true,
}: {
  x: number;
  y: number;
  w: number;
  day: Day;
  person: { speaker: Person; listener: Person };
  verb: 'told' | 'asked';
  quote: string;
  mark: boolean;
  tailX?: number;
  compact?: boolean;
  first?: boolean;
}) {
  const h = compact ? 38 : 66;
  const { speaker, listener } = person;
  return (
    <g>
      <Shadow dy={3} opacity={0.35}>
        <rect x={x} y={y} width={w} height={h} rx="6" />
      </Shadow>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="6"
        fill={paper}
        stroke={paperEdge}
      />
      <rect
        x={x}
        y={y}
        width="5"
        height={h}
        rx="2"
        fill={PERSON[speaker].color}
      />
      {compact ? (
        <g>
          <text
            x={x + 12}
            y={y + 14}
            fontSize="11"
            fontWeight="800"
            fill={soft}
          >
            {first ? `${DAY_NAMES[day]} · recorded` : 'Same day · follow-up'}
          </text>
          <Badge
            person={speaker}
            x={x + w - 92}
            y={y + 10}
            s={9}
            stroke={paper}
          />
          <text
            x={x + w - 84}
            y={y + 14}
            fontSize="11"
            fontWeight="800"
            fill={ink}
          >
            {`${NAMES[speaker]} ${verb} ${NAMES[listener]}`}
          </text>
          <Quote
            x={x + 12}
            y={y + 30}
            quote={quote}
            speaker={speaker}
            listener={listener}
            mark={mark}
            width={w - 22}
            size={12}
          />
        </g>
      ) : (
        <g>
          <CardTab
            x={x + 10}
            y={y + 7}
            text={DAY_NAMES[day].toUpperCase()}
            dot
          />
          <text
            x={x + w - 10}
            y={y + 19}
            textAnchor="end"
            fontSize="11"
            fontWeight="700"
            fill={soft}
          >
            filed Friday
          </text>
          <Badge person={speaker} x={x + 16} y={y + 33} s={9} stroke={paper} />
          <text x={x + 24} y={y + 37} fontSize="12" fontWeight="800" fill={ink}>
            {`${NAMES[speaker]} ${verb} ${NAMES[listener]}:`}
          </text>
          <Badge
            person={listener}
            x={
              x +
              24 +
              `${NAMES[speaker]} ${verb} ${NAMES[listener]}:`.length * 6.35 +
              9
            }
            y={y + 33}
            s={9}
            stroke={paper}
          />
          <rect
            x={x + 8}
            y={y + 43}
            width={w - 16}
            height="19"
            rx="9.5"
            fill="#fffaf0"
            stroke={paperEdge}
          />
          {tailX !== undefined && (
            <path
              d={`M${tailX - 6} ${y + 61} L${tailX} ${y + 71} L${tailX + 6} ${y + 61}`}
              fill="#fffaf0"
              stroke={paperEdge}
            />
          )}
          {tailX !== undefined && (
            <path
              d={`M${tailX - 5} ${y + 61.5} h10`}
              stroke="#fffaf0"
              strokeWidth="2"
            />
          )}
          <Quote
            x={x + 16}
            y={y + 57}
            quote={quote}
            speaker={speaker}
            listener={listener}
            mark={mark}
            width={w - 32}
          />
        </g>
      )}
    </g>
  );
}

/* ---------- the thread between portraits ---------- */

function Thread({
  from,
  to,
  y,
  peak,
  object,
  state,
  stop,
}: {
  from: number;
  to: number;
  y: number;
  peak: number;
  object: string;
  state: Mark;
  stop: 'giver' | 'receiver' | null;
}) {
  const color = state === 'stop' ? miss : state === 'ok' ? good : gold;
  if (from === to) {
    const d = `M${from - 8} ${y - 26} C${from - 34} ${peak - 6} ${from + 34} ${peak - 6} ${from + 8} ${y - 26}`;
    return (
      <g>
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeDasharray="6 4"
        />
        <Token object={object} x={from} y={peak + 2} />
      </g>
    );
  }
  const dir = Math.sign(to - from);
  const x1 = from + dir * 14;
  const x2 = to - dir * 16;
  const y1 = y - 22;
  const cx = (x1 + x2) / 2;
  const cy = 2 * peak - y1;
  const d = `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y1}`;
  const angle = (Math.atan2(y1 - cy, x2 - cx) * 180) / Math.PI;
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="9"
        opacity="0.18"
        strokeLinecap="round"
      />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={state === 'stop' ? '7 5' : undefined}
      />
      <path
        d="M-5 -6 L7 0 L-5 6z"
        fill={color}
        transform={`translate(${x2} ${y1}) rotate(${angle})`}
      />
      <Token object={object} x={cx} y={peak} />
      {stop && (
        <g transform={`translate(${stop === 'giver' ? x1 : x2} ${y1 - 12})`}>
          <circle r="8" fill={miss} stroke="#fff" strokeWidth="1.5" />
          <path
            d="M-3.5 -3.5 l7 7 M3.5 -3.5 l-7 7"
            stroke="#fff"
            strokeWidth="2"
          />
        </g>
      )}
    </g>
  );
}

/* ---------- the contact-sheet cabinet ---------- */

function Cabinet({
  id,
  x,
  y,
  w,
  h,
  data,
  setup,
  stop,
  compact,
  onSet,
  locked,
  supported,
  oldPhoto,
  nextDay = false,
}: {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  data: Extract<CarriageData, { mode: 'trace' | 'link' }>;
  setup: Setup;
  stop: Field | null;
  compact: boolean;
  onSet: SceneProps['onSet'];
  locked: boolean;
  supported: boolean;
  oldPhoto: boolean;
  /** Highlights the day after the recording (L1’s support). */
  nextDay?: boolean;
}) {
  const open =
    data.mode === 'trace'
      ? { person: setup.receiver as Person, day: setup.day as Day }
      : {
          person: (setup.camera === 'dispatch'
            ? setup.giver
            : setup.receiver) as Person,
          day: setup.day as Day,
        };
  const cellW = 50;
  const cellH = compact ? 22 : 38;
  const gapY = compact ? 4 : 9;
  const top = y + (compact ? 46 : 46);
  const left = x + 58;
  const wrong = stop === 'receiver' || stop === 'day' || stop === 'camera';
  const highlightDay =
    supported && nextDay
      ? (DAYS[DAYS.indexOf(data.recorded) + 1] ?? null)
      : null;
  return (
    <g>
      <Shadow dy={4} opacity={0.4}>
        <rect x={x} y={y} width={w} height={h} rx="8" />
      </Shadow>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="8"
        fill={`url(#${id}-wood)`}
        stroke={woodDark}
        strokeWidth="1.5"
      />
      <rect
        x={x + 4}
        y={y + 4}
        width={w - 8}
        height="3"
        rx="1.5"
        fill="#a87a4e"
        opacity="0.7"
      />
      <text
        x={oldPhoto ? x + 58 : x + 10}
        y={y + 20}
        fontSize="12"
        fontWeight="800"
        fill={paper}
      >
        Contact-sheet drawers
      </text>
      {DAYS.map((day, i) => {
        const cx = left + i * 56 + cellW / 2;
        const recorded = day === data.recorded;
        return (
          <g key={day}>
            {highlightDay === day && (
              <rect
                x={left + i * 56 - 3}
                y={top - 18}
                width={cellW + 6}
                height={3 * (cellH + gapY) + 14}
                rx="6"
                fill="#fff3c4"
                opacity="0.22"
                stroke={gold}
                strokeDasharray="4 3"
              />
            )}
            <text
              x={cx}
              y={top - 6}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={recorded ? '#ffd9b0' : '#f1e3c8'}
            >
              {shortDay(day)}
            </text>
            {recorded && (
              <circle cx={cx + 16} cy={top - 10} r="3" fill={miss} />
            )}
          </g>
        );
      })}
      {PEOPLE.map((person, j) => {
        const ry = top + j * (cellH + gapY);
        return (
          <g key={person}>
            <Badge
              person={person}
              x={x + 14}
              y={ry + cellH / 2}
              s={10}
              stroke={paper}
            />
            <text
              x={x + 23}
              y={ry + cellH / 2 + 4}
              fontSize="11"
              fontWeight="800"
              fill={paper}
            >
              {NAMES[person]}
            </text>
            {DAYS.map((day, i) => {
              const cx = left + i * 56;
              const isOpen = open.person === person && open.day === day;
              const pull = isOpen ? (compact ? 3 : 5) : 0;
              return (
                <g
                  key={day}
                  className={locked ? undefined : 'ls-game-touch'}
                  onClick={
                    locked
                      ? undefined
                      : () => {
                          if (
                            data.mode === 'link' &&
                            setup.camera === 'dispatch'
                          )
                            onSet('giver', person);
                          else onSet('receiver', person);
                          onSet('day', day);
                        }
                  }
                >
                  <rect
                    x={cx}
                    y={ry}
                    width={cellW}
                    height={cellH}
                    rx="4"
                    fill="#2a1a0e"
                  />
                  {isOpen && (
                    <g>
                      <rect
                        x={cx + 2}
                        y={ry - 3}
                        width={cellW - 4}
                        height={cellH * 0.5}
                        fill="#efe3c7"
                      />
                      {[0, 1, 2].map((k) => (
                        <rect
                          key={k}
                          x={cx + 6 + k * 13}
                          y={ry - 1}
                          width="10"
                          height={cellH * 0.32}
                          fill="#5d4a36"
                          opacity="0.6"
                        />
                      ))}
                    </g>
                  )}
                  <rect
                    x={cx - pull * 0.4}
                    y={ry + pull}
                    width={cellW + pull * 0.8}
                    height={cellH}
                    rx="4"
                    fill={
                      isOpen ? `url(#${id}-drawer-open)` : `url(#${id}-drawer)`
                    }
                    stroke={isOpen ? (wrong ? miss : gold) : '#3b2412'}
                    strokeWidth={isOpen ? 2.5 : 1}
                    strokeDasharray={isOpen && wrong ? '5 3' : undefined}
                  />
                  <rect
                    x={cx + cellW / 2 - 10}
                    y={ry + pull + (compact ? 4 : 7)}
                    width="20"
                    height={compact ? 6 : 9}
                    rx="1.5"
                    fill="#f4ead2"
                    stroke={brass}
                    strokeWidth="1"
                  />
                  <rect
                    x={cx + cellW / 2 - 8}
                    y={ry + pull + cellH - (compact ? 8 : 12)}
                    width="16"
                    height={compact ? 3.5 : 4.5}
                    rx="2"
                    fill={brass}
                  />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

/* ---------- photographs: original drawings in a 200 × 120 box ---------- */

function Sky({ id }: { id: string }) {
  return (
    <g>
      <rect width="200" height="120" fill={`url(#${id}-sky)`} />
      <ellipse cx="40" cy="26" rx="18" ry="6" fill="#ffffff" opacity="0.8" />
      <ellipse cx="150" cy="20" rx="22" ry="7" fill="#ffffff" opacity="0.7" />
    </g>
  );
}
function Rails({ y = 104 }: { y?: number }) {
  return (
    <g>
      <rect x="0" y={y - 6} width="200" height="22" fill="#6d8f5a" />
      {Array.from({ length: 17 }, (_, i) => (
        <rect
          key={i}
          x={i * 12 + 2}
          y={y - 1}
          width="7"
          height="8"
          fill="#6b4a2b"
        />
      ))}
      <rect x="0" y={y} width="200" height="2" fill="#9aa6b0" />
      <rect x="0" y={y + 5} width="200" height="2" fill="#9aa6b0" />
    </g>
  );
}
function PaintedArch({
  x,
  y,
  w = 40,
  h = 34,
  color = '#7a6a58',
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  color?: string;
}) {
  return (
    <path
      d={`M${x - w / 2} ${y} v${-h + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 v${h - w / 2}`}
      fill="none"
      stroke={color}
      strokeWidth="6"
    />
  );
}
function Carriage({
  x,
  y,
  number,
  painted,
  id,
  wheelsLit,
  peel,
  ghost,
  reversed,
}: {
  x: number;
  y: number;
  number: string;
  painted?: boolean;
  id: string;
  wheelsLit?: boolean;
  peel?: boolean;
  ghost?: boolean;
  reversed?: boolean;
}) {
  return (
    <g opacity={ghost ? 0.55 : 1}>
      {painted ? (
        <g>
          <rect x={x} y={y} width="46" height="24" fill={`url(#${id}-sky)`} />
          <PaintedArch x={x + 23} y={y + 24} w={22} h={20} />
          <rect
            x={x}
            y={y}
            width="46"
            height="24"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
        </g>
      ) : (
        <g>
          <rect
            x={x - 1}
            y={y - 5}
            width="48"
            height="6"
            rx="3"
            fill="#5a2f2a"
          />
          <rect
            x={x}
            y={y}
            width="46"
            height="24"
            rx="2"
            fill="#a8452f"
            stroke={ink}
            strokeWidth="1"
          />
          {[0, 1, 2].map((k) => (
            <rect
              key={k}
              x={x + 5 + k * 13}
              y={y + 4}
              width="10"
              height="8"
              rx="1"
              fill="#fde8b5"
            />
          ))}
          <text
            x={x + 23}
            y={y + 22}
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#fde8b5"
            transform={
              reversed ? `translate(${2 * (x + 23)} 0) scale(-1 1)` : undefined
            }
          >
            {number}
          </text>
        </g>
      )}
      {peel && (
        <path
          d={`M${x + 34} ${y} L${x + 46} ${y} L${x + 46} ${y + 14} Q${x + 36} ${y + 10} ${x + 34} ${y}z`}
          fill="#e9dcc0"
          stroke={ink}
          strokeWidth="1"
        />
      )}
      {[x + 9, x + 37].map((wx) => (
        <g key={wx}>
          {wheelsLit && (
            <circle
              cx={wx}
              cy={y + 28}
              r="8"
              fill="none"
              stroke={gold}
              strokeWidth="2.5"
            />
          )}
          <circle
            cx={wx}
            cy={y + 28}
            r="5"
            fill="#2b2f36"
            stroke="#9aa6b0"
            strokeWidth="1.2"
          />
        </g>
      ))}
    </g>
  );
}
function Engine({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect
        x={x}
        y={y + 2}
        width="30"
        height="22"
        rx="3"
        fill="#2d6b41"
        stroke={ink}
        strokeWidth="1"
      />
      <rect
        x={x + 26}
        y={y - 8}
        width="18"
        height="32"
        rx="2"
        fill="#24583a"
        stroke={ink}
        strokeWidth="1"
      />
      <rect x={x + 30} y={y - 4} width="10" height="8" fill="#fde8b5" />
      <rect x={x + 6} y={y - 8} width="6" height="10" fill="#1f2a33" />
      <circle cx={x + 2} cy={y + 13} r="3" fill={gold} />
      {[x + 8, x + 22, x + 36].map((wx) => (
        <circle
          key={wx}
          cx={wx}
          cy={y + 28}
          r="5"
          fill="#2b2f36"
          stroke="#9aa6b0"
          strokeWidth="1.2"
        />
      ))}
    </g>
  );
}

/** The evidence a level reveals, drawn as a warm-toned photograph. */
function EvidenceArt({ id, kind }: { id: string; kind: Evidence }) {
  switch (kind) {
    case 'swatch':
      return (
        <g>
          <Sky id={id} />
          <Rails />
          <rect
            x="22"
            y="58"
            width="44"
            height="34"
            rx="4"
            fill="#9aa6b0"
            stroke={ink}
            strokeWidth="1.5"
          />
          <ellipse
            cx="44"
            cy="58"
            rx="22"
            ry="7"
            fill="#3f7fc4"
            stroke={ink}
            strokeWidth="1.5"
          />
          <ellipse
            cx="62"
            cy="40"
            rx="20"
            ry="6"
            fill="#c3ccd3"
            stroke={ink}
            strokeWidth="1.5"
            transform="rotate(-28 62 40)"
          />
          <path
            d="M70 26 l6 -6 M78 30 l8 -3 M66 22 l1 -8"
            stroke={ink}
            strokeWidth="1.5"
          />
          <rect
            x="118"
            y="36"
            width="46"
            height="46"
            fill="#3f7fc4"
            stroke="#ffffff"
            strokeWidth="3"
          />
          <PinIcon x={141} y={36} />
          <path
            d="M96 60 h16"
            stroke="#ffffff"
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          <text
            x="141"
            y="96"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#ffffff"
          >
            same blue
          </text>
        </g>
      );
    case 'brush':
      return (
        <g>
          <rect width="200" height="120" fill="#e9d8b8" />
          {[0, 1, 2, 3].map((k) => (
            <path
              key={k}
              d={`M${k * 60 - 20} 0 L${k * 60 + 40} 50`}
              stroke="#8a6a46"
              strokeWidth="7"
            />
          ))}
          <rect x="0" y="44" width="200" height="8" fill="#6b4a2b" />
          <path
            d="M100 100 L130 74 L160 100z"
            fill="#a8452f"
            stroke={ink}
            strokeWidth="1.5"
          />
          <rect
            x="108"
            y="100"
            width="44"
            height="18"
            fill="#efe3c7"
            stroke={ink}
            strokeWidth="1.5"
          />
          <g transform="rotate(68 60 70)">
            <rect
              x="30"
              y="66"
              width="44"
              height="7"
              rx="2"
              fill="#b07a45"
              stroke={ink}
            />
            <rect
              x="74"
              y="64"
              width="8"
              height="11"
              fill="#9aa6b0"
              stroke={ink}
            />
            <path d="M82 64 q14 5.5 0 11z" fill="#3f7fc4" stroke={ink} />
          </g>
          <circle
            cx="62"
            cy="76"
            r="26"
            fill="none"
            stroke={gold}
            strokeWidth="3"
          />
        </g>
      );
    case 'ruler':
      return (
        <g>
          <rect width="200" height="120" fill="#e9d8b8" />
          <Carriage x={30} y={40} number="3" id={id} />
          <rect
            x="24"
            y="82"
            width="150"
            height="14"
            rx="2"
            fill="#e9c46a"
            stroke={ink}
            strokeWidth="1.2"
          />
          {Array.from({ length: 15 }, (_, i) => (
            <path
              key={i}
              d={`M${30 + i * 10} 82 v${i % 5 === 0 ? 8 : 5}`}
              stroke={ink}
              strokeWidth="1"
            />
          ))}
          <path
            d="M30 34 v46 M76 34 v46"
            stroke={good}
            strokeWidth="2"
            strokeDasharray="3 2"
          />
          <path d="M120 60 h52" stroke={ink} strokeWidth="1.5" />
          <text
            x="146"
            y="54"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={ink}
          >
            side of no. 3
          </text>
        </g>
      );
    case 'arch':
      return (
        <g>
          <rect width="200" height="120" fill="#d9cbb0" />
          <rect
            x="22"
            y="14"
            width="156"
            height="94"
            fill={`url(#${id}-sky)`}
            stroke={ink}
            strokeWidth="1.5"
          />
          <PaintedArch x={100} y={108} w={70} h={66} />
          <path d="M22 108 h156" stroke="#6d8f5a" strokeWidth="8" />
          <path
            d="M162 14 h16 v16 q-10 -2 -16 -16z"
            fill="#efe3c7"
            stroke={ink}
          />
        </g>
      );
    case 'label':
      return (
        <g>
          <rect width="200" height="120" fill="#3a3028" />
          <path d="M100 0 L40 120 L160 120z" fill="#fff3c4" opacity="0.18" />
          <rect x="0" y="96" width="200" height="24" fill="#6b4a2b" />
          <rect
            x="62"
            y="52"
            width="76"
            height="48"
            rx="3"
            fill="#c79a63"
            stroke={ink}
            strokeWidth="1.5"
          />
          <path d="M100 52 v48 M62 76 h76" stroke="#7a4f2e" strokeWidth="2.5" />
          <rect
            x="108"
            y="58"
            width="26"
            height="15"
            fill="#fffaf0"
            stroke={ink}
          />
          <path d="M111 63 h20 M111 68 h14" stroke={ink} strokeWidth="1.2" />
          <circle cx="100" cy="10" r="6" fill="#fff3c4" />
          <text
            x="100"
            y="114"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#fde8b5"
          >
            Kit’s bench · Wed
          </text>
        </g>
      );
    case 'bell':
      return (
        <g>
          <rect width="200" height="120" fill="#e9d8b8" />
          <path d="M70 6 v24" stroke={ink} strokeWidth="2" />
          <g transform="rotate(-14 70 30)">
            <path
              d="M48 76 Q48 30 70 30 Q92 30 92 76z"
              fill={brass}
              stroke={ink}
              strokeWidth="1.5"
            />
            <path d="M42 76 h56" stroke={ink} strokeWidth="3" />
            <circle cx="70" cy="82" r="5" fill={ink} />
          </g>
          <path
            d="M100 40 q8 -6 0 -12 M108 46 q14 -10 0 -24"
            fill="none"
            stroke={ink}
            strokeWidth="1.5"
          />
          <rect
            x="126"
            y="48"
            width="46"
            height="34"
            rx="3"
            fill="#fffaf0"
            stroke={ink}
            strokeWidth="1.5"
          />
          <text
            x="149"
            y="72"
            textAnchor="middle"
            fontSize="20"
            fontWeight="800"
            fill={ink}
          >
            3
          </text>
          <path d="M126 48 l-12 -10" stroke={ink} strokeWidth="1.2" />
        </g>
      );
    case 'clock':
      return (
        <g>
          <Sky id={id} />
          <rect x="0" y="86" width="200" height="34" fill="#b8b2a6" />
          <rect x="0" y="86" width="200" height="4" fill={gold} />
          <PaintedArch x={136} y={86} w={56} h={56} />
          <path d="M56 86 V40" stroke={ink} strokeWidth="3" />
          <ClockIcon x={56} y={34} s={2.4} noon />
          <path
            d="M136 60 L200 46 M136 60 L200 74"
            stroke="#ffffff"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
          <text
            x="56"
            y="108"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={ink}
          >
            noon
          </text>
        </g>
      );
    case 'key':
      return (
        <g>
          <rect width="200" height="120" fill="#e9d8b8" />
          <path
            d="M40 60 L100 22 L160 60z"
            fill="#6b4a2b"
            stroke={ink}
            strokeWidth="1.5"
          />
          <rect
            x="52"
            y="60"
            width="96"
            height="52"
            fill="#a8744a"
            stroke={ink}
            strokeWidth="1.5"
          />
          <rect
            x="88"
            y="72"
            width="26"
            height="40"
            fill="#6b4a2b"
            stroke={ink}
          />
          <rect
            x="106"
            y="86"
            width="12"
            height="14"
            rx="2"
            fill={brass}
            stroke={ink}
          />
          <g transform="translate(130 93) rotate(-20)">
            <circle
              cx="16"
              cy="0"
              r="7"
              fill="none"
              stroke={brass}
              strokeWidth="4"
            />
            <path d="M9 0 h-14 M-1 0 v5" stroke={brass} strokeWidth="3.5" />
          </g>
          <text
            x="100"
            y="54"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#fde8b5"
          >
            model shed
          </text>
        </g>
      );
    case 'strip':
      return (
        <g>
          <rect width="200" height="120" fill="#e9d8b8" />
          <rect
            x="36"
            y="46"
            width="40"
            height="50"
            rx="5"
            fill="#f3efe6"
            stroke={ink}
            strokeWidth="1.5"
          />
          <ellipse
            cx="56"
            cy="46"
            rx="20"
            ry="6"
            fill="#fdf6d8"
            stroke={ink}
            strokeWidth="1.5"
          />
          <path d="M60 46 L76 14" stroke="#b07a45" strokeWidth="4" />
          <rect
            x="92"
            y="70"
            width="96"
            height="16"
            fill={`url(#${id}-sky)`}
            stroke={ink}
            strokeWidth="1.2"
            transform="rotate(-6 140 78)"
          />
          <text
            x="56"
            y="76"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={ink}
          >
            glue
          </text>
        </g>
      );
    case 'ticket':
      return (
        <g>
          <rect width="200" height="120" fill="#e9d8b8" />
          <path
            d="M34 34 h132 v20 a8 8 0 0 0 0 16 v20 h-132 v-20 a8 8 0 0 0 0 -16z"
            fill="#fdf1c7"
            stroke={ink}
            strokeWidth="1.5"
          />
          <path d="M70 34 v56" stroke={ink} strokeDasharray="3 3" />
          <text
            x="52"
            y="66"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={ink}
            transform="rotate(-90 52 62)"
          >
            ticket
          </text>
          <g transform="rotate(-3 119 62)">
            <rect
              x="81"
              y="41"
              width="76"
              height="42"
              rx="6"
              fill="none"
              stroke={miss}
              strokeWidth="2.4"
            />
            <path d="M86 62h66" stroke={miss} strokeWidth="1" />
            <text
              x="119"
              y="55"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={deepen(miss, '#fdf1c7')}
            >
              RECEIVED
            </text>
            <text
              x="119"
              y="76"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={deepen(miss, '#fdf1c7')}
            >
              Mon 4:15
            </text>
          </g>
        </g>
      );
    case 'frame':
    case 'mirror':
      return (
        <g>
          <Sky id={id} />
          <Rails />
          <Carriage x={40} y={64} number="2" id={id} />
          <Carriage x={96} y={64} number="1" id={id} />
          <Engine x={150} y={64} />
        </g>
      );
  }
}

/** A dark film negative of the question’s scene, before the lens develops it. */
function NegativeArt({ kind }: { kind: Evidence }) {
  const line = {
    stroke: '#c9d6de',
    strokeWidth: 2,
    fill: 'none',
    opacity: 0.75,
  };
  return (
    <g>
      <rect width="208" height="116" fill="#141c22" />
      {kind === 'brush' && (
        <g {...line}>
          <path d="M-10 0 L60 48 M50 0 L120 48 M110 0 L180 48 M170 0 L240 48" />
          <path d="M0 48 h208" />
          <path d="M112 112 L140 84 L168 112" />
        </g>
      )}
      {kind === 'arch' && (
        <g {...line}>
          <rect x="30" y="16" width="148" height="88" />
          <path d="M70 104 v-30 a34 34 0 0 1 68 0 v30" />
          <path
            d="M150 16 h28 v40 q-26 -4 -28 -40z"
            fill="#c9d6de"
            opacity="0.6"
          />
        </g>
      )}
      {kind === 'clock' && (
        <g {...line}>
          <path d="M0 88 h208 M0 92 h208" />
          <path d="M120 88 v-26 a26 26 0 0 1 52 0 v26" />
          <path d="M104 88 V44" />
        </g>
      )}
      {kind === 'strip' && (
        <g {...line}>
          <rect x="40" y="50" width="40" height="46" rx="5" />
          <path d="M96 78 h96" />
          <path d="M0 100 h208" />
        </g>
      )}
      {Array.from({ length: 13 }, (_, i) => (
        <g key={i}>
          <rect
            x={4 + i * 16}
            y="2"
            width="8"
            height="4"
            rx="1"
            fill="#2b3a44"
          />
          <rect
            x={4 + i * 16}
            y="110"
            width="8"
            height="4"
            rx="1"
            fill="#2b3a44"
          />
        </g>
      ))}
    </g>
  );
}

/** A photograph placed inside the scene, in its own 200 × 120 drawing box. */
function Photo({
  x,
  y,
  w,
  h,
  children,
  view = '0 0 200 120',
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  children: ReactNode;
  view?: string;
}) {
  return (
    <svg
      x={x}
      y={y}
      width={w}
      height={h}
      viewBox={view}
      preserveAspectRatio="xMidYMid slice"
    >
      {children}
    </svg>
  );
}

/** The evidence card that turns over when an entry is solved. */
function EvidenceCard({
  id,
  x,
  y,
  w,
  h,
  kind,
  tab,
  caption,
}: {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: Evidence;
  tab: string;
  caption: string;
}) {
  const photoW = w - 24;
  const photoH = Math.round(photoW * 0.54);
  return (
    <g transform={`rotate(-1.5 ${x + w / 2} ${y + h / 2})`}>
      <Shadow dy={5} opacity={0.45}>
        <rect x={x} y={y} width={w} height={h} rx="6" />
      </Shadow>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="6"
        fill={paper}
        stroke={paperEdge}
      />
      <text
        x={x + 12}
        y={y + 19}
        fontSize="11"
        fontWeight="800"
        fill={deepen(good, '#f7f0e1')}
      >
        {`✓ ${tab}`}
      </text>
      <rect
        x={x + 10}
        y={y + 26}
        width={photoW + 4}
        height={photoH + 4}
        fill="#ffffff"
        stroke={paperEdge}
      />
      <Photo x={x + 12} y={y + 28} w={photoW} h={photoH}>
        <EvidenceArt id={id} kind={kind} />
      </Photo>
      <WrapText
        x={x + w / 2}
        y={y + photoH + 46}
        text={caption}
        width={38}
        size={11}
      />
      <PinIcon x={x + w / 2} y={y + 6} s={1.3} />
    </g>
  );
}

/** Centred text wrapped to a number of characters per line. */
function WrapText({
  x,
  y,
  text,
  width,
  size = 11,
  fill = ink,
  weight = 700,
}: {
  x: number;
  y: number;
  text: string;
  width: number;
  size?: number;
  fill?: string;
  weight?: number;
}) {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontWeight={weight}
      fill={fill}
    >
      {lines.map((line, i) => (
        <tspan key={`${i}-${line}`} x={x} dy={i === 0 ? 0 : size * 1.25}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/* ---------- the finale: the platform photograph from either end ---------- */

function Finale({
  id,
  data,
  setup,
}: {
  id: string;
  data: Extract<CarriageData, { mode: 'link' }>;
  setup: Setup;
}) {
  const mirror = data.evidence === 'mirror';
  const view = setup.camera === 'arrival' ? 'arrival' : 'dispatch';
  const camX = view === 'dispatch' ? 26 : 282;
  const end =
    view === 'dispatch'
      ? NAMES[data.promise.giver]
      : NAMES[data.promise.receiver];
  return (
    <g>
      <Shadow dy={5} opacity={0.45}>
        <rect x="8" y="8" width="464" height="190" rx="8" />
      </Shadow>
      <rect
        x="8"
        y="8"
        width="464"
        height="190"
        rx="8"
        fill={paper}
        stroke={paperEdge}
      />
      <rect
        x="16"
        y="16"
        width="304"
        height="174"
        fill="#ffffff"
        stroke={paperEdge}
      />
      <Photo x={18} y={18} w={300} h={170} view="0 0 300 170">
        <rect width="300" height="170" fill={`url(#${id}-sky)`} />
        <ellipse cx="70" cy="30" rx="26" ry="8" fill="#ffffff" opacity="0.8" />
        <ellipse
          cx="230"
          cy="24"
          rx="30"
          ry="9"
          fill="#ffffff"
          opacity="0.75"
        />
        {/* The painted backdrop arch that carriage three copies. */}
        {!mirror && <PaintedArch x={118} y={122} w={34} h={30} />}
        {/* Tunnel portal and hill (the mirror stands in the tunnel’s place in the bonus). */}
        <ellipse cx="22" cy="126" rx="70" ry="58" fill="#5e8c4a" />
        {!mirror && (
          <g>
            <path
              d="M0 132 V84 Q34 64 64 84 V132z"
              fill="#9b8f80"
              stroke={ink}
              strokeWidth="1.5"
            />
            <path d="M14 132 V100 a18 18 0 0 1 36 0 V132z" fill="#1d1a17" />
          </g>
        )}
        <rect x="0" y="126" width="300" height="44" fill="#6d8f5a" />
        <rect x="0" y="146" width="300" height="24" fill="#b8b2a6" />
        <rect x="0" y="146" width="300" height="3" fill={gold} />
        {Array.from({ length: 25 }, (_, i) => (
          <rect
            key={i}
            x={i * 12 + 2}
            y="131"
            width="7"
            height="8"
            fill="#6b4a2b"
          />
        ))}
        <rect x="0" y="132" width="300" height="2" fill="#9aa6b0" />
        <rect x="0" y="137" width="300" height="2" fill="#9aa6b0" />
        {/* Carriage three: painted to match the backdrop, or plain beside the mirror. */}
        <Carriage
          x={95}
          y={98}
          number="3"
          painted={!mirror}
          id={id}
          wheelsLit={!mirror && view === 'dispatch'}
          peel={!mirror && view === 'arrival'}
        />
        <Carriage x={147} y={98} number="2" id={id} />
        <Carriage x={199} y={98} number="1" id={id} />
        <Engine x={251} y={98} />
        {mirror && (
          <g>
            <rect
              x="10"
              y="80"
              width="62"
              height="58"
              fill="#dcefff"
              opacity="0.45"
            />
            <Carriage x={18} y={98} number="3" id={id} ghost reversed />
            <rect
              x="74"
              y="78"
              width="7"
              height="60"
              fill={view === 'dispatch' ? '#ffffff' : '#cfe6f2'}
              stroke={brass}
              strokeWidth="2"
            />
            <path
              d="M77.5 138 v8 M71 146 h13"
              stroke={brass}
              strokeWidth="2.5"
            />
            {view === 'dispatch' && (
              <rect
                x="69"
                y="74"
                width="17"
                height="68"
                rx="3"
                fill="none"
                stroke={gold}
                strokeWidth="2.5"
              />
            )}
            {view === 'arrival' && (
              <circle
                cx="41"
                cy="114"
                r="12"
                fill="none"
                stroke={gold}
                strokeWidth="2.5"
              />
            )}
          </g>
        )}
        {!mirror && (
          <rect
            x="91"
            y="92"
            width="54"
            height="42"
            rx="4"
            fill="none"
            stroke={gold}
            strokeWidth="2"
            strokeDasharray="5 3"
          />
        )}
        {/* The camera that took this view, and its line of sight. */}
        <path
          d={`M${camX} 156 L118 112`}
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <CameraIcon x={camX} y={158} s={1.3} lit />
      </Photo>
      <text
        x="396"
        y="34"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fill={deepen(good, '#f7f0e1')}
      >
        Case closed
      </text>
      <text
        x="396"
        y="50"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill={soft}
      >
        {`${view === 'dispatch' ? 'Dispatch' : 'Arrival'} camera · ${end}’s end`}
      </text>
      {/* Static centre / side comparison. */}
      <rect
        x="334"
        y="60"
        width="124"
        height="54"
        fill="#ffffff"
        stroke={paperEdge}
      />
      <Photo
        x={336}
        y={62}
        w={120}
        h={50}
        view={mirror ? '40 72 210 88' : '80 80 220 70'}
      >
        <rect x="30" y="70" width="280" height="80" fill={`url(#${id}-sky)`} />
        {!mirror && <PaintedArch x={118} y={122} w={34} h={30} />}
        <rect x="30" y="126" width="280" height="24" fill="#6d8f5a" />
        <Carriage x={147} y={98} number="2" id={id} />
        <Carriage x={199} y={98} number="1" id={id} />
        {mirror ? (
          <g>
            <Carriage x={95} y={98} number="3" id={id} />
            <Carriage x={43} y={98} number="3" id={id} ghost reversed />
          </g>
        ) : (
          <g>
            <rect
              x="95"
              y="98"
              width="46"
              height="24"
              fill={`url(#${id}-sky)`}
            />
            <PaintedArch x={118} y={122} w={22} h={20} />
          </g>
        )}
      </Photo>
      <text
        x="396"
        y="128"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill={ink}
      >
        {mirror ? 'Centre: four carriages?' : 'Centre: two roofs'}
      </text>
      <text
        x="396"
        y="146"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill={ink}
      >
        {mirror ? 'Side: one is a reflection' : 'Side: three carriages'}
      </text>
      <WrapText
        x={396}
        y={166}
        text={
          mirror
            ? view === 'dispatch'
              ? 'The mirror’s edge shines.'
              : 'The number reads backwards.'
            : view === 'dispatch'
              ? 'Wheels below a painted sky.'
              : 'A paper arch peels away.'
        }
        width={22}
        fill={soft}
      />
    </g>
  );
}

/* ---------- the draft report strip ---------- */

type Segment = { text: string; field?: Field };

function statementParts(promise: Promise, setup: Setup): Segment[] {
  return [
    { text: `${NAMES[promise.speaker]} told ${NAMES[promise.listener]} that ` },
    { text: who(setup.giver), field: 'giver' },
    { text: ` would ${promise.verb} ` },
    { text: who(setup.receiver), field: 'receiver' },
    { text: ` the ${promise.object} on ` },
    { text: DAY_NAMES[setup.day as Day] ?? String(setup.day), field: 'day' },
    { text: '.' },
  ];
}
function questionParts(
  question: Question,
  owner: unknown,
  ownerField: Field,
  setup: Setup,
): Segment[] {
  const head: Segment[] = [
    { text: `${NAMES[question.speaker]} asked ${NAMES[question.listener]} ` },
    { text: FOCUS_WORDS[setup.focus as Focus] ?? '', field: 'focus' },
    { text: ' ' },
  ];
  const body: Segment[] =
    setup.order === 'verb'
      ? [
          { text: 'was ', field: 'order' },
          { text: who(owner), field: ownerField },
          { text: `’s ${question.noun}`, field: 'order' },
        ]
      : [
          { text: who(owner), field: ownerField },
          { text: `’s ${question.noun} was`, field: 'order' },
        ];
  return [...head, ...body, { text: ` ${question.action}.` }];
}
function draftParts(data: CarriageData, setup: Setup): Segment[][] {
  if (data.mode === 'trace') return [statementParts(data.promise, setup)];
  if (data.mode === 'lens')
    return [questionParts(data.question, setup.owner, 'owner', setup)];
  return [
    statementParts(data.promise, setup),
    questionParts(data.question, setup.giver, 'giver', setup),
  ];
}

const STOP_TEXT: Readonly<Record<Field, string>> = {
  giver: 'The thread stopped at the giver.',
  receiver: 'The thread stopped before the receiver.',
  day: 'The drawer opened on the wrong day.',
  owner: 'The lens found the wrong owner.',
  focus: 'The lens rests on the wrong detail.',
  order: 'The lens clause is turned the wrong way.',
  camera: 'That camera shows the other end of the journey.',
};

function DraftStrip({
  id,
  data,
  props,
  stop,
}: {
  id: string;
  data: CarriageData;
  props: SceneProps;
  stop: Field | null;
}) {
  const solved = props.outcome === 'solved';
  const lines = draftParts(data, props.setup);
  const two = lines.length > 1;
  const finale = data.mode === 'link' && data.cameras.length > 1;
  const status = solved
    ? finale
      ? 'Both reports check out, and the photograph explains the gap.'
      : 'Evidence card turned over and pinned to the wall.'
    : props.outcome === 'unchanged'
      ? 'Already tested. Change one thing and try again.'
      : stop
        ? stop === 'camera' && data.mode === 'link'
          ? data.found[
              props.setup.camera === 'arrival' ? 'arrival' : 'dispatch'
            ]
          : STOP_TEXT[stop]
        : 'Press Open the archive to test the whole entry.';
  return (
    <g>
      <rect
        x="8"
        y="203"
        width="464"
        height="54"
        rx="7"
        fill={`url(#${id}-strip)`}
        stroke={paperEdge}
      />
      <rect x="8" y="203" width="22" height="54" rx="7" fill="#22404c" />
      <text
        x="23"
        y="230"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill={paper}
        letterSpacing="1"
        transform="rotate(-90 23 230)"
      >
        DRAFT
      </text>
      {lines.map((parts, i) => (
        <text
          key={i}
          x="38"
          y={two ? 220 + i * 16 : 225}
          fontSize="12"
          fontWeight="600"
          fill={solved ? '#1d5e3d' : ink}
        >
          {parts.map((part, k) => {
            const bad = !solved && stop && part.field === stop;
            return (
              <tspan
                key={`${k}-${part.text}`}
                fill={bad ? miss : undefined}
                fontWeight={bad || part.field ? 800 : undefined}
                textDecoration={bad ? 'underline' : undefined}
              >
                {part.text}
              </tspan>
            );
          })}
        </text>
      ))}
      <text
        x="38"
        y={two ? 251 : 245}
        fontSize="11"
        fontWeight="700"
        fill={solved ? deepen(good) : stop ? deepen(miss) : soft}
      >
        {status.length > 74 ? `${status.slice(0, 72)}…` : status}
      </text>
    </g>
  );
}

/* ---------- lens controls shared by Lens and Link ---------- */

function LensChips({
  x,
  y,
  w,
  setup,
  stop,
  locked,
  onSet,
}: {
  x: number;
  y: number;
  w: number;
  setup: Setup;
  stop: Field | null;
  locked: boolean;
  onSet: SceneProps['onSet'];
}) {
  const chipW = (w - 8) / 3;
  const set = (key: string, value: string) =>
    locked ? undefined : () => onSet(key, value);
  return (
    <g>
      {FOCI.map((focus, i) => {
        const on = setup.focus === focus;
        return (
          <Chip
            key={focus}
            x={x + i * (chipW + 4)}
            y={y}
            w={chipW}
            h={22}
            text={FOCUS_NAMES[focus]}
            fill={on ? (stop === 'focus' ? '#5a1f1f' : '#f4e2b4') : '#22404c'}
            color={on ? (stop === 'focus' ? '#ffffff' : ink) : paper}
            stroke={on ? (stop === 'focus' ? miss : gold) : undefined}
            dashed={on && stop === 'focus'}
            anchor="start"
            icon={FOCUS_ICON[focus](x + i * (chipW + 4) + 13, y + 11, 0.9)}
            onClick={set('focus', focus)}
          />
        );
      })}
      <Chip
        x={x}
        y={y + 28}
        w={w}
        h={22}
        text={`Lens turned: ${setup.order === 'verb' ? 'verb first' : 'subject first'}`}
        fill={stop === 'order' ? '#5a1f1f' : '#22404c'}
        stroke={stop === 'order' ? miss : '#6f8a96'}
        dashed={stop === 'order'}
        anchor="start"
        icon={
          <g
            transform={`translate(${x + 12} ${y + 39})`}
            fill="none"
            stroke={gold}
            strokeWidth="1.8"
          >
            <path d="M5 -3 A6 6 0 1 0 6 2" />
            <path d="M3 -6 l3 3 l-3 3" />
          </g>
        }
        onClick={set('order', setup.order === 'verb' ? 'subject' : 'verb')}
      />
    </g>
  );
}

/* ---------- the three modes ---------- */

const STAGE_X: Readonly<Record<Person, number>> = {
  aya: 46,
  beni: 124,
  kit: 202,
};

function pronounTags(
  speaker: Person,
  listener: Person,
  y: number,
  show: boolean,
): ReactNode {
  if (!show) return null;
  return (
    <g>
      {speaker !== listener && (
        <>
          <Chip
            x={STAGE_X[speaker] - 33}
            y={y}
            w={66}
            h={16}
            text="I · me · my"
            fill={PERSON[speaker].dark}
          />
          <Chip
            x={STAGE_X[listener] - 33}
            y={y}
            w={66}
            h={16}
            text="you · your"
            fill={PERSON[listener].dark}
          />
        </>
      )}
    </g>
  );
}

function TraceScene({
  id,
  data,
  props,
}: {
  id: string;
  data: Extract<CarriageData, { mode: 'trace' }>;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const stop = stopOf(data, props);
  const { promise } = data;
  const giver = isPerson(setup.giver) ? setup.giver : 'aya';
  const receiver = isPerson(setup.receiver) ? setup.receiver : 'beni';
  const threadStop =
    stop === 'giver' ? 'giver' : stop === 'receiver' ? 'receiver' : null;
  const l6 = props.level.id.endsWith('-l6');
  return (
    <g>
      <RecordingCard
        x={8}
        y={8}
        w={232}
        day={data.recorded}
        person={promise}
        verb="told"
        quote={promise.quote}
        mark={data.labels || !!supported}
        tailX={STAGE_X[promise.speaker]}
      />
      <Thread
        from={STAGE_X[giver]}
        to={STAGE_X[receiver]}
        y={150}
        peak={114}
        object={promise.object}
        state={solved ? 'ok' : threadStop ? 'stop' : 'plain'}
        stop={threadStop}
      />
      {PEOPLE.map((person) => (
        <Portrait
          key={person}
          id={id}
          person={person}
          x={STAGE_X[person]}
          y={150}
          r={23}
          speaking={person === promise.speaker}
          ring={
            person === giver
              ? threadStop === 'giver'
                ? 'stop'
                : solved
                  ? 'ok'
                  : 'gold'
              : undefined
          }
          onClick={solved ? undefined : () => onSet('giver', person)}
          nameY={188}
        />
      ))}
      {pronounTags(
        promise.speaker,
        promise.listener,
        80,
        data.labels || !!supported,
      )}
      {supported && props.level.id.endsWith('-l3') && (
        <g transform={`translate(${STAGE_X[promise.receiver] + 30} 132)`}>
          <path
            d="M-8 6 q0 -10 8 -10 h6 q4 0 4 4 v8 q0 6 -8 6 h-6 q-4 0 -4 -8z"
            fill="#f2c9a0"
            stroke={ink}
          />
          <text
            x="0"
            y="-8"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={paper}
          >
            me
          </text>
        </g>
      )}
      {supported && props.level.id.endsWith('-r1') && (
        <g transform={`translate(${STAGE_X[promise.receiver] + 30} 134)`}>
          <path
            d="M-8 6 q0 -10 8 -10 h6 q4 0 4 4 v8 q0 6 -8 6 h-6 q-4 0 -4 -8z"
            fill="#f2c9a0"
            stroke={ink}
          />
        </g>
      )}
      {solved ? (
        <EvidenceCard
          id={id}
          x={250}
          y={10}
          w={220}
          h={186}
          kind={data.evidence}
          tab={`${DAY_NAMES[setup.day as Day]} drawer · ${who(setup.receiver)}`}
          caption={data.found}
        />
      ) : (
        <Cabinet
          id={id}
          x={248}
          y={8}
          w={224}
          h={188}
          data={data}
          setup={setup}
          stop={stop}
          compact={false}
          onSet={onSet}
          locked={solved}
          supported={!!supported}
          oldPhoto={l6}
          nextDay={props.level.id.endsWith('-l1')}
        />
      )}
      {l6 && !solved && (
        <g transform="rotate(-8 276 26)">
          {supported ? (
            <g>
              <path d="M250 6 h54 v42 h-54z" fill="#e8d6ae" stroke={woodDark} />
              <path d="M250 6 l27 20 l27 -20" fill="none" stroke={woodDark} />
              <text
                x="277"
                y="44"
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill={woodDark}
              >
                old
              </text>
            </g>
          ) : (
            <g>
              <rect
                x="254"
                y="8"
                width="46"
                height="36"
                fill="#fffaf0"
                stroke={paperEdge}
              />
              <rect x="257" y="11" width="40" height="22" fill="#a89a84" />
              <path d="M271 30 Q271 17 277 17 Q283 17 283 30z" fill="#6b5d4b" />
              <text
                x="277"
                y="42"
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill={ink}
              >
                Mon
              </text>
            </g>
          )}
        </g>
      )}
      <DraftStrip id={id} data={data} props={props} stop={stop} />
    </g>
  );
}

const MARK_AT: Readonly<Record<Focus, readonly [number, number]>> = {
  place: [48, 74],
  time: [104, 36],
  check: [162, 74],
};

function LensScene({
  id,
  data,
  props,
}: {
  id: string;
  data: Extract<CarriageData, { mode: 'lens' }>;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const stop = stopOf(data, props);
  const { question } = data;
  const owner = isPerson(setup.owner) ? setup.owner : 'aya';
  const focus = (FOCI as readonly string[]).includes(String(setup.focus))
    ? (setup.focus as Focus)
    : 'place';
  const [mx, my] = MARK_AT[focus];
  const px = 256;
  const py = 30;
  const lensX = px + mx;
  const lensY = py + my;
  const handle = setup.order === 'verb' ? -135 : 45;
  const rad = (handle * Math.PI) / 180;
  return (
    <g>
      <RecordingCard
        x={8}
        y={8}
        w={232}
        day={data.recorded}
        person={question}
        verb="asked"
        quote={question.quote}
        mark={data.labels || !!supported}
        tailX={STAGE_X[question.speaker]}
      />
      {PEOPLE.map((person) => (
        <Portrait
          key={person}
          id={id}
          person={person}
          x={STAGE_X[person]}
          y={150}
          r={23}
          speaking={person === question.speaker}
          ring={
            person === owner
              ? stop === 'owner'
                ? 'stop'
                : solved
                  ? 'ok'
                  : 'gold'
              : undefined
          }
          onClick={solved ? undefined : () => onSet('owner', person)}
          nameY={188}
        />
      ))}
      <Chip
        x={STAGE_X[owner] - 40}
        y={101}
        w={80}
        h={18}
        text={`${NAMES[owner]}’s ${question.noun}`}
        fill={stop === 'owner' ? deepen(miss) : solved ? deepen(good) : gold}
        color={stop === 'owner' || solved ? '#ffffff' : ink}
      />
      <path
        d={`M${STAGE_X[owner]} 119 v4`}
        stroke={stop === 'owner' ? miss : gold}
        strokeWidth="2"
      />
      {pronounTags(
        question.speaker,
        question.listener,
        80,
        data.labels || !!supported,
      )}
      {solved ? (
        <EvidenceCard
          id={id}
          x={250}
          y={10}
          w={220}
          h={186}
          kind={data.evidence}
          tab={`Lens on ${FOCUS_NAMES[focus].toLowerCase()} · ${NAMES[owner]}’s ${question.noun}`}
          caption={data.found}
        />
      ) : (
        <g>
          <Shadow dy={4} opacity={0.4}>
            <rect x="248" y="8" width="224" height="188" rx="8" />
          </Shadow>
          <rect
            x="248"
            y="8"
            width="224"
            height="188"
            rx="8"
            fill="#1a2a31"
            stroke="#3a5562"
          />
          <text x="258" y="24" fontSize="12" fontWeight="800" fill={paper}>
            Lightbox negative
          </text>
          <Photo x={px} y={py} w={208} h={116} view="0 0 208 116">
            <NegativeArt kind={data.evidence} />
            {FOCI.map((item) => {
              const [x, y] = MARK_AT[item];
              return (
                <g
                  key={item}
                  className={solved ? undefined : 'ls-game-touch'}
                  onClick={() => onSet('focus', item)}
                  opacity={0.9}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r="13"
                    fill="#24343c"
                    stroke="#6f8a96"
                  />
                  {FOCUS_ICON[item](x, y, 1)}
                </g>
              );
            })}
            {supported &&
              FOCI.map((item) => {
                const [x, y] = MARK_AT[item];
                return (
                  <g key={item}>
                    <rect
                      x={x - 24}
                      y={y - 22}
                      width="48"
                      height="46"
                      rx="4"
                      fill="none"
                      stroke={gold}
                      strokeDasharray="4 3"
                    />
                    <rect
                      x={x - 26}
                      y={y + 25}
                      width="52"
                      height="14"
                      rx="3"
                      fill="#24343c"
                      stroke={gold}
                      strokeWidth="0.8"
                    />
                    <text
                      x={x}
                      y={y + 35.5}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill={gold}
                    >
                      {FOCUS_WORDS[item]}
                    </text>
                  </g>
                );
              })}
          </Photo>
          {/* The magnifier, slid to the chosen detail and turned to the chosen order. */}
          <g
            className={solved ? undefined : 'ls-game-touch'}
            onClick={() =>
              onSet('order', setup.order === 'verb' ? 'subject' : 'verb')
            }
          >
            <path
              d={`M${lensX + Math.cos(rad) * 22} ${lensY + Math.sin(rad) * 22} L${lensX + Math.cos(rad) * 44} ${lensY + Math.sin(rad) * 44}`}
              stroke={woodDark}
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle
              cx={lensX}
              cy={lensY}
              r="20"
              fill="#fff8e6"
              opacity="0.92"
            />
            <g>{FOCUS_ICON[focus](lensX, lensY, 1.9)}</g>
            <circle
              cx={lensX}
              cy={lensY}
              r="21"
              fill="none"
              stroke={stop === 'focus' ? miss : brass}
              strokeWidth="4"
              strokeDasharray={stop === 'focus' ? '6 3' : undefined}
            />
          </g>
          <LensChips
            x={256}
            y={148}
            w={208}
            setup={setup}
            stop={stop}
            locked={solved}
            onSet={onSet}
          />
        </g>
      )}
      <DraftStrip id={id} data={data} props={props} stop={stop} />
    </g>
  );
}

function LinkScene({
  id,
  data,
  props,
}: {
  id: string;
  data: Extract<CarriageData, { mode: 'link' }>;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const stop = stopOf(data, props);
  const { promise, question } = data;
  const giver = isPerson(setup.giver) ? setup.giver : 'aya';
  const receiver = isPerson(setup.receiver) ? setup.receiver : 'beni';
  const threadStop =
    stop === 'giver' ? 'giver' : stop === 'receiver' ? 'receiver' : null;
  const finale = solved && data.cameras.length > 1;
  const camera = setup.camera === 'arrival' ? 'arrival' : 'dispatch';
  const camPerson = camera === 'dispatch' ? giver : receiver;
  if (finale)
    return (
      <g>
        <Finale id={id} data={data} setup={setup} />
        <DraftStrip id={id} data={data} props={props} stop={stop} />
      </g>
    );
  return (
    <g>
      <RecordingCard
        x={8}
        y={8}
        w={232}
        day={data.recorded}
        person={promise}
        verb="told"
        quote={promise.quote}
        mark={!!supported}
        compact
      />
      <RecordingCard
        x={supported ? 14 : 8}
        y={supported ? 52 : 50}
        w={supported ? 226 : 232}
        day={data.recorded}
        person={question}
        verb="asked"
        quote={question.quote}
        mark={!!supported}
        compact
        first={false}
      />
      <Thread
        from={STAGE_X[giver]}
        to={STAGE_X[receiver]}
        y={136}
        peak={104}
        object={promise.object}
        state={solved ? 'ok' : threadStop ? 'stop' : 'plain'}
        stop={threadStop}
      />
      {PEOPLE.map((person) => (
        <Portrait
          key={person}
          id={id}
          person={person}
          x={STAGE_X[person]}
          y={136}
          r={19}
          ring={
            person === giver
              ? threadStop === 'giver'
                ? 'stop'
                : solved
                  ? 'ok'
                  : 'gold'
              : undefined
          }
          onClick={solved ? undefined : () => onSet('giver', person)}
          nameY={170}
        />
      ))}
      <CameraIcon x={STAGE_X[camPerson] - 22} y={122} s={1.1} lit />
      {(['dispatch', 'arrival'] as const).map((item, i) => {
        const on = camera === item;
        const end =
          item === 'dispatch' ? who(setup.giver) : who(setup.receiver);
        return (
          <Chip
            key={item}
            x={8 + i * 118}
            y={178}
            w={114}
            h={20}
            text={`${item === 'dispatch' ? 'Dispatch' : 'Arrival'} · ${end}`}
            fill={on ? (stop === 'camera' ? '#5a1f1f' : '#f4e2b4') : '#22404c'}
            color={on ? (stop === 'camera' ? '#ffffff' : ink) : paper}
            stroke={on ? (stop === 'camera' ? miss : gold) : undefined}
            dashed={on && stop === 'camera'}
            anchor="start"
            icon={<CameraIcon x={8 + i * 118 + 14} y={188} s={0.75} lit={on} />}
            onClick={solved ? undefined : () => onSet('camera', item)}
          />
        );
      })}
      {solved ? (
        <EvidenceCard
          id={id}
          x={250}
          y={10}
          w={220}
          h={186}
          kind={data.evidence}
          tab={`${camera === 'dispatch' ? 'Dispatch' : 'Arrival'} · ${who(camPerson)} · ${DAY_NAMES[setup.day as Day]}`}
          caption={data.found[camera]}
        />
      ) : (
        <g>
          <Cabinet
            id={id}
            x={248}
            y={8}
            w={224}
            h={124}
            data={data}
            setup={setup}
            stop={stop}
            compact
            onSet={onSet}
            locked={solved}
            supported={!!supported}
            oldPhoto={false}
          />
          <Shadow dy={3} opacity={0.35}>
            <rect x="248" y="138" width="224" height="60" rx="8" />
          </Shadow>
          <rect
            x="248"
            y="138"
            width="224"
            height="60"
            rx="8"
            fill="#1a2a31"
            stroke="#3a5562"
          />
          <LensChips
            x={254}
            y={144}
            w={212}
            setup={setup}
            stop={stop}
            locked={solved}
            onSet={onSet}
          />
        </g>
      )}
      <DraftStrip id={id} data={data} props={props} stop={stop} />
    </g>
  );
}

/** Gradients, clip paths and the museum wall shared by every mode. */
function Room({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-room`} cx="0.45" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#24505c" />
          <stop offset="1" stopColor="#0b1a21" />
        </radialGradient>
        <pattern
          id={`${id}-paper-wall`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 12 h24 M12 0 v24"
            stroke="#ffffff"
            strokeWidth="0.5"
            opacity="0.05"
          />
          <circle cx="12" cy="12" r="1.4" fill="#ffffff" opacity="0.06" />
        </pattern>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a33" />
          <stop offset="1" stopColor="#5a371d" />
        </linearGradient>
        <linearGradient id={`${id}-drawer`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9b6b40" />
          <stop offset="1" stopColor="#734a27" />
        </linearGradient>
        <linearGradient id={`${id}-drawer-open`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4925d" />
          <stop offset="1" stopColor="#8f5f35" />
        </linearGradient>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6fa8d6" />
          <stop offset="1" stopColor="#cfe6f2" />
        </linearGradient>
        <linearGradient id={`${id}-strip`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf6ea" />
          <stop offset="1" stopColor="#efe4cc" />
        </linearGradient>
        <radialGradient id={`${id}-brass`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#f6d58a" />
          <stop offset="1" stopColor="#9c7428" />
        </radialGradient>
        {PEOPLE.map((person) => (
          <radialGradient
            key={person}
            id={`${id}-glow-${person}`}
            cx="0.5"
            cy="0.35"
            r="0.75"
          >
            <stop offset="0" stopColor="#fff6e2" />
            <stop
              offset="1"
              stopColor={PERSON[person].color}
              stopOpacity="0.55"
            />
          </radialGradient>
        ))}
        <clipPath id={`${id}-clip`}>
          <circle cx="0" cy="0" r="26" />
        </clipPath>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-room)`} />
      <rect width="480" height="260" fill={`url(#${id}-paper-wall)`} />
      {children}
    </>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('carriage');
  const data = carriageData(props.level);
  return (
    <Room id={id}>
      {data.mode === 'trace' && (
        <TraceScene id={id} data={data} props={props} />
      )}
      {data.mode === 'lens' && <LensScene id={id} data={data} props={props} />}
      {data.mode === 'link' && <LinkScene id={id} data={data} props={props} />}
    </Room>
  );
}

/* ---------- 3D: the museum railway table and its archive ---------- */

const SKIN: Readonly<Record<Person, string>> = {
  aya: '#c98a5e',
  beni: '#8d5a3b',
  kit: '#e0b48a',
};
/** Where each volunteer figurine stands on the table, left to right. */
const FIGURE_X: Readonly<Record<Person, number>> = {
  aya: -1.65,
  beni: -1.15,
  kit: -0.65,
};
const FIGURE_Z = 0.45;
const TRACK_Z = -0.82;
const CAB_X = 1.38;
const CAB_Z = 0.3;
const LENS_X = 0.22;
const LENS_Z = 0.5;
const SKY = '#8ec5e8';
const SKY_LOW = '#d3e9f3';
const ARCH = '#7a6a58';
const GOLD3 = '#f4b740';
const MISS3 = '#e0553f';
const GOOD3 = '#3fbf7a';

type Tone = 'plain' | 'stop' | 'ok';
const toneColor = (tone: Tone) =>
  tone === 'stop' ? MISS3 : tone === 'ok' ? GOOD3 : GOLD3;

/** A volunteer figurine on a round base, with the shape badge on its chest. */
function figure3(
  person: Person,
  ring: Tone | null,
  speaking: boolean,
): Solid[] {
  const x = FIGURE_X[person];
  const z = FIGURE_Z;
  const { color, hair } = PERSON[person];
  const solids: Solid[] = [
    disc3([x, 0.015, z], 0.24, 0.03, '#5a371d', { rough: 0.5, sides: 8 }),
    {
      shape: 'capsule',
      at: [x, 0.18, z],
      size: [0.16, 0.28, 0.13],
      color,
      rough: 0.55,
    },
    ball3([x, 0.385, z], 0.14, SKIN[person], { rough: 0.6 }),
    ball3([x - 0.028, 0.395, z + 0.062], 0.02, '#1f2a33'),
    ball3([x + 0.028, 0.395, z + 0.062], 0.02, '#1f2a33'),
  ];
  if (person === 'aya')
    solids.push(
      ball3([x, 0.41, z - 0.012], 0.15, hair, { size: [0.155, 0.13, 0.15] }),
      box3([x, 0.33, z - 0.05], [0.15, 0.16, 0.05], hair, { rough: 0.8 }),
    );
  if (person === 'beni')
    for (const dx of [-0.045, 0, 0.045])
      solids.push(ball3([x + dx, 0.45, z - 0.01], 0.07, hair, { rough: 0.95 }));
  if (person === 'kit')
    solids.push(
      disc3([x, 0.44, z], 0.15, 0.05, color, { taper: 0.8 }),
      box3([x, 0.425, z + 0.08], [0.12, 0.012, 0.07], PERSON.kit.dark),
    );
  // The badge: Aya’s triangle, Beni’s square, Kit’s circle.
  const badge: Partial<Solid> = { glow: 0.25, turn: [0, 90, 0] };
  solids.push(
    person === 'aya'
      ? disc3([x, 0.2, z + 0.07], 0.08, 0.02, '#ffffff', {
          ...badge,
          sides: 3,
          turn: [0, 90, 180],
        })
      : person === 'beni'
        ? box3([x, 0.2, z + 0.07], [0.06, 0.06, 0.02], '#ffffff', {
            glow: 0.25,
          })
        : disc3([x, 0.2, z + 0.07], 0.065, 0.02, '#ffffff', badge),
  );
  if (ring)
    solids.push({
      shape: 'torus',
      at: [x, 0.035, z],
      size: [0.34, 0.03, 0.34],
      color: toneColor(ring),
      glow: 0.9,
    });
  if (speaking)
    solids.push(
      {
        shape: 'capsule',
        at: [x - 0.16, 0.5, z],
        size: [0.14, 0.09, 0.03],
        color: '#fffaf0',
        turn: [0, 0, 90],
        glow: 0.2,
      },
      box3([x - 0.11, 0.45, z], [0.03, 0.03, 0.03], '#fffaf0', {
        turn: [0, 0, 45],
      }),
    );
  return solids;
}

/** A small version of the object being handed over. */
function token3(object: string, at: V3, glow = 0.2): Solid[] {
  const [x, y, z] = at;
  switch (object) {
    case 'paint':
      return [
        disc3([x, y, z], 0.1, 0.09, '#9aa6b0', { metal: true }),
        disc3([x, y + 0.047, z], 0.09, 0.006, '#3f7fc4', { glow }),
      ];
    case 'ruler':
      return [
        box3([x, y, z], [0.26, 0.012, 0.05], '#e9c46a', {
          turn: [20, 0],
          glow,
        }),
      ];
    case 'bell':
      return [
        {
          shape: 'cone',
          at: [x, y, z],
          size: [0.1, 0.1, 0.1],
          color: '#d4a54a',
          metal: true,
          rough: 0.25,
        },
        ball3([x, y - 0.05, z], 0.03, '#1f2a33'),
      ];
    case 'key':
      return [
        {
          shape: 'torus',
          at: [x - 0.05, y, z],
          size: [0.07, 0.016, 0.07],
          color: '#d4a54a',
          metal: true,
          turn: [0, 90, 0],
        },
        box3([x + 0.03, y, z], [0.1, 0.016, 0.016], '#d4a54a', { metal: true }),
      ];
    case 'parcel':
      return [
        box3([x, y, z], [0.14, 0.1, 0.11], '#c79a63', { rough: 0.9 }),
        box3([x, y, z], [0.145, 0.02, 0.115], '#7a4f2e'),
      ];
    case 'frame':
      return [
        box3([x, y, z], [0.16, 0.12, 0.015], '#d4a54a', { metal: true }),
        box3([x, y, z + 0.009], [0.12, 0.08, 0.005], SKY, { glow }),
      ];
    case 'ticket':
      return [
        box3([x, y, z], [0.14, 0.07, 0.006], '#fdf1c7', {
          glow,
          turn: [0, 0, 10],
        }),
      ];
    default:
      return [
        disc3([x, y, z], 0.12, 0.01, '#cfe6f2', {
          metal: true,
          rough: 0.05,
          turn: [0, 90, 0],
        }),
        {
          shape: 'torus',
          at: [x, y, z],
          size: [0.13, 0.015, 0.13],
          color: '#d4a54a',
          metal: true,
          turn: [0, 90, 0],
        },
      ];
  }
}

/** One railway carriage running along the track; `painted` gives it carriage three’s disguise. */
function carriage3(
  x: number,
  options: {
    painted?: boolean;
    wheels?: Tone | null;
    peel?: boolean;
    ghost?: boolean;
  } = {},
): Solid[] {
  const z = TRACK_Z;
  const clear = options.ghost ? 0.55 : undefined;
  const solids: Solid[] = [
    box3([x, 0.25, z], [0.44, 0.18, 0.18], '#a8452f', { rough: 0.45, clear }),
    box3([x, 0.352, z], [0.47, 0.03, 0.21], '#5a2f2a', { rough: 0.5, clear }),
    box3([x, 0.285, z + 0.092], [0.38, 0.06, 0.006], '#fde8b5', {
      glow: 0.35,
      clear,
    }),
    box3([x, 0.17, z], [0.4, 0.03, 0.15], '#2b2f36', { metal: true }),
  ];
  for (const dx of [-0.15, 0.15])
    solids.push(
      disc3(
        [x + dx, 0.14, z],
        0.085,
        0.2,
        options.wheels ? toneColor(options.wheels) : '#30343b',
        {
          turn: [0, 90, 0],
          metal: true,
          glow: options.wheels ? 0.8 : undefined,
        },
      ),
    );
  if (options.painted)
    solids.push(
      box3([x, 0.25, z + 0.095], [0.445, 0.185, 0.008], SKY, { rough: 0.9 }),
      box3([x, 0.2, z + 0.1], [0.445, 0.06, 0.004], SKY_LOW, { rough: 0.9 }),
      {
        shape: 'torus',
        at: [x, 0.17, z + 0.102],
        size: [0.16, 0.03, 0.16],
        color: ARCH,
        turn: [0, 90, 0],
      },
    );
  if (options.peel)
    solids.push(
      box3([x + 0.2, 0.28, z + 0.13], [0.1, 0.12, 0.006], '#e9dcc0', {
        turn: [-40, 0],
        glow: 0.3,
      }),
    );
  return solids;
}

/** The little engine at the head of the train. */
function engine3(x: number): Solid[] {
  const z = TRACK_Z;
  return [
    box3([x, 0.21, z], [0.4, 0.1, 0.18], '#24583a', { rough: 0.45 }),
    disc3([x - 0.04, 0.29, z], 0.15, 0.3, '#2d6b41', {
      turn: [0, 0, 90],
      rough: 0.35,
    }),
    box3([x + 0.15, 0.31, z], [0.14, 0.22, 0.2], '#24583a', { rough: 0.45 }),
    box3([x + 0.15, 0.43, z], [0.18, 0.025, 0.23], '#1f2a33'),
    box3([x + 0.15, 0.34, z + 0.101], [0.08, 0.07, 0.004], '#fde8b5', {
      glow: 0.5,
    }),
    disc3([x - 0.13, 0.41, z], 0.06, 0.1, '#1f2a33', { taper: 1.4 }),
    ball3([x - 0.2, 0.3, z], 0.05, '#fff3c4', { glow: 1.2 }),
    disc3([x - 0.1, 0.14, z], 0.085, 0.2, '#30343b', {
      turn: [0, 90, 0],
      metal: true,
    }),
    disc3([x + 0.1, 0.14, z], 0.085, 0.2, '#30343b', {
      turn: [0, 90, 0],
      metal: true,
    }),
  ];
}

/** A camera on a tripod at one end of the platform, looking along the train. */
function camera3(
  x: number,
  aim: number,
  person: Person | null,
  lit: boolean,
): Solid[] {
  const z = -0.5;
  const top: V3 = [x, 0.5, z];
  const solids: Solid[] = [];
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.4;
    solids.push(
      stick(
        top,
        [x + Math.cos(a) * 0.12, 0.0, z + Math.sin(a) * 0.12],
        0.014,
        '#2d2a32',
        { metal: true },
      ),
    );
  }
  const dir = Math.sign(aim - x);
  solids.push(
    box3([x, 0.56, z], [0.14, 0.1, 0.1], '#1f2a33', {
      metal: true,
      rough: 0.35,
    }),
    box3(
      [x, 0.56, z + 0.051],
      [0.14, 0.02, 0.004],
      person ? PERSON[person].color : '#6f8a96',
      { glow: 0.4 },
    ),
    disc3([x + dir * 0.1, 0.56, z], 0.07, 0.07, '#30343b', {
      turn: [0, 0, 90],
      metal: true,
    }),
    disc3(
      [x + dir * 0.137, 0.56, z],
      0.055,
      0.006,
      lit ? '#fff3c4' : '#7d93a1',
      { turn: [0, 0, 90], glow: lit ? 1.3 : 0.1 },
    ),
  );
  if (lit)
    solids.push(
      stick(
        [x + dir * 0.14, 0.56, z],
        [aim, 0.26, TRACK_Z + 0.1],
        0.03,
        '#fff3c4',
        { clear: 0.6, glow: 1 },
      ),
    );
  return solids;
}

/** The archive cabinet: a 3 × 3 grid of contact-sheet drawers by receiver and weekday. */
function cabinet3(
  data: CarriageData,
  open: { person: Person; day: Day } | null,
  tone: Tone | null,
): Solid[] {
  const solids: Solid[] = [
    box3([0, 0.28, 0], [1.16, 0.56, 0.42], '#6b4428', { rough: 0.55 }),
    box3([0, 0.575, 0], [1.22, 0.035, 0.48], '#4a2e19', { rough: 0.5 }),
    box3([0, 0.02, 0], [1.2, 0.04, 0.46], '#4a2e19', { rough: 0.5 }),
  ];
  const front = 0 + 0.21;
  DAYS.forEach((day, i) => {
    const x = 0 + 0.08 + (i - 1) * 0.32;
    solids.push(
      box3(
        [x, 0.535, front + 0.01],
        [0.16, 0.03, 0.012],
        day === data.recorded ? MISS3 : '#f4ead2',
        {
          glow: day === data.recorded ? 0.6 : 0.15,
        },
      ),
    );
    PEOPLE.forEach((person, j) => {
      const y = 0.43 - j * 0.155;
      const isOpen = open?.person === person && open.day === day;
      const pull = isOpen ? 0.14 : 0;
      solids.push(
        box3(
          [x, y, front + 0.015 + pull],
          [0.29, 0.13, 0.03],
          isOpen ? (tone ? toneColor(tone) : '#c4925d') : '#8a5a33',
          {
            rough: 0.5,
            glow: isOpen ? (tone ? 0.55 : 0.2) : undefined,
          },
        ),
        box3([x, y - 0.03, front + 0.04 + pull], [0.1, 0.02, 0.02], '#d4a54a', {
          metal: true,
        }),
      );
      if (isOpen)
        solids.push(
          box3(
            [x, y + 0.01, front - 0.08 + pull],
            [0.27, 0.12, 0.2],
            '#3b2412',
          ),
          box3(
            [x, y + 0.075, front - 0.08 + pull],
            [0.24, 0.012, 0.18],
            '#efe3c7',
            { glow: 0.3 },
          ),
        );
    });
  });
  PEOPLE.forEach((person, j) => {
    const y = 0.43 - j * 0.155;
    const at: V3 = [0 - 0.5, y, front + 0.02];
    const color = PERSON[person].color;
    solids.push(
      person === 'aya'
        ? disc3(at, 0.1, 0.02, color, {
            sides: 3,
            turn: [0, 90, 180],
            glow: 0.3,
          })
        : person === 'beni'
          ? box3(at, [0.08, 0.08, 0.02], color, { glow: 0.3 })
          : disc3(at, 0.09, 0.02, color, { turn: [0, 90, 0], glow: 0.3 }),
    );
  });
  return place(solids, [CAB_X, 0, CAB_Z], 22);
}

const MARK3: Readonly<Record<Focus, readonly [number, number]>> = {
  place: [-0.2, 0.06],
  time: [0, -0.1],
  check: [0.2, 0.06],
};

/** The photograph on the lightbox, its three details and the magnifier. */
function lens3(
  focus: Focus,
  order: unknown,
  tone: Tone | null,
  developed: boolean,
): Solid[] {
  const solids: Solid[] = [
    box3([LENS_X, 0.012, LENS_Z], [0.78, 0.024, 0.54], '#d8c7a4', {
      glow: 0.25,
    }),
    box3(
      [LENS_X, 0.027, LENS_Z],
      [0.7, 0.008, 0.46],
      developed ? SKY : '#18222a',
      {
        glow: developed ? 0.35 : 0.05,
        rough: 0.3,
      },
    ),
  ];
  const at = (item: Focus): V3 => [
    LENS_X + MARK3[item][0],
    0.035,
    LENS_Z + MARK3[item][1],
  ];
  const [px, , pz] = at('place');
  solids.push(
    stick([px, 0.03, pz], [px, 0.1, pz], 0.01, '#1f2a33'),
    ball3([px, 0.11, pz], 0.05, MISS3, { rough: 0.3 }),
  );
  const [cx, , cz] = at('time');
  solids.push(
    disc3([cx, 0.04, cz], 0.1, 0.012, '#fffaf0'),
    box3([cx, 0.048, cz - 0.02], [0.008, 0.004, 0.04], '#1f2a33'),
  );
  const [sx, , sz] = at('check');
  solids.push(
    box3([sx, 0.045, sz], [0.09, 0.02, 0.06], '#fffaf0'),
    disc3([sx, 0.09, sz], 0.03, 0.08, '#7a4f2e', { taper: 0.7 }),
  );
  const [lx, , lz] = at(focus);
  const sign = order === 'verb' ? -1 : 1;
  const ring = tone ? toneColor(tone) : '#d4a54a';
  solids.push(
    {
      shape: 'torus',
      at: [lx, 0.2, lz],
      size: [0.26, 0.03, 0.26],
      color: ring,
      metal: !tone,
      glow: tone ? 0.8 : undefined,
    },
    disc3([lx, 0.2, lz], 0.22, 0.008, '#e8f6ff', { clear: 0.78, rough: 0.05 }),
    stick(
      [lx + sign * 0.11, 0.2, lz + sign * 0.08],
      [lx + sign * 0.3, 0.2, lz + sign * 0.22],
      0.035,
      '#5a371d',
      { rough: 0.6 },
    ),
  );
  return solids;
}

const cards0 = (level: ModelProps['level'], solved: boolean) =>
  pinned(level, solved);

/** How many evidence cards are already pinned on the wall. */
function pinned(level: ModelProps['level'], solved: boolean): number {
  const short = level.id.split('-').pop() ?? '';
  const done =
    short === 'bonus'
      ? 8
      : short.startsWith('r')
        ? 7
        : Math.max(0, Number(short.slice(1)) - 1);
  return Math.min(9, done + (solved ? 1 : 0));
}

const EVIDENCE_TINT: Readonly<Record<Evidence, string>> = {
  swatch: '#3f7fc4',
  brush: '#a8452f',
  ruler: '#e9c46a',
  arch: ARCH,
  label: '#c79a63',
  bell: '#d4a54a',
  clock: '#fffaf0',
  frame: SKY,
  key: '#d4a54a',
  strip: SKY,
  ticket: '#fdf1c7',
  mirror: '#cfe6f2',
};

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = carriageData(level);
  const solved = outcome === 'solved';
  const failed = outcome === 'try-again' || outcome === 'unchanged';
  const stop = failed ? firstMismatch(data, setup) : null;
  const finale = data.mode === 'link' && data.cameras.length > 1;
  const view = setup.camera === 'arrival' ? 'arrival' : 'dispatch';
  const mirror = data.evidence === 'mirror';

  const solids: Solid[] = [
    ...planks(7, 4.6, ['#5a3b24', '#51341f'], 10, -0.9).map((plank) => ({
      ...plank,
      at: [plank.at[0], plank.at[1], plank.at[2] - 0.4] as const,
    })),
    box3([0, 0.6, -1.78], [12, 3.2, 0.1], '#2b4a55', { rough: 0.95 }),
    box3([0, -0.45, -1.72], [12, 0.9, 0.04], '#3b2a1e', { rough: 0.7 }),
    box3([-3.4, 0.6, 0.6], [0.1, 3.2, 4.8], '#24414b', { rough: 0.95 }),
    ...place(
      table({
        width: 4.6,
        depth: 2.3,
        height: 0.9,
        top: '#6b4429',
        legs: '#4a2e1b',
      }),
      [0, -0.9, -0.25],
    ),
  ];

  /* The railway diorama: felt baseboard, painted backdrop, tunnel and track. */
  solids.push(
    box3([0, 0.04, -0.9], [4.1, 0.08, 0.92], '#4f7d43', { rough: 0.95 }),
    box3([0, 0.6, -1.37], [4.1, 1.04, 0.04], SKY, {
      rough: 0.9,
      glow: solved && data.evidence === 'swatch' ? 0.45 : 0.12,
    }),
    box3([0, 0.26, -1.345], [4.1, 0.36, 0.01], SKY_LOW, {
      rough: 0.9,
      glow: 0.12,
    }),
    ball3([-0.9, 0.86, -1.34], 0.3, '#ffffff', {
      size: [0.5, 0.14, 0.02],
      glow: 0.2,
    }),
    ball3([0.9, 0.92, -1.34], 0.3, '#ffffff', {
      size: [0.62, 0.16, 0.02],
      glow: 0.2,
    }),
    ball3([1.75, 0.8, -1.34], 0.3, '#ffffff', {
      size: [0.36, 0.1, 0.02],
      glow: 0.2,
    }),
    {
      shape: 'torus',
      at: [-0.4, 0.08, -1.335],
      size: [0.56, 0.07, 0.56],
      color: ARCH,
      turn: [0, 90, 0],
      glow:
        solved && (data.evidence === 'arch' || data.evidence === 'clock')
          ? 0.7
          : 0.05,
    },
    ball3([-1.85, 0.08, -1.05], 1, '#5e8c4a', {
      size: [1.0, 0.9, 0.8],
      rough: 0.95,
    }),
    box3([-1.5, 0.29, TRACK_Z], [0.44, 0.42, 0.14], '#9b8f80', { rough: 0.9 }),
    box3([-1.5, 0.19, TRACK_Z + 0.01], [0.24, 0.22, 0.14], '#15130f'),
    disc3([-1.5, 0.3, TRACK_Z + 0.01], 0.24, 0.14, '#15130f', {
      turn: [0, 90, 0],
    }),
    {
      shape: 'torus',
      at: [-1.5, 0.3, TRACK_Z + 0.075],
      size: [0.32, 0.05, 0.32],
      color: '#7d7264',
      turn: [0, 90, 0],
    },
    box3([0.2, 0.1, TRACK_Z - 0.04], [3.5, 0.022, 0.022], '#aab4bc', {
      metal: true,
    }),
    box3([0.2, 0.1, TRACK_Z + 0.04], [3.5, 0.022, 0.022], '#aab4bc', {
      metal: true,
    }),
  );
  for (let k = 0; k < 14; k += 1)
    solids.push(
      box3([-1.25 + k * 0.24, 0.085, TRACK_Z], [0.05, 0.016, 0.15], '#6b4a2b', {
        rough: 0.9,
      }),
    );
  // Platform with its yellow edge and the platform clock.
  solids.push(
    box3([0.55, 0.12, -0.57], [2.4, 0.08, 0.22], '#b8b2a6', { rough: 0.85 }),
    box3([0.55, 0.161, -0.675], [2.4, 0.004, 0.03], GOLD3, { glow: 0.2 }),
    stick([1.45, 0.16, -0.53], [1.45, 0.55, -0.53], 0.025, '#2d2a32', {
      metal: true,
    }),
    disc3([1.45, 0.6, -0.53], 0.13, 0.03, '#fffaf0', {
      turn: [0, 90, 0],
      glow: solved && data.evidence === 'clock' ? 0.9 : 0.15,
    }),
    box3([1.45, 0.625, -0.513], [0.008, 0.05, 0.004], '#1f2a33'),
  );

  // A museum plaque on the baseboard, three little bells and a stack of contact sheets.
  solids.push(
    box3([0.6, 0.05, -0.438], [0.6, 0.07, 0.012], '#d4a54a', {
      metal: true,
      rough: 0.3,
    }),
    box3([0.6, 0.05, -0.43], [0.52, 0.04, 0.004], '#2b2520'),
    box3([-1.15, 0.03, 0.95], [0.34, 0.06, 0.26], '#efe3c7', {
      turn: [8, 0],
      rough: 0.9,
    }),
    box3([-1.13, 0.065, 0.95], [0.3, 0.012, 0.22], '#5d4a36', {
      turn: [-6, 0],
      rough: 0.9,
    }),
  );
  for (let k = 0; k < 3; k += 1)
    solids.push({
      shape: 'cone',
      at: [0.1 + k * 0.14, 0.2, -0.52],
      size: [0.07, 0.07, 0.07],
      color: '#d4a54a',
      metal: true,
      rough: 0.25,
      glow: solved && data.evidence === 'bell' && k === 2 ? 0.8 : undefined,
    });

  /* The train: engine, carriages one and two, and carriage three in its disguise. */
  const reveal = solved && finale && !mirror;
  solids.push(
    ...engine3(1.0),
    ...carriage3(0.45),
    ...carriage3(-0.05),
    ...carriage3(-0.55, {
      painted: !mirror,
      wheels: reveal && view === 'dispatch' ? 'ok' : null,
      peel: reveal && view === 'arrival',
    }),
  );
  if (solved && (data.evidence === 'bell' || data.evidence === 'ruler'))
    solids.push(
      box3([-0.55, 0.26, TRACK_Z], [0.52, 0.26, 0.26], GOOD3, {
        clear: 0.8,
        glow: 0.8,
      }),
    );
  if (reveal) {
    const z = TRACK_Z + 0.11;
    solids.push(
      box3([-0.55, 0.37, z], [0.52, 0.025, 0.02], GOLD3, { glow: 1.2 }),
      box3([-0.55, 0.13, z], [0.52, 0.025, 0.02], GOLD3, { glow: 1.2 }),
      box3([-0.81, 0.25, z], [0.025, 0.26, 0.02], GOLD3, { glow: 1.2 }),
      box3([-0.29, 0.25, z], [0.025, 0.26, 0.02], GOLD3, { glow: 1.2 }),
    );
  }
  if (mirror) {
    solids.push(
      box3([-1.0, 0.3, TRACK_Z + 0.02], [0.012, 0.4, 0.3], '#d9eef8', {
        metal: true,
        rough: 0.04,
        turn: [20, 0],
      }),
      box3([-1.0, 0.3, TRACK_Z + 0.02], [0.03, 0.44, 0.33], '#d4a54a', {
        metal: true,
        clear: 0.7,
        turn: [20, 0],
      }),
    );
    if (solved) solids.push(...carriage3(-1.45, { ghost: true }));
  }

  /* Cameras at either end of the platform: dispatch on the left, arrival on the right. */
  const link = data.mode === 'link';
  const giver = isPerson(setup.giver) ? setup.giver : null;
  const receiver = isPerson(setup.receiver) ? setup.receiver : null;
  solids.push(
    ...camera3(
      -1.92,
      -0.55,
      link ? giver : null,
      link && view === 'dispatch' && (solved || !finale),
    ),
    ...camera3(
      1.95,
      -0.55,
      link ? receiver : null,
      link && view === 'arrival' && (solved || !finale),
    ),
  );

  /* The three volunteers, with the thread from giver to receiver. */
  const ringFor = (person: Person): Tone | null => {
    if (data.mode === 'lens')
      return person === setup.owner
        ? stop === 'owner'
          ? 'stop'
          : solved
            ? 'ok'
            : 'plain'
        : null;
    return person === setup.giver
      ? stop === 'giver'
        ? 'stop'
        : solved
          ? 'ok'
          : 'plain'
      : null;
  };
  const speaker =
    data.mode === 'lens' ? data.question.speaker : data.promise.speaker;
  for (const person of PEOPLE)
    solids.push(...figure3(person, ringFor(person), person === speaker));
  if (data.mode !== 'lens' && giver && receiver) {
    const tone: Tone =
      stop === 'giver' || stop === 'receiver'
        ? 'stop'
        : solved
          ? 'ok'
          : 'plain';
    const from: V3 = [FIGURE_X[giver] + 0.05, 0.5, FIGURE_Z];
    const to: V3 = [FIGURE_X[receiver] - 0.05, 0.5, FIGURE_Z];
    if (giver !== receiver) {
      solids.push(
        ...rope(from, to, -0.24, 0.022, toneColor(tone), 9).map((part) => ({
          ...part,
          glow: 0.8,
        })),
        ...token3(data.promise.object, [(from[0] + to[0]) / 2, 0.8, FIGURE_Z]),
      );
    } else
      solids.push(
        ...token3(data.promise.object, [FIGURE_X[giver], 0.7, FIGURE_Z]),
      );
  }

  /* The archive cabinet and the lightbox magnifier. */
  if (data.mode !== 'lens') {
    const open =
      receiver && isPerson(setup.giver)
        ? {
            person: (data.mode === 'link' && view === 'dispatch'
              ? setup.giver
              : setup.receiver) as Person,
            day: setup.day as Day,
          }
        : null;
    const tone: Tone | null =
      stop === 'receiver' || stop === 'day' || stop === 'camera'
        ? 'stop'
        : solved
          ? 'ok'
          : null;
    solids.push(...cabinet3(data, open, tone));
  } else {
    solids.push(...cabinet3(data, null, null));
  }
  if (data.mode !== 'trace') {
    const focus = (FOCI as readonly string[]).includes(String(setup.focus))
      ? (setup.focus as Focus)
      : 'place';
    const tone: Tone | null =
      stop === 'focus' || stop === 'order' ? 'stop' : solved ? 'ok' : null;
    solids.push(...lens3(focus, setup.order, tone, solved));
  }

  /* The evidence wall above the backdrop, gaining a card with every solve. */
  solids.push(
    box3([0, 1.42, -1.71], [2.3, 0.44, 0.04], '#8a6240', { rough: 0.95 }),
    box3([0, 1.42, -1.725], [2.42, 0.56, 0.02], '#3b2412'),
    box3([0, 1.68, -1.7], [0.9, 0.08, 0.02], '#f7f0e1', { glow: 0.2 }),
  );
  for (let k = cards0(level, solved); k < 9; k += 1)
    solids.push(
      box3(
        [-0.96 + k * 0.24, 1.42 + (k % 2 ? -0.04 : 0.05), -1.688],
        [0.17, 0.12, 0.004],
        '#6e4e33',
        { rough: 1 },
      ),
    );
  const cards = pinned(level, solved);
  for (let k = 0; k < cards; k += 1) {
    const cx = -0.96 + k * 0.24;
    const last = solved && k === cards - 1;
    solids.push(
      box3(
        [cx, 1.42 + (k % 2 ? -0.04 : 0.05), -1.685],
        [0.18, 0.13, 0.006],
        last ? EVIDENCE_TINT[data.evidence] : '#efe3c7',
        {
          turn: [0, 0, (k % 3) - 1],
          glow: last ? 0.5 : 0.1,
        },
      ),
      ball3([cx, 1.47 + (k % 2 ? -0.04 : 0.05), -1.675], 0.035, MISS3, {
        rough: 0.3,
      }),
    );
  }

  /* The solved entry’s evidence card on a small easel. */
  if (solved && !finale)
    solids.push(
      box3([-0.3, 0.17, 0.92], [0.36, 0.26, 0.012], '#f7f0e1', {
        turn: [12, -14, 0],
        glow: 0.2,
      }),
      box3(
        [-0.3, 0.19, 0.93],
        [0.3, 0.16, 0.006],
        EVIDENCE_TINT[data.evidence],
        {
          turn: [12, -14, 0],
          glow: 0.45,
        },
      ),
      stick([-0.32, 0.0, 0.86], [-0.3, 0.28, 0.9], 0.02, '#4a2e19'),
    );
  if (level.id.endsWith('-l6') && !solved)
    solids.push(
      box3([0.75, 0.006, 0.7], [0.2, 0.012, 0.15], '#a89a84', {
        turn: [18, 0],
      }),
    );

  solids.push(...lamp([-2.05, 0, 0.75], 0.5, '#2f6f62'));

  const lamps: Lamp[] = [
    { at: [-2.05, 0.45, 0.75], color: '#ffd9a0', power: 1.9, reach: 2.9 },
    { at: [-0.2, 1.7, -0.4], color: '#fff2dc', power: 3.2, reach: 4 },
    { at: [CAB_X, 1.1, 1.1], color: '#ffe3b8', power: 1.1, reach: 2.4 },
  ];
  if (solved)
    lamps.push({
      at: finale ? [-0.55, 0.7, -0.4] : [-0.3, 0.6, 1.2],
      color: '#d8ffe6',
      power: 1.4,
      reach: 1.8,
    });
  return {
    solids,
    focus: [0.05, 0.28, -0.35],
    distance: 3.9,
    sky: '#3f5d6b',
    horizon: '#c9a77c',
    lighting: 'stage',
    shadowSpan: 3.4,
    sun: [1.8, 4.2, 3.2],
    lamps,
  };
}
