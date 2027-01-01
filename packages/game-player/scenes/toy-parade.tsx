import type { CSSProperties, ReactNode } from 'react';
import { items } from '@studytomy/game-engine/level';
import {
  MOVE_NAMES,
  PINS_AT,
  SPINNER,
  TOYS,
  TOY_MOVES,
  rollDistance,
  spin,
  stoneEffort,
} from '@studytomy/game-engine/toy-parade';
import { place, stick, type V3 } from './grade7-props';
import type { Model3D, Solid } from '../three-d/model';
import {
  Arrow,
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const stage = '#fdf3e1';
const floor = '#e9c891';
const colours: Readonly<Record<string, string>> = {
  red: '#e63946',
  yellow: '#ffd166',
  blue: '#3a7bd5',
};

function Stage({ children }: { children?: ReactNode }) {
  return (
    <>
      <rect width="480" height="260" fill={stage} />
      {/* A painted backdrop: the parade town behind the stage. */}
      <circle cx="396" cy="92" r="54" fill="#fbe3b0" />
      <path d="M0 176q56-46 128-18t118-14 116 8 118-16v64H0z" fill="#dcebc9" />
      <path
        d="M22 200v-34l14-14 14 14v34M58 200v-48h30v48M96 200v-28l16-16 16 16v28M352 200v-42h28v42M388 200v-28l15-15 15 15v28M426 200v-52l13-18 13 18v52"
        fill="#f0dcb6"
      />
      <path d="M0 194H480V200H0z" fill="#c99a5b" />
      <rect y="200" width="480" height="60" fill={floor} />
      <path d="M0 0h480v18q-60 14-120 0t-120 0t-120 0t-120 0z" fill="#b5374a" />
      {list(12).map((i) => (
        <g key={i}>
          <circle cx={20 + i * 40} cy="10" r="4.2" fill="#ffe69d" />
          <path
            d={`M${20 + i * 40} 200l${i * 5 - 26} 60`}
            stroke="#ab7043"
            opacity=".44"
          />
        </g>
      ))}
      <style>{`@media(prefers-reduced-motion:no-preference) {
      @keyframes toyRunner {from {transform:translateX(var(--travel))} to {transform:translateX(0)}}
      @keyframes toyRight {from {transform:translateX(-8px)} to {transform:translateX(6px)}}
      @keyframes toyDown {from {transform:translateY(-9px)} to {transform:translateY(11px)}}
      @keyframes toyRound {from {transform:rotate(-360deg)} to {transform:rotate(0deg)}}
      @keyframes toySwing {0%,100%{transform:rotate(0)}25%{transform:rotate(-21deg)}75%{transform:rotate(21deg)}}
      @keyframes toyCurve {0%{transform:translate(-14px,-10px)}50%{transform:translate(0,-18px)}100%{transform:translate(10px,13px)}}
      .toy-move {animation-duration:1.25s; animation-iteration-count:1;animation-timing-function:ease-in-out}
      .toy-slide {animation:toyRunner 1.23s linear}
      }`}</style>
      {children}
    </>
  );
}

/** The two performers wear matching jackets and contrasting caps. */
function Person({
  x,
  y,
  color,
  label,
  running = false,
  scale = 1,
}: {
  x: number;
  y: number;
  color: string;
  label?: string;
  running?: boolean;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cy="9" rx="19" ry="3" fill="#8d6e42" opacity=".3" />
      {[-1, 1].map((k) => (
        <g key={k}>
          <path
            d={`M${6 * k}-14L${k * (running ? 15 : 8)} 6`}
            stroke={ink}
            strokeWidth="7"
          />
          <rect
            x={k * (running ? 15 : 8) - 5}
            y="4"
            rx="3"
            width="13"
            height="6"
            fill={color}
            stroke={ink}
            strokeWidth="1.5"
          />
          <path d={`M${9 * k}-40L${k * 17}-34`} stroke={ink} strokeWidth="9" />
          <circle
            cx={k * 18}
            cy="-34"
            r="5.5"
            fill="#d4986d"
            stroke={ink}
            strokeWidth="1.5"
          />
        </g>
      ))}
      <rect
        x="-13"
        y="-47"
        width="26"
        height="38"
        rx="8"
        fill={color}
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M-12-20H12M0-44V-11" stroke="#f7dbab" strokeWidth="2" />
      <circle cy="-59" r="15" fill="#d6996c" stroke={ink} strokeWidth="2" />
      <path
        d="M-15-55Q-20-78 0-74Q17-73 16-63Q3-60-4-65Q-8-56-15-55"
        fill="#412833"
      />
      <path
        d="M-16-67Q-8-81 8-73L19-66Z"
        fill={color}
        stroke={ink}
        strokeWidth="1.4"
      />
      <path d="M-5-53q6 5 11 0" stroke={ink} strokeWidth="1.6" fill="none" />
      {[-4, 7].map((x) => (
        <circle key={x} cx={x} cy="-59" r="2" fill={ink} />
      ))}
      {label && (
        <Label x={0} y={-82} size={14}>
          {label}
        </Label>
      )}
    </g>
  );
}

const animalColours = { walk: '#9295a8', fly: '#3a7bd5', jump: '#c98b5e' };
type AnimalId = keyof typeof animalColours;
function Animal({ id }: { id: AnimalId }) {
  return (
    <g
      fill={animalColours[id]}
      stroke={ink}
      strokeWidth="1.65"
      strokeLinejoin="round"
    >
      {id === 'walk' ? (
        <>
          <path d="M-9 2Q-24-3-17-11" fill="none" strokeWidth="3" />
          <ellipse cy="3" rx="12" ry="7" />
          <path d="M3-5V-14L10-10 16-14 17-5Q16 5 10 4Q2 4 3-5ZM-8 8v5M8 8v5" />
          <circle cx="12" cy="-5" r="1" fill={ink} />
        </>
      ) : id === 'fly' ? (
        <>
          <path d="M-6 2L-15-10Q1-14 5 0M-10 1L-18-3-16 7Z" />
          <ellipse cy="3" rx="12" ry="7" />
          <circle cx="10" cy="-2" r="6" />
          <path d="M-2 4L-13 14Q4 17 6 5M16-3L21 0 16 1Z" />
          <circle cx="11" cy="-3" r="1" fill={ink} />
        </>
      ) : (
        <>
          <path d="M-3 4L-21 10L-6 8Q1 14 9 4L12-4Q23-3 18-8L12-10 9-18 7-11 3-17 4-7Z" />
          <path
            d="M-2 0Q-11 8-2 10L-7 15H5M8-1L16 3M-18 15h-5M-18-2h-5"
            fill="none"
          />
          <circle cx="12" cy="-8" r="1" fill={ink} />
        </>
      )}
    </g>
  );
}
function Toy({ id, x, y }: { id: string; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {id === 'top' && (
        <g stroke={ink} strokeWidth="2" strokeLinejoin="round">
          <path d="M-3-22h6v9h-6z" fill="#8a5a2b" />
          <path d="M-18-9Q0-18 18-9L14 0H-14z" fill="#ffd166" />
          <path d="M-14 0H14L2 17h-4z" fill="#e63946" />
          <path d="M-9 7H9" stroke="#fff" />
        </g>
      )}
      {id === 'car' && (
        <g stroke={ink} strokeWidth="2" strokeLinejoin="round">
          <path
            d="M-22 4V-5Q-21-9-14-9L-8-18H8L15-9Q22-8 22-2V4z"
            fill="#3a7bd5"
          />
          <path d="M-9-9l4-6h4v6zM3-9v-6h4l4 6z" fill="#dff1fb" />
          {[-12, 12].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="6" r="6" fill={ink} />
              <circle cx={cx} cy="6" r="2" fill="#fff" stroke="none" />
            </g>
          ))}
        </g>
      )}
      {id === 'parachute' && (
        <g strokeLinejoin="round">
          <path
            d="M-22-6L-3 10M-7-6L-1 10M7-6L1 10M22-6L3 10"
            stroke={ink}
            strokeWidth="1.4"
          />
          <path
            d="M-22-6a22 19 0 0 1 44 0q-7-5-15 0-7-5-14 0-8-5-15 0z"
            fill="#2a9d8f"
            stroke={ink}
            strokeWidth="2"
          />
          <path d="M-7-6Q-7-18 0-25Q7-18 7-6Q0-10-7-6z" fill="#fff0d6" />
          <rect
            x="-6"
            y="10"
            width="12"
            height="10"
            rx="2"
            fill="#f4a261"
            stroke={ink}
            strokeWidth="1.6"
          />
        </g>
      )}
      {id === 'horse' && (
        <g stroke={ink} strokeWidth="2" strokeLinejoin="round">
          <path
            d="M-23 9Q0 23 23 9"
            stroke="#c23b45"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M-13-2l-3 15M10-2l4 15" stroke="#8a5a2b" strokeWidth="5" />
          <path
            d="M-16-7Q-15-13-6-12H4L7-22L10-27 13-23Q22-19 21-14L15-14Q14-2 8 0H-10Q-17 0-16-7z"
            fill="#d59a63"
          />
          <path
            d="M4-12L6-22L10-27M-16-8Q-23-6-22 2"
            stroke="#6b4124"
            strokeWidth="4"
            fill="none"
          />
          <path d="M-7-12H3V-5Q-2-2-7-5z" fill="#3a7bd5" />
          <circle cx="14" cy="-18" r="1.4" fill={ink} stroke="none" />
        </g>
      )}
      {id === 'boat' && (
        <g strokeLinejoin="round">
          {/* A fairground boat hangs from a frame and swings under it. */}
          <path
            d="M0-26L-16-4M0-26L16-4"
            stroke={ink}
            strokeWidth="2"
            fill="none"
          />
          <circle cy="-26" r="3" fill={ink} />
          <path
            d="M-23-9Q-19-4-16-4H16Q19-4 23-9Q21 10 8 11H-8Q-21 10-23-9z"
            fill="#e8772e"
            stroke={ink}
            strokeWidth="2"
          />
          <path d="M-18 2H18" stroke="#ffe0a8" strokeWidth="2.5" />
        </g>
      )}
      {id === 'spring' && (
        <>
          <path
            d="M-24-10H-8V2H8V14H24V20H-24z"
            fill="#d9b27c"
            stroke="#8a5a2b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <g fill="none" stroke="#6f7f8d" strokeWidth="2">
            {list(6).map((i) => (
              <ellipse
                key={i}
                cx={-16 + i * 3.4}
                cy={-14 - Math.sin((i / 5) * Math.PI) * 9}
                rx="7"
                ry="3"
                transform={`rotate(${i * 26} ${-16 + i * 3.4} ${-14 - Math.sin((i / 5) * Math.PI) * 9})`}
              />
            ))}
          </g>
        </>
      )}
    </g>
  );
}

