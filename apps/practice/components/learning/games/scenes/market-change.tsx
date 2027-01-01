import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';
import { Room } from './backdrops';

function Cat({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="14" rx="26" ry="20" fill="#e8a04c" />
      <circle cx="0" cy="-12" r="20" fill="#f2b56b" />
      <path d="M-18-24l-4-16 16 8zM18-24l4-16-16 8z" fill="#e8a04c" />
      <circle cx="-7" cy="-14" r="3" fill={ink} />
      <circle cx="7" cy="-14" r="3" fill={ink} />
      <path d="M-4-5q4 4 8 0" fill="none" stroke={ink} strokeWidth="2" />
      <path
        d="M24 24q26-4 22-28"
        fill="none"
        stroke="#e8a04c"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <Label x={0} y={52} size={15}>
        Sami
      </Label>
    </g>
  );
}

/** The money laid out for counting, clear of Sami, the tray and the balance. */
function Money({ tens, ones }: { tens: number; ones: number }) {
  return (
    <g>
      <Label x={184} y={118} size={16}>
        {`10 QAR notes: ${tens}`}
      </Label>
      <g data-count="note">
        {list(tens).map((i) => (
          <g
            key={i}
            transform={`translate(${94 + (i % 5) * 40} ${127 + Math.floor(i / 5) * 28})`}
          >
            <rect
              width="36"
              height="24"
              rx="4"
              fill="#4d7d3e"
              stroke="#2f5a38"
              strokeWidth="2"
            />
            <Label x={18} y={17.5} size={14} fill="#fff">
              10
            </Label>
          </g>
        ))}
      </g>
      <Label x={384} y={118} size={16}>
        {`1 QAR coins: ${ones}`}
      </Label>
      <g data-count="coin">
        {list(Math.min(ones, 20)).map((i) => (
          <g
            key={i}
            transform={`translate(${306 + (i % 7) * 26} ${139 + Math.floor(i / 7) * 26})`}
          >
            <circle r="11" fill="#f2c14e" stroke="#8a6210" strokeWidth="2" />
            <Label x={0} y={5} size={14}>
              1
            </Label>
          </g>
        ))}
      </g>
    </g>
  );
}

/** The equation as a balance: it is level only when both sides are equal. */
function Balance({
  equation,
  missing,
  tested,
}: {
  equation: string;
  missing: number;
  tested: boolean;
}) {
  const sides = equation.replace('□', String(missing)).split(' = ');
  const [left, right] = sides.map((side) => {
    const [first, sign, second] = side.split(' ');
    return Number(first) + (sign === '+' ? 1 : -1) * Number(second ?? 0);
  });
  const tilt = tested ? Math.sign(right - left) * 5 : 0;
  return (
    <g transform="translate(188 222)" data-tilt={tilt}>
      <path d="M0 0l15 18h-30z" fill="#6b4423" />
      <g className="ls-game-ease" style={{ transform: `rotate(${tilt}deg)` }}>
        <path
          d="M-98 0H98"
          stroke={ink}
          strokeWidth="5"
          strokeLinecap="round"
        />
        {sides.map((side, i) => (
          <g key={i} transform={`translate(${i ? 62 : -62} -28)`}>
            <rect
              x="-36"
              width="72"
              height="26"
              rx="5"
              fill="#fff6e2"
              stroke="#b54708"
              strokeWidth="2"
            />
            <Label x={0} y={18.5} size={16}>
              {side}
            </Label>
          </g>
        ))}
      </g>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const built = Number(setup.tens) * 10 + Number(setup.ones);
  const headline =
    level.mode === 'add'
      ? `${level.goal.a} QAR + ${level.goal.b} QAR`
      : level.mode === 'subtract'
        ? level.goal.compare
          ? `Lamps: ${level.goal.price} QAR and ${level.goal.paid} QAR`
          : `Price ${level.goal.price} QAR · Paid ${level.goal.paid} QAR`
        : String(level.goal.equation);
  return (
    <>
      <Room look="market" floor={260} />
      {list(8).map((i) => (
        <path
          key={i}
          d={`M${i * 60} 0h60l-12 44H${i * 60 + 12}z`}
          fill={i % 2 ? '#e2574c' : '#fff3e0'}
          stroke="#b54708"
          strokeWidth="2"
        />
      ))}
      <rect y="238" width="480" height="22" fill="#a9743f" />
      <rect
        x="92"
        y="54"
        width="296"
        height="44"
        rx="8"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={240} y={84} size={20}>
        {headline}
      </Label>
      <Money tens={Number(setup.tens)} ones={Number(setup.ones)} />
      <Cat x={40} y={200} />
      <rect
        x="330"
        y="210"
        width="132"
        height="36"
        rx="8"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={396} y={235} size={16}>
        {tested ? `Tray: ${built} QAR` : 'Your money tray'}
      </Label>
      {level.mode === 'inverse' && (
        <Balance
          equation={String(level.goal.equation)}
          missing={Number(setup.missing)}
          tested={tested}
        />
      )}
    </>
  );
}
