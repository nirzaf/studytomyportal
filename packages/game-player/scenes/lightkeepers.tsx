import { minus } from '@studytomy/game-engine/words';
import { items } from '@studytomy/game-engine/level';
import {
  EMITS,
  SCREEN,
  THINGS,
  cardsOf,
  firstBlock,
  holesOf,
  shadowSize,
} from '@studytomy/game-engine/lightkeepers';
import type { Model3D, Solid } from '../three-d/model';
import { Room } from './backdrops';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const beam = '#f2a900';
const dark = '#14213d';

const dayCoat: Readonly<Record<string, string>> = {
  fluorescent: '#c5f444',
  dark: '#243448',
  strip: '#243448',
  fabric: '#f075ac',
};
function Icon({ id }: { id: string }) {
  switch (id) {
    case 'torch':
      return (
        <g transform="rotate(-24)">
          <rect x="-21" y="-7" width="31" height="14" rx="5" fill="#4483ce" />
          <path d="M5 -7L17 -12V12L5 7Z" fill="#db853b" />
          <ellipse cx="17" rx="3" ry="12" fill="#fff5a6" />
          <path
            d="M-14 -6V6M-10 -6V6M-5 -7H1"
            stroke="#163755"
            strokeWidth="3"
          />
          <path
            d="M22 -9L29 -13M22 0H31M22 9L29 13"
            stroke="#ffe977"
            strokeWidth="2"
          />
        </g>
      );
    case 'moon':
      return (
        <g fill="#9da9bb">
          <circle r="19" fill="#ece8df" />
          <circle cx="-6" cy="-7" r="5" />
          <circle cx="7" cy="5" r="6" />
          <circle cx="-10" cy="7" r="3" />
          <circle cx="8" cy="-10" r="2.5" />
        </g>
      );
    case 'mirror':
      return (
        <g transform="rotate(16)">
          <rect
            x="-13"
            y="-19"
            width="26"
            height="38"
            rx="6"
            fill="#cbe6f4"
            stroke="#eaad66"
            strokeWidth="4"
          />
          <path d="M-9 -1L4 -14M-8 9L9 -8" stroke="#fff" strokeWidth="3" />
        </g>
      );
    case 'tv':
      return (
        <g>
          <path d="M-11 19L-6 11H6L11 19" stroke="#adcade" strokeWidth="3" />
          <rect
            x="-24"
            y="-16"
            width="48"
            height="30"
            rx="4"
            fill="#101928"
            stroke="#91acc5"
            strokeWidth="2"
          />
          {['#6fe0d7', '#f5c355', '#ff796a', '#61ace1'].map((color, i) => (
            <rect
              key={i}
              x={-20 + i * 10}
              y="-12"
              width="10"
              height="22"
              fill={color}
            />
          ))}
        </g>
      );
    case 'flame':
      return (
        <g>
          <rect x="-9" width="18" height="18" rx="3" fill="#fff1ca" />
          <path d="M0 2V-6" stroke={ink} strokeWidth="2" />
          <path
            d="M-1 -4C-16 -10 -1 -17 3 -25C4 -16 13 -7 -1 -4"
            fill="#ff9840"
          />
          <path d="M-1 -4Q-7 -6 1 -15Q9 -6 -1 -4" fill="#fff3a1" />
        </g>
      );
    case 'diamond':
      return (
        <g stroke="#559dcc" strokeWidth="1.6">
          <path d="M-21 -5L-11 -16H11L21 -5L0 18Z" fill="#b4edff" />
          <path d="M-21 -5H21M-11 -16L-8 -5L0 18L8 -5L11 -16" fill="#fff" />
        </g>
      );
    case 'bulb':
      return (
        <g>
          <path d="M-8 8Q-36 -19 0 -22Q36 -19 8 8Z" fill="#ffed8a" />
          <path d="M-7 11H7M-7 15H7M-4 19H4" stroke="#abc0d0" strokeWidth="3" />
          <path
            d="M-4 6L-8 -7Q0 -2 8 -7L4 6"
            fill="none"
            stroke="#ce6c28"
            strokeWidth="2"
          />
        </g>
      );
    default:
      return (
        <g>
          <circle cy="-5" r="13" stroke="#eb9b58" strokeWidth="4" fill="none" />
          <path d="M-14 -1L-24 -7L-18 7L-13 9Z" fill="#afbcc9" />
          <ellipse cy="5" rx="17" ry="13" fill="#c4d4de" />
          <path d="M-9 -8H9M-3 -11H3" stroke="#829eae" strokeWidth="3" />
          <path
            d="M-10 6Q-8 0 -5 0"
            stroke="white"
            strokeWidth="3"
            fill="none"
          />
        </g>
      );
  }
}
type Pair = readonly [number, number];
function Ray({
  from,
  to,
  color,
  dashed = false,
}: {
  from: Pair;
  to: Pair;
  color: string;
  dashed?: boolean;
}) {
  const [x, y] = from;
  const dx = to[0] - x,
    dy = to[1] - y,
    angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g>
      <line
        x1={x}
        y1={y}
        x2={to[0]}
        y2={to[1]}
        stroke={color}
        strokeWidth="3.8"
        strokeDasharray={dashed ? '6 4' : undefined}
      />
      <path
        d="M-6 -6L8 0L-6 6Z"
        fill={color}
        transform={
          'translate(' +
          (x + dx * 0.61) +
          ' ' +
          (y + dy * 0.61) +
          ') rotate(' +
          angle +
          ')'
        }
      />
    </g>
  );
}
function ShadowStage({ level, setup, outcome }: SceneProps) {
  const distance = Number(setup.distance),
    width = Number(level.goal.puppet),
    radius = width * 0.25;
  const projected = (radius * SCREEN) / distance;
  const ball = level.id === 'lk-shadows-review',
    clear = setup.material === 'clear',
    mist = setup.material === 'tracing';
  const x = 30 + 0.5 * distance;
  const shape = (r: number) =>
    ball ? (
      <circle r={r} />
    ) : (
      <path
        transform={'scale(' + r / 20 + ')'}
        d="M-15 -20L-4 -11Q0 -13 4 -11L15 -20L15 -3Q24 20 0 20Q-24 20 -15 -3Z"
      />
    );
  return (
    <>
      <rect width="480" height="260" fill="#231c38" />
      <rect x="261" y="18" width="211" height="218" rx="8" fill="#815045" />
      <rect x="268" y="24" width="197" height="206" rx="4" fill="#fff6e3" />
      <g
        transform="translate(366 127)"
        opacity={clear ? 0 : mist ? 0.32 : 1}
        fill="#2e2845"
      >
        {shape(projected)}
      </g>
      <rect x="230" y="24" width="11" height="206" fill="#fff6e3" />
      <rect
        x="230"
        y={127 - projected}
        width="11"
        height={projected * 2}
        opacity={clear ? 0 : mist ? 0.32 : 1}
        fill="#45405d"
      />
      {[-1, 1].map((side) => (
        <line
          key={side}
          x1="30"
          y1="127"
          x2="230"
          y2={127 + side * projected}
          stroke={beam}
          strokeDasharray="6 4"
          strokeWidth="2"
        />
      ))}
      <Lamp x={30} y={127} />
      <rect
        x={x - 2}
        y={127 - radius}
        width="4"
        height={2 * radius}
        fill={clear ? '#8bdaec' : mist ? '#cfbed1' : '#ff8864'}
      />
      <path
        d={'M' + x + ' 147V172H30V147'}
        fill="none"
        stroke="#b7c7d9"
        strokeDasharray="3 3"
      />
      <Label x={120} y={193} size={15} fill="white">
        {'Lamp to cutout · ' + distance + ' cm'}
      </Label>
      <Label x={120} y={23} size={15} fill="white">
        {'Target · ' + level.goal.target + ' cm'}
      </Label>
      <Label x={125} y={250} size={14} fill="#eee7ff">
        Side view · 400 cm
      </Label>
      <Label x={366} y={252} size={14} fill="white">
        {!wasTested(outcome)
          ? 'Screen view'
          : clear
            ? 'Light passes through'
            : mist
              ? 'Faint shadow'
              : 'About ' + shadowSize(width, distance) + ' cm'}
      </Label>
    </>
  );
}