/** Where each move arrow points, relative to the toy. */
const arrowFor: Readonly<Record<string, [[number, number], [number, number]]>> =
  {
    right: [
      [-20, 0],
      [24, 0],
    ],
    down: [
      [0, -16],
      [0, 24],
    ],
    curve: [
      [-18, -12],
      [22, 18],
    ],
  };

function MoveArrow({ move, x, y }: { move: string; x: number; y: number }) {
  if (move === 'curve')
    return (
      <g
        transform={`translate(${x} ${y})`}
        fill="none"
        stroke="#d96124"
        strokeWidth="4"
        strokeLinecap="round"
      >
        <path d="M-19-8Q14-28 19 17M10 11L19 19L24 9" />
      </g>
    );
  if (move === 'round')
    return (
      <path
        d={`M${x - 14} ${y}a14 10 0 1 1 14 10l6 -5m-6 5l6 5`}
        stroke="#e8772e"
        strokeWidth="4"
        fill="none"
      />
    );
  if (move === 'rock')
    return (
      <g>
        <Arrow from={[x, y]} to={[x - 22, y]} color="#e8772e" />
        <Arrow from={[x, y]} to={[x + 22, y]} color="#e8772e" />
      </g>
    );
  const [from, to] = arrowFor[move] ?? arrowFor.right;
  return (
    <Arrow
      from={[x + from[0], y + from[1]]}
      to={[x + to[0], y + to[1]]}
      color="#e8772e"
    />
  );
}

function Crate({ x }: { x: number }) {
  return (
    <g>
      <rect
        x={x - 40}
        y="140"
        width="80"
        height="56"
        rx="6"
        fill="#c98b5e"
        stroke={ink}
        strokeWidth="3"
      />
      <path
        d={`M${x - 40} 140l80 56M${x + 40} 140l-80 56`}
        stroke="#8a5a2b"
        strokeWidth="3"
      />
      <circle cx={x - 24} cy="200" r="7" fill={ink} />
      <circle cx={x + 24} cy="200" r="7" fill={ink} />
    </g>
  );
}

