import { shortHandAngle } from '@studytomy/game-engine/workshop-measures';
import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';
import { Room } from './backdrops';

/** Bruno the beaver builder in his workshop. */
function Bruno({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse
        cx="-30"
        cy="22"
        rx="20"
        ry="10"
        fill="#6d4c2f"
        transform="rotate(-24 -30 22)"
      />
      <ellipse cx="0" cy="0" rx="24" ry="26" fill="#8a623d" />
      <ellipse cx="0" cy="8" rx="14" ry="16" fill="#d9b382" />
      <circle cx="0" cy="-32" r="18" fill="#8a623d" />
      <circle cx="-14" cy="-46" r="7" fill="#6d4c2f" />
      <circle cx="14" cy="-46" r="7" fill="#6d4c2f" />
      <ellipse cx="0" cy="-24" rx="10" ry="8" fill="#d9b382" />
      <rect
        x="-5"
        y="-20"
        width="10"
        height="9"
        fill="#fff"
        stroke={ink}
        strokeWidth="1"
      />
      <circle cx="-7" cy="-36" r="3" fill={ink} />
      <circle cx="7" cy="-36" r="3" fill={ink} />
      <path
        d="M-18 -48a20 12 0 0 1 36 0z"
        fill="#f2b01e"
        stroke="#b9770e"
        strokeWidth="2"
      />
      <Label x={0} y={48} size={15}>
        Bruno
      </Label>
    </g>
  );
}

function RulerScene({ level, setup }: SceneProps) {
  const lengthCm = Number(level.goal.lengthCm) || 6;
  const pxPerCm = 19;
  const objectX = 70;
  const objectW = lengthCm * pxPerCm;
  const shift =
    setup.zeroAt === 'one' ? -pxPerCm : setup.zeroAt === 'gap' ? pxPerCm : 0;
  const rulerX = objectX + shift;
  return (
    <>
      <Label x={215} y={42} size={18}>
        {`Measure the ${level.goal.object} in centimetres`}
      </Label>
      {level.goal.object === 'pencil' ? (
        <g>
          <rect
            x={objectX}
            y={96}
            width={objectW - 24}
            height="20"
            fill="#f2b01e"
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d={`M${objectX + objectW - 24} 96l24 10-24 10z`}
            fill="#f2e3c6"
            stroke={ink}
            strokeWidth="2"
          />
          <path d={`M${objectX + objectW - 8} 103l8 3-8 3z`} fill={ink} />
          <rect
            x={objectX}
            y={96}
            width="14"
            height="20"
            fill="#e88ca0"
            stroke={ink}
            strokeWidth="2"
          />
        </g>
      ) : level.goal.object === 'ribbon' ? (
        <path
          d={`M${objectX} 106q${objectW / 4} -22 ${objectW / 2} 0t${objectW / 2} 0v16q-${objectW / 4} 22 -${objectW / 2} 0t-${objectW / 2} 0z`}
          fill="#c0392b"
          stroke={ink}
          strokeWidth="2"
        />
      ) : (
        <g>
          <rect
            x={objectX}
            y={94}
            width={objectW}
            height="26"
            fill="#c89b62"
            stroke="#7b5233"
            strokeWidth="3"
          />
          <path
            d={`M${objectX + 8} 107h${objectW - 16}`}
            stroke="#a67c44"
            strokeWidth="3"
          />
        </g>
      )}
      <line
        x1={objectX}
        y1={82}
        x2={objectX}
        y2={140}
        stroke="#c0392b"
        strokeWidth="3"
        strokeDasharray="5 4"
      />
      <g>
        <rect
          x={rulerX - 8}
          y={148}
          width={16 * pxPerCm}
          height="42"
          fill="#f7e7b4"
          stroke="#b9770e"
          strokeWidth="3"
        />
        {list(16).map((cm) => (
          <g key={cm}>
            <line
              x1={rulerX + cm * pxPerCm}
              y1={148}
              x2={rulerX + cm * pxPerCm}
              y2={cm % 5 === 0 ? 168 : 160}
              stroke={ink}
              strokeWidth="2"
            />
            {cm % 2 === 0 && (
              <text
                x={rulerX + cm * pxPerCm}
                y={186}
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill={ink}
              >
                {cm}
              </text>
            )}
          </g>
        ))}
      </g>
      <Label x={215} y={222} size={17}>
        {`You read: ${setup.read} cm`}
      </Label>
    </>
  );
}