/** A stretch of brick wall, with every other row stepped by half a brick. */
function Bricks({
  x,
  y,
  w,
  h,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  const rows = list(Math.ceil(h / 8));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#a9502f" />
      <path
        d={rows
          .map((r) => {
            const top = y + r * 8;
            const joints = list(Math.ceil(w / 20) + 1)
              .map((i) => x + i * 20 - (r % 2 ? 10 : 0))
              .filter((at) => at > x && at < x + w)
              .map((at) => `M${at} ${top}v8`)
              .join('');
            return (r ? `M${x} ${top}h${w}` : '') + joints;
          })
          .join('')}
        stroke="#e2c3a6"
        strokeWidth="1.6"
      />
    </g>
  );
}

function Lamp({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="16"
        fill="#ffe066"
        stroke={ink}
        strokeWidth="2"
      />
      <rect x={x - 26} y={y - 8} width="12" height="16" fill="#33475a" />
    </g>
  );
}

function Eye({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path
        d={`M${x - 22} ${y}q22-18 44 0q-22 18-44 0z`}
        fill="#fff"
        stroke={ink}
        strokeWidth="2"
      />
      <circle cx={x} cy={y} r="7" fill="#3a7bd5" />
      <circle cx={x} cy={y} r="3" fill={ink} />
    </g>
  );
}

