import { items } from '@studytomy/game-engine/level';
import {
  GRAIN_MM,
  GRAIN_NAMES,
  LAYERS,
  OBJECTS,
  SOLID_NAMES,
  SOLUBLE,
  SUGAR_RESULTS,
  TEMPERATURE_RESULTS,
  dirtThrough,
  layersOf,
  separate,
  sieveKeeps,
  stepsOf,
} from '@studytomy/game-engine/mixture-mission';
import type { Setup } from '@studytomy/game-engine/types';
import type { Solid, Model3D } from '../three-d/model';
import {
  Label,
  Lines,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { box3, disc3, ball3, useSvgId } from './grade7-kit';

const navy = '#103c51',
  teal = '#147b83',
  coral = '#b64224',
  brass = '#e09943',
  steel = '#839bac';
const colours: Record<string, string> = {
  iron: '#374650',
  sand: '#df9b38',
  salt: '#f8ffff',
  sugar: '#fffdfa',
  chalk: '#fff9da',
  flour: '#fff8e5',
  seeds: '#7e4324',
  pasta: '#f5b338',
  cotton: '#fffaf1',
  fine: '#eed092',
  coarse: '#bc733b',
  gravel: '#6d7e84',
};
const water = '#55c8ed',
  cloud = '#e3e9e4';
const fluid = (solid: string) =>
  SOLUBLE.has(solid) ? water : solid === 'chalk' ? cloud : '#b8a47b';
const toolName: Record<string, string> = {
  magnet: 'Magnet',
  sieve: 'Sieve',
  water: 'Add water',
  filter: 'Filter',
  evaporate: 'Evaporate',
};
const gauge: Record<string, string> = {
  time: 'Stopwatch',
  mass: 'Balance',
  colour: 'Colour chart',
};
const recipe = (solid: string) =>
  solid === 'sand' ? '12 g sand' : solid === 'salt' ? '8 g salt' : 'Chalk';
const names = (mix: readonly string[]) =>
  mix.map((k) => SOLID_NAMES[k]).join(' + ');

function plan({ level, setup, outcome }: ModelProps) {
  const tested = wasTested(outcome);
  const { piles, left, wet } = separate(level, setup);
  return {
    steps: stepsOf(setup),
    wet: tested && wet,
    jar: tested ? (wet ? left : []) : items(level.goal.mix),
    samples: tested ? [...piles, ...(!wet && left.length ? [left] : [])] : [],
  };
}

function experiment(setup: Setup) {
  return [0, 1].map((i) => ({
    ml: i === 1 && setup.change === 'both' ? 50 : 100,
    temperature: setup.change === 'stirring' ? 30 : i === 0 ? 20 : 50,
    stirring: i === 1 && setup.change === 'stirring',
  }));
}

function chart({ level, setup }: ModelProps) {
  const types = level.mode === 'bars';
  const line = !types || setup.chart === 'line';
  const rows = types
    ? Object.entries(SUGAR_RESULTS).map(([name, s]) => ({
        name,
        s,
        chosen: name === setup.fastest,
      }))
    : TEMPERATURE_RESULTS.map(([t, time]) => ({
        name: t + ' °C',
        s: t === level.goal.at ? Number(setup.time) : time,
        chosen: t === level.goal.at,
      }));
  return { types, line, rows, max: types ? 60 : 140 };
}

// The safety notice and measured values stay readable when the learner switches
// to the turnable model. Keep predicted answers separate from actual results.
export function Tools(p: SceneProps) {
  const { level, setup, outcome } = p;
  const tested = wasTested(outcome);
  if (level.mode === 'graph' || level.mode === 'bars') {
    const { rows, line } = chart(p);
    return (
      <p>
        <strong>{line ? 'Line graph' : 'Bar chart'} · </strong>
        {rows.map((r) => r.name + ' → ' + r.s + ' s').join(' · ')}
      </p>
    );
  }
  if (level.mode === 'fair')
    return (
      <p>
        {experiment(setup)
          .map(
            ({ temperature, ml, stirring }) =>
              temperature +
              ' °C · ' +
              ml +
              ' ml' +
              (stirring ? ' · stirred' : ''),
          )
          .join(' / ')}{' '}
        · {gauge[setup.measure]}
      </p>
    );
  if (level.mode === 'bottle')
    return (
      <p>
        <strong>DO NOT DRINK.</strong> This model only shows visible dirt.{' '}
        {tested
          ? 100 - dirtThrough(setup) + '% of the model dirt was trapped.'
          : ''}
      </p>
    );
  if (!tested) return null;
  if (level.mode === 'liquid') {
    const solid = String(level.goal.solid);
    return (
      <p>
        <strong>DO NOT DRINK.</strong>{' '}
        {setup.kit === 'dish'
          ? 'The water evaporated, leaving ' +
            SOLID_NAMES[solid] +
            ' in the dish.'
          : SOLUBLE.has(solid)
            ? 'The clear solution still contains dissolved salt.'
            : setup.kit === 'paper'
              ? 'The paper caught the ' +
                SOLID_NAMES[solid] +
                '. Water collected in the flask.'
              : 'The ' + SOLID_NAMES[solid] + ' passed through with the water.'}
      </p>
    );
  }
  if (level.mode === 'plan') {
    const { samples, jar, wet } = plan(p);
    return (
      <p>
        {samples.length
          ? 'Collected in order · ' + samples.map(names).join(' / ') + '. '
          : ''}
        {wet
          ? 'Jar · water with dissolved salt' +
            (jar.length > 1
              ? ' and ' + names(jar.filter((s) => !SOLUBLE.has(s)))
              : '') +
            '.'
          : ''}
      </p>
    );
  }
  if (level.mode === 'sieve') {
    const grains = items(level.goal.grains),
      kept = sieveKeeps(Number(setup.hole), grains);
    return (
      <p>
        In the sieve · {kept.map((g) => GRAIN_NAMES[g]).join(', ') || 'nothing'}
        . Below ·{' '}
        {grains
          .filter((g) => !kept.includes(g))
          .map((g) => GRAIN_NAMES[g])
          .join(', ') || 'nothing'}
        .
      </p>
    );
  }
  return (
    <p>
      {setup.tool === 'magnet'
        ? '3 g of iron lifted. 15 g of sand stayed in the tray.'
        : 'The sand and iron stayed mixed.'}
    </p>
  );
}

function Harbour() {
  const id = useSvgId('coast');
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#79d3ed" />
          <stop offset="1" stopColor="#fff8dd" />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={'url(#' + id + ')'} />
      <circle cx="59" cy="39" r="24" fill="#fff6c7" />
      <path
        d="M0 83q29-38 59-12q16-19 51 3l83 14H0M480 86q-51-63-107-17q-40-15-75 18Z"
        fill="#7fb5b2"
      />
      <path d="M0 84h480v65H0" fill="#6cd0d2" />
      <path
        d="M0 86l78-2 33 3 204-2 165 3M93 98h61m-140 9h40m327-14h70m-90 22h44"
        stroke="#fff9dc"
        strokeWidth="3"
        opacity=".85"
      />
      <path d="M0 91l22-13 37-4 20 18Z" fill="#4e8590" />
      <path d="M26 78l4-38h10l4 38" fill="#fff4d7" />
      <path d="M28 55h14m-14 13h15" stroke="#ce5e3a" strokeWidth="6" />
      <path d="M25 42h20v-4h-3V28H28v10h-3zm-1-14 11-9 11 9" fill={navy} />
      <path d="M31 31h8v7h-8" fill="#ffe79a" />
      <path d="M391 84l17-28v28zm21-22 10 22h-10Z" fill="#fffbec" />
      <path d="M387 87h41l-7 6h-29Z" fill="#b75c3e" />
      <path
        d="M87 47q7-4 11 2q4-7 11-5m316-8q8-3 12 3q4-7 12-5"
        stroke="#2e728a"
        fill="none"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M0 112H480V151H0" fill="#e6f5f2" />
      <path d="M0 113H480M0 122H480" stroke={teal} strokeWidth="4" />
      <rect y="146" width="480" height="83" fill="#f3d4a1" />
      {list(4).map((i) => (
        <path
          key={i}
          d={'M0 ' + (147 + 22 * i) + 'h480'}
          stroke="#dcab74"
          strokeWidth="2"
        />
      ))}
      <path d="M0 146h480M0 224h480" stroke="#fff4d7" strokeWidth="4" />
      <path
        d="M44 150L10 225M150 150l-14 75m170-75 13 75m93-75 27 75"
        stroke="#dcab74"
        strokeWidth="2"
      />
      <rect y="226" width="480" height="34" fill={navy} />
    </>
  );
}

