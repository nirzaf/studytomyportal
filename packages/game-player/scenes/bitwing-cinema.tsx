import type { ReactNode } from 'react';
import {
  BIT_KEYS,
  BRIDGE_KEYS,
  PLACES,
  bitsOf,
  borrowTrace,
  bridgesOf,
  candidates,
  carryTrace,
  chosenCard,
  expected,
  filmData,
  firstFault,
  fitsClue,
  rowOf,
  valueOf,
  type FilmData,
  type Prop,
} from '@studytomy/game-engine/bitwing-cinema';
import type { Setup } from '@studytomy/game-engine/types';
import type { Lamp, Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { lamp, place, rope, stick, type V3 } from './grade7-props';

/*
 * Bitwing Cinema: a travelling cinema tent at night. A face-on brass shutter
 * rail (16, 8, 4, 2, 1) sits under the source film, and the restored row
 * appears in a five-by-five film insert on the screen, where Piri the gecko
 * waits for a way back into the story. All artwork is original.
 */

const brass = '#d4a24a';
const brassLight = '#f6dc93';
const brassDark = '#7d5622';
const cream = '#fff3cf';
const glowGold = '#ffd166';
const velvet = '#8e2440';
const velvetDark = '#4e1022';
const night = '#171127';
const miss = '#ff8a5b';
const good = '#6ee7b7';
const gecko = '#3fb59a';
const geckoDark = '#1f6b5a';
const textLight = '#f4ecdc';
const textDim = '#c9bfd9';

/** Column centres for the five places, 16s on the left. */
const CX = [66, 116, 166, 216, 266] as const;
const RAIL_Y = 128;
const SHUTTER = 38;

/* ---------- The pictures inside the film insert ---------- */

const TEST_CARD = ['00000', '00000', '', '11111', '01010'];
const ARCH_ROWS = ['01110', '10001', '', '10001', '11011'];
const TRAM_ROWS = ['00100', '11111', '10101', '11111', ''];

/** The five rows of the film insert, with the restored row filled in. */
export function insertRows(data: FilmData, setup: Setup, row: string) {
  let rows = TEST_CARD;
  if (data.mode === 'cut' && data.prop === 'finale')
    rows = chosenCard(data, setup).id === 'tram' ? TRAM_ROWS : ARCH_ROWS;
  const edit = rows.indexOf('');
  return { rows: rows.map((r) => (r === '' ? row : r)), edit };
}

/* ---------- Small drawing parts ---------- */

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-tent`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2b1f48" />
        <stop offset="0.55" stopColor="#1b1430" />
        <stop offset="1" stopColor="#100b1d" />
      </linearGradient>
      <pattern
        id={`${id}-canvas`}
        width="28"
        height="260"
        patternUnits="userSpaceOnUse"
      >
        <rect width="14" height="260" fill="#ffffff" opacity="0.025" />
      </pattern>
      <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={brassLight} />
        <stop offset="0.45" stopColor={brass} />
        <stop offset="1" stopColor={brassDark} />
      </linearGradient>
      <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5a3524" />
        <stop offset="1" stopColor="#2e1a12" />
      </linearGradient>
      <linearGradient id={`${id}-film`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4a3424" />
        <stop offset="0.5" stopColor="#2f2018" />
        <stop offset="1" stopColor="#4a3424" />
      </linearGradient>
      <radialGradient id={`${id}-lit`} cx="0.4" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#fffbe8" />
        <stop offset="0.6" stopColor="#ffe9a6" />
        <stop offset="1" stopColor="#f1bf52" />
      </radialGradient>
      <radialGradient id={`${id}-bulb`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff2b8" stopOpacity="0.9" />
        <stop offset="1" stopColor="#ffcf6b" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff6d8" stopOpacity="0.02" />
        <stop offset="1" stopColor="#fff6d8" stopOpacity="0.13" />
      </linearGradient>
      <linearGradient id={`${id}-curtain`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={velvetDark} />
        <stop offset="0.5" stopColor={velvet} />
        <stop offset="1" stopColor={velvetDark} />
      </linearGradient>
      <radialGradient id={`${id}-halo`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={glowGold} stopOpacity="0.55" />
        <stop offset="1" stopColor={glowGold} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-miss`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0.55" stopColor={miss} stopOpacity="0" />
        <stop offset="0.8" stopColor={miss} stopOpacity="0.55" />
        <stop offset="1" stopColor={miss} stopOpacity="0" />
      </radialGradient>
      <pattern
        id={`${id}-slats`}
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
      >
        <rect width="6" height="6" fill="#1d1529" />
        <rect y="4" width="6" height="1.4" fill="#3a2d4e" />
      </pattern>
    </defs>
  );
}

/** The tent: canvas stripes, a scalloped valance and a string of bulbs. */
function Tent({ id }: { id: string }) {
  return (
    <g>
      <rect width="480" height="260" fill={`url(#${id}-tent)`} />
      <rect width="480" height="260" fill={`url(#${id}-canvas)`} />
      {/* The projector's beam, from the booth behind the audience to the screen. */}
      <path d="M0 4 L300 26 L300 180 L0 40z" fill={`url(#${id}-beam)`} />
      {[
        [70, 18],
        [150, 23],
        [228, 16],
        [262, 30],
        [120, 33],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="0.9" fill="#fff6d8" opacity="0.5" />
      ))}
      <path
        d={`M0 0H480V9${Array.from(
          { length: 16 },
          (_, i) => `Q${480 - i * 30 - 15} 20 ${480 - (i + 1) * 30} 9`,
        ).join('')}z`}
        fill={velvet}
      />
      <path
        d={`M480 9${Array.from(
          { length: 16 },
          (_, i) => `Q${480 - i * 30 - 15} 20 ${480 - (i + 1) * 30} 9`,
        ).join('')}`}
        fill="none"
        stroke={brass}
        strokeWidth="1.6"
      />
      {Array.from({ length: 16 }, (_, i) => {
        const x = 15 + i * 30;
        return (
          <g key={x}>
            <circle cx={x} cy="18" r="6" fill={`url(#${id}-bulb)`} />
            <circle cx={x} cy="17" r="2" fill="#fff4c9" />
          </g>
        );
      })}
    </g>
  );
}

/** A strip of film with sprocket holes and five frame windows. */
function FilmStrip({
  id,
  y,
  row,
  mirrored = false,
  notch,
  marks = false,
  dim = false,
}: {
  id: string;
  y: number;
  row: string;
  mirrored?: boolean;
  notch?: 'left' | 'right';
  marks?: boolean;
  dim?: boolean;
}) {
  const left = 42;
  const right = 290;
  const notchPath =
    notch === 'right'
      ? `M${right - 9} ${y} L${right} ${y} L${right} ${y + 9}z`
      : notch === 'left'
        ? `M${left} ${y} L${left + 9} ${y} L${left} ${y + 9}z`
        : '';
  return (
    <g opacity={dim ? 0.55 : 1}>
      <Shadow dy={2} opacity={0.3}>
        <rect x={left} y={y} width={right - left} height="24" rx="2" />
      </Shadow>
      <rect
        x={left}
        y={y}
        width={right - left}
        height="24"
        rx="2"
        fill={`url(#${id}-film)`}
        opacity={mirrored ? 0.82 : 1}
      />
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i}>
          <rect
            x={left + 4 + i * 10.3}
            y={y + 1.5}
            width="4.6"
            height="2.6"
            rx="0.8"
            fill="#120c08"
          />
          <rect
            x={left + 4 + i * 10.3}
            y={y + 19.9}
            width="4.6"
            height="2.6"
            rx="0.8"
            fill="#120c08"
          />
        </g>
      ))}
      {[...row].map((digit, i) => {
        const x = CX[i] - 15;
        if (digit === '?')
          return (
            <g key={i}>
              <rect
                x={x}
                y={y + 5.5}
                width="30"
                height="13"
                rx="1.5"
                fill="#6e6480"
              />
              <path
                d={`M${x + 3} ${y + 16} l10 -9 M${x + 11} ${y + 18} l14 -12 M${x + 20} ${y + 17} l8 -8`}
                stroke="#cfc6dc"
                strokeWidth="1.2"
              />
              <text
                x={CX[i]}
                y={y + 16}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#fff"
              >
                ?
              </text>
            </g>
          );
        return digit === '1' ? (
          <g key={i}>
            <rect
              x={x}
              y={y + 5.5}
              width="30"
              height="13"
              rx="1.5"
              fill={`url(#${id}-lit)`}
            />
            <circle cx={CX[i]} cy={y + 12} r="4.2" fill={glowGold} />
            <circle
              cx={CX[i] - 1.2}
              cy={y + 10.8}
              r="1.5"
              fill="#fffbe8"
              opacity="0.9"
            />
          </g>
        ) : (
          <g key={i}>
            <rect
              x={x}
              y={y + 5.5}
              width="30"
              height="13"
              rx="1.5"
              fill="#140e0a"
            />
            <circle
              cx={CX[i]}
              cy={y + 12}
              r="3.6"
              fill="none"
              stroke="#6a5844"
              strokeWidth="1.2"
            />
          </g>
        );
      })}
      {notchPath && <path d={notchPath} fill={night} />}
      {marks && (
        <g>
          <path
            d={`M${right - 4} ${y + 12} l5 -5 l5 5 l-5 5z`}
            fill="#5fe0ff"
            stroke={night}
          />
          <circle
            cx={left - 1}
            cy={y + 12}
            r="4.5"
            fill="#ff7ac6"
            stroke={night}
          />
        </g>
      )}
    </g>
  );
}

/** Text in the left gutter that names a row. */
function RowName({ y, text }: { y: number; text: string }) {
  return (
    <text
      x="21"
      y={y}
      textAnchor="middle"
      fontSize="11"
      fontWeight="800"
      fill={textDim}
    >
      {text}
    </text>
  );
}

