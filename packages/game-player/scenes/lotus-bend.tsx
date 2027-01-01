import { deepen } from '../contrast';
import type { ReactNode } from 'react';
import {
  CARDS,
  FEATURE_NAMES,
  lotusData,
  route,
  secondSign,
  type CardId,
  type Feature,
  type LotusData,
} from '@studytomy/game-engine/lotus-bend';
import type { Model3D, Solid } from '../three-d/model';
import {
  Lines,
  ink,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { place, stick, table, triangle, type V3 } from './grade7-props';

const leaf = '#2f7d5b';
const paper = '#fffaf0';
const brass = '#b7862f';
const miss = '#c2410c';
const okGreen = '#1d6b3a';
const line = '#33475a';

/* ---------- original animal drawings, in a 100 × 70 box ---------- */

const Spot = ({ x, y, r = 4.5 }: { x: number; y: number; r?: number }) => (
  <g>
    <circle
      cx={x}
      cy={y}
      r={r}
      fill="#fdf6e3"
      stroke={line}
      strokeWidth="1.6"
    />
    <circle cx={x} cy={y} r={r * 0.3} fill={line} />
  </g>
);
const Feathers = ({ d, shafts }: { d: string; shafts: readonly string[] }) => (
  <g>
    <path d={d} fill="#e8eef2" stroke={line} strokeWidth="1.5" />
    {shafts.map((s) => (
      <path key={s} d={s} stroke={line} strokeWidth="1" fill="none" />
    ))}
  </g>
);

const ANIMALS: Readonly<Record<CardId, ReactNode>> = {
  egret: (
    <g>
      <path d="M40 58 L36 70 M48 58 L50 70" stroke={line} strokeWidth="1.8" />
      <ellipse
        cx="44"
        cy="46"
        rx="20"
        ry="12"
        fill="#ffffff"
        stroke={line}
        strokeWidth="1.5"
      />
      <path
        d="M58 42 q8 -10 2 -20 q-4 -8 6 -12"
        fill="none"
        stroke="#ffffff"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M58 42 q8 -10 2 -20 q-4 -8 6 -12"
        fill="none"
        stroke={line}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.5"
      />
      <circle
        cx="67"
        cy="9"
        r="4.5"
        fill="#ffffff"
        stroke={line}
        strokeWidth="1.4"
      />
      <path
        d="M71 9 l18 3 l-18 1z"
        fill="#e0b13c"
        stroke={line}
        strokeWidth="0.8"
      />
      <Feathers
        d="M30 40 q14 -10 30 2 q-12 10 -30 -2z"
        shafts={['M34 41 l8 -3', 'M40 42 l8 -4', 'M46 43 l8 -3']}
      />
    </g>
  ),
  pigeon: (
    <g>
      <path d="M44 56 L42 64 M52 56 L54 64" stroke={line} strokeWidth="1.8" />
      <ellipse
        cx="48"
        cy="44"
        rx="22"
        ry="14"
        fill="#b9c3cc"
        stroke={line}
        strokeWidth="1.5"
      />
      <circle
        cx="70"
        cy="30"
        r="8"
        fill="#b9c3cc"
        stroke={line}
        strokeWidth="1.5"
      />
      <path
        d="M77 30 l7 2 l-7 2z"
        fill="#e0b13c"
        stroke={line}
        strokeWidth="0.8"
      />
      <circle cx="72" cy="28" r="1.4" fill={line} />
      <Feathers
        d="M28 40 q16 -12 30 2 q-14 10 -30 -2z"
        shafts={['M32 41 l8 -4', 'M38 42 l8 -4', 'M44 43 l8 -3']}
      />
      <Spot x={40} y={52} />
      <Spot x={56} y={52} />
      <Spot x={62} y={40} r={3.8} />
    </g>
  ),
  bat: (
    <g>
      <path
        d="M50 30 L6 22 q4 14 10 18 q8 -6 14 2 q8 -8 14 0z"
        fill="#8b6f5a"
        stroke={line}
        strokeWidth="1.4"
      />
      <path
        d="M50 30 L94 22 q-4 14 -10 18 q-8 -6 -14 2 q-8 -8 -14 0z"
        fill="#8b6f5a"
        stroke={line}
        strokeWidth="1.4"
      />
      <path
        d="M50 30 L16 40 M50 30 L30 42 M50 30 L84 40 M50 30 L70 42"
        stroke="#d8c3b0"
        strokeWidth="1"
      />
      <ellipse
        cx="50"
        cy="38"
        rx="8"
        ry="12"
        fill="#6b5240"
        stroke={line}
        strokeWidth="1.4"
      />
      <circle
        cx="50"
        cy="24"
        r="6"
        fill="#6b5240"
        stroke={line}
        strokeWidth="1.4"
      />
      <path
        d="M46 20 l-2 -6 l4 3 M54 20 l2 -6 l-4 3"
        fill="#6b5240"
        stroke={line}
        strokeWidth="1"
      />
    </g>
  ),
  moth: (
    <g>
      <path
        d="M50 34 q-30 -24 -40 -6 q4 14 40 10z"
        fill="#d9b27a"
        stroke={line}
        strokeWidth="1.4"
      />
      <path
        d="M50 34 q30 -24 40 -6 q-4 14 -40 10z"
        fill="#d9b27a"
        stroke={line}
        strokeWidth="1.4"
      />
      <path
        d="M50 38 q-22 4 -28 18 q14 4 28 -12z"
        fill="#c99b5e"
        stroke={line}
        strokeWidth="1.4"
      />
      <path
        d="M50 38 q22 4 28 18 q-14 4 -28 -12z"
        fill="#c99b5e"
        stroke={line}
        strokeWidth="1.4"
      />
      <Spot x={28} y={28} />
      <Spot x={72} y={28} />
      <ellipse
        cx="50"
        cy="40"
        rx="5"
        ry="16"
        fill="#7a5a33"
        stroke={line}
        strokeWidth="1.6"
      />
      <path
        d="M46 34 h8 M46 40 h8 M46 46 h8"
        stroke="#3a2a16"
        strokeWidth="1"
      />
      <path
        d="M48 24 q-6 -10 -12 -12 M52 24 q6 -10 12 -12"
        fill="none"
        stroke={line}
        strokeWidth="1.2"
      />
    </g>
  ),
  tortoise: (
    <g>
      <path
        d="M26 54 v8 h6 v-8 M64 54 v8 h6 v-8"
        fill="#8fa36b"
        stroke={line}
        strokeWidth="1.4"
      />
      <path
        d="M78 48 q12 -2 12 -10 q-6 -4 -12 2z"
        fill="#8fa36b"
        stroke={line}
        strokeWidth="1.4"
      />
      <path
        d="M18 54 q4 -34 32 -36 q30 2 32 36z"
        fill="#9c7a4a"
        stroke={line}
        strokeWidth="3.2"
      />
      <path
        d="M34 30 l10 -4 l12 0 l10 4 M30 42 h40 M44 26 v28 M58 26 v28"
        stroke="#5e4424"
        strokeWidth="1.2"
        fill="none"
      />
    </g>
  ),
  snail: (
    <g>
      <path
        d="M12 60 q20 -4 70 0 l8 -2 q-2 6 -8 6 h-70z"
        fill="#d8c3a0"
        stroke={line}
        strokeWidth="1.4"
      />
      <path d="M82 58 l6 -16 M86 58 l8 -14" stroke={line} strokeWidth="1.2" />
      <circle cx="88" cy="42" r="1.8" fill={line} />
      <circle cx="94" cy="44" r="1.8" fill={line} />
      <circle
        cx="46"
        cy="38"
        r="22"
        fill="#c9905a"
        stroke={line}
        strokeWidth="3.2"
      />
      <path
        d="M46 38 m0 -14 a14 14 0 1 1 -12 7 a9 9 0 1 1 8 -1"
        fill="none"
        stroke="#7a4f27"
        strokeWidth="1.6"
      />
      <Spot x={34} y={28} />
      <Spot x={58} y={30} />
      <Spot x={50} y={52} />
    </g>
  ),
  spider: (
    <g>
      {[-1, 1].map((side) =>
        [0, 1, 2, 3].map((i) => (
          <path
            key={`${side}-${i}`}
            d={`M50 ${36 + i * 3} q${side * 16} ${-14 + i * 8} ${side * (30 + i * 2)} ${-2 + i * 10}`}
            fill="none"
            stroke={line}
            strokeWidth="1.8"
          />
        )),
      )}
      <ellipse
        cx="50"
        cy="46"
        rx="13"
        ry="15"
        fill="#5a4a6e"
        stroke={line}
        strokeWidth="1.4"
      />
      <circle
        cx="50"
        cy="30"
        r="8"
        fill="#5a4a6e"
        stroke={line}
        strokeWidth="1.4"
      />
      <Spot x={45} y={44} r={3.8} />
      <Spot x={55} y={50} r={3.8} />
    </g>
  ),
  skink: (
    <g>
      <path
        d="M30 40 q-10 -8 -6 -18 M60 40 q8 -8 6 -18 M32 46 q-10 8 -6 16 M58 46 q10 8 6 16"
        fill="none"
        stroke={line}
        strokeWidth="2"
      />
      <path
        d="M10 46 q40 -14 70 -4 q10 4 14 0 q-2 8 -14 8 q-30 6 -70 -4z"
        fill="#a7b36b"
        stroke={line}
        strokeWidth="1.4"
      />
      <path
        d="M80 42 q8 -6 16 -2 q-4 6 -16 6z"
        fill="#a7b36b"
        stroke={line}
        strokeWidth="1.4"
      />
      <circle cx="88" cy="41" r="1.4" fill={line} />
    </g>
  ),
};

function Flap({
  id,
  x,
  y,
  w,
  highlight,
}: {
  id: CardId;
  x: number;
  y: number;
  w: number;
  highlight?: boolean;
}) {
  const card = CARDS[id];
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height="26"
        rx="5"
        fill={card.backbone ? '#eef4ea' : '#f4eef2'}
        stroke="#b8b0a0"
      />
      {card.backbone ? (
        <g>
          {highlight && (
            <rect
              x={x + 4}
              y={y + 4}
              width={w - 8}
              height="10"
              rx="5"
              fill="#ffd166"
              opacity="0.8"
            />
          )}
          {Array.from({ length: 7 }, (_, i) => (
            <rect
              key={i}
              x={x + 8 + i * ((w - 16) / 7)}
              y={y + 6}
              width={(w - 16) / 7 - 2}
              height="6"
              rx="2"
              fill="#ffffff"
              stroke={line}
              strokeWidth="1"
            />
          ))}
          <text
            x={x + w / 2}
            y={y + 22}
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="700"
            fill={okGreen}
          >
            backbone
          </text>
        </g>
      ) : (
        <g>
          <path
            d={`M${x + 8} ${y + 9} h${w - 16}`}
            stroke={line}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <path
            d={`M${x + w / 2 - 4} ${y + 5} l8 8 M${x + w / 2 + 4} ${y + 5} l-8 8`}
            stroke="#8a3c5a"
            strokeWidth="1.4"
          />
          <text
            x={x + w / 2}
            y={y + 22}
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="700"
            fill="#8a3c5a"
          >
            no backbone
          </text>
        </g>
      )}
    </g>
  );
}

