import { minus } from '@studytomy/game-engine/words';
import {
  CLOTHING,
  COATS,
  SEASONS,
  SYMBOLS,
  seasonLabel,
} from '@studytomy/game-engine/season-wheel';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Outdoor, Room } from './backdrops';

const ORDER = ['spring', 'summer', 'autumn', 'winter'] as const;

/** Alba. In the diary she also wears the clothes the learner chose. */
function Fox({
  x,
  y,
  coat,
  wears,
}: {
  x: number;
  y: number;
  coat: string;
  wears?: string;
}) {
  const fill =
    coat === 'white-thick'
      ? '#ffffff'
      : coat === 'brown-thin'
        ? '#b07a45'
        : '#d8c3a5';
  const shade =
    coat === 'white-thick'
      ? '#d5dfe6'
      : coat === 'brown-thin'
        ? '#8a5c32'
        : '#b9a283';
  const line = {
    stroke: ink,
    strokeWidth: 3,
    strokeLinejoin: 'round',
  } as const;
  const body =
    'M-46 22Q-46-6-14-7H16Q42-6 46 18Q44 48 20 49Q0 52-22 50Q-46 46-46 22z';
  const legs = [-33, 27];
  return (
    <g transform={`translate(${x} ${y})`} data-coat={coat} data-wears={wears}>
      {legs.map((left) => (
        <path
          key={left}
          d={`M${left + 13} 40V65h13V40z`}
          fill={shade}
          {...line}
        />
      ))}
      <path
        d="M-38 12Q-66 4-74 30Q-78 58-52 60Q-36 56-32 40z"
        fill={fill}
        {...line}
      />
      {coat.startsWith('patchy') && (
        <ellipse cx="-58" cy="42" rx="12" ry="11" fill="#ffffff" />
      )}
      {legs.map((left) => (
        <path
          key={left}
          d={`M${left - 4} 38V67h14V38z`}
          fill={fill}
          {...line}
        />
      ))}
      <path d={body} fill={fill} {...line} />
      {coat.startsWith('patchy') && (
        <ellipse cx="-14" cy="14" rx="20" ry="13" fill="#ffffff" />
      )}
      {(wears === 'waterproof-boots' ||
        wears === 'thick-coat' ||
        wears === 'jumper-trousers') && (
        <g>
          <path
            d={body}
            fill={
              wears === 'waterproof-boots'
                ? '#f2c230'
                : wears === 'thick-coat'
                  ? '#3b6ea5'
                  : '#c4523a'
            }
            {...line}
          />
          <path
            d={
              wears === 'waterproof-boots'
                ? 'M10-6V48'
                : wears === 'thick-coat'
                  ? 'M-24-5V49M-4-6V50M16-6V48'
                  : 'M-45 14H45M-44 28H45'
            }
            fill="none"
            stroke={wears === 'jumper-trousers' ? '#fbe7c0' : ink}
            strokeWidth={wears === 'jumper-trousers' ? 5 : 2}
          />
        </g>
      )}
      {(wears === 'hat-shorts' || wears === 'jumper-trousers') && (
        <path
          d={`M-45 34H-16V${wears === 'hat-shorts' ? 54 : 64}H-40z`}
          fill="#2f6f8f"
          {...line}
        />
      )}
      {(wears === 'waterproof-boots' || wears === 'thick-coat') &&
        legs.map((left) => (
          <path
            key={left}
            d={`M${left - 5} 52h16v9h7v8h-23z`}
            fill={wears === 'waterproof-boots' ? '#d93a2b' : '#24476b'}
            {...line}
          />
        ))}
      <path d="M25-22L20-50L42-33zM50-32L64-50L67-20z" fill={fill} {...line} />
      <path d="M28-27l-3-14 10 8zM54-31l7-10 2 14z" fill={shade} />
      <path
        d="M22-8Q20-34 45-34Q64-34 69-15L92-6Q94 2 84 3Q68 14 48 15Q24 14 22-8z"
        fill={fill}
        {...line}
      />
      <circle cx="52" cy="-13" r="4" fill={ink} />
      <circle cx="53.4" cy="-14.4" r="1.3" fill="#fff" />
      <circle cx="90" cy="-4" r="5" fill={ink} />
      <path
        d="M84 4Q74 5 68 1"
        fill="none"
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {wears === 'hat-shorts' && (
        <g fill="#f3d27a" {...line}>
          <path d="M26-34Q28-56 46-56Q63-55 63-34z" />
          <path d="M14-32Q44-44 76-32Q46-24 14-32z" />
        </g>
      )}
      {wears === 'thick-coat' && (
        <g {...line}>
          <path d="M24-28Q24-54 45-54Q65-53 66-28z" fill="#c4523a" />
          <path d="M21-34H69V-24H21z" fill="#fbe7c0" />
          <circle cx="45" cy="-57" r="7" fill="#fbe7c0" />
        </g>
      )}
      {wears === 'waterproof-boots' && (
        <path
          d="M18 2Q14-38 45-38Q58-38 63-28Q42-30 38-8Q38 4 44 15Q24 14 18 2z"
          fill="#f2c230"
          {...line}
        />
      )}
    </g>
  );
}