/** The brass rail and five hinged shutters. */
function Rail({
  id,
  row,
  solved,
  fault,
  onToggle,
  notch,
  marks,
}: {
  id: string;
  row: string;
  solved: boolean;
  fault: number | null;
  onToggle?: (i: number) => void;
  notch?: boolean;
  marks?: boolean;
}) {
  return (
    <g>
      <Shadow dy={4} opacity={0.35}>
        <rect x="40" y={RAIL_Y - 6} width="252" height="52" rx="8" />
      </Shadow>
      <rect
        x="40"
        y={RAIL_Y - 6}
        width="252"
        height="52"
        rx="8"
        fill={`url(#${id}-brass)`}
        stroke={solved ? good : brassDark}
        strokeWidth={solved ? 2.5 : 1.2}
      />
      <rect
        x="44"
        y={RAIL_Y - 2}
        width="244"
        height="44"
        rx="6"
        fill="none"
        stroke="#fff3c4"
        strokeOpacity="0.35"
      />
      {[48, 284].map((x) =>
        [RAIL_Y + 2, RAIL_Y + 36].map((y) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r="1.8"
            fill={brassDark}
            stroke={brassLight}
            strokeWidth="0.6"
          />
        )),
      )}
      {notch && <path d="M40 122 L52 122 L40 134z" fill={night} />}
      {marks && (
        <g>
          <path d="M37 147 l5 -5 l5 5 l-5 5z" fill="#5fe0ff" stroke={night} />
          <circle cx="292" cy="147" r="4.5" fill="#ff7ac6" stroke={night} />
        </g>
      )}
      {[...row].map((digit, i) => {
        const x = CX[i] - SHUTTER / 2;
        const y = RAIL_Y + 1;
        const open = digit === '1';
        return (
          <g
            key={i}
            className={onToggle ? 'ls-game-touch' : undefined}
            onClick={onToggle ? () => onToggle(i) : undefined}
          >
            <rect
              x={x - 1.5}
              y={y - 1.5}
              width={SHUTTER + 3}
              height={SHUTTER + 3}
              rx="5"
              fill="#2a1d14"
            />
            {open ? (
              <g>
                <rect
                  x={x}
                  y={y}
                  width={SHUTTER}
                  height={SHUTTER}
                  rx="4"
                  fill={`url(#${id}-lit)`}
                />
                <circle
                  cx={CX[i]}
                  cy={y + SHUTTER / 2}
                  r="14"
                  fill={`url(#${id}-halo)`}
                />
                {/* The raised dot of an open shutter. */}
                <circle
                  cx={CX[i] + 0.8}
                  cy={y + SHUTTER / 2 + 1.2}
                  r="6"
                  fill="#c98b22"
                  opacity="0.45"
                />
                <circle
                  cx={CX[i]}
                  cy={y + SHUTTER / 2}
                  r="6"
                  fill={glowGold}
                  stroke="#e0a630"
                />
                <circle
                  cx={CX[i] - 2}
                  cy={y + SHUTTER / 2 - 2}
                  r="2"
                  fill="#fffbe8"
                />
              </g>
            ) : (
              <g>
                <rect
                  x={x}
                  y={y}
                  width={SHUTTER}
                  height={SHUTTER}
                  rx="4"
                  fill={`url(#${id}-slats)`}
                />
                <rect
                  x={x + 6}
                  y={y + 6}
                  width={SHUTTER - 12}
                  height={SHUTTER - 12}
                  rx="2"
                  fill="none"
                  stroke="#6c5a86"
                  strokeWidth="1.4"
                  strokeDasharray="3 2"
                />
              </g>
            )}
            {fault === i && (
              <rect
                x={x - 5}
                y={y - 5}
                width={SHUTTER + 10}
                height={SHUTTER + 10}
                rx="8"
                fill="none"
                stroke={miss}
                strokeWidth="3"
              />
            )}
          </g>
        );
      })}
      {/* The place values, always 16, 8, 4, 2, 1 from the front. */}
      {PLACES.map((place, i) => (
        <g key={place}>
          <rect
            x={CX[i] - 15}
            y={RAIL_Y + 49}
            width="30"
            height="16"
            rx="4"
            fill="#241a33"
            stroke={brass}
            strokeWidth="1"
          />
          <text
            x={CX[i]}
            y={RAIL_Y + 61}
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill={brassLight}
          >
            {place}
          </text>
        </g>
      ))}
    </g>
  );
}

