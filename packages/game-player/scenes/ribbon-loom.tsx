import type { ReactNode } from 'react';
import {
  BAND_NAMES,
  bandLengths,
  bandsOf,
  loomData,
  ratioText,
  targetLengths,
  termKey,
  type Band,
  type LoomData,
} from '@studytomy/game-engine/ribbon-loom';
import type { Model3D, Solid } from '../three-d/model';
import { ink, wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { place, planks, spool, stick, table, triangle } from './grade7-props';

const FILL: Readonly<Record<Band, string>> = {
  A: '#e9a23b',
  B: '#3f7cc4',
  C: '#f3e6c4',
};
const EDGE: Readonly<Record<Band, string>> = {
  A: '#9a5d12',
  B: '#1d4f8a',
  C: '#776639',
};
const miss = '#c2410c';
const wood = '#8b5a33';
const LEFT = 92;
const RIGHT = 466;

/** One fixed scale per level, so every row can be compared by eye. */
function scaleFor(data: LoomData) {
  const span =
    data.mode === 'card'
      ? data.lengths.reduce((a, b) => a + b, 0)
      : data.mode === 'cut'
        ? data.stock
        : targetLengths(data).reduce((a, b) => a + b, 0);
  return Math.min(18, 320 / span);
}

function Patterns({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6ead6" />
        <stop offset="1" stopColor="#e8d3b2" />
      </linearGradient>
      <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a8714a" />
        <stop offset="1" stopColor="#7a4a28" />
      </linearGradient>
      <pattern
        id={`${id}-A`}
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
      >
        <rect width="8" height="8" fill={FILL.A} />
        <circle cx="2" cy="2" r="1.3" fill="#fff4dc" />
        <circle cx="6" cy="6" r="1.3" fill="#fff4dc" />
      </pattern>
      <pattern
        id={`${id}-B`}
        width="12"
        height="8"
        patternUnits="userSpaceOnUse"
      >
        <rect width="12" height="8" fill={FILL.B} />
        <path
          d="M0 4 q3 -3 6 0 t6 0"
          fill="none"
          stroke="#cfe3fb"
          strokeWidth="1.2"
        />
      </pattern>
      <pattern
        id={`${id}-C`}
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
      >
        <rect width="8" height="8" fill={FILL.C} />
        <path d="M0 0 L8 8 M8 0 L0 8" stroke="#c7b48a" strokeWidth="0.9" />
      </pattern>
      <pattern
        id={`${id}-weave`}
        width="6"
        height="4"
        patternUnits="userSpaceOnUse"
      >
        <path d="M0 0.5 H6" stroke="#000000" strokeWidth="0.6" opacity="0.12" />
        <path d="M0 0 V4" stroke="#ffffff" strokeWidth="0.8" opacity="0.18" />
      </pattern>
    </defs>
  );
}

function Workshop({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <rect width="480" height="260" fill={`url(#${id}-wall)`} />
      {/* A window throws a soft patch of light on the wall. */}
      <path d="M380 0 h70 l-30 70 h-70z" fill="#ffffff" opacity="0.35" />
      <rect x="0" y="236" width="480" height="24" fill={`url(#${id}-wood)`} />
      <rect x="0" y="236" width="480" height="3" fill="#5c361b" opacity="0.4" />
      {/* Spare bobbins on a peg rail. */}
      <rect x="10" y="12" width="70" height="5" rx="2" fill={wood} />
      {(['A', 'B', 'C'] as const).map((band, i) => (
        <g key={band} transform={`translate(${22 + i * 22} 30)`}>
          <rect
            x="-6"
            y="-11"
            width="12"
            height="22"
            rx="3"
            fill={`url(#${id}-${band})`}
            stroke={EDGE[band]}
          />
          <rect x="-8" y="-13" width="16" height="3" rx="1" fill={wood} />
          <rect x="-8" y="10" width="16" height="3" rx="1" fill={wood} />
        </g>
      ))}
      {children}
    </>
  );
}

function RowLabel({
  y,
  text,
  sub,
  inset = 0,
}: {
  y: number;
  text: string;
  sub?: string;
  inset?: number;
}) {
  return (
    <g transform={`translate(${-inset} 0)`}>
      <text
        x={LEFT - 8}
        y={y + (sub ? -1 : 4)}
        textAnchor="end"
        fontSize="11"
        fontWeight="800"
        fill={ink}
      >
        {text}
      </text>
      {sub && (
        <text
          x={LEFT - 8}
          y={y + 11}
          textAnchor="end"
          fontSize="9"
          fill="#5b6b78"
        >
          {sub}
        </text>
      )}
    </g>
  );
}

/** A woven strip: one patterned run per band, drawn end to end from the left edge. */
function Strip({
  id,
  y,
  bands,
  lengths,
  px,
  height = 24,
  frayed,
  labels = true,
  dim,
}: {
  id: string;
  y: number;
  bands: readonly Band[];
  lengths: readonly number[];
  px: number;
  height?: number;
  frayed?: Band;
  labels?: boolean;
  dim?: boolean;
}) {
  let x = LEFT;
  const limit = RIGHT - LEFT;
  return (
    <g opacity={dim ? 0.55 : 1}>
      <Shadow dy={3} opacity={0.14}>
        <rect
          x={LEFT}
          y={y}
          width={Math.min(limit, lengths.reduce((a, b) => a + b, 0) * px)}
          height={height}
          rx="3"
        />
      </Shadow>
      {bands.map((band, i) => {
        const w = lengths[i] * px;
        const start = x;
        x += w;
        if (start - LEFT >= limit) return null;
        const shown = Math.min(w, LEFT + limit - start);
        return (
          <g key={band}>
            <rect
              x={start}
              y={y}
              width={shown}
              height={height}
              fill={`url(#${id}-${band})`}
              stroke={EDGE[band]}
              strokeWidth="1.2"
            />
            <rect
              x={start}
              y={y}
              width={shown}
              height={height}
              fill={`url(#${id}-weave)`}
            />
            {frayed === band && (
              <path
                d={`M${start} ${y} l-3 4 l3 4 l-3 4 l3 4 l-3 4 l3 4 M${start + shown} ${y} l3 4 l-3 4 l3 4 l-3 4 l3 4 l-3 4`}
                fill="none"
                stroke={EDGE[band]}
                strokeWidth="1.2"
              />
            )}
            {labels && shown > 22 && (
              <Tab
                x={start + shown / 2}
                y={y + height / 2}
                text={`${lengths[i]}`}
                fill="rgba(23,43,58,0.78)"
                size={9}
                padding={3}
              />
            )}
          </g>
        );
      })}
      {x - LEFT > limit && (
        <g>
          <path
            d={`M${RIGHT} ${y - 2} l8 ${height / 2 + 2} l-8 ${height / 2 + 2}`}
            fill={miss}
            opacity="0.85"
          />
          <Tab
            x={RIGHT - 30}
            y={y - 13}
            text="past the frame"
            fill={miss}
            size={8}
            padding={3}
          />
        </g>
      )}
    </g>
  );
}

function Ruler({ y, px }: { y: number; px: number }) {
  const ticks = Math.floor((RIGHT - LEFT) / px);
  const every = px >= 12 ? 1 : px >= 7 ? 2 : 5;
  return (
    <g>
      <rect
        x={LEFT - 4}
        y={y}
        width={RIGHT - LEFT + 8}
        height="16"
        rx="3"
        fill="#f2d79a"
        stroke="#c69c4c"
      />
      {Array.from({ length: ticks + 1 }, (_, cm) => (
        <g key={cm}>
          <line
            x1={LEFT + cm * px}
            y1={y}
            x2={LEFT + cm * px}
            y2={y + (cm % 5 === 0 ? 8 : 4)}
            stroke="#6b4a1c"
            strokeWidth={cm % 5 === 0 ? 1.2 : 0.7}
          />
          {cm % every === 0 && (cm % 5 === 0 || every === 1) && (
            <text
              x={LEFT + cm * px}
              y={y + 14}
              textAnchor="middle"
              fontSize="8.5"
              fill="#6b4a1c"
            >
              {cm}
            </text>
          )}
        </g>
      ))}
      <text
        x={LEFT - 8}
        y={y + 11}
        textAnchor="end"
        fontSize="8"
        fontWeight="700"
        fill="#6b4a1c"
      >
        cm
      </text>
    </g>
  );
}

const Miss = ({ x, y, h = 30 }: { x: number; y: number; h?: number }) => (
  <rect
    x={x - 8}
    y={y - 6}
    width="16"
    height={h + 12}
    rx="8"
    fill="none"
    stroke={miss}
    strokeWidth="2.4"
    strokeDasharray="4 3"
  />
);

function CardScene({
  id,
  data,
  props,
}: {
  id: string;
  data: Extract<LoomData, { mode: 'card' }>;
  props: SceneProps;
}) {
  const { setup, outcome, supported } = props;
  const bands = bandsOf(data);
  const px = scaleFor(data);
  const made = bandLengths(data, setup);
  const terms = bands.map((band) => Number(setup[termKey(band)]));
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const seams = data.lengths.map((_, i) =>
    data.lengths.slice(0, i + 1).reduce((a, b) => a + b, 0),
  );
  const madeSeams = made.map((_, i) =>
    made.slice(0, i + 1).reduce((a, b) => a + b, 0),
  );
  const firstMiss = madeSeams.findIndex((seam, i) => seam !== seams[i]);
  const unit = Math.min(
    9,
    150 /
      Math.max(
        1,
        terms.reduce((a, b) => a + b, 0),
      ),
  );
  return (
    <g>
      <RowLabel y={66} text="Sample" sub="photograph" />
      <Strip
        id={id}
        y={54}
        bands={bands}
        lengths={data.lengths}
        px={px}
        labels={false}
      />
      {bands.map((band, i) => {
        const start = LEFT + (i ? seams[i - 1] : 0) * px;
        const w = data.lengths[i] * px;
        return (
          <Tab
            key={band}
            x={start + w / 2}
            y={44}
            text={data.labels[i]}
            fill={EDGE[band]}
            size={9}
            padding={3}
          />
        );
      })}
      {supported &&
        (() => {
          const group = Math.round(data.lengths.reduce(gcdStep));
          const marks: number[] = [];
          for (let cm = group; cm < seams[seams.length - 1]; cm += group)
            marks.push(cm);
          return marks.map((cm) => (
            <line
              key={cm}
              x1={LEFT + cm * px}
              y1={50}
              x2={LEFT + cm * px}
              y2={82}
              stroke={ink}
              strokeWidth="1.4"
              strokeDasharray="2 2"
            />
          ));
        })()}
      {/* Reference seams run down through every row. */}
      {seams.slice(0, -1).map((seam) => (
        <line
          key={`seam-${seam}`}
          x1={LEFT + seam * px}
          y1={80}
          x2={LEFT + seam * px}
          y2={186}
          stroke="#5b6b78"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ))}
      <RowLabel y={112} text="Pocket card" sub={`${terms.join(' ∶ ')}`} />
      <g>
        <rect
          x={LEFT}
          y={98}
          width={terms.reduce((a, b) => a + b, 0) * unit + 12}
          height="28"
          rx="6"
          fill="#ffffff"
          stroke="#d9c9a8"
        />
        {(() => {
          let x = LEFT + 6;
          return bands.map((band, i) =>
            Array.from({ length: terms[i] }, (_, k) => {
              const cell = (
                <rect
                  key={`${band}-${k}`}
                  x={x}
                  y={104}
                  width={unit - 1}
                  height="16"
                  rx="2"
                  fill={`url(#${id}-${band})`}
                  stroke={EDGE[band]}
                  strokeWidth="0.8"
                />
              );
              x += unit;
              return cell;
            }),
          );
        })()}
        <Tab
          x={LEFT + terms.reduce((a, b) => a + b, 0) * unit + 34}
          y={112}
          text={`× ${String(setup.scale)}`}
          fill={ink}
          size={10}
        />
      </g>
      <RowLabel y={160} text="Loom" sub="card × dial" />
      <Strip id={id} y={148} bands={bands} lengths={made} px={px} />
      <Ruler y={196} px={px} />
      {data.labels.some((label) => label.includes('mm')) && (
        <Tab
          x={RIGHT - 52}
          y={226}
          text="10 mm = 1 cm"
          fill="#6b4a1c"
          size={9}
        />
      )}
      {tested && firstMiss >= 0 && (
        <Miss
          x={LEFT + Math.min(madeSeams[firstMiss], (RIGHT - LEFT) / px) * px}
          y={148}
          h={24}
        />
      )}
      {tested && firstMiss < 0 && (
        <Tab
          x={LEFT + 150}
          y={226}
          text="The seams fit. Can the card be smaller?"
          fill={miss}
          size={9}
        />
      )}
      {solved && (
        <Tab
          x={LEFT + 140}
          y={226}
          text={`Smallest card: ${terms.join(' ∶ ')}`}
          fill="#1d6b3a"
          size={10}
        />
      )}
    </g>
  );
}
const gcdStep = (a: number, b: number): number =>
  b === 0 ? a : gcdStep(b, a % b);

function Boat({ x, y, afloat }: { x: number; y: number; afloat: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-11 0 h22 l-5 7 h-12z" fill="#7a4a28" stroke="#4a2c14" />
      <path d="M0 0 V-16 L9 -4z" fill="#ffffff" stroke="#8a9aa6" />
      {afloat && (
        <path
          d="M-16 9 q4 -3 8 0 t8 0 t8 0 t8 0"
          fill="none"
          stroke="#cfe3fb"
          strokeWidth="1.5"
        />
      )}
      <path d="M0 9 V22" stroke={ink} strokeWidth="1" strokeDasharray="2 2" />
    </g>
  );
}

/** A heron standing on the woven bank or in the woven river. */
function Heron({ x, y, wet }: { x: number; y: number; wet: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-2 0 V-14 M3 0 V-14" stroke={ink} strokeWidth="1.4" />
      <ellipse cx="0" cy="-20" rx="9" ry="6" fill="#f4f6f8" stroke={ink} />
      <path
        d="M6 -22 q6 -8 2 -16"
        fill="none"
        stroke="#f4f6f8"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path d="M6 -22 q6 -8 2 -16" fill="none" stroke={ink} strokeWidth="0.8" />
      <circle cx="8" cy="-39" r="3" fill="#f4f6f8" stroke={ink} />
      <path d="M10 -39 l10 1 l-10 1z" fill="#e0b13c" />
      {wet && (
        <path
          d="M-12 2 q4 -3 8 0 t8 0 t8 0"
          fill="none"
          stroke="#cfe3fb"
          strokeWidth="1.5"
        />
      )}
      {!wet && (
        <path
          d="M-8 2 h16"
          stroke="#9a5d12"
          strokeWidth="2"
          strokeDasharray="1 2"
        />
      )}
    </g>
  );
}

function CutScene({
  id,
  data,
  props,
}: {
  id: string;
  data: Extract<LoomData, { mode: 'cut' }>;
  props: SceneProps;
}) {
  const { setup, outcome, supported, level } = props;
  const bands = bandsOf(data);
  const px = scaleFor(data);
  const made = bandLengths(data, setup);
  const target = targetLengths(data);
  const parts = data.ratio.reduce((a, b) => a + b, 0);
  const gauge = Number(setup.gauge);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const used = made.reduce((a, b) => a + b, 0);
  const showBoxes = level.id.endsWith('-l2') || supported;
  const firstMiss =
    gauge !== data.stock / parts
      ? -1
      : made.findIndex((length, i) => length !== target[i]);
  return (
    <g>
      <RowLabel y={66} text="Roll" sub={`${data.stock} cm`} />
      <rect
        x={LEFT}
        y={54}
        width={data.stock * px}
        height="24"
        rx="4"
        fill="#fffaf0"
        stroke="#bfa77a"
        strokeDasharray="5 3"
      />
      {showBoxes &&
        (() => {
          let x = LEFT;
          return data.ratio.flatMap((term, i) =>
            Array.from({ length: term }, (_, k) => {
              const w = (data.stock / parts) * px;
              const node = (
                <rect
                  key={`${i}-${k}`}
                  x={x + 1.5}
                  y={57}
                  width={w - 3}
                  height="18"
                  rx="3"
                  fill={`url(#${id}-${bands[i]})`}
                  opacity="0.55"
                  stroke={EDGE[bands[i]]}
                  strokeDasharray="2 2"
                />
              );
              x += w;
              return node;
            }),
          );
        })()}
      <Tab
        x={LEFT + data.stock * px + 30}
        y={66}
        text={ratioText(data.ratio)}
        fill={ink}
        size={10}
      />
      <RowLabel y={112} text="Gauge" sub="one part" />
      <rect
        x={LEFT}
        y={102}
        width={Math.max(gauge * px, 3)}
        height="18"
        rx="3"
        fill="#ffffff"
        stroke={ink}
        strokeWidth="1.4"
      />
      {Array.from({ length: gauge + 1 }, (_, cm) => (
        <line
          key={cm}
          x1={LEFT + cm * px}
          y1={102}
          x2={LEFT + cm * px}
          y2={108}
          stroke={ink}
          strokeWidth="0.8"
        />
      ))}
      <text
        x={LEFT + gauge * px + 14}
        y={115}
        fontSize="10"
        fontWeight="700"
        fill={ink}
      >
        {gauge} cm per part
      </text>
      <RowLabel y={160} text="Wound" sub={`${used} of ${data.stock} cm`} />
      <Strip id={id} y={148} bands={bands} lengths={made} px={px} />
      {used < data.stock && (
        <g>
          <rect
            x={LEFT + used * px}
            y={148}
            width={(data.stock - used) * px}
            height="24"
            fill="none"
            stroke="#bfa77a"
            strokeDasharray="3 3"
          />
          <text
            x={LEFT + used * px + ((data.stock - used) * px) / 2}
            y={186}
            textAnchor="middle"
            fontSize="8"
            fill="#6b5a3a"
          >
            still on the bobbin
          </text>
        </g>
      )}
      {data.scene === 'heron' &&
        (() => {
          const at = 14;
          const wet = made[0] < at && at <= made[0] + made[1];
          return <Heron x={LEFT + at * px} y={146} wet={wet} />;
        })()}
      {data.boat !== undefined &&
        (() => {
          const blueStart = made[0];
          const blueEnd = made[0] + made[1];
          return (
            <Boat
              x={LEFT + data.boat * px}
              y={140}
              afloat={blueStart < data.boat && data.boat <= blueEnd}
            />
          );
        })()}
      <Ruler y={196} px={px} />
      {tested && (
        <Miss
          x={
            LEFT +
            (firstMiss < 0
              ? gauge
              : Math.min(
                  made.slice(0, firstMiss + 1).reduce((a, b) => a + b, 0),
                  (RIGHT - LEFT) / px,
                )) *
              px
          }
          y={firstMiss < 0 ? 102 : 148}
          h={firstMiss < 0 ? 18 : 24}
        />
      )}
      {solved && (
        <Tab
          x={LEFT + 130}
          y={228}
          text={`${parts} parts of ${gauge} cm`}
          fill="#1d6b3a"
          size={10}
        />
      )}
    </g>
  );
}

function RestoreScene({
  id,
  data,
  props,
}: {
  id: string;
  data: Extract<LoomData, { mode: 'restore' }>;
  props: SceneProps;
}) {
  const { setup, outcome, supported } = props;
  const bands = bandsOf(data);
  const px = scaleFor(data);
  const made = bandLengths(data, setup);
  const target = targetLengths(data);
  const frame = Number(setup.frame);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const knownIndex = bands.indexOf(data.known);
  const part = data.knownLength / data.ratio[knownIndex];
  const firstMiss = made.findIndex((length, i) => length !== target[i]);
  return (
    <g>
      <RowLabel y={62} text="Photo" sub="design label" />
      <g transform={`translate(${LEFT} 44)`}>
        <rect width="200" height="34" rx="6" fill="#ffffff" stroke="#d9c9a8" />
        {bands.map((band, i) => (
          <g key={band} transform={`translate(${10 + i * 62} 8)`}>
            <rect
              width="18"
              height="18"
              rx="3"
              fill={`url(#${id}-${band})`}
              stroke={EDGE[band]}
            />
            <text x="24" y="14" fontSize="12" fontWeight="800" fill={ink}>
              {band} {data.ratio[i]}
            </text>
          </g>
        ))}
      </g>
      <Tab
        x={LEFT + 282}
        y={61}
        text={`${bands.join(' ∶ ')} = ${ratioText(data.ratio)}`}
        fill={ink}
        size={10}
      />
      <RowLabel
        y={150}
        text="Loom"
        sub={`${BAND_NAMES[data.known]} survived`}
        inset={6}
      />
      {/* The frame is drawn round the strip from its left edge. */}
      <rect
        x={LEFT - 6}
        y={124}
        width={Math.min(frame * px, RIGHT - LEFT + 4) + 12}
        height="52"
        rx="5"
        fill="none"
        stroke={`url(#${id}-wood)`}
        strokeWidth="8"
      />
      <Tab
        x={LEFT + Math.min(frame * px, RIGHT - LEFT) / 2}
        y={114}
        text={`frame ${frame} cm`}
        fill={wood}
        size={9}
      />
      <Strip
        id={id}
        y={138}
        bands={bands}
        lengths={made}
        px={px}
        frayed={data.known}
      />
      {supported &&
        bands.map((band, i) => {
          const start = made.slice(0, i).reduce((a, b) => a + b, 0);
          return Array.from({ length: data.ratio[i] }, (_, k) => (
            <rect
              key={`${band}-${k}`}
              x={LEFT + (start + k * part) * px + 1}
              y={140}
              width={part * px - 2}
              height="20"
              rx="2"
              fill="#ffffff"
              opacity="0.28"
              stroke={ink}
              strokeDasharray="2 2"
            />
          ));
        })}
      <Ruler y={196} px={px} />
      {tested && firstMiss >= 0 && (
        <Miss
          x={
            LEFT +
            Math.min(
              made.slice(0, firstMiss + 1).reduce((a, b) => a + b, 0),
              (RIGHT - LEFT) / px,
            ) *
              px
          }
          y={138}
          h={24}
        />
      )}
      {tested && firstMiss < 0 && (
        <Miss
          x={LEFT + Math.min(frame, (RIGHT - LEFT) / px) * px}
          y={124}
          h={52}
        />
      )}
      {solved && (
        <Tab
          x={LEFT + 150}
          y={228}
          text={`${part} cm in every part`}
          fill="#1d6b3a"
          size={10}
        />
      )}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('loom');
  const data = loomData(props.level);
  return (
    <g>
      <Patterns id={id} />
      <Workshop id={id}>
        {data.mode === 'card' && (
          <CardScene id={id} data={data} props={props} />
        )}
        {data.mode === 'cut' && <CutScene id={id} data={data} props={props} />}
        {data.mode === 'restore' && (
          <RestoreScene id={id} data={data} props={props} />
        )}
      </Workshop>
    </g>
  );
}

/* ---------- 3D ---------- */

const COLOURS3: Readonly<Record<Band, string>> = {
  A: '#e9a23b',
  B: '#3f7cc4',
  C: '#efe0b8',
};

const FLOOR = -0.88;

/** A woven band: ribs of two close shades so it reads as cloth, with its pattern on top. */
function strip3(
  bands: readonly Band[],
  lengths: readonly number[],
  scale: number,
  z: number,
  y: number,
  height = 0.05,
): Solid[] {
  const solids: Solid[] = [];
  let x = -1.6;
  bands.forEach((band, i) => {
    const w = Math.min(lengths[i] * scale, Math.max(0, 1.75 - x));
    if (w > 0.001) {
      const ribs = Math.max(1, Math.round(w / 0.1));
      const rib = w / ribs;
      for (let k = 0; k < ribs; k += 1)
        solids.push(
          box3(
            [x + rib * (k + 0.5), y, z],
            [rib + 0.002, height, 0.32],
            k % 2 ? COLOURS3[band] : SHADE3[band],
            { rough: 0.92 },
          ),
        );
      // Selvedge threads along both edges.
      for (const side of [-1, 1])
        solids.push(
          box3(
            [x + w / 2, y + height / 2, z + side * 0.15],
            [w, 0.012, 0.02],
            EDGE3[band],
            {
              rough: 0.9,
            },
          ),
        );
      const motifs = Math.floor(w / 0.2);
      for (let k = 0; k < motifs; k += 1) {
        const mx = x + (w / motifs) * (k + 0.5);
        if (band === 'A')
          solids.push(
            ball3([mx, y + height / 2, z], 0.06, '#fff4d8', {
              size: [0.06, 0.02, 0.06],
            }),
          );
        else if (band === 'B')
          solids.push(
            box3(
              [mx, y + height / 2 + 0.004, z],
              [0.12, 0.01, 0.025],
              '#d8e8fb',
              { turn: [30, 0] },
            ),
            box3(
              [mx, y + height / 2 + 0.004, z - 0.07],
              [0.12, 0.01, 0.025],
              '#d8e8fb',
              { turn: [-30, 0] },
            ),
          );
        else
          solids.push(
            box3(
              [mx, y + height / 2 + 0.004, z],
              [0.1, 0.01, 0.018],
              '#b98c4a',
              { turn: [45, 0] },
            ),
            box3(
              [mx, y + height / 2 + 0.004, z],
              [0.1, 0.01, 0.018],
              '#b98c4a',
              { turn: [-45, 0] },
            ),
          );
      }
    }
    x += lengths[i] * scale;
  });
  return solids;
}

const SHADE3: Readonly<Record<Band, string>> = {
  A: '#dc932c',
  B: '#3570b5',
  C: '#e4d3a6',
};
const EDGE3: Readonly<Record<Band, string>> = {
  A: '#b8721c',
  B: '#244f86',
  C: '#c9b07a',
};

/** The weaving workshop: plank floor, plastered wall with a window and a shelf of spools. */
function workshop3(): Solid[] {
  const solids: Solid[] = [
    ...planks(9, 5, ['#9c6b43', '#8e6038'], 10, FLOOR).map((plank) => ({
      ...plank,
      at: [plank.at[0], plank.at[1], plank.at[2] - 0.3] as const,
    })),
    box3([0, 0.75, -2.0], [9, 3.4, 0.12], '#efe2c8', { rough: 0.95 }),
    box3([0, FLOOR + 0.12, -1.93], [9, 0.24, 0.04], '#8a5a34'),
    // The window, with sunlight coming through.
    box3([-2.1, 1.05, -1.93], [1.3, 1.0, 0.04], '#fdf6dc', { glow: 0.75 }),
    box3([-2.1, 1.05, -1.9], [1.42, 0.06, 0.06], '#7a4f2e'),
    box3([-2.1, 1.05, -1.9], [0.05, 1.08, 0.06], '#7a4f2e'),
    box3([-2.1, 0.52, -1.88], [1.5, 0.06, 0.12], '#7a4f2e'),
    box3([-2.1, 1.58, -1.9], [1.42, 0.06, 0.06], '#7a4f2e'),
    // A shelf of spools on the right.
    box3([2.1, 0.95, -1.82], [1.7, 0.05, 0.28], '#8a5a34'),
    box3([2.1, 0.45, -1.82], [1.7, 0.05, 0.28], '#8a5a34'),
  ];
  const spools = [
    '#e9a23b',
    '#3f7cc4',
    '#efe0b8',
    '#c2410c',
    '#2a9d8f',
    '#e9a23b',
  ];
  spools.forEach((colour, i) => {
    solids.push(...spool([1.45 + i * 0.26, 0.975, -1.8], colour, 0.2));
    if (i < 5)
      solids.push(
        ...spool([1.5 + i * 0.3, 0.475, -1.8], spools[(i + 2) % 6], 0.2),
      );
  });
  // A basket of wool on the floor.
  solids.push(
    disc3([2.55, FLOOR + 0.18, 0.6], 0.6, 0.36, '#b8915c', {
      taper: 1.2,
      rough: 1,
    }),
    ball3([2.45, FLOOR + 0.4, 0.55], 0.22, '#3f7cc4', { rough: 1 }),
    ball3([2.66, FLOOR + 0.39, 0.66], 0.2, '#e9a23b', { rough: 1 }),
    ball3([2.58, FLOOR + 0.42, 0.45], 0.18, '#efe0b8', { rough: 1 }),
  );
  return solids;
}

/** A table loom: bed, cloth and warp beams, warp threads and a standing heddle frame. */
function loom3(): Solid[] {
  const wood = '#a8714a';
  const dark = '#7a4a28';
  const solids: Solid[] = [
    ...place(
      table({
        width: 4.0,
        depth: 2.0,
        height: -FLOOR - 0.03,
        top: '#8b5a33',
        legs: dark,
      }),
      [0, FLOOR, 0.05],
    ),
    // Side frames.
    box3([-1.9, 0.12, 0.05], [0.1, 0.24, 1.8], wood),
    box3([1.9, 0.12, 0.05], [0.1, 0.24, 1.8], wood),
    // Cloth beam at the front and warp beam at the back.
    stick([-1.9, 0.12, 0.9], [1.9, 0.12, 0.9], 0.12, '#c08a5a', { rough: 0.5 }),
    stick([-1.9, 0.18, -0.78], [1.9, 0.18, -0.78], 0.14, '#c08a5a', {
      rough: 0.5,
    }),
    stick([-1.85, 0.18, -0.78], [1.85, 0.18, -0.78], 0.17, '#efe0b8', {
      rough: 0.95,
    }),
    // Heddle frame standing at the back.
    box3([-1.75, 0.55, -0.58], [0.07, 0.8, 0.07], dark),
    box3([1.75, 0.55, -0.58], [0.07, 0.8, 0.07], dark),
    box3([0, 0.94, -0.58], [3.6, 0.07, 0.07], wood),
    box3([0, 0.5, -0.58], [3.5, 0.04, 0.03], wood),
    box3([0, 0.2, -0.58], [3.5, 0.04, 0.03], wood),
  ];
  for (let i = 0; i < 18; i += 1) {
    const x = -1.7 + (i * 3.4) / 17;
    solids.push(
      stick([x, 0.2, -0.75], [x, 0.0, 0.88], 0.008, '#f6ecd6', { rough: 0.9 }),
    );
    solids.push(
      stick([x, 0.2, -0.58], [x, 0.5, -0.58], 0.006, '#c9ced6', {
        metal: true,
      }),
    );
  }
  // A shuttle resting on the bed.
  solids.push(
    {
      shape: 'capsule',
      at: [1.45, 0.06, 0.62],
      size: [0.07, 0.42, 0.07],
      color: '#c58f5c',
      turn: [0, 0, 90],
    },
    disc3([1.45, 0.09, 0.62], 0.05, 0.03, '#3f7cc4'),
  );
  // Hanging lamp above the loom.
  solids.push(
    stick([0.2, 2.3, -0.1], [0.2, 1.55, -0.1], 0.015, '#3b3742'),
    {
      shape: 'cylinder',
      at: [0.2, 1.47, -0.1],
      size: [0.46, 0.2, 0.46],
      color: '#2f6f62',
      taper: 0.4,
      rough: 0.45,
    },
    ball3([0.2, 1.4, -0.1], 0.1, '#fff1c2', { glow: 1 }),
  );
  return solids;
}

/** A little sewn boat that sits on the woven river. */
function boat3(x: number, z: number, y: number): Solid[] {
  return [
    {
      shape: 'capsule',
      at: [x, y + 0.04, z],
      size: [0.08, 0.26, 0.12],
      color: '#7a4a28',
      turn: [0, 0, 90],
    },
    box3([x, y + 0.08, z], [0.2, 0.02, 0.07], '#a8714a'),
    stick([x, y + 0.08, z], [x, y + 0.34, z], 0.012, '#5b3a1f'),
    triangle([x + 0.005, y + 0.1, z], 0.13, 0.22, '#ffffff', -90),
  ];
}

/** A grey heron standing on the band. */
function heron3(x: number, z: number, y: number): Solid[] {
  return [
    stick([x - 0.02, y, z], [x - 0.02, y + 0.16, z], 0.008, '#e0a63a'),
    stick([x + 0.02, y, z], [x + 0.02, y + 0.16, z], 0.008, '#e0a63a'),
    {
      shape: 'capsule',
      at: [x, y + 0.22, z],
      size: [0.08, 0.2, 0.08],
      color: '#dfe3e8',
      turn: [0, 0, 70],
    },
    stick([x + 0.06, y + 0.25, z], [x + 0.08, y + 0.38, z], 0.025, '#eef1f4'),
    ball3([x + 0.08, y + 0.4, z], 0.05, '#eef1f4'),
    {
      shape: 'cone',
      at: [x + 0.14, y + 0.4, z],
      size: [0.018, 0.09, 0.018],
      color: '#e0a63a',
      turn: [0, 0, -90],
    },
    ball3([x + 0.09, y + 0.41, z + 0.02], 0.012, '#172b3a'),
  ];
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = loomData(level);
  const bands = bandsOf(data);
  const made = bandLengths(data, setup);
  const span =
    data.mode === 'card'
      ? data.lengths.reduce((a, b) => a + b, 0)
      : data.mode === 'cut'
        ? data.stock
        : targetLengths(data).reduce((a, b) => a + b, 0);
  const scale = 2.6 / span;
  const solids: Solid[] = [...workshop3(), ...loom3()];
  if (data.mode === 'card') {
    // The pocket card: a cream mount with the small sample stitched to it.
    const width = data.lengths.reduce((a, b) => a + b, 0) * scale;
    solids.push(
      box3(
        [-1.6 + width / 2, 0.03, -0.25],
        [width + 0.16, 0.02, 0.44],
        '#fbf4e4',
        { rough: 0.95 },
      ),
    );
    solids.push(...strip3(bands, data.lengths, scale, -0.25, 0.055, 0.03));
  }
  if (data.mode === 'cut') {
    // The roll of plain cloth to be shared, partly unrolled.
    const width = data.stock * scale;
    solids.push(
      box3([-1.6 + width / 2, 0.03, -0.25], [width, 0.02, 0.32], '#fffaf0', {
        rough: 0.95,
      }),
      stick([-1.72, 0.1, -0.42], [-1.72, 0.1, -0.08], 0.17, '#fffaf0', {
        rough: 0.95,
      }),
      stick([-1.72, 0.1, -0.44], [-1.72, 0.1, -0.06], 0.05, '#c08a5a'),
    );
  }
  if (data.mode === 'restore') {
    // The photo frame that shows how long the finished panel must be.
    const length = Math.min(Number(setup.frame) * scale, 3.4) + 0.12;
    const x0 = -1.66;
    for (const [x, z, w, d] of [
      [x0 + length / 2, 0.0, length, 0.05],
      [x0 + length / 2, 0.5, length, 0.05],
      [x0, 0.25, 0.05, 0.55],
      [x0 + length, 0.25, 0.05, 0.55],
    ] as const)
      solids.push(box3([x, 0.08, z], [w, 0.05, d], '#5c361b', { rough: 0.4 }));
  }
  solids.push(...strip3(bands, made, scale, 0.25, 0.06));
  if (data.mode === 'cut' && data.boat !== undefined)
    solids.push(...boat3(-1.6 + data.boat * scale, 0.25, 0.085));
  if (data.mode === 'cut' && data.scene === 'heron')
    solids.push(...heron3(-1.6 + 14 * scale, 0.25, 0.085));
  if (outcome === 'solved') {
    // The finished piece, framed on the wall.
    solids.push(box3([0.2, 1.1, -1.9], [1.3, 0.5, 0.05], '#5c361b'));
    let x = -0.38;
    const total = made.reduce((a, b) => a + b, 0) || 1;
    bands.forEach((band, i) => {
      const w = (made[i] / total) * 1.16;
      solids.push(
        box3([x + w / 2, 1.1, -1.86], [w, 0.36, 0.02], COLOURS3[band], {
          glow: 0.15,
          rough: 0.9,
        }),
      );
      x += w;
    });
  }
  return {
    solids,
    focus: [0, 0.1, 0.05],
    distance: 4.1,
    sky: '#efe2c8',
    lighting: 'studio',
    shadowSpan: 3.4,
    sun: [-2.6, 4.2, 2.2],
    lamps: [{ at: [0.2, 1.3, -0.1], color: '#ffd9a0', power: 1.6, reach: 3.2 }],
  };
}