function Banner({ text }: { text: string }) {
  return (
    <Label x={240} y={248} fill="#fff9ed" size={15}>
      {text}
    </Label>
  );
}
function Tag({
  x,
  y,
  text,
  w,
}: {
  x: number;
  y: number;
  text: string;
  w: number;
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <rect
        x={-w / 2}
        y="-16"
        width={w}
        height="25"
        rx="8"
        fill="#fffef6"
        stroke={teal}
        strokeWidth="1.6"
      />
      <Label x={0} y={1} size={14}>
        {text}
      </Label>
    </g>
  );
}

function Glass({
  x,
  base,
  h = 84,
  w = 79,
  liquid,
  depth = 0.6,
}: {
  x: number;
  base: number;
  h?: number;
  w?: number;
  liquid?: string;
  depth?: number;
}) {
  const fill = (h - 7) * depth;
  return (
    <g transform={'translate(' + x + ' ' + base + ')'}>
      <ellipse cy="1" rx={w * 0.64} ry="7" fill="#8a5939" opacity=".24" />
      <rect
        x={-w / 2}
        y={-h}
        height={h}
        width={w}
        rx="7"
        stroke={navy}
        strokeWidth="2.6"
        fill="#e6ffff"
        fillOpacity=".7"
      />
      {liquid && (
        <g className="mm-fill">
          <rect
            x={3 - w / 2}
            y={-fill - 3}
            width={w - 6}
            height={fill}
            rx="4"
            fill={liquid}
          />
          <ellipse
            cy={-fill - 3}
            rx={w / 2 - 3}
            ry="4"
            fill={liquid}
            stroke={teal}
            strokeWidth="1"
          />
        </g>
      )}
      <path
        d={'M' + (9 - w / 2) + ' ' + (-h + 9) + 'v' + (h - 19)}
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="4"
      />
      {list(5).map((i) => (
        <path
          key={i}
          d={
            'M' +
            (w / 2 - 3) +
            ' ' +
            (-h + 12 + (i * (h - 21)) / 5) +
            'h-' +
            (i % 2 ? 6 : 12)
          }
          stroke={navy}
          strokeWidth="1.8"
        />
      ))}
      <ellipse
        cy={-h}
        rx={w / 2 + 3}
        ry="5"
        fill="#c5ebf2"
        fillOpacity=".65"
        stroke={navy}
        strokeWidth="2.5"
      />
    </g>
  );
}

// Space small particles independently along each axis to avoid repeating clumps.
function spread(n: number, x: number, y: number, w: number, h: number) {
  return list(n).map((i) => [
    x + ((i + 0.5) * w) / n,
    y + (((i + 0.5) * 0.618034) % 1) * h,
  ]);
}

function Sample({
  kind,
  x,
  y,
  w = 60,
  h = 16,
  n = 12,
}: {
  kind: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  n?: number;
}) {
  return (
    <g data-solid={kind} fill={colours[kind]} stroke="#574532" strokeWidth=".7">
      {spread(n, x, y, w, h).map(([cx, cy], i) => (
        <g
          key={i}
          transform={
            'translate(' +
            cx +
            ' ' +
            cy +
            ') rotate(' +
            (((i * 69) % 160) - 80) +
            ')'
          }
        >
          {kind === 'iron' ? (
            <rect x="-4" y="-1.2" width="8" height="2.4" rx="1" />
          ) : kind === 'salt' || kind === 'sugar' ? (
            <rect x="-3" y="-3" width="6" height="6" stroke="#558294" />
          ) : kind === 'pasta' ? (
            <>
              <rect x="-9" y="-4" width="18" height="8" rx="3" />
              <path d="M-8-1h15m-15 3H7" stroke="#ae6717" />
              <ellipse cx="7" rx="2" ry="4" fill="#995427" />
            </>
          ) : kind === 'seeds' ? (
            <ellipse rx="5" ry="3.5" />
          ) : (
            <circle r={kind === 'flour' ? 1.7 : kind === 'chalk' ? 4 : 3} />
          )}
        </g>
      ))}
    </g>
  );
}

function Mesh({ spacing }: { spacing: number }) {
  return (
    <g stroke={navy} strokeWidth="2.5" strokeLinejoin="round">
      <path d="M73 2h60q10 5 0 10H70" fill="#cc7042" />
      <path d="M-81 0h162l-16 43h-130z" fill="#c6dee3" />
      <path
        d="M-78 12H78M-74 23H74M-69 34H69"
        stroke="#668795"
        strokeWidth="1.3"
      />
      {list(Math.floor(134 / spacing)).map((i) => (
        <path
          key={i}
          d={'M' + (-68 + (i + 0.5) * spacing) + ' 2v39'}
          stroke="#668795"
          strokeWidth="1.5"
        />
      ))}
      <ellipse rx="82" ry="10" fill="#effcfb" />
      <path d="M-72 4q72 11 144 0" stroke="#fff" fill="none" />
    </g>
  );
}