/** Hanging brass counterweights above the shutters, largest for 16. */
function Weights({ id, row }: { id: string; row: string }) {
  return (
    <g>
      <rect x="44" y="80" width="244" height="5" rx="2.5" fill={brassDark} />
      {PLACES.map((place, i) => {
        const w = 12 + Math.log2(place) * 4;
        const h = 10 + Math.log2(place) * 2.4;
        const top = 104 - h / 2;
        const open = row[i] === '1';
        return (
          <g key={place} opacity={open ? 1 : 0.62}>
            <line
              x1={CX[i]}
              y1="84"
              x2={CX[i]}
              y2={top}
              stroke="#8b7a99"
              strokeWidth="1.2"
              strokeDasharray="2 1.5"
            />
            <path
              d={`M${CX[i] - w / 2 + 3} ${top} H${CX[i] + w / 2 - 3} L${CX[i] + w / 2} ${top + h} H${CX[i] - w / 2}z`}
              fill={`url(#${id}-brass)`}
              stroke={brassDark}
              strokeWidth="0.8"
            />
            <text
              x={CX[i]}
              y={top + h / 2 + 3.6}
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill="#3a2612"
            >
              {place}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Four bridges between neighbouring shutters: solid arcs with arrows, or broken dashes. */
function Bridges({
  bridges,
  kind,
  fault,
  onToggle,
}: {
  bridges: string;
  kind: 'carry' | 'loan';
  fault: number | null;
  onToggle?: (i: number) => void;
}) {
  return (
    <g>
      {BRIDGE_KEYS.map((key, i) => {
        const a = CX[i] + 10;
        const b = CX[i + 1] - 10;
        const mid = (CX[i] + CX[i + 1]) / 2;
        const on = bridges[i] === '1';
        const base = 120;
        const top = 88;
        const d = `M${a} ${base} Q${mid} ${top - 14} ${b} ${base}`;
        // Arrow at the destination end: a carry lands on the left, a loan on the right.
        const tip = kind === 'carry' ? a : b;
        const dir = kind === 'carry' ? -1 : 1;
        return (
          <g
            key={key}
            className={onToggle ? 'ls-game-touch' : undefined}
            onClick={onToggle ? () => onToggle(i) : undefined}
          >
            <rect
              x={a - 4}
              y={top - 10}
              width={b - a + 8}
              height={base - top + 14}
              fill="#000"
              opacity="0"
            />
            {fault === i && (
              <ellipse
                cx={mid}
                cy={top + 12}
                rx="27"
                ry="22"
                fill="none"
                stroke={miss}
                strokeWidth="3"
                strokeDasharray={bridges[i] === '1' ? undefined : '5 3'}
              />
            )}
            {on ? (
              <g>
                <path
                  d={d}
                  fill="none"
                  stroke="#3a2612"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={brass}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={brassLight}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d={`M${tip} ${base + 4} l${-dir * 6} -9 l${dir * 9} 1z`}
                  fill={brassLight}
                  stroke="#3a2612"
                  strokeWidth="1"
                />
                {kind === 'carry' ? (
                  <g>
                    <circle
                      cx={mid}
                      cy={top + 1}
                      r="7"
                      fill={glowGold}
                      opacity="0.35"
                    />
                    <circle
                      cx={mid}
                      cy={top + 1}
                      r="4.2"
                      fill={glowGold}
                      stroke="#a8741c"
                    />
                  </g>
                ) : (
                  <g>
                    <circle
                      cx={mid - 4}
                      cy={top + 1}
                      r="3.4"
                      fill="#9fe7ff"
                      stroke="#2f7896"
                    />
                    <circle
                      cx={mid + 4}
                      cy={top + 1}
                      r="3.4"
                      fill="#9fe7ff"
                      stroke="#2f7896"
                    />
                  </g>
                )}
              </g>
            ) : (
              <g>
                <path
                  d={d}
                  fill="none"
                  stroke="#6d5d84"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                />
                <circle
                  cx={mid}
                  cy={top + 1}
                  r="3"
                  fill="none"
                  stroke="#6d5d84"
                  strokeWidth="1.2"
                />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** The projectionist's desk along the bottom, with a spare reel and a tin of tokens. */
function Desk({ id }: { id: string }) {
  return (
    <g>
      <rect x="0" y="220" width="298" height="40" fill={`url(#${id}-wood)`} />
      <rect x="0" y="220" width="298" height="2.5" fill="#8a5a3a" />
      <rect
        x="0"
        y="222.5"
        width="298"
        height="1.5"
        fill="#1a0f0a"
        opacity="0.5"
      />
      {[30, 96, 170, 236].map((x) => (
        <path
          key={x}
          d={`M${x} 232 q24 -3 48 1 M${x + 10} 246 q30 3 52 -1`}
          stroke="#6e4630"
          strokeWidth="1"
          fill="none"
          opacity="0.7"
        />
      ))}
      {/* A spare reel lying at the corner of the desk. */}
      <g transform="translate(20 246)">
        <ellipse cx="0" cy="3" rx="19" ry="7" fill="#000" opacity="0.3" />
        <ellipse
          cx="0"
          cy="0"
          rx="18"
          ry="7.5"
          fill="#8a929e"
          stroke="#3a3f48"
        />
        <ellipse cx="0" cy="-1" rx="12" ry="4.6" fill="#3a281c" />
        <ellipse cx="0" cy="-1.5" rx="3.4" ry="1.5" fill="#b7bec8" />
      </g>
      {/* A tin of light tokens. */}
      <g transform="translate(282 244)">
        <ellipse cx="0" cy="6" rx="12" ry="4" fill="#000" opacity="0.3" />
        <rect x="-10" y="-6" width="20" height="11" rx="2" fill="#5a6270" />
        <ellipse cx="0" cy="-6" rx="10" ry="3.6" fill="#7d8796" />
        {[-4, 1, 5].map((dx, k) => (
          <circle
            key={dx}
            cx={dx}
            cy={-7 + (k % 2)}
            r="2.4"
            fill={glowGold}
            stroke="#a8741c"
            strokeWidth="0.6"
          />
        ))}
      </g>
    </g>
  );
}

/** Piri the gecko, drawn facing right; `at` is the middle of the body. */
function Piri({
  x,
  y,
  scale = 1,
  turn = 0,
  happy = false,
}: {
  x: number;
  y: number;
  scale?: number;
  turn?: number;
  happy?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <ellipse cx="1" cy="4.5" rx="11" ry="2.4" fill="#000" opacity="0.18" />
      {/* Tail curling behind. */}
      <path
        d="M-7 0 Q-16 1 -17 -5 Q-18 -11 -12 -10 Q-9 -9 -11 -6"
        fill="none"
        stroke={gecko}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      {/* Legs with round toe pads. */}
      {[
        [-5, 1, -9, 5],
        [-4, -1, -8, -5],
        [5, 1, 9, 5],
        [5, -1, 9, -5],
      ].map(([x1, y1, x2, y2]) => (
        <g key={`${x1}${y1}`}>
          <path
            d={`M${x1} ${y1} L${x2} ${y2}`}
            stroke={geckoDark}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx={x2} cy={y2} r="1.4" fill={geckoDark} />
        </g>
      ))}
      <ellipse cx="0" cy="0" rx="9" ry="4.4" fill={gecko} />
      <ellipse cx="11" cy="-1" rx="5" ry="3.8" fill={gecko} />
      {[-4, 0, 4].map((s) => (
        <circle key={s} cx={s} cy="-1" r="1.1" fill={geckoDark} />
      ))}
      <circle cx="12.5" cy="-2.4" r="1.6" fill="#fff" />
      <circle cx="13" cy="-2.4" r="0.9" fill={night} />
      {happy && (
        <path
          d="M12 1 q2 1.6 3.6 0"
          fill="none"
          stroke={night}
          strokeWidth="0.8"
        />
      )}
    </g>
  );
}

/* ---------- The screen ---------- */

const SCREEN = { x: 306, y: 30, w: 162, h: 142 } as const;
const CELL = 15;
const STEP = 17;
const INSERT = { x: 314, y: 42 } as const;

function Insert({
  rows,
  edit,
  solved,
  wrong,
}: {
  rows: readonly string[];
  edit: number;
  solved: boolean;
  wrong: boolean;
}) {
  return (
    <g>
      <rect
        x={INSERT.x - 5}
        y={INSERT.y - 5}
        width={STEP * 5 + 8}
        height={STEP * 5 + 8}
        rx="3"
        fill="#1c1426"
        stroke="#0d0913"
        strokeWidth="1.5"
      />
      {rows.map((r, j) =>
        [...r].map((digit, i) => {
          const x = INSERT.x + i * STEP;
          const y = INSERT.y + j * STEP;
          return digit === '1' ? (
            <g key={`${i}-${j}`}>
              <rect
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                rx="2"
                fill="#ffe7a3"
              />
              <circle
                cx={x + CELL / 2}
                cy={y + CELL / 2}
                r="2.6"
                fill="#e3a83a"
              />
            </g>
          ) : (
            <rect
              key={`${i}-${j}`}
              x={x + 0.5}
              y={y + 0.5}
              width={CELL - 1}
              height={CELL - 1}
              rx="2"
              fill="#2f2540"
              stroke="#56486c"
              strokeWidth="1"
            />
          );
        }),
      )}
      <rect
        x={INSERT.x - 3}
        y={INSERT.y + edit * STEP - 2.5}
        width={STEP * 5 + 4}
        height={CELL + 5}
        rx="3"
        fill="none"
        stroke={solved ? good : wrong ? miss : '#ffffff'}
        strokeWidth="2"
        strokeDasharray={solved ? undefined : '4 3'}
      />
      <path
        d={`M${INSERT.x - 8} ${INSERT.y + edit * STEP + CELL / 2} l-5 -4.5 v9z`}
        fill={solved ? good : '#ffffff'}
      />
    </g>
  );
}

/** The scene's own still, drawn behind and beside the film insert. */
function Still({
  id,
  prop,
  solved,
  card,
}: {
  id: string;
  prop: Prop;
  solved: boolean;
  card: string;
}) {
  const { x, y, w, h } = SCREEN;
  const ground = y + h - 16;
  const dusk = prop === 'sky' && solved && card === 'night';
  const noon = prop === 'sky' && solved && card === 'noon';
  const skyTop = dusk ? '#1d2552' : noon ? '#8fd3ff' : '#f4c9a8';
  const skyLow = dusk ? '#4b3b78' : noon ? '#e9f7ff' : '#fbe7c6';
  const ink = '#4a3f6b';
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyLow} />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect x={x} y={y} width={w} height={h} rx="3" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-sky)`} />
        <rect x={x} y={ground} width={w} height="16" fill="#cdb3a0" />
        <rect x={x} y={ground} width={w} height="2" fill="#a88c7c" />
        {prop === 'roof' && (
          <g>
            <path
              d={`M${x} ${ground} V138 L${x + 30} 130 L${x + 52} 138 V${ground}z M${x + 96} ${ground} V128 L${x + 122} 112 L${x + 148} 128 V${ground}z`}
              fill={ink}
            />
            <rect x={x + 136} y="112" width="8" height="12" fill={ink} />
            <rect x={x + 108} y="134" width="8" height="10" fill="#ffd98a" />
            <rect x={x + 126} y="134" width="8" height="10" fill="#ffd98a" />
            {solved &&
              [104, 122, 140].map((ax, k) => (
                <g key={ax} stroke={ink} strokeWidth="2" strokeLinecap="round">
                  <line
                    x1={x + ax}
                    y1={118 - (k === 1 ? 6 : 0)}
                    x2={x + ax}
                    y2={88 - k * 6}
                  />
                  <line
                    x1={x + ax - 7}
                    y1={92 - k * 6}
                    x2={x + ax + 7}
                    y2={92 - k * 6}
                  />
                  <line
                    x1={x + ax - 5}
                    y1={98 - k * 6}
                    x2={x + ax + 5}
                    y2={98 - k * 6}
                  />
                </g>
              ))}
          </g>
        )}
        {prop === 'lamp' && (
          <g>
            <rect
              x={x + 128}
              y="70"
              width="4"
              height={ground - 70}
              fill={ink}
            />
            <path
              d={`M${x + 130} 72 h14 v4`}
              stroke={ink}
              strokeWidth="3"
              fill="none"
            />
            <path
              d={`M${x + 138} 76 h12 l-3 9 h-6z`}
              fill={solved ? '#fff0b5' : ink}
            />
            {solved && (
              <g>
                <circle cx={x + 144} cy="82" r="16" fill={`url(#${id}-halo)`} />
                <path
                  d={`M${x + 140} 86 L${x + 118} ${ground} H${x + 160} L${x + 148} 86z`}
                  fill="#fff3b8"
                  opacity="0.45"
                />
              </g>
            )}
            <rect
              x={x + 122}
              y={ground - 6}
              width="16"
              height="6"
              rx="2"
              fill={ink}
            />
          </g>
        )}
        {prop === 'sign' && (
          <g>
            <rect
              x={x + 96}
              y="98"
              width="62"
              height={ground - 98}
              fill={ink}
            />
            <rect
              x={x + 100}
              y="90"
              width="54"
              height="16"
              rx="2"
              fill="#f7e2b0"
              stroke={ink}
            />
            <text
              x={x + 127}
              y="102"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={ink}
              transform={
                solved ? undefined : `translate(${2 * (x + 127)} 0) scale(-1 1)`
              }
            >
              TEA
            </text>
            <rect
              x={x + 104}
              y="112"
              width="46"
              height={solved ? 6 : ground - 116}
              fill="#d98b6b"
            />
            {solved && (
              <rect
                x={x + 104}
                y="118"
                width="46"
                height={ground - 122}
                fill="#ffe4a0"
              />
            )}
            {[0, 1, 2, 3, 4].map((k) => (
              <path
                key={k}
                d={`M${x + 96 + k * 12.4} 108 h12.4 v6 q-6.2 4 -12.4 0z`}
                fill={k % 2 ? '#f7e2b0' : '#c2475d'}
              />
            ))}
          </g>
        )}
        {prop === 'bell' && (
          <g>
            <path
              d={`M${x + 104} ${ground} V86 L${x + 127} 62 L${x + 150} 86 V${ground}z`}
              fill={ink}
            />
            <path
              d={`M${x + 115} 120 V100 a12 12 0 0 1 24 0 V120z`}
              fill="#f9dcb5"
            />
            <line
              x1={x + 127}
              y1="88"
              x2={x + 127}
              y2={solved ? 96 : 104}
              stroke="#7a5a3a"
              strokeWidth="1.2"
            />
            <path
              d={
                solved
                  ? `M${x + 120} 106 q0 -10 7 -10 q7 0 7 10 l2 2 h-18z`
                  : `M${x + 121} 116 q0 -10 7 -10 q7 0 7 10 l2 2 h-18z`
              }
              fill={brass}
              stroke={brassDark}
              transform={solved ? undefined : `rotate(18 ${x + 128} 110)`}
            />
            {solved && (
              <path
                d={`M${x + 110} 100 q-4 4 0 8 M${x + 144} 100 q4 4 0 8`}
                stroke="#fff6d8"
                strokeWidth="1.5"
                fill="none"
              />
            )}
          </g>
        )}
        {prop === 'tram' && (
          <g>
            <line
              x1={x}
              y1="76"
              x2={x + w}
              y2="70"
              stroke={ink}
              strokeWidth="1.2"
            />
            <line
              x1={x + 120}
              y1="73"
              x2={x + 128}
              y2="96"
              stroke={ink}
              strokeWidth="1.5"
            />
            <rect
              x={x + 94}
              y="96"
              width="64"
              height="36"
              rx="6"
              fill="#c2475d"
              stroke={ink}
              strokeWidth="1.5"
            />
            {[0, 1, 2].map((k) => (
              <rect
                key={k}
                x={x + 100 + k * 13}
                y="102"
                width="10"
                height="11"
                rx="2"
                fill="#ffe7a3"
              />
            ))}
            <rect
              x={x + 140}
              y="102"
              width="12"
              height="28"
              rx="1.5"
              fill={ink}
            />
            <circle cx={x + 108} cy="134" r="5" fill={ink} />
            <circle cx={x + 146} cy="134" r="5" fill={ink} />
            {/* The boarding ramp: up against the door, or down to the street. */}
            <path
              d={
                solved
                  ? `M${x + 140} 130 L${x + 130} ${ground} h4 L${x + 152} 130z`
                  : `M${x + 141} 130 v-24 h3 v24z`
              }
              fill={brass}
              stroke={brassDark}
            />
          </g>
        )}
        {(prop === 'flag' || prop === 'market') && (
          <g>
            {prop === 'market' && (
              <g>
                <rect
                  x={x + 96}
                  y="116"
                  width="60"
                  height={ground - 116}
                  fill={ink}
                />
                {[0, 1, 2, 3, 4].map((k) => (
                  <path
                    key={k}
                    d={`M${x + 94 + k * 13} 110 h13 v8 q-6.5 4 -13 0z`}
                    fill={k % 2 ? '#f7e2b0' : '#2f8f83'}
                  />
                ))}
                <circle cx={x + 112} cy="130" r="5" fill="#f2a541" />
                <circle cx={x + 124} cy="132" r="5" fill="#e3584b" />
                <circle cx={x + 136} cy="130" r="5" fill="#9cc65b" />
              </g>
            )}
            <rect
              x={x + 120}
              y={prop === 'market' ? 66 : 60}
              width="3"
              height={prop === 'market' ? 46 : ground - 60}
              fill={ink}
            />
            {solved ? (
              <g>
                <path
                  d={`M${x + 123} ${prop === 'market' ? 68 : 62} h32 q-4 9 0 18 h-32z`}
                  fill={prop === 'market' ? '#2f8f83' : '#c2475d'}
                />
                <circle
                  cx={x + 137}
                  cy={prop === 'market' ? 77 : 71}
                  r="4.5"
                  fill="#f7e2b0"
                />
                <path
                  d={`M${x + 139} ${prop === 'market' ? 74 : 68} l4 3 l-4 3`}
                  fill="#f7e2b0"
                />
              </g>
            ) : prop === 'market' ? (
              <g>
                <path
                  d={`M${x + 120} 68 h-30 q4 9 0 18 h30z`}
                  fill="#2f8f83"
                  opacity="0.85"
                />
                <circle
                  cx={x + 106}
                  cy="77"
                  r="4.5"
                  fill="#f7e2b0"
                  opacity="0.8"
                />
              </g>
            ) : (
              <path
                d={`M${x + 123} 62 q5 10 1 22 q4 10 0 20 l3 1 q4 -12 0 -21 q4 -12 -1 -22z`}
                fill="#c2475d"
              />
            )}
          </g>
        )}
        {prop === 'signal' && (
          <g>
            <line
              x1={x}
              y1={ground - 3}
              x2={x + w}
              y2={ground - 3}
              stroke={ink}
              strokeWidth="2"
            />
            <rect
              x={x + 126}
              y="64"
              width="4"
              height={ground - 64}
              fill={ink}
            />
            <rect
              x={x + 119}
              y="72"
              width="10"
              height="22"
              rx="2"
              fill="#2a2440"
            />
            <circle
              cx={x + 124}
              cy="78"
              r="3"
              fill={solved ? '#5ff08a' : '#5a4f72'}
            />
            <circle
              cx={x + 124}
              cy="88"
              r="3"
              fill={solved ? '#5a4f72' : '#ff6b5b'}
            />
            <g transform={`rotate(${solved ? -40 : 0} ${x + 130} 70)`}>
              <rect
                x={x + 130}
                y="67"
                width="26"
                height="6"
                fill="#e3584b"
                stroke={ink}
              />
              <rect x={x + 144} y="67" width="5" height="6" fill="#f7e2b0" />
            </g>
          </g>
        )}
        {prop === 'popcorn' && (
          <g>
            <rect
              x={x + 100}
              y="104"
              width="48"
              height="30"
              rx="3"
              fill="#c2475d"
              stroke={ink}
              strokeWidth="1.5"
            />
            <rect
              x={x + 104}
              y="84"
              width="40"
              height="22"
              fill="#fff6e0"
              opacity="0.7"
              stroke={ink}
            />
            {[0, 1, 2, 3, 4, 5, 6].map((k) => (
              <circle
                key={k}
                cx={x + 108 + k * 5.2}
                cy={(solved ? 88 : 100) + (k % 2) * 4}
                r="3.4"
                fill="#fff3cf"
                stroke="#e3b04b"
                strokeWidth="0.8"
              />
            ))}
            <circle cx={x + 108} cy="138" r="6" fill={ink} />
            <circle cx={x + 140} cy="138" r="6" fill={ink} />
            <line
              x1={x + 148}
              y1="110"
              x2={x + 160}
              y2="102"
              stroke={ink}
              strokeWidth="2"
            />
            {solved && (
              <path
                d={`M${x + 90} 116 h-8 M${x + 92} 124 h-12 M${x + 90} 132 h-7`}
                stroke={ink}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}
          </g>
        )}
        {prop === 'ticket' && (
          <g transform={`rotate(-8 ${x + 126} 110)`}>
            <path
              d={`M${x + 96} 92 h60 v12 a5 5 0 0 0 0 10 v12 h-60 v-12 a5 5 0 0 0 0 -10z`}
              fill="#f7e2b0"
              stroke={ink}
              strokeWidth="1.5"
            />
            <line
              x1={x + 140}
              y1="92"
              x2={x + 140}
              y2="126"
              stroke={ink}
              strokeDasharray="2 2"
            />
            <text
              x={x + 118}
              y="106"
              textAnchor="middle"
              fontSize="8"
              fontWeight="800"
              fill={ink}
            >
              ADMIT
            </text>
            <text
              x={x + 118}
              y="117"
              textAnchor="middle"
              fontSize="8"
              fontWeight="800"
              fill={ink}
            >
              ONE
            </text>
            {solved &&
              [0, 1].map((k) => (
                <circle
                  key={k}
                  cx={x + 148}
                  cy={100 + k * 18}
                  r="2.6"
                  fill={night}
                />
              ))}
          </g>
        )}
        {prop === 'finale' &&
          (card === 'tram' ? (
            <g>
              <path
                d={`M${x} 70 Q${x + 80} 90 ${x + w} 62`}
                stroke="#5b4630"
                strokeWidth="3"
                fill="none"
              />
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <rect
                  key={k}
                  x={x + 100 + k * 10}
                  y={74 - k * 0.8}
                  width="6"
                  height="5"
                  fill="#2f2018"
                />
              ))}
              <g transform={solved ? `translate(14 -6)` : undefined}>
                <rect
                  x={x + 108}
                  y="84"
                  width="30"
                  height="18"
                  rx="4"
                  fill="#2f8f83"
                  stroke={ink}
                />
                <line
                  x1={x + 123}
                  y1="84"
                  x2={x + 123}
                  y2="76"
                  stroke={ink}
                  strokeWidth="1.5"
                />
                <circle cx={x + 123} cy="75" r="2.4" fill={ink} />
              </g>
            </g>
          ) : (
            <g>
              <path
                d={`M${x + 102} ${ground} V96 a24 24 0 0 1 48 0 V${ground} h-10 V98 a14 14 0 0 0 -28 0 V${ground}z`}
                fill={ink}
              />
              <path
                d={`M${x + 112} ${ground} V98 a14 14 0 0 1 28 0 V${ground}z`}
                fill={solved ? '#bfe6a8' : '#6c5f8e'}
              />
              {solved && (
                <g>
                  <circle cx={x + 120} cy={ground - 8} r="5" fill="#6fae5c" />
                  <circle cx={x + 132} cy={ground - 10} r="6" fill="#5b9a4d" />
                </g>
              )}
            </g>
          ))}
        {prop === 'sky' && (
          <g>
            <text
              x={x + 126}
              y="94"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={dusk ? '#f4ecdc' : ink}
            >
              THE END
            </text>
            {dusk &&
              [
                [104, 52],
                [150, 46],
                [128, 66],
                [156, 78],
              ].map(([sx, sy]) => (
                <path
                  key={sx}
                  d={`M${x + sx} ${sy - 5} l1.6 3.4 l3.4 1.6 l-3.4 1.6 l-1.6 3.4 l-1.6 -3.4 l-3.4 -1.6 l3.4 -1.6z`}
                  fill="#fff4c9"
                />
              ))}
            {noon && (
              <g>
                <circle cx={x + 146} cy="52" r="9" fill="#ffd166" />
                {[104, 140].map((px) => (
                  <g key={px}>
                    <line
                      x1={x + px}
                      y1="104"
                      x2={x + px}
                      y2="128"
                      stroke={ink}
                      strokeWidth="1.5"
                    />
                    <path
                      d={`M${x + px} 104 l14 4 l-14 4z`}
                      fill={px === 104 ? '#c2475d' : '#2f8f83'}
                    />
                  </g>
                ))}
              </g>
            )}
          </g>
        )}
      </g>
    </g>
  );
}

/** Where Piri sits: waiting on the frame, or at the prop once it works. */
function piriSpot(prop: Prop, solved: boolean, card: string) {
  const { x } = SCREEN;
  if (!solved) return { x: INSERT.x + 36, y: INSERT.y - 9, turn: 0 };
  switch (prop) {
    case 'roof':
      return { x: x + 122, y: 72, turn: 0 };
    case 'lamp':
      return { x: x + 138, y: 66, turn: 0 };
    case 'sign':
      return { x: x + 126, y: 84, turn: 0 };
    case 'bell':
      return { x: x + 127, y: 58, turn: 0 };
    case 'tram':
      return { x: x + 136, y: 92, turn: 0 };
    case 'flag':
      return { x: x + 140, y: 56, turn: 0 };
    case 'signal':
      return { x: x + 140, y: 58, turn: -40 };
    case 'finale':
      return card === 'tram'
        ? { x: x + 136, y: 75, turn: -8 }
        : { x: x + 126, y: SCREEN.y + SCREEN.h - 22, turn: 0 };
    case 'market':
      return { x: x + 138, y: 104, turn: 0 };
    case 'popcorn':
      return { x: x + 124, y: 80, turn: 0 };
    case 'ticket':
      return { x: x + 140, y: 84, turn: -8 };
    default:
      return { x: x + 128, y: 138, turn: 0 };
  }
}

function Screen({
  id,
  data,
  setup,
  row,
  solved,
  wrong,
}: {
  id: string;
  data: FilmData;
  setup: Setup;
  row: string;
  solved: boolean;
  wrong: boolean;
}) {
  const { x, y, w, h } = SCREEN;
  const card = data.mode === 'cut' ? chosenCard(data, setup).id : '';
  const { rows, edit } = insertRows(data, setup, row);
  const spot = piriSpot(data.prop, solved, card);
  return (
    <g>
      <Shadow dy={5} opacity={0.4}>
        <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx="6" />
      </Shadow>
      <rect
        x={x - 8}
        y={y - 8}
        width={w + 16}
        height={h + 16}
        rx="6"
        fill={`url(#${id}-wood)`}
        stroke={brassDark}
      />
      <rect
        x={x - 3}
        y={y - 3}
        width={w + 6}
        height={h + 6}
        rx="4"
        fill="none"
        stroke={brass}
        strokeWidth="1.5"
      />
      <Still id={id} prop={data.prop} solved={solved} card={card} />
      <Insert rows={rows} edit={edit} solved={solved} wrong={wrong} />
      <Piri x={spot.x} y={spot.y} turn={spot.turn} happy={solved} />
      {/* Curtain swags on the frame's top corners. */}
      <path
        d={`M${x - 8} ${y - 8} h30 q-6 22 -30 40z`}
        fill={`url(#${id}-curtain)`}
      />
      <path
        d={`M${x + w + 8} ${y - 8} h-30 q6 22 30 40z`}
        fill={`url(#${id}-curtain)`}
      />
      {solved && (
        <g>
          {/* A burst of light around Piri, and the pinned still marker. */}
          <circle
            cx={spot.x + 4}
            cy={spot.y}
            r="16"
            fill={`url(#${id}-halo)`}
          />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path
              key={a}
              d="M0 -3 L1 -1 L3 0 L1 1 L0 3 L-1 1 L-3 0 L-1 -1z"
              fill="#fffbe8"
              transform={`translate(${spot.x + 4 + Math.cos((a * Math.PI) / 180) * 18} ${spot.y + Math.sin((a * Math.PI) / 180) * 13}) scale(1.3)`}
            />
          ))}
          <Tab
            x={x + 34}
            y={y + h - 8}
            text="★ Pinned"
            fill="#1d6b5a"
            size={11}
          />
        </g>
      )}
    </g>
  );
}

/* ---------- Trays under the screen ---------- */

function Canister({
  x,
  y,
  label,
  caption,
  fault = false,
  dial = false,
}: {
  x: number;
  y: number;
  label: string;
  caption: string;
  fault?: boolean;
  dial?: boolean;
}) {
  return (
    <g>
      <Shadow dy={3} opacity={0.35}>
        <ellipse cx={x} cy={y + 2} rx="30" ry="28" />
      </Shadow>
      <circle
        cx={x}
        cy={y}
        r="28"
        fill="#8a929e"
        stroke="#3a3f48"
        strokeWidth="1.5"
      />
      <circle cx={x} cy={y} r="24" fill="#b7bec8" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle
          key={a}
          cx={x + Math.cos((a * Math.PI) / 180) * 17}
          cy={y + Math.sin((a * Math.PI) / 180) * 17}
          r="3"
          fill="#8a929e"
        />
      ))}
      <rect
        x={x - 17}
        y={y - 10}
        width="34"
        height="20"
        rx="4"
        fill={dial ? '#241a33' : cream}
        stroke={fault ? miss : dial ? brass : '#6b5a3a'}
        strokeWidth={fault ? 2.5 : 1.2}
      />
      <text
        x={x}
        y={y + 5.5}
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill={dial ? brassLight : '#3a2612'}
      >
        {label}
      </text>
      <text
        x={x}
        y={y + 42}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill={textDim}
      >
        {caption}
      </text>
    </g>
  );
}