/** A fir tree standing on y = 0, taller than it is wide. */
function LakeTree() {
  return (
    <g strokeLinejoin="round">
      <rect x="-5" y="-30" width="10" height="30" fill="#6b4a32" />
      <path d="M0-30V0h5v-30z" fill="#523723" />
      <path
        d="M-32-24 0-62l32 38zM-26-48 0-84l26 36zM-19-72 0-106l19 34z"
        fill="#2f7d4a"
      />
      <path d="M0-62v38h32zM0-84v36h26zM0-106v34h19z" fill="#246339" />
    </g>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup, outcome } = props;
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'sources') {
    const things = items(goal.items);
    return (
      <>
        <rect width="480" height="260" fill={dark} />
        <rect
          x="20"
          y="40"
          width="210"
          height="170"
          rx="12"
          fill="#22335a"
          stroke="#ffe066"
          strokeWidth="2"
        />
        <rect
          x="250"
          y="40"
          width="210"
          height="170"
          rx="12"
          fill="#22335a"
          stroke="#8fa3b0"
          strokeWidth="2"
        />
        <Label x={125} y={30} size={14} fill="#fff">
          Makes its own light
        </Label>
        <Label x={355} y={30} size={14} fill="#fff">
          Reflects light
        </Label>
        {things.map((thing) => {
          const inEmit = setup[thing] === 'emits';
          const list2 = things.filter((t) => (setup[t] === 'emits') === inEmit);
          const n = list2.indexOf(thing);
          const x = (inEmit ? 73 : 303) + (n % 2) * 104;
          const y = (list2.length <= 2 ? 110 : 72) + Math.floor(n / 2) * 82;
          const glowing = EMITS.has(thing);
          return (
            <g
              key={thing}
              className="ls-game-touch"
              onClick={() => {
                if (!props.readOnly)
                  props.onSet(thing, inEmit ? 'reflects' : 'emits');
              }}
            >
              <rect
                x={x - 47}
                y={y - 30}
                width="94"
                height="78"
                rx="8"
                fill="#172947"
              />
              {glowing && (
                <circle cx={x} cy={y} r="26" fill="#ffe066" opacity="0.3" />
              )}
              <g transform={'translate(' + x + ' ' + y + ')'}>
                <Icon id={thing} />
              </g>
              {tested && (
                <Label
                  x={x + 36}
                  y={y + 5}
                  size={17}
                  fill={glowing === inEmit ? '#61ffe1' : '#ffb7ad'}
                >
                  {glowing === inEmit ? '✓' : '?'}
                </Label>
              )}
              <Lines
                x={x}
                y={y + 34}
                text={THINGS[thing]}
                size={11}
                width={13}
                fill="#fff"
              />
            </g>
          );
        })}
        <Label x={240} y={239} size={15} fill="#f8edcf">
          {tested
            ? 'A tick means the tray is right'
            : 'Tap an object to swap trays'}
        </Label>
      </>
    );
  }

  if (mode === 'tunnel') {
    const holes = holesOf(goal);
    const cards = cardsOf(setup);
    const block = firstBlock(goal, setup);
    const endX = !tested ? 60 : block < 0 ? 430 : 124 + block * 110;
    return (
      <>
        <Room look="library" floor={219} furnished={false} />
        <Label x={232} y={23} size={14}>
          Hole heights above or below the torch
        </Label>
        <line
          x1="40"
          y1="130"
          x2="440"
          y2="130"
          stroke="#8fa3b0"
          strokeDasharray="4 6"
        />
        <Lamp x={40} y={130} />
        {holes.map((hole, i) => {
          const y = 130 - (hole + cards[i]) * 2.1;
          return (
            <g key={i}>
              <Label x={130 + i * 110} y={42} size={14}>
                {minus(hole + cards[i]) + ' mm'}
              </Label>
              {/* The card stands above and below its hole. */}
              {[
                [48, y - 8],
                [y + 8, 219],
              ].map(([top, end]) => (
                <rect
                  key={top}
                  x={124 + i * 110}
                  y={top}
                  width="12"
                  height={Math.max(0, end - top)}
                  fill="#c08a52"
                  stroke="#7a4f27"
                  strokeWidth="1.5"
                />
              ))}
              <Label
                x={130 + i * 110}
                y={240}
                size={13}
              >{`Card ${i + 1}`}</Label>
            </g>
          );
        })}
        <rect
          x="430"
          y="60"
          width="14"
          height="140"
          fill={tested && block < 0 ? '#ffe066' : '#fff'}
          stroke={ink}
        />
        {tested && <Ray from={[58, 130]} to={[endX, 130]} color={beam} />}
        <Label x={434} y={50} size={13}>
          Screen
        </Label>
      </>
    );
  }

  if (mode === 'seeing') {
    const lit = tested || setup.start === 'lamp';
    return (
      <>
        <rect width="480" height="260" fill={dark} />
        <Lamp x={70} y={60} />
        <rect
          x="200"
          y="170"
          width="70"
          height="46"
          rx="4"
          fill={lit ? '#e8772e' : '#5a3a20'}
        />
        <Label x={235} y={236} size={13} fill="#fff">
          Book
        </Label>
        <rect x="206" y="176" width="64" height="33" rx="2" fill="#f0e7cb" />
        <path d="M247 176v23l5 -5 5 5V176" fill="#d65938" />
        <Eye x={410} y={100} />
        {(tested || setup.path === 'lamp-book-eye') && (
          <>
            <Ray from={[90, 72]} to={[218, 168]} color={beam} />
            <Ray from={[260, 168]} to={[388, 108]} color={beam} />
          </>
        )}
        {!tested && setup.path === 'eye-book' && (
          <Ray from={[388, 108]} to={[260, 168]} color="#ff6b6b" />
        )}
        {!tested && setup.path === 'book-lamp' && (
          <Ray from={[218, 168]} to={[90, 72]} color="#ff6b6b" />
        )}
        <Label x={240} y={30} size={14} fill="#fff">
          {tested
            ? 'No other light? Lamp off means book unseen.'
            : 'Your prediction · ' +
              (setup.dark === 'see'
                ? 'visible with lamp off'
                : 'dark with lamp off')}
        </Label>
      </>
    );
  }

  if (mode === 'puppet') return <ShadowStage {...props} />;
  if (mode === 'mirror') {
    const incidence = Number(goal.incidence),
      angle = Number(setup.angle),
      centre: Pair = [240, 213],
      r = 152;
    const point = (deg: number): Pair => [
      centre[0] + Math.sin(deg * rad) * r,
      centre[1] - Math.cos(deg * rad) * r,
    ];
    const out = point(setup.side === 'opposite' ? angle : -angle);
    const wrong =
      setup.side !== 'opposite' ||
      setup.arrow !== 'away' ||
      angle !== incidence;
    return (
      <>
        <rect width="480" height="260" fill={dark} />
        <rect x="48" y="213" width="384" height="9" rx="3" fill="#a2eafb" />
        {list(17).map((i) => (
          <path
            key={i}
            d={'M' + (64 + i * 22) + ' 223l-7 7'}
            stroke="#8aa5c9"
            strokeWidth="2"
          />
        ))}
        <line
          x1="240"
          y1="43"
          x2="240"
          y2="213"
          stroke="#d4f2fb"
          strokeDasharray="6 6"
          strokeWidth="2"
        />
        {list(13).map((i) => (
          <path
            key={i}
            d="M240 43V51"
            stroke="#90b6ce"
            strokeWidth="2"
            transform={'rotate(' + (i - 6) * 15 + ' 240 213)'}
          />
        ))}
        <Ray from={point(-incidence)} to={centre} color={warm} />
        {tested && <Ray from={centre} to={point(incidence)} color="#4ef4c0" />}
        {(!tested || wrong) && (
          <Ray
            from={setup.arrow === 'away' ? centre : out}
            to={setup.arrow === 'away' ? out : centre}
            color={rose}
            dashed
          />
        )}
        <Label x={80} y={25} size={16} fill={warm}>
          {'In · ' + incidence + '°'}
        </Label>
        <Label x={240} y={25} size={15} fill="#d4f2fb">
          Normal
        </Label>
        <Label
          x={393}
          y={25}
          size={16}
          fill={!tested || wrong ? '#ff95a5' : '#4ef4c0'}
        >
          {'Your ray · ' + angle + '°'}
        </Label>
        <Label x={240} y={251} size={14} fill="#fff">
          {tested && wrong
            ? 'Green shows the reflected ray'
            : 'Measure each angle from the normal'}
        </Label>
      </>
    );
  }

  if (mode === 'surfaces') {
    const panel = (
      x: number,
      label: string,
      kind: 'mirror' | 'brick' | 'wood',
      chosen: boolean,
    ) => (
      <g key={label}>
        {kind === 'brick' && <Bricks x={x} y={190} w={120} h={24} />}
        {kind === 'wood' && (
          <g>
            <rect x={x} y="190" width="120" height="24" fill="#c98f55" />
            <path
              d={`M${x} 202h120M${x + 4} 195q30 5 58 0t54 1M${x + 6} 208q26-4 50 0t58-1M${x + 44} 190v12M${x + 80} 202v12`}
              stroke="#8a5528"
              strokeWidth="1.5"
              fill="none"
            />
            <ellipse cx={x + 90} cy="196" rx="6" ry="2.6" fill="#8a5528" />
          </g>
        )}
        {kind === 'mirror' && (
          <g>
            <rect x={x} y="190" width="120" height="24" fill="#8d9aa6" />
            <rect x={x} y="190" width="120" height="10" fill="#cdeefb" />
            <path
              d={`M${x + 16} 198l8-6M${x + 26} 198l8-6M${x + 92} 198l8-6`}
              stroke="#fff"
              strokeWidth="2.5"
            />
          </g>
        )}
        <rect
          x={x}
          y="190"
          width="120"
          height="24"
          fill="none"
          stroke={chosen ? '#b54708' : ink}
          strokeWidth={chosen ? 4 : 1.5}
        />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Ray
              from={[x + 10 + i * 20, 70]}
              to={[x + 40 + i * 20, 190]}
              color={beam}
            />
            {tested && (
              <Ray
                from={[x + 40 + i * 20, 190]}
                to={
                  kind !== 'mirror'
                    ? [x + 11 + i * 50, 116 + i * 14]
                    : [x + 70 + i * 20, 70]
                }
                color="#b54708"
              />
            )}
          </g>
        ))}
        <Label x={x + 60} y={230} size={13}>
          {label}
        </Label>
      </g>
    );
    return (
      <>
        <Room look="library" floor={260} />
        <Label x={240} y={30} size={15}>
          {tested
            ? 'Parallel rays stay together on the mirror'
            : 'Which surface keeps the rays parallel?'}
        </Label>
        {panel(20, 'Mirror', 'mirror', setup.surface === 'mirror')}
        {panel(180, 'Brick wall', 'brick', setup.surface === 'brick')}
        {panel(340, 'Wooden board', 'wood', setup.surface === 'wood')}
      </>
    );
  }

  if (mode === 'visibility') {
    return (
      <>
        <rect width="240" height="260" fill="#cfe8f3" />
        <rect x="240" width="240" height="260" fill="#112041" />
        <circle cx="44" cy="71" r="25" fill="#ffc74d" />
        {list(5).map((i) => (
          <g key={i}>
            <path
              d={
                'M' + i * 93 + ' 200v-' + (i % 2 === 0 ? 69 : 105) + 'h74V200Z'
              }
              fill={i < 2 ? '#a1c9dd' : '#223653'}
            />
            <rect
              x={25 + i * 93}
              y="150"
              width="13"
              height="24"
              fill={i < 2 ? '#c8e3ef' : '#f6be62'}
            />
          </g>
        ))}
        <rect y="200" width="480" height="60" fill="#465673" />
        <path
          d="M0 220H480"
          stroke="#f4edce"
          strokeWidth="3"
          strokeDasharray="28 17"
        />
        {[false, true].map((night) => {
          const choice = String(night ? setup.night : setup.day),
            coat = dayCoat[choice];
          return (
            <g
              transform={'translate(' + (night ? 317 : 120) + ' 200)'}
              key={String(night)}
            >
              <path
                d="M-9 -42L-10 -5M8 -42L12 -6"
                stroke="#153351"
                strokeWidth="12"
              />
              <path
                d="M-20 -4H-6M7 -4H21"
                stroke="#8e4330"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M-14 -80L-30 -53M14 -80L30 -53"
                stroke={coat}
                strokeWidth="13"
                strokeLinecap="round"
              />
              <rect
                x="-20"
                y="-90"
                width="40"
                height="53"
                rx="12"
                fill={coat}
              />
              <circle cy="-108" r="20" fill="#b97551" />
              <path
                d="M-20 -106Q-27 -138 7 -130Q24 -126 21 -104Q8 -120 -20 -106"
                fill="#392231"
              />
              <circle cx="-12" cy="-130" r="11" fill="#392231" />
              {[-1, 1].map((i) => (
                <g key={i}>
                  <circle
                    cx={8 * i}
                    cy="-107"
                    r="7"
                    fill="#efd6bf"
                    stroke="#1b3049"
                    strokeWidth="2"
                  />
                  <circle cx={8 * i} cy="-107" r="2.5" fill={ink} />
                  <circle cx={31 * i} cy="-48" r="5" fill="#b97551" />
                </g>
              ))}
              <path
                d="M-5 -96q5 4 10 0"
                stroke={ink}
                fill="none"
                strokeWidth="2"
              />
              {choice === 'strip' && (
                <rect
                  x="-20"
                  y="-68"
                  width="40"
                  height="9"
                  fill={tested ? white : '#becbd4'}
                />
              )}
            </g>
          );
        })}
        <path d="M411 151L320 112V173Z" fill="#fbd36c" opacity=".22" />
        <path d="M404 179V144L430 136L447 112H480V179Z" fill="#3d7bca" />
        <path d="M443 134L455 118H479V134Z" fill="#add9ed" />
        <circle cx="442" cy="181" r="19" fill="#0d2038" />
        <circle cx="442" cy="181" r="10" fill="#aeb9c8" />
        <rect x="401" y="145" width="16" height="15" fill={white} />
        {tested && <Ray from={[404, 151]} to={[335, 133]} color={warm} />}
        {tested && setup.night === 'strip' && (
          <Ray from={[335, 140]} to={[404, 158]} color={white} />
        )}
        <Label x={120} y={30} size={16}>
          Day
        </Label>
        <Label x={360} y={30} size={16} fill="#fff">
          Night · headlights
        </Label>
        <Label x={240} y={248} size={13} fill="#fff">
          Model only · visibility depends on conditions
        </Label>
      </>
    );
  }

  if (mode === 'rescue') {
    const top = Number(setup.top);
    const bottom = Number(setup.bottom);
    const mirrorLine = (cx: number, cy: number, tilt: number) => {
      const rad = (tilt * Math.PI) / 180;
      return (
        <line
          x1={cx - Math.cos(rad) * 22}
          y1={cy + Math.sin(rad) * 22}
          x2={cx + Math.cos(rad) * 22}
          y2={cy - Math.sin(rad) * 22}
          stroke="#2f80c2"
          strokeWidth="6"
        />
      );
    };
    const ok1 = top === 45;
    const ok2 = ok1 && bottom === 45;
    const deflected = (y: number, deg: number): Pair => [
      282 + Math.cos(deg * rad) * 34,
      y - Math.sin(deg * rad) * 34,
    ];
    return (
      <>
        <Room look="library" floor={228} furnished={false} />
        <Bricks x={150} y={70} w={40} h={190} />
        <Label x={170} y={60} size={12}>
          Wall
        </Label>
        <g transform="translate(70 40)">
          <rect
            x="-19"
            y="-16"
            width="38"
            height="35"
            rx="8"
            fill="#ffc749"
            stroke={ink}
            strokeWidth="2"
          />
          <rect x="-14" y="-7" width="28" height="15" rx="5" fill={ink} />
          <path
            d="M-8 -16V-25H8V-16M-18 16H18M-5 -3V4M5 -3V4"
            stroke={ink}
            fill="none"
            strokeWidth="4"
          />
          <path
            d="M-5 -3V4M5 -3V4"
            stroke="#57e4ff"
            fill="none"
            strokeWidth="3"
          />
        </g>
        <Label x={70} y={80} size={12}>
          Sculpture
        </Label>
        <rect
          x="260"
          y="20"
          width="44"
          height="200"
          fill="none"
          stroke="#b07a43"
          strokeWidth="6"
        />
        {mirrorLine(282, 40, 180 - top)}
        {mirrorLine(282, 200, 180 - bottom)}
        <Eye x={400} y={200} />
        {tested && (
          <>
            <Ray from={[89, 40]} to={[282, 40]} color={beam} />
            {!ok1 && (
              <Ray from={[282, 40]} to={deflected(40, -2 * top)} color={rose} />
            )}
            {ok1 && !ok2 && (
              <Ray
                from={[282, 200]}
                to={deflected(200, 90 - 2 * bottom)}
                color={rose}
              />
            )}
            {ok1 && <Ray from={[282, 40]} to={[282, 200]} color={beam} />}
            {ok2 && <Ray from={[282, 200]} to={[378, 200]} color={beam} />}
          </>
        )}
      </>
    );
  }

  // The lake.
  const calm = setup.water === 'calm';
  const flipped = tested || setup.image === 'upside';
  return (
    <>
      <rect width="480" height="130" fill="#cfe8f3" />
      <circle cx="426" cy="30" r="15" fill="#ffd65c" />
      <path d="M0 130V92q60-34 130-8t140-10 120 4 90-10v62z" fill="#b5d6c0" />
      <path d="M0 130v-16q90-14 180-4t170-4 130 2v22z" fill="#8fc18f" />
      <rect
        y="130"
        width="480"
        height="130"
        fill={calm ? '#377799' : '#2f6f94'}
      />
      {/* Calm water also mirrors the hills behind the trees. */}
      {calm && flipped && (
        <path
          d="M0 130v38q60 34 130 8t140 10 120-4 90 10V130z"
          fill="#b5d6c0"
          opacity="0.18"
        />
      )}
      {[100, 240, 380].map((x) => (
        <g key={x}>
          {calm ? (
            <g
              transform={`translate(${x} ${flipped ? 130 : 240}) scale(1 ${flipped ? -1 : 1})`}
              opacity={flipped ? 0.6 : 0.35}
            >
              <LakeTree />
            </g>
          ) : (
            list(5).map((i) => (
              <path
                key={i}
                d={`M${x - 34 + (i % 2) * 12} ${146 + i * 17}q8-6 16 0t16 0 16 0`}
                fill="none"
                stroke={i === 0 ? '#6b4a32' : '#62b583'}
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.6"
              />
            ))
          )}
          <g transform={`translate(${x} 130)`}>
            <LakeTree />
          </g>
        </g>
      ))}
      <path d="M0 130h480" stroke="#4f8a57" strokeWidth="5" />
      <path
        d={
          calm
            ? 'M20 196h36M170 214h26M300 188h30M430 222h30'
            : 'M10 160q10-8 20 0t20 0 20 0M160 186q10-8 20 0t20 0M290 156q10-8 20 0t20 0M420 200q10-8 20 0t20 0M170 226q10-8 20 0t20 0'
        }
        fill="none"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.45"
      />
      <Label x={240} y={250} size={13} fill="#fff">
        {calm
          ? tested
            ? 'Calm water · reflected view'
            : 'Calm water · your prediction'
          : 'Windy, rippled water'}
      </Label>
    </>
  );
}