function Magnet() {
  return (
    <g stroke={navy} strokeWidth="2.3">
      <path
        d="M-41 0v-30a41 41 0 0 1 82 0V0H22v-30a22 22 0 0 0-44 0V0Z"
        fill="#e45443"
      />
      <path d="M-41-12h19V0h-19Zm63 0h19V0H22Z" fill="#d4e1e8" />
      <path
        d="M-34-22v-9q1-24 23-30"
        stroke="#ffa183"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}
function Funnel({ paper }: { paper: boolean }) {
  return (
    <g stroke={navy} strokeWidth="2.5">
      <path d="M-63 0H63L9 61V85H-9V61Z" fill="#e6fbff" fillOpacity=".76" />
      {paper && (
        <path
          d="M-55 1l6-13 12 4 12-5 13 5 12-5 12 5 12-5 13 5 12-4 6 13L0 53Z"
          fill="#fffae5"
          stroke="#b18b56"
        />
      )}
      <ellipse rx="64" ry="7" fill={paper ? '#fff6d4' : '#c8e5ed'} />
      <path d="M-41 17l28 31" stroke="#fff" strokeWidth="4" />
    </g>
  );
}

function RackObject({ id }: { id: string }) {
  switch (id) {
    case 'paperclip':
      return (
        <path
          d="M11 5h-25a7 7 0 0 1 0-14h27a10 10 0 0 1 0 20h-27M11-2h-24"
          fill="none"
          stroke="#536c79"
          strokeWidth="3"
          strokeLinecap="round"
        />
      );
    case 'nail':
      return (
        <path
          d="M-22-9h5v6h31l9 3-9 3h-31v6h-5Z"
          fill="#82939b"
          stroke={navy}
          strokeWidth="2"
        />
      );
    case 'foil':
      return (
        <g>
          <path
            d="M-22-8l37-3 7 18-39 4Z"
            fill="#a2bac5"
            stroke={navy}
            strokeWidth="1.7"
          />
          <path d="M-17 9L4-9 0 6l16-15" fill="#e8f5fa" />
        </g>
      );
    case 'copper':
      return (
        <path
          d="M-25 1h7c1-19 11-11 7 4s-7-14 1-14s7 22 3 19 1-22 7-20 4 18 0 19 4-21 9-19 4 15 2 17l12-4"
          fill="none"
          stroke="#b85724"
          strokeWidth="3"
        />
      );
    case 'dowel':
      return (
        <g>
          <rect
            x="-22"
            y="-6"
            width="44"
            height="12"
            rx="4"
            fill="#df9950"
            stroke="#9b5b26"
            strokeWidth="2"
          />
          <path d="M-20-2h32m-20 5h18" stroke="#ac6729" />
          <ellipse cx="19" rx="4" ry="6" fill="#ffe8bb" stroke="#924d20" />
        </g>
      );
    default:
      return (
        <g stroke={navy} strokeWidth="1.6">
          <path d="M-19-5l7-6h31v16l-7 6h-31Z" fill="#62bcf1" />
          <path d="M-19-5h31v16h-31Z" fill="#276bd3" />
          <path d="M12-5l7-6" />
        </g>
      );
  }
}

function MagnetStation({ setup, level, outcome, onSet, readOnly }: SceneProps) {
  const up = wasTested(outcome) && setup.tool === 'magnet';
  return (
    <>
      <Tag
        x={122}
        y={27}
        w={191}
        text={
          setup.tool === 'magnet'
            ? 'Magnet'
            : setup.tool === 'filter'
              ? 'Dry · no liquid to filter'
              : 'Sieve · similar sizes'
        }
      />
      <ellipse
        cx="121"
        cy="196"
        rx="104"
        ry="22"
        fill="#b47446"
        opacity=".32"
      />
      <ellipse
        cx="119"
        cy="189"
        rx="101"
        ry="22"
        fill="#fefefa"
        stroke={navy}
        strokeWidth="3"
      />
      <ellipse
        cx="119"
        cy="189"
        rx="87"
        ry="16"
        fill="#edd09b"
        stroke="#dab17c"
      />
      <Sample kind="sand" x={48} y={179} w={140} h={19} n={25} />
      {!up && <Sample kind="iron" x={56} y={178} w={125} h={22} />}
      <g
        transform={'translate(119 ' + (up ? 118 : 160) + ')'}
        className="ls-game-ease"
      >
        {setup.tool === 'magnet' ? (
          <Magnet />
        ) : setup.tool === 'filter' ? (
          <g transform="translate(0 -89)">
            <Funnel paper />
          </g>
        ) : (
          <g transform="translate(-10 -64) scale(.84)">
            <Mesh spacing={13} />
          </g>
        )}
        {up &&
          [-32, 32].map((x) => (
            <Sample key={x} kind="iron" x={x - 7} y={3} w={14} h={8} n={6} />
          ))}
      </g>
      {items(level.goal.rack).map((k, i) => (
        <g
          key={k}
          transform={
            'translate(' +
            (299 + 114 * (i % 2)) +
            ' ' +
            (65 + 100 * Math.floor(i / 2)) +
            ')'
          }
          onClick={readOnly ? undefined : () => onSet('pick', k)}
          style={{ cursor: readOnly ? 'default' : 'pointer' }}
        >
          <rect
            x="-52"
            y="-45"
            width="104"
            height="88"
            rx="14"
            fill={setup.pick === k ? '#fff2cc' : '#f9ffff'}
            stroke={setup.pick === k ? coral : teal}
            strokeWidth={setup.pick === k ? 4 : 2}
          />
          <g transform="translate(0 -18) rotate(-11)">
            <RackObject id={k} />
          </g>
          <Lines x={0} y={10} size={13} width={11} text={OBJECTS[k]} />
        </g>
      ))}
      <Banner
        text={
          up
            ? '3 g iron lifted · 15 g sand stays'
            : '15 g sand + 3 g iron filings'
        }
      />
    </>
  );
}
function SieveStation({ level, setup, outcome }: SceneProps) {
  const grains = items(level.goal.grains),
    tested = wasTested(outcome);
  const keep = tested ? sieveKeeps(Number(setup.hole), grains) : grains;
  const through = grains.filter((g) => !keep.includes(g));
  return (
    <>
      <Tag x={164} y={24} text={setup.hole + ' mm openings'} w={169} />
      <g transform="translate(152 66)">
        <Mesh spacing={6 + Number(setup.hole) * 2.35} />
        {keep.map((k) => (
          <Sample
            key={k}
            kind={k}
            x={-58}
            y={k === 'flour' ? 21 : 10}
            h={14}
            w={114}
            n={k === 'flour' ? 42 : 10}
          />
        ))}
      </g>
      <Glass x={152} base={214} h={72} w={133} />
      <g className="mm-fall">
        {through.map((k) => (
          <Sample
            key={k}
            kind={k}
            x={102}
            y={k === 'flour' ? 194 : 179}
            h={12}
            w={100}
            n={k === 'flour' ? 42 : 10}
          />
        ))}
      </g>
      {grains.map((k, i) => (
        <g key={k} transform={'translate(296 ' + (40 + i * 85) + ')'}>
          <rect
            width="172"
            height="75"
            fill="#fffdf4"
            rx="12"
            stroke={teal}
            strokeWidth="2"
          />
          <circle cx="26" cy="37" r="19" fill="#f0e4cd" />
          <Sample
            kind={k}
            x={23}
            y={34}
            w={6}
            h={6}
            n={k === 'flour' ? 6 : 1}
          />
          <Label x={54} y={30} size={15} anchor="start">
            {GRAIN_NAMES[k]}
          </Label>
          <Label x={54} y={52} size={14} anchor="start" fill={teal}>
            {'≈ ' + GRAIN_MM[k] + ' mm'}
          </Label>
        </g>
      ))}
      <Banner
        text={
          tested
            ? 'Stayed above · ' +
              (keep.map((k) => GRAIN_NAMES[k]).join(', ') || 'nothing')
            : 'Compare each particle with the opening'
        }
      />
    </>
  );
}

function LiquidStation({ setup, level, outcome }: SceneProps) {
  const solid = String(level.goal.solid),
    tested = wasTested(outcome),
    dissolved = SOLUBLE.has(solid);
  const dish = setup.kit === 'dish',
    paper = setup.kit === 'paper',
    caught = tested && paper && !dissolved;
  const left = dish
    ? SOLID_NAMES[solid] + ' in the dish'
    : caught
      ? SOLID_NAMES[solid] + ' on paper'
      : 'Nothing caught';
  return (
    <>
      <Tag x={103} y={26} w={170} text={recipe(solid) + ' + water'} />
      <Tag
        x={336}
        y={26}
        w={225}
        text={
          tested
            ? left
            : dish
              ? 'Evaporating dish'
              : paper
                ? 'Funnel + filter paper'
                : setup.kit === 'sieve'
                  ? 'Kitchen sieve'
                  : 'Funnel without paper'
        }
      />
      <Glass
        x={98}
        base={177}
        h={99}
        w={90}
        liquid={tested ? undefined : fluid(solid)}
      />
      {!tested && !dissolved && (
        <Sample kind={solid} x={65} y={132} w={63} h={38} n={17} />
      )}
      <Tag
        x={98}
        y={207}
        w={161}
        text={
          tested
            ? 'Transferred'
            : dissolved
              ? 'Clear solution'
              : 'Cloudy mixture'
        }
      />
      <path
        d="M164 132h45m-9-10 10 10-10 10"
        fill="none"
        stroke="#fff"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M164 132h45m-9-10 10 10-10 10"
        fill="none"
        stroke={coral}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {dish ? (
        <g transform="translate(332 134)">
          <rect x="-77" y="25" width="154" height="40" rx="9" fill={navy} />
          <rect x="-63" y="32" width="90" height="21" rx="5" fill={teal} />
          <circle cx="50" cy="44" r="12" fill="#d6edf1" />
          <path d="M50 44l5-9" stroke={coral} strokeWidth="3" />
          <rect
            x="-64"
            y="15"
            width="128"
            height="12"
            rx="5"
            fill={tested ? '#ff8a39' : steel}
          />
          <path
            d="M-94-15Q-72 18-43 18H43Q71 18 94-15Z"
            stroke={navy}
            strokeWidth="3"
            fill="#fff6e0"
          />
          <ellipse
            cy="-15"
            rx="94"
            ry="11"
            fill="#e8dfcc"
            stroke={navy}
            strokeWidth="2"
          />
          {tested && (
            <>
              <Sample kind={solid} x={-59} y={-22} w={116} h={12} n={28} />
              {[-35, 0, 35].map((x) => (
                <path
                  key={x}
                  d={'M' + x + '-35q16-13 0-25t0-24'}
                  fill="none"
                  stroke="#fff"
                  strokeWidth="5"
                  strokeDasharray="9 5"
                  className="mm-steam"
                />
              ))}
            </>
          )}
        </g>
      ) : (
        <>
          <g transform="translate(327 60)">
            {setup.kit === 'sieve' ? (
              <Mesh spacing={17} />
            ) : (
              <Funnel paper={paper} />
            )}
            {caught && <Sample kind={solid} x={-34} y={7} w={65} h={14} />}
          </g>
          <g transform="translate(327 213)">
            <path
              d="M-15-75h30v24L52-7Q55 1 45 1H-45Q-55 1-52-7L-15-51Z"
              fill="#f5ffff"
              fillOpacity=".75"
              stroke={navy}
              strokeWidth="3"
            />
            {tested && (
              <path
                className="mm-fill"
                d="M-30-29H30L49-6Q50-1 43-1H-43Q-50-1-49-6Z"
                fill={caught ? water : fluid(solid)}
              />
            )}
            <path d="M-13-43l-26 30" stroke="white" strokeWidth="4" />
            <rect
              x="-19"
              y="-78"
              width="38"
              height="7"
              rx="3"
              stroke={navy}
              strokeWidth="2"
              fill="#abdfec"
            />
          </g>
          {tested && !caught && !dissolved && (
            <Sample kind={solid} x={297} y={194} w={60} h={12} n={19} />
          )}
        </>
      )}
      <Banner
        text={
          tested
            ? dish
              ? 'Water escaped as vapour'
              : caught
                ? 'Filtered water collected below'
                : dissolved
                  ? 'Salt solution collected below'
                  : SOLID_NAMES[solid] + ' and water collected below'
            : 'Run the test to transfer the mixture'
        }
      />
    </>
  );
}

function FairStation({ setup }: SceneProps) {
  return (
    <>
      <Tag
        x={242}
        y={25}
        text={
          setup.keep === 'same'
            ? 'Match sugar and equipment'
            : 'Other conditions may vary'
        }
        w={244}
      />
      {experiment(setup).map(({ ml, temperature, stirring }, i) => (
        <g key={i} transform={'translate(' + (98 + 166 * i) + ' 0)'}>
          <Glass
            x={0}
            base={180}
            w={93}
            h={94}
            depth={ml / 145}
            liquid={water}
          />
          <Sample kind="sugar" x={-29} y={161} h={11} w={62} n={10} />
          <path
            d="M-21 157V64"
            stroke="#fff"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d={'M-21 157V' + (157 - temperature * 1.65)}
            stroke={coral}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="-21" cy="154" r="6" fill={coral} />
          {stirring && (
            <path
              d="M4 159l31-96"
              stroke="#8b5032"
              strokeWidth="7"
              strokeLinecap="round"
            />
          )}
          <Tag
            x={0}
            y={206}
            w={148}
            text={temperature + ' °C · ' + ml + ' ml'}
          />
        </g>
      ))}
      <g transform="translate(406 112)">
        {setup.measure === 'time' ? (
          <>
            <rect x="-11" y="-55" width="22" height="16" rx="3" fill={brass} />
            <circle r="42" fill="#fff" stroke={navy} strokeWidth="6" />
            {list(12).map((i) => (
              <path
                key={i}
                transform={'rotate(' + 30 * i + ')'}
                d="M0-31v6"
                stroke={teal}
                strokeWidth="3"
              />
            ))}
            <path d="M-9 14L12-21" stroke={coral} strokeWidth="4" />
            <circle r="4" fill={navy} />
          </>
        ) : setup.measure === 'mass' ? (
          <>
            <rect x="-42" y="1" width="84" height="42" rx="8" fill={navy} />
            <rect x="-32" y="9" height="23" width="51" rx="5" fill="#e8fff4" />
            <Label x={5} y={25} size={14}>
              g
            </Label>
            <circle cx="30" cy="20" r="6" fill={brass} />
            <path d="M-46 0h92" stroke={steel} strokeWidth="9" />
            <path d="M-20-6l5-26h30l5 26" fill={teal} />
            <circle cy="-36" r="6" stroke={teal} fill="none" strokeWidth="5" />
          </>
        ) : (
          <g>
            <rect
              x="-38"
              y="-46"
              width="76"
              height="94"
              rx="11"
              fill="#fff"
              stroke={navy}
              strokeWidth="2"
            />
            {[water, '#7fc09a', '#f2c364', coral].map((k, i) => (
              <rect
                key={k}
                x="-28"
                y={-36 + 19 * i}
                width="56"
                height="16"
                rx="4"
                fill={k}
              />
            ))}
          </g>
        )}
        <Tag x={0} y={89} text={gauge[setup.measure]} w={128} />
      </g>
      <Banner text="Does sugar dissolve faster in warmer water?" />
    </>
  );
}

function Results(p: SceneProps) {
  const { rows, max, types, line } = chart(p);
  const X = (i: number) => (types ? 145 + 116 * i : 112 + i * 96);
  const Y = (t: number) => 187 - (144 * t) / max;
  return (
    <>
      <rect
        x="18"
        y="8"
        width="444"
        height="210"
        rx="12"
        fill="#fffef4"
        stroke={teal}
        strokeWidth="3"
      />
      <path
        d="M90 14H389"
        stroke={brass}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Label x={65} y={31} size={13}>
        Time (s)
      </Label>
      {list(5).map((i) => (
        <g key={i}>
          <path
            d={'M72 ' + Y((i * max) / 4) + 'H441'}
            stroke="#c6d9d8"
            strokeDasharray="3 3"
          />
          <Label x={61} y={Y((i * max) / 4) + 4} size={13} anchor="end">
            {String((i * max) / 4)}
          </Label>
        </g>
      ))}
      <path d="M72 37V187H441" stroke={navy} strokeWidth="2.4" fill="none" />
      {line && (
        <polyline
          points={rows.map(({ s }, i) => X(i) + ',' + Y(s)).join(' ')}
          fill="none"
          stroke={teal}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
      {rows.map(({ name, s, chosen }, i) => (
        <g
          key={name}
          transform={'translate(' + X(i) + ' 0)'}
          onClick={
            types && !p.readOnly ? () => p.onSet('fastest', name) : undefined
          }
          style={{ cursor: types && !p.readOnly ? 'pointer' : 'default' }}
        >
          {line ? (
            <circle
              cy={Y(s)}
              r="6.5"
              fill={chosen ? coral : teal}
              stroke="#fff"
              strokeWidth="2"
            />
          ) : (
            <rect
              className="mm-fill"
              x="-28"
              y={Y(s)}
              width="56"
              height={187 - Y(s)}
              fill={chosen ? coral : teal}
              rx="3"
            />
          )}
          {/* The halo keeps the line of the graph off the reading. */}
          <g
            stroke="#fffef4"
            strokeWidth="4"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            <Label x={0} y={Y(s) - 11} size={14} fill={chosen ? coral : navy}>
              {s + ' s'}
            </Label>
          </g>
          <Label x={0} y={206} size={14} fill={chosen ? coral : navy}>
            {name}
          </Label>
        </g>
      ))}
      <Banner
        text={
          (types ? 'Sugar type' : 'Water temperature') +
          ' · ' +
          (line ? 'line graph' : 'bar chart')
        }
      />
    </>
  );
}

function BottleStation({ setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const dirt = dirtThrough(setup);
  return (
    <>
      <Tag x={150} y={20} w={143} text="Muddy water in" />
      <path
        d="M86 37H214V127L164 151V160H136V151L86 127Z"
        fill="#fcffff"
        fillOpacity=".88"
        stroke={navy}
        strokeWidth="3"
      />
      <path d="M89 38h122v9H89" fill="#966639" />
      {layersOf(setup).map((layer, i) => (
        <g key={i} transform={'translate(0 ' + (116 - 20 * i) + ')'}>
          <rect x="89" y="-9" width="122" height="19" fill={colours[layer]} />
          {spread(
            22,
            95,
            layer === 'cotton' ? -4 : -6,
            109,
            layer === 'cotton' ? 8 : 12,
          ).map(([cx, cy], n) => (
            <ellipse
              key={n}
              cx={cx}
              cy={cy}
              rx={
                layer === 'cotton'
                  ? 7
                  : layer === 'gravel'
                    ? 5
                    : layer === 'fine'
                      ? 1
                      : 2.7
              }
              ry={
                layer === 'cotton'
                  ? 4
                  : layer === 'gravel'
                    ? 3.8
                    : layer === 'fine'
                      ? 1
                      : 1.8
              }
              fill={
                layer === 'cotton'
                  ? 'white'
                  : layer === 'gravel'
                    ? n % 2
                      ? '#405865'
                      : '#a4b1a7'
                    : '#90502e'
              }
              stroke="#856245"
              strokeOpacity=".4"
            />
          ))}
          <path d="M216 0H256" stroke={navy} strokeWidth="2" />
          <rect
            x="255"
            y="-10"
            width="155"
            height="20"
            fill="#fffbea"
            stroke="#c7c6ad"
          />
          <Label x={265} y={5} size={13} anchor="start">
            {i + 1 + ' · ' + LAYERS[layer]}
          </Label>
        </g>
      ))}
      <rect x="130" y="151" width="40" height="9" rx="3" fill={teal} />
      <Glass
        x={150}
        base={217}
        h={43}
        w={85}
        liquid={tested ? (dirt < 40 ? '#a9dacc' : '#bf9d6f') : undefined}
      />
      {tested && (
        <g className="mm-fall">
          <circle cx="150" cy="166" r="3" fill={teal} />
          <Sample
            kind="sand"
            x={123}
            y={198}
            w={55}
            h={11}
            n={Math.ceil(dirt / 9)}
          />
        </g>
      )}
      <g transform="translate(256 154)">
        <rect width="180" height="44" fill="#a61d1c" rx="8" />
        <Label x={90} y={28} fill="white" size={17}>
          DO NOT DRINK
        </Label>
      </g>
      <Banner
        text={
          tested
            ? 100 - dirt + '% of visible dirt trapped in this model'
            : 'Layer 1 sits nearest the outlet'
        }
      />
    </>
  );
}

function PlanStation(p: SceneProps) {
  const { jar, wet, steps, samples } = plan(p);
  return (
    <>
      {steps.map((k, i) => (
        <Tag
          key={i}
          x={60 + 120 * i}
          y={27}
          text={i + 1 + ' · ' + toolName[k]}
          w={113}
        />
      ))}
      <Glass x={67} base={159} h={82} w={87} liquid={wet ? water : undefined} />
      {jar
        .filter((k) => !wet || !SOLUBLE.has(k))
        .map((k, i) => (
          <Sample
            key={k}
            kind={k}
            x={37}
            y={142 - i * 12}
            w={60}
            h={8}
            n={11}
          />
        ))}
      <Tag
        x={67}
        y={192}
        w={123}
        text={wet ? 'Salt solution' : jar.length ? 'Dry mixture' : 'Empty jar'}
      />
      {list(3).map((i) => (
        <g key={i} transform={'translate(' + (188 + 112 * i) + ' 132)'}>
          <rect
            x="-50"
            y="-38"
            width="100"
            height="71"
            rx="13"
            fill="#fffdf6"
            stroke="#266779"
            strokeWidth="3"
          />
          <path d="M-46 11h92" stroke="#94cccd" strokeWidth="2" />
          {samples[i]?.map((k, n) => (
            <Sample key={k} kind={k} x={-36} y={12 - 14 * n} w={72} h={10} />
          ))}
          <rect x="-51" width="102" y="40" height="48" rx="8" fill="#fff8e3" />
          <Lines
            x={0}
            y={54}
            text={samples[i] ? names(samples[i]) : 'Box ' + (i + 1)}
            size={12}
            width={13}
          />
        </g>
      ))}
      <Banner text="3 g iron + 15 g sand + 8 g salt = 26 g" />
    </>
  );
}

export function Scene(p: SceneProps) {
  const mode = p.level.mode;
  return (
    <>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.mm-fill{transform-box:fill-box;transform-origin:center bottom;animation:mm-fill .42s ease-out both}.mm-fall{animation:mm-fall .56s ease-out both}.mm-steam{animation:mm-steam 1.4s ease-out both}@keyframes mm-fill{from{transform:scaleY(.04)}}@keyframes mm-fall{from{opacity:.2;transform:translateY(-36px)}}@keyframes mm-steam{from{opacity:.2;stroke-dashoffset:30}}}'
        }
      </style>
      <Harbour />
      {mode === 'magnet' ? (
        <MagnetStation {...p} />
      ) : mode === 'sieve' ? (
        <SieveStation {...p} />
      ) : mode === 'liquid' ? (
        <LiquidStation {...p} />
      ) : mode === 'fair' ? (
        <FairStation {...p} />
      ) : mode === 'bottle' ? (
        <BottleStation {...p} />
      ) : mode === 'plan' ? (
        <PlanStation {...p} />
      ) : (
        <Results {...p} />
      )}
    </>
  );
}

const glass = '#8adcec',
  rim = '#268aa7',
  ivory = '#fff6df',
  red = '#e5472f';
type Point = Solid['at'];
const hoop = (
  at: Point,
  d: number,
  t: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ ...disc3(at, d, t, color, extra), shape: 'torus' });
const rod = (
  at: Point,
  d: number,
  h: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ ...disc3(at, d, h, color, extra), shape: 'capsule' });