/** Degrees clockwise, so the heavier side goes down. The load is on the left. */
export const balanceTilt = (loadKg: number, weightsKg: number) =>
  Math.max(-9, Math.min(9, (weightsKg - loadKg) * 4)) || 0;

function BalanceScene({ level, setup, outcome }: SceneProps) {
  const weights = Math.max(0, Math.min(8, Number(setup.weights) || 0));
  const needed = Number(level.goal.massKg) || 0;
  const tested = wasTested(outcome);
  const tilt = tested ? balanceTilt(needed, weights) : 0;
  const bigBox = 'heavier' in setup;
  return (
    <>
      <Label x={215} y={36} size={17}>
        {bigBox
          ? 'Big empty box or small brick?'
          : 'Balance the load with weights'}
      </Label>
      {/* The pans hang from the beam, so they stay level when it tilts. */}
      <line
        x1="85"
        y1="92"
        x2="345"
        y2="92"
        transform={`rotate(${tilt} 215 92)`}
        stroke={ink}
        strokeWidth="7"
        strokeLinecap="round"
      />
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(${215 + side * 100} ${92 + side * 100 * Math.sin((tilt * Math.PI) / 180)})`}
        >
          <path d="M0 0l-40 62M0 0l40 62" stroke={ink} strokeWidth="2.5" />
          <circle r="4" fill="#d9a441" stroke={ink} strokeWidth="2" />
          {side === 1 ? (
            list(weights).map((i) => (
              <g
                key={i}
                transform={`translate(${-33 + (i % 4) * 22} ${50 - Math.floor(i / 4) * 24})`}
              >
                <path
                  d="M-9 12h18l-3 -16h-12z"
                  fill="#4b5661"
                  stroke={ink}
                  strokeWidth="2"
                />
                <circle
                  cy="-8"
                  r="4"
                  fill="none"
                  stroke={ink}
                  strokeWidth="2"
                />
              </g>
            ))
          ) : bigBox ? (
            <g>
              <rect
                x="-37"
                y="30"
                width="74"
                height="32"
                fill="#b84f36"
                stroke={ink}
                strokeWidth="3"
              />
              <text
                y="51"
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill="#fff"
              >
                Brick
              </text>
            </g>
          ) : (
            <g>
              <rect
                x="-37"
                y="20"
                width="74"
                height="42"
                fill="#c89b62"
                stroke="#7b5233"
                strokeWidth="3"
              />
              <path
                d="M-37 28h74M0 20v8"
                stroke="#7b5233"
                strokeWidth="3"
                fill="none"
              />
              <text
                y="50"
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill={ink}
              >
                Load
              </text>
            </g>
          )}
          <path
            d="M-46 62h92l-12 14h-68z"
            fill="#8a8d93"
            stroke={ink}
            strokeWidth="2"
          />
        </g>
      ))}
      {bigBox && (
        <g>
          <path
            d="M6 128h52v80H6zM6 128l8-10h52l-8 10M58 128l8-10v80l-8 10"
            fill="#e3c298"
            stroke="#7b5233"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <Label x={32} y={164} size={15}>
            Empty
          </Label>
          <Label x={32} y={182} size={15}>
            box
          </Label>
        </g>
      )}
      <path d="M215 92l-22 92h44z" fill="#7b5233" />
      <rect x="168" y="184" width="94" height="12" fill="#5d3d24" />
      <Label x={315} y={222} size={16}>
        {`${weights} × ${String(level.goal.weightLabel ?? 'weights').replace(' weights', '')}`}
      </Label>
      {'label' in setup && (
        <Label x={115} y={222} size={17}>
          {`Label: ${setup.label}`}
        </Label>
      )}
      {bigBox && (
        <Label x={156} y={246} size={16}>
          {setup.heavier === 'brick'
            ? 'Heavier: the brick'
            : setup.heavier === 'bigbox'
              ? 'Heavier: the big box'
              : 'Heavier: the same'}
        </Label>
      )}
      {tested && outcome !== 'solved' && (
        <Label x={215} y={62} size={15} fill="#c0392b">
          {weights > needed
            ? 'Weights side goes down'
            : weights < needed
              ? 'Load side goes down'
              : ''}
        </Label>
      )}
    </>
  );
}

function ClockScene({ setup }: SceneProps) {
  const hour = Number(setup.hour) || 12;
  const minute = Number(setup.minute) || 0;
  const hourAngle = shortHandAngle(hour, minute);
  const minuteAngle = minute * 6;
  const hand = (angle: number, length: number) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return [
      205 + Math.cos(rad) * length,
      128 + Math.sin(rad) * length,
    ] as const;
  };
  const [hx, hy] = hand(hourAngle, 48);
  const [mx, my] = hand(minuteAngle, 72);
  return (
    <>
      <circle
        cx="205"
        cy="128"
        r="96"
        fill="#fff"
        stroke="#7b5233"
        strokeWidth="8"
      />
      {list(12).map((i) => {
        const [x, y] = hand((i + 1) * 30, 76);
        return (
          <text
            key={i}
            x={x}
            y={y + 6}
            textAnchor="middle"
            fontSize="19"
            fontWeight="700"
            fill={ink}
          >
            {i + 1}
          </text>
        );
      })}
      <line
        x1="205"
        y1="128"
        x2={hx}
        y2={hy}
        stroke="#c0392b"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <line
        x1="205"
        y1="128"
        x2={mx}
        y2={my}
        stroke="#2f6fb2"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="205" cy="128" r="8" fill={ink} />
      <Label x={205} y={24} size={16} fill="#c0392b">
        Short hand: hour
      </Label>
      <Label x={205} y={248} size={16} fill="#2f6fb2">
        Long hand: minutes
      </Label>
    </>
  );
}

/** One part of the day: where the sun or moon is, and what Bruno does. */
function DayPicture({ moment }: { moment: string }) {
  const night = moment === 'bedtime';
  const morning = moment === 'breakfast';
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <rect
        x="-40"
        y="-27"
        width="80"
        height="60"
        rx="6"
        fill={night ? '#2f3a67' : morning ? '#ffe3b8' : '#c9ecfb'}
      />
      {night ? (
        <>
          <path d="M22-20a9 9 0 1 0 9 12a8 8 0 0 1-9-12z" fill="#ffe08a" />
          <circle cx="-26" cy="-16" r="2" fill="#fff" />
          <circle cx="-6" cy="-20" r="1.6" fill="#fff" />
        </>
      ) : morning ? (
        <path d="M14 6a12 12 0 0 1 24 0z" fill="#f2a01e" />
      ) : (
        <circle cx="0" cy="-15" r="8" fill="#f2b01e" />
      )}
      {night ? (
        <g stroke={ink} strokeWidth="2">
          <path d="M-32 0v28M32 14v14" fill="none" strokeWidth="4" />
          <rect x="-30" y="12" width="62" height="11" rx="3" fill="#6aa5d8" />
          <rect x="-28" y="5" width="18" height="9" rx="4" fill="#fff" />
        </g>
      ) : (
        <g stroke={ink} strokeWidth="2">
          <path d="M-38 28h76" stroke="#7b5233" strokeWidth="5" />
          {morning ? (
            <>
              <path d="M-26 10h32a16 15 0 0 1-32 0z" fill="#5b9bd5" />
              <path d="M-22 10a12 5 0 0 1 24 0z" fill="#f6e3b4" />
              <path d="M2 4 14-6" fill="none" strokeWidth="3" />
            </>
          ) : (
            <>
              <ellipse cx="0" cy="23" rx="28" ry="3.5" fill="#fff" />
              <path d="M-18 20 0 2l18 18z" fill="#f3d9a4" />
              <path d="M-13 15h26" stroke="#4f9a4a" strokeWidth="4" />
            </>
          )}
        </g>
      )}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup, onSet } = props;
  const background = (
    <>
      <Room look="workshop" floor={226} />
      <Bruno x={430} y={150} />
    </>
  );
  if (level.mode === 'length')
    return (
      <>
        {background}
        <RulerScene {...props} />
        <rect
          className="ls-game-touch"
          x="40"
          y="70"
          width="350"
          height="130"
          fill="transparent"
          onClick={() =>
            onSet('zeroAt', setup.zeroAt === 'edge' ? 'one' : 'edge')
          }
        />
      </>
    );
  if (level.mode === 'compare') {
    const cm = Number(setup.centimetres) || 0;
    return (
      <>
        {background}
        <Label x={205} y={36} size={18}>
          Which is longer?
        </Label>
        {/* All three lengths share one scale: 1.28 units for each centimetre. */}
        <path
          data-part="ribbon"
          d="M55 86q64 -24 128 0t128 0v18q-64 24 -128 0t-128 0z"
          fill="#c0392b"
          stroke={ink}
          strokeWidth="2"
        />
        <Label x={183} y={66} size={17}>
          Ribbon: 2 m
        </Label>
        <path
          data-part="rope"
          d="M55 146h115.2"
          stroke="#a67c44"
          strokeWidth="10"
        />
        <path
          d="M57 151l5 -10M67 151l5 -10M77 151l5 -10M87 151l5 -10M97 151l5 -10M107 151l5 -10M117 151l5 -10M127 151l5 -10M137 151l5 -10M147 151l5 -10M157 151l5 -10"
          stroke="#6f4e24"
          strokeWidth="1.8"
        />
        <Label x={112} y={137} size={17}>
          Rope: 90 cm
        </Label>
        <rect
          x="55"
          y="178"
          width={cm * 1.28}
          height="22"
          data-part="said"
          fill="#7fb5b5"
          stroke={ink}
          strokeWidth="2"
        />
        <Label x={215} y={222} size={16}>
          {`You say 2 m = ${cm} cm`}
        </Label>
        <rect
          className="ls-game-touch"
          x="40"
          y="55"
          width="330"
          height="60"
          fill="transparent"
          onClick={() => onSet('longer', 'ribbon')}
        />
        <rect
          className="ls-game-touch"
          x="40"
          y="118"
          width="330"
          height="45"
          fill="transparent"
          onClick={() => onSet('longer', 'rope')}
        />
      </>
    );
  }
  if (level.mode === 'mass')
    return (
      <>
        {background}
        <BalanceScene {...props} />
        <rect
          className="ls-game-touch"
          x="255"
          y="70"
          width="130"
          height="90"
          fill="transparent"
          onClick={() =>
            onSet('weights', Math.min(8, (Number(setup.weights) || 0) + 1))
          }
        />
      </>
    );
  if (level.mode === 'capacity') {
    const fill = Math.max(0, Math.min(5, Number(setup.fill) || 0));
    return (
      <>
        {background}
        <Label x={205} y={40} size={18}>
          Fill the jug for the seedlings
        </Label>
        <path
          d="M150 70h110l-12 140h-86z"
          fill="#eaf6fb"
          stroke="#2f6fb2"
          strokeWidth="4"
        />
        <path
          d={`M${158 + (5 - fill) * 1.6} ${210 - fill * 28}h${94 - (5 - fill) * 3.2}l-4 ${fill * 28}h-86z`}
          fill="#5aa9d6"
          opacity="0.85"
        />
        {list(6).map((litre) => (
          <g key={litre}>
            <line
              x1="238"
              y1={210 - litre * 28}
              x2="262"
              y2={210 - litre * 28}
              stroke={ink}
              strokeWidth="3"
            />
            <text
              x={272}
              y={216 - litre * 28}
              fontSize="16"
              fontWeight="700"
              fill={ink}
            >
              {litre}
            </text>
          </g>
        ))}
        <Label x={205} y={242} size={17}>
          {`Jug: ${fill} litres · Label: ${setup.label}`}
        </Label>
        <rect
          className="ls-game-touch"
          x="140"
          y="60"
          width="140"
          height="160"
          fill="transparent"
          onClick={() => onSet('fill', fill >= 5 ? 0 : fill + 1)}
        />
      </>
    );
  }
  if (level.mode === 'order') {
    const names: Record<string, string> = {
      breakfast: 'Breakfast',
      lunch: 'Lunch',
      bedtime: 'Bedtime',
    };
    return (
      <>
        {background}
        <Label x={205} y={44} size={18}>
          Bruno’s day, in order
        </Label>
        {(['first', 'second', 'third'] as const).map((key, i) => (
          <g key={key}>
            <rect
              x={50 + i * 122}
              y={82}
              width="98"
              height="104"
              rx="12"
              fill="#fff"
              stroke="#7b5233"
              strokeWidth="3"
            />
            <g transform={`translate(${99 + i * 122} 118)`}>
              <DayPicture moment={String(setup[key])} />
            </g>
            <Label x={99 + i * 122} y={172} size={16}>
              {names[String(setup[key])] ?? ''}
            </Label>
            <Label x={99 + i * 122} y={70} size={15}>
              {['First', 'Next', 'Last'][i]}
            </Label>
            {i < 2 && (
              <path
                d={`M${152 + i * 122} 134h15m-7-7 7 7-7 7`}
                stroke={ink}
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        ))}
      </>
    );
  }
  return (
    <>
      {background}
      <ClockScene {...props} />
      <rect
        className="ls-game-touch"
        x="105"
        y="28"
        width="200"
        height="200"
        fill="transparent"
        onClick={() =>
          onSet(
            'minute',
            setup.minute === '0'
              ? '15'
              : setup.minute === '15'
                ? '30'
                : setup.minute === '30'
                  ? '45'
                  : '0',
          )
        }
      />
    </>
  );
}