/** A key to the shapes, so the picture reads without colour. */
function Legend({
  x,
  y,
  kind,
}: {
  x: number;
  y: number;
  kind?: 'carry' | 'loan';
}) {
  return (
    <g fontSize="11" fontWeight="700" fill={textLight}>
      <rect
        x={x}
        y={y}
        width="96"
        height={kind ? 58 : 40}
        rx="6"
        fill="#ffffff"
        opacity="0.06"
      />
      <rect x={x + 7} y={y + 7} width="11" height="11" rx="2" fill={glowGold} />
      <circle cx={x + 12.5} cy={y + 12.5} r="2.4" fill="#c98b22" />
      <text x={x + 24} y={y + 16.5}>
        open = 1
      </text>
      <rect
        x={x + 7.5}
        y={y + 24.5}
        width="10"
        height="10"
        rx="2"
        fill="none"
        stroke="#9e8cba"
        strokeDasharray="2.4 1.6"
      />
      <text x={x + 24} y={y + 33.5}>
        closed = 0
      </text>
      {kind && (
        <g>
          <path
            d={`M${x + 6} ${y + 52} q6 -10 12 0`}
            fill="none"
            stroke={brass}
            strokeWidth="2.5"
          />
          <text x={x + 24} y={y + 51}>
            {kind === 'carry' ? 'carry ← left' : 'loan → right'}
          </text>
        </g>
      )}
    </g>
  );
}

/** A negative card for the finale or the bonus, with its embossed icon. */
function NegativeCard({
  x,
  y,
  name,
  row,
  icon,
  chosen,
  onPick,
}: {
  x: number;
  y: number;
  name: string;
  row: string;
  icon: string;
  chosen: boolean;
  onPick?: () => void;
}) {
  const top = chosen ? y - 4 : y;
  return (
    <g className={onPick ? 'ls-game-touch' : undefined} onClick={onPick}>
      <Shadow dy={chosen ? 6 : 3} opacity={0.4}>
        <rect x={x} y={top} width="80" height="62" rx="7" />
      </Shadow>
      <rect
        x={x}
        y={top}
        width="80"
        height="62"
        rx="7"
        fill={chosen ? '#3b2c55' : '#251b36'}
        stroke={chosen ? glowGold : '#5d4f70'}
        strokeWidth={chosen ? 2.5 : 1.2}
        strokeDasharray={chosen ? undefined : '4 3'}
      />
      <g
        transform={`translate(${x + 18} ${top + 20})`}
        stroke={chosen ? glowGold : textDim}
        fill="none"
        strokeWidth="2"
      >
        {icon === 'arch' && (
          <path d="M-9 9 V0 a9 9 0 0 1 18 0 V9 M-4 9 V1 a4 4 0 0 1 8 0 V9" />
        )}
        {icon === 'tram' && (
          <g>
            <rect x="-9" y="-3" width="18" height="10" rx="2" />
            <path d="M0 -3 V-9 M-12 -9 H12" />
          </g>
        )}
        {icon === 'night' && (
          <path d="M3 -8 a8 8 0 1 0 6 12 a7 7 0 0 1 -6 -12z" />
        )}
        {icon === 'noon' && (
          <g>
            <circle r="4.5" />
            <path d="M0 -9 V-7 M0 7 V9 M-9 0 H-7 M7 0 H9 M-6 -6 l1.4 1.4 M4.6 4.6 L6 6 M-6 6 l1.4 -1.4 M4.6 -4.6 L6 -6" />
          </g>
        )}
      </g>
      <text
        x={x + 52}
        y={top + 24}
        textAnchor="middle"
        fontSize="12"
        fontWeight="800"
        fill={chosen ? cream : textDim}
      >
        {name}
      </text>
      {[...row].map((d, i) => (
        <rect
          key={i}
          x={x + 9 + i * 13}
          y={top + 38}
          width="10"
          height="10"
          rx="2"
          fill={d === '1' ? glowGold : 'none'}
          stroke={d === '1' ? '#c98b22' : '#8a7aa6'}
          strokeDasharray={d === '1' ? undefined : '2 1.5'}
        />
      ))}
      {chosen && (
        <g>
          <circle cx={x + 72} cy={top + 8} r="7" fill={glowGold} />
          <path
            d={`M${x + 68.5} ${top + 8} l2.5 2.6 l4.5 -5`}
            stroke="#3a2612"
            strokeWidth="1.8"
            fill="none"
          />
        </g>
      )}
    </g>
  );
}