type Point = Solid['at'];
const bronze = '#eb9552',
  navy = '#183858',
  ice = '#a2eafb',
  warm = '#ffcd4f',
  white = '#fff8df';
const rose = '#f35870';
const lit = { glow: 0.6, castShadow: false };
const steel = { metal: true, rough: 0.24 };
function part(
  shape: Solid['shape'],
  at: Point,
  size: Point,
  color: string,
  extra: Partial<Solid> = {},
): Solid {
  return { shape, at, size, color, ...extra };
}
const block = (at: Point, size: Point, color: string, extra?: Partial<Solid>) =>
  part('box', at, size, color, extra);
const oval = (at: Point, size: Point, color: string, extra?: Partial<Solid>) =>
  part('sphere', at, size, color, extra);
const drum = (at: Point, size: Point, color: string, extra?: Partial<Solid>) =>
  part('cylinder', at, size, color, extra);
const ring = (at: Point, size: Point, color: string, extra?: Partial<Solid>) =>
  part('torus', at, size, color, extra);
const rad = Math.PI / 180;
const local = (pieces: Solid[], x: number, y: number, z = 0): Solid[] =>
  pieces.map((s) => ({ ...s, at: [s.at[0] + x, s.at[1] + y, s.at[2] + z] }));

// Both beam sections and their arrowheads use the same line in the exhibit's
// vertical plane. A wrong direction is a learner's prediction, not a light source.
function beamPath(a: Point, b: Point, color = warm, arrow = true): Solid[] {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx) / rad;
  const pieces = [
    block(
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]],
      [length, 0.025, 0.025],
      color,
      { ...lit, turn: [0, 0, angle] },
    ),
  ];
  if (arrow)
    pieces.push(
      part(
        'cone',
        [a[0] + dx * 0.63, a[1] + dy * 0.63, a[2]],
        [0.118, 0.164, 0.118],
        color,
        { ...lit, turn: [0, 0, angle - 90] },
      ),
    );
  return pieces;
}
const exhibitBase = (width = 4.8, depth = 1.35): Solid[] => [
  block([0, -0.1, 0], [width, 0.2, depth], navy),
  block([0, -0.08, depth / 2], [width - 0.14, 0.035, 0.026], bronze, steel),
  block([0, 0.008, 0], [width - 0.09, 0.03, depth - 0.08], '#35536c'),
];
const axle: Partial<Solid> = { turn: [0, 0, -90] };
const face: Partial<Solid> = { turn: [0, 90] };
// Rotate benches about the centre of the gallery. The shadow and
// tunnel stations face their screens towards the initial camera.
const view = (
  solids: Solid[],
  height = 1.1,
  distance = 4.5,
  bearing = 18,
): Model3D => ({
  solids: solids.map((s) => ({
    ...s,
    at: [
      Math.cos(bearing * rad) * s.at[0] + Math.sin(bearing * rad) * s.at[2],
      s.at[1],
      Math.cos(bearing * rad) * s.at[2] - Math.sin(bearing * rad) * s.at[0],
    ],
    turn: [(s.turn?.[0] ?? 0) + bearing, s.turn?.[1] ?? 0, s.turn?.[2] ?? 0],
  })),
  focus: [0, height, 0],
  distance,
  sky: '#0c1a37',
  horizon: '#345267',
  lighting: 'studio',
  shadowSpan: 4,
});
const lens = (x: number, y: number): Solid[] => [
  drum([x - 0.23, y, 0], [0.3, 0.35, 0.3], navy, axle),
  drum([x - 0.076, y, 0], [0.42, 0.17, 0.42], bronze, {
    ...axle,
    ...steel,
    taper: 0.81,
  }),
  oval([x, y, 0], [0.13, 0.29, 0.29], white, { glow: 1 }),
  block([x - 0.23, y / 2, 0], [0.095, y, 0.09], '#8eaec5', steel),
  drum([x - 0.23, 0.07, 0], [0.52, 0.1, 0.52], navy),
];