function Spinner({
  pointer,
  cx = 240,
  cy = 120,
  r = 80,
}: {
  pointer: number;
  cx?: number;
  cy?: number;
  r?: number;
}) {
  return (
    <g>
      {SPINNER.map((colour, i) => {
        const a0 = ((i * 60 - 30 - 90) * Math.PI) / 180;
        const a1 = ((i * 60 + 30 - 90) * Math.PI) / 180;
        return (
          <path
            key={i}
            d={`M${cx} ${cy}L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}A${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}z`}
            fill={colours[colour]}
            stroke={ink}
            strokeWidth="2"
          />
        );
      })}
      <g transform={`rotate(${pointer * 60} ${cx} ${cy})`}>
        <line
          x1={cx}
          y1={cy + 20}
          x2={cx}
          y2={cy - r + 14}
          stroke={ink}
          strokeWidth="6"
        />
        <path
          d={`M${cx - 10} ${cy - r + 20}L${cx} ${cy - r + 2}L${cx + 10} ${cy - r + 20}z`}
          fill={ink}
        />
        <circle cx={cx} cy={cy + 22} r="8" fill={ink} />
      </g>
      <circle cx={cx} cy={cy} r="6" fill="#fff" stroke={ink} strokeWidth="2" />
    </g>
  );
}