const ICONS: Readonly<Record<string, string>> = {
  arch: 'arch',
  tram: 'tram',
  night: 'night',
  noon: 'noon',
};

/* ---------- Support views ---------- */

function UnitStrips({ row, target }: { row: string; target: number }) {
  // A tray with as many places as the order, filled by the open shutters' units.
  const units: string[] = [];
  PLACES.forEach((place, i) => {
    if (row[i] === '1')
      for (let k = 0; k < place; k += 1)
        units.push(['#ffd166', '#ffb36b', '#9fe7ff', '#ff9fd2', '#b5f28a'][i]);
  });
  const slots = Math.min(Math.max(units.length, target), 22);
  return (
    <g>
      <rect
        x="42"
        y="212"
        width="248"
        height="44"
        rx="6"
        fill="#1d1530"
        stroke="#5d4f70"
      />
      <text x="50" y="226" fontSize="11" fontWeight="800" fill={textDim}>
        {`${target} places`}
      </text>
      {Array.from({ length: slots }, (_, k) => {
        const over = k >= target;
        return (
          <rect
            key={k}
            x={104 + k * 8.2}
            y="217"
            width="6.6"
            height="11"
            rx="1.5"
            fill={units[k] ?? 'none'}
            stroke={over ? miss : '#9e8cba'}
            strokeWidth={over ? 1.4 : 0.8}
          />
        );
      })}
      {PLACES.map((place, i) => (
        <g key={place}>
          {Array.from({ length: place }, (_, k) => (
            <rect
              key={k}
              x={CX[i] - 16 + (k % 8) * 4}
              y={236 + Math.floor(k / 8) * 5}
              width="3.4"
              height="4"
              fill={
                row[i] === '1'
                  ? ['#ffd166', '#ffb36b', '#9fe7ff', '#ff9fd2', '#b5f28a'][i]
                  : '#5d4f70'
              }
            />
          ))}
        </g>
      ))}
    </g>
  );
}