function bench(solids: Solid[]) {
  // Plank top, brass edge trim and an enamel skirt.
  solids.push(
    box3([0, -0.17, 0], [4.72, 0.26, 2.12], navy),
    box3([0, -0.063, 0], [4.76, 0.04, 2.16], brass),
  );
  for (const i of list(6)) {
    const z = (i - 2.5) * 0.37;
    solids.push(
      box3([0, -0.023, z], [4.84, 0.046, 0.364], i % 2 ? '#edbe84' : '#f8cf96'),
    );
    if (i === 0 || i === 5)
      for (const x of [-2.28, 2.28])
        solids.push(disc3([x, 0.004, z], 0.065, 0.008, steel, { metal: true }));
  }
  for (const x of [-1.94, 1.94])
    solids.push(
      box3([x, -0.178, 1.067], [0.4, 0.115, 0.02], teal),
      disc3([x, -0.178, 1.085], 0.078, 0.02, brass, {
        turn: [0, 90],
        metal: true,
      }),
    );
  // A striped beacon on a turquoise shoal and Pip, the lab's evidence robot.
  const x = -2.105,
    z = -0.71;
  solids.push(
    disc3([x, 0.028, z], 0.68, 0.055, teal),
    hoop([x, 0.055, z], 0.6, 0.027, '#79e7e0'),
  );
  for (const i of list(4)) {
    const d = 0.41 - i * 0.047;
    solids.push(
      disc3([x, 0.156 + i * 0.202, z], d, 0.202, i % 2 ? red : ivory, {
        taper: (d - 0.047) / d,
      }),
    );
  }
  solids.push(
    disc3([x, 0.89, z], 0.405, 0.06, navy),
    disc3([x, 1.02, z], 0.24, 0.21, '#ffba3c', { glow: 0.65 }),
    disc3([x, 1.19, z], 0.42, 0.135, red, { shape: 'cone' }),
    ball3([x, 1.28, z], 0.058, brass),
  );
  for (const dx of [-0.1, 0.1])
    solids.push(box3([x + dx, 1.02, z + 0.09], [0.018, 0.21, 0.02], navy));
  for (const i of list(3))
    solids.push(
      rod(
        [x, 0.19 + 0.212 * i, z + 0.192 - 0.024 * i],
        0.061,
        i ? 0.095 : 0.155,
        navy,
      ),
    );
  const r = 2.058;
  solids.push(
    disc3([r, 0.052, z], 0.51, 0.105, navy),
    hoop([r, 0.097, z], 0.47, 0.035, brass),
    rod([r, 0.32, z], 0.365, 0.49, ivory),
    ball3([r, 0.73, z], 0.59, ivory, { size: [0.65, 0.55, 0.52] }),
    ball3([r, 0.731, z + 0.139], 0.45, navy, {
      size: [0.538, 0.393, 0.33],
      rough: 0.2,
    }),
    rod([r, 1.04, z], 0.038, 0.188, steel),
    ball3([r, 1.163, z], 0.108, red),
    disc3([r, 0.345, z + 0.17], 0.122, 0.04, teal, { turn: [0, 90] }),
  );
  for (const dir of [-1, 1])
    solids.push(
      rod([r + dir * 0.106, 0.754, z + 0.284], 0.062, 0.131, '#72fff3', {
        glow: 0.5,
      }),
      disc3([r + dir * 0.321, 0.715, z], 0.204, 0.064, brass, {
        turn: [0, 0, 90],
      }),
      rod([r + dir * 0.239, 0.348, z + 0.02], 0.115, 0.287, teal, {
        turn: [0, 0, dir * 32],
      }),
      ball3([r + dir * 0.3, 0.205, z + 0.02], 0.14, navy),
    );
}