// A brass lantern robot, the museum's rescued sculpture.
function lumi(x: number, y: number): Solid[] {
  return local(
    [
      ring([0, 0.38, 0], [0.4, 0.056, 0.4], bronze, { ...face, ...steel }),
      drum([0, 0.27, 0], [0.67, 0.11, 0.67], navy, { taper: 0.63 }),
      drum([0, 0.02, 0], [0.58, 0.43, 0.58], warm, { glow: 0.84 }),
      drum([0, -0.24, 0], [0.68, 0.13, 0.68], navy, { taper: 0.88 }),
      block([0, 0.02, 0.266], [0.445, 0.21, 0.099], navy),
      ...[-1, 1].flatMap((i) => [
        oval([i * 0.1, 0.04, 0.32], [0.045, 0.078, 0.026], ice, lit),
        part('capsule', [i * 0.368, -0.12, 0], [0.09, 0.27, 0.09], bronze, {
          turn: [0, 0, 32 * i],
        }),
        oval([i * 0.15, -0.359, 0.06], [0.2, 0.12, 0.26], bronze, steel),
      ]),
    ],
    x,
    y,
  );
}
function eye(x: number, y: number): Solid[] {
  return local(
    [
      oval([0, 0, 0], [0.57, 0.37, 0.32], white),
      oval([-0.086, 0, 0.138], [0.215, 0.27, 0.068], '#187693'),
      oval([-0.093, 0, 0.17], [0.126, 0.17, 0.051], navy),
      oval([-0.126, 0.052, 0.194], [0.053, 0.053, 0.024], white, lit),
      block([-0.035, 0.241, 0], [0.4, 0.048, 0.05], navy, { turn: [0, 0, 8] }),
    ],
    x,
    y,
  );
}