/** Tokens in each column: the two inputs, plus any unit arriving from the right. */
function CarryCounts({
  data,
  highlight,
}: {
  data: Extract<FilmData, { mode: 'mix' }>;
  highlight?: number;
}) {
  const { columns } = carryTrace(data.a, data.b);
  return (
    <g>
      <rect
        x="42"
        y="212"
        width="248"
        height="42"
        rx="6"
        fill="#1d1530"
        stroke="#5d4f70"
      />
      {columns.map((col, i) => {
        const discs = [
          ...Array(col.top).fill('top'),
          ...Array(col.bottom).fill('bottom'),
          ...Array(col.incoming).fill('arrive'),
        ];
        return (
          <g key={col.place}>
            {discs.map((kind, k) => (
              <circle
                key={k}
                cx={CX[i] - (discs.length - 1) * 5 + k * 10}
                cy="226"
                r="4.2"
                fill={kind === 'arrive' ? 'none' : glowGold}
                stroke={kind === 'arrive' ? glowGold : '#a8741c'}
                strokeDasharray={kind === 'arrive' ? '2 1.5' : undefined}
                strokeWidth="1.3"
              />
            ))}
            {col.total >= 2 && (
              <path
                d={`M${CX[i] - (discs.length - 1) * 5 - 6} 234 v4 h${20} v-4`}
                fill="none"
                stroke={i === highlight ? '#ff7ac6' : textLight}
                strokeWidth="1.4"
              />
            )}
            <text
              x={CX[i]}
              y="250"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={textDim}
            >
              {col.total === 0 ? '·' : `${col.total}`}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Paid and remaining pieces, with the loans split into halves. */
function BorrowBars({ stock, cut }: { stock: number; cut: number }) {
  const { columns } = borrowTrace(stock, cut);
  return (
    <g>
      <rect
        x="42"
        y="212"
        width="248"
        height="42"
        rx="6"
        fill="#1d1530"
        stroke="#5d4f70"
      />
      {columns.map((col, i) => {
        const pieces = col.keep + col.cut;
        return (
          <g key={col.place}>
            {Array.from({ length: Math.max(pieces, 0) }, (_, k) => {
              const paid = k >= col.keep;
              return (
                <g key={k}>
                  <rect
                    x={CX[i] - 15 + k * 16}
                    y="218"
                    width="13"
                    height="13"
                    rx="2"
                    fill={paid ? 'none' : '#9fe7ff'}
                    stroke={paid ? miss : '#2f7896'}
                    strokeWidth="1.3"
                  />
                  {paid && (
                    <path
                      d={`M${CX[i] - 13 + k * 16} 220 l9 9 m0 -9 l-9 9`}
                      stroke={miss}
                      strokeWidth="1.3"
                    />
                  )}
                </g>
              );
            })}
            {col.debt === 1 && (
              <text
                x={CX[i] - 26}
                y="230"
                fontSize="11"
                fontWeight="800"
                fill="#9fe7ff"
              >
                ½
              </text>
            )}
            <text
              x={CX[i]}
              y="250"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={textDim}
            >
              {col.keep ? 'keep' : '—'}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function ShelfLine({ data }: { data: Extract<FilmData, { mode: 'reverse' }> }) {
  // The larger candidate takes the top row so the leader lines never cross.
  const rows = [...candidates(data)].sort((p, q) => valueOf(q) - valueOf(p));
  const sx = (v: number) => 152 + (v / 31) * 128;
  return (
    <g>
      <rect
        x="42"
        y="212"
        width="248"
        height="44"
        rx="6"
        fill="#1d1530"
        stroke="#5d4f70"
      />
      {data.clue.kind === 'shelf' && (
        <rect
          x={sx(data.clue.min)}
          y="236"
          width={sx(data.clue.max) - sx(data.clue.min)}
          height="9"
          rx="2"
          fill={good}
          opacity="0.45"
        />
      )}
      <line
        x1={sx(0)}
        y1="240.5"
        x2={sx(31)}
        y2="240.5"
        stroke={textLight}
        strokeWidth="1.4"
      />
      {[0, 8, 16, 24, 31].map((v) => (
        <g key={v}>
          <line x1={sx(v)} y1="237" x2={sx(v)} y2="244" stroke={textLight} />
          <text
            x={sx(v)}
            y="254"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={textDim}
          >
            {v}
          </text>
        </g>
      ))}
      {rows.map((r, k) => {
        const v = valueOf(r);
        const fits = fitsClue(data, v);
        const y = 225 + k * 15;
        return (
          <g key={r}>
            <path
              d={`M120 ${y - 4} H${sx(v)} V237`}
              fill="none"
              stroke={fits ? good : miss}
              strokeWidth="1.2"
              strokeDasharray={fits ? undefined : '3 2'}
            />
            <circle
              cx={sx(v)}
              cy="240.5"
              r="3.4"
              fill={fits ? good : night}
              stroke={fits ? good : miss}
              strokeWidth="1.4"
            />
            <text
              x="50"
              y={y}
              fontSize="11"
              fontWeight="800"
              fill={fits ? good : miss}
            >
              {`${r} = ${v}`}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** A small badge beside the first thing that went wrong in the last test. */
function FaultBadge({ at }: { at: readonly [number, number] }) {
  return (
    <g>
      <circle
        cx={at[0]}
        cy={at[1]}
        r="8"
        fill={miss}
        stroke="#2a1208"
        strokeWidth="1.2"
      />
      <text
        x={at[0]}
        y={at[1] + 4}
        textAnchor="middle"
        fontSize="12"
        fontWeight="900"
        fill="#2a1208"
      >
        !
      </text>
    </g>
  );
}

/* ---------- The whole picture ---------- */

export function Scene({
  level,
  setup,
  outcome,
  misconception,
  onSet,
  supported,
}: SceneProps) {
  const id = useSvgId('bitwing');
  const data = filmData(level);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved && misconception !== null;
  const row = rowOf(setup);
  const bridges = bridgesOf(setup);
  const fault = tested ? firstFault(data, setup) : null;
  const toggleBit = solved
    ? undefined
    : (i: number) => onSet(BIT_KEYS[i], row[i] === '1' ? '0' : '1');
  const toggleBridge = solved
    ? undefined
    : (i: number) => onSet(BRIDGE_KEYS[i], bridges[i] === '1' ? '0' : '1');
  const bitFault = fault?.kind === 'bit' ? fault.index : null;
  const bridgeFault = fault?.kind === 'bridge' ? fault.index : null;
  const total = valueOf(row);

  let top: ReactNode = null;
  let tray: ReactNode = null;
  let support: ReactNode = null;
  let readout = '';

  if (data.mode === 'expose') {
    top = (
      <g>
        <RowName y={41} text="Film" />
        <FilmStrip id={id} y={26} row="?????" dim />
        <text
          x="166"
          y="66"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={textDim}
        >
          The rooftop row lost three holes
        </text>
        <Weights id={id} row={row} />
      </g>
    );
    tray = (
      <g>
        <Canister x={344} y={214} label={String(data.target)} caption="Order" />
        <Legend x={376} y={190} />
      </g>
    );
    readout = row.includes('1')
      ? `Open: ${PLACES.filter((_, i) => row[i] === '1').join(' + ')} = ${total}`
      : 'Open: none = 0';
    if (supported) support = <UnitStrips row={row} target={data.target} />;
  } else if (data.mode === 'reverse') {
    const clue =
      data.clue.kind === 'shelf'
        ? data.clue.min === 0
          ? 'Read it from the front'
          : `Register: ${data.clue.min} to ${data.clue.max}`
        : `Label ends in ${data.clue.digit}`;
    top = (
      <g>
        <RowName y={41} text="Back" />
        <FilmStrip
          id={id}
          y={26}
          row={data.back}
          mirrored
          notch="right"
          marks={supported && level.id.endsWith('l3')}
        />
        <Tab
          x={166}
          y={64}
          text={clue}
          fill="#3b2c55"
          color={cream}
          size={11}
        />
        <Weights id={id} row={row} />
      </g>
    );
    const labelWrong = fault?.kind === 'label';
    tray = (
      <g>
        <Canister
          x={344}
          y={214}
          label={String(setup.label)}
          caption="Label"
          dial
          fault={labelWrong}
        />
        <Legend x={376} y={190} />
      </g>
    );
    readout = solved ? `Front: ${row} = ${total}` : `Front: ${row}`;
    if (supported)
      support = data.back.includes('?') ? (
        <ShelfLine data={data} />
      ) : (
        <g>
          <rect
            x="42"
            y="212"
            width="248"
            height="42"
            rx="6"
            fill="#1d1530"
            stroke="#5d4f70"
          />
          <text
            x="166"
            y="230"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={textLight}
          >
            Turn it over: the ◆ end comes to the front left,
          </text>
          <text
            x="166"
            y="246"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={textLight}
          >
            and the ● end goes to the ones place.
          </text>
        </g>
      );
  } else if (data.mode === 'mix') {
    top = (
      <g>
        <RowName y={41} text="Top" />
        <FilmStrip id={id} y={26} row={bitsOf(data.a)} />
        <RowName y={67} text="+ Low" />
        <FilmStrip id={id} y={52} row={bitsOf(data.b)} />
        <Bridges
          bridges={bridges}
          kind="carry"
          fault={bridgeFault}
          onToggle={toggleBridge}
        />
      </g>
    );
    tray = (
      <g>
        <Canister
          x={344}
          y={214}
          label={solved ? String(total) : '?'}
          caption="Mix"
        />
        <Legend x={376} y={190} kind="carry" />
      </g>
    );
    readout = solved
      ? `Mixed: ${valueOf(bitsOf(data.a))} + ${valueOf(bitsOf(data.b))} = ${total}`
      : '';
    if (supported)
      support = (
        <CarryCounts
          data={data}
          highlight={
            level.id.endsWith('l7')
              ? 1
              : level.id.endsWith('r2')
                ? 2
                : undefined
          }
        />
      );
  } else {
    const card = chosenCard(data, setup);
    const branching = data.cards.length > 1;
    top = (
      <g>
        <RowName y={41} text="Stock" />
        <FilmStrip id={id} y={26} row={bitsOf(data.stock)} />
        <RowName y={67} text="− Cut" />
        <FilmStrip id={id} y={52} row={bitsOf(card.cut)} />
        <Bridges
          bridges={bridges}
          kind="loan"
          fault={bridgeFault}
          onToggle={toggleBridge}
        />
      </g>
    );
    tray = branching ? (
      <g>
        {data.cards.map((c, k) => (
          <NegativeCard
            key={c.id}
            x={300 + k * 90}
            y={190}
            name={c.name}
            row={bitsOf(c.cut)}
            icon={ICONS[c.id] ?? 'arch'}
            chosen={c.id === card.id}
            onPick={solved ? undefined : () => onSet('card', c.id)}
          />
        ))}
      </g>
    ) : (
      <g>
        <Canister
          x={344}
          y={214}
          label={solved ? String(total) : '?'}
          caption="Left"
        />
        <Legend x={376} y={190} kind="loan" />
      </g>
    );
    readout = solved ? `Cut: ${data.stock} − ${card.cut} = ${total}` : '';
    if (supported) support = <BorrowBars stock={data.stock} cut={card.cut} />;
  }

  const want = expected(data, setup);
  return (
    <g>
      <Defs id={id} />
      <Tent id={id} />
      <Desk id={id} />
      {top}
      <RowName y={RAIL_Y + 23} text="Out" />
      <Rail
        id={id}
        row={row}
        solved={solved}
        fault={bitFault}
        onToggle={toggleBit}
        notch={data.mode === 'reverse'}
        marks={supported && data.mode === 'reverse' && level.id.endsWith('l3')}
      />
      {readout && (
        <text
          x="44"
          y={RAIL_Y + 82}
          fontSize="12"
          fontWeight="800"
          fill={solved ? good : textLight}
        >
          {readout}
        </text>
      )}
      {tested && fault && (
        <FaultBadge
          at={
            fault.kind === 'bit'
              ? [CX[fault.index] + 19, RAIL_Y - 3]
              : fault.kind === 'bridge'
                ? [(CX[fault.index] + CX[fault.index + 1]) / 2 + 24, 80]
                : [368, 190]
          }
        />
      )}
      {support}
      <Screen
        id={id}
        data={data}
        setup={setup}
        row={row}
        solved={solved}
        wrong={tested && rowOf(setup) !== want.row}
      />
      {tray}
    </g>
  );
}

/* ---------- 3D model ---------- */

const box = (
  at: V3,
  size: V3,
  color: string,
  extra: Partial<Solid> = {},
): Solid => box3(at, size, color, extra);

/** x positions of the five shutters on the 3D board, 16s on the left. */
const BX = [-0.6, -0.3, 0, 0.3, 0.6] as const;
/** The height of the shutters' centres; the board runs from the desk top (0.73) to 1.41. */
const BOARD_Y = 0.98;
const BOARD_Z = 0.55;

/** A strip of film lying on the board's top shelf, with lit windows for ones. */
function strip3(row: string, y: number, z: number, tilt = 0): Solid[] {
  const solids: Solid[] = [
    box([0, y, z], [1.56, 0.012, 0.12], '#3a281c', {
      rough: 0.5,
      turn: [0, tilt],
    }),
  ];
  [...row].forEach((digit, i) => {
    if (digit === '1')
      solids.push(
        box([BX[i], y + 0.008, z], [0.18, 0.008, 0.075], '#ffe39a', {
          glow: 0.8,
          turn: [0, tilt],
        }),
        ball3([BX[i], y + 0.022, z], 0.045, glowGold, { glow: 1 }),
      );
    else if (digit === '?')
      solids.push(
        box([BX[i], y + 0.008, z], [0.18, 0.008, 0.075], '#8a7fa0', {
          rough: 0.9,
          turn: [0, tilt],
        }),
      );
    else
      solids.push(
        box([BX[i], y + 0.008, z], [0.18, 0.008, 0.075], '#120c08', {
          turn: [0, tilt],
        }),
      );
  });
  return solids;
}

/** A bridge as an arc of short rods over two neighbouring shutters. */
function arc3(
  i: number,
  on: boolean,
  kind: 'carry' | 'loan',
  y: number,
  z: number,
): Solid[] {
  const a = BX[i] + 0.05;
  const b = BX[i + 1] - 0.05;
  const mid = (a + b) / 2;
  const rise = 0.11;
  const n = on ? 5 : 3;
  const solids: Solid[] = [];
  const point = (t: number): V3 => [
    a + (b - a) * t,
    y + rise * Math.sin(Math.PI * t),
    z,
  ];
  for (let k = 0; k < n; k += 1) {
    const t0 = on ? k / n : (k * 2) / (n * 2 - 1);
    const t1 = on ? (k + 1) / n : (k * 2 + 1) / (n * 2 - 1);
    solids.push(
      stick(point(t0), point(t1), on ? 0.026 : 0.012, on ? brass : '#6d5d84', {
        metal: on,
        rough: on ? 0.25 : 0.8,
      }),
    );
  }
  if (on) {
    const tip = kind === 'carry' ? a : b;
    solids.push(
      {
        shape: 'cone',
        at: [tip, y + 0.015, z],
        size: [0.06, 0.07, 0.06],
        color: brassLight,
        metal: true,
        turn: [0, 180],
      },
      kind === 'carry'
        ? ball3([mid, y + rise + 0.04, z], 0.06, glowGold, { glow: 1 })
        : ball3([mid - 0.03, y + rise + 0.035, z], 0.04, '#9fe7ff', {
            glow: 0.9,
          }),
    );
    if (kind === 'loan')
      solids.push(
        ball3([mid + 0.03, y + rise + 0.035, z], 0.04, '#9fe7ff', {
          glow: 0.9,
        }),
      );
  }
  return solids;
}

/** Piri the gecko in 3D, facing +x; `at` is the middle of the body. */
function piri3(at: V3, yaw = 0): Solid[] {
  const parts: Solid[] = [
    {
      shape: 'capsule',
      at: [0, 0.03, 0],
      size: [0.07, 0.16, 0.07],
      color: gecko,
      turn: [0, 0, 90],
      rough: 0.45,
    },
    ball3([0.1, 0.04, 0], 0.075, gecko, { rough: 0.45 }),
    ball3([0.12, 0.065, 0.025], 0.022, '#ffffff', { rough: 0.2 }),
    ball3([0.125, 0.065, -0.025], 0.022, '#ffffff', { rough: 0.2 }),
    ball3([0.13, 0.067, 0.03], 0.011, night),
    ball3([0.135, 0.067, -0.03], 0.011, night),
    stick([-0.07, 0.03, 0], [-0.15, 0.025, 0.05], 0.03, gecko),
    stick([-0.15, 0.025, 0.05], [-0.18, 0.03, -0.01], 0.022, gecko),
  ];
  for (const [x, z] of [
    [0.05, 1],
    [0.05, -1],
    [-0.05, 1],
    [-0.05, -1],
  ])
    parts.push(
      stick(
        [x, 0.025, z * 0.02],
        [x + 0.02, 0.005, z * 0.07],
        0.016,
        geckoDark,
      ),
      ball3([x + 0.02, 0.006, z * 0.075], 0.022, geckoDark),
    );
  return place(parts, at, yaw);
}

/** Maps a point of the flat screen still onto the 3D screen (z is the screen's face). */
const SCREEN_Y = 1.92;
const PX = 0.0108;
const onScreen = (fx: number, fy: number, z: number): V3 => [
  (fx - 387) * PX,
  SCREEN_Y - (fy - 101) * PX,
  z,
];

/** A box on the screen between two flat points (left, top) and (right, bottom). */
function panel3(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  z: number,
  depth: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid {
  const a = onScreen(x1, y1, z);
  const b = onScreen(x2, y2, z);
  return box(
    [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + depth / 2],
    [Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), depth],
    color,
    extra,
  );
}

/** The screen's own prop, matching the flat still (flat x is 306 at the left edge). */
function prop3(prop: Prop, solved: boolean, card: string, z: number): Solid[] {
  const ink = '#4a3f6b';
  const x = SCREEN.x;
  const ground = SCREEN.y + SCREEN.h - 16;
  const p = (fx: number, fy: number, dz = 0.02) => onScreen(x + fx, fy, z + dz);
  const s: Solid[] = [];
  const roof = (fx: number, fy: number, w: number, h: number) => {
    const at = p(fx, fy, 0.03);
    s.push({
      shape: 'cylinder',
      at,
      size: [w * 0.01235 * 1.15, 0.05, h * 0.00986 * 1.33],
      color: ink,
      sides: 3,
      turn: [0, 90, 0],
      rough: 0.7,
    });
  };
  switch (prop) {
    case 'roof':
      s.push(panel3(x, 138, x + 52, ground, z, 0.04, ink));
      s.push(panel3(x + 96, 128, x + 148, ground, z, 0.05, ink));
      roof(122, 122, 52, 16);
      s.push(panel3(x + 136, 112, x + 144, 126, z, 0.05, ink));
      s.push(
        panel3(x + 108, 134, x + 116, 144, z + 0.05, 0.01, '#ffd98a', {
          glow: 0.8,
        }),
      );
      s.push(
        panel3(x + 126, 134, x + 134, 144, z + 0.05, 0.01, '#ffd98a', {
          glow: 0.8,
        }),
      );
      if (solved)
        [104, 122, 140].forEach((ax, k) =>
          s.push(
            stick(p(ax, 118, 0.06), p(ax, 88 - k * 6, 0.06), 0.014, ink),
            stick(
              p(ax - 7, 92 - k * 6, 0.06),
              p(ax + 7, 92 - k * 6, 0.06),
              0.01,
              ink,
            ),
            stick(
              p(ax - 5, 98 - k * 6, 0.06),
              p(ax + 5, 98 - k * 6, 0.06),
              0.01,
              ink,
            ),
          ),
        );
      break;
    case 'lamp':
      s.push(stick(p(130, ground), p(130, 70), 0.04, ink, { metal: true }));
      s.push(stick(p(130, 72), p(144, 72), 0.025, ink, { metal: true }));
      s.push({
        shape: 'cylinder',
        at: p(144, 80, 0.04),
        size: [0.13, 0.1, 0.13],
        color: ink,
        taper: 0.4,
        metal: true,
      });
      s.push(
        ball3(p(144, 84, 0.04), 0.07, solved ? '#fff0b5' : '#6c5f8e', {
          glow: solved ? 1 : 0,
        }),
      );
      if (solved)
        s.push({
          shape: 'cone',
          at: p(141, 122, 0.03),
          size: [0.5, 0.7, 0.04],
          color: '#fff3b8',
          clear: 0.6,
          glow: 0.6,
        });
      break;
    case 'sign':
      s.push(panel3(x + 96, 98, x + 158, ground, z, 0.06, ink));
      s.push(panel3(x + 100, 90, x + 154, 106, z + 0.06, 0.02, '#f7e2b0'));
      for (let k = 0; k < 5; k += 1)
        s.push(
          panel3(
            x + 96 + k * 12.4,
            107,
            x + 108.4 + k * 12.4,
            114,
            z + 0.07,
            0.03,
            k % 2 ? '#f7e2b0' : '#c2475d',
          ),
        );
      s.push(
        panel3(x + 104, 118, x + 150, ground - 4, z + 0.06, 0.01, '#ffe4a0', {
          glow: 0.7,
        }),
      );
      s.push(
        panel3(
          x + 104,
          112,
          x + 150,
          solved ? 118 : ground - 4,
          z + 0.075,
          0.012,
          '#d98b6b',
        ),
      );
      break;
    case 'bell':
      s.push(panel3(x + 104, 86, x + 150, ground, z, 0.06, ink));
      roof(127, 78, 46, 24);
      s.push(
        panel3(x + 115, 96, x + 139, 120, z + 0.06, 0.008, '#f9dcb5', {
          glow: 0.4,
        }),
      );
      s.push(
        stick(
          p(127, 88, 0.1),
          p(127, solved ? 96 : 104, 0.1),
          0.006,
          '#7a5a3a',
        ),
      );
      s.push({
        shape: 'cylinder',
        at: p(127, solved ? 101 : 110, 0.1),
        size: [0.13, 0.11, 0.13],
        color: brass,
        metal: true,
        taper: 0.45,
        turn: [0, 0, solved ? 0 : 18],
      });
      break;
    case 'tram':
      s.push(stick(p(0, 76), p(162, 70), 0.01, ink));
      s.push(stick(p(120, 73), p(128, 96), 0.012, ink));
      s.push(
        panel3(x + 94, 96, x + 158, 132, z, 0.12, '#c2475d', { rough: 0.45 }),
      );
      for (let k = 0; k < 3; k += 1)
        s.push(
          panel3(
            x + 100 + k * 13,
            102,
            x + 110 + k * 13,
            113,
            z + 0.12,
            0.01,
            '#ffe7a3',
            { glow: 0.8 },
          ),
        );
      s.push(panel3(x + 140, 102, x + 152, 130, z + 0.12, 0.01, ink));
      s.push(disc3(p(108, 134, 0.08), 0.12, 0.04, ink, { turn: [0, 90] }));
      s.push(disc3(p(146, 134, 0.08), 0.12, 0.04, ink, { turn: [0, 90] }));
      s.push(
        solved
          ? stick(p(146, 130, 0.14), p(134, ground, 0.2), 0.06, brass, {
              metal: true,
            })
          : panel3(x + 141, 106, x + 145, 130, z + 0.13, 0.02, brass, {
              metal: true,
            }),
      );
      break;
    case 'flag':
    case 'market':
    case 'signal': {
      const market = prop === 'market';
      if (market) {
        s.push(panel3(x + 96, 116, x + 156, ground, z, 0.08, ink));
        for (let k = 0; k < 5; k += 1)
          s.push(
            panel3(
              x + 94 + k * 13,
              110,
              x + 107 + k * 13,
              118,
              z + 0.08,
              0.04,
              k % 2 ? '#f7e2b0' : '#2f8f83',
            ),
          );
        [
          [112, '#f2a541'],
          [124, '#e3584b'],
          [136, '#9cc65b'],
        ].forEach(([fx, c]) =>
          s.push(ball3(p(Number(fx), 131, 0.1), 0.1, String(c))),
        );
      }
      const top = market ? 66 : prop === 'signal' ? 64 : 60;
      s.push(
        stick(
          p(prop === 'signal' ? 128 : 121, market ? 112 : ground, 0.03),
          p(prop === 'signal' ? 128 : 121, top, 0.03),
          0.03,
          ink,
        ),
      );
      if (prop === 'signal') {
        s.push(panel3(x + 119, 72, x + 129, 94, z + 0.04, 0.03, '#2a2440'));
        s.push(
          ball3(p(124, 78, 0.08), 0.04, solved ? '#5ff08a' : '#5a4f72', {
            glow: solved ? 1 : 0,
          }),
        );
        s.push(
          ball3(p(124, 88, 0.08), 0.04, solved ? '#5a4f72' : '#ff6b5b', {
            glow: solved ? 0 : 1,
          }),
        );
        const a = p(130, 70, 0.07);
        const len = 26 * 0.01235;
        const r = (solved ? 40 : 0) * (Math.PI / 180);
        s.push(
          box(
            [
              a[0] + (Math.cos(r) * len) / 2,
              a[1] + (Math.sin(r) * len) / 2,
              a[2],
            ],
            [len, 0.06, 0.02],
            '#e3584b',
            {
              turn: [0, 0, solved ? 40 : 0],
            },
          ),
        );
      } else if (solved) {
        s.push(
          panel3(
            x + 123,
            top + 2,
            x + 155,
            top + 20,
            z + 0.05,
            0.015,
            market ? '#2f8f83' : '#c2475d',
          ),
        );
        s.push(
          disc3(p(137, top + 11, 0.07), 0.1, 0.01, '#f7e2b0', {
            turn: [0, 90],
          }),
        );
      } else if (market) {
        s.push(
          panel3(
            x + 90,
            top + 2,
            x + 120,
            top + 20,
            z + 0.05,
            0.015,
            '#2f8f83',
          ),
        );
        s.push(
          disc3(p(106, top + 11, 0.03), 0.1, 0.01, '#f7e2b0', {
            turn: [0, 90],
          }),
        );
      } else
        s.push(
          panel3(
            x + 123,
            top + 2,
            x + 128,
            top + 44,
            z + 0.05,
            0.03,
            '#c2475d',
          ),
        );
      break;
    }
    case 'popcorn':
      s.push(
        panel3(x + 100, 104, x + 148, 134, z, 0.14, '#c2475d', { rough: 0.45 }),
      );
      s.push(
        panel3(x + 104, 84, x + 144, 106, z + 0.02, 0.1, '#fff6e0', {
          clear: 0.65,
          rough: 0.1,
        }),
      );
      for (let k = 0; k < 7; k += 1)
        s.push(
          ball3(
            p(108 + k * 5.2, (solved ? 88 : 100) + (k % 2) * 4, 0.08),
            0.07,
            '#fff3cf',
          ),
        );
      s.push(disc3(p(108, 138, 0.1), 0.15, 0.04, ink, { turn: [0, 90] }));
      s.push(disc3(p(140, 138, 0.1), 0.15, 0.04, ink, { turn: [0, 90] }));
      break;
    case 'ticket':
      s.push(
        panel3(x + 96, 92, x + 156, 126, z + 0.02, 0.012, '#f7e2b0', {
          turn: [0, 0, 8],
        }),
      );
      s.push(
        panel3(x + 139, 92, x + 141, 126, z + 0.033, 0.004, ink, {
          turn: [0, 0, 8],
        }),
      );
      if (solved)
        for (const fy of [100, 118])
          s.push(
            disc3(p(148, fy, 0.035), 0.05, 0.01, night, { turn: [0, 90] }),
          );
      break;
    case 'finale':
      if (card === 'tram') {
        s.push(
          ...rope(p(0, 70, 0.08), p(162, 62, 0.08), 0.1, 0.02, '#5b4630', 6),
        );
        s.push(
          panel3(
            x + (solved ? 122 : 108),
            solved ? 78 : 84,
            x + (solved ? 152 : 138),
            solved ? 96 : 102,
            z + 0.08,
            0.1,
            '#2f8f83',
          ),
        );
      } else {
        s.push(panel3(x + 102, 96, x + 112, ground, z, 0.08, ink));
        s.push(panel3(x + 140, 96, x + 150, ground, z, 0.08, ink));
        for (let k = 0; k < 6; k += 1) {
          const t0 = (Math.PI * k) / 6;
          const t1 = (Math.PI * (k + 1)) / 6;
          s.push(
            stick(
              p(126 - Math.cos(t0) * 19, 97 - Math.sin(t0) * 19, 0.05),
              p(126 - Math.cos(t1) * 19, 97 - Math.sin(t1) * 19, 0.05),
              0.11,
              ink,
            ),
          );
        }
        s.push(
          panel3(
            x + 112,
            98,
            x + 140,
            ground,
            z + 0.005,
            0.005,
            solved ? '#bfe6a8' : '#6c5f8e',
            { glow: solved ? 0.6 : 0 },
          ),
        );
        if (solved) s.push(ball3(p(124, ground - 8, 0.04), 0.12, '#5b9a4d'));
      }
      break;
    case 'sky':
      if (solved && card === 'night')
        for (const [fx, fy] of [
          [104, 52],
          [150, 46],
          [128, 66],
          [156, 78],
        ])
          s.push(ball3(p(fx, fy, 0.03), 0.06, '#fff4c9', { glow: 1 }));
      if (solved && card === 'noon') {
        s.push(ball3(p(146, 52, 0.03), 0.18, '#ffd166', { glow: 1 }));
        for (const fx of [104, 140])
          s.push(
            stick(p(fx, 128, 0.03), p(fx, 104, 0.03), 0.015, ink),
            panel3(
              x + fx,
              104,
              x + fx + 14,
              112,
              z + 0.03,
              0.01,
              fx === 104 ? '#c2475d' : '#2f8f83',
            ),
          );
      }
      s.push(
        panel3(
          x + 104,
          88,
          x + 148,
          96,
          z + 0.01,
          0.005,
          solved && card === 'night' ? '#f4ecdc' : ink,
        ),
      );
      break;
  }
  return s;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = filmData(level);
  const solved = outcome === 'solved';
  const row = rowOf(setup);
  const bridges = bridgesOf(setup);
  const card = data.mode === 'cut' ? chosenCard(data, setup).id : '';
  const solids: Solid[] = [];

  // The tent floor, a rug and the striped canvas walls.
  solids.push(
    box([0, -0.04, -0.6], [7, 0.08, 6], '#2a1a14', { rough: 0.85 }),
    box([0, 0.005, 0.4], [3.2, 0.01, 2.2], '#5a1a2c', { rough: 0.95 }),
    box([0, 0.012, 0.4], [3.0, 0.006, 2.0], '#7a2a3a', { rough: 0.95 }),
  );
  for (let k = 0; k < 14; k += 1) {
    const a = Math.PI * (0.1 + (k / 13) * 0.8);
    const r = 3.3;
    solids.push({
      shape: 'box',
      at: [Math.cos(a) * -r, 1.8, -0.6 - Math.sin(a) * r],
      size: [0.78, 3.8, 0.05],
      color: k % 2 ? '#3b2a5c' : '#2a1f47',
      turn: [90 - (a * 180) / Math.PI, 0],
      rough: 0.95,
    });
  }
  // The screen at the back, framed in wood and brass, with velvet swags.
  const sx = 0;
  const sy = SCREEN_Y;
  const sz = -2.4;
  const sw = SCREEN.w * PX;
  const sh = SCREEN.h * PX;
  const dusk = data.prop === 'sky' && solved && card === 'night';
  const noon = data.prop === 'sky' && solved && card === 'noon';
  solids.push(
    box([sx, sy, sz - 0.04], [sw + 0.22, sh + 0.22, 0.06], '#3a2418', {
      rough: 0.6,
    }),
    box(
      [sx, sy, sz],
      [sw, sh, 0.02],
      dusk ? '#2b2f66' : noon ? '#bfe6ff' : '#f6d4b0',
      {
        glow: dusk ? 0.2 : 0.4,
        rough: 0.9,
      },
    ),
    box([sx, sy + sh / 2 + 0.08, sz + 0.02], [sw + 0.26, 0.06, 0.06], brass, {
      metal: true,
    }),
    box([sx, sy - sh / 2 - 0.08, sz + 0.02], [sw + 0.26, 0.06, 0.06], brass, {
      metal: true,
    }),
    panel3(
      SCREEN.x,
      SCREEN.y + SCREEN.h - 16,
      SCREEN.x + SCREEN.w,
      SCREEN.y + SCREEN.h,
      sz + 0.01,
      0.01,
      '#cdb3a0',
    ),
  );
  for (const side of [-1, 1])
    for (let k = 0; k < 3; k += 1)
      solids.push({
        shape: 'cylinder',
        at: [sx + side * (1.22 + k * 0.12), sy + 0.05, sz + 0.08],
        size: [0.15, sh + 0.7, 0.15],
        color: k % 2 ? velvetDark : velvet,
        rough: 0.85,
      });
  solids.push(
    box([sx, sy + sh / 2 + 0.28, sz + 0.1], [2.9, 0.26, 0.08], velvet, {
      rough: 0.85,
    }),
  );

  // The film insert on the screen: five rows of five pixels, as in the flat still.
  const { rows, edit } = insertRows(data, setup, row);
  const cell = (i: number, j: number) =>
    onScreen(
      INSERT.x + i * STEP + CELL / 2,
      INSERT.y + j * STEP + CELL / 2,
      sz + 0.02,
    );
  rows.forEach((r, j) =>
    [...r].forEach((digit, i) => {
      const on = digit === '1';
      const at = cell(i, j);
      solids.push(
        box(
          [at[0], at[1], at[2] + (on ? 0.015 : 0.006)],
          [CELL * PX, CELL * PX, on ? 0.03 : 0.012],
          on ? '#ffe7a3' : '#2f2540',
          {
            glow: on ? 0.75 : 0,
            rough: on ? 0.4 : 0.8,
          },
        ),
      );
    }),
  );
  const mid = cell(2, edit);
  const centre = cell(2, 2);
  solids.push(
    box(
      [mid[0], mid[1], sz + 0.012],
      [STEP * 5 * PX + 0.04, (CELL + 5) * PX, 0.006],
      solved ? good : '#ffffff',
      {
        glow: solved ? 0.8 : 0.3,
        clear: 0.4,
      },
    ),
    box(
      [centre[0], centre[1], sz + 0.008],
      [(STEP * 5 + 8) * PX, (STEP * 5 + 8) * PX, 0.008],
      '#1c1426',
    ),
  );
  solids.push(...prop3(data.prop, solved, card, sz + 0.02));

  // Piri: waiting on top of the film insert, or at the prop once it works.
  const spot = piriSpot(data.prop, solved, card);
  const piriAt = onScreen(spot.x, spot.y + 2, sz + 0.2);
  solids.push(...piri3(piriAt, 0));

  // The projector's beam, from the lens behind the board to the screen.
  solids.push({
    ...stick(
      [sx, sy - 0.05, sz + 0.05],
      [0, 1.18, BOARD_Z - 0.83],
      1.6,
      '#fff6d8',
      {
        clear: 0.9,
        glow: 0.3,
      },
    ),
    shape: 'cone',
  });

  // The desk and the projector body behind the shutter board.
  solids.push(
    box([0, 0.7, BOARD_Z - 0.15], [2.1, 0.06, 0.8], '#6b3f26', { rough: 0.55 }),
    box([0, 0.36, BOARD_Z - 0.15], [2.0, 0.62, 0.7], '#3e2416', { rough: 0.7 }),
    box([0, 0.36, BOARD_Z + 0.205], [1.9, 0.5, 0.01], '#5a3524', {
      rough: 0.6,
    }),
    box([0, 1.12, BOARD_Z - 0.48], [0.5, 0.36, 0.42], '#2d2a32', {
      metal: true,
    }),
    {
      shape: 'cylinder',
      at: [0, 1.18, BOARD_Z - 0.74],
      size: [0.18, 0.2, 0.18],
      color: '#3b3742',
      metal: true,
      turn: [0, 90],
    },
    disc3([0, 1.18, BOARD_Z - 0.845], 0.14, 0.02, '#fff6d8', {
      glow: 1,
      turn: [0, 90],
    }),
  );
  for (const dx of [-0.17, 0.17]) {
    solids.push(
      {
        shape: 'torus',
        at: [dx, 1.52, BOARD_Z - 0.48],
        size: [0.36, 0.05, 0.36],
        color: '#8d8f99',
        metal: true,
        turn: [90, 90],
      },
      disc3([dx, 1.52, BOARD_Z - 0.48], 0.32, 0.02, '#2d2a32', {
        metal: true,
        turn: [90, 90],
      }),
      disc3([dx, 1.52, BOARD_Z - 0.48], 0.07, 0.05, brass, {
        metal: true,
        turn: [90, 90],
      }),
    );
  }

  // The brass shutter board, face-on to the audience.
  solids.push(
    box([0, 1.07, BOARD_Z], [1.72, 0.68, 0.06], brass, {
      metal: true,
      rough: 0.35,
    }),
    box([0, 0.98, BOARD_Z + 0.032], [1.62, 0.32, 0.01], brassDark, {
      metal: true,
      rough: 0.5,
    }),
    box([0, 1.42, BOARD_Z - 0.08], [1.76, 0.03, 0.3], brass, { metal: true }),
  );
  if (solved)
    solids.push(
      box([0, 0.8, BOARD_Z + 0.04], [1.62, 0.02, 0.02], good, { glow: 0.9 }),
    );
  [...row].forEach((digit, i) => {
    const open = digit === '1';
    const x = BX[i];
    solids.push(
      box([x, BOARD_Y, BOARD_Z + 0.04], [0.25, 0.25, 0.02], '#2a1d14'),
      open
        ? box([x, BOARD_Y, BOARD_Z + 0.05], [0.21, 0.21, 0.01], '#fff1c4', {
            glow: 0.9,
          })
        : box([x, BOARD_Y, BOARD_Z + 0.05], [0.2, 0.2, 0.012], '#2a2038', {
            rough: 0.8,
          }),
    );
    if (open)
      solids.push(
        ball3([x, BOARD_Y, BOARD_Z + 0.07], 0.07, glowGold, { glow: 1 }),
        // The hinged plate swings out and up above an open shutter.
        box(
          [x, BOARD_Y + 0.135, BOARD_Z + 0.1],
          [0.22, 0.012, 0.11],
          brassLight,
          {
            metal: true,
            turn: [0, -30],
          },
        ),
      );
    else
      for (const dy of [-0.05, 0.05])
        solids.push(
          box(
            [x, BOARD_Y + dy, BOARD_Z + 0.06],
            [0.18, 0.02, 0.006],
            '#3a2d4e',
          ),
        );
    // Place values as brass weights of decreasing size under each shutter.
    const w = 0.05 + Math.log2(PLACES[i]) * 0.017;
    solids.push({
      shape: 'cylinder',
      at: [x, 0.8, BOARD_Z + 0.04 + w / 2],
      size: [w, 0.05, w],
      color: brassLight,
      metal: true,
      sides: 6,
      turn: [0, 90],
    });
  });

  // The source strips on the board's shelf, and bridges above the shutters.
  const shelfY = 1.445;
  if (data.mode === 'expose')
    solids.push(...strip3('?????', shelfY, BOARD_Z - 0.08));
  else if (data.mode === 'reverse') {
    solids.push(...strip3(data.back, shelfY, BOARD_Z - 0.08));
    // The notch: a small dark wedge on the strip's right end as seen from behind.
    solids.push({
      shape: 'cylinder',
      at: [0.74, shelfY + 0.01, BOARD_Z - 0.04],
      size: [0.06, 0.02, 0.06],
      color: night,
      sides: 3,
    });
  } else {
    const a = data.mode === 'mix' ? data.a : data.stock;
    const b = data.mode === 'mix' ? data.b : chosenCard(data, setup).cut;
    solids.push(
      ...strip3(bitsOf(a), shelfY, BOARD_Z - 0.16),
      ...strip3(bitsOf(b), shelfY, BOARD_Z - 0.01),
    );
    BRIDGE_KEYS.forEach((_, i) =>
      solids.push(
        ...arc3(
          i,
          bridges[i] === '1',
          data.mode === 'mix' ? 'carry' : 'loan',
          1.13,
          BOARD_Z + 0.06,
        ),
      ),
    );
  }

  // Negative cards on the desk for a choice of ending.
  if (data.mode === 'cut' && data.cards.length > 1)
    data.cards.forEach((c, k) => {
      const chosen = c.id === card;
      const x = k ? 0.75 : -0.75;
      solids.push(
        box(
          [x, 0.745 + (chosen ? 0.03 : 0), BOARD_Z + 0.08],
          [0.3, 0.012, 0.2],
          chosen ? '#3b2c55' : '#251b36',
        ),
        box(
          [x, 0.755 + (chosen ? 0.03 : 0), BOARD_Z + 0.08],
          [0.28, 0.004, 0.18],
          chosen ? glowGold : '#5d4f70',
          {
            glow: chosen ? 0.6 : 0,
            clear: 0.55,
          },
        ),
      );
    });

  // A standard lamp and a stack of film canisters beside the desk.
  solids.push(...lamp([-1.75, 0, 0.35], 1.35, '#c2475d'));
  for (let k = 0; k < 3; k += 1)
    solids.push(
      disc3(
        [-1.42 + (k % 2) * 0.03, 0.04 + k * 0.075, 0.25],
        0.34,
        0.07,
        k % 2 ? '#8a929e' : '#b7bec8',
        {
          metal: true,
          rough: 0.4,
        },
      ),
    );

  // Two rows of audience seats on each side, between the desk and the screen.
  for (const [seatX, seatZ] of [
    [-1.75, -0.95],
    [-1.3, -0.95],
    [-0.85, -0.95],
    [0.85, -0.95],
    [1.3, -0.95],
    [1.75, -0.95],
    [-1.55, -1.6],
    [-1.1, -1.6],
    [1.1, -1.6],
    [1.55, -1.6],
  ])
    solids.push(
      ...place(
        [
          box([0, 0.26, 0], [0.38, 0.07, 0.36], velvet, { rough: 0.8 }),
          box([0, 0.52, -0.17], [0.38, 0.46, 0.07], velvet, { rough: 0.8 }),
          box([0, 0.13, 0], [0.32, 0.26, 0.3], '#2a1a14'),
        ],
        [seatX, 0, seatZ],
      ),
    );

  // A string of bulbs across the tent roof.
  const bulbs: V3[] = Array.from({ length: 9 }, (_, k) => [
    -2 + k * 0.5,
    3.25 - Math.sin((k / 8) * Math.PI) * 0.25,
    -0.2,
  ]);
  bulbs.forEach((at, k) => {
    solids.push(ball3(at, 0.07, '#fff2b8', { glow: 1 }));
    if (k < bulbs.length - 1)
      solids.push(stick(at, bulbs[k + 1], 0.008, '#3b3742'));
  });

  const lamps: Lamp[] = [
    {
      at: [-0.3, 1.5, BOARD_Z + 1.0],
      color: '#ffe2a8',
      power: 2.2,
      reach: 3.4,
    },
    { at: [sx, sy, sz + 0.8], color: '#ffd9b0', power: 1.2, reach: 2.6 },
    { at: [-1.75, 1.3, 0.35], color: '#ffcf8a', power: 1.6, reach: 3.2 },
    { at: [1.6, 2.6, -0.8], color: '#b7a2ff', power: 0.8, reach: 4 },
  ];
  return {
    solids,
    focus: [0, 1.45, -0.75],
    distance: 5.1,
    sky: '#120c22',
    horizon: '#3a2552',
    lighting: 'stage',
    lamps,
    shadowSpan: 3,
    sun: [1.5, 5, 3],
  };
}