function Wheel({ active }: { active: string }) {
  const paths = [
    'M150 130 L150 34 A96 96 0 0 1 246 130 Z',
    'M150 130 L246 130 A96 96 0 0 1 150 226 Z',
    'M150 130 L150 226 A96 96 0 0 1 54 130 Z',
    'M150 130 L54 130 A96 96 0 0 1 150 34 Z',
  ];
  const labelSpots: [number, number][] = [
    [188, 86],
    [188, 180],
    [112, 180],
    [112, 86],
  ];
  return (
    <g>
      {ORDER.map((season, i) => (
        <path
          key={season}
          d={paths[i]}
          fill={SEASONS[season].colour}
          stroke={active === season ? '#b54708' : ink}
          strokeWidth={active === season ? 7 : 3}
        />
      ))}
      {ORDER.map((season, i) => (
        <Label key={season} x={labelSpots[i][0]} y={labelSpots[i][1]} size={15}>
          {seasonLabel(season)}
        </Label>
      ))}
      <circle
        cx="150"
        cy="130"
        r="17"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
    </g>
  );
}

/** A six-sided snowflake. */
const Flake = ({ x, y }: { x: number; y: number }) => (
  <g
    transform={`translate(${x} ${y})`}
    stroke="#2a78aa"
    strokeWidth="2.2"
    strokeLinecap="round"
    fill="none"
  >
    {list(6).map((i) => (
      <path key={i} d="M0 0V-10M-3-8L0-5L3-8" transform={`rotate(${i * 60})`} />
    ))}
  </g>
);

