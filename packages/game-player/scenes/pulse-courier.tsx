import { AIR, PROCESS, trial } from '@studytomy/game-engine/pulse-courier';
import type { Level, Setup } from '@studytomy/game-engine/types';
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

const ink = '#1d1f3f',
  coral = '#e8685a',
  mint = '#8fe3cf',
  night = '#15173a';
const gasColour = {
  nitrogen: '#6d74c9',
  oxygen: coral,
  carbon: '#4a4d5c',
  other: '#c9ccd8',
} as const;
const gasName = {
  nitrogen: 'Nitrogen',
  oxygen: 'Oxygen',
  carbon: 'Carbon dioxide',
  other: 'Other gases',
} as const;

/** A fixed shuffle of the 100 grid places, so a mixture looks mixed. */
const ORDER = (() => {
  const order = Array.from({ length: 100 }, (_, i) => i);
  let seed = 7;
  for (let i = order.length - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
})();

function LabBackdrop({ title }: { title: string }) {
  return (
    <>
      <defs>
        <linearGradient id="pc-night" x2="0" y2="1">
          <stop stopColor="#15173a" />
          <stop offset="1" stopColor="#2b2f6b" />
        </linearGradient>
        <radialGradient id="pc-glow" cx=".3" cy=".45" r=".6">
          <stop stopColor="#8fe3cf" stopOpacity=".22" />
          <stop offset="1" stopColor="#8fe3cf" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill="url(#pc-night)" />
      <rect width="480" height="260" fill="url(#pc-glow)" />
      {[30, 90, 150, 210, 270, 330, 390, 450].map((x) => (
        <path key={x} d={`M${x} 34V260`} stroke="#ffffff" strokeOpacity=".05" />
      ))}
      <rect width="480" height="32" fill={night} />
      <Label x={240} y={21} size={15} fill="#ffffff">
        {title}
      </Label>
    </>
  );
}

function AirScope({
  level,
  setup,
  tested,
}: {
  level: Level;
  setup: Setup;
  tested: boolean;
}) {
  const sample = level.goal.sample as keyof typeof AIR;
  const mix = AIR[sample];
  const proposed = Number(setup.oxygen);
  // Each grid place gets a gas: the real mixture after a test, or the
  // learner's oxygen count (and unknown gases) before it.
  const gases: (keyof typeof gasColour | 'unknown')[] = [];
  if (tested)
    for (const gas of ['nitrogen', 'oxygen', 'carbon', 'other'] as const)
      for (let i = 0; i < mix[gas]; i++) gases.push(gas);
  else
    for (let i = 0; i < 100; i++)
      gases.push(i < proposed ? 'oxygen' : 'unknown');
  const place = Array<(typeof gases)[number]>(100);
  gases.forEach((gas, i) => (place[ORDER[i]] = gas));
  const main = String(setup.main) as keyof typeof gasName;
  return (
    <>
      <LabBackdrop
        title={
          (sample === 'inhaled'
            ? 'Breath scope · air breathed in'
            : 'Breath scope · air breathed out') + ' · 100 particles'
        }
      />
      <rect
        x="22"
        y="42"
        width="196"
        height="196"
        rx="18"
        fill="#1f2257"
        stroke={mint}
        strokeWidth="2"
      />
      <g data-air-sample={sample} data-shown={tested ? 'model' : 'proposal'}>
        {place.map((gas, i) => {
          const x = 37 + (i % 10) * 18.5,
            y = 57 + Math.floor(i / 10) * 18.5;
          return gas === 'unknown' ? (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="6"
              fill="none"
              stroke="#8d92c9"
              strokeDasharray="2 2"
            />
          ) : (
            <circle
              key={i}
              data-gas={gas}
              cx={x}
              cy={y}
              r="6.5"
              fill={gasColour[gas]}
              stroke="#ffffff"
              strokeOpacity=".5"
            />
          );
        })}
      </g>
      <rect x="236" y="42" width="226" height="196" rx="14" fill="#f5f3ee" />
      <Label x={349} y={66} size={15} fill={ink}>
        {tested ? 'Model sample' : 'Your proposal'}
      </Label>
      {tested ? (
        (['nitrogen', 'oxygen', 'carbon', 'other'] as const)
          .filter((gas) => mix[gas] > 0)
          .map((gas, i) => (
            <g key={gas} transform={`translate(252 ${84 + i * 27})`}>
              <circle cx="8" cy="0" r="7" fill={gasColour[gas]} />
              <Label x={24} y={5} size={13.5} fill={ink} anchor="start">
                {gasName[gas]}
              </Label>
              <Label x={196} y={5} size={13.5} fill={ink} anchor="end">
                {'about ' + mix[gas]}
              </Label>
            </g>
          ))
      ) : (
        <>
          <circle cx="260" cy="86" r="7" fill={coral} />
          <Label x={276} y={91} size={13.5} fill={ink} anchor="start">
            {'Oxygen: ' + proposed + ' of 100'}
          </Label>
          <circle
            cx="260"
            cy="113"
            r="6"
            fill="none"
            stroke="#5b5f9e"
            strokeDasharray="2 2"
          />
          <Label x={276} y={118} size={13.5} fill={ink} anchor="start">
            {'Other gases: ' + (100 - proposed)}
          </Label>
        </>
      )}
      <Label x={349} y={194} size={13.5} fill={ink}>
        {'Your main gas: ' + gasName[main]}
      </Label>
      <Label x={349} y={215} size={11.5} fill="#585b78">
        {tested ? 'Rounded, approximate;' : 'Test to see the model sample'}
      </Label>
      {tested ? (
        <Label x={349} y={230} size={11.5} fill="#585b78">
          water vapour left out
        </Label>
      ) : null}
    </>
  );
}

function BodyMap({
  level,
  setup,
  tested,
}: {
  level: Level;
  setup: Setup;
  tested: boolean;
}) {
  const process = String(level.goal.process) as keyof typeof PROCESS;
  const answer = PROCESS[process];
  const right =
    setup.place === answer.place && setup.happens === answer.happens;
  const spots = {
    chest: [120, 104],
    abdomen: [120, 150],
    muscle: [104, 214],
  } as const;
  const [mx, my] = spots[String(setup.place) as keyof typeof spots];
  const happens = {
    air: 'Air moves in and out',
    oxygen: 'Cells use oxygen to release energy',
    blood: 'Blood is pumped onwards',
  }[String(setup.happens)];
  return (
    <>
      <LabBackdrop title="Body map · simplified diagram, not to scale" />
      {/* The body, drawn as a glass figure lit from inside. */}
      <g stroke="#c7cbf2" strokeWidth="2" fill="#2a2e70">
        <circle cx="120" cy="56" r="17" />
        <path d="M112 72h16v8h-16Z" />
        <path d="M84 84q36-10 72 0l6 96q-42 8-84 0Z" />
        <path d="M90 180l-6 70h22l8-62M150 180l6 70h-22l-8-62" />
      </g>
      {/* Windpipe, ribs and lungs in the chest. */}
      <path d="M120 74V92" stroke={mint} strokeWidth="3" />
      <g data-organ="lungs">
        <path
          d="M118 92q-24-2-26 20t8 24q16 2 18-12Z"
          fill="#d98c97"
          stroke="#f2c1c7"
          strokeWidth="1.5"
        />
        <path
          d="M122 92q24-2 26 20t-8 24q-16 2-18-12Z"
          fill="#d98c97"
          stroke="#f2c1c7"
          strokeWidth="1.5"
        />
      </g>
      <g stroke="#e9ecff" strokeOpacity=".45" fill="none">
        {[98, 108, 118, 128].map((y) => (
          <path key={y} d={`M88 ${y}q32 8 64 0`} />
        ))}
      </g>
      <path
        data-organ="stomach"
        d="M112 142q-14 2-12 14t16 10q14-2 12-14"
        fill="#c79a6a"
        stroke="#ecd1ad"
        strokeWidth="1.5"
      />
      <path
        data-organ="muscle"
        d="M92 196q8-4 14 0l-2 34q-6 3-10 0Z"
        fill="#c2414b"
        stroke="#f0a3a8"
        strokeWidth="1.5"
      />
      {/* Place names, so each marker spot is labelled. */}
      <g>
        <Label x={176} y={110} size={13} fill="#e9ecff" anchor="start">
          Chest
        </Label>
        <Label x={176} y={158} size={13} fill="#e9ecff" anchor="start">
          Abdomen
        </Label>
        <Label x={176} y={218} size={13} fill="#e9ecff" anchor="start">
          Leg muscle
        </Label>
      </g>
      {tested && right && process === 'breathing' ? (
        <g data-shows="breathing">
          {/* Air in points towards the nose and mouth; air out away. */}
          <path
            d="M164 66q-10-10-26-6"
            stroke={mint}
            strokeWidth="3"
            fill="none"
          />
          <path d="M141 54l-9 6 10 5Z" fill={mint} />
          <path
            d="M108 60q-20-6-30 4"
            stroke="#b7bde8"
            strokeWidth="3"
            fill="none"
          />
          <path d="M82 58l-6 7 9 1" fill="#b7bde8" />
          <Label x={174} y={62} size={12} fill={mint} anchor="start">
            air in
          </Label>
          <Label x={66} y={62} size={12} fill="#b7bde8" anchor="end">
            air out
          </Label>
        </g>
      ) : null}
      {tested && right && process === 'respiration' ? (
        <g data-shows="respiration">
          <circle cx="60" cy="214" r="18" fill="#f7d36a" fillOpacity=".25" />
          <circle cx="60" cy="214" r="10" fill="#f7d36a" stroke="#fff2c2" />
          <path d="M72 214h18" stroke={coral} strokeWidth="2.5" />
          <Label x={60} y={244} size={11.5} fill="#f7d36a">
            cell uses oxygen
          </Label>
        </g>
      ) : null}
      {/* The learner's marker. */}
      <g data-marker={String(setup.place)} transform={`translate(${mx} ${my})`}>
        <circle
          r="9"
          fill={process === 'breathing' ? mint : '#f7d36a'}
          stroke={ink}
          strokeWidth="2"
        />
        <circle r="3" fill={ink} />
      </g>
      <rect x="260" y="48" width="202" height="190" rx="14" fill="#f5f3ee" />
      <Label x={361} y={74} size={15} fill={ink}>
        {(process === 'breathing' ? 'Breathing' : 'Respiration') + ' marker'}
      </Label>
      <Label x={361} y={104} size={13} fill="#585b78">
        Placed on
      </Label>
      <Label x={361} y={124} size={15} fill={ink}>
        {String(
          { chest: 'Chest', abdomen: 'Abdomen', muscle: 'Leg muscle' }[
            String(setup.place)
          ],
        )}
      </Label>
      <Label x={361} y={154} size={13} fill="#585b78">
        What happens
      </Label>
      {(happens ?? '').length > 22 ? (
        <>
          <Label x={361} y={174} size={13.5} fill={ink}>
            {(happens ?? '').split(' ').slice(0, 3).join(' ')}
          </Label>
          <Label x={361} y={192} size={13.5} fill={ink}>
            {(happens ?? '').split(' ').slice(3).join(' ')}
          </Label>
        </>
      ) : (
        <Label x={361} y={176} size={13.5} fill={ink}>
          {happens ?? ''}
        </Label>
      )}
      <Label
        x={361}
        y={222}
        size={12}
        fill={tested ? (right ? '#2d7d5f' : '#a2433a') : '#585b78'}
      >
        {tested
          ? right
            ? 'Matches the model'
            : 'Not where, or not what, it is'
          : 'Test to check the marker'}
      </Label>
    </>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'air')
    return <AirScope level={level} setup={setup} tested={tested} />;
  if (level.mode === 'where')
    return <BodyMap level={level} setup={setup} tested={tested} />;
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
