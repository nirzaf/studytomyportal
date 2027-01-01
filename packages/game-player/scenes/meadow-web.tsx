import { LIVING, chainOf, links } from '@studytomy/game-engine/meadow-web';
import { items } from '@studytomy/game-engine/level';
import {
  Arrow,
  Label,
  Lines,
  ink,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Outdoor } from './backdrops';

const look: Readonly<
  Record<
    string,
    { colour: string; kind: 'plant' | 'bird' | 'beast' | 'small' | 'water' }
  >
> = {
  clover: { colour: '#4b9a4f', kind: 'plant' },
  grass: { colour: '#7fae3f', kind: 'plant' },
  berries: { colour: '#7a2c62', kind: 'plant' },
  oak: { colour: '#6f8f3a', kind: 'plant' },
  pondweed: { colour: '#2f8a72', kind: 'plant' },
  snail: { colour: '#a5793f', kind: 'small' },
  caterpillar: { colour: '#86b93c', kind: 'small' },
  tadpole: { colour: '#4a4038', kind: 'water' },
  larva: { colour: '#7d7440', kind: 'water' },
  rabbit: { colour: '#9b7b5e', kind: 'beast' },
  fox: { colour: '#c8662b', kind: 'beast' },
  thrush: { colour: '#8d6b45', kind: 'bird' },
  bluetit: { colour: '#3f86c4', kind: 'bird' },
  hawk: { colour: '#6b5140', kind: 'bird' },
  heron: { colour: '#8299ab', kind: 'bird' },
};

function Icon({ id }: { id: string }) {
  const { colour, kind } = look[id];
  switch (kind) {
    case 'plant':
      return id === 'grass' ? (
        <path
          d="M-16 16q2-24-6-30M-6 16q0-28 2-36M4 16q0-26 8-32M14 16q-2-18 8-24"
          stroke={colour}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
      ) : id === 'berries' ? (
        <g>
          <path
            d="M0-18V-6M0-14l-14 8M0-14l14 8"
            stroke="#4b7a35"
            strokeWidth="3"
          />
          {[
            [0, 0],
            [-14, -2],
            [14, -2],
            [-7, 11],
            [7, 11],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="8" fill={colour} />
          ))}
        </g>
      ) : id === 'pondweed' ? (
        <path
          d="M-10 18q-10-12 0-20t0-18M6 18q10-12 0-20t0-18"
          stroke={colour}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
        />
      ) : id === 'oak' ? (
        <path
          d="M0 20V10q-16 4-14-6-10-6 0-12 0-12 14-12t14 12q10 6 0 12 2 10-14 6"
          fill={colour}
          stroke="#4c6526"
          strokeWidth="2"
        />
      ) : (
        <g>
          <path d="M0 20V0" stroke="#3b7a3f" strokeWidth="3" />
          {[-9, 9].map((x) => (
            <circle key={x} cx={x} cy="0" r="10" fill={colour} />
          ))}
          <circle cy="-12" r="10" fill={colour} />
        </g>
      );
    case 'small':
      return id === 'snail' ? (
        <g>
          <path
            d="M-24 16H18q10 0 8-14"
            fill="none"
            stroke="#d9b98c"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle
            cx="-4"
            r="14"
            fill={colour}
            stroke="#6f4c20"
            strokeWidth="2"
          />
          <circle cx="-4" r="6" fill="none" stroke="#6f4c20" strokeWidth="2" />
        </g>
      ) : (
        <g>
          {[-20, -8, 4, 16].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy={i % 2 ? 0 : 6}
              r="9"
              fill={colour}
              stroke="#4f7a1c"
            />
          ))}
          <circle cx="19" cy="-2" r="2" fill={ink} />
        </g>
      );
    case 'water':
      return id === 'tadpole' ? (
        <g>
          <path d="M-4 0q-14-12-24 2 10 10 24 0" fill={colour} />
          <ellipse cx="8" rx="15" ry="11" fill={colour} />
          <circle cx="14" cy="-3" r="2.5" fill="#fff" />
        </g>
      ) : (
        <g>
          <path
            d="M-8-6l-10-12M0-6l0-14M8-6l10-12M-8 6l-10 12M0 6v14M8 6l10 12"
            stroke={ink}
            strokeWidth="2.5"
          />
          <ellipse rx="25" ry="8" fill={colour} />
          <circle cx="24" r="7" fill={colour} stroke={ink} />
        </g>
      );
    case 'beast':
      return (
        <g>
          {id === 'rabbit' ? (
            <path
              d="M6-10l-2-20 7 0 2 18zM16-10l4-19 6 3-4 17z"
              fill={colour}
            />
          ) : (
            <path
              d="M8-8l2-15 8 8zM20-10l8-11 2 14zM-20 4q-18-4-14-20 6 10 18 10z"
              fill={colour}
            />
          )}
          <path d="M-12 8v14M10 8v14" stroke={ink} strokeWidth="4" />
          <ellipse rx="20" ry="12" cy="2" fill={colour} />
          <circle cx="17" cy="-4" r="10" fill={colour} />
          <circle cx="20" cy="-6" r="2.2" fill={ink} />
          {id === 'rabbit' && <circle cx="-20" r="6" fill="#fff" />}
        </g>
      );
    default:
      return (
        <g>
          <path
            d={id === 'heron' ? 'M-2 8v18M4 8v18' : 'M-2 8v10M5 8v10'}
            stroke="#c07a1f"
            strokeWidth="3"
          />
          <path d="M-14 0l-18 8 14 4z" fill={colour} />
          <ellipse rx="19" ry="11" fill={colour} />
          <path d="M-10-2q10-10 20 0-10 12-20 0z" fill="#fff" opacity="0.45" />
          <circle cx="17" cy={id === 'heron' ? -20 : -10} r="8" fill={colour} />
          {id === 'heron' && (
            <path d="M13-4l3-14" stroke={colour} strokeWidth="6" />
          )}
          <path
            d={
              id === 'heron'
                ? 'M24-22l18 4-18 1z'
                : id === 'hawk'
                  ? 'M24-12q9 1 6 9l-7-3z'
                  : 'M24-12l9 3-9 2z'
            }
            fill="#e39a2d"
          />
          <circle cx="19" cy={id === 'heron' ? -21 : -11} r="2" fill={ink} />
        </g>
      );
  }
}

