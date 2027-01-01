import { deepen } from '../contrast';
import type { ReactNode } from 'react';
import {
  DAYS,
  FREQS,
  FREQ_PHRASE,
  MANNERS,
  MANNER_PHRASE,
  TIMES,
  TIME_PHRASE,
  WEEK,
  failingField,
  performance,
  rainData,
  wanted,
  week,
  type Day,
  type Field,
  type Freq,
  type Manner,
  type Performance,
  type RainData,
  type Time,
} from '@studytomy/game-engine/paper-rainmakers';
import type { Lamp, Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { place, rope, stick, triangle, type V3 } from './grade7-props';

/*
 * The Paper Rainmakers: an accordion-folded paper roof seen side on, with the
 * stage direction pinned above it. Every picture here is original line art.
 */

/* ---------- palette ---------- */
const ink = '#2b2140';
const paper = '#fffaf0';
const fold = '#efdfbd';
const crease = '#cdb48a';
const muted = '#6f5f45';
const pipGreen = '#4fa865';
const pipDark = '#2d6f45';
const rillCoral = '#e2674f';
const miss = '#d8432f';
const good = '#2e9a62';
const rain = '#5d9fd6';
const phraseColour: Readonly<Record<Field, string>> = {
  freq: '#b0501c',
  time: '#2c5aa6',
  manner: '#2a8452',
};

interface SkyLook {
  readonly top: string;
  readonly bottom: string;
  readonly disc: string;
  readonly sun: string;
}
const SKY: Readonly<Record<Time, SkyLook>> = {
  dawn: { top: '#f3ae94', bottom: '#fde5c4', disc: '#fde6c7', sun: '#f28c2e' },
  noon: { top: '#79bdea', bottom: '#e0f2fb', disc: '#dcf0fb', sun: '#f6c21c' },
  dusk: { top: '#5b3f88', bottom: '#f08a5a', disc: '#f8c9a8', sun: '#d9452f' },
  night: { top: '#0f1738', bottom: '#33447c', disc: '#26315f', sun: '#fff0a3' },
};

/* ---------- geometry of the week ---------- */
const ROW_X = 64;
const CELL = 58;
const dayX = (day: number) => ROW_X + (day - 1) * CELL + CELL / 2;
const CARD_TOP = 46;
const CARD_H = 48;
const STRIP_Y = 100;
const PLEAT_TOP = 119;
const PLEAT_BOTTOM = 177;

const star = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');

/* ---------- sky signs and drum marks ---------- */

/** The sky sign for a time, drawn in a round badge of radius r. */
function SkySign({
  time,
  x,
  y,
  r = 8,
  faded = false,
}: {
  time: Time;
  x: number;
  y: number;
  r?: number;
  faded?: boolean;
}) {
  const look = SKY[time];
  const k = r / 8;
  const sun = look.sun;
  return (
    <g opacity={faded ? 0.45 : 1}>
      <circle
        cx={x}
        cy={y}
        r={r}
        fill={look.disc}
        stroke={ink}
        strokeWidth={0.9}
      />
      {time === 'dawn' && (
        <g>
          <path
            d={`M${x - 5 * k} ${y + 2.5 * k}a${5 * k} ${5 * k} 0 0 1 ${10 * k} 0z`}
            fill={sun}
          />
          {[-60, -90, -120].map((a) => {
            const rad = (a * Math.PI) / 180;
            return (
              <line
                key={a}
                x1={x + Math.cos(rad) * 6.2 * k}
                y1={y + 2.5 * k + Math.sin(rad) * 6.2 * k}
                x2={x + Math.cos(rad) * 7.6 * k}
                y2={y + 2.5 * k + Math.sin(rad) * 7.6 * k}
                stroke={sun}
                strokeWidth={1.3 * k}
                strokeLinecap="round"
              />
            );
          })}
          <line
            x1={x - 6.5 * k}
            x2={x + 6.5 * k}
            y1={y + 2.6 * k}
            y2={y + 2.6 * k}
            stroke={ink}
            strokeWidth={1.1 * k}
          />
        </g>
      )}
      {time === 'noon' && (
        <g>
          <circle cx={x} cy={y - 2.6 * k} r={3.2 * k} fill={sun} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
            const rad = (a * Math.PI) / 180;
            return (
              <line
                key={a}
                x1={x + Math.cos(rad) * 4.3 * k}
                y1={y - 2.6 * k + Math.sin(rad) * 4.3 * k}
                x2={x + Math.cos(rad) * 5.4 * k}
                y2={y - 2.6 * k + Math.sin(rad) * 5.4 * k}
                stroke={sun}
                strokeWidth={1 * k}
                strokeLinecap="round"
              />
            );
          })}
          <line
            x1={x}
            x2={x}
            y1={y + 2.4 * k}
            y2={y + 6 * k}
            stroke={ink}
            strokeWidth={1.2 * k}
          />
          <ellipse
            cx={x + 1.2 * k}
            cy={y + 6.2 * k}
            rx={1.8 * k}
            ry={0.8 * k}
            fill={ink}
            opacity={0.6}
          />
        </g>
      )}
      {time === 'dusk' && (
        <g>
          <path
            d={`M${x - 5 * k} ${y + 1 * k}a${5 * k} ${5 * k} 0 0 1 ${10 * k} 0z`}
            fill={sun}
          />
          <line
            x1={x - 6.5 * k}
            x2={x + 6.5 * k}
            y1={y + 1.1 * k}
            y2={y + 1.1 * k}
            stroke={ink}
            strokeWidth={1.1 * k}
          />
          <path
            d={`M${x - 2.2 * k} ${y + 3.4 * k}l${2.2 * k} ${2.4 * k}l${2.2 * k} ${-2.4 * k}`}
            fill="none"
            stroke={sun}
            strokeWidth={1.2 * k}
            strokeLinecap="round"
          />
        </g>
      )}
      {time === 'night' && (
        <g fill={sun}>
          <polygon points={star(x - 2.4 * k, y - 1.8 * k, 3.2 * k)} />
          <polygon points={star(x + 3.2 * k, y + 2.6 * k, 2.2 * k)} />
          <polygon points={star(x - 2.8 * k, y + 4 * k, 1.4 * k)} />
        </g>
      )}
    </g>
  );
}

/** A drum mark: one small ring, one large ring or three linked rings. */
function Mark({
  manner,
  x,
  y,
  color = ink,
  pencil = false,
  scale = 1,
}: {
  manner: Manner;
  x: number;
  y: number;
  color?: string;
  pencil?: boolean;
  scale?: number;
}) {
  const stroke = pencil ? '#a99a80' : color;
  const dash = pencil ? '1.6 2.4' : undefined;
  if (manner === 'soft')
    return (
      <circle
        cx={x}
        cy={y}
        r={4.6 * scale}
        fill="none"
        stroke={stroke}
        strokeWidth={2.3 * scale}
        strokeDasharray={dash}
      />
    );
  if (manner === 'loud')
    return (
      <g>
        <circle
          cx={x}
          cy={y}
          r={10 * scale}
          fill="none"
          stroke={stroke}
          strokeWidth={3.6 * scale}
          strokeDasharray={dash}
        />
        {!pencil && (
          <circle
            cx={x}
            cy={y}
            r={5.6 * scale}
            fill="none"
            stroke={stroke}
            strokeWidth={0.8 * scale}
            opacity={0.45}
          />
        )}
      </g>
    );
  return (
    <g>
      {[-7, 0, 7].map((dx) => (
        <circle
          key={dx}
          cx={x + dx * scale}
          cy={y}
          r={4.4 * scale}
          fill="none"
          stroke={stroke}
          strokeWidth={2.1 * scale}
          strokeDasharray={dash}
        />
      ))}
    </g>
  );
}

/** A rest sign for a silent day. */
function Rest({
  x,
  y,
  color = muted,
}: {
  x: number;
  y: number;
  color?: string;
}) {
  return (
    <path
      d={`M${x - 6} ${y}h12`}
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
    />
  );
}

/* ---------- the direction banner ---------- */

function Banner({
  p,
  editable,
  pin,
}: {
  p: Performance;
  editable: ReadonlySet<Field>;
  pin: boolean;
}) {
  const id = useSvgId('pr-banner');
  const tone = (field: Field) =>
    editable.has(field) ? phraseColour[field] : '#6d5f4b';
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#f3e6c8" />
        </linearGradient>
      </defs>
      <Shadow dy={3} opacity={0.18}>
        <path d="M14 6h452l-6 13 6 13H14l6-13z" />
      </Shadow>
      <path
        d="M14 6h452l-6 13 6 13H14l6-13z"
        fill={`url(#${id})`}
        stroke={crease}
      />
      {[34, 446].map((x) => (
        <g key={x}>
          <circle cx={x} cy={12} r={3.6} fill="#c2412d" />
          <circle cx={x - 1} cy={11} r={1.2} fill="#ffd9cf" />
        </g>
      ))}
      <text
        x={240}
        y={24}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        fill={ink}
      >
        <tspan fill={tone('freq')}>{FREQ_PHRASE[p.freq]}</tspan>{' '}
        <tspan fill={tone('time')}>{TIME_PHRASE[p.time]}</tspan>, Pip{' '}
        <tspan
          fill={pin ? miss : ink}
          textDecoration={pin ? 'underline' : undefined}
        >
          plays
        </tspan>{' '}
        the drum <tspan fill={tone('manner')}>{MANNER_PHRASE[p.manner]}</tspan>.
      </text>
    </g>
  );
}

/* ---------- the evidence row: cards pegged on a string ---------- */

function Card({
  day,
  x,
  color,
  torn,
  dotted,
  tilt,
}: {
  day: Day;
  x: number;
  color: string;
  torn: boolean;
  dotted: boolean;
  tilt: number;
}) {
  const left = x - 26;
  const y = CARD_TOP;
  return (
    <g transform={`rotate(${tilt} ${x} ${y})`}>
      {torn ? (
        <g>
          <path
            d={`M${left + 4} ${y + 2}l8 6 6-5 7 7 6-6 7 5 8-4v${CARD_H - 10}l-7 5-8-6-6 5-7-6-7 6-7-4z`}
            fill="#f4e7cc"
            stroke={crease}
            strokeDasharray="3 2"
          />
          <text
            x={x}
            y={y + 32}
            textAnchor="middle"
            fontSize={18}
            fontWeight={800}
            fill={muted}
          >
            ?
          </text>
          {dotted && (
            <rect
              x={left}
              y={y}
              width={52}
              height={CARD_H}
              rx={4}
              fill="none"
              stroke={phraseColour.time}
              strokeWidth={2}
              strokeDasharray="2 3"
            />
          )}
        </g>
      ) : (
        <g>
          <rect
            x={left + 1.5}
            y={y + 2.5}
            width={52}
            height={CARD_H}
            rx={4}
            fill="#0b1b28"
            opacity={0.14}
          />
          <rect
            x={left}
            y={y}
            width={52}
            height={CARD_H}
            rx={4}
            fill={paper}
            stroke={crease}
          />
          <path
            d={`M${left + 40} ${y}h12v10z`}
            fill={fold}
            stroke={crease}
            strokeWidth={0.6}
          />
          {day.plays ? (
            <g>
              <SkySign time={day.time} x={x - 15} y={y + 13} r={7} />
              <text
                x={x - 5}
                y={y + 17}
                fontSize={11}
                fontWeight={700}
                fill={ink}
              >
                {day.time}
              </text>
              <Mark manner={day.manner} x={x} y={y + 34} color={color} />
            </g>
          ) : (
            <g>
              <text
                x={x}
                y={y + 17}
                textAnchor="middle"
                fontSize={11}
                fontWeight={700}
                fill={muted}
              >
                quiet
              </text>
              <Rest x={x} y={y + 34} />
            </g>
          )}
        </g>
      )}
      <rect
        x={x - 3}
        y={y - 6}
        width={6}
        height={10}
        rx={1.5}
        fill="#b98a55"
        stroke="#7a5532"
        strokeWidth={0.6}
      />
    </g>
  );
}