// Golden-angle sampling puts grains inside circular tools without random redraws.
function grains(
  solids: Solid[],
  [x, y, z]: Point,
  material: string,
  r: number,
  count: number,
  scale = 1,
) {
  for (const i of list(count)) {
    const angle = i * 2.4 + material.length,
      dist = Math.sqrt((i + 0.4) / count) * r;
    const at: Point = [
      x + dist * Math.cos(angle),
      y + 0.012 * (i % 3),
      z + dist * Math.sin(angle),
    ];
    const color = colours[material],
      turn: Solid['turn'] = [i * 139, 0];
    const d = (0.068 + 0.008 * (i % 4)) * scale;
    if (material === 'iron')
      solids.push(
        rod(at, 0.032 * scale, 0.174 * scale, color, {
          turn: [i * 139, 85],
          metal: true,
        }),
      );
    else if (material === 'seeds')
      solids.push(ball3(at, d, color, { turn, size: [0.183, 0.103, 0.137] }));
    else if (material === 'pasta')
      solids.push(hoop(at, 0.217, 0.059, color, { turn: [i * 139, 52] }));
    else if (material === 'salt' || material === 'sugar')
      solids.push(box3(at, [d, d, d], color, { turn: [turn[0], 10, 12] }));
    else if (material === 'sand' || material === 'chalk') {
      solids.push(
        disc3(at, d * 0.8, d * 0.6, color, {
          sides: 5,
          taper: 0.703,
          turn: [turn[0], 17, 12],
        }),
      );
    } else solids.push(ball3(at, d, color));
  }
}