// Distinct, palm-sized exhibits on the two grading shelves.
function object3D(id: string): Solid[] {
  switch (id) {
    case 'torch':
      return [
        drum([-0.093, 0.33, 0], [0.215, 0.59, 0.215], '#2476c5', axle),
        drum([0.19, 0.33, 0], [0.21, 0.21, 0.21], bronze, {
          ...axle,
          taper: 2,
          ...steel,
        }),
        oval([0.298, 0.33, 0], [0.06, 0.36, 0.36], white, { glow: 1 }),
        block([-0.11, 0.448, 0], [0.115, 0.04, 0.08], rose),
        block([-0.09, 0.103, 0], [0.245, 0.228, 0.18], navy),
        ...[-0.3, -0.228].map((x) =>
          drum([x, 0.33, 0], [0.234, 0.031, 0.234], navy, axle),
        ),
      ];
    case 'moon':
      return [
        oval([0, 0.365, 0], [0.66, 0.66, 0.66], '#dedbcf', { rough: 0.94 }),
        ...[
          [-0.16, 0.43, 0.27, 0.12],
          [0.05, 0.54, 0.27, 0.085],
          [0.12, 0.23, 0.267, 0.15],
          [-0.075, 0.149, 0.23, 0.06],
        ].map(([x, y, z, d]) => oval([x, y, z], [d, d, 0.043], '#9b9ea4')),
        ring([0, 0.046, 0], [0.346, 0.067, 0.346], bronze, steel),
      ];
    case 'mirror':
      return [
        block([0, 0.39, 0], [0.6, 0.62, 0.082], bronze, steel),
        block([0, 0.39, 0.043], [0.525, 0.546, 0.028], ice, { rough: 0.1 }),
        ...[-0.1, 0.025].map((x) =>
          block([x, 0.428, 0.064], [0.036, 0.37, 0.012], white, {
            turn: [0, 0, -32],
          }),
        ),
        block([0, 0.05, 0], [0.64, 0.1, 0.25], navy),
      ];
    case 'tv':
      return [
        block([0, 0.39, 0], [0.81, 0.51, 0.18], '#171e36'),
        block([0, 0.398, 0.094], [0.72, 0.413, 0.018], ice, lit),
        ...['#f8bf57', '#fa776a', '#5cd3bf', '#5d98ef'].map((c, i) =>
          block(
            [-0.238 + 0.158 * i, 0.395, 0.111],
            [0.154, 0.302, 0.012],
            c,
            lit,
          ),
        ),
        ...[-1, 1].map((i) =>
          block([i * 0.249, 0.102, 0], [0.083, 0.185, 0.12], navy, {
            turn: [0, 0, 20 * i],
          }),
        ),
      ];
    case 'flame':
      return [
        drum([0, 0.04, 0], [0.56, 0.08, 0.56], bronze, steel),
        drum([0, 0.223, 0], [0.333, 0.327, 0.333], white),
        block([0, 0.423, 0], [0.03, 0.11, 0.03], navy),
        oval([0, 0.532, 0], [0.19, 0.221, 0.19], '#f68b2b', lit),
        part('cone', [0, 0.661, 0], [0.172, 0.24, 0.172], '#ff9b32', {
          ...lit,
          turn: [0, 0, -12],
        }),
        oval([0, 0.537, 0.071], [0.101, 0.158, 0.064], '#fff579', { glow: 1 }),
      ];
    case 'diamond':
      return [
        part('cone', [0, 0.28, 0], [0.712, 0.485, 0.712], '#6cbbe4', {
          sides: 7,
          turn: [0, 180],
          rough: 0.14,
        }),
        drum([0, 0.61, 0], [0.712, 0.175, 0.712], ice, {
          sides: 7,
          taper: 0.54,
          rough: 0.1,
        }),
        drum([0, 0.058, 0], [0.42, 0.116, 0.42], navy),
      ];
    case 'bulb':
      return [
        drum([0, 0.1, 0], [0.268, 0.2, 0.268], navy, steel),
        ...list(3).map((i) =>
          ring([0, 0.057 + i * 0.057, 0], [0.322, 0.038, 0.322], bronze, steel),
        ),
        drum([0, 0.232, 0], [0.266, 0.14, 0.266], warm, {
          taper: 1.42,
          ...lit,
        }),
        oval([0, 0.48, 0], [0.565, 0.54, 0.565], '#fff398', { glow: 1 }),
      ];
    default:
      return [
        ring([0, 0.438, 0], [0.536, 0.068, 0.536], navy, face),
        oval([0, 0.26, 0], [0.63, 0.48, 0.555], '#c6d5e1', steel),
        drum([0, 0.475, 0], [0.402, 0.066, 0.402], bronze, {
          ...steel,
          taper: 0.73,
        }),
        oval([0, 0.542, 0], [0.102, 0.072, 0.102], navy),
        drum([0.325, 0.34, 0], [0.194, 0.35, 0.194], '#adbfca', {
          taper: 0.6,
          turn: [0, 0, -39],
          ...steel,
        }),
      ];
  }
}
function shelves(
  ordered: string[],
  setup: ModelProps['setup'],
  tested: boolean,
): Model3D {
  const solids: Solid[] = [];
  const twoRows = ordered.filter((id) => setup[id] === 'emits').length !== 2;
  for (const emits of [true, false]) {
    const centre = emits ? -1.17 : 1.17;
    const trim = emits ? warm : ice;
    const group = ordered.filter((id) => (setup[id] === 'emits') === emits);
    solids.push(
      block([centre, 1.07, -0.34], [2.27, twoRows ? 2.39 : 1.45, 0.12], navy),
      block([centre, twoRows ? 2.24 : 1.79, 0], [2.28, 0.07, 0.76], trim, lit),
    );
    for (const row of twoRows ? [0, 1] : [0.404]) {
      const y = row * 1.08;
      solids.push(
        block([centre, y, 0], [2.28, 0.114, 0.78], '#446988'),
        block([centre, y, 0.4], [2.21, 0.036, 0.035], trim, lit),
      );
    }
    group.forEach((id, i) => {
      const x = centre + ((i % 2) - 0.5) * 1.062;
      const y = twoRows ? (i < 2 ? 1.139 : 0.06) : 0.501;
      const objects = object3D(id);
      const enlarged: Solid[] = twoRows
        ? objects
        : objects.map((obj) => ({
            ...obj,
            at: [obj.at[0] * 1.2, obj.at[1] * 1.2, obj.at[2] * 1.2],
            size: [obj.size[0] * 1.2, obj.size[1] * 1.2, obj.size[2] * 1.2],
          }));
      solids.push(...local(enlarged, x, y, 0.036));
      if (tested)
        solids.push(
          block(
            [x, y - 0.057, 0.429],
            [0.416, 0.076, 0.024],
            EMITS.has(id) === emits ? '#42dbb1' : rose,
            lit,
          ),
        );
    });
  }
  return view(solids, 0.953, twoRows ? 4.76 : 4.46);
}

function walker(x: number, coat: string, tested: boolean): Solid[] {
  const colour = dayCoat[coat];
  const skin = '#b77851';
  return local(
    [
      oval([0, 1.4, 0], [0.478, 0.495, 0.46], skin),
      oval([0, 1.55, -0.05], [0.526, 0.328, 0.48], '#382532'),
      oval([-0.176, 1.672, -0.128], [0.249, 0.255, 0.257], '#382532'),
      part('capsule', [0, 0.886, 0], [0.548, 0.76, 0.396], colour),
      ...[-1, 1].flatMap((i) => [
        part('capsule', [i * 0.12, 0.326, 0], [0.155, 0.585, 0.17], navy, {
          turn: [0, 0, 3 * i],
        }),
        oval([i * 0.134, 0.087, 0.07], [0.21, 0.14, 0.31], '#964637'),
        oval([i * 0.092, 1.413, 0.202], [0.046, 0.065, 0.054], navy),
        ring([i * 0.098, 1.42, 0.215], [0.17, 0.02, 0.168], navy, face),
        part('capsule', [i * 0.303, 0.936, 0], [0.134, 0.492, 0.147], colour, {
          turn: [0, 0, 15 * i],
        }),
        oval([i * 0.375, 0.71, 0], [0.13, 0.154, 0.129], skin),
      ]),
      block([0, 1.319, 0.219], [0.099, 0.022, 0.02], white),
      drum([0, 1.176, 0], [0.421, 0.09, 0.36], bronze),
      ...(coat === 'strip'
        ? [
            drum(
              [0, 0.903, 0],
              [0.58, 0.107, 0.434],
              tested ? white : '#c0d9de',
              { glow: tested ? 0.9 : 0 },
            ),
          ]
        : []),
    ],
    x,
    0,
  );
}

function tree(x: number, scale: number, flip: boolean): Solid[] {
  const sign = flip ? -1 : 1;
  const solids = [
    drum(
      [x, 0.32 * scale * sign, 0],
      [0.105, 0.654 * scale, 0.105],
      flip ? '#516d7e' : '#814934',
    ),
  ];
  for (let i = 0; i < 3; i++) {
    const width = (0.82 - i * 0.147) * scale;
    solids.push(
      part(
        'cone',
        [x, (0.64 + i * 0.238) * scale * sign, 0],
        [width, 0.665 * scale, width],
        flip
          ? ['#276584', '#277998', '#338da0'][i]
          : ['#166e62', '#26947a', '#57ac6e'][i],
        { turn: [0, flip ? 180 : 0], sides: 7 },
      ),
    );
  }
  return solids;
}

