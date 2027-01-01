import { trial } from '@studytomy/game-engine/pulse-courier';
import { Label, wasTested, type SceneProps } from '../scene-kit';

const body = [240, 201];
const heart = [240, 131];
const lungs = [240, 56];
function Vessel({
  d,
  rich,
  name,
  active,
}: {
  d: string;
  rich: boolean;
  name: string;
  active: boolean;
}) {
  const colour = rich ? '#b53e42' : '#636d95';
  return (
    <path
      data-vessel={name}
      data-selected={active ? 'yes' : undefined}
      d={d}
      stroke={colour}
      strokeWidth={active ? 10 : 6}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}
const nodes = { heart, lungs, body };
function Arrow({
  x,
  y,
  up,
  rich,
}: {
  x: number;
  y: number;
  up: boolean;
  rich: boolean;
}) {
  return (
    <path
      d={up ? 'M-7 5L0-5l7 10Z' : 'M-7-5L0 5l7-10Z'}
      transform={`translate(${x} ${y})`}
      fill={rich ? '#b53e42' : '#636d95'}
      stroke="#fff"
      strokeWidth="1.25"
    />
  );
}
export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'sample') {
    const r = trial(level, setup);
    return (
      <>
        <rect width="480" height="260" fill="#edf3f1" />
        <rect width="480" height="38" fill="#205559" />
        <Label x={240} y={25} size={16} fill="#ffffff">
          {'Fictional pulse monitor · ' + r.seconds + ' seconds'}
        </Label>
        {[
          [r.resting, 'Resting', '#477981'],
          [r.active, 'After movement', '#b53e42'],
        ].map(([count, label, colour], i) => (
          <g key={i} transform={`translate(0 ${42 + 92 * i})`}>
            <rect
              x="16"
              y="8"
              width="448"
              height="79"
              rx="10"
              fill="#ffffff"
              stroke="#779ba0"
            />
            <Label x={128} y={29} size={16}>
              {String(label)}
            </Label>
            <rect x="26" y="40" width="300" height="13" rx="5" fill="#dbe4e2" />
            <rect
              x="26"
              y="40"
              width={(300 * Number(count)) / 66}
              height="13"
              rx="5"
              fill={String(colour)}
            />
            <Label x={385} y={49} size={20}>
              {String(count) + ' beats'}
            </Label>
            <Label x={240} y={76} size={14}>
              {tested
                ? (i === 0 ? r.restingRate : r.activeRate) + ' beats per minute'
                : 'Same recording length for both'}
            </Label>
          </g>
        ))}
        <Label x={240} y={247} size={14}>
          {'Your estimate: ' + String(setup.rate) + ' bpm'}
        </Label>
      </>
    );
  }
  const origin = String(level.goal.origin).startsWith('heart')
    ? 'heart'
    : (String(level.goal.origin) as keyof typeof nodes);
  const dest = String(setup.destination) as keyof typeof nodes;
  const from = nodes[origin],
    to = nodes[dest];
  const matched = setup.destination === level.goal.to;
  return (
    <>
      <rect width="480" height="260" fill="#f2f5ee" />
      <rect width="480" height="32" fill="#205559" />
      <Label x={240} y={21} size={16} fill="#fff">
        Circulation map · simplified, not to scale
      </Label>
      <Vessel
        name="heart-to-lungs"
        active={tested && matched && level.goal.origin === 'heart-to-lungs'}
        d="M208 121H114V56H191"
        rich={false}
      />
      <Vessel
        name="lungs"
        active={tested && matched && level.goal.origin === 'lungs'}
        d="M289 56H366V121H272"
        rich={true}
      />
      <Vessel
        name="heart-to-body"
        active={tested && matched && level.goal.origin === 'heart-to-body'}
        d="M272 141H366V201H289"
        rich={true}
      />
      <Vessel
        name="body"
        active={tested && matched && level.goal.origin === 'body'}
        d="M191 201H114V141H208"
        rich={false}
      />
      <Arrow x={114} y={89} up rich={false} />
      <Arrow x={366} y={89} up={false} rich />
      <Arrow x={366} y={168} up={false} rich />
      <Arrow x={114} y={168} up rich={false} />
      <Label x={74} y={84} size={12}>
        Less
      </Label>
      <Label x={74} y={99} size={12}>
        oxygen
      </Label>
      <Label x={404} y={84} size={12}>
        More
      </Label>
      <Label x={404} y={99} size={12}>
        oxygen
      </Label>
      <Label x={74} y={179} size={12}>
        Return
      </Label>
      <Label x={404} y={179} size={12}>
        Supply
      </Label>
      <rect
        x="191"
        y="35"
        width="98"
        height="42"
        rx="10"
        fill="#dfe9f0"
        stroke="#4a6581"
        strokeWidth="2"
      />
      <path
        transform="translate(48,7) scale(0.8)"
        d="M238 38v10m-2 1c-21-14-27 0-25 10s14 15 25 6V49m8 0c21-14 27 0 25 10s-14 15-25 6V49"
        fill="#c19198"
        stroke="#76424b"
      />
      <Label x={240} y={72} size={13}>
        Lungs
      </Label>
      <rect
        x="208"
        y="111"
        width="64"
        height="40"
        rx="10"
        fill="#f7d3bf"
        stroke="#873e3b"
        strokeWidth="2"
      />
      <path
        d="M224 121q8-8 16 0 8-8 16 0 7 9-16 21-23-12-16-21"
        fill="#b53e42"
      />
      <Label x={240} y={165} size={13}>
        Heart pump
      </Label>
      <rect
        x="191"
        y="180"
        width="98"
        height="42"
        rx="10"
        fill="#f7dec4"
        stroke="#96644b"
        strokeWidth="2"
      />
      <path
        d="M206 191h68m-68 7h68m-68 7h68"
        stroke="#b77857"
        strokeWidth="3"
      />
      <Label x={240} y={217} size={13}>
        Muscles
      </Label>
      <circle
        cx={from[0] - 50}
        cy={from[1]}
        r="9"
        fill="#f1c35e"
        stroke="#735010"
        strokeWidth="2"
      />
      <Label x={from[0] - 50} y={from[1] + 4} size={11}>
        S
      </Label>
      <circle
        cx={to[0] + 50}
        cy={to[1]}
        r="9"
        fill="#efe7c9"
        stroke="#735010"
        strokeWidth="2"
      />
      <Label x={to[0] + 50} y={to[1] + 4} size={11}>
        D
      </Label>
      {!tested || !matched ? (
        <path
          d={`M${from[0] - 50} ${from[1]} Q318 ${(from[1] + to[1]) / 2} ${to[0] + 50} ${to[1]}`}
          fill="none"
          stroke="#8a5d1b"
          strokeWidth="2"
          strokeDasharray="5 4"
        />
      ) : null}
      <rect x="0" y="231" width="480" height="29" fill="#e4e9dd" />
      <Label x={240} y={250} size={14}>
        {tested
          ? matched
            ? 'Destination matches the loop'
            : 'Proposed destination does not match'
          : 'S = start · D = selected destination · dashed = proposal'}
      </Label>
    </>
  );
}