function Card({
  id,
  x,
  y,
  w = 100,
  named = true,
  flap,
  highlight,
  walking,
  outline,
  onClick,
}: {
  id: CardId;
  x: number;
  y: number;
  w?: number;
  named?: boolean;
  flap?: boolean;
  highlight?: boolean;
  walking?: boolean;
  outline?: string;
  onClick?: () => void;
}) {
  const h = flap ? 126 : 96;
  return (
    <g className={onClick ? 'ls-game-touch' : undefined} onClick={onClick}>
      <Shadow dy={3}>
        <rect x={x} y={y} width={w} height={h} rx="10" />
      </Shadow>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="10"
        fill={paper}
        stroke={outline ?? '#d8cdb5'}
        strokeWidth={outline ? 2.5 : 1.2}
        strokeDasharray={outline === miss ? '5 3' : undefined}
      />
      <svg
        x={x + 4}
        y={y + 6}
        width={w - 8}
        height={(w - 8) * 0.7}
        viewBox="0 0 100 70"
      >
        {ANIMALS[id]}
      </svg>
      {named && (
        <text
          x={x + w / 2}
          y={y + 88}
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill={ink}
        >
          {CARDS[id].name}
        </text>
      )}
      {walking && (
        <g transform={`translate(${x + w - 20} ${y + 8})`}>
          <rect width="16" height="14" rx="4" fill="#ffffff" stroke="#b8b0a0" />
          <path
            d="M4 10 l2 -6 M9 10 l2 -6"
            stroke={line}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}
      {flap && (
        <Flap id={id} x={x + 6} y={y + 94} w={w - 12} highlight={highlight} />
      )}
    </g>
  );
}

function FeatureIcon({
  feature,
  x,
  y,
  size = 1,
}: {
  feature: Feature;
  x: number;
  y: number;
  size?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {feature === 'W' && (
        <path
          d="M0 2 q-10 -10 -16 -2 q6 6 16 2z M0 2 q10 -10 16 -2 q-6 6 -16 2z"
          fill="#e8eef2"
          stroke={line}
          strokeWidth="1.3"
        />
      )}
      {feature === 'D' && <Spot x={0} y={0} r={6} />}
      {feature === 'F' && (
        <g>
          <path
            d="M-10 8 q4 -18 18 -18 q-2 14 -18 18z"
            fill="#e8eef2"
            stroke={line}
            strokeWidth="1.3"
          />
          <path
            d="M-10 8 L6 -8 M-4 0 l-2 -4 M0 -4 l-2 -4"
            stroke={line}
            strokeWidth="1"
          />
        </g>
      )}
      {feature === 'H' && (
        <path
          d="M-11 6 q2 -16 11 -16 q9 0 11 16z"
          fill="#c9a26b"
          stroke={line}
          strokeWidth="2.6"
        />
      )}
    </g>
  );
}

function Sign({
  x,
  y,
  feature,
  active,
  missed,
  label,
}: {
  x: number;
  y: number;
  feature: Feature;
  active?: boolean;
  missed?: boolean;
  label?: string;
}) {
  return (
    <g>
      <rect x={x - 3} y={y + 14} width="6" height="16" fill="#7a5a36" />
      {active && (
        <rect
          x={x - 56}
          y={y - 18}
          width="112"
          height="36"
          rx="10"
          fill="#ffd166"
          opacity="0.45"
        />
      )}
      <rect
        x={x - 52}
        y={y - 14}
        width="104"
        height="28"
        rx="8"
        fill={deepen(brass, '#fffaf0')}
        stroke={missed ? miss : '#7a5a1f'}
        strokeWidth={missed ? 3 : 1.5}
        strokeDasharray={missed ? '5 3' : undefined}
      />
      <FeatureIcon feature={feature} x={x - 36} y={y} size={0.8} />
      <text
        x={x + 10}
        y={y + 4}
        textAnchor="middle"
        fontSize="9"
        fontWeight="800"
        fill="#fffaf0"
      >
        {label ?? `${FEATURE_NAMES[feature]}?`}
      </text>
    </g>
  );
}

function Backdrop({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6efe3" />
          <stop offset="1" stopColor="#a9d7c0" />
        </linearGradient>
        <linearGradient id={`${id}-pond`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fa8a0" />
          <stop offset="1" stopColor="#3f7f79" />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      {/* Ferns and a lotus pond frame the display. */}
      <path
        d="M0 40 q20 -30 40 -6 q-24 -4 -40 20z M480 30 q-24 -26 -44 0 q22 -6 44 18z"
        fill={leaf}
        opacity="0.5"
      />
      <rect y="232" width="480" height="28" fill={`url(#${id}-pond)`} />
      {[40, 150, 330, 440].map((x, i) => (
        <g key={x}>
          <ellipse cx={x} cy={246} rx="22" ry="6" fill="#4f9a5e" />
          {i % 2 === 0 && (
            <g transform={`translate(${x + 8} 238)`}>
              <path
                d="M0 0 q-6 -10 0 -14 q6 4 0 14z M0 0 q-12 -4 -10 -12 q8 0 10 12z M0 0 q12 -4 10 -12 q-8 0 -10 12z"
                fill="#f4a3b8"
                stroke="#c46a84"
                strokeWidth="0.8"
              />
            </g>
          )}
        </g>
      ))}
      {children}
    </>
  );
}

function DrawersScene({
  data,
  props,
}: {
  data: Extract<LotusData, { mode: 'drawers' }>;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const first = data.cards.find(
    (id) => setup[id] !== (CARDS[id].backbone ? 'V' : 'I'),
  );
  return (
    <g>
      {data.cards.map((id, i) => (
        <Card
          key={id}
          id={id}
          x={18 + i * 114}
          y={8}
          w={102}
          flap
          highlight={data.highlight === id || supported}
          walking={data.walking?.includes(id)}
          outline={tested && first === id ? miss : solved ? okGreen : undefined}
          onClick={
            solved ? undefined : () => onSet(id, setup[id] === 'V' ? 'I' : 'V')
          }
        />
      ))}
      {(['V', 'I'] as const).map((drawer, d) => {
        const x = 30 + d * 222;
        const inside = data.cards.filter((id) => setup[id] === drawer);
        return (
          <g key={drawer}>
            <rect
              x={x}
              y={150}
              width="198"
              height="76"
              rx="8"
              fill="#9c6b3f"
              stroke="#6b4423"
              strokeWidth="2"
            />
            <rect
              x={x + 8}
              y={158}
              width="182"
              height="60"
              rx="5"
              fill="#b98455"
            />
            <rect
              x={x + 82}
              y={210}
              width="34"
              height="7"
              rx="3.5"
              fill="#e3c27a"
            />
            <Tab
              x={x + 99}
              y={150}
              text={drawer === 'V' ? 'V · vertebrates' : 'I · invertebrates'}
              fill={drawer === 'V' ? okGreen : '#8a3c5a'}
              size={9.5}
            />
            {inside.map((id, k) => (
              <g key={id} transform={`translate(${x + 14 + k * 45} 164)`}>
                <rect
                  width="40"
                  height="40"
                  rx="6"
                  fill={paper}
                  stroke={solved ? okGreen : '#d8cdb5'}
                />
                <svg x="2" y="4" width="36" height="25" viewBox="0 0 100 70">
                  {ANIMALS[id]}
                </svg>
                <text
                  x="20"
                  y="37"
                  textAnchor="middle"
                  fontSize="7.5"
                  fontWeight="700"
                  fill={ink}
                >
                  {CARDS[id].name}
                </text>
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
}

const TREE = {
  entrance: [300, 34] as const,
  yes: [230, 104] as const,
  no: [372, 104] as const,
  cases: [
    [196, 180],
    [264, 180],
    [338, 180],
    [406, 180],
  ] as const,
};

function Paths({
  highlight,
}: {
  highlight?: readonly [boolean, number | null];
}) {
  const [fromYes, caseIndex] = highlight ?? [null, null];
  const seg = (
    a: readonly [number, number],
    b: readonly [number, number],
    on: boolean,
    label: string,
  ) => (
    <g key={`${a.join()}-${b.join()}`}>
      <path
        d={`M${a[0]} ${a[1] + 14} C${a[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1] - 16}`}
        fill="none"
        stroke={on ? '#f4b740' : '#8c9a90'}
        strokeWidth={on ? 6 : 3}
        strokeLinecap="round"
      />
      <text
        x={(a[0] + b[0]) / 2 + (b[0] < a[0] ? -10 : 10)}
        y={(a[1] + b[1]) / 2}
        textAnchor="middle"
        fontSize="9"
        fontWeight="800"
        fill={line}
      >
        {label}
      </text>
    </g>
  );
  return (
    <g>
      {seg(TREE.entrance, TREE.yes, fromYes === true, 'Yes')}
      {seg(TREE.entrance, TREE.no, fromYes === false, 'No')}
      {seg(TREE.yes, TREE.cases[0], caseIndex === 0, 'Yes')}
      {seg(TREE.yes, TREE.cases[1], caseIndex === 1, 'No')}
      {seg(TREE.no, TREE.cases[2], caseIndex === 2, 'Yes')}
      {seg(TREE.no, TREE.cases[3], caseIndex === 3, 'No')}
    </g>
  );
}

function CaseBox({
  x,
  y,
  children,
  state,
}: {
  x: number;
  y: number;
  children?: ReactNode;
  state?: 'ok' | 'miss';
}) {
  return (
    <g>
      <rect
        x={x - 30}
        y={y - 16}
        width="60"
        height="56"
        rx="6"
        fill="#fdfaf2"
        stroke={state === 'miss' ? miss : state === 'ok' ? okGreen : '#7a5a36'}
        strokeWidth={state ? 2.6 : 1.6}
        strokeDasharray={state === 'miss' ? '5 3' : undefined}
      />
      <rect x={x - 30} y={y - 16} width="60" height="8" rx="4" fill="#7a5a36" />
      {children}
    </g>
  );
}

function WalkScene({
  data,
  props,
}: {
  data: Extract<LotusData, { mode: 'walk' }>;
  props: SceneProps;
}) {
  const { setup, outcome, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const seen = CARDS[data.mystery].features;
  const firstYes = setup.first === 'yes';
  const second = secondSign(data, setup);
  const caseIndex = (firstYes ? 0 : 2) + (setup.second === 'yes' ? 0 : 1);
  const missed = !tested
    ? null
    : setup.first !== (seen[data.key[0]] ? 'yes' : 'no')
      ? 'entrance'
      : setup.second !== (seen[second] ? 'yes' : 'no')
        ? 'second'
        : 'name';
  const name = setup.name as CardId;
  return (
    <g>
      <g>
        <Card
          id={data.mystery}
          x={14}
          y={30}
          w={140}
          named={false}
          outline={solved ? okGreen : undefined}
        />
        <Tab x={84} y={22} text="mystery drawing" fill={leaf} size={9.5} />
        <Lines
          x={84}
          y={146}
          text={`It shows ${CARDS[data.mystery].looks}.`}
          size={9}
          width={30}
        />
        {supported && (
          <rect
            x={10}
            y={26}
            width={148}
            height={104}
            rx="12"
            fill="none"
            stroke="#f4b740"
            strokeWidth="2.5"
            strokeDasharray="5 4"
          />
        )}
      </g>
      <Paths highlight={[firstYes, caseIndex]} />
      <Sign
        x={TREE.entrance[0]}
        y={TREE.entrance[1]}
        feature={data.key[0]}
        active={data.lit}
        missed={missed === 'entrance'}
      />
      <Sign
        x={TREE.yes[0]}
        y={TREE.yes[1]}
        feature={data.key[1]}
        active={data.lit && firstYes}
        missed={missed === 'second' && firstYes}
      />
      <Sign
        x={TREE.no[0]}
        y={TREE.no[1]}
        feature={data.key[2]}
        active={data.lit && !firstYes}
        missed={missed === 'second' && !firstYes}
      />
      {TREE.cases.map(([x, y], i) => (
        <CaseBox
          key={i}
          x={x}
          y={y}
          state={
            i === caseIndex
              ? solved
                ? 'ok'
                : missed === 'name'
                  ? 'miss'
                  : undefined
              : undefined
          }
        >
          {i === caseIndex && (
            <g>
              <circle
                cx={x}
                cy={y + 8}
                r="7"
                fill="#f4b740"
                stroke="#7a5a1f"
                strokeWidth="1.5"
              />
              <text
                x={x}
                y={y + 34}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="800"
                fill={ink}
              >
                {CARDS[name]?.name ?? ''}
              </text>
            </g>
          )}
        </CaseBox>
      ))}
      <g transform="translate(222 229)">
        <text fontSize="9.5" textAnchor="middle" fontWeight="700" fill={ink}>
          Tabs: {data.tabs.map((id) => CARDS[id].name).join(' · ')}
        </text>
      </g>
    </g>
  );
}

function SignsScene({
  data,
  props,
  level,
}: {
  data: Extract<LotusData, { mode: 'signs' }>;
  props: SceneProps;
  level: string;
}) {
  const { setup, outcome, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const run = tested || solved;
  const paths = route(data.cards, setup);
  const split = paths.yes.length === 2;
  const badCase = split
    ? paths.cases.findIndex((group) => group.length > 1)
    : -1;
  return (
    <g>
      <g>
        <Tab x={84} y={18} text="visitors waiting" fill={leaf} size={9.5} />
        {data.cards.map((id, i) => {
          const x = 14 + (i % 2) * 72;
          const y = 30 + Math.floor(i / 2) * 86;
          const placed = run;
          return (
            <g key={id} opacity={placed ? 0.45 : 1}>
              <rect
                x={x}
                y={y}
                width="66"
                height="78"
                rx="8"
                fill={paper}
                stroke="#d8cdb5"
              />
              <svg
                x={x + 3}
                y={y + 6}
                width="60"
                height="42"
                viewBox="0 0 100 70"
              >
                {ANIMALS[id]}
              </svg>
              <text
                x={x + 33}
                y={y + 62}
                textAnchor="middle"
                fontSize="9"
                fontWeight="800"
                fill={ink}
              >
                {CARDS[id].name}
              </text>
              {supported && (
                <text
                  x={x + 33}
                  y={y + 73}
                  textAnchor="middle"
                  fontSize="7"
                  fill="#4b5d6b"
                >
                  {(['W', 'D', 'F', 'H'] as const)
                    .filter((f) => CARDS[id].features[f])
                    .join(' ') || 'none'}
                </text>
              )}
            </g>
          );
        })}
      </g>
      <Paths />
      <Sign
        x={TREE.entrance[0]}
        y={TREE.entrance[1]}
        feature={setup.entrance as Feature}
        missed={tested && !split}
      />
      <Sign
        x={TREE.yes[0]}
        y={TREE.yes[1]}
        feature={setup.yes as Feature}
        missed={tested && split && (badCase === 0 || badCase === 1)}
      />
      <Sign
        x={TREE.no[0]}
        y={TREE.no[1]}
        feature={setup.no as Feature}
        missed={tested && split && (badCase === 2 || badCase === 3)}
      />
      {TREE.cases.map(([x, y], i) => {
        const group = run ? paths.cases[i] : [];
        const state = solved
          ? 'ok'
          : tested && group.length !== 1 && split
            ? 'miss'
            : undefined;
        return (
          <CaseBox key={i} x={x} y={y} state={state}>
            {group.map((id, k) => {
              // Up to two animals stand side by side. More make two rows.
              const crowd = group.length > 2;
              const lone = group.length === 1;
              const wide = lone ? 44 : crowd ? 25 : 27;
              return (
                <svg
                  key={id}
                  data-part="sorted"
                  x={lone ? x - 22 : x - 28 + (k % 2) * 29}
                  y={crowd ? y - 7 + Math.floor(k / 2) * 15 : y - 4}
                  width={wide}
                  height={crowd ? 15 : 30}
                  viewBox="0 0 100 70"
                >
                  {ANIMALS[id]}
                </svg>
              );
            })}
            {(group.length > 2
              ? [group.slice(0, 2), group.slice(2)]
              : group.map((id) => [id])
            ).map((row, k) => {
              const words = row.map((id) => CARDS[id].name).join(', ');
              const size = group.length === 1 ? 7.5 : 6.2;
              return (
                <text
                  key={words}
                  x={x}
                  y={y + (group.length > 1 ? 30 + k * 7 : 34)}
                  textAnchor="middle"
                  fontSize={size}
                  fontWeight="700"
                  fill={ink}
                  textLength={words.length * size * 0.58 > 55 ? 55 : undefined}
                  lengthAdjust="spacingAndGlyphs"
                >
                  {words}
                </text>
              );
            })}
          </CaseBox>
        );
      })}
      {tested && !split && (
        <Tab
          x={300}
          y={232}
          text={`${paths.yes.length} went Yes, ${paths.no.length} went No`}
          fill={miss}
          size={9.5}
        />
      )}
      {solved && level.endsWith('-l8') && (
        <Tab
          x={300}
          y={232}
          text={`Another team’s key also works: ${setup.entrance === 'W' ? 'spots, then wings, wings' : 'wings, then spots, spots'}`}
          fill={okGreen}
          size={9}
        />
      )}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('lotus');
  const data = lotusData(props.level);
  return (
    <Backdrop id={id}>
      {data.mode === 'drawers' && <DrawersScene data={data} props={props} />}
      {data.mode === 'walk' && <WalkScene data={data} props={props} />}
      {data.mode === 'signs' && (
        <SignsScene data={data} props={props} level={props.level.id} />
      )}
    </Backdrop>
  );
}

/* ---------- 3D: the walk-through display ---------- */

const CARD_COLOUR: Readonly<Record<CardId, string>> = {
  egret: '#f4f4f0',
  pigeon: '#b9c3cc',
  bat: '#8b6f5a',
  moth: '#d9b27a',
  tortoise: '#9c7a4a',
  snail: '#c9905a',
  spider: '#5a4a6e',
  skink: '#a7b36b',
};

/* ---------- 3D models of the animals, about 0.2 m long, standing at the origin ---------- */

function animal3(id: CardId): Solid[] {
  const c = CARD_COLOUR[id];
  const eye = (x: number, y: number, z: number) =>
    ball3([x, y, z], 0.016, '#172b3a', { rough: 0.2 });
  switch (id) {
    case 'egret':
      return [
        stick([-0.01, 0, 0], [-0.01, 0.09, 0], 0.008, '#2b2b2b'),
        stick([0.02, 0, 0], [0.02, 0.09, 0], 0.008, '#2b2b2b'),
        {
          shape: 'capsule',
          at: [0, 0.13, 0],
          size: [0.07, 0.15, 0.07],
          color: c,
          turn: [0, 0, 75],
        },
        stick([0.05, 0.14, 0], [0.08, 0.25, 0], 0.024, c),
        ball3([0.085, 0.265, 0], 0.045, c),
        {
          shape: 'cone',
          at: [0.14, 0.265, 0],
          size: [0.014, 0.08, 0.014],
          color: '#e7b53c',
          turn: [0, 0, -90],
        },
        eye(0.098, 0.275, 0.018),
      ];
    case 'pigeon':
      return [
        stick([-0.01, 0, 0], [-0.01, 0.04, 0], 0.008, '#d06a6a'),
        stick([0.02, 0, 0], [0.02, 0.04, 0], 0.008, '#d06a6a'),
        ball3([0, 0.09, 0], 0.13, c, { size: [0.15, 0.11, 0.1] }),
        ball3([0.07, 0.15, 0], 0.065, '#8e9aa6'),
        {
          shape: 'cone',
          at: [0.11, 0.145, 0],
          size: [0.014, 0.03, 0.014],
          color: '#4a4a4a',
          turn: [0, 0, -90],
        },
        box3([-0.09, 0.09, 0], [0.08, 0.015, 0.05], '#8e9aa6', {
          turn: [0, 0, 15],
        }),
        ball3([0.02, 0.1, 0], 0.05, '#6e8a7a', { size: [0.05, 0.04, 0.105] }),
        eye(0.085, 0.16, 0.025),
      ];
    case 'bat':
      return [
        {
          shape: 'capsule',
          at: [0, 0.12, 0],
          size: [0.05, 0.11, 0.045],
          color: c,
        },
        ball3([0, 0.19, 0], 0.045, c),
        {
          shape: 'cone',
          at: [-0.012, 0.22, 0],
          size: [0.012, 0.03, 0.012],
          color: c,
        },
        {
          shape: 'cone',
          at: [0.012, 0.22, 0],
          size: [0.012, 0.03, 0.012],
          color: c,
        },
        triangle([-0.02, 0.14, 0], 0.14, 0.13, '#5e4838', 90),
        triangle([0.02, 0.14, 0], 0.14, 0.13, '#5e4838', -90),
        eye(-0.01, 0.195, 0.02),
        eye(0.01, 0.195, 0.02),
      ];
    case 'moth':
      return [
        {
          shape: 'capsule',
          at: [0, 0.1, 0],
          size: [0.03, 0.12, 0.03],
          color: '#8a6a44',
        },
        triangle([-0.012, 0.12, 0.002], 0.07, 0.1, c, 90),
        triangle([0.012, 0.12, 0.002], 0.07, 0.1, c, -90),
        triangle([-0.012, 0.07, 0.002], 0.05, 0.07, '#c49a62', 110),
        triangle([0.012, 0.07, 0.002], 0.05, 0.07, '#c49a62', -110),
        stick([-0.004, 0.16, 0], [-0.03, 0.21, 0], 0.004, '#5a4630'),
        stick([0.004, 0.16, 0], [0.03, 0.21, 0], 0.004, '#5a4630'),
      ];
    case 'tortoise':
      return [
        ...[-1, 1].flatMap((sx) =>
          [-1, 1].map((sz) =>
            disc3([sx * 0.055, 0.025, sz * 0.045], 0.035, 0.05, '#7b8a4e'),
          ),
        ),
        ball3([0, 0.05, 0], 0.2, c, { size: [0.2, 0.13, 0.16] }),
        {
          shape: 'torus',
          at: [0, 0.05, 0],
          size: [0.2, 0.02, 0.16],
          color: '#6e5432',
        },
        ball3([0, 0.1, 0], 0.08, '#b8925a', { size: [0.08, 0.03, 0.07] }),
        ball3([0.11, 0.06, 0], 0.05, '#7b8a4e'),
        eye(0.13, 0.07, 0.016),
      ];
    case 'snail':
      return [
        {
          shape: 'capsule',
          at: [0.01, 0.02, 0],
          size: [0.04, 0.17, 0.04],
          color: '#b9a892',
          turn: [0, 0, 90],
        },
        ball3([-0.01, 0.08, 0], 0.11, c, { size: [0.11, 0.11, 0.07] }),
        {
          shape: 'torus',
          at: [-0.01, 0.08, 0],
          size: [0.11, 0.025, 0.11],
          color: '#9e6a3c',
          turn: [0, 90, 0],
        },
        {
          shape: 'torus',
          at: [-0.01, 0.085, 0],
          size: [0.06, 0.02, 0.06],
          color: '#9e6a3c',
          turn: [0, 90, 0],
        },
        stick([0.08, 0.03, 0.008], [0.1, 0.09, 0.012], 0.006, '#b9a892'),
        stick([0.08, 0.03, -0.008], [0.1, 0.09, -0.012], 0.006, '#b9a892'),
        ball3([0.1, 0.093, 0.012], 0.012, '#172b3a'),
        ball3([0.1, 0.093, -0.012], 0.012, '#172b3a'),
      ];
    case 'spider': {
      const legs: Solid[] = [];
      for (const side of [-1, 1])
        for (let k = 0; k < 4; k += 1) {
          const a = (k - 1.5) * 0.45;
          const knee: V3 = [
            Math.sin(a) * 0.06,
            0.09,
            side * Math.cos(a) * 0.06,
          ];
          const foot: V3 = [Math.sin(a) * 0.12, 0, side * Math.cos(a) * 0.12];
          legs.push(
            stick([0, 0.05, 0], knee, 0.008, '#3d3150'),
            stick(knee, foot, 0.007, '#3d3150'),
          );
        }
      return [
        ...legs,
        ball3([-0.04, 0.06, 0], 0.09, c),
        ball3([0.03, 0.055, 0], 0.055, '#4a3c5e'),
        ball3([-0.04, 0.09, 0.025], 0.02, '#f4e3a1'),
        ball3([-0.04, 0.09, -0.025], 0.02, '#f4e3a1'),
        eye(0.055, 0.065, 0.012),
        eye(0.055, 0.065, -0.012),
      ];
    }
    case 'skink':
      return [
        {
          shape: 'capsule',
          at: [0, 0.03, 0],
          size: [0.05, 0.16, 0.045],
          color: c,
          turn: [0, 0, 90],
        },
        ball3([0.1, 0.035, 0], 0.045, c, { size: [0.055, 0.04, 0.04] }),
        {
          shape: 'cone',
          at: [-0.15, 0.025, 0],
          size: [0.035, 0.16, 0.03],
          color: '#8f9a58',
          turn: [0, 0, 90],
        },
        ...[-1, 1].flatMap((sz) => [
          stick([0.05, 0.02, sz * 0.02], [0.06, 0, sz * 0.05], 0.01, '#8f9a58'),
          stick(
            [-0.05, 0.02, sz * 0.02],
            [-0.06, 0, sz * 0.05],
            0.01,
            '#8f9a58',
          ),
        ]),
        eye(0.115, 0.045, 0.018),
        eye(0.115, 0.045, -0.018),
      ];
  }
}

/** The bank of Lotus Bend: grass, the pond with pads and flowers, reeds and trees. */
function bank3(): Solid[] {
  const solids: Solid[] = [
    box3([0, -0.09, 2.5], [12, 0.1, 8.4], '#79a96a', { rough: 1 }),
    disc3([0.4, -0.05, -2.9], 6, 0.03, '#3d7f86', { rough: 0.08 }),
    disc3([0.4, -0.06, -2.9], 6.3, 0.03, '#a4875c', { rough: 1 }),
  ];
  const pads: [number, number, number][] = [
    [-1.8, -2.2, 0.42],
    [-0.9, -2.6, 0.34],
    [0.2, -2.1, 0.46],
    [1.2, -2.5, 0.38],
    [2.2, -2.2, 0.32],
    [-0.3, -3.3, 0.5],
    [1.8, -3.4, 0.44],
    [-2.3, -3.2, 0.4],
  ];
  pads.forEach(([x, z, d], i) => {
    solids.push(
      disc3([x, -0.03, z], d, 0.012, i % 2 ? '#3f8f4f' : '#4f9f5a', {
        rough: 0.55,
      }),
    );
    if (i % 2 === 0) {
      const fy = 0.02;
      solids.push(
        {
          shape: 'cone',
          at: [x + 0.05, fy + 0.05, z],
          size: [0.14, 0.12, 0.14],
          color: '#f29bb8',
          sides: 6,
          turn: [0, 180, 0],
        },
        {
          shape: 'cone',
          at: [x + 0.05, fy + 0.07, z],
          size: [0.1, 0.1, 0.1],
          color: '#f7c1d3',
          sides: 6,
          turn: [30, 180, 0],
        },
        ball3([x + 0.05, fy + 0.03, z], 0.05, '#f2c94c'),
      );
    }
  });
  // Reeds along the water's edge.
  for (let k = 0; k < 14; k += 1) {
    const x = -3.4 + k * 0.5 + (k % 3) * 0.1;
    const z = -1.55 - (k % 2) * 0.15;
    const h = 0.5 + (k % 4) * 0.12;
    solids.push(stick([x, -0.05, z], [x + 0.03, h, z], 0.018, '#6f8f3f'));
    if (k % 2)
      solids.push({
        shape: 'capsule',
        at: [x + 0.03, h - 0.06, z],
        size: [0.035, 0.14, 0.035],
        color: '#7a5233',
      });
  }
  // Trees on the far bank.
  for (const [x, z, h] of [
    [-3.2, -5.6, 1.9],
    [-1.6, -6.1, 2.4],
    [1.0, -6.0, 2.1],
    [3.0, -5.5, 2.6],
  ] as const)
    solids.push(
      disc3([x, h * 0.25, z], 0.16, h * 0.5, '#6b4a2b', { taper: 0.7 }),
      ball3([x, h * 0.62, z], h * 0.6, '#3f7f4a', { rough: 0.95 }),
      ball3([x + h * 0.18, h * 0.5, z + 0.2], h * 0.42, '#4b8f52', {
        rough: 0.95,
      }),
    );
  return solids;
}

/** A signpost with a brass plate. */
function signpost3(x: number, z: number, glow = 0): Solid[] {
  return [
    disc3([x, 0.32, z], 0.06, 0.64, '#7a5a36', { taper: 0.85, sides: 6 }),
    box3([x, 0.58, z], [0.56, 0.18, 0.04], brass, {
      metal: true,
      rough: 0.35,
      glow,
    }),
    box3([x, 0.58, z + 0.022], [0.46, 0.1, 0.01], '#5a4224'),
    ball3([x, 0.67, z], 0.07, brass, { metal: true }),
  ];
}

/** A glass display case on a wooden plinth. */
function case3(x: number, z: number): Solid[] {
  return [
    box3([x, 0.07, z], [0.66, 0.14, 0.54], '#7a5a36', { rough: 0.6 }),
    box3([x, 0.31, z], [0.6, 0.34, 0.48], '#e8f4f2', {
      clear: 0.8,
      rough: 0.05,
    }),
    box3([x, 0.49, z - 0.25], [0.64, 0.03, 0.03], brass, { metal: true }),
    box3([x, 0.49, z + 0.25], [0.64, 0.03, 0.03], brass, { metal: true }),
    box3([x - 0.31, 0.49, z], [0.03, 0.03, 0.5], brass, { metal: true }),
    box3([x + 0.31, 0.49, z], [0.03, 0.03, 0.5], brass, { metal: true }),
  ];
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = lotusData(level);
  const solved = outcome === 'solved';
  const solids: Solid[] = [...bank3()];
  const look = {
    sky: '#9fd0e4',
    horizon: '#e9f4dc',
    lighting: 'studio' as const,
    shadowSpan: 3.2,
    sun: [2.5, 4.6, 3] as const,
  };
  const caseX = [-1.35, -0.45, 0.45, 1.35];
  if (data.mode === 'drawers') {
    const bench: Solid[] = [];
    // The sorting table with its two open specimen trays.
    const tray = (x: number, wood: string): Solid[] => [
      box3([x, 0.02, 0.3], [1.0, 0.04, 0.8], wood),
      box3([x, 0.07, -0.08], [1.0, 0.1, 0.04], wood),
      box3([x, 0.07, 0.68], [1.0, 0.1, 0.04], wood),
      box3([x - 0.48, 0.07, 0.3], [0.04, 0.1, 0.8], wood),
      box3([x + 0.48, 0.07, 0.3], [0.04, 0.1, 0.8], wood),
    ];
    bench.push(...tray(-0.6, '#b07b4a'), ...tray(0.6, '#7a4a5a'));
    // Tray badges: a backbone for vertebrates, a spiral shell for invertebrates.
    for (let k = 0; k < 5; k += 1)
      bench.push(
        ball3([-0.75 + k * 0.075, 0.14, -0.1], 0.05, '#f7f2e6', {
          size: [0.05, 0.04, 0.035],
        }),
      );
    bench.push(
      {
        shape: 'torus',
        at: [0.6, 0.15, -0.1],
        size: [0.14, 0.03, 0.14],
        color: '#f2c94c',
        turn: [0, 90, 0],
      },
      {
        shape: 'torus',
        at: [0.6, 0.15, -0.1],
        size: [0.07, 0.025, 0.07],
        color: '#f2c94c',
        turn: [0, 90, 0],
      },
    );
    data.cards.forEach((id, i) => {
      const side = setup[id] === 'V' ? -0.6 : 0.6;
      const x = side + (i % 2 ? 0.22 : -0.22);
      const z = 0.15 + Math.floor(i / 2) * 0.32;
      bench.push(
        disc3([x, 0.055, z], 0.2, 0.03, '#efe6d2'),
        ...place(animal3(id), [x, 0.07, z], 20, 1.4),
      );
    });
    solids.push(
      ...place(table({ width: 3.0, depth: 1.5, height: 0.5 }), [0, -0.04, 0.2]),
      ...place(bench, [0, 0.46, 0]),
    );
    return { ...look, solids, focus: [0, 0.5, 0.2], distance: 3.6 };
  }
  // Stepping stones from the first sign down each branch to the cases.
  const stones: [number, number][] = [
    [0, -0.6],
    [-0.45, -0.45],
    [0.45, -0.45],
    [-1.1, 0.0],
    [-0.7, 0.0],
    [0.7, 0.0],
    [1.1, 0.0],
  ];
  for (const [x, z] of stones)
    solids.push(disc3([x, -0.035, z], 0.22, 0.03, '#b9b2a3', { sides: 7 }));
  solids.push(...signpost3(0, -0.9));
  solids.push(
    ...signpost3(
      -0.9,
      -0.3,
      data.mode === 'walk' && setup.first === 'yes' ? 0.5 : 0,
    ),
  );
  solids.push(
    ...signpost3(
      0.9,
      -0.3,
      data.mode === 'walk' && setup.first === 'no' ? 0.5 : 0,
    ),
  );
  caseX.forEach((x) => solids.push(...case3(x, 0.45)));
  if (data.mode === 'walk') {
    const index =
      (setup.first === 'yes' ? 0 : 2) + (setup.second === 'yes' ? 0 : 1);
    const x = caseX[index];
    // The visitor's lantern stops in front of the chosen case.
    solids.push(
      stick([x, -0.04, 0.85], [x, 0.4, 0.85], 0.02, '#4a3324'),
      box3([x, 0.42, 0.85], [0.1, 0.12, 0.1], '#2d2a32', {
        metal: true,
        clear: 0.2,
      }),
      ball3([x, 0.42, 0.85], 0.07, '#ffd166', { glow: solved ? 1 : 0.5 }),
      ...place(animal3(data.mystery), [x, 0.14, 0.45], 15, 1.7),
    );
  } else if (solved || wasTested(outcome)) {
    route(data.cards, setup).cases.forEach((group, i) =>
      group.forEach((id, k) =>
        solids.push(
          ...place(
            animal3(id),
            [caseX[i] - 0.14 * (group.length - 1) + k * 0.28, 0.14, 0.45],
            15,
            1.3,
          ),
        ),
      ),
    );
  }
  return {
    ...look,
    solids,
    focus: [0, 0.2, -0.1],
    distance: 3.9,
    lamps:
      data.mode === 'walk'
        ? [
            {
              at: [
                caseX[
                  (setup.first === 'yes' ? 0 : 2) +
                    (setup.second === 'yes' ? 0 : 1)
                ],
                0.45,
                0.85,
              ],
              color: '#ffd166',
              power: 0.6,
              reach: 1.2,
            },
          ]
        : undefined,
  };
}