/** The same equipment as the flat exhibit. Predictions use rose arrows,
 * measured light is gold and the mirror normal is marked in blue. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome),
    { mode, goal } = level;
  if (mode === 'sources') return shelves(items(goal.items), setup, tested);
  const solids = exhibitBase();
  if (mode === 'tunnel') {
    const h = 1,
      shifts = cardsOf(setup),
      stop = firstBlock(goal, setup);
    solids.push(...lens(-1.79, h));
    holesOf(goal).forEach((offset, i) => {
      const x = i - 1,
        y = h + (offset + shifts[i]) * 0.022;
      const bottom = y - 0.06,
        top = y + 0.06;
      solids.push(
        block([x, bottom / 2, 0], [0.058, bottom, 0.92], bronze),
        block([x, (top + 2) / 2, 0], [0.058, 2 - top, 0.92], bronze),
      );
      for (const side of [-1, 1])
        solids.push(block([x, y, side * 0.293], [0.058, 0.12, 0.334], bronze));
      solids.push(
        block([x, 0.086, 0], [0.28, 0.115, 1.05], navy),
        block([x, y, 0.47], [0.095, 0.032, 0.025], ice, lit),
        block([x, bottom - 0.012, 0], [0.065, 0.024, 0.27], white),
        block([x, top + 0.012, 0], [0.065, 0.024, 0.27], white),
      );
    });
    solids.push(
      block(
        [2.03, 1, 0],
        [0.05, 1.83, 1.18],
        tested && stop < 0 ? warm : white,
      ),
      block([2.03, 0.07, 0], [0.322, 0.11, 1.25], navy),
    );
    if (tested)
      solids.push(
        ...beamPath([-1.79, h, 0], [stop < 0 ? 2 : -1 + stop - 0.03, h, 0]),
      );
    return view(solids, 0.86, 4.87, 47);
  }
  if (mode === 'seeing') {
    const start = setup.start,
      path = setup.path;
    const lamp: Point = [-1.64, 1.72, 0],
      book: Point = [0, 0.49, 0],
      watcher: Point = [1.53, 1.52, 0];
    solids.push(
      ...lens(lamp[0], lamp[1]),
      ...eye(1.81, 1.52),
      block([1.82, 0.674, 0], [0.091, 1.32, 0.09], bronze, steel),
    );
    solids.push(
      block([0, 0.24, 0], [1.22, 0.36, 0.81], '#b34d26'),
      block([0, 0.27, 0.046], [1.137, 0.26, 0.803], white),
      block([0, 0.445, 0], [1.22, 0.075, 0.89], '#bf582e'),
      block([0.33, 0.48, 0.188], [0.112, 0.04, 0.634], warm),
    );
    if (!tested) {
      const p = start === 'lamp' ? lamp : start === 'book' ? book : watcher;
      solids.push(
        ring([p[0], p[1], 0.18], [0.547, 0.051, 0.547], ice, {
          ...face,
          ...lit,
        }),
      );
    }
    if (tested || path === 'lamp-book-eye')
      solids.push(...beamPath(lamp, book), ...beamPath(book, watcher));
    else if (path === 'eye-book') solids.push(...beamPath(watcher, book, rose));
    else solids.push(...beamPath(book, lamp, rose));
    return view(solids, 0.9);
  }
  if (mode === 'puppet') {
    // One scale on both axes, including the full 320 cm shadow at 50 cm.
    const factor = 0.008;
    const distance = Number(setup.distance),
      width = SCREEN * factor;
    const h = Number(goal.puppet) * factor,
      shadow = (h * SCREEN) / distance;
    const x0 = -width / 2,
      y = 1.4,
      puppet = x0 + factor * distance,
      screen = width / 2;
    const material = setup.material,
      ball = level.id === 'lk-shadows-review';
    const shade =
      material === 'clear' ? 0.89 : material === 'tracing' ? 0.56 : 0;
    const silhouette = (x: number, height: number, projected: boolean) => {
      const color = projected
        ? '#152137'
        : material === 'opaque'
          ? '#e26d3b'
          : material === 'tracing'
            ? '#f3e8d8'
            : ice;
      if (ball)
        solids.push(
          oval([x, y, 0], [0.025, height, height], color, { clear: shade }),
        );
      else {
        // Symmetric cat-shaped cardboard puppet and its enlarged silhouette.
        solids.push(
          oval(
            [x, y - height * 0.155, 0],
            [0.025, height * 0.69, height * 0.73],
            color,
            { clear: shade, castShadow: false },
          ),
        );
        for (const side of [-1, 1])
          solids.push(
            part(
              'cone',
              [x, y + height * 0.224, side * height * 0.197],
              [0.026, height * 0.552, height * 0.314],
              color,
              { clear: shade, castShadow: false },
            ),
          );
      }
    };
    solids.push(
      ...lens(x0, y),
      block([screen + 0.04, y, 0], [0.066, 2.75, 2.7], white),
      block([screen + 0.078, y, 0], [0.09, 2.847, 2.8], navy),
    );
    silhouette(puppet, h, false);
    if (material !== 'clear') silhouette(screen - 0.018, shadow, true);
    for (const side of [-1, 1])
      solids.push(
        ...beamPath(
          [x0, y, 0],
          [screen, y + (side * shadow) / 2, 0],
          warm,
          false,
        ),
      );
    return view(solids, 1.14, 6.01, 58);
  }
  if (mode === 'mirror') {
    const angle = Number(setup.angle),
      incoming = Number(goal.incidence);
    const contact: Point = [0, 0.28, 0];
    const point = (a: number): Point => [
      1.85 * Math.sin(a * rad),
      0.28 + 1.85 * Math.cos(a * rad),
      0,
    ];
    solids.push(
      block([0, 0.127, 0], [4.27, 0.198, 0.94], bronze, steel),
      block([0, 0.248, 0], [4.1, 0.064, 0.871], ice, { rough: 0.12 }),
    );
    for (let i = 0; i < 11; i++)
      solids.push(
        block([0, 0.38 + i * 0.18, -0.038], [0.028, 0.096, 0.025], ice, lit),
      );
    for (let i = -6; i <= 6; i++)
      solids.push(
        block(
          [
            1.95 * Math.sin(i * 15 * rad),
            0.28 + 1.95 * Math.cos(i * 15 * rad),
            -0.04,
          ],
          [0.035, 0.087, 0.045],
          white,
          { turn: [0, 0, -15 * i] },
        ),
      );
    const predicted = point((setup.side === 'opposite' ? 1 : -1) * angle);
    const wrong =
      setup.side !== 'opposite' || setup.arrow !== 'away' || angle !== incoming;
    solids.push(...beamPath(point(-incoming), contact, warm));
    if (tested) solids.push(...beamPath(contact, point(incoming), '#4ef4c0'));
    if (!tested || wrong) {
      const guess: Point = [predicted[0], predicted[1], 0.065],
        touch: Point = [0, 0.28, 0.065];
      solids.push(
        ...(setup.arrow === 'away'
          ? beamPath(touch, guess, rose)
          : beamPath(guess, touch, rose)),
      );
    }
    return view(solids, 0.982, 4.49, 25);
  }
  if (mode === 'surfaces') {
    for (const [j, choice] of ['mirror', 'brick', 'wood'].entries()) {
      const x = (j - 1) * 1.59;
      solids.push(
        block(
          [x, 0.166, 0],
          [1.493, 0.287, 1.034],
          choice === setup.surface ? warm : navy,
        ),
      );
      if (choice === 'mirror')
        solids.push(
          block([x, 0.372, 0], [1.45, 0.126, 1], ice, { rough: 0.12 }),
        );
      else if (choice === 'brick')
        for (let i = 0; i < 3; i++)
          for (let k = 0; k < 2; k++)
            solids.push(
              block(
                [x + (i - 1) * 0.481, 0.37, (k - 0.5) * 0.49],
                [0.461, 0.13, 0.478],
                (i + k) % 2 ? '#b75832' : '#da7f51',
              ),
            );
      else
        for (let i = 0; i < 5; i++)
          solids.push(
            block(
              [x + (i - 2) * 0.284, 0.37, 0],
              [0.27, 0.13, 0.98],
              i % 2 ? '#b67c4b' : '#d6a164',
            ),
          );
      for (let i = -1; i <= 1; i++) {
        const hit: Point = [x + i * 0.229, 0.435, 0];
        solids.push(...beamPath([hit[0] - 0.32, 1.926, 0], hit));
        if (!tested && choice === 'brick' && setup.brick === 'none') continue;
        const smooth =
          choice === 'mirror' && (tested || setup.rays === 'parallel');
        const out: Point = smooth
          ? [hit[0] + 0.32, 1.926, 0]
          : [hit[0] + i * 0.39 + 0.055, 1.35 + i * 0.18, 0];
        solids.push(...beamPath(hit, out, tested ? '#5bedd3' : rose));
      }
    }
    return view(solids, 0.9);
  }
  if (mode === 'visibility') {
    solids.push(
      block([-1.22, 1.05, -0.53], [2.42, 2.2, 0.094], '#9cc9df'),
      block([1.18, 1.05, -0.53], [2.42, 2.2, 0.094], '#151937'),
      oval([-1.952, 1.734, -0.442], [0.393, 0.393, 0.061], warm, lit),
    );
    for (let i = 0; i < 9; i++)
      solids.push(
        block([-2.1 + 0.521 * i, 0.031, 0.527], [0.25, 0.018, 0.045], white),
      );
    solids.push(
      ...walker(-1.13, String(setup.day), false),
      ...walker(0.59, String(setup.night), tested),
    );
    solids.push(
      block([1.985, 0.529, 0], [0.823, 0.54, 0.78], '#3055a1'),
      block([2.153, 0.915, 0], [0.485, 0.28, 0.652], '#8aaec0', { rough: 0.1 }),
      drum([1.77, 0.271, 0.384], [0.419, 0.12, 0.419], navy, face),
      drum([1.77, 0.271, 0.456], [0.188, 0.026, 0.188], bronze, face),
      block([1.531, 0.731, 0.268], [0.121, 0.2, 0.227], white, lit),
    );
    if (tested) {
      solids.push(
        ...beamPath([1.506, 0.731, 0.25], [0.863, 0.903, 0.25], warm),
      );
      if (setup.night === 'strip')
        solids.push(
          ...beamPath([0.856, 0.942, 0.25], [1.673, 0.791, 0.25], white),
        );
    }
    return view(solids, 0.905, 4.59);
  }
  if (mode === 'rescue') {
    const top = Number(setup.top),
      bottom = Number(setup.bottom),
      x = 0.4;
    const topY = 2.06,
      lowY = 0.396;
    solids.push(
      ...lumi(-1.935, topY),
      block([-1.94, 0.815, 0], [0.526, 1.63, 0.526], navy),
      ...eye(1.895, lowY),
    );
    for (let row = 0; row < 6; row++)
      for (let j = 0; j < 2; j++)
        solids.push(
          block(
            [-0.803 + j * 0.233, 0.15 + row * 0.263, 0],
            [0.219, 0.246, 0.94],
            (row + j) % 2 ? '#b06e4f' : '#8b5941',
          ),
        );
    for (const side of [-1, 1])
      solids.push(
        block([x + side * 0.304, 1.23, 0], [0.062, 1.23, 0.596], '#3f657a', {
          clear: 0.28,
        }),
      );
    for (const [y, angle] of [
      [topY, top],
      [lowY, bottom],
    ]) {
      solids.push(
        block([x, y, 0], [0.766, 0.051, 0.597], ice, {
          turn: [0, 0, -angle],
          rough: 0.09,
        }),
        drum([x, y, -0.344], [0.629, 0.065, 0.629], navy, face),
        drum([x, y, 0.322], [0.127, 0.057, 0.127], bronze, {
          ...face,
          ...steel,
        }),
      );
    }
    if (tested) {
      const upper: Point = [x, topY, 0],
        lower: Point = [x, lowY, 0];
      const wrongRay = (p: Point, a: number) =>
        beamPath(
          p,
          [x + 0.449 * Math.cos(a * rad), p[1] + 0.449 * Math.sin(a * rad), 0],
          rose,
        );
      solids.push(...beamPath([-1.626, topY, 0], upper));
      if (top === 45) {
        solids.push(...beamPath(upper, lower));
        solids.push(
          ...(bottom === 45
            ? beamPath(lower, [1.629, lowY, 0])
            : wrongRay(lower, 90 - 2 * bottom)),
        );
      } else solids.push(...wrongRay(upper, -2 * top));
    }
    return view(solids, 1.128, 4.93);
  }
  // The reflection is a virtual image beneath the water plane. Ripples
  // break it into shifting bands rather than changing the real trees.
  const calm = setup.water === 'calm';
  const lake: Solid[] = [
    block([0, -0.032, -0.43], [4.65, 0.111, 0.71], '#4c866a'),
    block([0, -0.01, 0.91], [4.94, 0.021, 2.16], '#4bacce', {
      clear: 0.6,
      rough: 0.12,
    }),
  ];
  for (const [x, h] of [
    [-1.56, 0.84],
    [-0.62, 1.05],
    [0.313, 0.737],
    [1.17, 0.945],
    [1.911, 0.66],
  ]) {
    lake.push(...tree(x, h, false));
    if (calm) {
      const reflected = tree(x, h, true);
      if (tested || setup.image === 'upside') lake.push(...reflected);
      else
        lake.push(
          ...reflected.map((s): Solid => ({
            ...s,
            at: [x, -1.45 * h - s.at[1], 0],
            turn: [0, 0],
          })),
        );
    } else
      for (let j = 0; j < 7; j++)
        lake.push(
          block(
            [x + Math.sin(j) * 0.123, -h * (0.24 + j * 0.141), 0.083],
            [0.255 + (j % 4) * 0.076, 0.074, 0.04],
            j % 2 ? '#2a799d' : '#499baa',
          ),
        );
  }
  for (let i = 0; i < (calm ? 6 : 16); i++)
    lake.push(
      block(
        [((i * 37) % 43) / 10 - 2.15, 0.022, 0.212 + ((i * 11) % 19) * 0.085],
        [0.24 + (i % 4) * 0.073, 0.019, 0.036],
        ice,
        { clear: 0.3 },
      ),
    );
  return { ...view(lake, 0, 5.33), sky: '#85beda', horizon: '#f7e9c7' };
}