function EvidenceRow({
  data,
  level,
  supported,
}: {
  data: RainData;
  level: SceneProps['level'];
  supported: boolean;
}) {
  const shown = data.rill ?? data.note ?? wanted(level);
  const color = data.rill ? rillCoral : '#3c3357';
  return (
    <g>
      <path
        d={`M${ROW_X - 2} 41Q268 47 ${ROW_X + CELL * 7 + 2} 41`}
        fill="none"
        stroke="#8b6f4e"
        strokeWidth={1.4}
      />
      {week(shown).map((day, i) => (
        <Card
          key={day.day}
          day={day}
          x={dayX(day.day)}
          color={color}
          torn={data.torn?.includes(day.day) ?? false}
          dotted={supported && data.act === 'page'}
          tilt={i % 2 ? 1.2 : -1}
        />
      ))}
    </g>
  );
}

/* ---------- the frequency strip and the accordion roof ---------- */

function Strip({
  freq,
  editable,
  onPull,
  stencil,
}: {
  freq: Freq;
  editable: boolean;
  onPull?: () => void;
  stencil: boolean;
}) {
  const id = useSvgId('pr-strip');
  const days = DAYS[freq];
  return (
    <g
      className={onPull ? 'ls-game-touch' : undefined}
      onClick={onPull}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={editable ? '#ffe9b8' : '#efe4cf'} />
          <stop offset="1" stopColor={editable ? '#f6cf86' : '#ddd0b6'} />
        </linearGradient>
      </defs>
      <path
        d={`M${ROW_X} ${STRIP_Y}h${CELL * 7}l-5 8 5 8h${-CELL * 7}l5-8z`}
        fill={`url(#${id})`}
        stroke={editable ? '#c58a2c' : crease}
      />
      {WEEK.map((day) => {
        const on = days.includes(day);
        const x = dayX(day);
        return (
          <g key={day}>
            {day > 1 && (
              <line
                x1={x - CELL / 2}
                x2={x - CELL / 2}
                y1={STRIP_Y + 3}
                y2={STRIP_Y + 13}
                stroke={editable ? '#d9a64f' : crease}
                strokeDasharray="2 2"
              />
            )}
            {on ? (
              <circle cx={x} cy={STRIP_Y + 8} r={7} fill={ink} />
            ) : (
              <circle
                cx={x}
                cy={STRIP_Y + 8}
                r={6.5}
                fill="none"
                stroke={muted}
                strokeWidth={0.8}
                strokeDasharray="2 2"
              />
            )}
            <text
              x={x}
              y={STRIP_Y + 12}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fill={on ? '#fff' : muted}
            >
              {day}
            </text>
          </g>
        );
      })}
      {stencil &&
        [1, 3, 5].map((day) => (
          <g key={day}>
            <rect
              x={dayX(day) - CELL / 2 + 3}
              y={STRIP_Y - 3}
              width={CELL * 2 - 6}
              height={22}
              rx={5}
              fill="none"
              stroke={phraseColour.freq}
              strokeWidth={2}
            />
            <rect
              x={dayX(day + 1) - CELL / 2 + 6}
              y={STRIP_Y}
              width={CELL - 12}
              height={16}
              rx={3}
              fill={phraseColour.freq}
              opacity={0.22}
            />
          </g>
        ))}
    </g>
  );
}

function pleatPath(i: number) {
  const x0 = ROW_X + i * CELL;
  const x1 = x0 + CELL;
  const up = i % 2 === 0;
  const t0 = up ? PLEAT_TOP : PLEAT_TOP + 5;
  const t1 = up ? PLEAT_TOP + 5 : PLEAT_TOP;
  const b0 = up ? PLEAT_BOTTOM : PLEAT_BOTTOM + 4;
  const b1 = up ? PLEAT_BOTTOM + 4 : PLEAT_BOTTOM;
  return `M${x0} ${t0}L${x1} ${t1}L${x1} ${b1}L${x0} ${b0}z`;
}