export function Scene({
  level,
  setup,
  outcome,
  inspection,
  onInspect,
  runs,
}: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'race') {
    return (
      <Stage>
        {list(2).map((row) => (
          <g key={row}>
            {/* Keep the lane names outside both performers' paths. */}
            <Label x={41} y={row ? 181 : 101}>
              {row ? 'Runner' : 'Walker'}
            </Label>
            <rect
              x="17"
              y={row ? 189 : 109}
              width="48"
              height="5"
              rx="2.5"
              fill={row ? '#e8772e' : '#3a7bd5'}
            />
            {list(6).map((i) => (
              <rect
                key={i}
                x={90 + i * 54}
                y={row ? 196 : 116}
                width="52"
                height="18"
                fill={i % 2 ? '#f3e2bf' : '#e3cb98'}
                stroke="#b08d57"
              />
            ))}
            <line
              x1="422"
              y1={row ? 150 : 70}
              x2="422"
              y2={row ? 214 : 134}
              stroke={ink}
              strokeWidth="3"
            />
            <path
              d={`M422 ${row ? 150 : 70}h24l-6 8l6 8h-24z`}
              fill="#e63946"
            />
          </g>
        ))}
        {/* After three beats the runner is at the flag and the walker is halfway. */}
        <g
          className={tested ? 'toy-slide' : undefined}
          style={{ '--travel': '-150px' } as CSSProperties}
        >
          <Person x={tested ? 250 : 100} y={124} color="#3a7bd5" scale={0.8} />
        </g>
        <g
          className={tested ? 'toy-slide' : undefined}
          style={{ '--travel': '-300px' } as CSSProperties}
        >
          <Person
            x={tested ? 400 : 100}
            y={204}
            color="#e8772e"
            running
            scale={0.8}
          />
        </g>
        {tested && (
          <Label x={240} y={248} size={14}>
            After 3 beats
          </Label>
        )}
      </Stage>
    );
  }

  if (mode === 'bowl') {
    const push = String(setup.push ?? 'small');
    const stopAt = tested ? rollDistance(push) : 0;
    const space = 50;
    return (
      <Stage>
        <rect
          x="8"
          y="148"
          width="464"
          height="56"
          fill="#f3e2bf"
          stroke="#b08d57"
          strokeWidth="2"
        />
        <path
          d="M8 162H472M8 176H472M8 190H472"
          stroke="#dcc391"
          strokeWidth="1.5"
        />
        {list(PINS_AT + 1).map((i) => (
          <line
            key={i}
            x1={50 + i * space}
            y1="204"
            x2={50 + i * space}
            y2="212"
            stroke={ink}
            strokeWidth="2"
          />
        ))}
        {/* Ten pins in a triangle, one in front and four at the back. */}
        {list(4)
          .flatMap((row) =>
            list(row + 1).map((n) => ({
              row,
              x: 55 + PINS_AT * space + 12 + row * 22,
              y: 178 + (n - row / 2) * 15,
            })),
          )
          .sort((a, b) => a.y - b.y)
          .map(({ x, y }, i) => {
            const fallen = tested && stopAt >= PINS_AT && i % 3 !== 1;
            return (
              <g
                key={`${x},${y}`}
                data-part="pin"
                transform={`translate(${x} ${y})${fallen ? ' rotate(72)' : ''}`}
                stroke={ink}
                strokeWidth="1.5"
              >
                <path
                  d="M-3 0Q-8-10-3-18Q-6-28 0-28T3-18Q8-10 3 0z"
                  fill="#fff"
                />
                <path d="M-3-19H3" stroke="#d13b45" strokeWidth="2.5" />
              </g>
            );
          })}
        <Person x={24} y={190} color="#2a9d8f" scale={0.8} />
        <g transform={`translate(${50 + stopAt * space} 170)`}>
          <ellipse cy="15" rx="12" ry="3" fill="#8d6e42" opacity=".35" />
          <circle r="14" fill="#3a7bd5" stroke={ink} strokeWidth="2" />
          <path
            d="M-9-5Q-5-11 1-11"
            stroke="#a9cbf5"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M3-5v.1M8-3v.1M4 1v.1"
            stroke={ink}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>
        {!tested && (
          <Arrow
            from={[60, 170]}
            to={[push === 'big' ? 130 : 90, 170]}
            color="#e8772e"
          />
        )}
        <Label x={240} y={60}>
          {push === 'big' ? 'Big push' : 'Very small push'}
        </Label>
      </Stage>
    );
  }

  if (mode === 'tally') {
    const counts = Object.keys(animalColours) as AnimalId[];
    const animals = counts.flatMap((key) =>
      list(Number(goal[key])).map(() => key),
    );
    return (
      <Stage>
        {animals.map((id, i) => {
          const slot = (i * 7) % 20,
            mark = 'animal' + i;
          return (
            <g
              key={i}
              transform={`translate(${38 + (slot % 5) * 57} ${54 + Math.floor(slot / 5) * 52})`}
              style={{ cursor: 'pointer' }}
              onClick={() => onInspect?.(mark, inspection?.[mark] ? 0 : 1)}
            >
              <circle
                r="23"
                fill={inspection?.[mark] ? '#92d9ae' : '#ffffff'}
                stroke={inspection?.[mark] ? '#236844' : '#eed8b5'}
                strokeWidth="2"
              />
              <Animal id={id} />
              {inspection?.[mark] === 1 && (
                <path
                  d="M9 13l6 6 10-14"
                  stroke="#12492b"
                  strokeWidth="4"
                  fill="none"
                />
              )}
            </g>
          );
        })}
        <rect
          x="303"
          y="30"
          width="171"
          height="190"
          rx="10"
          fill="#fff"
          stroke={ink}
          strokeWidth="2"
        />
        {counts.map((key, row) => {
          const n = Number(setup[key] ?? 0);
          return (
            <g key={key} transform={`translate(322 ${62 + row * 50})`}>
              <g transform="scale(.73)">
                <Animal id={key} />
              </g>
              {list(n).map((i) =>
                (i + 1) % 5 === 0 ? (
                  <line
                    key={i}
                    x1={14 + Math.floor(i / 5) * 40}
                    y1="10"
                    x2={14 + Math.floor(i / 5) * 40 + 32}
                    y2="-10"
                    stroke={ink}
                    strokeWidth="2.5"
                  />
                ) : (
                  <line
                    key={i}
                    x1={20 + Math.floor(i / 5) * 40 + (i % 5) * 7}
                    y1="-10"
                    x2={20 + Math.floor(i / 5) * 40 + (i % 5) * 7}
                    y2="10"
                    stroke={ink}
                    strokeWidth="2.5"
                  />
                ),
              )}
            </g>
          );
        })}
        <Label x={390} y={205} size={15}>
          {`Altogether: ${setup.total ?? 0}`}
        </Label>
      </Stage>
    );
  }

  if (mode === 'arrows') {
    const toys = ['top', ...items(goal.toys)];
    return (
      <Stage>
        {toys.map((id, i) => {
          const x = 50 + i * 76;
          const move = id === 'top' ? 'round' : String(setup[id] ?? '');
          const right = id !== 'top' && tested && setup[id] === TOY_MOVES[id];
          return (
            <g key={id}>
              <rect
                x={x - 34}
                y="60"
                width="68"
                height="130"
                rx="10"
                fill="#fff"
                stroke={right ? '#2a9d8f' : '#d5c4a1'}
                strokeWidth="3"
              />
              <g transform={`translate(${x} 101)`}>
                <g
                  key={runs}
                  className="toy-move"
                  style={{
                    animationName: (
                      {
                        car: 'toyRight',
                        parachute: 'toyDown',
                        top: 'toyRound',
                        horse: 'toySwing',
                        boat: 'toySwing',
                        spring: 'toyCurve',
                      } as Record<string, string>
                    )[id],
                  }}
                >
                  <Toy id={id} x={0} y={0} />
                  <circle
                    cx="6"
                    cy="-4"
                    r="4"
                    fill="#ffd257"
                    stroke={ink}
                    strokeWidth="1.5"
                  />
                </g>
              </g>
              {move && <MoveArrow move={move} x={x} y={150} />}
              <Lines
                x={x}
                y={212}
                text={id === 'top' ? 'Spinning top' : TOYS[id]}
                size={11}
                width={12}
              />
            </g>
          );
        })}
        <Label x={240} y={40} size={15}>
          {MOVE_NAMES.round + ' for the top'}
        </Label>
      </Stage>
    );
  }

  if (mode === 'yard') {
    const left = goal.dir === 'left';
    const moved = tested && setup.dir === goal.dir ? (left ? -50 : 50) : 0;
    const cx = 240 + moved;
    return (
      <Stage>
        <Crate x={cx} />
        {/* The rope worker always stands back from the crate; the pusher touches it. */}
        <Person
          x={left ? 90 + moved : cx - 58}
          y={196}
          color="#3a7bd5"
          label="A"
        />
        <Person
          x={left ? cx + 58 : 390 + moved}
          y={196}
          color="#e8772e"
          label="B"
        />
        {left ? (
          <>
            <line
              x1={104 + moved}
              y1="160"
              x2={cx - 40}
              y2="166"
              stroke="#8a5a2b"
              strokeWidth="4"
            />
            <rect x={cx + 40} y="150" width="8" height="18" fill="#c98b5e" />
          </>
        ) : (
          <>
            <rect x={cx - 48} y="150" width="8" height="18" fill="#c98b5e" />
            <line
              x1={cx + 40}
              y1="166"
              x2={376 + moved}
              y2="160"
              stroke="#8a5a2b"
              strokeWidth="4"
            />
          </>
        )}
        {tested && (
          <Arrow
            from={[cx, 88]}
            to={[
              cx +
                (setup.dir === 'right' ? 50 : setup.dir === 'left' ? -50 : 0),
              setup.dir === 'up' ? 48 : setup.dir === 'down' ? 112 : 88,
            ]}
            color="#e8772e"
          />
        )}
      </Stage>
    );
  }

  if (mode === 'stone') {
    const effort = stoneEffort(String(setup.a), String(setup.b));
    const shift = tested ? effort * 25 : 0;
    const x = 240 + shift;
    const helper = (
      side: unknown,
      slot: number,
      color: string,
      label: string,
    ) => {
      const onLeft = side === 'left';
      const px = onLeft ? x - 70 - slot * 34 : x + 70 + slot * 34;
      return (
        <g key={label}>
          <Person x={px} y={196} color={color} label={label} scale={0.85} />
          <Arrow
            from={[px + (onLeft ? -13 : 13), 98]}
            to={[px + (onLeft ? 13 : -13), 98]}
            color="#e8772e"
          />
        </g>
      );
    };
    const aLeft = setup.a === 'left';
    const bLeft = setup.b === 'left';
    return (
      <Stage>
        <g transform={`translate(${x} 200)`} strokeLinejoin="round">
          <ellipse cy="2" rx="48" ry="5" fill="#8d6e42" opacity=".35" />
          <path
            d="M-44-2L-45-24L-33-46L-9-59L18-57L37-42L45-20L42-2z"
            fill="#9b9ba3"
            stroke={ink}
            strokeWidth="3"
          />
          <path d="M-43-24L-33-45L-9-58L18-56L4-40L-18-36z" fill="#c0c0c8" />
          <path d="M43-20L36-41L18-56L4-40L16-20L40-4z" fill="#7f7f89" />
          <path
            d="M-18-36L-24-4M4-40L16-20L12-3M-30-20l6 4M24-30l7 6"
            stroke="#64646e"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M-44-3q8-10 16-4t14 0z"
            fill="#86b26a"
            stroke="#5d8a44"
            strokeWidth="1.5"
          />
        </g>
        {helper(setup.a, 0, '#3a7bd5', '1')}
        {helper(setup.b, aLeft === bLeft ? 1 : 0, '#e8772e', '2')}
        <Label x={240} y={60}>
          {effort === 0
            ? 'Equal and opposite pushes'
            : effort > 0
              ? 'Both push right'
              : 'Both push left'}
        </Label>
      </Stage>
    );
  }

  if (mode === 'trolley') {
    const right = goal.dir === 'right';
    const turn = setup.wheel === 'clockwise' ? 90 : -90;
    const hamster =
      setup.hamster === 'faster' ? 2 : setup.hamster === 'slower' ? 0.5 : 0;
    return (
      <Stage>
        <rect
          x="120"
          y="120"
          width="140"
          height="56"
          rx="8"
          fill="#9aa5b1"
          stroke={ink}
          strokeWidth="3"
        />
        <path
          d="M140 126v44M160 126v44M180 126v44M200 126v44M220 126v44M240 126v44M126 148H254"
          stroke="#6d7a87"
          strokeWidth="2.5"
        />
        <path d="M118 120H262" stroke="#2a9d8f" strokeWidth="6" />
        <line x1="120" y1="130" x2="94" y2="161" stroke={ink} strokeWidth="4" />
        <Person x={76} y={196} color="#e57399" label="Mia" />
        <g transform={tested ? `rotate(${turn} 150 190)` : undefined}>
          <circle cx="150" cy="190" r="14" fill={ink} />
          <circle cx="150" cy="178" r="4" fill="#ffd166" />
        </g>
        <circle cx="230" cy="190" r="14" fill={ink} />
        <Arrow from={[190, 90]} to={[right ? 250 : 130, 90]} color="#e8772e" />
        <path
          d="M380 130L350 204H410z"
          fill="none"
          stroke="#b08d57"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <circle
          cx="380"
          cy="130"
          r="56"
          fill="#fff"
          fillOpacity=".55"
          stroke="#8a5a2b"
          strokeWidth="6"
        />
        <g transform={tested ? `rotate(${hamster * 45} 380 130)` : undefined}>
          <path
            d={list(12)
              .map((i) => {
                const a = (i * Math.PI) / 6;
                const at = (r: number) =>
                  `${(380 + r * Math.sin(a)).toFixed(1)} ${(130 - r * Math.cos(a)).toFixed(1)}`;
                return `M${at(47)}L${at(54)}`;
              })
              .join('')}
            stroke="#b08d57"
            strokeWidth="3"
          />
          <circle cx="380" cy="74" r="6" fill="#ffd166" />
        </g>
        <g stroke="#6c4728" strokeWidth="1.5" fill="#d6a061">
          <ellipse cx="380" cy="174" rx="15" ry="10" />
          <circle cx="392" cy="170" r="9" />
          <circle cx="386" cy="163" r="4" />
          <circle cx="395" cy="169" r="1.5" fill={ink} />
        </g>
        <Label x={380} y={225} size={14}>
          Hamster wheel
        </Label>
      </Stage>
    );
  }

  if (mode === 'spinner') {
    const start = Number(goal.start);
    const steps = Number(setup.steps ?? 0);
    const end = spin(start, steps, setup.way === 'clockwise');
    return (
      <Stage>
        <Spinner pointer={tested ? end : start} />
        <Label x={410} y={70} size={14}>
          {`Start: ${SPINNER[start]}`}
        </Label>
        <Label x={410} y={95} size={14}>
          {`${steps} ${setup.way === 'clockwise' ? 'clockwise' : 'anticlockwise'}`}
        </Label>
        <Arrow
          from={[70, 70]}
          to={[setup.way === 'clockwise' ? 110 : 30, 70]}
          color="#e8772e"
        />
      </Stage>
    );
  }

  // Parade square: wagon, drum and dial.
  const dialTurn =
    tested && setup.dial === 'clockwise' ? 180 : tested ? -180 : 0;
  return (
    <Stage>
      <rect
        x="40"
        y="150"
        width="90"
        height="40"
        rx="6"
        fill="#e57399"
        stroke={ink}
        strokeWidth="2"
      />
      {[59, 112].map((x) => (
        <g key={x}>
          <circle cx={x} cy="195" r="9" fill={ink} />
          <circle cx={x} cy="195" r="4" fill="#ffc361" />
        </g>
      ))}
      <line x1="130" y1="160" x2="170" y2="150" stroke={ink} strokeWidth="4" />
      <Person x={185} y={196} color="#3a7bd5" label="Keeper" scale={0.85} />
      <ellipse
        cx="290"
        cy="176"
        rx="22"
        ry="20"
        fill="#e8772e"
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M275 176h30M290 161v30" stroke="#ffd066" strokeWidth="3" />
      {outcome === 'solved' && (
        <g>
          <path d="M251 71v79" stroke={ink} strokeWidth="4" />
          <path d="M252 70h62l-12 12 12 13h-62z" fill="#b93248" />
          <path
            d="M265 82l7 6 14-12"
            stroke="white"
            fill="none"
            strokeWidth="3"
          />
        </g>
      )}
      {setup.drum === 'pad' && (
        <rect x="320" y="150" width="14" height="50" rx="5" fill="#2a9d8f" />
      )}
      <circle
        cx="410"
        cy="100"
        r="44"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      {['12', '3', '6', '9'].map((n, i) => (
        <Label
          key={n}
          x={410 + 32 * Math.sin((i * Math.PI) / 2)}
          y={106 - 32 * Math.cos((i * Math.PI) / 2)}
          size={13}
        >
          {n}
        </Label>
      ))}
      {tested && (
        <g fill="none" stroke="#a73327" strokeWidth="3.5" strokeLinecap="round">
          <path
            d={
              dialTurn > 0
                ? 'M410 46a54 54 0 0 1 0 108'
                : 'M410 46a54 54 0 0 0 0 108'
            }
            strokeDasharray="5 5"
          />
          <path d={dialTurn > 0 ? 'M457 98l7 10 7-10' : 'M349 98l7 10 7-10'} />
        </g>
      )}
      <g transform={`rotate(${dialTurn} 410 100)`}>
        <line
          x1="410"
          y1="100"
          x2="410"
          y2="77"
          stroke="#e63946"
          strokeWidth="5"
        />
      </g>
    </Stage>
  );
}

