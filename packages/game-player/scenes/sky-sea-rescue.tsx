import { HULLS, boatSpeed, fallTime } from '@studytomy/game-engine/sky-sea-rescue';
import {
  Arrow,
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Outdoor, Room, Sea } from './backdrops';

const downColour = '#a3160f';
const upColour = '#0b4f7a';

/** Two arrows drawn to the same scale, so their lengths can be compared. */
function Forces({
  x,
  y,
  up,
  down,
}: {
  x: number;
  y: number;
  up: number;
  down: number;
}) {
  return (
    <>
      {up > 0 && (
        <Arrow from={[x, y]} to={[x, y - up * 8 - 6]} color={upColour} />
      )}
      {down > 0 && (
        <Arrow from={[x, y]} to={[x, y + down * 8 + 6]} color={downColour} />
      )}
      <Label
        x={x + 18}
        y={y - 26}
        size={16}
        anchor="start"
        fill={upColour}
      >{`${up} N up`}</Label>
      <Label
        x={x + 18}
        y={y + 40}
        size={16}
        anchor="start"
        fill={downColour}
      >{`${down} N down`}</Label>
    </>
  );
}

function Balance({ level, setup, outcome }: SceneProps) {
  const down = Number(level.goal.down);
  const up = Number(setup.up);
  const move = wasTested(outcome)
    ? Math.max(-24, Math.min(24, (down - up) * 6))
    : 0;
  const object = String(level.goal.object);
  const raft = object === 'raft';
  return (
    <>
      {raft ? (
        <Sea surface={140} />
      ) : (
        <Room look="home" floor={260} furnished={false} />
      )}
      {!raft && (
        <path
          d="M50 150H270V166H250V260H232V166H88V260H70V166H50z"
          fill="#a97b4b"
        />
      )}
      <g
        className="ls-game-ease"
        style={{
          transform: `translate(160px, ${(raft ? 136 : 150) + move}px)`,
        }}
      >
        {raft ? (
          <>
            {list(5).map((i) => (
              <rect
                key={i}
                x={-70 + i * 28}
                y="-12"
                width="26"
                height="24"
                rx="8"
                fill="#a97b4b"
                stroke="#6b4a22"
                strokeWidth="2"
              />
            ))}
            <rect
              x="-28"
              y="-50"
              width="56"
              height="38"
              fill="#e2574c"
              stroke={ink}
              strokeWidth="3"
            />
          </>
        ) : object === 'book' ? (
          <path
            d="M-58-26H58V0H-58zM-50-18H58M-50-10H58"
            fill="#3f7fb5"
            stroke={ink}
            strokeWidth="3"
          />
        ) : (
          <path
            d="M-26 0V-12H26V0zM-20-12V-50H20V-12zM-28-50L0-74 28-50z"
            fill="#f2b01e"
            stroke={ink}
            strokeWidth="3"
          />
        )}
      </g>
      <Forces x={340} y={134} up={up} down={down} />
    </>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup, outcome } = props;
  const tested = wasTested(outcome);
  switch (level.mode) {
    case 'balance':
      return <Balance {...props} />;
    case 'drop': {
      const open = setup.canopy === 'open';
      const half = 20 + Number(setup.area) * 1.2;
      const time = fallTime(setup);
      return (
        <>
          <Outdoor look="meadow" horizon={232} />
          <path
            d="M40 232V30M90 232V30M40 70L90 110M90 70L40 110M40 150L90 190M90 150L40 190M30 30H130"
            stroke="#7b8894"
            strokeWidth="6"
          />
          <g
            className="ls-game-slide"
            style={{ transform: `translate(210px, ${tested ? 150 : 60}px)` }}
          >
            {open ? (
              <>
                <path
                  d={`M${-half} 0Q0-60 ${half} 0q${-half / 2}-12 ${-half} 0-${half / 2}-12-${half} 0z`}
                  fill="#e2574c"
                  stroke="#8f1d16"
                  strokeWidth="3"
                />
                <path
                  d={`M${-half} 0L-12 52M${half} 0L12 52M0-2V52`}
                  stroke={ink}
                  strokeWidth="2"
                />
              </>
            ) : (
              <path
                d="M-7-10H7L4 52H-4z"
                fill="#e2574c"
                stroke="#8f1d16"
                strokeWidth="3"
              />
            )}
            <rect
              x="-18"
              y="52"
              width="36"
              height="28"
              fill="#c99a5b"
              stroke={ink}
              strokeWidth="3"
            />
          </g>
          <circle
            cx="394"
            cy="96"
            r="54"
            fill="#fff"
            stroke="#01304c"
            strokeWidth="6"
          />
          <Label x={394} y={96} size={26}>
            {tested ? (time / 10).toFixed(1) : '?'}
          </Label>
          <Label x={394} y={118} size={15}>
            seconds
          </Label>
          <Lines
            x={394}
            y={180}
            text={
              Number(level.goal.max) > 90
                ? `Target: ${(Number(level.goal.min) / 10).toFixed(1)} or longer`
                : `Target: ${(Number(level.goal.min) / 10).toFixed(1)} to ${(Number(level.goal.max) / 10).toFixed(1)}`
            }
            width={18}
            size={16}
          />
        </>
      );
    }
    case 'hull': {
      const speed = boatSpeed(setup);
      const { drag } = HULLS[setup.hull];
      const front = {
        flat: 'L62-20V18',
        round: 'Q74-18 62 18',
        point: 'L100-14 52 18',
      }[String(setup.hull)];
      return (
        <>
          <Sea surface={146} />
          <g
            className="ls-game-slide"
            style={{
              transform: `translate(${tested ? 100 + speed * 50 : 100}px, 140px)`,
            }}
          >
            <path
              d={`M-62-20H50${front}H-50z`}
              fill="#e8772e"
              stroke={ink}
              strokeWidth="3"
            />
            <path
              d="M-36-20V-46H10V-20z"
              fill="#fff"
              stroke={ink}
              strokeWidth="3"
            />
            {list(Number(setup.power)).map((i) => (
              <path
                key={i}
                d={`M${-72 - i * 9} 0q-9 7 0 14`}
                fill="none"
                stroke="#fff"
                strokeWidth="4"
              />
            ))}
          </g>
          {tested && (
            <Arrow
              from={[440, 214]}
              to={[440 - drag * 34, 214]}
              color={downColour}
            />
          )}
          <Label x={440} y={246} size={15} anchor="end">
            {tested ? 'Water resistance' : ''}
          </Label>
          <Label
            x={24}
            y={36}
            size={17}
            anchor="start"
          >{`Target speed: ${level.goal.speed}`}</Label>
          <Label x={456} y={36} size={17} anchor="end">
            {tested
              ? `Your speed: ${Math.round(speed * 100) / 100}`
              : `Power: ${setup.power}`}
          </Label>
        </>
      );
    }
    case 'scale': {
      const mass = Number(setup.mass);
      const weight = mass * 10;
      const stretch = tested ? mass * 5 : 0;
      return (
        <>
          <Room look="lab" floor={260} furnished={false} />
          <path d="M80 16H280" stroke="#7b5b36" strokeWidth="12" />
          <g
            className="ls-game-ease"
            style={{ transform: `translate(180px, ${132 + stretch}px)` }}
          >
            <path d="M0-76V8" stroke={ink} strokeWidth="5" />
            <rect
              x={-24 - mass * 2}
              y="8"
              width={48 + mass * 4}
              height={34 + mass * 2}
              fill="#c99a5b"
              stroke={ink}
              strokeWidth="4"
            />
            <Label x={0} y={36} size={17}>{`${mass} kg`}</Label>
          </g>
          <rect
            x="150"
            y="26"
            width="60"
            height="96"
            rx="10"
            fill="#fff"
            stroke={ink}
            strokeWidth="4"
          />
          {list(9).map((i) => (
            <path
              key={i}
              d={`M156 ${36 + i * 9.6}h${i % 2 ? 10 : 18}`}
              stroke={ink}
              strokeWidth="2"
            />
          ))}
          <path
            className="ls-game-ease"
            d="M150 0H210"
            stroke="#c23b32"
            strokeWidth="5"
            style={{
              transform: `translateY(${tested ? 36 + mass * 9.6 : 36}px)`,
            }}
          />

          <Label x={362} y={92} size={16}>
            Newton-meter
          </Label>
          <Label x={362} y={128} size={26}>
            {tested ? `${weight} ${setup.unit}` : `? ${setup.unit}`}
          </Label>
          <Label
            x={362}
            y={166}
            size={16}
          >{`Target weight: ${level.goal.weight}`}</Label>
        </>
      );
    }
    case 'moon':
      return (
        <>
          <rect width="240" height="260" fill="#cfe6f5" />
          <rect x="240" width="240" height="260" fill="#1c2733" />
          <rect y="200" width="240" height="60" fill="#8fbf6a" />
          <path d="M240 204q120-22 240 0v56H240z" fill="#b9bfc4" />
          {[
            [290, 40],
            [350, 70],
            [440, 30],
            [410, 96],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="3" fill="#fff" />
          ))}
          {[90, 330].map((x, i) => (
            <g key={x}>
              <rect
                x={x - 32}
                y="142"
                width="64"
                height="58"
                fill="#c99a5b"
                stroke={i ? '#fff' : ink}
                strokeWidth="3"
              />
              <Label x={x} y={177} size={17}>
                {i === 0 || setup.massThere === 'same' ? '6 kg' : 'less?'}
              </Label>
              <Arrow
                from={[x + 58, 128]}
                to={[
                  x + 58,
                  i === 0 || setup.weightThere === 'same' ? 200 : 148,
                ]}
                color={i ? '#ff9d8a' : downColour}
              />
            </g>
          ))}
          <Label x={120} y={32} size={18}>
            Earth
          </Label>
          <Label x={360} y={32} size={18} fill="#fff">
            Moon
          </Label>
          <Label x={120} y={236} size={15}>
            Arrow: pull of gravity
          </Label>
          <Label x={360} y={244} size={15}>
            {outcome === 'solved'
              ? 'Weaker pull, same mass'
              : 'Your prediction'}
          </Label>
        </>
      );
    case 'trials':
      return (
        <>
          <rect width="480" height="260" fill="#eef4f8" />
          <path d="M80 30V206H440" fill="none" stroke={ink} strokeWidth="4" />
          {[0, 1, 2].map((n) => (
            <Label key={n} x={66} y={212 - n * 70} size={16} anchor="end">
              {String(n)}
            </Label>
          ))}
          {(['a', 'b', 'c'] as const).map((id, i) => {
            const value = [2.1, 2, 0.6][i];
            const x = 150 + i * 110;
            return (
              <g key={id}>
                <rect
                  x={x - 28}
                  y={206 - value * 70}
                  width="56"
                  height={value * 70}
                  fill={setup.odd === id ? '#f2a35e' : '#4aa3d6'}
                  stroke={setup.odd === id ? '#8a3503' : ink}
                  strokeWidth={setup.odd === id ? 5 : 2}
                />
                <Label x={x} y={196 - value * 70} size={17}>
                  {value.toFixed(1)}
                </Label>
                <Label x={x} y={230} size={15}>{`Drop ${i + 1}`}</Label>
              </g>
            );
          })}
          <Label x={250} y={252} size={15}>
            Fall time in seconds
          </Label>
        </>
      );
    default: {
      const motion = String(setup.motion);
      const sinks = outcome === 'solved';
      return (
        <>
          <Sea surface={36} deep />
          <g
            className="ls-game-slide"
            style={{ transform: `translate(140px, ${sinks ? 168 : 108}px)` }}
          >
            <path
              d="M0-44V44M-42 12q4 34 42 34t42-34M-20-22H20"
              fill="none"
              stroke="#33475a"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <circle
              cy="-54"
              r="11"
              fill="none"
              stroke="#33475a"
              strokeWidth="7"
            />
          </g>
          <Forces
            x={300}
            y={130}
            up={Number(setup.up)}
            down={Number(setup.down)}
          />
          <Label x={140} y={26} size={16}>{`Prediction: it ${motion}`}</Label>
        </>
      );
    }
  }
}
