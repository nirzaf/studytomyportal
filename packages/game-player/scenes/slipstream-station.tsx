import { useId } from 'react';
import type { Setup } from '@studytomy/game-engine/types';
import {
  weight,
  net,
  observation,
  reference,
  shapes,
  surfaces,
  soles,
} from '@studytomy/game-engine/slipstream-station';
import {
  Arrow,
  Label,
  fitSize,
  wasTested,
  type SceneProps,
  type ModelProps,
} from '../scene-kit';
import { bench, grip, useTrial } from './physics-kit';
import type { Model3D } from '../three-d/model';

const pale = '#e9f5ec',
  mint = '#90e5d5',
  amber = '#ffd17c',
  dark = '#15384a',
  metal = '#7ea7a9';
const left = '#82dded',
  right = '#ffbd73';
function Harbour({ id, title }: { id: string; title: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor="#0c213c" />
          <stop offset="1" stopColor="#197378" />
        </linearGradient>
        <linearGradient id={id + 'glass'} x2="0" y2="1">
          <stop stopColor="#487d91" stopOpacity=".9" />
          <stop offset="1" stopColor="#193e58" />
        </linearGradient>
        <linearGradient id={id + 'deck'} x1="0" x2="1" y2="1">
          <stop stopColor="#377275" />
          <stop offset="1" stopColor="#203f51" />
        </linearGradient>
        <linearGradient id={id + 'gold'} x1="0" x2="1" y2="1">
          <stop stopColor="#fff0b0" />
          <stop offset=".44" stopColor="#ffb35b" />
          <stop offset="1" stopColor="#a9582c" />
        </linearGradient>
        <pattern
          id={id + 'grid'}
          width="13"
          height="13"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0H13V13"
            stroke="#7edacc"
            strokeOpacity=".11"
            strokeWidth=".75"
            fill="none"
          />
        </pattern>
        <pattern
          id={id + 'tread'}
          width="11"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M-3 2L5 7 14 2"
            stroke="#133547"
            strokeWidth="2"
            fill="none"
          />
        </pattern>
        <radialGradient id={id + 'lamp'}>
          <stop stopColor="#fde2a1" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffbb63" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}sky)`} />
      <path
        d="M0 62L64 47 105 56 159 38 211 55 254 41 301 59 350 44 398 50 456 37 480 53V260H0Z"
        fill="#133e4d"
        opacity=".78"
      />
      <g stroke="#82ded1" strokeWidth="1" opacity=".28">
        <path d="M0 70q35-5 70 0t70 0t70 0t70 0t70 0t70 0t70 0" />
        <path d="M0 246q45-5 90 0t90 0t90 0t90 0t120 0" />
      </g>
      {[22, 57, 99, 156, 216, 277, 337, 397, 452].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={7 + (i % 3) * 8}
          r={i % 3 === 1 ? 1.4 : 0.8}
          fill="#e9f8dd"
          opacity=".8"
        />
      ))}
      <rect
        x="8"
        y="9"
        width="464"
        height="25"
        rx="10"
        fill="#102f44"
        stroke="#66aaaf"
      />
      <Label x={240} y={25.5} size={fitSize([title], 13, 438)} fill={pale}>
        {title}
      </Label>
      <path d="M0 254H480" stroke="#f9bd68" opacity=".55" strokeWidth="2" />
    </>
  );
}
function Result({ line, tested }: { line: string; tested: boolean }) {
  return (
    <g data-trial-result={tested ? 'shown' : 'hidden'}>
      <rect
        x="18"
        y="227"
        width="444"
        height="23"
        rx="7"
        fill="#102e3e"
        stroke={tested ? mint : '#4d8185'}
      />
      <Label
        x={240}
        y={242.3}
        size={fitSize([line], 12, 427)}
        fill={tested ? pale : '#abe0dc'}
      >
        {line}
      </Label>
    </g>
  );
}
function Panel({
  x,
  w = 220,
  title,
  id,
}: {
  x: number;
  w?: number;
  title: string;
  id: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y="42"
        width={w}
        height="178"
        rx="13"
        fill={`url(#${id}deck)`}
        stroke="#8ba7a3"
        strokeWidth="1.3"
      />
      <rect x={x + 7} y="49" width={w - 14} height="22" rx="7" fill="#173a4a" />
      <Label x={x + w / 2} y={63.5} size={12.5} fill={pale}>
        {title}
      </Label>
      <rect
        x={x + 8}
        y="76"
        width={w - 16}
        height="111"
        rx="8"
        fill={`url(#${id}glass)`}
        stroke="#79b9c0"
      />
      <rect
        x={x + 8}
        y="76"
        width={w - 16}
        height="111"
        rx="8"
        fill={`url(#${id}grid)`}
      />
      {[x + 7, x + w - 7].map((cx) => (
        <g key={cx} stroke="#d4ad6c" strokeWidth="1.4">
          <circle cx={cx} cy="46" r="2.7" fill="#453d3b" />
          <circle cx={cx} cy="215" r="2.7" fill="#453d3b" />
        </g>
      ))}
    </g>
  );
}

