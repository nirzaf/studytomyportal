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
} from '../scene-kit';
import { grip, useTrial } from './physics-kit';

const pale = '#e9f5ec',
  mint = '#90e5d5',
  amber = '#ffd17c',
  dark = '#15384a';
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
      <Label x={85} y={104} size={10} fill={amber}>
        {'Proposed arrow'}
      </Label>
      <Label x={137} y={198} size={11} fill={pale}>
        {'Payload blocks'}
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
      {/* As on a real newton meter, zero is at the top and the pointer
          moves down as the spring stretches. */}
      {[0, 2, 4, 6].map((v) => (
        <g key={v}>
          <path d={`M321 ${96 + v * 13}h17`} stroke="#224450" strokeWidth="2" />
          <Label x={348} y={99 + v * 13} size={12} fill={dark}>
            {String(v)}
          </Label>
        </g>
      ))}
      <path
        data-scale-reading={n}
        d={`M307 ${96 + n * 13}h17l-6-5m6 5l-6 5`}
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