function WeatherIcon({
  symbol,
  x,
  y,
}: {
  symbol: string;
  x: number;
  y: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {symbol === 'sunny' && (
        <>
          <circle r="26" fill="#ffc933" stroke={ink} strokeWidth="3" />
          {list(8).map((i) => (
            <path
              key={i}
              d="M0 -34 V-46"
              stroke="#e08a3c"
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${i * 45})`}
            />
          ))}
        </>
      )}
      {symbol !== 'sunny' && (
        <path
          d="M-38 18 a24 24 0 0 1 8 -47 a30 30 0 0 1 54 -8 a22 22 0 0 1 14 55z"
          fill="#c9d4dc"
          stroke={ink}
          strokeWidth="3"
        />
      )}
      {symbol === 'rainy' &&
        list(4).map((i) => (
          <path
            key={i}
            d={`M${-30 + i * 20} 28 l-7 22`}
            stroke="#2f86bd"
            strokeWidth="6"
            strokeLinecap="round"
          />
        ))}
      {symbol === 'snowy' &&
        list(4).map((i) => <Flake key={i} x={-33 + i * 24} y={44} />)}
      {symbol === 'windy' &&
        list(3).map((i) => (
          <path
            key={i}
            d={`M-42 ${30 + i * 16} q42 -16 84 0`}
            fill="none"
            stroke="#7b8a94"
            strokeWidth="6"
            strokeLinecap="round"
          />
        ))}
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);

  if (level.mode === 'daylight') {
    const heights: Record<string, number> = {
      low: 52,
      'medium-low': 84,
      medium: 112,
      high: 148,
    };
    const h = heights[String(setup.sunPath)] ?? 80;
    const hours = Number(setup.dayLength);
    const neverRises = setup.sunPath === 'never-rises';
    // The land shows the month in the story, whatever the learner sets.
    const month = String(level.solution.sunPath);
    return (
      <>
        <Outdoor
          look={
            month === 'low'
              ? 'winter'
              : month === 'medium-low'
                ? 'orchard'
                : 'meadow'
          }
          horizon={196}
        />
        {!neverRises && (
          <path
            d={`M182 196 Q322 ${196 - h * 2} 462 196`}
            fill="none"
            stroke="#e08a3c"
            strokeWidth="5"
            strokeDasharray="10 8"
          />
        )}
        {neverRises ? (
          <circle
            cx="240"
            cy="226"
            r="18"
            fill="#ffc933"
            fillOpacity=".35"
            stroke={ink}
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        ) : (
          <circle
            cx="322"
            cy={196 - h}
            r="24"
            fill="#ffc933"
            stroke={ink}
            strokeWidth="3"
          />
        )}
        <Label
          x={neverRises ? 330 : 322}
          y={neverRises ? 150 : Math.max(17, 160 - h)}
          size={16}
        >
          {neverRises ? 'Sun stays below the horizon' : 'Sun’s path'}
        </Label>
        <g transform="translate(92 158) scale(.8)">
          <Fox x={0} y={0} coat={String(setup.coat)} />
        </g>
        <Label x={112} y={238} size={15}>
          {COATS[String(setup.coat)] ?? 'Alba’s coat'}
        </Label>
        <rect
          x="268"
          y="214"
          width="180"
          height="20"
          rx="10"
          fill="#fff"
          stroke={ink}
          strokeWidth="3"
        />
        <rect
          x="268"
          y="214"
          width={Math.min(180, hours * 10)}
          height="20"
          rx="10"
          fill="#f6c945"
        />
        <Label x={358} y={254} size={16}>
          {`Daylight: about ${hours} hours`}
        </Label>
      </>
    );
  }

  if (level.mode === 'record') {
    const temp = Number(setup.temperature);
    return (
      <>
        <Room look="home" floor={260} furnished={false} />
        <rect
          x="42"
          y="28"
          width="250"
          height="204"
          rx="12"
          fill="#fff"
          stroke={ink}
          strokeWidth="4"
        />
        <Label x={167} y={60} size={18}>
          Weather diary
        </Label>
        <WeatherIcon symbol={String(setup.symbol)} x={132} y={118} />
        <Label x={132} y={196} size={17}>
          {SYMBOLS[String(setup.symbol)] ?? 'Weather'}
        </Label>
        <g>
          <rect
            x="238"
            y="70"
            width="20"
            height="104"
            rx="10"
            fill="#eef3f6"
            stroke={ink}
            strokeWidth="3"
          />
          <rect
            x="242"
            y={170 - Math.max(0, Math.min(96, (temp + 5) * 2.6))}
            width="12"
            height={Math.max(4, Math.min(96, (temp + 5) * 2.6))}
            fill="#d93a2b"
          />
          <circle
            cx="248"
            cy="183"
            r="15"
            fill="#d93a2b"
            stroke={ink}
            strokeWidth="3"
          />
          <Label x={248} y={219} size={16}>
            {`${minus(temp)} °C`}
          </Label>
        </g>
        <Fox
          x={382}
          y={118}
          // A coat changes with the season, never with one day's weather.
          coat={
            Number(level.solution.temperature) >= 20 ? 'brown-thin' : 'patchy'
          }
          wears={
            level.goal.thirdKind === 'clothing'
              ? String(setup.third)
              : undefined
          }
        />
        <Lines
          x={382}
          y={210}
          size={15}
          width={20}
          text={
            level.goal.thirdKind === 'season'
              ? `Season: ${seasonLabel(setup.third)}`
              : (CLOTHING[String(setup.third)] ?? 'My clothes')
          }
        />
        {tested && outcome === 'solved' && (
          <Label x={382} y={44} size={16}>
            Diary complete!
          </Label>
        )}
      </>
    );
  }

  // seasons
  const season = String(setup.season);
  const coat =
    season === 'winter'
      ? 'white-thick'
      : season === 'summer'
        ? 'brown-thin'
        : 'patchy';
  return (
    <>
      <Room look="home" floor={260} furnished={false} />
      <Wheel active={season} />
      {ORDER.map((s, i) => (
        <rect
          key={s}
          className="ls-game-touch"
          x={i < 2 ? 150 : 54}
          y={i === 0 || i === 3 ? 34 : 130}
          width="96"
          height="96"
          fill="transparent"
          onClick={() => onSet('season', s)}
        />
      ))}
      <Fox x={372} y={128} coat={coat} />
      <Label x={372} y={216} size={16}>
        {`Alba in ${seasonLabel(season).toLowerCase()}`}
      </Label>
      {season === 'spring' &&
        list(5).map((i) => (
          <g
            key={i}
            transform={`translate(${304 + i * 30} ${30 + (i % 2) * 20})`}
          >
            {list(5).map((n) => (
              <ellipse
                key={n}
                cy="-6"
                rx="4.6"
                ry="6"
                fill="#f7bcd2"
                stroke="#b45a7f"
                strokeWidth="1.4"
                transform={`rotate(${n * 72})`}
              />
            ))}
            <circle r="3.4" fill="#f2c94c" />
          </g>
        ))}
      {season === 'autumn' &&
        list(6).map((i) => (
          <g
            key={i}
            transform={`translate(${298 + i * 28} ${28 + (i % 3) * 15}) rotate(${i * 47})`}
          >
            <path
              d="M-12 0Q-2-11 12 0Q-2 11-12 0z"
              fill={['#e08a3c', '#c4523a', '#d9a62e'][i % 3]}
              stroke="#7a3f17"
              strokeWidth="1.6"
            />
            <path d="M-17 0H9" stroke="#7a3f17" strokeWidth="1.6" />
          </g>
        ))}
      {season === 'winter' &&
        list(6).map((i) => (
          <Flake key={i} x={300 + i * 30} y={30 + (i % 2) * 22} />
        ))}
      {season === 'summer' && (
        <circle
          cx="440"
          cy="40"
          r="24"
          fill="#ffc933"
          stroke={ink}
          strokeWidth="3"
        />
      )}
    </>
  );
}