function Roof({
  p,
  inked,
  flag,
  solved,
  onPlay,
}: {
  p: Performance;
  inked: boolean;
  flag: number | null;
  solved: boolean;
  onPlay?: () => void;
}) {
  const light = useSvgId('pr-pleat-a');
  const dark = useSvgId('pr-pleat-b');
  return (
    <g className={onPlay ? 'ls-game-touch' : undefined} onClick={onPlay}>
      <defs>
        <linearGradient id={light} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fffbf1" />
          <stop offset="1" stopColor="#f6ead0" />
        </linearGradient>
        <linearGradient id={dark} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#e6d3ad" />
          <stop offset="1" stopColor="#f3e5c6" />
        </linearGradient>
      </defs>
      <Shadow dy={5} opacity={0.2}>
        {WEEK.map((d) => (
          <path key={d} d={pleatPath(d - 1)} />
        ))}
      </Shadow>
      {week(p).map((day, i) => {
        const x = dayX(day.day);
        const flagged = flag === day.day;
        return (
          <g key={day.day}>
            <path
              d={pleatPath(i)}
              fill={`url(#${i % 2 === 0 ? light : dark})`}
              stroke={crease}
              strokeWidth={0.8}
            />
            {day.plays ? (
              <g>
                <SkySign
                  time={day.time}
                  x={x - 15}
                  y={PLEAT_TOP + 18}
                  r={8}
                  faded={!inked}
                />
                <text
                  x={x - 4}
                  y={PLEAT_TOP + 22}
                  fontSize={11}
                  fontWeight={700}
                  fill={inked ? ink : muted}
                >
                  {day.time}
                </text>
                <Mark
                  manner={day.manner}
                  x={x}
                  y={PLEAT_TOP + 40}
                  pencil={!inked}
                  color={solved ? pipDark : ink}
                  scale={1.1}
                />
              </g>
            ) : (
              <g opacity={inked ? 1 : 0.7}>
                <text
                  x={x}
                  y={PLEAT_TOP + 22}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  fill={muted}
                >
                  quiet
                </text>
                <Rest x={x} y={PLEAT_TOP + 40} />
              </g>
            )}
            {flagged && (
              <g>
                <path
                  d={pleatPath(i)}
                  fill={miss}
                  fillOpacity={0.1}
                  stroke={miss}
                  strokeWidth={2.6}
                  strokeDasharray="5 3"
                />
                <circle cx={x + 20} cy={PLEAT_BOTTOM - 6} r={6.5} fill={miss} />
                <path
                  d={`M${x + 17.5} ${PLEAT_BOTTOM - 8.5}l5 5m0-5l-5 5`}
                  stroke="#fff"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              </g>
            )}
            {solved && day.plays && (
              <g>
                <circle cx={x + 20} cy={PLEAT_BOTTOM - 6} r={6.5} fill={good} />
                <path
                  d={`M${x + 17} ${PLEAT_BOTTOM - 6}l2.4 2.4 4.2-4.6`}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ---------- characters ---------- */

/** Pip, a folded paper tree frog, at a drum. The rings show the practice motion. */
function Pip({
  manner,
  x,
  y,
  onTap,
  happy,
}: {
  manner: Manner;
  x: number;
  y: number;
  onTap?: () => void;
  happy: boolean;
}) {
  const drum = useSvgId('pr-drum');
  return (
    <g className={onTap ? 'ls-game-touch' : undefined} onClick={onTap}>
      <defs>
        <linearGradient id={drum} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#a8382a" />
          <stop offset="0.5" stopColor="#d65a3c" />
          <stop offset="1" stopColor="#8f2d22" />
        </linearGradient>
      </defs>
      <ellipse
        cx={x + 6}
        cy={y + 34}
        rx={36}
        ry={4}
        fill="#0b1b28"
        opacity={0.18}
      />
      {/* drum */}
      <rect
        x={x + 12}
        y={y + 12}
        width={30}
        height={20}
        fill={`url(#${drum})`}
      />
      <path
        d={`M${x + 12} ${y + 14}l7.5 16 7.5-16 7.5 16 7.5-16`}
        fill="none"
        stroke="#f6dfa4"
        strokeWidth={1.2}
      />
      <ellipse cx={x + 27} cy={y + 32} rx={15} ry={4} fill="#7a2419" />
      <ellipse
        cx={x + 27}
        cy={y + 12}
        rx={15}
        ry={4.5}
        fill="#f8ecd2"
        stroke="#7a2419"
        strokeWidth={1.2}
      />
      {/* practice rings above the drum head */}
      {manner === 'soft' && (
        <ellipse
          cx={x + 27}
          cy={y + 5}
          rx={6}
          ry={2.4}
          fill="none"
          stroke={phraseColour.manner}
          strokeWidth={1.8}
        />
      )}
      {manner === 'loud' && (
        <ellipse
          cx={x + 27}
          cy={y + 2}
          rx={17}
          ry={5.4}
          fill="none"
          stroke={phraseColour.manner}
          strokeWidth={3}
        />
      )}
      {manner === 'roll' &&
        [-8, 0, 8].map((dx) => (
          <ellipse
            key={dx}
            cx={x + 27 + dx}
            cy={y + 4}
            rx={5}
            ry={2.2}
            fill="none"
            stroke={phraseColour.manner}
            strokeWidth={1.6}
          />
        ))}
      {/* frog body: folded paper facets */}
      <path
        d={`M${x - 24} ${y + 32}l8-20 14-6 10 8 6 18z`}
        fill={pipGreen}
        stroke={pipDark}
        strokeWidth={1}
      />
      <path
        d={`M${x - 16} ${y + 12}l14-6 10 8-12 4z`}
        fill="#7cc88a"
        stroke={pipDark}
        strokeWidth={0.8}
      />
      <path
        d={`M${x - 24} ${y + 32}l10-8 10 8z`}
        fill="#3e8d55"
        stroke={pipDark}
        strokeWidth={0.8}
      />
      {/* head and eyes */}
      <path
        d={`M${x - 20} ${y + 8}q2-14 14-14t14 12z`}
        fill={pipGreen}
        stroke={pipDark}
        strokeWidth={1}
      />
      {[-12, 0].map((dx) => (
        <g key={dx}>
          <circle
            cx={x + dx}
            cy={y - 6}
            r={5}
            fill="#fff"
            stroke={pipDark}
            strokeWidth={1}
          />
          <circle cx={x + dx + 1} cy={y - 5.5} r={2.3} fill={ink} />
        </g>
      ))}
      <path
        d={happy ? `M${x - 13} ${y + 3}q7 6 13 0` : `M${x - 12} ${y + 4}h11`}
        fill="none"
        stroke={pipDark}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      {/* drumstick arm */}
      <path
        d={`M${x - 2} ${y + 16}l14-8`}
        stroke={pipDark}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <line
        x1={x + 10}
        y1={y + 9}
        x2={x + 24}
        y2={y + 2}
        stroke="#7a5532"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <circle
        cx={x + 24.5}
        cy={y + 1.5}
        r={2.4}
        fill="#f2dcae"
        stroke="#7a5532"
      />
    </g>
  );
}

/** Rill, a long-legged paper bird. */
function Rill({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-3 0l-3 20M3 0l4 20" stroke="#8a4b3a" strokeWidth={1.6} />
      <path d="M-9 20h6M4 20h6" stroke="#8a4b3a" strokeWidth={1.4} />
      <path d="M-12 -4l12-10 14 6-10 9z" fill={rillCoral} stroke="#9b3a28" />
      <path
        d="M-12 -4l12-10 2 8z"
        fill="#f29a84"
        stroke="#9b3a28"
        strokeWidth={0.7}
      />
      <path
        d="M8 -9l4-14"
        stroke="#9b3a28"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <circle cx={13} cy={-25} r={4.6} fill={rillCoral} stroke="#9b3a28" />
      <circle cx={14.5} cy={-26} r={1.2} fill={ink} />
      <path d="M17 -26l7 1.5-7 1.5z" fill="#f2b33c" />
    </g>
  );
}

/* ---------- the town and its props ---------- */

function Town({ time }: { time: Time }) {
  const back =
    time === 'night' ? '#3e4a78' : time === 'dusk' ? '#9a6a8e' : '#d9b98c';
  const front =
    time === 'night' ? '#55608f' : time === 'dusk' ? '#b77f7a' : '#e8caa0';
  const roof = time === 'night' ? '#6c4c64' : '#c46a43';
  const window = time === 'night' || time === 'dusk' ? '#ffd76a' : '#7a6a58';
  const houses = [
    [4, 30, 22],
    [38, 26, 30],
    [70, 34, 18],
    [108, 28, 26],
    [140, 36, 20],
    [182, 30, 28],
    [216, 26, 22],
    [246, 38, 30],
    [288, 28, 20],
    [320, 34, 26],
    [358, 30, 18],
    [392, 28, 28],
    [424, 34, 22],
    [458, 26, 26],
  ] as const;
  return (
    <g>
      <path
        d="M0 228l18-10 20 8 26-14 24 10 30-12 26 12 28-10 30 12 26-8 28 10 30-12 28 10 26-8 30 12 26-10 30 10 28-8 26 8v34H0z"
        fill={back}
        opacity={0.75}
      />
      {houses.map(([x, w, h], i) => (
        <g key={x}>
          <rect x={x} y={260 - h} width={w} height={h} fill={front} />
          <path
            d={`M${x - 3} ${260 - h}l${w / 2 + 3} ${-10 - (i % 3) * 3}l${w / 2 + 3} ${10 + (i % 3) * 3}z`}
            fill={roof}
            opacity={0.9}
          />
          <rect
            x={x + w / 2 - 3}
            y={260 - h + 6}
            width={6}
            height={7}
            fill={window}
            opacity={0.85}
          />
        </g>
      ))}
    </g>
  );
}

function Water({ x0, x1, y }: { x0: number; x1: number; y: number }) {
  const id = useSvgId('pr-water');
  const waves = [];
  for (let x = x0 + 6; x < x1 - 10; x += 22)
    waves.push(
      <path
        key={x}
        d={`M${x} ${y + 9 + ((x / 22) % 2) * 6}q4-3 8 0t8 0`}
        fill="none"
        stroke="#e4f3fb"
        strokeWidth={1.2}
        opacity={0.8}
      />,
    );
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8cc3e6" />
          <stop offset="1" stopColor="#3f7fb3" />
        </linearGradient>
      </defs>
      <rect
        x={x0}
        y={y}
        width={x1 - x0}
        height={260 - y}
        fill={`url(#${id})`}
      />
      <path d={`M${x0} ${y + 0.5}H${x1}`} stroke="#d9eef9" strokeWidth={1.4} />
      {waves}
    </g>
  );
}

/** A stone quay seen from the front: a pale top and a brick face. */
function Quay({ x0, x1, y }: { x0: number; x1: number; y: number }) {
  const bricks = [];
  for (let row = 0; row < 3; row += 1)
    for (let x = x0 + (row % 2) * 9; x < x1; x += 18)
      bricks.push(
        <rect
          key={`${row}-${x}`}
          x={x + 1}
          y={y + 7 + row * 8}
          width={Math.min(16, x1 - x - 1)}
          height={6.5}
          rx={1}
          fill={row % 2 ? '#c9ab84' : '#d4b892'}
        />,
      );
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={260 - y} fill="#8b6d49" />
      <rect x={x0} y={y} width={x1 - x0} height={6} fill="#ead7b5" />
      {bricks}
    </g>
  );
}

function Cup({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <g transform={`rotate(${angle} ${x} ${angle > 90 ? y + 7 : y})`}>
      <line x1={x} y1={y - 8} x2={x} y2={y} stroke="#8b6f4e" strokeWidth={1} />
      <path
        d={`M${x - 8} ${y}h16l-3.5 16h-9z`}
        fill="#fdf6e6"
        stroke={crease}
        strokeWidth={1}
      />
      <path d={`M${x - 7} ${y + 4}h14`} stroke="#e7a450" strokeWidth={1.8} />
      <path d={`M${x - 5.6} ${y + 9}h11`} stroke="#5d9fd6" strokeWidth={1.2} />
    </g>
  );
}

function Drops({ area }: { area: readonly [number, number, number, number] }) {
  const [x, y, w, h] = area;
  return (
    <g>
      {Array.from({ length: 16 }, (_, i) => {
        const px = x + ((0.37 + i * 0.6180339) % 1) * w;
        const py = y + ((0.21 + i * 0.4142) % 1) * h;
        return (
          <path
            key={i}
            d={`M${px.toFixed(1)} ${py.toFixed(1)}l-2.4 4.8a2.8 2.8 0 1 0 4.8 0z`}
            fill={rain}
            stroke="#2f6fa6"
            strokeWidth={0.6}
            opacity={0.85}
          />
        );
      })}
    </g>
  );
}

function Cloud({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path
        d={`M${x - 24} ${y + 6}q-2-10 10-10q4-9 14-5q9-5 16 3q11 0 9 12z`}
        fill="#ffffff"
        stroke="#9fb6ca"
      />
      <path d={`M${x - 14} ${y + 1}q8-4 14 0`} stroke="#d6e2ec" fill="none" />
    </g>
  );
}

function Boat({ x, y, afloat }: { x: number; y: number; afloat: boolean }) {
  return (
    <g>
      <path
        d={`M${x - 12} ${y}h24l-6 7h-12z`}
        fill={afloat ? '#fffaf0' : '#ece0c6'}
        stroke={afloat ? '#2f6fa6' : crease}
      />
      <path
        d={`M${x - 1} ${y}v-13l10 11z`}
        fill={afloat ? '#fdf1d8' : '#e2d4b6'}
        stroke={afloat ? '#2f6fa6' : crease}
      />
    </g>
  );
}

function Stall({ x, open }: { x: number; open: boolean }) {
  if (!open)
    return (
      <g>
        <rect
          x={x}
          y={229}
          width={26}
          height={7}
          rx={2}
          fill="#ece0c6"
          stroke={crease}
        />
        <path d={`M${x + 3} 232h20`} stroke="#d8503b" strokeDasharray="3 2" />
      </g>
    );
  return (
    <g>
      <path
        d={`M${x + 2} 236v-18M${x + 24} 236v-18`}
        stroke="#7a5532"
        strokeWidth={1.8}
      />
      <rect
        x={x}
        y={226}
        width={26}
        height={10}
        fill="#c99b6a"
        stroke="#8d6a43"
      />
      <circle cx={x + 7} cy={225} r={2.6} fill="#f2a33c" />
      <circle cx={x + 13} cy={225} r={2.6} fill="#e0503b" />
      <circle cx={x + 19} cy={225} r={2.6} fill="#8cc152" />
      <path d={`M${x - 3} 219l3-9h26l3 9z`} fill="#fbf3e6" stroke="#9c3c2d" />
      {[0, 1, 2].map((k) => (
        <path
          key={k}
          d={`M${x + 2 + k * 9} 210h4.5l1 9h-5.5z`}
          fill="#d8503b"
        />
      ))}
    </g>
  );
}

function Props({
  data,
  p,
  solved,
  tested,
}: {
  data: RainData;
  p: Performance;
  solved: boolean;
  tested: boolean;
}) {
  const id = useSvgId('pr-prop');
  switch (data.act) {
    case 'cups': {
      const angle = solved ? 26 : tested && p.manner === 'loud' ? 180 : 0;
      return (
        <g>
          <path
            d="M100 214Q250 222 400 214"
            fill="none"
            stroke="#8b6f4e"
            strokeWidth={1.2}
          />
          {WEEK.map((d) => (
            <Cup
              key={d}
              x={110 + (d - 1) * 47}
              y={220 + Math.sin(d) * 1.5}
              angle={angle}
            />
          ))}
        </g>
      );
    }
    case 'stones':
      return (
        <g>
          <Water x0={96} x1={404} y={232} />
          {WEEK.map((d) => {
            const x = 112 + (d - 1) * 46;
            if (d % 2 === 0)
              return (
                <path
                  key={d}
                  d={`M${x - 9} 247q4.5-2.5 9 0t9 0`}
                  stroke="#d7ecf8"
                  fill="none"
                />
              );
            const y = solved ? 236 : 243;
            return (
              <g key={d}>
                {solved && (
                  <ellipse
                    cx={x}
                    cy={246}
                    rx={24}
                    ry={4.5}
                    fill="none"
                    stroke="#e8f4fb"
                    strokeWidth={1.2}
                  />
                )}
                <ellipse
                  cx={x}
                  cy={y + 3}
                  rx={16}
                  ry={5}
                  fill="#5f574c"
                  opacity={0.5}
                />
                <ellipse
                  cx={x}
                  cy={y}
                  rx={16}
                  ry={6}
                  fill="#aaa297"
                  stroke="#6f675d"
                />
                <ellipse cx={x - 4} cy={y - 2} rx={6} ry={1.8} fill="#cfc8bd" />
                <SkySign time="dusk" x={x + 10} y={y - 9} r={5} />
              </g>
            );
          })}
        </g>
      );
    case 'canopy':
      return (
        <g>
          <defs>
            <linearGradient id={id} x1="0" x2="1">
              <stop offset="0" stopColor="#a8701f" />
              <stop offset="0.45" stopColor="#f6d77e" />
              <stop offset="1" stopColor="#9a6518" />
            </linearGradient>
          </defs>
          <path
            d="M180 260v-34M320 260v-34"
            stroke="#6c4f2f"
            strokeWidth={3.5}
          />
          <path
            d="M164 232l16-22h140l16 22z"
            fill={`url(#${id})`}
            stroke="#7a5420"
          />
          <path d="M164 232h172v4H164z" fill="#7a5420" />
          {[-16, 0, 16].map((dx) =>
            solved ? (
              <path
                key={dx}
                d={`M${250 + dx - 7} 214l7-14 7 14z`}
                fill="#f6d98a"
                stroke="#7a5420"
              />
            ) : (
              <circle
                key={dx}
                cx={250 + dx}
                cy={221}
                r={7}
                fill="#c08a33"
                stroke="#7a5420"
                strokeWidth={1.6}
              />
            ),
          )}
          <SkySign time="noon" x={350} y={218} r={8} />
        </g>
      );
    case 'alley':
      return (
        <g>
          <path d="M140 260l44-44h132l44 44z" fill="#cdb89a" stroke="#8c7558" />
          <path d="M184 216v-14h132v14" fill="#bfa27c" stroke="#8c7558" />
          {[0, 1, 2].map((i) => {
            const x = 196 + i * 54;
            return (
              <g key={i}>
                <ellipse cx={x} cy={240} rx={13} ry={8} fill="#6d5a45" />
                <polygon points={star(x, 240, 6)} fill="#f8eed8" />
                <text
                  x={x}
                  y={256}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  fill={ink}
                >
                  {[1, 4, 7][i]}
                </text>
                {solved && (
                  <g>
                    <line x1={x} y1={202} x2={x} y2={214} stroke="#7a5532" />
                    <ellipse
                      cx={x}
                      cy={218}
                      rx={5}
                      ry={6}
                      fill="#ffd76a"
                      stroke="#b98a2c"
                    />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      );
    case 'canal':
      return (
        <g>
          <Quay x0={96} x1={206} y={232} />
          <Quay x0={294} x1={404} y={232} />
          <Water x0={206} x1={294} y={236} />
          <Rill x={124} y={212} s={0.8} />
          <circle
            cx={222}
            cy={246}
            r={4.5}
            fill="none"
            stroke={rillCoral}
            strokeWidth={2.2}
          />
          <circle
            cx={276}
            cy={246}
            r={9}
            fill="none"
            stroke={ink}
            strokeWidth={3}
          />
          {solved && <Boat x={250} y={244} afloat />}
        </g>
      );
    case 'awning':
      return (
        <g>
          <rect
            x={192}
            y={216}
            width={116}
            height={44}
            fill="#e8d2ae"
            stroke="#9c7f58"
          />
          <rect x={232} y={232} width={36} height={28} fill="#7a5532" />
          <rect
            x={202}
            y={232}
            width={22}
            height={16}
            fill="#a9cfe3"
            stroke="#7a5532"
          />
          <rect
            x={276}
            y={232}
            width={22}
            height={16}
            fill="#a9cfe3"
            stroke="#7a5532"
          />
          {solved ? (
            <g>
              <path
                d="M186 216h128l-10 16h-108z"
                fill="#fbf3e6"
                stroke="#9c3c2d"
              />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path
                  key={i}
                  d={`M${194 + i * 20} 216h10l-1.6 16h-10z`}
                  fill="#d8503b"
                />
              ))}
            </g>
          ) : (
            <rect
              x={188}
              y={210}
              width={124}
              height={9}
              rx={4.5}
              fill="#d8503b"
              stroke="#9c3c2d"
            />
          )}
        </g>
      );
    case 'page':
      return (
        <g>
          <path
            d={
              solved
                ? 'M160 212h180v46H160z'
                : 'M160 212h146l6 7-6 6 7 7-7 6 6 7-6 7 4 8H160z'
            }
            fill="#fbf2dc"
            stroke={crease}
          />
          {[0, 1, 2, 3].map((i) => (
            <line
              key={i}
              x1={172}
              x2={solved ? 328 : 296}
              y1={224 + i * 9}
              y2={224 + i * 9}
              stroke="#e0cfae"
            />
          ))}
          {[3, 5, 7].map((d, i) => (
            <Mark key={d} manner="roll" x={196 + i * 40} y={238} scale={0.7} />
          ))}
          {solved && (
            <g>
              <path
                d="M312 212v46"
                stroke={good}
                strokeWidth={1.6}
                strokeDasharray="3 3"
              />
              <Mark manner="roll" x={176} y={238} scale={0.7} color={good} />
            </g>
          )}
        </g>
      );
    case 'banks': {
      const market = solved && p.time === 'dawn';
      const boats = solved && p.time === 'dusk';
      return (
        <g>
          <Quay x0={96} x1={212} y={236} />
          <Quay x0={288} x1={404} y={236} />
          <Water x0={212} x1={288} y={238} />
          {[0, 1, 2].map((i) =>
            boats ? (
              <Boat key={i} x={226 + i * 24} y={248} afloat />
            ) : (
              <Boat key={i} x={118 + i * 32} y={230} afloat={false} />
            ),
          )}
          {[0, 1, 2].map((i) => (
            <Stall key={i} x={300 + i * 34} open={market} />
          ))}
          {/* The mismatch note covers this strip, so the signs step aside. */}
          {(solved || !tested) && (
            <>
              <text
                x={102}
                y={256}
                fontSize={11}
                fontWeight={800}
                fill="#fffaf0"
                stroke="#5d452b"
                strokeWidth={3}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                west
              </text>
              <text
                x={398}
                y={256}
                fontSize={11}
                fontWeight={800}
                fill="#fffaf0"
                stroke="#5d452b"
                strokeWidth={3}
                strokeLinejoin="round"
                paintOrder="stroke"
                textAnchor="end"
              >
                east
              </text>
            </>
          )}
        </g>
      );
    }
    case 'lighthouse':
      return (
        <g>
          <Water x0={96} x1={404} y={240} />
          <path d="M222 252l10-12h36l10 12z" fill="#8c8375" stroke="#5f574c" />
          <path d="M238 242l4-34h16l4 34z" fill="#f4efe4" stroke="#8c7a5e" />
          <path d="M240 232h20M241 220h18" stroke="#d8503b" strokeWidth={4} />
          <path d="M236 208h28l-4-4h-20z" fill="#2b2140" />
          <rect
            x={241}
            y={196}
            width={18}
            height={8}
            fill={solved ? '#ffe27a' : '#46506e'}
            stroke={ink}
          />
          {solved && (
            <path
              d="M259 200l64-12v24zM241 200l-64-12v24z"
              fill="#ffe27a"
              opacity={0.55}
            />
          )}
        </g>
      );
    case 'bakery':
      return (
        <g>
          <path d="M112 232h276v28H112z" fill="#c99b6a" stroke="#8d6a43" />
          <rect x={108} y={228} width={284} height={6} rx={2} fill="#a8744a" />
          {WEEK.map((d) => {
            const x = 132 + (d - 1) * 39;
            return (
              <g key={d}>
                <rect
                  x={x - 15}
                  y={224}
                  width={30}
                  height={5}
                  rx={1.5}
                  fill="#cfd3d8"
                  stroke="#8a9097"
                />
                {solved && (
                  <g>
                    <ellipse
                      cx={x}
                      cy={219}
                      rx={11}
                      ry={5.5}
                      fill="#d89a4f"
                      stroke="#9c6530"
                    />
                    <path
                      d={`M${x - 5} 217l3 3M${x} 216l3 3M${x + 5} 217l-3 3`}
                      stroke="#f4d29e"
                    />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      );
    case 'bells':
      return (
        <g>
          <rect x={110} y={206} width={280} height={5} rx={2} fill="#7a5532" />
          {WEEK.map((d) => {
            const x = 130 + (d - 1) * 40;
            const swing = solved ? (d % 2 ? 14 : -14) : 0;
            return (
              <g key={d} transform={`rotate(${swing} ${x} 211)`}>
                <line x1={x} y1={211} x2={x} y2={218} stroke="#7a5532" />
                <path
                  d={`M${x - 10} 238q0-20 10-20t10 20z`}
                  fill="#e6b84a"
                  stroke="#9a7420"
                />
                <path
                  d={`M${x - 5} 236q0-12 4-14`}
                  stroke="#f6dc8a"
                  fill="none"
                />
                <circle cx={x} cy={240} r={2.4} fill="#9a7420" />
              </g>
            );
          })}
        </g>
      );
    case 'parade':
      return (
        <g>
          <path d="M132 260l40-24h156l40 24z" fill="#c46a43" stroke="#8d4a2c" />
          <path d="M172 236h156" stroke="#e08b62" strokeWidth={2} />
          <Rill x={330} y={236} s={0.62} />
          {solved && p.manner === 'loud' && (
            <g>
              <path d="M196 230q54-38 108 0z" fill="#5d9fd6" stroke="#2f6fa6" />
              <path
                d="M223 230q27-30 27-30t27 30"
                fill="none"
                stroke="#2f6fa6"
              />
              <path d="M250 230v26" stroke="#7a5532" strokeWidth={2.2} />
            </g>
          )}
          {solved && p.manner === 'roll' && (
            <g>
              <path
                d="M220 252v-38M250 252v-42M280 252v-38"
                stroke="#7a5532"
                strokeWidth={1.8}
              />
              <path
                d="M220 214l20 6-20 6zM250 210l20 6-20 6zM280 214l20 6-20 6z"
                fill="#d8503b"
              />
            </g>
          )}
        </g>
      );
  }
}

/* ---------- support views (alternate representation) ---------- */

function SupportCard({ children }: { children: ReactNode }) {
  return (
    <g>
      <Shadow dy={3} opacity={0.2}>
        <rect x={110} y={194} width={280} height={62} rx={8} />
      </Shadow>
      <rect
        x={110}
        y={194}
        width={280}
        height={62}
        rx={8}
        fill="#fffdf7"
        stroke={phraseColour.time}
        strokeWidth={1.6}
      />
      {children}
    </g>
  );
}

function MiniWeek({
  days,
  y,
  render,
}: {
  days: readonly number[];
  y: number;
  render?: (day: number, x: number) => ReactNode;
}) {
  return (
    <g>
      {WEEK.map((d) => {
        const x = 136 + (d - 1) * 38;
        return (
          <g key={d}>
            <rect
              x={x - 15}
              y={y - 11}
              width={30}
              height={22}
              rx={4}
              fill={days.includes(d) ? '#fff2d6' : '#f2eee6'}
              stroke={crease}
            />
            {render?.(d, x)}
          </g>
        );
      })}
    </g>
  );
}

function Support({
  data,
  p,
  want,
}: {
  data: RainData;
  p: Performance;
  want: Performance;
}) {
  switch (data.act) {
    case 'cups':
      return (
        <SupportCard>
          <circle
            cx={160}
            cy={222}
            r={14}
            fill="#fff"
            stroke={ink}
            strokeWidth={1.5}
          />
          <path
            d="M160 212v10l7 4"
            stroke={ink}
            strokeWidth={1.8}
            fill="none"
            strokeLinecap="round"
          />
          <text
            x={160}
            y={250}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill={phraseColour.time}
          >
            When?
          </text>
          <SkySign time={p.time} x={198} y={222} r={10} />
          <path d="M250 202v48" stroke={crease} strokeDasharray="3 3" />
          <path
            d="M300 230q-6-14 2-20l2 8 2-12 3 12 2-10 2 12q6 4 2 12z"
            fill="#f2d2b0"
            stroke={ink}
            strokeWidth={1.2}
          />
          <text
            x={306}
            y={250}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill={phraseColour.manner}
          >
            How?
          </text>
          <Mark manner={p.manner} x={350} y={222} color={phraseColour.manner} />
        </SupportCard>
      );
    case 'stones':
      return (
        <SupportCard>
          <MiniWeek
            days={[1, 3, 5, 7]}
            y={216}
            render={(d, x) => (
              <text
                x={x}
                y={220}
                textAnchor="middle"
                fontSize={11}
                fontWeight={700}
                fill={d % 2 ? phraseColour.freq : muted}
              >
                {d % 2 ? 'play' : 'rest'}
              </text>
            )}
          />
          <text
            x={250}
            y={248}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill={ink}
          >
            play, rest, play, rest…
          </text>
        </SupportCard>
      );
    case 'canopy':
    case 'lighthouse':
      return (
        <SupportCard>
          <circle
            cx={200}
            cy={225}
            r={24}
            fill="#fff"
            stroke={ink}
            strokeWidth={2}
          />
          <path
            d="M217 242l14 12"
            stroke={ink}
            strokeWidth={4}
            strokeLinecap="round"
          />
          {data.act === 'canopy' ? (
            <g>
              <rect
                x={181}
                y={215}
                width={38}
                height={20}
                rx={10}
                fill="none"
                stroke={phraseColour.time}
                strokeDasharray="3 2"
              />
              <Mark manner="roll" x={200} y={225} />
            </g>
          ) : (
            <Mark manner="loud" x={200} y={225} />
          )}
          <text
            x={300}
            y={222}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill={ink}
          >
            {data.act === 'canopy' ? 'One visit,' : 'One window,'}
          </text>
          <text
            x={300}
            y={238}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill={ink}
          >
            {data.act === 'canopy' ? 'three linked dents' : 'one large ring'}
          </text>
        </SupportCard>
      );
    case 'alley':
      return (
        <SupportCard>
          <MiniWeek
            days={[1, 4, 7]}
            y={230}
            render={(d, x) =>
              [1, 4, 7].includes(d) ? (
                <polygon points={star(x, 230, 6)} fill={ink} />
              ) : null
            }
          />
          {[
            [1, 4],
            [4, 7],
          ].map(([a, b]) => (
            <g key={a}>
              <path
                d={`M${136 + (a - 1) * 38} 214v-6h${(b - a) * 38}v6`}
                fill="none"
                stroke={phraseColour.freq}
                strokeWidth={1.8}
              />
              <text
                x={136 + ((a + b) / 2 - 1) * 38}
                y={205}
                textAnchor="middle"
                fontSize={11}
                fontWeight={700}
                fill={phraseColour.freq}
              >
                3 days
              </text>
            </g>
          ))}
        </SupportCard>
      );
    case 'canal':
    case 'bells':
      return (
        <SupportCard>
          <text
            x={124}
            y={216}
            fontSize={11}
            fontWeight={700}
            fill={deepen(rillCoral, '#fde4dc')}
          >
            Rill
          </text>
          <text x={124} y={244} fontSize={11} fontWeight={700} fill={ink}>
            Pip
          </text>
          <SkySign time={data.rill?.time ?? 'noon'} x={190} y={212} r={9} />
          <Mark
            manner={data.rill?.manner ?? 'soft'}
            x={216}
            y={212}
            color={rillCoral}
          />
          <SkySign time={want.time} x={300} y={240} r={9} />
          <path
            d="M204 222Q250 236 286 238"
            fill="none"
            stroke={phraseColour.time}
            strokeWidth={2}
          />
          <path d="M282 232l8 6-9 4z" fill={phraseColour.time} />
          <text
            x={320}
            y={214}
            fontSize={11}
            fontWeight={700}
            fill={phraseColour.time}
          >
            one sky later
          </text>
        </SupportCard>
      );
    case 'awning':
      return (
        <SupportCard>
          <rect
            x={120}
            y={210}
            width={70}
            height={20}
            rx={4}
            fill="none"
            stroke={phraseColour.time}
            strokeWidth={1.8}
            strokeDasharray="4 2"
          />
          <text
            x={155}
            y={224}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill={phraseColour.time}
          >
            when?
          </text>
          <text x={196} y={224} fontSize={12} fontWeight={700} fill={ink}>
            Pip
          </text>
          <rect
            x={224}
            y={209}
            width={42}
            height={22}
            rx={4}
            fill="#ffe6df"
            stroke={miss}
            strokeWidth={1.6}
          />
          <circle cx={245} cy={207} r={3.5} fill={miss} />
          <text
            x={245}
            y={224}
            textAnchor="middle"
            fontSize={12}
            fontWeight={800}
            fill={deepen(miss, '#ffe6df')}
          >
            plays
          </text>
          <text x={272} y={224} fontSize={12} fontWeight={700} fill={ink}>
            the drum
          </text>
          <rect
            x={330}
            y={210}
            width={52}
            height={20}
            rx={4}
            fill="none"
            stroke={phraseColour.manner}
            strokeWidth={1.8}
            strokeDasharray="4 2"
          />
          <text
            x={356}
            y={224}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill={phraseColour.manner}
          >
            how?
          </text>
          <text
            x={250}
            y={248}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill={muted}
          >
            The verb stays. Two phrases change.
          </text>
        </SupportCard>
      );
    case 'page':
      return (
        <SupportCard>
          <rect
            x={126}
            y={204}
            width={40}
            height={40}
            rx={4}
            fill="none"
            stroke={phraseColour.time}
            strokeWidth={2}
            strokeDasharray="2 3"
          />
          <text
            x={146}
            y={229}
            textAnchor="middle"
            fontSize={14}
            fontWeight={800}
            fill={phraseColour.time}
          >
            1
          </text>
          <text
            x={270}
            y={222}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill={ink}
          >
            The week starts on day 1.
          </text>
          <text
            x={270}
            y={238}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill={ink}
          >
            Count back from day 3.
          </text>
        </SupportCard>
      );
    case 'banks':
      return (
        <SupportCard>
          {(['dawn', 'noon', 'dusk'] as const).map((t, i) => (
            <g key={t}>
              <rect
                x={160 + i * 64}
                y={202}
                width={52}
                height={46}
                rx={5}
                fill={t === 'noon' ? '#fde4dc' : '#eef5ff'}
                stroke={t === 'noon' ? rillCoral : phraseColour.time}
                strokeWidth={1.6}
                strokeDasharray={t === 'noon' ? undefined : '4 2'}
              />
              <SkySign time={t} x={186 + i * 64} y={218} r={9} />
              <text
                x={186 + i * 64}
                y={242}
                textAnchor="middle"
                fontSize={11}
                fontWeight={700}
                fill={
                  t === 'noon'
                    ? deepen(rillCoral, '#fde4dc')
                    : phraseColour.time
                }
              >
                {t === 'noon' ? 'Rill' : t}
              </text>
            </g>
          ))}
        </SupportCard>
      );
    case 'bakery':
      return (
        <SupportCard>
          <MiniWeek
            days={[1, 2, 3, 4, 5, 6, 7]}
            y={222}
            render={(_, x) => <SkySign time="dawn" x={x} y={222} r={8} />}
          />
          <text
            x={250}
            y={250}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill={ink}
          >
            seven trays, seven sunrises
          </text>
        </SupportCard>
      );
    case 'parade':
      return (
        <SupportCard>
          {MANNERS.map((m, i) => (
            <g key={m}>
              <Mark
                manner={m}
                x={170 + i * 80}
                y={218}
                color={m === 'soft' ? rillCoral : ink}
              />
              <text
                x={170 + i * 80}
                y={246}
                textAnchor="middle"
                fontSize={11}
                fontWeight={700}
                fill={m === 'soft' ? deepen(rillCoral, '#fde4dc') : ink}
              >
                {m === 'soft' ? 'Rill’s mark' : MANNER_PHRASE[m]}
              </text>
              {m === 'soft' && (
                <path d="M158 206l24 24" stroke={rillCoral} strokeWidth={2} />
              )}
            </g>
          ))}
        </SupportCard>
      );
  }
}

/* ---------- the sky wheel ---------- */

const WHEEL_ANGLE: Readonly<Record<Time, number>> = {
  dawn: 180,
  noon: 270,
  dusk: 0,
  night: 90,
};

function Wheel({ time, onTurn }: { time: Time; onTurn?: () => void }) {
  const cx = 446;
  const cy = 226;
  const a = (WHEEL_ANGLE[time] * Math.PI) / 180;
  return (
    <g className={onTurn ? 'ls-game-touch' : undefined} onClick={onTurn}>
      <circle cx={cx} cy={cy + 2} r={28} fill="#0b1b28" opacity={0.18} />
      <circle
        cx={cx}
        cy={cy}
        r={28}
        fill="#fffaf0"
        stroke={ink}
        strokeWidth={1.4}
      />
      {TIMES.map((t) => {
        const ang = (WHEEL_ANGLE[t] * Math.PI) / 180;
        return (
          <g key={t}>
            <path
              d={`M${cx} ${cy}L${cx + Math.cos(ang - Math.PI / 4) * 28} ${cy + Math.sin(ang - Math.PI / 4) * 28}A28 28 0 0 1 ${cx + Math.cos(ang + Math.PI / 4) * 28} ${cy + Math.sin(ang + Math.PI / 4) * 28}z`}
              fill={t === time ? SKY[t].disc : 'none'}
              stroke={crease}
              strokeWidth={0.7}
            />
            <SkySign
              time={t}
              x={cx + Math.cos(ang) * 17}
              y={cy + Math.sin(ang) * 17}
              r={7}
              faded={t !== time}
            />
          </g>
        );
      })}
      <line
        x1={cx}
        y1={cy}
        x2={cx + Math.cos(a) * 9}
        y2={cy + Math.sin(a) * 9}
        stroke={miss}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={3.2} fill={ink} />
    </g>
  );
}

/* ---------- row labels ---------- */

function RowLabel({ y, who }: { y: number; who: 'note' | 'rill' | 'pip' }) {
  const text = who === 'note' ? 'Note' : who === 'rill' ? 'Rill' : 'Pip';
  const fill = who === 'rill' ? rillCoral : who === 'pip' ? pipDark : '#6d5f4b';
  return (
    <g>
      <rect
        x={6}
        y={y - 14}
        width={50}
        height={36}
        rx={8}
        fill="#fffaf0"
        stroke={crease}
        opacity={0.94}
      />
      {who === 'note' && (
        <g>
          <rect
            x={23}
            y={y - 10}
            width={14}
            height={16}
            rx={1.5}
            fill="#fff"
            stroke={muted}
          />
          <path d={`M26 ${y - 5}h8M26 ${y - 1}h8`} stroke={muted} />
          <circle cx={30} cy={y - 10} r={2.4} fill="#c2412d" />
        </g>
      )}
      {who === 'rill' && (
        <g>
          <circle cx={30} cy={y - 2} r={7} fill={rillCoral} stroke="#9b3a28" />
          <circle cx={32} cy={y - 4} r={1.4} fill={ink} />
          <path d={`M36 ${y - 3}l7 1.5-7 1.5z`} fill="#f2b33c" />
        </g>
      )}
      {who === 'pip' && (
        <g>
          <path
            d={`M21 ${y + 3}q1-11 9-11t9 11z`}
            fill={pipGreen}
            stroke={pipDark}
          />
          <circle
            cx={26}
            cy={y - 6}
            r={3.4}
            fill="#fff"
            stroke={pipDark}
            strokeWidth={0.8}
          />
          <circle
            cx={34}
            cy={y - 6}
            r={3.4}
            fill="#fff"
            stroke={pipDark}
            strokeWidth={0.8}
          />
          <circle cx={26.6} cy={y - 5.6} r={1.5} fill={ink} />
          <circle cx={34.6} cy={y - 5.6} r={1.5} fill={ink} />
        </g>
      )}
      <text
        x={31}
        y={y + 17}
        textAnchor="middle"
        fontSize={11}
        fontWeight={800}
        fill={fill}
      >
        {text}
      </text>
    </g>
  );
}

/* ---------- the whole picture ---------- */

function propName(data: RainData, p: Performance): string {
  if (data.act === 'banks')
    return p.time === 'dusk' ? 'paper boats' : 'street market';
  if (data.act === 'parade')
    return p.manner === 'loud' ? 'giant umbrella' : 'three pennants';
  return data.prop;
}

function observation(field: Field, day: number): string {
  if (field === 'freq') return `Day ${day}: the visits do not match`;
  if (field === 'time') return `Day ${day}: the sky does not match`;
  return `Day ${day}: the mark does not match`;
}

export function Scene({
  level,
  setup,
  outcome,
  onSet,
  supported = false,
}: SceneProps) {
  const data = rainData(level);
  const p = performance(level, setup);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const wrong = tested && !solved ? failingField(level, setup) : null;
  const want = wanted(level, setup);
  const editable = new Set(
    (['freq', 'time', 'manner'] as const).filter((f) => f in level.start),
  );
  let flag: number | null = null;
  if (wrong === 'freq') {
    const a = DAYS[p.freq];
    const b = DAYS[want.freq];
    flag = WEEK.find((d) => a.includes(d) !== b.includes(d)) ?? null;
  } else if (wrong) flag = 1;
  const cycle = <T extends string>(list: readonly T[], value: T) =>
    list[(list.indexOf(value) + 1) % list.length];
  const live = !solved;
  const skyId = useSvgId('pr-sky');
  const look = SKY[p.time];
  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={look.top} />
          <stop offset="1" stopColor={look.bottom} />
        </linearGradient>
      </defs>
      <rect width={480} height={260} fill={`url(#${skyId})`} />
      {p.time === 'night' &&
        [
          [70, 200],
          [120, 36],
          [300, 196],
          [470, 110],
          [8, 112],
          [400, 196],
        ].map(([x, y]) => (
          <polygon
            key={`${x}-${y}`}
            points={star(x, y, 2.4)}
            fill="#fff0a3"
            opacity={0.85}
          />
        ))}
      <circle
        cx={p.time === 'noon' ? 380 : p.time === 'dawn' ? 96 : 404}
        cy={p.time === 'noon' ? 200 : 214}
        r={p.time === 'night' ? 10 : 16}
        fill={look.sun}
        opacity={0.75}
      />
      <Town time={p.time} />
      {/* the paper theatre's side pleats */}
      {[0, 474].map((x) => (
        <path key={x} d={`M${x} 0h6v260h-6z`} fill="#c2412d" opacity={0.85} />
      ))}
      <Banner
        p={p}
        editable={editable}
        pin={supported && data.act === 'awning'}
      />
      <RowLabel y={66} who={data.rill ? 'rill' : 'note'} />
      <EvidenceRow data={data} level={level} supported={supported} />
      <rect
        x={12}
        y={STRIP_Y}
        width={38}
        height={16}
        rx={8}
        fill={paper}
        stroke={crease}
      />
      <text
        x={31}
        y={STRIP_Y + 12}
        textAnchor="middle"
        fontSize={11}
        fontWeight={700}
        fill={ink}
      >
        Day
      </text>
      <Strip
        freq={p.freq}
        editable={editable.has('freq')}
        stencil={supported && data.act === 'stones'}
        onPull={
          live && editable.has('freq')
            ? () => onSet('freq', cycle(FREQS, p.freq))
            : undefined
        }
      />
      <RowLabel y={146} who="pip" />
      <Roof p={p} inked={tested} flag={flag} solved={solved} />
      <Props data={data} p={p} solved={solved} tested={tested} />
      {solved && (
        <g>
          <Drops area={[100, 210, 60, 30]} />
          <Drops area={[340, 210, 60, 30]} />
          <Cloud x={132} y={196} />
          <Cloud x={368} y={196} />
        </g>
      )}
      <Pip
        manner={p.manner}
        x={34}
        y={216}
        happy={solved}
        onTap={
          live && editable.has('manner')
            ? () => onSet('manner', cycle(MANNERS, p.manner))
            : undefined
        }
      />
      <Wheel
        time={p.time}
        onTurn={live ? () => onSet('time', cycle(TIMES, p.time)) : undefined}
      />
      {supported && !solved && <Support data={data} p={p} want={want} />}
      {wrong && flag !== null && (
        <Tab
          x={250}
          y={supported ? 186 : 203}
          text={observation(wrong, flag)}
          fill="#b2311f"
          size={supported ? 10 : 11}
        />
      )}
      {solved && (
        <Tab
          x={250}
          y={203}
          text={`Paper rain! + ${propName(data, p)}`}
          fill={good}
          size={12}
        />
      )}
    </g>
  );
}

/* =================== the 3D tabletop =================== */

const PLEAT_W = 0.46;
const FOLD = 28;
const pleatX = (day: number) =>
  (day - 4) * PLEAT_W * Math.cos((FOLD * Math.PI) / 180);
const yawOf = (day: number) => (day % 2 === 1 ? FOLD : -FOLD);
const normal = (yaw: number): readonly [number, number] => [
  Math.sin((yaw * Math.PI) / 180),
  Math.cos((yaw * Math.PI) / 180),
];

const MARK3 = { ink: '#2b2140', pencil: '#b8ab95', coral: '#e2674f' };

/** Rings standing on a card face, facing along its normal. */
function rings3(
  manner: Manner,
  at: V3,
  yaw: number,
  color: string,
  glow = 0,
  scale = 1,
): Solid[] {
  const [nx, nz] = normal(yaw);
  const side: readonly [number, number] = [nz, -nx];
  const ring = (dx: number, d: number, t: number): Solid => ({
    shape: 'torus',
    at: [at[0] + side[0] * dx, at[1], at[2] + side[1] * dx],
    size: [d * scale, t * scale, d * scale],
    color,
    turn: [yaw, 90, 0],
    glow,
    rough: 0.4,
  });
  if (manner === 'soft') return [ring(0, 0.11, 0.026)];
  if (manner === 'loud') return [ring(0, 0.25, 0.048)];
  return [-0.085, 0, 0.085].map((dx) => ring(dx * scale, 0.098, 0.024));
}

function sign3(time: Time, at: V3, yaw: number, faded = false): Solid[] {
  const look = SKY[time];
  const [nx, nz] = normal(yaw);
  const f = (d: number, up: number, side = 0): V3 => [
    at[0] + nx * d + nz * side,
    at[1] + up,
    at[2] + nz * d - nx * side,
  ];
  const out: Solid[] = [
    {
      shape: 'cylinder',
      at,
      size: [0.17, 0.016, 0.17],
      color: look.disc,
      turn: [yaw, 90, 0],
      rough: 0.85,
      clear: faded ? 0.5 : 0,
    },
  ];
  if (time === 'night')
    out.push(
      ball3(f(0.012, 0.02, -0.03), 0.035, look.sun, {
        glow: faded ? 0.2 : 0.9,
      }),
      ball3(f(0.012, -0.03, 0.03), 0.025, look.sun, {
        glow: faded ? 0.2 : 0.9,
      }),
      ball3(f(0.012, 0.035, 0.04), 0.02, look.sun, { glow: faded ? 0.2 : 0.9 }),
    );
  else {
    const up = time === 'noon' ? 0.025 : -0.02;
    out.push(
      ball3(f(0.012, up), time === 'noon' ? 0.06 : 0.075, look.sun, {
        glow: faded ? 0.15 : 0.6,
      }),
    );
    if (time !== 'noon')
      out.push(
        box3(f(0.024, -0.03), [0.15, 0.03, 0.012], '#f7ecd6', {
          turn: [yaw, 0],
        }),
      );
  }
  return out;
}

function frog3(at: V3, manner: Manner, happy: boolean): Solid[] {
  const g = '#4fa865';
  const d = '#2d6f45';
  const parts: Solid[] = [
    {
      shape: 'cylinder',
      at: [0, 0.09, 0],
      size: [0.24, 0.18, 0.22],
      color: g,
      sides: 5,
      taper: 0.55,
      rough: 0.8,
    },
    {
      shape: 'cone',
      at: [0, 0.22, 0.02],
      size: [0.2, 0.12, 0.18],
      color: '#7cc88a',
      sides: 4,
      rough: 0.8,
    },
    ball3([-0.06, 0.27, 0.05], 0.075, '#ffffff'),
    ball3([0.06, 0.27, 0.05], 0.075, '#ffffff'),
    ball3([-0.06, 0.275, 0.085], 0.035, '#2b2140', { rough: 0.2 }),
    ball3([0.06, 0.275, 0.085], 0.035, '#2b2140', { rough: 0.2 }),
    {
      shape: 'cylinder',
      at: [-0.12, 0.03, 0.06],
      size: [0.1, 0.05, 0.14],
      color: d,
      sides: 3,
    },
    {
      shape: 'cylinder',
      at: [0.12, 0.03, 0.06],
      size: [0.1, 0.05, 0.14],
      color: d,
      sides: 3,
    },
    {
      shape: 'capsule',
      at: [0, 0.17, 0.11],
      size: [0.07, happy ? 0.03 : 0.02, 0.02],
      color: d,
      turn: [0, 0, 90],
    },
    // drum
    {
      shape: 'cylinder',
      at: [0.32, 0.1, 0.08],
      size: [0.26, 0.2, 0.26],
      color: '#c84b34',
      rough: 0.5,
    },
    {
      shape: 'cylinder',
      at: [0.32, 0.205, 0.08],
      size: [0.265, 0.015, 0.265],
      color: '#f8ecd2',
      rough: 0.9,
    },
    {
      shape: 'torus',
      at: [0.32, 0.2, 0.08],
      size: [0.275, 0.02, 0.275],
      color: '#d9a441',
      metal: true,
    },
    {
      shape: 'torus',
      at: [0.32, 0.005, 0.08],
      size: [0.275, 0.02, 0.275],
      color: '#d9a441',
      metal: true,
    },
    stick([0.1, 0.18, 0.08], [0.28, 0.27, 0.08], 0.018, '#8a5a32'),
    ball3([0.28, 0.27, 0.08], 0.035, '#f2dcae'),
  ];
  // the practice motion: rings above the drum head
  const head: V3 = [0.32, 0.25, 0.08];
  if (manner === 'soft')
    parts.push({
      shape: 'torus',
      at: head,
      size: [0.12, 0.012, 0.12],
      color: '#2a8452',
      glow: 0.5,
    });
  else if (manner === 'loud')
    parts.push({
      shape: 'torus',
      at: [head[0], 0.28, head[2]],
      size: [0.34, 0.022, 0.34],
      color: '#2a8452',
      glow: 0.5,
    });
  else
    for (const dx of [-0.06, 0, 0.06])
      parts.push({
        shape: 'torus',
        at: [head[0] + dx, 0.26, head[2]],
        size: [0.07, 0.01, 0.07],
        color: '#2a8452',
        glow: 0.5,
      });
  return place(parts, at, 22);
}

function bird3(at: V3, yaw = -30): Solid[] {
  const c = '#e2674f';
  const parts: Solid[] = [
    stick([-0.03, 0, 0], [-0.03, 0.26, 0], 0.012, '#8a4b3a'),
    stick([0.03, 0, 0], [0.03, 0.26, 0], 0.012, '#8a4b3a'),
    {
      shape: 'cylinder',
      at: [0, 0.32, 0],
      size: [0.16, 0.12, 0.26],
      color: c,
      sides: 4,
      turn: [0, 90, 0],
      rough: 0.8,
    },
    stick([0, 0.34, 0.08], [0, 0.48, 0.13], 0.03, c),
    ball3([0, 0.5, 0.14], 0.07, c),
    {
      shape: 'cone',
      at: [0, 0.5, 0.2],
      size: [0.03, 0.08, 0.03],
      color: '#f2b33c',
      turn: [0, 90, 0],
    },
    ball3([0.03, 0.515, 0.16], 0.016, '#2b2140'),
    {
      shape: 'cone',
      at: [0, 0.33, -0.17],
      size: [0.12, 0.12, 0.04],
      color: '#f29a84',
      sides: 3,
      turn: [0, -90, 0],
    },
  ];
  return place(parts, at, yaw);
}

function house3(
  x: number,
  z: number,
  w: number,
  h: number,
  wall: string,
  roof: string,
  lit: boolean,
): Solid[] {
  return [
    box3([x, h / 2, z], [w, h, w * 0.8], wall, { rough: 0.9 }),
    {
      shape: 'cone',
      at: [x, h + 0.06, z],
      size: [w * 1.25, 0.13, w * 1.05],
      color: roof,
      sides: 4,
      turn: [45, 0],
      rough: 0.85,
    },
    box3(
      [x, h * 0.55, z + w * 0.41],
      [w * 0.22, w * 0.26, 0.01],
      lit ? '#ffd76a' : '#6d5a45',
      { glow: lit ? 0.8 : 0 },
    ),
  ];
}

function act3(
  data: RainData,
  p: Performance,
  solved: boolean,
  tested: boolean,
): Solid[] {
  const out: Solid[] = [];
  const front = 0.95;
  const waterStrip = (x0: number, x1: number) =>
    box3([(x0 + x1) / 2, 0.015, front], [x1 - x0, 0.03, 0.36], '#6fa9d4', {
      clear: 0.25,
      rough: 0.12,
    });
  switch (data.act) {
    case 'cups': {
      const tip = solved ? 30 : tested && p.manner === 'loud' ? 180 : 0;
      out.push(
        ...rope(
          [-1.4, 0.62, front],
          [1.4, 0.62, front],
          0.05,
          0.008,
          '#8b6f4e',
          6,
        ),
      );
      for (const d of WEEK) {
        const x = pleatX(d);
        out.push(stick([x, 0.6, front], [x, 0.5, front], 0.005, '#8b6f4e'), {
          shape: 'cylinder',
          at: [x, 0.43, front],
          size: [0.1, 0.12, 0.1],
          color: '#fdf6e6',
          taper: 1.4,
          turn: [0, 0, tip],
          rough: 0.9,
        });
      }
      break;
    }
    case 'stones':
      out.push(waterStrip(-1.6, 1.6));
      for (const d of [1, 3, 5, 7])
        out.push({
          shape: 'cylinder',
          at: [pleatX(d), solved ? 0.07 : 0.03, front],
          size: [0.24, 0.06, 0.18],
          color: '#a9a196',
          sides: 7,
          rough: 0.9,
        });
      break;
    case 'canopy':
      out.push(
        stick(
          [-0.45, 0, front - 0.1],
          [-0.45, 0.42, front - 0.1],
          0.03,
          '#6c4f2f',
        ),
        stick(
          [0.45, 0, front - 0.1],
          [0.45, 0.42, front - 0.1],
          0.03,
          '#6c4f2f',
        ),
        stick(
          [-0.45, 0, front + 0.12],
          [-0.45, 0.36, front + 0.12],
          0.03,
          '#6c4f2f',
        ),
        stick(
          [0.45, 0, front + 0.12],
          [0.45, 0.36, front + 0.12],
          0.03,
          '#6c4f2f',
        ),
        box3([0, 0.41, front], [1.05, 0.03, 0.34], '#e0b24f', {
          metal: true,
          rough: 0.22,
          turn: [0, 12],
        }),
      );
      for (const dx of [-0.15, 0, 0.15])
        out.push(
          solved
            ? box3([dx, 0.5, front], [0.13, 0.15, 0.012], '#f6d98a', {
                metal: true,
                rough: 0.2,
                turn: [0, -20],
              })
            : {
                shape: 'torus',
                at: [dx, 0.435, front + 0.02],
                size: [0.13, 0.025, 0.13],
                color: '#8c6420',
                metal: true,
              },
        );
      break;
    case 'alley':
      out.push(
        box3([0, 0.01, front], [2.9, 0.02, 0.36], '#cdb89a', { rough: 0.95 }),
      );
      for (const d of [1, 4, 7])
        out.push(
          disc3([pleatX(d), 0.025, front], 0.2, 0.012, '#6d5a45'),
          {
            shape: 'cylinder',
            at: [pleatX(d), 0.035, front],
            size: [0.08, 0.01, 0.08],
            color: '#f8eed8',
            sides: 5,
          },
          ...(solved
            ? [ball3([pleatX(d), 0.2, front], 0.07, '#ffd76a', { glow: 0.9 })]
            : []),
        );
      break;
    case 'canal':
    case 'banks':
      out.push(
        waterStrip(-0.45, 0.45),
        box3([-1.05, 0.04, front], [1.2, 0.08, 0.4], '#cdb89a'),
        box3([1.05, 0.04, front], [1.2, 0.08, 0.4], '#cdb89a'),
      );
      if (data.act === 'canal' && solved) out.push(...boat3([0, 0.04, front]));
      if (data.act === 'banks') {
        const boats = solved && p.time === 'dusk';
        const market = solved && p.time === 'dawn';
        for (const i of [0, 1, 2])
          out.push(
            ...boat3(
              boats
                ? [-0.3 + i * 0.3, 0.04, front + (i - 1) * 0.05]
                : [-1.4 + i * 0.32, 0.09, front],
              boats ? 1 : 0.8,
            ),
          );
        for (const i of [0, 1, 2]) {
          const x = 0.75 + i * 0.32;
          if (market)
            out.push(
              stick(
                [x - 0.11, 0.08, front],
                [x - 0.11, 0.34, front],
                0.015,
                '#7a5532',
              ),
              stick(
                [x + 0.11, 0.08, front],
                [x + 0.11, 0.34, front],
                0.015,
                '#7a5532',
              ),
              {
                shape: 'cylinder',
                at: [x, 0.38, front],
                size: [0.3, 0.1, 0.24],
                color: i % 2 ? '#f4f0e6' : '#d8503b',
                sides: 4,
                taper: 0.2,
                turn: [45, 0],
              },
              box3([x, 0.14, front], [0.24, 0.06, 0.16], '#c99b6a'),
            );
          else out.push(box3([x, 0.1, front], [0.24, 0.03, 0.16], '#e8dcc4'));
        }
      }
      break;
    case 'awning':
      out.push(
        box3([0, 0.16, front - 0.05], [0.62, 0.32, 0.16], '#e3c9a3'),
        box3([0, 0.09, front + 0.035], [0.16, 0.18, 0.01], '#7a5532'),
        box3([-0.2, 0.17, front + 0.035], [0.12, 0.09, 0.01], '#a9cfe3'),
        box3([0.2, 0.17, front + 0.035], [0.12, 0.09, 0.01], '#a9cfe3'),
      );
      if (solved)
        for (let i = 0; i < 6; i += 1)
          out.push(
            box3(
              [-0.27 + i * 0.108, 0.33, front + 0.07],
              [0.108, 0.01, 0.2],
              i % 2 ? '#f4f0e6' : '#d8503b',
              { turn: [0, 22] },
            ),
          );
      else
        out.push({
          shape: 'capsule',
          at: [0, 0.34, front + 0.04],
          size: [0.07, 0.66, 0.07],
          color: '#d8503b',
          turn: [0, 0, 90],
        });
      break;
    case 'page':
      out.push(
        box3([0, 0.01, front], [solved ? 1.3 : 1.05, 0.012, 0.42], '#fbf2dc', {
          rough: 0.95,
          turn: [6, 0],
        }),
      );
      for (const dx of [-0.24, 0.06, 0.36])
        for (const k of [-0.05, 0, 0.05])
          out.push({
            shape: 'torus',
            at: [dx + k, 0.022, front],
            size: [0.06, 0.012, 0.06],
            color: '#2b2140',
          });
      if (solved)
        out.push(
          box3([0.52, 0.02, front], [0.01, 0.006, 0.4], '#2e9a62', {
            glow: 0.5,
          }),
          ...[-0.05, 0, 0.05].map((k): Solid => ({
            shape: 'torus',
            at: [-0.5 + k, 0.022, front],
            size: [0.06, 0.012, 0.06],
            color: '#2e9a62',
          })),
        );
      break;
    case 'lighthouse':
      out.push(
        waterStrip(-1.6, 1.6),
        disc3([0, 0.05, front], 0.4, 0.1, '#8c8375', { sides: 7 }),
        {
          shape: 'cylinder',
          at: [0, 0.35, front],
          size: [0.18, 0.5, 0.18],
          color: '#f4efe4',
          taper: 0.7,
        },
        disc3([0, 0.3, front], 0.172, 0.06, '#d8503b'),
        disc3([0, 0.45, front], 0.152, 0.06, '#d8503b'),
        disc3([0, 0.65, front], 0.14, 0.1, solved ? '#ffe27a' : '#46506e', {
          glow: solved ? 1 : 0,
          clear: 0.2,
        }),
        {
          shape: 'cone',
          at: [0, 0.74, front],
          size: [0.18, 0.1, 0.18],
          color: '#2b2140',
          sides: 8,
        },
      );
      if (solved)
        out.push({
          shape: 'cone',
          at: [0.55, 0.65, front],
          size: [0.3, 1, 0.3],
          color: '#ffe27a',
          clear: 0.75,
          glow: 0.6,
          turn: [0, 0, 90],
        });
      break;
    case 'bakery':
      out.push(box3([0, 0.18, front], [2.6, 0.06, 0.32], '#a8744a'));
      for (const d of WEEK) {
        out.push(
          box3([pleatX(d), 0.22, front], [0.26, 0.015, 0.2], '#cfd3d8', {
            metal: true,
          }),
        );
        if (solved)
          out.push({
            shape: 'capsule',
            at: [pleatX(d), 0.26, front],
            size: [0.08, 0.2, 0.08],
            color: '#d89a4f',
            turn: [90, 0, 90],
          });
      }
      break;
    case 'bells':
      out.push(box3([0, 0.62, front], [2.8, 0.04, 0.05], '#7a5532'));
      for (const d of WEEK)
        out.push({
          shape: 'cylinder',
          at: [pleatX(d), 0.52, front],
          size: [0.14, 0.14, 0.14],
          color: '#e6b84a',
          metal: true,
          taper: 0.45,
          turn: [0, 0, solved ? (d % 2 ? 18 : -18) : 0],
        });
      break;
    case 'parade':
      out.push({
        shape: 'cylinder',
        at: [0, 0.06, front],
        size: [1.6, 0.12, 0.4],
        color: '#c46a43',
        sides: 4,
        taper: 0.8,
        turn: [45, 0],
      });
      if (solved && p.manner === 'loud')
        out.push(stick([0, 0.1, front], [0, 0.55, front], 0.02, '#7a5532'), {
          shape: 'cone',
          at: [0, 0.6, front],
          size: [0.9, 0.22, 0.9],
          color: '#5d9fd6',
          sides: 8,
        });
      if (solved && p.manner === 'roll')
        for (const dx of [-0.3, 0, 0.3])
          out.push(
            stick([dx, 0.1, front], [dx, 0.55, front], 0.015, '#7a5532'),
            triangle([dx + 0.01, 0.5, front], 0.1, 0.16, '#d8503b', -90),
          );
      break;
  }
  return out;
}

function boat3(at: V3, s = 1): Solid[] {
  const parts: Solid[] = [
    {
      shape: 'cylinder',
      at: [0, 0.03, 0],
      size: [0.22, 0.06, 0.1],
      color: '#fffaf0',
      sides: 4,
      taper: 1.6,
      turn: [45, 0],
    },
    triangle([0, 0.06, 0], 0.12, 0.14, '#fdf3dc'),
  ];
  return place(parts, at, 0, s);
}

function rain3(): Solid[] {
  const out: Solid[] = [];
  for (const [x, z] of [
    [-1.0, 0.25],
    [0.05, 0.4],
    [1.05, 0.25],
  ] as const)
    out.push(
      ball3([x - 0.18, 1.72, z], 0.22, '#ffffff', { rough: 0.95 }),
      ball3([x + 0.02, 1.78, z], 0.29, '#ffffff', { rough: 0.95 }),
      ball3([x + 0.21, 1.72, z], 0.2, '#eef4f9', { rough: 0.95 }),
    );
  for (let i = 0; i < 12; i += 1) {
    const x = -1.5 + ((0.37 + i * 0.6180339) % 1) * 3;
    const y = 0.75 + ((0.21 + i * 0.4142) % 1) * 0.8;
    const z = 0.35 + ((0.5 + i * 0.7549) % 1) * 0.7;
    out.push(ball3([x, y, z], 0.055, '#5d9fd6', { rough: 0.25 }), {
      shape: 'cone',
      at: [x, y + 0.045, z],
      size: [0.047, 0.06, 0.047],
      color: '#5d9fd6',
      rough: 0.25,
    });
  }
  return out;
}

const LIGHT: Readonly<
  Record<Time, Pick<Model3D, 'lighting' | 'sky' | 'horizon'>>
> = {
  dawn: { lighting: 'day', sky: '#f0a084', horizon: '#fde5c4' },
  noon: { lighting: 'day', sky: '#5fade3', horizon: '#dff1fb' },
  dusk: { lighting: 'stage', sky: '#3f2c6a', horizon: '#ef8a5a' },
  night: { lighting: 'night', sky: '#0b1230', horizon: '#2e3f78' },
};

const mixHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa
    .map((v, i) =>
      Math.round(v + (pb[i] - v) * t)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
};

/** The painted backdrop: sky bands, the sun or stars, and a far paper town. */
function backdrop3(time: Time): Solid[] {
  const look = SKY[time];
  const z = -0.66;
  const out: Solid[] = [];
  for (let i = 0; i < 5; i += 1)
    out.push(
      box3(
        [0, 0.17 + i * 0.3, z],
        [3.7, 0.3, 0.03],
        mixHex(look.bottom, look.top, i / 4),
        { rough: 1, glow: time === 'night' ? 0.05 : 0.12 },
      ),
    );
  const sun: Readonly<Record<Time, V3>> = {
    dawn: [-1.15, 0.5, z + 0.03],
    noon: [0.35, 1.3, z + 0.03],
    dusk: [1.15, 0.5, z + 0.03],
    night: [1.2, 1.25, z + 0.03],
  };
  out.push({
    shape: 'cylinder',
    at: sun[time],
    size: [
      time === 'night' ? 0.22 : 0.34,
      0.02,
      time === 'night' ? 0.22 : 0.34,
    ],
    color: look.sun,
    turn: [0, 90, 0],
    glow: 0.9,
  });
  if (time === 'night') {
    const [mx, my, mz] = sun.night;
    out.push({
      shape: 'cylinder',
      at: [mx + 0.07, my + 0.04, mz + 0.012],
      size: [0.2, 0.02, 0.2],
      color: look.top,
      turn: [0, 90, 0],
    });
    for (const [sx, sy] of [
      [-1.4, 1.3],
      [-0.9, 1.05],
      [-0.3, 1.4],
      [0.2, 1.15],
      [0.7, 1.45],
      [-1.6, 0.85],
      [1.55, 0.95],
    ])
      out.push(ball3([sx, sy, z + 0.03], 0.04, '#fff0a3', { glow: 1 }));
  }
  // a low paper town painted along the bottom of the backdrop
  const far =
    time === 'night' ? '#3a4676' : time === 'dusk' ? '#8c5f86' : '#d4b48a';
  for (let i = 0; i < 9; i += 1) {
    const x = -1.65 + i * 0.41;
    const h = 0.16 + ((i * 37) % 5) * 0.03;
    out.push(
      box3([x, 0.04 + h / 2, z + 0.04], [0.3, h, 0.012], far, { rough: 1 }),
      triangle(
        [x, 0.04 + h, z + 0.045],
        0.34,
        0.12,
        mixHex(far, '#7a3d2c', 0.35),
      ),
    );
  }
  return out;
}

/** The paper proscenium: pleated side drapes, a scalloped valance and bunting. */
function proscenium3(): Solid[] {
  const out: Solid[] = [];
  for (const side of [-1, 1])
    for (let k = 0; k < 4; k += 1)
      out.push({
        shape: 'box',
        at: [side * (1.78 + k * 0.06), 0.82, -0.5 + k * 0.1],
        size: [0.12, 1.64, 0.012],
        color: k % 2 ? '#a83424' : '#c8442f',
        turn: [side * (k % 2 ? -40 : 40), 0],
        rough: 0.85,
      });
  out.push(
    box3([0, 1.66, -0.46], [3.9, 0.12, 0.06], '#c8442f', { rough: 0.85 }),
    box3([0, 1.59, -0.42], [3.8, 0.025, 0.04], '#d9a441', { metal: true }),
  );
  for (let i = 0; i < 11; i += 1)
    out.push({
      shape: 'cylinder',
      at: [-1.75 + i * 0.35, 1.6, -0.43],
      size: [0.34, 0.012, 0.2],
      color: i % 2 ? '#e8b04a' : '#c8442f',
      turn: [0, 90, 0],
      rough: 0.85,
    });
  return out;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = rainData(level);
  const p = performance(level, setup);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const solids: Solid[] = [];

  // the tabletop, the theatre's paper stage, backdrop and frame
  solids.push(
    box3([0, -0.07, 0.3], [4.8, 0.12, 2.3], '#9a6b43', { rough: 0.5 }),
    box3([0, -0.15, 0.3], [4.9, 0.05, 2.4], '#6f4a2c'),
    box3([0, 0.015, -0.05], [3.5, 0.03, 0.95], '#ecdcb8', { rough: 0.9 }),
    box3([0, 0.015, 0.43], [3.52, 0.032, 0.02], '#c8442f'),
    ...backdrop3(p.time),
    ...proscenium3(),
  );

  // the accordion roof: seven pleats, one per day
  const mine = week(p);
  for (const day of WEEK) {
    const x = pleatX(day);
    const yaw = yawOf(day);
    solids.push(
      box3(
        [x, 0.33, 0],
        [PLEAT_W, 0.6, 0.012],
        day % 2 ? '#fffaf0' : '#efdfbe',
        {
          turn: [yaw, 0],
          rough: 0.92,
        },
      ),
    );
    const [nx, nz] = normal(yaw);
    const d = mine[day - 1];
    if (d.plays) {
      solids.push(
        ...sign3(d.time, [x + nx * 0.012, 0.5, nz * 0.012], yaw, !tested),
        ...rings3(
          d.manner,
          [x + nx * 0.02, 0.25, nz * 0.02],
          yaw,
          tested ? (solved ? '#2d6f45' : MARK3.ink) : MARK3.pencil,
          solved ? 0.35 : 0,
        ),
      );
    } else
      solids.push(
        box3(
          [x + nx * 0.012, 0.25, nz * 0.012],
          [0.1, 0.022, 0.01],
          '#a8977a',
          {
            turn: [yaw, 0],
          },
        ),
      );
    // the frequency strip along the top edge, punched on the playing days
    const on = DAYS[p.freq].includes(day);
    solids.push(
      box3(
        [x, 0.655, 0],
        [PLEAT_W * 0.92, 0.05, 0.02],
        on ? '#f6cf86' : '#e6dcc8',
        {
          turn: [yaw, 0],
        },
      ),
    );
    if (on)
      solids.push(ball3([x + nx * 0.02, 0.655, nz * 0.02], 0.045, '#2b2140'));
  }

  // the evidence row: cards pegged on a string behind the roof
  const shown = data.rill ?? data.note ?? wanted(level, setup);
  const z = -0.36;
  solids.push(
    ...rope([-1.65, 1.3, z], [1.65, 1.3, z], 0.06, 0.008, '#8b6f4e', 8),
  );
  for (const day of week(shown)) {
    const x = pleatX(day.day);
    const t = (x + 1.65) / 3.3;
    const top = 1.29 - 0.24 * t * (1 - t);
    if (data.torn?.includes(day.day)) {
      solids.push(
        box3([x, top - 0.12, z + 0.02], [0.2, 0.14, 0.008], '#f4e7cc', {
          turn: [0, 0, 14],
        }),
      );
      continue;
    }
    solids.push(
      box3([x, top - 0.16, z + 0.02], [0.34, 0.3, 0.01], '#fffaf0', {
        rough: 0.9,
      }),
      box3([x, top - 0.01, z + 0.03], [0.03, 0.06, 0.02], '#b98a55'),
    );
    if (day.plays)
      solids.push(
        ...sign3(day.time, [x, top - 0.08, z + 0.03], 0),
        ...rings3(
          day.manner,
          [x, top - 0.22, z + 0.035],
          0,
          data.rill ? MARK3.coral : MARK3.ink,
          0,
          0.7,
        ),
      );
    else
      solids.push(
        box3([x, top - 0.2, z + 0.03], [0.08, 0.016, 0.01], '#a8977a'),
      );
  }

  // the dry town in front, with the act's own props
  const lit = p.time === 'dusk' || p.time === 'night';
  for (const [x, zz, w, h, wall, roof] of [
    [-2.12, 0.98, 0.2, 0.2, '#e8caa0', '#c46a43'],
    [-2.15, 0.7, 0.16, 0.15, '#d9b98c', '#b3583a'],
    [2.0, 0.82, 0.2, 0.2, '#e8caa0', '#c46a43'],
    [2.12, 0.5, 0.16, 0.16, '#d9b98c', '#9c4f35'],
  ] as const)
    solids.push(...house3(x, zz, w, h, wall, roof, lit));
  solids.push(...act3(data, p, solved, tested));

  // the performers
  solids.push(
    ...place(frog3([0, 0, 0], p.manner, solved), [-1.75, 0, 0.75], 0, 1.45),
  );
  if (data.rill)
    solids.push(...place(bird3([0, 0, 0]), [1.78, 0, 0.72], 0, 1.3));

  if (solved) solids.push(...rain3());

  const lamps: Lamp[] = [
    { at: [-1.3, 1.5, 1.3], color: '#fff1c2', power: 1.3, reach: 3.6 },
    {
      at: [1.3, 1.5, 1.3],
      color: p.time === 'night' ? '#9fb6ff' : '#ffd6a0',
      power: 1.1,
      reach: 3.6,
    },
  ];
  if (solved)
    lamps.push({ at: [0, 1.3, 0.7], color: '#bfe2ff', power: 1.1, reach: 2.6 });
  if (lit)
    lamps.push({ at: [0, 1.1, 1.5], color: '#ffd76a', power: 0.8, reach: 2.8 });

  return {
    solids,
    focus: [0.22, 0.66, 0.22],
    distance: 4.35,
    ...LIGHT[p.time],
    lamps,
    shadowSpan: 2.8,
    sun:
      p.time === 'dawn'
        ? [-3, 2.2, 2.5]
        : p.time === 'dusk'
          ? [3, 2.2, 2.5]
          : [1, 5, 2.5],
  };
}