function glassware(
  solids: Solid[],
  [x, y, z]: Point,
  d: number,
  h: number,
  liquid?: string,
  depth = 0.58,
) {
  solids.push(
    disc3([x, y + h / 2, z], d, h, glass, {
      clear: 0.84,
      rough: 0.12,
      castShadow: false,
    }),
    hoop([x, y + h, z], d + 0.04, 0.044, rim),
    hoop([x, y + 0.038, z], d, 0.051, rim),
    rod(
      [x - d * 0.34, y + h * 0.56, z + d * 0.37],
      0.029,
      h * 0.73,
      '#eeffff',
      { castShadow: false },
    ),
  );
  for (const i of list(5))
    solids.push(
      box3(
        [x + d * 0.157, y + h * (0.18 + 0.156 * i), z + d * 0.482],
        [d * (i % 2 ? 0.125 : 0.21), 0.018, 0.017],
        navy,
        { turn: [18, 0] },
      ),
    );
  if (liquid) {
    const height = h * depth;
    solids.push(
      disc3([x, y + 0.033 + height / 2, z], d - 0.065, height, liquid, {
        clear: 0.22,
        rough: 0.19,
        castShadow: false,
      }),
      hoop([x, y + 0.033 + height, z], d - 0.059, 0.023, liquid, {
        castShadow: false,
      }),
    );
  }
}

function dish3(solids: Solid[], [x, y, z]: Point, d: number) {
  solids.push(
    disc3([x, y + 0.041, z], d * 0.8, 0.082, '#50758a', { taper: 1.2 }),
    hoop([x, y + 0.107, z], d, 0.082, ivory),
    hoop([x, y + 0.088, z], d + 0.012, 0.024, teal),
  );
}

function sieve3(solids: Solid[], [x, y, z]: Point, d: number, hole: number) {
  const radius = d / 2;
  const n = hole <= 0.5 ? 12 : hole <= 2 ? 8 : hole <= 6 ? 5 : 2;
  for (let i = -n; i <= n; i++) {
    const pos = (i * radius) / (n + 0.8),
      length = 2 * Math.sqrt(radius * radius - pos * pos);
    solids.push(
      box3([x + pos, y, z], [0.014, 0.018, length], steel, { metal: true }),
      box3([x, y + 0.01, z + pos], [length, 0.018, 0.014], steel, {
        metal: true,
      }),
    );
  }
  solids.push(
    hoop([x, y, z], d + 0.056, 0.068, navy),
    hoop([x, y + 0.188, z], d + 0.08, 0.069, steel, { metal: true }),
    disc3([x, y + 0.093, z], d + 0.01, 0.184, steel, {
      clear: 0.75,
      castShadow: false,
    }),
    rod([x + radius + 0.32, y + 0.18, z], 0.108, 0.72, teal, {
      turn: [0, 0, 90],
    }),
    hoop([x + radius + 0.715, y + 0.18, z], 0.16, 0.035, steel),
  );
}

function funnel3(solids: Solid[], [x, y, z]: Point, paper: boolean) {
  solids.push(
    disc3([x, y + 0.225, z], 0.28, 0.45, glass, {
      taper: 3.8,
      clear: 0.65,
      castShadow: false,
    }),
    hoop([x, y + 0.45, z], 1.106, 0.051, rim),
    disc3([x, y - 0.117, z], 0.143, 0.3, rim),
    hoop([x, y - 0.253, z], 0.159, 0.028, navy),
  );
  if (paper)
    solids.push(
      disc3([x, y + 0.289, z], 0.243, 0.405, '#f5dbac', { taper: 4, sides: 8 }),
      hoop([x, y + 0.49, z], 0.97, 0.042, ivory),
    );
}

function horseshoe(solids: Solid[], [x, y, z]: Point, scale: number) {
  const w = 0.225 * scale,
    r = 0.37 * scale,
    h = 0.58 * scale;
  for (const side of [-1, 1]) {
    const a = x + side * r;
    solids.push(
      disc3([a, y + h * 0.145, z], w, h * 0.29, '#b9c7cf', { metal: true }),
      disc3([a, y + h * 0.645, z], w, h * 0.71, red),
    );
  }
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * (i + 0.5)) / 16;
    solids.push(
      disc3(
        [x + r * Math.cos(a), y + h + r * Math.sin(a), z],
        w,
        r * 0.264,
        red,
        { turn: [0, 0, (a * 180) / Math.PI] },
      ),
    );
  }
}

function magneticTray(solids: Solid[], { level, setup, outcome }: ModelProps) {
  const x = -0.866,
    z = 0.147,
    up = wasTested(outcome) && setup.tool === 'magnet';
  dish3(solids, [x, 0, z], 1.84);
  solids.push(disc3([x, 0.105, z], 1.56, 0.055, colours.sand));
  grains(solids, [x, 0.154, z], 'sand', 0.746, 31);
  if (!up) grains(solids, [x, 0.205, z], 'iron', 0.68, 16);
  if (setup.tool === 'magnet') {
    horseshoe(solids, [x, up ? 0.786 : 0.337, z], 1.23);
    if (up)
      for (const dir of [-1, 1])
        grains(solids, [x + dir * 0.455, 0.747, z], 'iron', 0.116, 8, 0.9);
  } else if (setup.tool === 'filter') funnel3(solids, [x, 0.79, z], true);
  else sieve3(solids, [x, 0.772, z], 1.37, 2);
  for (const [i, id] of items(level.goal.rack).entries()) {
    const a = 0.567 + (i % 2) * 0.93,
      b = i < 2 ? -0.283 : 0.618,
      h = i < 2 ? 0.549 : 0.153;
    const selected = id === setup.pick;
    solids.push(
      box3([a, h / 2, b], [0.906, h, 0.814], navy),
      box3([a, h, b], [0.875, 0.08, 0.792], selected ? brass : teal),
      box3([a, h + 0.043, b], [0.78, 0.052, 0.704], ivory),
    );
    const at: Point = [a, h + 0.142, b];
    if (id === 'paperclip')
      for (const side of [-1, 1])
        solids.push(
          hoop(
            [a + side * 0.057, h + 0.119, b],
            side === -1 ? 0.57 : 0.39,
            0.046,
            '#4f6978',
            {
              metal: true,
              size: [
                side === -1 ? 0.57 : 0.38,
                0.046,
                side === -1 ? 0.285 : 0.162,
              ],
            },
          ),
        );
    else if (id === 'nail')
      solids.push(
        disc3(at, 0.087, 0.43, steel, { metal: true, turn: [0, 0, 90] }),
        disc3([a - 0.227, h + 0.142, b], 0.227, 0.04, steel, {
          metal: true,
          turn: [0, 0, 90],
        }),
        disc3([a + 0.274, h + 0.142, b], 0.087, 0.127, steel, {
          metal: true,
          turn: [0, 0, -90],
          shape: 'cone',
        }),
      );
    else if (id === 'copper')
      for (const j of list(4))
        solids.push(
          hoop([a, h + 0.099 + 0.048 * j, b], 0.432, 0.061, '#c86a33', {
            metal: true,
          }),
        );
    else if (id === 'dowel')
      solids.push(disc3(at, 0.152, 0.6, '#be7b35', { turn: [35, 0, 90] }));
    else if (id === 'foil')
      solids.push(
        disc3(at, 0.539, 0.221, '#c3ced8', {
          metal: true,
          sides: 6,
          taper: 0.516,
          turn: [24, 0],
        }),
      );
    else
      solids.push(
        box3([a, h + 0.203, b], [0.382, 0.26, 0.343], '#317ad2', {
          turn: [25, 0],
          rough: 0.15,
        }),
      );
  }
}

