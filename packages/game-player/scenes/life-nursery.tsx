import { STAGES } from '@studytomy/game-engine/life-nursery';
import { Arrow, Label, Lines, ink, list, type SceneProps } from '../scene-kit';
import { Outdoor, Room } from './backdrops';

function StagePicture({ stage, animal }: { stage: string; animal: string }) {
  switch (stage) {
    case 'egg':
      // A locust lays its eggs together, in soil. The others lay on a leaf.
      if (animal === 'locust')
        return (
          <g>
            <path
              d="M-36-10q18-6 36-2t36-2V12Q22 32 0 34-22 32-36 12z"
              fill="#a9794a"
            />
            <path
              d="M-36-10q18-6 36-2t36-2"
              stroke="#6b4a22"
              strokeWidth="3"
              fill="none"
            />
            {list(7).map((i) => (
              <ellipse
                key={i}
                cx={-9 + (i % 3) * 9}
                cy={2 + Math.floor(i / 3) * 9}
                rx="3"
                ry="6"
                fill="#fff6d8"
                stroke="#6b4a22"
                strokeWidth="1.4"
                transform={`rotate(14 ${-9 + (i % 3) * 9} ${2 + Math.floor(i / 3) * 9})`}
              />
            ))}
          </g>
        );
      return (
        <g>
          <path d="M-30 12q30-30 60 0-30 22-60 0z" fill="#6fae55" />
          <ellipse
            cy="0"
            rx="7"
            ry="9"
            fill="#fff"
            stroke="#8fa3b0"
            strokeWidth="2"
          />
        </g>
      );
    case 'larva':
    case 'grub':
      return (
        <g>
          {list(5).map((i) => (
            <circle
              key={i}
              cx={-24 + i * 12}
              cy={i % 2 ? -3 : 3}
              r="10"
              fill={stage === 'grub' ? '#6a6f8a' : '#86b93c'}
              stroke={ink}
              strokeWidth="1.5"
            />
          ))}
          <path
            d="M-24 12v5M-12 7v5M0 12v5M12 7v5M22 12v5"
            stroke={ink}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {stage === 'larva' && (
            <path
              d="M24-6l3-9M30-5l6-7"
              stroke={ink}
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
          <circle cx="28" cy="0" r="2" fill={ink} />
        </g>
      );
    case 'pupa':
      return (
        <g>
          <path d="M-22-26H22" stroke="#7b5b36" strokeWidth="5" />
          <path
            d="M0-24q20 12 12 34-6 16-12 18-6-2-12-18-8-22 12-34z"
            fill="#9b7f3f"
            stroke="#5f4a1c"
            strokeWidth="2"
          />
          <path d="M-10-2H10M-11 8H11" stroke="#5f4a1c" strokeWidth="2" />
        </g>
      );
    case 'nymph':
      return (
        <g>
          <path
            d="M-10-6l-10-14M0-6V-22M10-6l10-14M-10 6l-10 14M0 6V22M10 6l10 14"
            stroke={ink}
            strokeWidth="2.5"
          />
          <ellipse rx="26" ry="9" fill="#8a8146" />
          <circle cx="25" r="8" fill="#8a8146" stroke={ink} />
        </g>
      );
    case 'spawn':
      return (
        <g>
          {list(9).map((i) => (
            <g key={i}>
              <circle
                cx={-18 + (i % 3) * 18}
                cy={-14 + Math.floor(i / 3) * 14}
                r="10"
                fill="#dcecf5"
                stroke="#8fb0c4"
              />
              <circle
                cx={-18 + (i % 3) * 18}
                cy={-14 + Math.floor(i / 3) * 14}
                r="3"
                fill={ink}
              />
            </g>
          ))}
        </g>
      );
    case 'tadpole':
      return (
        <g>
          <path d="M-2 0q-18-14-34 2 16 12 34 0" fill="#4a4038" />
          <ellipse cx="10" rx="18" ry="13" fill="#4a4038" />
          <circle cx="18" cy="-3" r="3" fill="#fff" />
        </g>
      );
    case 'baby':
    case 'child':
    case 'teen':
    case 'grown': {
      const size = { baby: 0.46, child: 0.64, teen: 0.79, grown: 0.9 }[stage];
      return (
        <g transform={`translate(0 ${32 - 32 * size}) scale(${size})`}>
          <g stroke={ink} strokeLinecap="round" strokeLinejoin="round">
            {[-1, 1].map((k) => (
              <g key={k} fill="none">
                <path d={`M${k * 11}-8L${k * 19} 8`} strokeWidth="9" />
                <path
                  d={`M${k * 11}-8L${k * 19} 8`}
                  stroke="#b97e54"
                  strokeWidth="5.5"
                />
                <path d={`M${k * 5} 10V30`} strokeWidth="10" />
                <path
                  d={`M${k * 5} 10V28`}
                  stroke={stage === 'baby' ? '#fff3d6' : '#33475a'}
                  strokeWidth="6.5"
                />
                <path
                  d={`M${k * 5} 32h${k * 5}`}
                  stroke={stage === 'baby' ? '#b97e54' : '#7b3f22'}
                  strokeWidth="6"
                />
              </g>
            ))}
          </g>
          <circle
            cy="-26"
            r={stage === 'baby' ? 15 : 11}
            fill="#b97e54"
            stroke={ink}
            strokeWidth="2"
          />
          {stage === 'baby' ? (
            <path
              d="M0-41q-5-6 2-8"
              stroke="#3a2418"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <path
              d="M-11-25Q-13-40 0-39T11-25Q6-33-2-32-8-31-11-25z"
              fill="#3a2418"
              stroke={ink}
              strokeWidth="1.5"
            />
          )}
          <path
            d="M-4-26v.1M4-26v.1"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M-4-20Q0-17 4-20"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M-9-15H9L13-9 10 13H-10L-13-9z"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
            fill={
              {
                baby: '#f2b01e',
                child: '#c23b32',
                teen: '#3f7fb5',
                grown: '#3d8a5a',
              }[stage]
            }
          />
        </g>
      );
    }
    default:
      if (animal === 'frog' || stage === 'froglet')
        return (
          <g transform={stage === 'froglet' ? 'scale(0.72)' : undefined}>
            {stage === 'froglet' && (
              <path d="M-22 4q-16-6-24 2 10 8 24 6z" fill="#5c9a4a" />
            )}
            <path
              d="M-20 14q-16-4-10-16M16 14q14 2 18 6"
              fill="none"
              stroke="#3f7a30"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <ellipse rx="26" ry="16" fill="#5c9a4a" />
            <circle cx="12" cy="-16" r="8" fill="#5c9a4a" />
            <circle cx="13" cy="-17" r="3.5" fill={ink} />
          </g>
        );
      if (animal === 'locust')
        return (
          <g>
            <path
              d="M-30 2q30-22 56-8l4 8-8 8h-44z"
              fill="#8aa53a"
              stroke="#4f6118"
              strokeWidth="2"
            />
            <path
              d="M-32 0Q0-24 20-8L-20 4z"
              fill="#c9b36a"
              stroke="#6b5a1f"
              strokeWidth="2"
            />
            <path
              d="M-4 6L-20-18-28 24M8 9l-4 14M18 8l5 14"
              fill="none"
              stroke="#4f6118"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M26-6l9-14" stroke="#4f6118" strokeWidth="2" />
            <circle cx="24" cy="-2" r="2.5" fill={ink} />
          </g>
        );
      if (animal === 'dragonfly')
        return (
          <g>
            <path
              d="M0 0q-18-34-30-26 0 18 30 26zM2 0q18-34 30-26 0 18-30 26zM0 2q-22 26-30 18 4-14 30-18zM2 2q22 26 30 18-4-14-30-18z"
              fill="#cfe6f5"
              stroke="#5d8aa5"
            />
            <path
              d="M-34 2H20"
              stroke="#2f7f8a"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle cx="24" r="8" fill="#2f7f8a" />
          </g>
        );
      if (animal === 'ladybird' || animal === 'beetle')
        return (
          <g>
            <path
              d="M-14-8L-29-15M-18 5H-33M-14 17L-28 26M14-8L29-15M18 5H33M14 17L28 26M-5-24L-11-33M5-24L11-33"
              stroke={ink}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="0" cy="-16" r="10" fill={ink} />
            <circle
              r="21"
              cy="4"
              fill={animal === 'ladybird' ? '#c9302a' : '#5a3b7a'}
            />
            <path d="M0-17V25" stroke={ink} strokeWidth="3" />
            {animal === 'ladybird' &&
              [
                [-10, -2],
                [10, -2],
                [-9, 12],
                [9, 12],
              ].map(([x, y]) => (
                <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill={ink} />
              ))}
          </g>
        );
      return (
        <g>
          <path
            d="M-2 0q-40-36-36-4 2 14 18 12-12 22 18 6zM2 0q40-36 36-4-2 14-18 12 12 22-18 6z"
            fill="#e8772e"
            stroke="#7a3208"
            strokeWidth="2"
          />
          <path
            d="M0-16V20"
            stroke={ink}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M0-16l-8-12M0-16l8-12" stroke={ink} strokeWidth="2" />
        </g>
      );
  }
}

function Track({
  stages,
  animal,
  y,
  solved,
  title,
}: {
  stages: readonly string[];
  animal: string;
  y: number;
  solved: boolean;
  title?: string;
}) {
  const step = stages.length === 4 ? 116 : 146;
  const first = 240 - ((stages.length - 1) * step) / 2;
  return (
    <g>
      {title && (
        <Label x={12} y={y - 48} size={16} anchor="start">
          {title}
        </Label>
      )}
      {stages.map((stage, i) => (
        <g
          key={`${i}-${stage}`}
          transform={`translate(${first + i * step} ${y})`}
        >
          <circle
            r="41"
            fill="#fff"
            stroke={solved ? '#1d6b3a' : '#7b5b36'}
            strokeWidth="4"
          />
          <StagePicture stage={stage} animal={animal} />
          {!title && (
            <Lines x={0} y={62} text={STAGES[stage]} size={15} width={13} />
          )}
          {i > 0 && (
            <Arrow from={[-step + 44, 0]} to={[-58, 0]} color="#b54708" />
          )}
        </g>
      ))}
    </g>
  );
}

const plate: Readonly<Record<string, string>> = {
  protein: '#b5542f',
  carbohydrate: '#f0cf72',
  fibre: '#6fae55',
};

function Sheep({
  x,
  y,
  scale,
  grown,
}: {
  x: number;
  y: number;
  scale: number;
  grown?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${grown ? -scale : scale} ${scale})`}
      strokeLinejoin="round"
    >
      <path
        d="M-24 10v28M-12 12v26M14 12v26M26 10v28"
        stroke={ink}
        strokeWidth="8"
      />
      <path
        d="M-24 10v24M-12 12v22M14 12v22M26 10v24"
        stroke="#4a4038"
        strokeWidth="4.5"
      />
      <path
        d="M-40 2a12 12 0 0 1 6-20 14 14 0 0 1 22-8 14 14 0 0 1 22 0 14 14 0 0 1 22 6 13 13 0 0 1 6 20 13 13 0 0 1-10 20 14 14 0 0 1-22 4 14 14 0 0 1-22 0 14 14 0 0 1-18-6 12 12 0 0 1-6-16z"
        fill="#fffdf6"
        stroke="#8f99a0"
        strokeWidth="2.5"
      />
      <path
        d="M-24-8q6-6 12 0M-4 4q6-6 12 0M8-12q6-6 12 0M-20 10q6-6 12 0"
        stroke="#c6d3db"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M34-26q16-8 24 4 10 12 4 20-8 8-16 2-14-4-14-14z"
        fill="#4a4038"
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M36-24l-14 4 6 8 10-4z" fill="#4a4038" />
      <path
        d="M34-24q-2-14 10-12 8-4 10 6-8 8-20 6z"
        fill="#fffdf6"
        stroke="#8f99a0"
        strokeWidth="2"
      />
      <circle cx="49" cy="-14" r="3.2" fill="#fff" />
      <circle cx="50" cy="-14" r="1.6" fill={ink} />
    </g>
  );
}

/** What is on each plate: pasta, beans, or a mix of vegetables. */
function Food({ id }: { id: string }) {
  if (id === 'carbohydrate')
    return (
      <g strokeLinejoin="round">
        {(
          [
            [-20, -18, 20],
            [14, -24, -35],
            [-26, 6, -20],
            [4, -2, 60],
            [26, 2, 15],
            [-8, 22, 5],
            [20, 24, -30],
          ] as const
        ).map(([x, y, turn]) => (
          <g
            key={`${x},${y}`}
            transform={`translate(${x} ${y}) rotate(${turn})`}
          >
            <path
              d="M-15-6H11L16 6H-10z"
              fill="#f2c65a"
              stroke="#a8741c"
              strokeWidth="2"
            />
            <path
              d="M-10-2H9M-8 2H11"
              stroke="#cf9a34"
              strokeWidth="1.5"
              fill="none"
            />
            <ellipse cx="13" rx="2.6" ry="5" fill="#8a5a16" />
          </g>
        ))}
      </g>
    );
  if (id === 'protein')
    return (
      <g stroke="#6d2618" strokeWidth="1.8">
        {list(12).map((n) => (
          <g
            key={n}
            transform={`translate(${-27 + (n % 4) * 18} ${-20 + Math.floor(n / 4) * 20}) rotate(${((n * 53) % 90) - 45})`}
          >
            <path
              d="M-9-2Q-8-8 0-8T9-2Q10 6 4 6 0 1-4 6-10 6-9-2z"
              fill={plate.protein}
            />
            <path
              d="M-4-5Q0-6 4-5"
              stroke="#e9a48f"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        ))}
      </g>
    );
  return (
    <g strokeLinejoin="round">
      <g stroke="#2f6b34" strokeWidth="2">
        <path d="M-24 6h12l4 22h-20z" fill="#b9d98b" />
        <path
          d="M-38 4a10 10 0 0 1 2-18 12 12 0 0 1 20-8 12 12 0 0 1 16 10 10 10 0 0 1-2 16q-18 8-36 0z"
          fill="#4f9a4a"
        />
      </g>
      <path
        d="M12-8L40-20Q44-8 38-2L14 2Q8-2 12-8z"
        fill="#ef8a34"
        stroke="#a9561a"
        strokeWidth="2"
      />
      <path
        d="M12-8Q8-2 14 2M22-12l2 6M30-15l2 7"
        stroke="#a9561a"
        strokeWidth="1.6"
        fill="none"
      />
      {(
        [
          [4, 16],
          [16, 14],
          [28, 16],
          [10, 27],
          [22, 28],
        ] as const
      ).map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="6"
          fill="#8fc75a"
          stroke="#4f8a2c"
          strokeWidth="1.8"
        />
      ))}
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const solved = outcome === 'solved';
  if (level.mode === 'cycle')
    return (
      <>
        <Outdoor look="meadow" horizon={216} />
        <Track
          stages={Object.values(setup).map(String)}
          animal={String(level.goal.animal)}
          y={118}
          solved={solved}
        />
      </>
    );
  if (level.mode === 'compare') {
    const line = (value: unknown) => [
      'egg',
      ...(value === 'nymph' ? ['nymph'] : ['grub', 'pupa']),
      'adult',
    ];
    return (
      <>
        <Outdoor look="meadow" horizon={216} />
        <g transform="translate(0 4) scale(1 0.98)">
          <Track
            stages={line(setup.beetle)}
            animal="beetle"
            y={76}
            solved={solved}
            title="Beetle"
          />
          <Track
            stages={line(setup.locust)}
            animal="locust"
            y={208}
            solved={solved}
            title="Locust"
          />
        </g>
      </>
    );
  }
  if (level.mode === 'meal') {
    const entries = Object.entries(setup);
    const needs: Readonly<Record<string, string>> = {
      repair: 'Grow and repair',
      energy: 'Energy',
      gut: 'Stay healthy',
    };
    return (
      <>
        <Room look="home" floor={260} furnished={false} />
        {entries.map(([need, food], i) => (
          <g key={need} transform={`translate(${84 + i * 156} 118)`}>
            <circle
              r="62"
              fill="#fff"
              stroke={solved ? '#1d6b3a' : '#8fa3b0'}
              strokeWidth="5"
            />
            <circle r="50" fill="#f4f7f8" />
            <Food id={String(food)} />
            <Label x={0} y={92} size={15}>
              {needs[need]}
            </Label>
            <Label x={0} y={114} size={15} fill="#8a3503">
              {food === 'fibre'
                ? 'vegetables'
                : food === 'protein'
                  ? 'beans'
                  : 'pasta'}
            </Label>
          </g>
        ))}
      </>
    );
  }
  const young = String(level.goal.young);
  const place = String(setup.place);
  return (
    <>
      {place === 'pond' && (
        <g>
          <rect width="480" height="260" fill="#8fd0ea" />
          <path d="M0 96H480V260H0z" fill="#74bcdf" />
          <path d="M0 176H480V260H0z" fill="#5da9cf" />
          <path
            d="M0 232q70-22 150-8t160-4 170-2V260H0z"
            fill="#c9ad78"
            stroke="#a98c58"
            strokeWidth="2"
          />
          {[40, 132, 300, 372, 452].map((x, i) => (
            <ellipse
              key={x}
              cx={x}
              cy={246 - (i % 2) * 6}
              rx={12 + (i % 3) * 4}
              ry="7"
              fill={i % 2 ? '#9aa3a8' : '#838d93'}
            />
          ))}
          {[52, 66, 408, 424, 440].map((x, i) => (
            <g key={x} fill="none" stroke="#2f8a72" strokeLinecap="round">
              <path
                d={`M${x} 238q${i % 2 ? 14 : -14}-32 0-62t0-${40 + i * 6}`}
                strokeWidth="6"
              />
              <path
                d={`M${x} 196l${i % 2 ? 16 : -16}-12M${x} 172l${i % 2 ? -14 : 14}-12`}
                strokeWidth="4"
              />
            </g>
          ))}
          {[
            [96, 66],
            [344, 72],
            [412, 60],
          ].map(([x, y]) => (
            <path
              key={x}
              d={`M${x} ${y}l28-5a30 8 0 1 0 0 8z`}
              fill="#4f9a4a"
              stroke="#2f6b34"
              strokeWidth="2"
            />
          ))}
          {[
            [276, 118, 5],
            [286, 100, 3.5],
            [280, 86, 2.5],
          ].map(([x, y, size]) => (
            <circle key={y} cx={x} cy={y} r={size} fill="#e6f6fc" />
          ))}
        </g>
      )}
      {place === 'field' && (
        <>
          <Outdoor look="meadow" horizon={184} />
          <path
            d="M8 190V138M48 190V138M88 190V138M0 150H100M0 170H100"
            stroke="#9a744a"
            strokeWidth="6"
          />
          {/* The lamb's mother. */}
          {young === 'lamb' && <Sheep x={366} y={150} scale={1.45} grown />}
        </>
      )}
      {place === 'nest' && (
        <>
          <Outdoor look="woodland" horizon={236} />
          <path
            d="M-6 226Q120 204 240 214T486 196"
            stroke="#7b5b36"
            strokeWidth="18"
            fill="none"
          />
          <path
            d="M356 206q26-30 58-34-6 34-50 36zM60 212q-20-30-46-32 4 32 40 36z"
            fill="#5fae58"
            stroke="#3b7d40"
            strokeWidth="2"
          />
          <path
            d="M120 156q100 90 200 0-10 60-100 60t-100-60z"
            fill="#a97b4b"
            stroke="#6b4a22"
            strokeWidth="4"
          />
        </>
      )}
      <g transform="translate(220 150)">
        {young === 'tadpole' ? (
          <g transform="scale(1.9)">
            <StagePicture stage="tadpole" animal="frog" />
          </g>
        ) : young === 'lamb' ? (
          <Sheep x={0} y={14} scale={1} />
        ) : (
          <g>
            {/* A bare blue tit chick begging: beak wide open, a little down. */}
            <g strokeLinecap="round" strokeLinejoin="round">
              <path
                d="M-14-38l-5-9M-6-42l-1-11M6-42l2-11M14-38l6-8"
                fill="none"
                stroke="#8d8f96"
                strokeWidth="2.5"
              />
              <path
                d="M-30 16c-14 0-18 10-14 20 9 2 17-4 20-10zM30 16c14 0 18 10 14 20-9 2-17-4-20-10z"
                fill="#c98a75"
                stroke={ink}
                strokeWidth="2.5"
              />
              <ellipse
                cy="24"
                rx="32"
                ry="27"
                fill="#e3a893"
                stroke={ink}
                strokeWidth="2.5"
              />
              <circle
                cy="-18"
                r="25"
                fill="#e3a893"
                stroke={ink}
                strokeWidth="2.5"
              />
              <path
                d="M-17-14 0-31l17 17L0 4z"
                fill="#ffd23f"
                stroke="#8a5b00"
                strokeWidth="2.5"
              />
              <path d="M-9-14 0-23l9 9-9 10z" fill="#d9534f" />
              <circle cx="-17" cy="-25" r="3.5" fill={ink} />
              <circle cx="17" cy="-25" r="3.5" fill={ink} />
            </g>
            {place === 'nest' && (
              <path
                d="M-88 16q88 62 176 0-14 48-88 48T-88 16z"
                fill="#b98a58"
                stroke="#6b4a22"
                strokeWidth="4"
              />
            )}
          </g>
        )}
      </g>
      <rect
        x="16"
        y="14"
        width="448"
        height="34"
        rx="8"
        fill="#fff"
        stroke={solved ? '#1d6b3a' : '#5d7687'}
        strokeWidth="3"
      />
      <Label
        x={240}
        y={37}
        size={16}
      >{`Breathes with ${setup.breathing}. Food: ${{ milk: 'milk', weed: 'pond plants', insects: 'insects' }[String(setup.feeding)]}`}</Label>
    </>
  );
}
