import {
  ACTIVITY_SHORT,
  MOMENTS,
  OUTSIDE_SHORT,
  REST_SHORT,
  SAFE_SHORT,
  STEP_SHORT,
  TEETH_SHORT,
  WASH_SHORT,
} from '@studytomy/game-engine/healthy-habits';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Crown, Outdoor, Room } from './backdrops';

function Hana({
  x,
  y,
  pose = 'stand',
}: {
  x: number;
  y: number;
  /** A learner’s activity: run, dance, sit or lie. */
  pose?: string;
}) {
  const active = pose === 'run' || pose === 'dance';
  const line = { stroke: ink, strokeWidth: 6, strokeLinecap: 'round' } as const;
  const lying = pose === 'lie';
  return (
    <g transform={`translate(${x} ${y})`} data-pose={pose}>
      {lying && (
        <path
          d="M-74 40Q-74 26-60 26H66Q82 26 82 40Q82 52 66 52H-60Q-74 52-74 40z"
          fill="#7fb5d6"
          stroke={ink}
          strokeWidth="3"
        />
      )}
      <g transform={lying ? 'translate(0 10)' : undefined}>
        {!lying && pose !== 'sit' && (
          <path
            d={
              pose === 'run'
                ? 'M-26 26l-18 12M8 28l-10 16'
                : pose === 'dance'
                  ? 'M-8 28v16M30 22l16-10'
                  : 'M-28 26v18M8 28v16'
            }
            stroke="#5d4030"
            strokeWidth="6"
            strokeLinecap="round"
          />
        )}
        {list(9).map((i) => (
          <path
            key={i}
            d={`M${-34 + i * 8} ${-18 - Math.sin((i / 8) * Math.PI) * 22}l${i < 4 ? -8 : 8} -16`}
            stroke="#6b4a2b"
            strokeWidth="7"
            strokeLinecap="round"
          />
        ))}
        <ellipse rx="44" ry="32" fill="#a9744f" stroke={ink} strokeWidth="3" />
        <ellipse
          cx="34"
          cy="4"
          rx="24"
          ry="19"
          fill="#f3ddc2"
          stroke={ink}
          strokeWidth="3"
        />
        {lying ? (
          <path
            d="M37-3q5 5 10 0"
            fill="none"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ) : (
          <circle cx="42" cy="-3" r="4" fill={ink} />
        )}
        <circle cx="57" cy="7" r="5" fill={ink} />
        {!lying && (
          <path
            d={
              pose === 'run'
                ? 'M-14 30l-8 16M22 28l18 10'
                : pose === 'dance'
                  ? 'M-26 26l-16-8M12 30l6 15'
                  : pose === 'sit'
                    ? 'M-26 30h20M6 30h22'
                    : 'M-16 30v16M20 28v18'
            }
            fill="none"
            {...line}
          />
        )}
      </g>
      {active && (
        <path
          d="M-58-6q-16 6-24 0M-56 12q-14 8-24 4"
          stroke="#2f86bd"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function Home() {
  return (
    <>
      <Outdoor look="meadow" horizon={202} />
      <path d="M28 202q90-34 190-8t234 4v62H28z" fill="#e8dcc0" />
    </>
  );
}

function Cards({
  cards,
}: {
  cards: readonly (readonly [string, string, string])[];
}) {
  return (
    <>
      {cards.map(([title, value, colour], i) => (
        <g key={`${title}-${i}`}>
          <rect
            x={36 + i * 146}
            y="132"
            width="132"
            height="84"
            rx="14"
            fill={colour}
            stroke="#7b5b36"
            strokeWidth="4"
          />
          <Lines
            x={102 + i * 146}
            y={153}
            text={title}
            size={15}
            width={16}
            fit={116}
          />
          <Lines
            x={102 + i * 146}
            y={191}
            text={value}
            size={15}
            width={16}
            fit={116}
          />
        </g>
      ))}
    </>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'move') {
    const active = setup.activity === 'run' || setup.activity === 'dance';
    const minutes = Number(setup.minutes);
    return (
      <>
        <Home />
        <circle cx="434" cy="38" r="22" fill="#ffc933" />
        <Hana x={150} y={147} pose={String(setup.activity)} />
        {tested && active && minutes > 0 && (
          <g transform="translate(290 44)">
            <path
              d="M0 18C-34-8-12-38 0-20 12-38 34-8 0 18z"
              fill="#e2574c"
              stroke={ink}
              strokeWidth="3"
            />
            <Label x={0} y={46} size={15}>
              heart beats faster
            </Label>
          </g>
        )}
        <rect
          x="316"
          y="104"
          width="132"
          height="76"
          rx="14"
          fill="#fff"
          stroke="#7b5b36"
          strokeWidth="4"
        />
        <Label x={382} y={134} size={16}>
          {ACTIVITY_SHORT[String(setup.activity)] ?? 'Activity'}
        </Label>
        <Label x={382} y={162} size={19}>{`${minutes} min`}</Label>
        <rect
          x="86"
          y="196"
          width="308"
          height="22"
          rx="11"
          fill="#e3e8ea"
          stroke={ink}
          strokeWidth="2"
        />
        <rect
          x="88"
          y="198"
          width={Math.round((minutes / 90) * 304)}
          height="18"
          rx="9"
          fill="#4b9a4f"
        />
        <Label
          x={240}
          y={244}
          size={16}
        >{`Then: ${REST_SHORT[String(setup.rest)] ?? 'rest'}`}</Label>
      </>
    );
  }
  if (level.mode === 'clean') {
    if (level.goal.kind === 'order') {
      const steps = [setup.first, setup.second, setup.third];
      return (
        <>
          <Room look="clinic" floor={260} />
          <rect
            x="150"
            y="118"
            width="180"
            height="58"
            rx="18"
            fill="#fff"
            stroke="#2f86bd"
            strokeWidth="5"
          />
          <path
            d="M240 118V76h44"
            stroke="#2f86bd"
            strokeWidth="10"
            fill="none"
            strokeLinecap="round"
          />
          {list(10).map((i) => (
            <circle
              key={i}
              cx={176 + (i % 5) * 32}
              cy={104 + Math.floor(i / 5) * 24}
              r={9 + (i % 3) * 3}
              fill="#ffffff"
              stroke="#7fc4e8"
              strokeWidth="3"
              opacity="0.9"
            />
          ))}
          <Hana x={76} y={96} />
          <Label x={240} y={36} size={18}>
            Wash with soap
          </Label>
          {steps.map((step, i) => (
            <g key={i}>
              <rect
                x={36 + i * 146}
                y="192"
                width="132"
                height="52"
                rx="12"
                fill={['#fde8e8', '#fff3d6', '#e2f2df'][i]}
                stroke="#7b5b36"
                strokeWidth="4"
              />
              <circle cx={58 + i * 146} cy="218" r="14" fill="#01304c" />
              <text
                x={58 + i * 146}
                y="224"
                textAnchor="middle"
                fontSize="16"
                fontWeight="700"
                fill="#fff"
              >
                {i + 1}
              </text>
              <Lines
                x={118 + i * 146}
                y={214}
                text={STEP_SHORT[String(step)] ?? 'Step'}
                size={14}
                width={9}
              />
            </g>
          ))}
        </>
      );
    }
    if (level.goal.kind === 'when') {
      const moments = String(level.goal.moments ?? '').split(',');
      return (
        <>
          <Room look="clinic" floor={260} />
          <Hana x={86} y={66} />
          <Label x={292} y={104} size={17}>
            When should Hana wash?
          </Label>
          <Cards
            cards={['a', 'b', 'c'].map(
              (key, i) =>
                [
                  MOMENTS[moments[i]] ?? 'Moment',
                  WASH_SHORT[String(setup[key])] ?? 'Wash',
                  ['#fde8e8', '#fff3d6', '#e2f2df'][i],
                ] as const,
            )}
          />
          <Label x={240} y={244} size={15}>
            Soap helps lift germs off hands
          </Label>
        </>
      );
    }
    return (
      <>
        <Room look="bedroom" floor={260} />
        <Hana x={118} y={82} />
        <g transform="translate(330 78) rotate(-18)">
          <rect
            x="-78"
            y="-10"
            width="130"
            height="20"
            rx="10"
            fill="#2f86bd"
          />
          <rect
            x="44"
            y="-16"
            width="42"
            height="32"
            rx="8"
            fill="#fff"
            stroke={ink}
            strokeWidth="3"
          />
          {list(4).map((i) => (
            <path
              key={i}
              d={`M${52 + i * 9} -16v-12`}
              stroke="#7fc4e8"
              strokeWidth="5"
              strokeLinecap="round"
            />
          ))}
          <ellipse cx="64" cy="-24" rx="17" ry="8" fill="#bfe6f7" />
        </g>
        <Label x={330} y={124} size={16}>
          Brush morning and night
        </Label>
        <Cards
          cards={[
            [
              'How often',
              TEETH_SHORT[String(setup.brush)] ?? 'Brush',
              '#fde8e8',
            ],
            [
              'Toothpaste',
              TEETH_SHORT[String(setup.paste)] ?? 'Paste',
              '#fff3d6',
            ],
            ['Checking', TEETH_SHORT[String(setup.help)] ?? 'Check', '#e2f2df'],
          ]}
        />
      </>
    );
  }
  if (level.goal.kind === 'outside') {
    return (
      <>
        <Outdoor look="meadow" horizon={216} />
        <circle cx="46" cy="40" r="24" fill="#ffc933" />
        <rect y="196" width="480" height="64" fill="#8fce6e" />
        <path d="M394 196V92" stroke="#7b5b36" strokeWidth="14" />
        <Crown x={394} y={70} r={46} leaf="#2f6b36" />
        <Label x={394} y={76} size={15} fill="#fff">
          shade
        </Label>
        <Hana x={136} y={82} />
        {setup.sun === 'hat' && (
          <path
            d="M150 68q20-32 40 0l12 5q-32 10-64 0z"
            fill="#f2b01e"
            stroke={ink}
            strokeWidth="3"
          />
        )}
        {list(6).map((i) => (
          <circle
            key={i}
            cx={256 + (i % 3) * 22}
            cy={76 + Math.floor(i / 3) * 22}
            r="9"
            fill="#7b2d8b"
            stroke={ink}
            strokeWidth="2"
          />
        ))}
        <Label x={278} y={56} size={15}>
          unknown berries
        </Label>
        <Cards
          cards={[
            [
              'In the sun',
              OUTSIDE_SHORT[String(setup.sun)] ?? 'Hat',
              '#fff3d6',
            ],
            [
              'Berries',
              OUTSIDE_SHORT[String(setup.unknown)] ?? 'Leave',
              '#fde8e8',
            ],
            ['Tell', OUTSIDE_SHORT[String(setup.tell)] ?? 'Adult', '#e2f2df'],
          ]}
        />
      </>
    );
  }
  return (
    <>
      <Room look="home" floor={260} furnished={false} />
      {/* The whole cabinet stands above the cards. */}
      <g transform="translate(361 28) scale(0.84) translate(-361 -28)">
        <rect
          x="286"
          y="28"
          width="150"
          height="112"
          rx="12"
          fill="#fff"
          stroke="#7b5b36"
          strokeWidth="5"
        />
        <path d="M361 28v112M286 84h150" stroke="#7b5b36" strokeWidth="4" />
        <g transform="translate(324 56)">
          <rect
            x="-14"
            y="-18"
            width="28"
            height="40"
            rx="6"
            fill="#bfe6f7"
            stroke={ink}
            strokeWidth="3"
          />
          <path d="M0-10v18M-9 0h18" stroke="#e2574c" strokeWidth="6" />
        </g>
        <g transform="translate(398 112)">
          <rect
            x="-16"
            y="-6"
            width="32"
            height="28"
            rx="6"
            fill="#f2b01e"
            stroke={ink}
            strokeWidth="3"
          />
          <path
            d="M-10-6v-8a10 10 0 0 1 20 0v8"
            stroke={ink}
            strokeWidth="5"
            fill="none"
          />
          <circle cy="8" r="4" fill={ink} />
        </g>
      </g>
      <Label x={361} y={24} size={15}>
        locked cabinet
      </Label>
      <Hana x={118} y={82} />
      <Cards
        cards={[
          [
            'What to do',
            SAFE_SHORT[String(setup.action)] ?? 'Ask adult',
            '#fde8e8',
          ],
          [
            'Who gives it',
            SAFE_SHORT[String(setup.who)] ?? 'Trusted adult',
            '#fff3d6',
          ],
          ['Stored', SAFE_SHORT[String(setup.storage)] ?? 'Locked', '#e2f2df'],
        ]}
      />
    </>
  );
}