function Card({
  id,
  x,
  y,
  lit = false,
  faded = false,
  size = 1,
}: {
  id: string;
  x: number;
  y: number;
  lit?: boolean;
  faded?: boolean;
  size?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size})`}
      opacity={faded ? 0.45 : 1}
    >
      <rect
        x="-46"
        y="-36"
        width="92"
        height="86"
        rx="10"
        fill={lit ? '#fff3c4' : '#fff'}
        stroke={lit ? '#a66a00' : '#5d7687'}
        strokeWidth="3"
        strokeDasharray={faded ? '6 5' : undefined}
      />
      <g transform="translate(0 -6) scale(0.86)">
        <Icon id={id} />
      </g>
      <Lines
        x={0}
        y={LIVING[id].name.length > 11 ? 27 : 38}
        text={LIVING[id].name}
        size={13}
        width={11}
      />
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const sky = (
    <>
      <Outdoor look="meadow" horizon={216} />
      <path d="M0 210q120-40 240-8t240-10v68H0z" fill="#b9d79a" />
    </>
  );
  if (level.mode === 'chain') {
    const order = chainOf(setup);
    const step = order.length === 4 ? 122 : 150;
    const size = order.length === 4 ? 0.88 : 1;
    const first = 240 - ((order.length - 1) * step) / 2;
    const good = order.map((id, i) =>
      i === 0
        ? LIVING[id].eats.length === 0
        : LIVING[id].eats.includes(order[i - 1]),
    );
    const reached =
      good.indexOf(false) === -1 ? order.length : good.indexOf(false);
    return (
      <>
        {sky}
        {/* Only feeding links use arrows. Sunlight supplies the producer. */}
        <g transform={`translate(${first} 36)`}>
          <circle r="20" fill="#ffc933" />
          <path
            d="M0-26v-6M-26 0h-6M26 0h6M-18-18l-5-5M18-18l5-5"
            fill="none"
            stroke="#bd7100"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <Label x={46} y={6} size={18} anchor="start">
            Sunlight
          </Label>
          {tested && good[0] && (
            <path
              d="M-14 22l-21 40h14l12-38ZM-3 26l-4 36H7L3 26ZM14 22l21 40H21L9 24Z"
              fill="#f4b52c"
              aria-label="Sunlight reaching the plant"
            />
          )}
        </g>
        {order.map((id, i) => (
          <g key={`${i}-${id}`}>
            <Card
              id={id}
              x={first + i * step}
              y={140}
              size={size}
              lit={tested && i < reached}
            />
            {i > 0 && (
              <Arrow
                from={[first + (i - 1) * step + 50 * size, 140]}
                to={[first + i * step - 46 * size - 16, 140]}
                color={tested && i < reached ? '#a66a00' : ink}
                dashed={tested && i >= reached}
              />
            )}
          </g>
        ))}
        <Label x={240} y={240} size={16}>
          Each arrow means “is eaten by”
        </Label>
      </>
    );
  }
  const web = items(level.goal.web);
  const plants = web.filter((id) => LIVING[id].eats.length === 0);
  const eaters = web.filter((id) => LIVING[id].eats.length > 0);
  const top = eaters.filter(
    (id) => !links(level).some(([food]) => food === id),
  );
  const middle = eaters.filter((id) => !top.includes(id));
  // A web sits in columns, so every arrow runs from left to right.
  const columns = [
    plants,
    ...(middle.length > 1 ? middle.map((id) => [id]) : [middle]),
    top,
  ].filter((column) => column.length);
  // With two plants, the first middle animal moves up to leave the lower arrow clear.
  const clear = plants.length > 1 && middle.length > 1;
  const size = columns.length === 4 ? 0.88 : 1;
  const at = new Map<string, readonly [number, number]>();
  columns.forEach((column, i) => {
    const x =
      columns.length === 1 ? 240 : 56 + (i * 368) / (columns.length - 1);
    column.forEach((id, n) =>
      at.set(id, [
        x,
        column.length > 1
          ? 58 + n * 104
          : i === 1 && plants.length > 1
            ? clear
              ? 58
              : top.length > 1
                ? 92
                : 110
            : 110,
      ]),
    );
  });
  return (
    <>
      {sky}
      {links(level).map(([food, eater]) => {
        const [x1, y1] = at.get(food) ?? [0, 0];
        const [x2, y2] = at.get(eater) ?? [0, 0];
        const dx = x2 - x1;
        const dy = y2 - y1;
        const far = Math.hypot(dx, dy) || 1;
        return (
          <Arrow
            key={`${food}-${eater}`}
            from={[x1 + (dx / far) * 50 * size, y1 + (dy / far) * 42 * size]}
            to={[x2 - (dx / far) * (48 * size + 16), y2 - (dy / far) * 58]}
            color={ink}
          />
        );
      })}
      {web.map((id) => {
        const [x, y] = at.get(id) ?? [0, 0];
        const way = setup[id];
        const active = id === level.goal.animal || id === level.goal.animal2;
        return (
          <g key={id}>
            <Card
              id={id}
              x={x}
              y={y}
              size={size}
              lit={active}
              faded={id === level.goal.gone}
            />
            {way !== undefined && (
              <g transform={`translate(${x + 34} ${y - 34})`}>
                <circle
                  r="16"
                  fill={outcome === 'solved' ? '#1d6b3a' : '#01304c'}
                  stroke="#fff"
                  strokeWidth="2"
                />
                <path
                  d={
                    way === 'up'
                      ? 'M0-9l8 10H3v8h-6V1h-5z'
                      : way === 'down'
                        ? 'M0 9l8-10H3v-8h-6v8h-5z'
                        : 'M-8-5H8v3H-8zM-8 2H8v3H-8z'
                  }
                  fill="#fff"
                />
              </g>
            )}
          </g>
        );
      })}
      {level.goal.gone !== undefined && (
        <Label
          x={240}
          y={244}
          size={16}
        >{`${LIVING[level.goal.gone].name}: gone`}</Label>
      )}
    </>
  );
}