function stand(solids: Solid[], x: number, y: number, z: number, r: number) {
  solids.push(
    disc3([x - r, 0.054, z - 0.17], 0.4, 0.106, navy),
    disc3([x - r, y / 2 + 0.1, z - 0.17], 0.07, y + 0.2, steel, {
      metal: true,
    }),
    disc3([x - r, y, z - 0.17], 0.15, 0.17, brass),
    box3([x - r + 0.183, y, z - 0.17], [0.337, 0.075, 0.086], navy),
    hoop([x, y, z], (r - 0.3) * 2, 0.055, navy),
  );
}

function sieveBench(solids: Solid[], { level, setup, outcome }: ModelProps) {
  const grainsList = items(level.goal.grains);
  const above = wasTested(outcome)
    ? sieveKeeps(Number(setup.hole), grainsList)
    : grainsList;
  stand(solids, -0.32, 0.97, 0.056, 1.255);
  sieve3(solids, [-0.32, 1, 0.056], 1.91, Number(setup.hole));
  dish3(solids, [-0.32, 0, 0.056], 2.047);
  for (const k of grainsList) {
    const fine = k === 'flour';
    const kept = above.includes(k);
    if (fine)
      solids.push(
        disc3([-0.32, kept ? 1.045 : 0.128, 0.056], 1.53, 0.055, colours.flour),
      );
    grains(
      solids,
      [-0.32, (kept ? 1.071 : 0.15) + (fine ? 0 : 0.067), 0.056],
      k,
      0.742,
      fine ? 31 : 15,
    );
  }
}

function flask(solids: Solid[], x: number, z: number, liquid?: string) {
  const clear = { clear: 0.84, rough: 0.12, castShadow: false };
  solids.push(
    disc3([x, 0.301, z], 1.048, 0.582, glass, { ...clear, taper: 0.361 }),
    hoop([x, 0.031, z], 1.055, 0.055, rim),
    disc3([x, 0.711, z], 0.378, 0.25, glass, clear),
    hoop([x, 0.834, z], 0.432, 0.047, rim),
    rod([x - 0.27, 0.336, z + 0.226], 0.026, 0.476, '#eeffff', {
      turn: [-38, 0, -27],
    }),
  );
  if (liquid)
    solids.push(
      disc3([x, 0.198, z], 0.969, 0.316, liquid, {
        clear: 0.17,
        taper: 0.626,
        castShadow: false,
      }),
      hoop([x, 0.356, z], 0.61, 0.018, liquid),
    );
}

function liquids(solids: Solid[], { level, setup, outcome }: ModelProps) {
  const tested = wasTested(outcome),
    solid = String(level.goal.solid),
    dissolved = SOLUBLE.has(solid);
  const x = 0.68,
    z = 0.159;
  glassware(
    solids,
    [-1.115, 0, z],
    1.026,
    1.283,
    tested ? undefined : fluid(solid),
  );
  if (!tested && !dissolved)
    grains(solids, [-1.115, 0.121, z], solid, 0.439, 30, 1.27);
  if (setup.kit === 'dish') {
    solids.push(
      box3([x, 0.203, z], [1.558, 0.404, 1.268], navy),
      box3([x, 0.201, z + 0.632], [1.395, 0.229, 0.037], teal),
      disc3([x + 0.43, 0.199, z + 0.68], 0.197, 0.089, ivory, {
        turn: [0, 90],
      }),
      box3([x + 0.43, 0.235, z + 0.726], [0.03, 0.09, 0.02], red),
      ball3([x - 0.502, 0.19, z + 0.659], 0.105, tested ? red : steel, {
        glow: tested ? 0.7 : 0,
      }),
      disc3([x, 0.443, z], 1.22, 0.083, steel, { metal: true }),
      hoop([x, 0.512, z], 1.15, 0.102, tested ? '#ff6726' : navy, {
        glow: tested ? 0.68 : 0,
      }),
    );
    dish3(solids, [x, 0.566, z], 1.63);
    if (tested) grains(solids, [x, 0.702, z], solid, 0.6, 34, 1.42);
  } else {
    const caught = setup.kit === 'paper' && !dissolved;
    flask(solids, x, z, tested ? (caught ? water : fluid(solid)) : undefined);
    if (setup.kit === 'sieve') {
      stand(solids, x, 1.25, z, 0.92);
      sieve3(solids, [x, 1.263, z], 1.245, 2);
    } else {
      stand(solids, x, 1.425, z, 0.794);
      funnel3(solids, [x, 1.055, z], setup.kit === 'paper');
    }
    if (tested && !dissolved)
      grains(solids, [x, caught ? 1.59 : 0.1, z], solid, 0.355, 23, 1.2);
  }
}

function fairTest(solids: Solid[], setup: Setup) {
  for (const [i, { temperature, ml, stirring }] of experiment(
    setup,
  ).entries()) {
    const x = i ? 0 : -1.234,
      z = 0.228;
    glassware(solids, [x, 0, z], 1.044, 1.149, water, ml / 145);
    grains(solids, [x, 0.081, z], 'sugar', 0.391, 17);
    const h = temperature * 0.024;
    solids.push(
      rod([x - 0.133, 0.927, z], 0.121, 1.464, ivory),
      rod([x - 0.133, 0.257 + h / 2, z + 0.052], 0.052, h, red),
      ball3([x - 0.133, 0.221, z + 0.051], 0.14, red),
    );
    for (const j of list(6))
      solids.push(
        box3(
          [x - 0.106, 0.26 + 0.24 * j, z + 0.06],
          [0.062, 0.014, 0.01],
          navy,
        ),
      );
    if (stirring)
      solids.push(
        rod([x + 0.236, 0.879, z], 0.075, 1.54, '#a76329', {
          turn: [0, 0, -16],
        }),
      );
  }
  const x = 1.241,
    z = 0.282;
  solids.push(box3([x, 0.081, z], [0.984, 0.162, 0.752], navy));
  if (setup.measure === 'time') {
    solids.push(
      disc3([x, 0.675, z], 1.059, 0.222, teal, { turn: [0, 90] }),
      disc3([x, 0.675, z + 0.117], 0.94, 0.052, ivory, { turn: [0, 90] }),
      hoop([x, 0.675, z + 0.15], 1.029, 0.072, brass, { turn: [0, 90] }),
      disc3([x, 1.252, z], 0.194, 0.134, brass),
      disc3([x + 0.398, 1.076, z], 0.126, 0.158, red, { turn: [0, 0, -39] }),
      rod([x + 0.082, 0.824, z + 0.184], 0.045, 0.402, red, {
        turn: [0, 0, -30],
      }),
      ball3([x, 0.675, z + 0.177], 0.096, navy),
    );
    for (const i of list(12)) {
      const a = (i * Math.PI) / 6;
      solids.push(
        box3(
          [x - 0.388 * Math.sin(a), 0.675 + 0.388 * Math.cos(a), z + 0.151],
          [0.028, i % 3 ? 0.053 : 0.104, 0.022],
          navy,
          { turn: [0, 0, 30 * i] },
        ),
      );
    }
  } else if (setup.measure === 'mass') {
    solids.push(
      disc3([x, 0.501, z], 0.082, 0.944, steel),
      box3([x, 0.96, z], [1.026, 0.065, 0.078], brass),
      ball3([x, 1.05, z], 0.145, brass),
    );
    for (const a of [x - 0.414, x + 0.414]) {
      dish3(solids, [a, 0.36, z], 0.531);
      for (const side of [-1, 1])
        solids.push(
          disc3([a + side * 0.099, 0.706, z], 0.018, 0.562, steel, {
            turn: [0, 0, side * 21],
          }),
        );
    }
  } else {
    solids.push(box3([x, 0.663, z], [0.852, 1.081, 0.118], ivory));
    for (const [i, c] of [water, '#90bc9e', '#b8a47b', '#744027'].entries())
      solids.push(
        box3([x, 1.038 - 0.247 * i, z + 0.06], [0.672, 0.169, 0.045], c),
      );
  }
}

