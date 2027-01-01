import {
  MATERIALS,
  dryingTime,
  plungerStop,
} from '@studytomy/game-engine/weather-workshop';
import {
  Arrow,
  Label,
  Lines,
  ink,
  list,
  scatter,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Outdoor, Room } from './backdrops';

const water = '#4aa3d6';

function Jar({
  level,
  setup,
  tested,
}: {
  level: SceneProps['level'];
  setup: SceneProps['setup'];
  tested: boolean;
}) {
  const id = String(level.goal.material);
  const it = MATERIALS[id];
  const settings = [
    [
      'Shape',
      { own: 'its own', container: 'the container’s', fills: 'fills it all' }[
        String(setup.shape)
      ] ?? '',
      setup.shape === it.shape,
    ],
    ['Flows', String(setup.flow), setup.flow === it.flow],
    ['Squashes', String(setup.squash), setup.squash === it.squash],
  ] as const;
  return (
    <>
      <Room look="lab" floor={260} />
      <rect
        x="40"
        y="40"
        width="160"
        height="186"
        rx="14"
        fill="#f8fcff"
        stroke="#5d7687"
        strokeWidth="5"
      />
      <rect x="60" y="22" width="120" height="22" rx="6" fill="#8fa3b0" />
      {(id === 'juice' || id === 'oil') && (
        <path
          d="M44 138h152v74q0 10-10 10H54q-10 0-10-10z"
          fill={id === 'oil' ? '#e8bd3a' : '#ef8b3b'}
        />
      )}
      {id === 'air' &&
        scatter(14, 56, 60, 128, 150).map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="5" fill="#6d8ba0" />
        ))}
      {id === 'grain' && (
        <path
          d="M96 204l14-26 30-6 18 20-8 24-38 4z"
          fill="#dcb673"
          stroke="#8a6420"
          strokeWidth="3"
        />
      )}
      {id === 'grain' && (
        <Label x={120} y={104} size={15}>
          Seen up close
        </Label>
      )}
      <Label x={120} y={250} size={16}>
        {it.name}
      </Label>
      <rect x="236" y="44" width="220" height="172" rx="14" fill="#01304c" />
      <Label x={346} y={74} size={17} fill="#fff">
        Scanner
      </Label>
      {settings.map(([name, value, right], i) => (
        <g key={name}>
          <Label
            x={252}
            y={110 + i * 38}
            size={15}
            fill="#cfe6f5"
            anchor="start"
          >
            {name}
          </Label>
          <Label x={418} y={110 + i * 38} size={15} fill="#fff" anchor="end">
            {value}
          </Label>
          {tested && (
            <circle
              cx="436"
              cy={105 + i * 38}
              r="8"
              fill={right ? '#5fd08a' : '#ffb000'}
            />
          )}
        </g>
      ))}
    </>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'scan')
    return <Jar level={level} setup={setup} tested={tested} />;
  if (level.mode === 'syringe') {
    const stop = tested ? plungerStop(setup) : 20;
    const x = 90 + stop * 11;
    const air = setup.contents === 'air';
    return (
      <>
        <Room look="lab" floor={260} />
        <rect
          x="90"
          y="84"
          width="224"
          height="84"
          rx="6"
          fill="#fff"
          stroke="#5d7687"
          strokeWidth="5"
        />
        <rect
          x="93"
          y="88"
          width={Math.max(0, x - 93)}
          height="76"
          fill={air ? '#eef6fb' : setup.contents === 'wood' ? '#c08a4c' : water}
        />
        {air &&
          scatter(10, 100, 98, stop * 11 - 28, 58).map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4.5" fill="#6d8ba0" />
          ))}
        <rect
          className="ls-game-ease"
          x="0"
          y="86"
          width="10"
          height="80"
          fill="#33475a"
          style={{ transform: `translateX(${x}px)` }}
        />
        <rect
          className="ls-game-ease"
          x="8"
          y="118"
          width="110"
          height="16"
          fill="#8fa3b0"
          style={{ transform: `translateX(${x}px)` }}
        />
        <rect x="68" y="114" width="24" height="24" fill="#5d7687" />
        {[5, 10, 15, 20].map((ml) => (
          <g key={ml}>
            <path d={`M${90 + ml * 11} 168v12`} stroke={ink} strokeWidth="3" />
            <Label x={90 + ml * 11} y={198} size={15}>
              {String(ml)}
            </Label>
          </g>
        ))}
        <Label x={200} y={222} size={15}>
          millilitres
        </Label>
        <Label x={240} y={48}>
          {tested && !air
            ? 'The plunger will not move!'
            : `Target: ${level.goal.target} ml`}
        </Label>
      </>
    );
  }
  if (level.mode === 'dry') {
    const hours = dryingTime(setup);
    const dry = outcome === 'solved';
    const open = setup.spread === 'open';
    return (
      <>
        <rect
          width="480"
          height="260"
          fill={
            setup.warmth === 'cold'
              ? '#d3dee8'
              : setup.warmth === 'mild'
                ? '#dcedf7'
                : '#fdeec5'
          }
        />
        <path
          d="M0 188Q90 150 190 186T360 176T480 180V220H0z"
          fill="#a9c79a"
          opacity=".55"
        />
        <path
          d="M0 204Q120 182 250 202T480 196V220H0z"
          fill="#93ba7d"
          opacity=".8"
        />
        <rect y="214" width="480" height="46" fill="#9cc07a" />
        <path
          d={list(16)
            .map((i) => `M${14 + i * 30} ${228 + (i % 3) * 9}l3-7 3 7`)
            .join('')}
          stroke="#74a055"
          strokeWidth="2"
          fill="none"
        />
        {setup.warmth !== 'cold' && (
          <circle
            cx="66"
            cy="54"
            r={setup.warmth === 'hot' ? 30 : 20}
            fill="#ffc933"
          />
        )}
        {list(
          setup.wind === 'strong' ? 6 : setup.wind === 'breeze' ? 2 : 0,
        ).map((i) => (
          <path
            key={i}
            d={`M${20 + (i % 2) * 40} ${100 + i * 20}q30-12 60 0t60 0`}
            fill="none"
            stroke="#6d8ba0"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}
        <path
          d="M170 70H440M180 66V220M430 66V220"
          stroke="#7b5b36"
          strokeWidth="6"
        />
        <g
          className="ls-game-ease"
          style={{
            transform: `translate(200px, 72px) skewX(${setup.wind === 'strong' ? -14 : setup.wind === 'breeze' ? -5 : 0}deg)`,
          }}
        >
          <rect
            width={open ? 170 : 80}
            height={open ? 100 : 50}
            fill={dry ? '#ffb7a1' : '#d9705a'}
            stroke="#8f3b2a"
            strokeWidth="3"
          />
          {!open && (
            <path d="M0 16H80M0 32H80" stroke="#8f3b2a" strokeWidth="3" />
          )}
          {!dry &&
            list(open ? 7 : 4).map((i) => (
              <path
                key={i}
                d={`M${12 + i * 21} ${open ? 106 : 56}q7 10 0 15-7-5 0-15z`}
                fill={water}
              />
            ))}
        </g>
        <Label x={300} y={40}>
          {tested
            ? `This takes ${hours} ${hours === 1 ? 'hour' : 'hours'}`
            : `Dry it in ${level.goal.limit} ${level.goal.limit === 1 ? 'hour' : 'hours'}`}
        </Label>
      </>
    );
  }
  if (level.mode === 'mirror') {
    const drops = outcome === 'solved';
    return (
      <>
        <rect width="480" height="260" fill="#eee8f3" />
        {setup.air === 'damp' &&
          scatter(14, 30, 62, 170, 150).map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4" fill="#8fb6cc" />
          ))}
        <Lines
          x={108}
          y={26}
          text={
            setup.air === 'damp' ? 'Water vapour (too small to see)' : 'Dry air'
          }
          width={22}
          size={15}
        />
        <rect
          x="230"
          y="36"
          width="130"
          height="180"
          rx="8"
          fill={Number(setup.glass) <= 10 ? '#cfe8f7' : '#fbe6d2'}
          stroke="#5d7687"
          strokeWidth="7"
        />
        {drops &&
          scatter(24, 242, 48, 106, 156).map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3 + (i % 3)} fill={water} />
          ))}
        <rect
          x="406"
          y="40"
          width="20"
          height="160"
          rx="10"
          fill="#fff"
          stroke={ink}
          strokeWidth="3"
        />
        <rect
          x="410"
          y={196 - Number(setup.glass) * 2.8}
          width="12"
          height={Number(setup.glass) * 2.8}
          fill="#c23b32"
        />
        <circle
          cx="416"
          cy="204"
          r="15"
          fill="#c23b32"
          stroke={ink}
          strokeWidth="3"
        />
        <Label x={416} y={244} size={16}>{`${setup.glass} °C`}</Label>
        <Label x={295} y={244} size={16}>
          Glass
        </Label>
      </>
    );
  }
  if (level.mode === 'kettle')
    return (
      <>
        <Room look="lab" floor={212} />
        <path
          d="M40 210V150q0-34 44-34t44 34l30-26 8 10-34 40v36z"
          fill="#8fa3b0"
          stroke={ink}
          strokeWidth="4"
        />
        <path d="M66 116q18-26 36 0" fill="none" stroke={ink} strokeWidth="7" />
        <path
          d="M172 120l18-14"
          stroke={ink}
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <path
          d="M206 108q-6-30 24-32 14-24 38-8 28-2 24 24 8 24-20 26h-44q-20 2-22-10z"
          fill="#fff"
          stroke="#b8c6d0"
          strokeWidth="3"
        />
        <rect
          x="344"
          y="34"
          width="110"
          height="140"
          fill="#bfdcec"
          stroke="#7b5b36"
          strokeWidth="9"
        />
        {scatter(18, 354, 44, 90, 120).map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.6" fill={water} />
        ))}
        <Label x={176} y={152} size={16}>
          1
        </Label>
        <Label x={250} y={102} size={16}>
          2
        </Label>
        <Label x={399} y={204} size={16}>
          3
        </Label>
        <Label x={240} y={242} size={15} fill="#fff">
          {outcome === 'solved'
            ? '1 water vapour, 2 tiny drops, 3 drops of water'
            : '1 clear gap, 2 white mist, 3 cold window'}
        </Label>
      </>
    );
  const names = {
    evaporate: 'evaporates',
    condense: 'condenses',
    rain: 'rain falls',
    flow: 'flows to sea',
  };
  const spots = [
    [374, 116],
    [246, 88],
    [88, 92],
  ] as const;
  return (
    <>
      <Outdoor horizon={214} clouds={false} />
      <path d="M0 230L90 116 190 230z" fill="#8fae6c" />
      <path d="M62 152L90 116l28 32-14 8-14-7-12 9z" fill="#c3d6a4" />
      <path d="M150 222q140-14 330 0v38H150z" fill={water} />
      <path
        d="M96 128q-8 40 30 56t50 44"
        fill="none"
        stroke={water}
        strokeWidth="7"
      />
      <circle cx="444" cy="36" r="22" fill="#ffc933" />
      <path
        d="M176 70q-4-24 22-24 14-20 38-8 26-10 34 12 22 2 16 22z"
        fill="#fff"
        stroke="#b8c6d0"
        strokeWidth="3"
      />
      {[setup.one, setup.two, setup.three].map((step, i) => {
        const [x, y] =
          level.goal.from === 'hills'
            ? (
                [
                  [112, 200],
                  [374, 150],
                  [246, 88],
                ] as const
              )[i]
            : spots[i];
        return (
          <g key={i}>
            <rect
              x={x - 66}
              y={y - 16}
              width="132"
              height="30"
              rx="15"
              fill={outcome === 'solved' ? '#1d6b3a' : '#01304c'}
            />
            <Label
              x={x}
              y={y + 5}
              size={15}
              fill="#fff"
            >{`${i + 1}. ${names[String(step) as keyof typeof names]}`}</Label>
          </g>
        );
      })}
      {level.goal.from === 'hills' ? (
        <>
          <path
            d="M40 62q-4-20 20-20 14-16 34-6 26-6 30 12 18 2 14 14z"
            fill="#fff"
            stroke="#b8c6d0"
            strokeWidth="3"
          />
          {[52, 72, 92, 112].map((x) => (
            <path
              key={x}
              d={`M${x} 74l-5 16`}
              stroke={water}
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
        </>
      ) : (
        <>
          <Arrow from={[374, 196]} to={[374, 146]} color="#b54708" />
          <Arrow from={[346, 90]} to={[322, 66]} color="#b54708" />
          <Arrow from={[172, 54]} to={[136, 66]} color="#b54708" />
        </>
      )}
      <Label x={330} y={248} size={16}>
        {level.goal.from === 'hills'
          ? 'Rain is falling on the hills'
          : 'The Sun warms the sea'}
      </Label>
    </>
  );
}
