import { dissolveTime, separate } from '@studytomy/game-engine/salvage-lab';
import { items } from '@studytomy/game-engine/level';
import {
  Arrow,
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';

const looks: Readonly<Record<string, { fill: string; r: number }>> = {
  iron: { fill: '#3d4650', r: 3.5 },
  pebbles: { fill: '#9b8f80', r: 12 },
  sand: { fill: '#d9a441', r: 4 },
  salt: { fill: '#ffffff', r: 4 },
};
const names: Readonly<Record<string, string>> = {
  iron: 'Iron',
  pebbles: 'Pebbles',
  sand: 'Sand',
  salt: 'Salt',
};

function Pile({
  solids,
  x,
  y,
}: {
  solids: readonly string[];
  x: number;
  y: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse
        cy="14"
        rx="44"
        ry="12"
        fill="#fff"
        stroke="#8fa3b0"
        strokeWidth="3"
      />
      {solids.flatMap((solid, n) =>
        list(solid === 'pebbles' ? 4 : 13).map((i) => {
          const row = i < (solid === 'pebbles' ? 3 : 7) ? 0 : 1;
          const { fill, r } = looks[solid];
          const span = solid === 'pebbles' ? 20 : 8;
          return (
            <circle
              key={`${solid}-${i}`}
              cx={
                (row === 0
                  ? i - (solid === 'pebbles' ? 1 : 3)
                  : i - (solid === 'pebbles' ? 3 : 9.5)) *
                  span +
                n * 4
              }
              cy={8 - row * r * 1.7 - n * 5}
              r={r}
              fill={fill}
              stroke={ink}
              strokeWidth="1"
            />
          );
        }),
      )}
      <Lines
        x={0}
        y={44}
        text={solids
          .map((solid, i) => (i ? names[solid].toLowerCase() : names[solid]))
          .join(', ')}
        size={14}
        width={14}
      />
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'dissolve') {
    const time = dissolveTime(setup);
    const limit = Number(level.goal.limit);
    const done = tested && time <= limit;
    const heat = Number(setup.heat);
    return (
      <>
        <Room look="lab" floor={222} />
        <path
          d="M60 50V206q0 14 14 14H206q14 0 14-14V50"
          fill="#fff"
          stroke="#5d7687"
          strokeWidth="5"
        />
        <path
          d="M63 90H217V204q0 13-13 13H76q-13 0-13-13z"
          fill={heat >= 40 ? '#a8dcea' : '#8cc8ea'}
        />
        {!done &&
          list(setup.grains === 'fine' ? 22 : 5).map((i) =>
            setup.grains === 'fine' ? (
              <rect
                key={i}
                x={76 + ((i * 19) % 126)}
                y={206 - (i % 3) * 7}
                width="5"
                height="5"
                fill="#fff"
                stroke="#8fa3b0"
              />
            ) : (
              <rect
                key={i}
                x={78 + i * 25}
                y={190 - (i % 2) * 4}
                width="22"
                height="22"
                rx="3"
                fill="#fff"
                stroke="#8fa3b0"
                strokeWidth="2"
              />
            ),
          )}
        {setup.stir === 'stir' && (
          <>
            <path
              d="M150 180L186 26"
              stroke="#8a5a2b"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M92 134a48 14 0 0 0 96 0M188 134l-8 10M188 134l6 12"
              fill="none"
              stroke="#fff"
              strokeWidth="4"
            />
          </>
        )}
        <rect
          x="256"
          y="40"
          width="20"
          height="150"
          rx="10"
          fill="#fff"
          stroke={ink}
          strokeWidth="3"
        />
        <rect
          x="260"
          y={186 - heat * 2.4}
          width="12"
          height={heat * 2.4}
          fill="#c23b32"
        />
        <circle
          cx="266"
          cy="194"
          r="15"
          fill="#c23b32"
          stroke={ink}
          strokeWidth="3"
        />
        <circle
          cx="386"
          cy="112"
          r="62"
          fill="#fff"
          stroke="#01304c"
          strokeWidth="7"
        />
        <Label x={386} y={108} size={30}>
          {tested ? String(time) : '?'}
        </Label>
        <Label x={386} y={132} size={15}>
          seconds
        </Label>
        <Label x={386} y={202} size={16}>{`Limit: ${limit} seconds`}</Label>
        <Label x={266} y={244} size={15}>{`${heat} °C`}</Label>
      </>
    );
  }
  if (level.mode === 'mass') {
    const total = level.goal.total;
    const reading = Number(setup.reading);
    const made =
      total === undefined
        ? Number(level.goal.water) + Number(level.goal.solid)
        : reading + Number(level.goal.solid);
    const other = total === undefined ? reading : Number(total);
    const tilt = tested ? Math.max(-12, Math.min(12, (made - other) / 4)) : 0;
    const drop = Math.sin((tilt * Math.PI) / 180) * 140;
    return (
      <>
        <Room look="lab" floor={260} />
        <path
          d="M240 90V226M190 230H290"
          stroke="#33475a"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <g
          className="ls-game-ease"
          style={{ transform: `translate(240px, 90px) rotate(${-tilt}deg)` }}
        >
          <rect x="-144" y="-5" width="288" height="10" rx="5" fill="#c98500" />
        </g>
        <g
          className="ls-game-ease"
          style={{ transform: `translate(100px, ${90 + drop}px)` }}
        >
          <path
            d="M0 0L-46 70H46z"
            fill="none"
            stroke="#33475a"
            strokeWidth="3"
          />
          <path
            d="M-30 20V66H30V20"
            fill="#8cc8ea"
            stroke="#5d7687"
            strokeWidth="4"
          />
          {list(8).map((i) => (
            <circle
              key={i}
              cx={-22 + ((i * 13) % 46)}
              cy={30 + ((i * 17) % 32)}
              r="2"
              fill="#fff"
            />
          ))}
        </g>
        <g
          className="ls-game-ease"
          style={{ transform: `translate(380px, ${90 - drop}px)` }}
        >
          <path
            d="M0 0L-46 70H46z"
            fill="none"
            stroke="#33475a"
            strokeWidth="3"
          />
          <path
            d="M-24 34H24L32 68H-32z"
            fill="#7b8894"
            stroke={ink}
            strokeWidth="3"
          />
        </g>
        <Label x={380} y={210} size={18}>{`${other} g`}</Label>
        <Label
          x={100}
          y={210}
          size={15}
        >{`${total === undefined ? level.goal.water : reading} g water`}</Label>
        <Label
          x={100}
          y={232}
          size={15}
        >{`+ ${level.goal.solid} g ${level.goal.name}`}</Label>
        <Label x={240} y={36} size={16}>
          {!tested
            ? 'Will it balance?'
            : made === other
              ? 'Balanced'
              : 'Not balanced'}
        </Label>
      </>
    );
  }
  const { piles, left, wet } = separate(level, setup);
  const mix = tested ? left : items(level.goal.mix);
  const water = tested ? wet : level.goal.wet === 'yes';
  // Once the water has gone, whatever is left in the jar is a pile as well.
  const shown = tested ? piles.map((pile) => [...pile]) : [];
  const all = tested && !wet && left.length ? [...shown, [...left]] : shown;
  const row = all.length > 3 ? 2 : 3;
  return (
    <>
      <Room look="lab" floor={222} />
      <path
        d="M30 60V206q0 14 14 14H136q14 0 14-14V60"
        fill="#fff"
        stroke="#5d7687"
        strokeWidth="5"
      />
      {water && (
        <path d="M33 96H147V204q0 13-13 13H46q-13 0-13-13z" fill="#8cc8ea" />
      )}
      {(tested && !wet ? [] : mix).flatMap((solid, n) =>
        list(solid === 'pebbles' ? 4 : 12).map((i) => {
          const { fill, r } = looks[solid];
          const dissolved = solid === 'salt' && water;
          return (
            <circle
              key={`${solid}-${i}`}
              cx={46 + ((i * (solid === 'pebbles' ? 27 : 17) + n * 9) % 90)}
              cy={
                dissolved
                  ? 108 + ((i * 23) % 96)
                  : 208 - ((i * 7 + n * 5) % 30) - (solid === 'pebbles' ? 6 : 0)
              }
              r={dissolved ? 1.8 : r}
              fill={fill}
              stroke={dissolved ? 'none' : ink}
              strokeWidth="1"
            />
          );
        }),
      )}
      <Label x={90} y={40} size={16}>
        {tested ? 'Jar at the end' : 'Mixture'}
      </Label>
      <Label x={90} y={246} size={15}>
        {water ? 'With water' : 'Dry'}
      </Label>
      {tested ? (
        all.map((pile, i) => (
          <Pile
            key={i}
            solids={pile}
            x={
              (all.length > 3 ? 254 : 214) +
              (i % row) * (all.length > 3 ? 130 : 100)
            }
            y={all.length > 3 ? 72 + Math.floor(i / row) * 86 : 104}
          />
        ))
      ) : (
        <>
          <Arrow from={[176, 130]} to={[232, 130]} color="#b54708" />
          <Lines
            x={352}
            y={104}
            text={`Make ${items(level.goal.mix).length} separate piles:`}
            width={24}
            size={17}
          />
          <Lines
            x={352}
            y={136}
            text={items(level.goal.mix)
              .map((solid) => names[solid].toLowerCase())
              .join(', ')}
            width={22}
            size={17}
            fill="#8a3503"
          />
        </>
      )}
    </>
  );
}
