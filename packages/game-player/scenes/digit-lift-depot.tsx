import { bays, digitAt, journey } from '@studytomy/game-engine/digit-lift-depot';
import { Label, wasTested, type SceneProps } from '../scene-kit';

const labels = ['100,000', '10,000', '1,000', '100', '10', '1'];
function Carriage({
  value,
  marked,
  y,
}: {
  value: number;
  marked: number;
  y: number;
}) {
  return (
    <g>
      {labels.map((_, i) => {
        const bay = 5 - i;
        const x = 18 + 74 * i;
        const occupied = value >= 10 ** bay || (value === 0 && bay === 0);
        return (
          <g key={bay}>
            <rect
              x={x}
              y={y}
              rx="6"
              width="66"
              height="32"
              fill={bay === marked ? '#f8cd64' : '#e2eff5'}
              stroke={bay === marked ? '#553812' : '#5b7686'}
              strokeWidth={bay === marked ? 3 : 1}
            />
            {occupied ? (
              <Label x={x + 33} y={y + 24} size={21}>
                {String(digitAt(value, bay))}
              </Label>
            ) : (
              <path
                d={`M${x + 29} ${y + 17}h8`}
                stroke="#8297a1"
                strokeDasharray="2 2"
              />
            )}
            {bay === marked && (
              <path
                d={`M${x + 3} ${y + 11}v-7h7M${x + 63} ${y + 21}v7h-7`}
                fill="none"
                stroke="#513612"
                strokeWidth="2.5"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}
export function Scene({ level, setup, outcome }: SceneProps) {
  const a = journey(level, setup),
    tested = wasTested(outcome),
    start = Number(level.goal.start),
    from = Number(level.goal.fromBay);
  return (
    <>
      <rect width="480" height="260" fill="#e9f2ef" />
      <path d="M0 0h480v39H0z" fill="#daeadd" />
      <Label x={240} y={25} size={16}>
        Fixed place-value bays
      </Label>
      {labels.map((name, i) => (
        <Label x={51 + 74 * i} y={55} size={14} key={name}>
          {name}
        </Label>
      ))}
      <Carriage value={start} marked={from} y={66} />
      <Label x={240} y={119} size={15}>
        {'Start · ' + digitAt(start, from) + ' in the ' + bays[from]}
      </Label>
      <path
        d={`M${51 + (5 - bays.findIndex((b) => b === setup.tag)) * 74} 145l-6 -9h12z`}
        fill="#b95c21"
      >
        <title>{'Predicted column: ' + setup.tag}</title>
      </path>
      <path
        d="M28 137h424"
        stroke="#739588"
        strokeWidth="2"
        strokeDasharray="8 6"
      />
      {tested && Number.isInteger(a.result) ? (
        <>
          <Carriage value={a.result} marked={a.bay} y={151} />
          <Label x={240} y={206} size={15}>
            {'Landed · ' + a.result.toLocaleString('en-GB')}
          </Label>
        </>
      ) : (
        <Label x={240} y={173} size={15}>
          {tested
            ? 'Route outside the whole-number bays'
            : 'Choose a route, then dispatch'}
        </Label>
      )}
      <Label x={240} y={235} size={14}>
        {tested && a.via !== null
          ? 'Intermediate stop: ' + a.via.toLocaleString('en-GB')
          : 'Brass corners mark the same digit'}
      </Label>
    </>
  );
}