function WeightStage(props: SceneProps & { id: string; frame: number }) {
  const { id, setup, outcome, level } = props,
    n = weight(setup),
    payload = Number(setup.payload);
  const marker =
    setup.arrow === 'down'
      ? ([159, 181] as const)
      : setup.arrow === 'up'
        ? ([159, 100] as const)
        : ([198, 141] as const);
  return (
    <>
      <Panel x={10} w={260} title="Payload gantry" id={id} />
      <Panel x={279} w={191} title="Model spring scale" id={id} />
      <path
        d="M45 184V79H225V184M45 79h180"
        fill="none"
        stroke="#acc5c0"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d="M45 83H225" stroke="#ffd381" strokeWidth="2" />
      <path
        d="M129 79V91l-6 3 12 4-12 4 12 4-12 4 6 4v11"
        fill="none"
        stroke="#cfdece"
        strokeWidth="2.2"
      />
      <g data-payload={payload}>
        {[0, 1, 2].slice(0, payload).map((i) => (
          <g key={i}>
            <rect
              x="99"
              y={124 + i * 12}
              width="60"
              height="12"
              rx="3"
              fill={`url(#${id}gold)`}
              stroke="#713a2d"
            />
            <path d={`M104 ${129 + i * 12}h50`} stroke="#fff0ba" opacity=".8" />
          </g>
        ))}
      </g>
      <g data-proposed-arrow={String(setup.arrow)}>
        <Arrow from={[159, 141]} to={marker} color={amber} />
      </g>
      <Label x={137} y={198} size={11} fill={pale}>
        {'Proposed gravity arrow'}
      </Label>
      {[1, 2, 3].map((i) => (
        <g
          key={i}
          onClick={
            props.readOnly || outcome === 'solved'
              ? undefined
              : () => props.onSet('payload', i)
          }
          className="ls-game-touch"
        >
          <rect
            x={30 + (i - 1) * 76}
            y="202"
            width="68"
            height="15"
            rx="4"
            fill={payload === i ? '#90dfc6' : '#214858'}
            stroke="#78aaa9"
          />
          <Label
            x={64 + (i - 1) * 76}
            y={213}
            size={9.4}
            fill={payload === i ? dark : pale}
          >{`${i} block${i === 1 ? '' : 's'}`}</Label>
        </g>
      ))}
      <rect
        x="311"
        y="84"
        width="53"
        height="104"
        rx="8"
        fill="#e7ece1"
        stroke="#8fa9a0"
        strokeWidth="2"
      />
      {[0, 2, 4, 6].map((v) => (
        <g key={v}>
          <path
            d={`M321 ${174 - v * 13}h17`}
            stroke="#224450"
            strokeWidth="2"
          />
          <Label x={348} y={177 - v * 13} size={12} fill={dark}>
            {String(v)}
          </Label>
        </g>
      ))}
      <path
        data-scale-reading={n}
        d={`M307 ${174 - n * 13}h17l-6-5m6 5l-6 5`}
        stroke="#dc632c"
        strokeWidth="3.2"
        fill="none"
      />
      <Label x={410} y={113} size={15} fill={amber}>{`${n} N`}</Label>
      <Label x={410} y={131} size={10.5} fill={pale}>
        {'Force reading'}
      </Label>
      <Label x={410} y={155} size={10.5} fill={pale}>
        {'Selected unit'}
      </Label>
      <Label x={410} y={171} size={14} fill={mint}>
        {String(setup.unit)}
      </Label>
      <Label
        x={374}
        y={207}
        size={11}
        fill={pale}
      >{`Target: ${level.goal.target} N`}</Label>
    </>
  );
}
function TrolleyStage(props: SceneProps & { id: string; frame: number }) {
  const { setup, id, frame, outcome } = props;
  const l = Number(setup.left),
    r = Number(setup.right),
    tested = wasTested(outcome);
  const x = tested ? 177 + 77 * frame + 4 * net(setup) * frame * frame : 177;
  return (
    <>
      <Panel x={10} w={460} title="Opposed winch apparatus" id={id} />
      <g stroke="#98a8a5" strokeWidth="2">
        <path d="M31 177H449M31 186H449" />
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M${38 + i * 24} 174v16`} />
        ))}
      </g>
      <g transform="translate(39 123)">
        <rect
          x="-12"
          y="-24"
          width="34"
          height="55"
          rx="5"
          fill="#325565"
          stroke="#98b0b3"
        />
        <circle
          cx="5"
          cy="3"
          r="13"
          fill="#b8bdab"
          stroke="#183849"
          strokeWidth="3"
        />
        <circle cx="5" cy="3" r="5" fill="#b26941" />
      </g>
      <g transform="translate(441 123)">
        <rect
          x="-22"
          y="-24"
          width="34"
          height="55"
          rx="5"
          fill="#325565"
          stroke="#98b0b3"
        />
        <circle
          cx="-5"
          cy="3"
          r="13"
          fill="#b8bdab"
          stroke="#183849"
          strokeWidth="3"
        />
        <circle cx="-5" cy="3" r="5" fill="#b26941" />
      </g>
      <path
        d={`M56 142H${x - 27}M${x + 27} 142H425`}
        stroke="#d3dec9"
        strokeWidth="1.8"
        strokeDasharray="3 3"
      />
      <g data-trolley-x={x} transform={`translate(${x} 145)`}>
        <rect
          x="-30"
          y="-13"
          width="60"
          height="23"
          rx="6"
          fill={`url(#${id}gold)`}
          stroke="#653d30"
          strokeWidth="1.5"
        />
        <rect
          x="-17"
          y="-23"
          width="34"
          height="11"
          rx="4"
          fill="#9bbab9"
          stroke="#2c4b58"
        />
        {[-21, 21].map((cx) => (
          <g key={cx}>
            <circle
              cx={cx}
              cy="15"
              r="10.5"
              fill="#142b3d"
              stroke="#8faaa6"
              strokeWidth="1.5"
            />
            <circle cx={cx} cy="15" r="4" fill="#b9cbca" />
          </g>
        ))}
      </g>
      <Label x={240} y={93} size={11} fill={pale}>
        {'Horizontal pulls · one scale'}
      </Label>
      <g data-left-force={l}>
        {l > 0 && (
          <Arrow from={[232, 108]} to={[232 - l * 12, 108]} color={left} />
        )}
        <Label x={148} y={123} size={11.5} fill={left}>{`Left ${l} N`}</Label>
      </g>
      <g data-right-force={r}>
        {r > 0 && (
          <Arrow from={[248, 108]} to={[248 + r * 12, 108]} color={right} />
        )}
        <Label x={332} y={123} size={11.5} fill={right}>{`Right ${r} N`}</Label>
      </g>
      {!(props.readOnly || outcome === 'solved') && (
        <>
          <rect
            aria-hidden="true"
            x="144"
            y="97"
            width="95"
            height="27"
            fill="transparent"
            {...grip(props, (x) =>
              props.onSet(
                'left',
                Math.max(0, Math.min(6, Math.round((232 - x) / 24) * 2)),
              ),
            )}
          />
          <rect
            aria-hidden="true"
            x="241"
            y="97"
            width="95"
            height="27"
            fill="transparent"
            {...grip(props, (x) =>
              props.onSet(
                'right',
                Math.max(0, Math.min(6, Math.round((x - 248) / 24) * 2)),
              ),
            )}
          />
        </>
      )}
      <Label x={240} y={200} size={11.2} fill={pale}>
        {'Initially rolling to the right · drag the arrows or use the controls'}
      </Label>
      <Label x={240} y={213} size={10.1} fill={mint}>
        {'Illustrative motion, not a measured distance'}
      </Label>
    </>
  );
}
function Body({
  x,
  y,
  shape,
  id,
}: {
  x: number;
  y: number;
  shape: string;
  id: string;
}) {
  const p =
    shape === 'blunt'
      ? 'M-43-20H29Q43-20 43-12V12Q43 20 29 20H-43Z'
      : shape === 'capsule'
        ? 'M-43 0Q-43-20-23-20H20Q43-20 43 0Q43 20 20 20H-23Q-43 20-43 0Z'
        : 'M-43 0Q-11-21 8-20Q40-20 43 0Q40 20 8 20Q-11 21-43 0Z';
  return (
    <g data-test-shape={shape} transform={`translate(${x} ${y})`}>
      <path d={p} fill={`url(#${id}gold)`} stroke="#70452d" strokeWidth="2" />
      <path
        d="M3-11q24-4 30 11Q27 12 3 11Z"
        fill="#387a89"
        stroke="#e2e9d8"
        strokeWidth="1.4"
      />
      <path
        d="M-11-11l-20 11 20 11"
        fill="none"
        stroke="#fbdfa6"
        strokeWidth="2"
      />
    </g>
  );
}
function Bay({
  sx,
  title,
  setup,
  id,
  level,
  tested,
  frame,
}: {
  sx: number;
  title: string;
  setup: Setup;
  id: string;
  level: SceneProps['level'];
  tested: boolean;
  frame: number;
}) {
  const cx = sx + 110;
  const fluid = level.mode === 'flow';
  const shoe = level.mode === 'grip';
  const surface = String(setup.surface);
  const sole = String(setup.sole);
  const wet = setup.ground === 'wet';
  const water = setup.medium === 'water';
  let footer = '';
  if (fluid)
    footer = `${setup.medium === 'water' ? 'Water' : 'Air'} · ${setup.speed === 'medium' ? 'medium' : setup.speed} speed`;
  else if (shoe)
    footer = `${soles[sole as keyof typeof soles]} · ${wet ? 'wet' : 'dry'} tile`;
  else
    footer = `${surfaces[surface as keyof typeof surfaces]} · ${setup.pressure} load`;
  return (
    <g data-bay={title}>
      <Panel x={sx} title={title} id={id} />
      {fluid ? (
        <>
          {water && (
            <rect
              x={sx + 9}
              y="77"
              width="202"
              height="109"
              rx="7"
              fill="#36b5b8"
              opacity=".28"
            />
          )}
          {Array.from({ length: 4 }, (_, i) => {
            const y = 91 + i * 26,
              bend = i < 2 ? -12 : 12;
            return (
              <path
                key={i}
                d={`M${sx + 204} ${y}Q${cx + 68} ${y} ${cx + 46} ${y + bend}Q${cx} ${y + bend - 2} ${cx - 46} ${y + bend}L${sx + 18} ${y}`}
                fill="none"
                stroke={water ? '#8ae7dd' : '#d4e7d6'}
                strokeOpacity=".73"
                strokeWidth="1.8"
                strokeDasharray="12 6"
                strokeDashoffset={frame * 28 * -1}
              />
            );
          })}
          <Body x={cx} y={133} shape={String(setup.shape)} id={id} />
          <path
            d={`M${sx + 57} 93H${sx + 26}l8-5m-8 5l8 5`}
            fill="none"
            stroke={mint}
            strokeWidth="1.9"
          />
          <Label x={cx} y={84.5} size={10} fill={pale}>
            {'Relative flow from right'}
          </Label>
          {tested && (
            <g data-resistance-direction="left" data-magnitude="not-to-scale">
              <Arrow from={[cx + 12, 174]} to={[cx - 18, 174]} color={amber} />
              <Label x={cx + 59} y={171} size={10} fill={amber}>
                {'Drag direction'}
              </Label>
              <Label x={cx + 59} y={182} size={9} fill={pale}>
                {'Not to scale'}
              </Label>
            </g>
          )}
        </>
      ) : shoe ? (
        <>
          <rect
            x={sx + 23}
            y="158"
            width="174"
            height="20"
            rx="3"
            stroke="#c5c9b8"
            fill={wet ? '#5ab8c2' : '#b6b9a5'}
          />
          {wet &&
            [13, 47, 81, 115, 149].map((i) => (
              <path
                key={i}
                d={`M${sx + 29 + i} 167q7-5 14 0`}
                stroke="#cef7ed"
                fill="none"
                opacity=".65"
              />
            ))}
          <path
            d={`M${cx - 58} 136Q${cx - 56} 118 ${cx - 34} 115L${cx + 16} 104Q${cx + 36} 104 ${cx + 44} 127L${cx + 59} 138V153H${cx - 60}Z`}
            fill={`url(#${id}gold)`}
            stroke="#754f34"
            strokeWidth="2"
          />
          <rect
            x={cx - 60}
            y="151"
            width="120"
            height="11"
            rx="4"
            fill={sole === 'grooved' ? `url(#${id}tread)` : '#81959a'}
            stroke="#263d46"
            strokeWidth="2"
          />
          {sole === 'grooved' &&
            wet &&
            [0, 25, 50, 75].map((a) => (
              <path
                key={a}
                d={`M${cx - 47 + a} 162l12 10`}
                stroke="#d6f6ec"
                strokeWidth="1.7"
                strokeDasharray="3 3"
              />
            ))}
          <Label x={cx} y={89} size={10.5} fill={pale}>
            {'Tread against the tile'}
          </Label>
        </>
      ) : (
        <>
          <path
            d={`M${sx + 25} 152H${sx + 195}`}
            stroke="#a5b7b4"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <rect
            x={sx + 28}
            y="143"
            width="164"
            height="16"
            rx="4"
            fill={
              surface === 'rough'
                ? `url(#${id}tread)`
                : surface === 'oil'
                  ? '#d5b65b'
                  : '#cad6c9'
            }
            stroke="#39515c"
          />
          <g transform={`translate(${cx} 116)`}>
            <circle r="33" fill="#173243" stroke="#bcc8b7" strokeWidth="3" />
            <circle r="20" fill="#7c9296" stroke="#1f5364" strokeWidth="4" />
            <path
              d="M-20-20L20 20M-20 20L20-20"
              stroke="#c2cbbe"
              strokeWidth="3"
            />
            <circle r="7" fill="#d1b06b" />
          </g>
          {surface === 'oil' &&
            [cx - 29, cx + 29].map((x) => (
              <ellipse key={x} cx={x} cy="160" rx="9" ry="2" fill="#fbe5a5" />
            ))}
          <path d={`M${cx} 157V178`} stroke={mint} opacity=".3" />
          <Label x={cx} y={177} size={10.5} fill={pale}>
            {'Contact opposes sliding'}
          </Label>
        </>
      )}
      <Label x={cx} y={201} size={fitSize([footer], 11, 205)} fill={pale}>
        {footer}
      </Label>
      {fluid && (
        <Label
          x={cx}
          y={213}
          size={fitSize(
            [shapes[setup.shape as keyof typeof shapes]],
            10.6,
            205,
          )}
          fill={mint}
        >
          {shapes[setup.shape as keyof typeof shapes]}
        </Label>
      )}
    </g>
  );
}
export function Scene(props: SceneProps) {
  const id = useId().replace(/:/g, ''),
    { level, setup, outcome } = props,
    tested = wasTested(outcome);
  const frame = useTrial(props, 1100);
  const title =
    level.mode === 'weight'
      ? 'SLIPSTREAM · GRAVITY GANTRY'
      : level.mode === 'vector'
        ? 'SLIPSTREAM · WINCH CONTROL'
        : level.mode === 'flow'
          ? 'SLIPSTREAM · TWIN FLOW TUNNELS'
          : 'SLIPSTREAM · CONTACT LAB';
  return (
    <>
      <Harbour id={id} title={title} />
      {level.mode === 'weight' ? (
        <WeightStage {...props} id={id} frame={frame} />
      ) : level.mode === 'vector' ? (
        <TrolleyStage {...props} id={id} frame={frame} />
      ) : (
        <>
          <Bay
            sx={10}
            title="Reference"
            setup={reference(level)}
            id={id}
            level={level}
            tested={tested}
            frame={frame}
          />
          <Bay
            sx={250}
            title="Your test"
            setup={setup}
            id={id}
            level={level}
            tested={tested}
            frame={frame}
          />
        </>
      )}
      <Result
        tested={tested}
        line={
          tested
            ? observation(level, setup)
            : 'Set the apparatus · predict · run the trial'
        }
      />
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const panel = (x: number, label: string) => {
    b.box(x, 0.12, 0, 2.95, 0.24, 1.95, '#21495a', { rough: 0.4 });
    b.box(x, 0.27, 0, 2.8, 0.12, 1.8, '#457b7e', { rough: 0.45 });
    b.box(x, 0.38, 0.88, 2.72, 0.17, 0.09, '#173b49', {
      print: { text: label, ink: pale, letters: 0.13 },
    });
    for (const dx of [-1.29, 1.29])
      for (const z of [-0.8, 0.78])
        b.disc(x + dx, 0.34, z, 0.1, 0.06, 0.1, amber, { metal: true });
  };
  const compareBay = (cx: number, s: Setup, label: string) => {
    panel(cx, label);
    if (level.mode === 'flow') {
      b.box(cx, 0.46, -0.7, 2.4, 0.16, 0.13, '#a9c2c0', { metal: true });
      b.box(cx, 0.46, 0.65, 2.4, 0.16, 0.13, '#a9c2c0', { metal: true });
      const c = s.medium === 'water' ? '#2596a7' : '#b8d9de';
      b.box(cx, 0.39, 0, 2.45, 0.08, 1.24, c, { rough: 0.15 });
      // The three side profiles share a 0.65-unit circular frontal diameter.
      // Their geometric comparison must not inadvertently vary frontal area.
      if (s.shape === 'blunt')
        b.disc(cx, 0.73, 0, 0.65, 1.42, 0.65, '#f4af55', {
          turn: [0, 0, 90],
          metal: true,
          rough: 0.3,
        });
      else if (s.shape === 'capsule')
        b.pill(cx, 0.73, 0, 0.65, 1.42, 0.65, '#e9a248', {
          turn: [0, 0, 90],
          metal: true,
          rough: 0.3,
        });
      else {
        b.cone(cx - 0.36, 0.73, 0, 0.65, 0.73, 0.65, '#e5a257', {
          turn: [0, 0, 90],
          metal: true,
        });
        b.pill(cx + 0.28, 0.73, 0, 0.65, 0.8, 0.65, '#edbc68', {
          turn: [0, 0, 90],
          metal: true,
        });
      }
      b.box(cx, 0.58, -0.75, 2.51, 0.22, 0.05, '#173b49', {
        print: { text: `${s.medium} / ${s.speed}`, ink: pale, letters: 0.11 },
      });
    } else if (level.mode === 'grip') {
      b.box(
        cx,
        0.42,
        0,
        2.4,
        0.14,
        1.28,
        s.ground === 'wet' ? '#62b9c5' : '#bcc1af',
        { rough: 0.48 },
      );
      b.box(cx, 0.68, 0, 1.66, 0.3, 0.74, '#ddaa67', { rough: 0.43 });
      b.pill(cx - 0.4, 0.91, 0, 0.75, 0.8, 0.68, '#ffc477', {
        turn: [0, 0, 90],
        rough: 0.4,
      });
      b.box(cx, 0.52, 0, 1.65, 0.13, 0.74, '#244553');
      if (s.sole === 'grooved')
        for (let i = 0; i < 7; i++)
          b.box(cx - 0.7 + i * 0.23, 0.5, 0, 0.1, 0.05, 0.73, '#9db7ae');
      b.box(cx, 0.58, -0.75, 2.51, 0.22, 0.05, '#173b49', {
        print: { text: `${s.sole} / ${s.ground}`, ink: pale, letters: 0.11 },
      });
    } else {
      b.box(
        cx,
        0.49,
        0,
        2.42,
        0.17,
        1.18,
        s.surface === 'oil' ? '#d6b76a' : '#b7c9bf',
        { rough: s.surface === 'rough' ? 0.82 : 0.15 },
      );
      if (s.surface === 'rough')
        for (let i = 0; i < 8; i++)
          b.box(cx - 0.95 + i * 0.28, 0.6, 0, 0.07, 0.04, 1, '#365868');
      b.disc(cx, 0.97, 0, 0.8, 0.29, 0.8, '#395667', {
        turn: [90, 0, 0],
        metal: true,
        rough: 0.4,
      });
      b.disc(cx, 0.97, 0.16, 0.45, 0.08, 0.45, '#d3b96f', {
        turn: [90, 0, 0],
        metal: true,
      });
      b.box(cx, 0.53, -0.74, 2.51, 0.22, 0.05, '#173b49', {
        print: {
          text: `${s.surface} / ${s.pressure}`,
          ink: pale,
          letters: 0.11,
        },
      });
    }
  };
  if (level.mode === 'weight') {
    panel(-1.5, 'Payload gantry');
    panel(1.5, 'Model spring scale');
    for (const x of [-2.55, -0.45])
      b.box(x, 1.07, 0, 0.09, 1.5, 0.13, '#8fb1ac', { metal: true });
    b.box(-1.5, 1.81, 0, 2.24, 0.09, 0.15, amber, { metal: true });
    b.rod(-1.5, 1.76, -1.5, 1.34, 0.14, 0.045, '#c6ded5');
    for (let i = 0; i < Number(setup.payload); i++)
      b.box(-1.5, 1.27 - i * 0.13, 0.14, 0.65, 0.12, 0.49, '#eba64f', {
        metal: true,
      });
    b.box(1.5, 1.05, 0, 0.78, 1.42, 0.16, '#e6e9d8', { rough: 0.35 });
    for (const v of [0, 2, 4, 6])
      b.box(1.49, 0.54 + v * 0.17, 0.1, 0.55, 0.035, 0.03, dark, {
        print: { text: String(v), letters: 0.09 },
      });
    b.box(1.5, 0.54 + weight(setup) * 0.17, 0.15, 0.7, 0.045, 0.04, '#dc632c');
    b.box(2.13, 0.95, 0.15, 0.44, 0.35, 0.06, dark, {
      print: { text: `${weight(setup)} N`, ink: amber, letters: 0.12 },
    });
  } else if (level.mode === 'vector') {
    b.box(0, 0.12, 0, 6, 0.24, 1.8, '#21495a', { rough: 0.4 });
    for (const z of [-0.55, 0.55])
      b.box(0, 0.31, z, 5.8, 0.08, 0.08, metal, { metal: true });
    for (let i = 0; i < 14; i++)
      b.box(-2.7 + i * 0.42, 0.27, 0, 0.12, 0.06, 1.25, '#4d777c');
    b.box(0, 0.61, 0, 1.1, 0.25, 0.73, '#edae5b', { metal: true });
    for (const x of [-0.4, 0.4])
      for (const z of [-0.39, 0.39])
        b.disc(x, 0.41, z, 0.32, 0.12, 0.32, '#223f4f', { turn: [90, 0, 0] });
    const arrow = (n: number, dir: number, col: string) => {
      if (!n) return;
      const x1 = dir * 0.6,
        x2 = x1 + dir * n * 0.31;
      b.rod(x1, 1.25, x2, 1.25, 0.2, 0.065, col);
      b.rod(x2, 1.25, x2 - dir * 0.18, 1.36, 0.2, 0.055, col);
      b.rod(x2, 1.25, x2 - dir * 0.18, 1.14, 0.2, 0.055, col);
    };
    arrow(Number(setup.left), -1, left);
    arrow(Number(setup.right), 1, right);
    b.box(0, 0.68, 0.85, 5.3, 0.22, 0.08, dark, {
      print: {
        text: `Left ${setup.left} N / Right ${setup.right} N`,
        ink: pale,
        letters: 0.14,
      },
    });
  } else {
    compareBay(-1.52, reference(level), 'Reference');
    compareBay(1.52, setup, 'Your test');
  }
  if (level.mode === 'weight') {
    const bits =
      setup.arrow === 'down'
        ? [-1.03, 1.21, -1.03, 0.75]
        : setup.arrow === 'up'
          ? [-1.03, 0.75, -1.03, 1.21]
          : [-1.05, 1.12, -0.58, 1.12];
    b.rod(bits[0], bits[1], bits[2], bits[3], 0.5, 0.045, amber);
    const angle = Math.atan2(bits[3] - bits[1], bits[2] - bits[0]);
    for (const sign of [-1, 1])
      b.rod(
        bits[2],
        bits[3],
        bits[2] - 0.14 * Math.cos(angle + sign * 0.5),
        bits[3] - 0.14 * Math.sin(angle + sign * 0.5),
        0.5,
        0.035,
        amber,
      );
    b.box(-1.5, 0.5, 0.94, 2.6, 0.13, 0.06, dark, {
      print: {
        text: `Proposed ${setup.arrow} / unit ${setup.unit}`,
        ink: pale,
        letters: 0.1,
      },
    });
  }
  if (wasTested(outcome))
    b.box(0, 0.27, 1.14, 5.5, 0.16, 0.06, dark, {
      print: { text: observation(level, setup), ink: mint, letters: 0.1 },
    });
  return {
    solids: b.solids,
    focus: [0, 0.5, 0],
    distance: 7.5,
    lighting: 'studio',
    sky: '#133149',
    horizon: '#427879',
    lamps: [
      { at: [-2.6, 3, 1.8], color: '#92eadd', power: 2, reach: 8 },
      { at: [2.6, 2.8, -1.4], color: '#ffd17c', power: 2.2, reach: 8 },
    ],
    shadowSpan: 4,
  };
}