const box = (
  at: Solid['at'],
  size: Solid['size'],
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({
  shape: 'box',
  at,
  size,
  color,
  ...extra,
});
const ball = (
  at: Solid['at'],
  r: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({
  shape: 'sphere',
  at,
  size: [r, r, r],
  color,
  ...extra,
});
const wheel = (at: Solid['at'], r: number, color = ink): Solid => ({
  shape: 'cylinder',
  at,
  size: [r, 0.06, r],
  color,
  turn: [0, 90],
});
const oval = (
  at: V3,
  size: V3,
  color: string,
  extra: Partial<Solid> = {},
): Solid => box(at, size, color, { shape: 'sphere', ...extra });
function figure(
  x: number,
  z: number,
  color: string,
  height = 1,
  stride = 0,
): Solid[] {
  const skin = '#da9866';
  const parts = [
    oval([0, 0.378, 0], [0.278, 0.398, 0.234], color),
    ball([0, 0.656, 0], 0.345, skin),
    oval([0, 0.72, -0.031], [0.36, 0.253, 0.341], '#482736'),
    oval([0, 0.814, -0.004], [0.39, 0.185, 0.394], color),
    oval([0.02, 0.779, 0.135], [0.388, 0.042, 0.26], color),
    ball([0, 0.909, 0], 0.073, '#ffbf41'),
    ball([0, 0.614, 0.168], 0.036, skin),
    oval([0, 0.569, 0.144], [0.061, 0.023, 0.031], ink),
  ];
  for (const k of [-1, 1]) {
    const foot = k * (0.074 + stride);
    parts.push(
      stick([k * 0.062, 0.249, 0], [foot, 0.066, 0], 0.076, ink),
      oval([foot, 0.041, 0.047], [0.143, 0.084, 0.18], color),
      stick([k * 0.109, 0.46, 0], [k * 0.223, 0.369, 0.09], 0.086, color),
      ball([k * 0.223, 0.369, 0.09], 0.107, skin),
      ball([k * 0.067, 0.663, 0.158], 0.042, ink),
      ball([k * 0.18, 0.657, 0], 0.065, skin),
      ball([0, 0.389 + k * 0.055, 0.118], 0.038, '#ffebbd'),
    );
  }
  return place(parts, [x, 0, z], -4, height);
}

function animal(id: AnimalId): Solid[] {
  const c = animalColours[id],
    flying = id === 'fly',
    jumping = id === 'jump';
  const y = jumping ? 0.126 : 0.07;
  const s: Solid[] = [
    oval([0, 0, 0], [0.227, 0.129, 0.133], c),
    ball([0.091, y, 0], 0.131, c),
    ball([0.122, y + 0.017, 0.057], 0.027, ink),
  ];
  if (flying)
    s.push(
      oval([-0.022, 0.094, 0], [0.218, 0.076, 0.059], c, { turn: [0, 0, -45] }),
      oval([-0.022, -0.041, 0.08], [0.211, 0.066, 0.081], c, {
        turn: [0, 0, 27],
      }),
      box([0.163, y - 0.016, 0], [0.093, 0.044, 0.041], '#e38421'),
    );
  else {
    for (const k of [-1, 1])
      s.push(
        box(
          [0.089 + k * 0.042, y + 0.083, 0.012],
          [0.065, jumping ? 0.148 : 0.072, 0.062],
          c,
          { shape: 'cone' },
        ),
        stick([k * 0.044, -0.03, 0], [k * 0.061, -0.093, 0.03], 0.046, c),
      );
    s.push(
      stick([-0.077, 0, 0], [-0.186, jumping ? -0.061 : 0.073, 0], 0.04, c),
    );
    if (jumping) s.push(stick([0.039, 0.014, 0], [0.09, 0.117, 0], 0.079, c));
  }
  return s;
}

function toy(id: string): Solid[] {
  switch (id) {
    case 'car':
      return [
        box([0, 0.172, 0], [0.442, 0.148, 0.233], '#357ddb'),
        box([-0.022, 0.293, 0], [0.262, 0.122, 0.201], '#71b7d8'),
        ...[-1, 1].map((k) => wheel([k * 0.133, 0.099, 0.114], 0.141)),
      ];
    case 'top':
      return [
        box([0, 0.188, 0], [0.367, 0.285, 0.367], '#dd3744', {
          shape: 'cone',
          turn: [0, 180],
        }),
        stick([0, 0.31, 0], [0, 0.442, 0], 0.078, ink),
      ];
    case 'parachute':
      return [
        oval([0, 0.439, 0], [0.436, 0.191, 0.332], '#2b988d'),
        ...[-1, 1].map((k) =>
          stick([k * 0.18, 0.418, 0], [0, 0.11, 0], 0.017, ink),
        ),
        ball([0, 0.105, 0], 0.087, '#e67625'),
      ];
    case 'horse':
      return [
        oval([0, 0.216, 0], [0.329, 0.14, 0.147], '#b57543'),
        oval([0.13, 0.331, 0], [0.115, 0.258, 0.128], '#b57543'),
        oval([0.176, 0.403, 0], [0.161, 0.124, 0.111], '#d8a06e'),
        ball([0.155, 0.427, 0.048], 0.031, ink),
        ...[-1, 1].flatMap((k) => [
          stick([k * 0.112, 0.215, 0], [k * 0.12, 0.091, 0], 0.039, '#8e5638'),
          stick([0, 0.062, 0], [k * 0.238, 0.129, 0], 0.052, '#8e5638'),
        ]),
      ];
    case 'boat':
      return [
        box([0, 0.133, 0], [0.34, 0.151, 0.164], '#ed6e2c', {
          shape: 'cylinder',
          sides: 6,
          taper: 1.29,
        }),
        stick([0, 0.115, 0], [0, 0.51, 0], 0.022, ink),
        box([0.075, 0.379, 0], [0.134, 0.191, 0.026], '#f7d58c'),
      ];
    default:
      return [
        ...list(3).map((i) =>
          box(
            [-0.17 + 0.171 * i, 0.053 * (3 - i), 0],
            [0.165, 0.106 * (3 - i), 0.224],
            '#995532',
          ),
        ),
        ...list(6).map((i) =>
          box([-0.167, 0.335 + i * 0.042, 0], [0.164, 0.024, 0.164], steel, {
            shape: 'torus',
            metal: true,
          }),
        ),
      ];
  }
}
const steel = '#8da3bc';

/** The parade as tabletop models, matching the flat picture’s state. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome);
  const { mode, goal } = level;
  const table = box([0, -0.05, 0], [3.4, 0.1, 1.66], floor);
  const view = {
    focus: [0, 0.411, 0] as const,
    distance: 3.831,
    sky: '#d0e9ec',
    horizon: stage,
    lighting: 'studio' as const,
    sun: [2, 4, 3] as const,
  };
  if (mode === 'race')
    return {
      solids: [
        table,
        ...list(6).flatMap((i) => [
          box(
            [-1 + i * 0.4, 0.01, -0.3],
            [0.38, 0.02, 0.3],
            i % 2 ? '#f3e2bf' : '#e3cb98',
          ),
          box(
            [-1 + i * 0.4, 0.01, 0.3],
            [0.38, 0.02, 0.3],
            i % 2 ? '#f3e2bf' : '#e3cb98',
          ),
        ]),
        ...[-1, 1].map((k) =>
          box([1.202, 0.027, 0.3 * k], [0.051, 0.031, 0.378], '#ad3234'),
        ),
        box([1.2, 0.54, -0.551], [0.04, 1.08, 0.04], ink),
        box([1.367, 0.971, -0.551], [0.322, 0.21, 0.02], '#e63946'),
        ...figure(tested ? 0 : -1.2, -0.3, '#3a7bd5', 1.1, 0.039),
        ...figure(tested ? 1.2 : -1.2, 0.3, '#e8772e', 0.8, 0.152),
      ],
      ...view,
    };
  if (mode === 'bowl') {
    const at = tested ? rollDistance(String(setup.push)) : 0;
    const fallen = tested && at >= PINS_AT;
    return {
      solids: [
        table,
        box([0, 0.01, 0], [3, 0.02, 0.4], '#f3e2bf'),
        ball([-1.361 + at * 0.398, 0.125, 0], 0.221, '#317dd5'),
        ...list(7).map((i) =>
          box([-1.361 + i * 0.398, 0.025, 0.276], [0.028, 0.013, 0.122], ink),
        ),
        ...list(10).flatMap((i) => {
          const row = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2),
            slot = i - (row * (row + 1)) / 2;
          const x = 1.123 + row * 0.134,
            z = (slot - 0.5 * row) * 0.146;
          const down = fallen && i % 3 !== 1;
          return [
            oval(
              [x, down ? 0.068 : 0.118, z],
              [0.112, 0.187, 0.112],
              '#fffaf0',
              { turn: [0, 0, down ? -90 : 0] },
            ),
            stick(
              [x, down ? 0.068 : 0.148, z],
              [x + (down ? 0.147 : 0), down ? 0.068 : 0.254, z],
              0.056,
              '#bf3842',
            ),
            ball(
              [x + (down ? 0.158 : 0), down ? 0.068 : 0.275, z],
              0.091,
              '#fffaf0',
            ),
          ];
        }),
      ],
      ...view,
    };
  }
  if (mode === 'tally') {
    const kinds = Object.keys(animalColours) as AnimalId[];
    const animals = kinds.flatMap((key) =>
      list(Number(goal[key])).map(() => key),
    );
    const solids = [
      box([-0.342, 0.744, -0.169], [2.716, 1.769, 0.076], '#fff2d4'),
    ];
    animals.forEach((key, i) => {
      const slot = (i * 7) % 20;
      solids.push(
        ...place(
          animal(key),
          [-1.44 + (slot % 5) * 0.548, 1.332 - Math.floor(slot / 5) * 0.424, 0],
          0,
          1.12,
        ),
      );
    });
    kinds.forEach((key, i) => {
      const y = 1.236 - i * 0.49;
      solids.push(box([1.432, y - 0.066, 0], [0.828, 0.067, 0.375], ink));
      for (const n of list(Number(setup[key])))
        solids.push(
          box(
            [1.082 + 0.061 * n, y + 0.062, 0],
            [0.034, 0.219, 0.051],
            animalColours[key],
          ),
        );
    });
    return {
      ...view,
      solids: place(solids, [0, 0, 0], 25),
      focus: [0, 0.75, 0],
      distance: 3.727,
    };
  }
  if (mode === 'arrows') {
    const solids: Solid[] = [box([0, -0.08, 0], [3.896, 0.146, 0.756], floor)];
    for (const [i, id] of ['top', ...items(goal.toys)].entries()) {
      const x = -1.5625 + i * 0.625;
      const right = id === 'top' || (tested && TOY_MOVES[id] === setup[id]);
      solids.push(
        box(
          [x, 0.035, 0],
          [0.574, 0.081, 0.59],
          right ? '#328778' : '#ba8263',
          { shape: 'cylinder' },
        ),
        ...place(toy(id), [x, 0.07, 0], -8, 1.093),
      );
    }
    return { ...view, solids: place(solids, [0, 0, 0], 25), distance: 3.384 };
  }
  if (mode === 'yard') {
    const left = goal.dir === 'left';
    const shift = tested && setup.dir === goal.dir ? (left ? -0.3 : 0.3) : 0;
    return {
      solids: [
        table,
        box([shift, 0.25, 0], [0.6, 0.4, 0.4], '#c98b5e'),
        ...[-1, 1].map((k) =>
          stick(
            [shift - 0.231, 0.25 + 0.132 * k, 0.21],
            [shift + 0.231, 0.25 - 0.132 * k, 0.21],
            0.04,
            '#8d5233',
          ),
        ),
        wheel([shift - 0.2, 0.05, 0.22], 0.08),
        wheel([shift + 0.2, 0.05, 0.22], 0.08),
        ...figure(left ? -1.1 + shift : shift - 0.45, 0, '#3a7bd5'),
        ...figure(left ? shift + 0.45 : 1.1 + shift, 0, '#e8772e'),
        box(
          [
            left
              ? (-1.1 + shift + shift - 0.3) / 2
              : (1.1 + shift + shift + 0.3) / 2,
            0.3,
            0,
          ],
          [0.75, 0.02, 0.02],
          '#8a5a2b',
        ),
      ],
      ...view,
    };
  }
  if (mode === 'stone') {
    const effort = stoneEffort(String(setup.a), String(setup.b));
    const x = tested ? effort * 0.2 : 0;
    const same = setup.a === setup.b;
    const side = (value: unknown) => (value === 'left' ? -1 : 1);
    return {
      solids: [
        table,
        {
          shape: 'sphere',
          at: [x, 0.2, 0],
          size: [0.4, 0.25, 0.3],
          color: '#8d8d8d',
        },
        ...figure(x + side(setup.a) * 0.6, 0, '#3a7bd5', 0.85),
        ...figure(x + side(setup.b) * (same ? 0.9 : 0.6), 0, '#e8772e', 0.85),
      ],
      ...view,
    };
  }
  if (mode === 'trolley') {
    const clockwise = setup.wheel === 'clockwise';
    const angle = tested
      ? setup.hamster === 'faster'
        ? Math.PI / 2
        : setup.hamster === 'slower'
          ? Math.PI / 8
          : 0
      : 0;
    return {
      solids: [
        table,
        box([-0.3, 0.3, 0], [0.9, 0.35, 0.5], '#9aa5b1', { metal: true }),
        ...list(5).map((i) =>
          box([-0.641 + i * 0.17, 0.3, 0.251], [0.021, 0.31, 0.017], steel),
        ),
        wheel([-0.6, 0.09, 0.27], 0.18),
        wheel([0, 0.09, 0.27], 0.18),
        ball(
          [
            -0.6 + (tested ? (clockwise ? 0.065 : -0.065) : 0),
            tested ? 0.09 : 0.155,
            0.31,
          ],
          0.03,
          '#ffd166',
          { glow: 0.5 },
        ),
        ...figure(-1.1, 0, '#e57399'),
        {
          shape: 'torus',
          at: [1.0, 0.45, 0],
          size: [0.84, 0.068, 0.84],
          color: '#8a5a2b',
          turn: [0, 90],
        },
        ball(
          [1 + 0.388 * Math.sin(angle), 0.45 + 0.388 * Math.cos(angle), 0.034],
          0.074,
          '#ffd166',
        ),
        oval([0.992, 0.151, 0.02], [0.244, 0.146, 0.135], '#c68849'),
        ball([1.11, 0.196, 0.035], 0.128, '#ecaf69'),
        ball([1.085, 0.261, 0.053], 0.064, '#ecaf69'),
        ball([1.143, 0.21, 0.084], 0.029, ink),
        box([1, 0.036, 0], [0.55, 0.077, 0.304], '#6b3a2a'),
        stick([-0.737, 0.466, 0], [-0.892, 0.534, 0], 0.046, steel),
        stick([-0.892, 0.534, 0], [-0.893, 0.364, 0.095], 0.046, steel),
      ],
      ...view,
    };
  }
  if (mode === 'spinner') {
    const start = Number(goal.start);
    const end = tested
      ? spin(start, Number(setup.steps ?? 0), setup.way === 'clockwise')
      : start;
    const radians = (end * Math.PI) / 3;
    const pointer = (r: number, offset = 0): Solid['at'] => [
      r * Math.sin(radians) + offset * Math.cos(radians),
      0.11,
      -r * Math.cos(radians) + offset * Math.sin(radians),
    ];
    return {
      solids: [
        table,
        ...SPINNER.map((colour, i) => {
          const a = (i * Math.PI) / 3;
          return box(
            [0.55 * Math.sin(a), 0.04, -0.55 * Math.cos(a)],
            [0.5, 0.04, 0.3],
            colours[colour],
            {
              turn: [-i * 60, 0],
            },
          );
        }),
        stick(pointer(0), pointer(0.59), 0.039, ink),
        stick(pointer(0.431, -0.089), pointer(0.59), 0.049, ink),
        stick(pointer(0.431, 0.089), pointer(0.59), 0.049, ink),
        ball([0, 0.12, 0], 0.08, '#ffffff'),
      ],
      focus: [0, 0, 0],
      distance: 2.8,
      sky: stage,
    };
  }
  const turned = tested ? (setup.dial === 'clockwise' ? 180 : -180) : 0;
  // Both turns finish at six. Preserve the path through three or nine.
  const dots = Array.from({ length: tested ? 13 : 0 }, (_, i) => {
    const a = (turned * i * Math.PI) / (12 * 180);
    return ball(
      [1.2 + 0.236 * Math.sin(a), 0.5 + 0.236 * Math.cos(a), -0.256],
      i === 6 ? 0.06 : 0.025,
      '#a73327',
    );
  });
  return {
    solids: [
      table,
      box([-1.1, 0.192, 0], [0.5, 0.25, 0.35], '#e57399'),
      wheel([-1.27, 0.061, 0.157], 0.123),
      wheel([-0.938, 0.061, 0.157], 0.123),
      stick([-0.851, 0.188, 0], [-0.667, 0.309, 0.064], 0.028, ink),
      ...(outcome === 'solved'
        ? [
            stick([-0.09, 0, 0], [-0.09, 0.969, 0], 0.033, ink),
            box([0.151, 0.86, 0], [0.47, 0.197, 0.041], '#cd3246'),
          ]
        : []),
      ...figure(-0.5, 0, '#3a7bd5', 0.85),
      {
        shape: 'cylinder',
        at: [0.3, 0.15, 0],
        size: [0.3, 0.3, 0.3],
        color: '#e8772e',
        turn: [0, 90],
      },
      ...(setup.drum === 'pad'
        ? [box([0.6, 0.15, 0], [0.06, 0.3, 0.4], '#2a9d8f')]
        : []),
      {
        shape: 'cylinder',
        at: [1.2, 0.5, -0.3],
        size: [0.6, 0.04, 0.6],
        color: '#ffffff',
        turn: [0, 90],
      },
      box([1.2, 0.5, -0.312], [0.661, 0.055, 0.661], ink, {
        shape: 'torus',
        turn: [0, 90],
      }),
      stick([1.2, 0, -0.31], [1.2, 0.211, -0.31], 0.061, ink),
      ...dots,
      box(
        [
          1.2 + 0.13 * Math.sin((turned * Math.PI) / 180),
          0.5 + 0.13 * Math.cos((turned * Math.PI) / 180),
          -0.26,
        ],
        [0.04, 0.26, 0.02],
        '#e63946',
        { turn: [0, 0, -turned] },
      ),
    ],
    ...view,
  };
}