function graphBoard(solids: Solid[], p: ModelProps) {
  const { rows, max, line } = chart(p);
  solids.push(
    box3([0, 0.992, -0.212], [3.294, 1.957, 0.149], teal),
    box3([0, 1, -0.135], [3.175, 1.807, 0.049], ivory),
  );
  for (const x of [-1.096, 1.096])
    solids.push(
      box3([x, 0.077, -0.21], [0.433, 0.153, 0.764], navy),
      box3([x, 1.921, -0.098], [0.261, 0.15, 0.065], brass),
    );
  for (const i of list(5)) {
    const y = 0.317 + i * 0.353;
    solids.push(
      box3([0.038, y, -0.099], [2.936, 0.017, 0.014], i ? '#b6c8c4' : navy),
      box3([-1.433, y, -0.074], [0.117, 0.03, 0.037], navy),
    );
  }
  solids.push(box3([-1.394, 1.035, -0.088], [0.024, 1.502, 0.027], navy));
  const dx = 2.767 / rows.length;
  const positions = rows.map(({ s }, i) => ({
    x: (i - (rows.length - 1) / 2) * dx,
    h: (s * 1.412) / max,
  }));
  for (const [i, { chosen }] of rows.entries()) {
    const { x, h } = positions[i],
      c = chosen ? coral : teal;
    solids.push(box3([x, 0.235, -0.076], [0.172, 0.058, 0.046], c));
    if (line) {
      solids.push(ball3([x, 0.317 + h, 0.012], 0.163, c));
      if (i) {
        const dy = h - positions[i - 1].h;
        solids.push(
          box3(
            [x - dx / 2, 0.317 + h - dy / 2, -0.04],
            [Math.hypot(dx, dy), 0.047, 0.061],
            teal,
            { turn: [0, 0, (Math.atan2(dy, dx) * 180) / Math.PI] },
          ),
        );
      }
    } else solids.push(box3([x, 0.317 + h / 2, 0.017], [0.56, h, 0.243], c));
  }
}

function bottleFilter(solids: Solid[], { setup, outcome }: ModelProps) {
  const x = -0.457,
    z = 0.127,
    dirt = dirtThrough(setup),
    tested = wasTested(outcome);
  stand(solids, x, 0.989, z, 0.884);
  glassware(
    solids,
    [x, 0, z],
    0.817,
    0.52,
    tested ? (dirt < 40 ? '#a9dacc' : '#bf9d6f') : undefined,
  );
  if (tested) {
    grains(solids, [x, 0.085, z], 'sand', 0.342, Math.ceil(dirt / 4));
    solids.push(ball3([x, 0.578, z], 0.081, teal));
  }
  solids.push(
    disc3([x, 0.724, z], 0.257, 0.127, rim),
    hoop([x, 0.672, z], 0.309, 0.041, navy),
    disc3([x, 0.89, z], 0.284, 0.215, glass, {
      taper: 4,
      clear: 0.573,
      castShadow: false,
    }),
    disc3([x, 1.497, z], 1.138, 1, glass, { clear: 0.823, castShadow: false }),
    hoop([x, 2, z], 1.195, 0.055, rim),
    disc3([x, 1.917, z], 1.062, 0.088, '#946235'),
  );
  for (const [i, layer] of layersOf(setup).entries()) {
    const y = 1.112 + i * 0.216;
    solids.push(disc3([x, y, z], 1.046, 0.211, colours[layer]));
    for (const n of list(17)) {
      const a = ((n + i * 0.32) * Math.PI * 2) / 17;
      const d =
        (1 + (n % 3) * 0.091) *
        ({ gravel: 0.126, cotton: 0.113, coarse: 0.068, fine: 0.032 }[layer] ??
          0.06);
      const color =
        layer === 'cotton'
          ? '#ffffff'
          : layer === 'gravel'
            ? n % 2
              ? '#83969e'
              : '#465c69'
            : '#85502b';
      solids.push(
        ball3(
          [
            x + 0.509 * Math.sin(a),
            y + (n % 2 ? 0.033 : -0.033),
            z + 0.509 * Math.cos(a),
          ],
          d,
          color,
        ),
      );
    }
  }
  // The no-drinking symbol also travels with the model when rotated.
  const a = 1.006;
  solids.push(
    disc3([a, 0.044, z], 0.607, 0.088, teal),
    disc3([a, 0.409, z], 0.074, 0.766, steel),
    disc3([a, 1.075, z], 1.045, 0.082, ivory, { turn: [0, 90] }),
    hoop([a, 1.075, z + 0.054], 1.093, 0.089, red, { turn: [0, 90] }),
    disc3([a, 1.075, z + 0.071], 0.297, 0.477, rim, { taper: 1.46 }),
    hoop([a, 1.312, z + 0.071], 0.462, 0.035, navy),
    box3([a, 1.075, z + 0.283], [1.047, 0.09, 0.046], red, {
      turn: [0, 0, -45],
    }),
  );
}

function rescue(solids: Solid[], p: ModelProps) {
  const { jar, wet, samples, steps } = plan(p);
  const x = -1.592,
    z = 0.505;
  glassware(solids, [x, 0, z], 0.815, 0.978, wet ? water : undefined);
  for (const [i, k] of jar.entries())
    if (!wet || !SOLUBLE.has(k))
      grains(solids, [x, 0.084 + i * 0.075, z], k, 0.309, 12, 0.835);
  for (const i of list(3)) {
    const a = -0.517 + 1.103 * i;
    dish3(solids, [a, 0, z], 1.037);
    for (const [n, k] of (samples[i] ?? []).entries())
      grains(solids, [a, 0.155 + n * 0.072, z], k, 0.388, 14);
  }
  // The shelf shows the selected tools in use order. Miniatures use scaled
  // versions of the same geometry as the single-tool investigations.
  solids.push(box3([0, 0.823, -0.491], [3.294, 0.114, 0.731], teal));
  for (const a of [-1.485, 1.485])
    solids.push(box3([a, 0.4, -0.488], [0.114, 0.804, 0.662], navy));
  for (const [i, tool] of steps.entries()) {
    const a = (i - 1.5) * 0.783;
    const props: Solid[] = [];
    if (tool === 'filter') funnel3(props, [0, 0.32, 0], true);
    else if (tool === 'sieve') sieve3(props, [-0.192, 0.06, 0], 0.77, 12);
    else if (tool === 'magnet') horseshoe(props, [0, 0, 0], 0.94);
    else if (tool === 'water') glassware(props, [0, 0, 0], 0.841, 0.963, water);
    else {
      props.push(
        disc3([0, 0.108, 0], 0.757, 0.217, navy),
        hoop([0, 0.25, 0], 0.655, 0.066, red),
      );
      dish3(props, [0, 0.275, 0], 1);
    }
    for (const obj of props) {
      const [u, v, w] = obj.at,
        [width, height, depth] = obj.size;
      solids.push({
        ...obj,
        at: [a + 0.597 * u, 0.88 + 0.597 * v, -0.487 + 0.597 * w],
        size: [width * 0.597, height * 0.597, depth * 0.597],
      });
    }
  }
}

export function model(p: ModelProps): Model3D {
  const solids: Solid[] = [];
  bench(solids);
  switch (p.level.mode) {
    case 'magnet':
      magneticTray(solids, p);
      break;
    case 'sieve':
      sieveBench(solids, p);
      break;
    case 'liquid':
      liquids(solids, p);
      break;
    case 'fair':
      fairTest(solids, p.setup);
      break;
    case 'bottle':
      bottleFilter(solids, p);
      break;
    case 'plan':
      rescue(solids, p);
      break;
    default:
      graphBoard(solids, p);
  }
  // Turn the workbench towards the stage camera for a legible first view.
  const yaw = 23,
    c = Math.cos((yaw * Math.PI) / 180),
    s = Math.sin((yaw * Math.PI) / 180);
  return {
    solids: solids.map(({ at: [x, y, z], turn, ...obj }) => ({
      ...obj,
      at: [x * c + z * s, y, z * c - x * s],
      turn: [yaw + (turn?.[0] ?? 0), turn?.[1] ?? 0, turn?.[2] ?? 0],
    })),
    focus: [0, 0.667, 0],
    distance: 4.905,
    sky: '#73d3eb',
    horizon: '#c4f2fc',
    lighting: 'studio',
    sun: [-2.2, 4, 3.2],
    lamps: [
      { at: [1.8, 2.3, 1.8], color: '#c6ffff', power: 1.84, reach: 4.9 },
      { at: [-1.8, 1.9, 1], color: '#ffdf97', power: 1.86, reach: 4.1 },
    ],
  };
}
