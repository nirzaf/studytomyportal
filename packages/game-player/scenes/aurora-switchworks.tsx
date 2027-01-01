import { useId } from 'react';
import {
  components,
  symbols,
  observation,
  outputIndex,
  reference,
  type Component,
  type Output,
} from '@studytomy/game-engine/aurora-switchworks';
import type { Setup } from '@studytomy/game-engine/types';
import {
  Label,
  wasTested,
  type SceneProps,
  type ModelProps,
  fitSize,
} from '../scene-kit';
import { bench, useTrial } from './physics-kit';

const pale = '#f8f6e8',
  ink = '#142e3d',
  brass = '#b9955e';
function Atlas({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id + 'sky'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#071a32" />
          <stop offset="1" stopColor="#235e68" />
        </linearGradient>
        <linearGradient id={id + 'aurora'} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#6cf5ad" stopOpacity=".05" />
          <stop offset=".3" stopColor="#6cf5ad" stopOpacity=".4" />
          <stop offset=".7" stopColor="#6ac8ba" stopOpacity=".42" />
          <stop offset="1" stopColor="#a7a0fb" stopOpacity=".05" />
        </linearGradient>
        <linearGradient id={id + 'brass'} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#f5d18b" />
          <stop offset=".48" stopColor="#b48b57" />
          <stop offset="1" stopColor="#6a5141" />
        </linearGradient>
        <linearGradient id={id + 'board'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#315f66" />
          <stop offset="1" stopColor="#123b47" />
        </linearGradient>
        <radialGradient id={id + 'glow'}>
          <stop stopColor="#fff4b6" stopOpacity=".95" />
          <stop offset=".6" stopColor="#f9b94a" stopOpacity=".5" />
          <stop offset="1" stopColor="#f9b94a" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={id + 'grid'}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0H12V12"
            stroke="#385c67"
            strokeOpacity=".22"
            fill="none"
            strokeWidth=".7"
          />
        </pattern>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}sky)`} />
      <path
        d="M0 16C104 56 144 -12 239 14S389 56 480 4L480 20C378 87 314 47 239 29S108 91 0 29Z"
        fill={`url(#${id}aurora)`}
      />
      <path
        d="M0 72l67-26 38 23 74-39 65 43 54-22 73 31 109-41v46H0Z"
        fill="#102f3d"
      />
      {[17, 39, 98, 156, 217, 282, 322, 365, 429, 468].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={8 + ((i * 13) % 24)}
          r={i % 3 === 0 ? 1.4 : 0.8}
          fill="#d6f6ed"
          opacity=".85"
        />
      ))}
      <rect y="248" width="480" height="12" fill="#0a232f" />
    </>
  );
}
function Glyph({
  kind,
  closed = false,
  colour = ink,
}: {
  kind: Component;
  closed?: boolean;
  colour?: string;
}) {
  return (
    <g
      stroke={colour}
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-symbol={kind}
    >
      {kind === 'cell' ? (
        <path d="M-26 0H-5M5 0H26M-5-14V14M5-8V8" />
      ) : kind === 'wire' ? (
        <path d="M-26 0H26" />
      ) : kind === 'switch' ? (
        <>
          <path d="M-26 0H-11M11 0H26" />
          <circle cx="-9" r="2.2" />
          <circle cx="9" r="2.2" />
          <path d={closed ? 'M-7 0H7' : 'M-7-1L7-10'} />
        </>
      ) : kind === 'buzzer' ? (
        <>
          <path d="M-26 0H-14V8H-10M10 8H14V0H26M-10 8V0C-10-13 10-13 10 0V8ZM-13 8H13" />
        </>
      ) : (
        <>
          <path d="M-26 0H-13M13 0H26" />
          <circle r="13" />
          {kind === 'lamp' ? (
            <path d="M-8-8L8 8M8-8L-8 8" />
          ) : (
            <text
              x="0"
              y="5"
              textAnchor="middle"
              fontSize="14"
              stroke="none"
              fill={colour}
              fontWeight="800"
            >
              M
            </text>
          )}
        </>
      )}
    </g>
  );
}
function Physical({
  kind,
  score = 0,
  id,
}: {
  kind: Component;
  score?: number;
  id: string;
}) {
  const active = score > 0;
  return (
    <g data-physical={kind}>
      <ellipse cx="0" cy="19" rx="25" ry="6" fill="#071d29" opacity=".5" />
      {kind === 'cell' ? (
        <>
          <rect
            x="-18"
            y="-22"
            width="36"
            height="40"
            rx="8"
            fill="#105861"
            stroke="#112d38"
            strokeWidth="2"
          />
          <rect x="-8" y="-27" width="16" height="6" rx="2" fill={brass} />
          <rect x="-16" y="-20" width="32" height="10" rx="5" fill="#e4b86a" />
          <path d="M-4-16H4M0-20V-12M-4 11H4" stroke={ink} strokeWidth="2.5" />
          <path d="M0-9L-5 1H1L-1 9 7-2H1Z" fill="#a8e5d4" />
        </>
      ) : kind === 'lamp' ? (
        <>
          {active && (
            <circle r={28 + Math.min(1, score) * 8} fill={`url(#${id}glow)`} />
          )}
          <path
            d="M-19-12C-19-34 19-34 19-12C19 0 8 4 8 10H-8C-8 4-19 0-19-12Z"
            fill={active ? '#f8d783' : '#aec0be'}
            stroke="#203847"
            strokeWidth="2"
          />
          <path
            d="M-8-9L-3-5L3-11L8-7M-8-9V8M8-7V8"
            stroke={active ? '#9e5a22' : '#617d7f'}
            fill="none"
            strokeWidth="1.7"
          />
          <rect
            x="-10"
            y="8"
            width="20"
            height="12"
            rx="4"
            fill={brass}
            stroke={ink}
            strokeWidth="2"
          />
          <path d="M-8 12H8M-8 16H8" stroke="#6b6257" />
        </>
      ) : kind === 'motor' ? (
        <>
          <rect
            x="-21"
            y="-6"
            width="42"
            height="25"
            rx="6"
            fill="#64868d"
            stroke={ink}
            strokeWidth="2"
          />
          <rect x="-6" y="-14" width="12" height="10" fill={brass} />
          <g
            transform={`rotate(${Math.min(1, score) * 105} 0 -16)`}
            fill={active ? '#c6f2ec' : '#b4c6ca'}
            stroke={ink}
            strokeWidth="1.5"
          >
            <path d="M-3-16Q-20-39-12-40Q1-38 3-16Q20 7 12 8Q-1 5-3-16Z" />
            <path d="M0-16Q25-20 25-12Q15-5 0-16Q-25-12-25-20Q-15-27 0-16Z" />
          </g>
          <circle cy="-16" r="4" fill={brass} />
        </>
      ) : kind === 'buzzer' ? (
        <>
          <rect
            x="-20"
            y="-16"
            width="40"
            height="35"
            rx="8"
            fill="#29606b"
            stroke={ink}
            strokeWidth="2"
          />
          <ellipse
            cy="-6"
            rx="15"
            ry="8"
            fill="#0a2735"
            stroke="#a2bac0"
            strokeWidth="2"
          />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${18 + i * 6} ${-17 - i * 3}q${10 + i * 4} 15 0 ${30 + i * 6}`}
              fill="none"
              opacity={active ? Math.min(1, 0.25 + score) : 0}
              stroke="#f1d392"
              strokeWidth="2"
            />
          ))}
        </>
      ) : kind === 'switch' ? (
        <>
          <rect
            x="-22"
            y="1"
            rx="5"
            width="44"
            height="18"
            fill="#29606b"
            stroke={ink}
            strokeWidth="2"
          />
          <circle cx="-14" cy="3" r="5" fill={brass} />
          <circle cx="14" cy="3" r="5" fill={brass} />
          <path
            d="M-14 3L12-15"
            stroke="#d7c28b"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <path
          d="M-22 14C-26-16 11-25 16-4S-8 22-12 2"
          fill="none"
          stroke="#c88b56"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}
function BenchFrame({
  x,
  y,
  w,
  h,
  id,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  id: string;
}) {
  return (
    <>
      <rect
        x={x + 3}
        y={y + 4}
        width={w}
        height={h}
        rx="11"
        fill="#061d29"
        opacity=".8"
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="10"
        fill={`url(#${id}brass)`}
        stroke="#d7ba7d"
      />
      <rect
        x={x + 4}
        y={y + 4}
        width={w - 8}
        height={h - 8}
        rx="7"
        fill={`url(#${id}board)`}
      />
      {[
        [x + 7, y + 7],
        [x + w - 7, y + 7],
        [x + 7, y + h - 7],
        [x + w - 7, y + h - 7],
      ].map(([a, b]) => (
        <g key={`${a}-${b}`}>
          <circle cx={a} cy={b} r="2.5" fill="#d5b27b" />
          <path d={`M${a - 1.4} ${b}h2.8`} stroke="#655445" strokeWidth=".9" />
        </g>
      ))}
    </>
  );
}
function Blueprint({
  x,
  kind,
  selected,
  id,
  checked,
  onCycle,
}: {
  x: number;
  kind: Component;
  selected: Component;
  id: string;
  checked: boolean;
  onCycle?: () => void;
}) {
  return (
    <g>
      <BenchFrame x={x} y={53} w={216} h={190} id={id} />
      <Label x={x + 108} y={75} size={16} fill={pale}>
        {components[kind]}
      </Label>
      <g
        transform={`translate(${x + 108} ${kind === 'motor' ? 118 : 114}) scale(${kind === 'motor' ? 0.9 : 1.24})`}
      >
        <Physical kind={kind} id={id} />
      </g>
      <path
        d={`M${x + 20} 143H${x + 196}`}
        stroke="#83aaa2"
        strokeDasharray="3 4"
      />
      <g
        className={onCycle ? 'ls-game-touch' : undefined}
        onClick={onCycle}
        data-blueprint={kind}
      >
        <rect
          x={x + 30}
          y="153"
          width="156"
          height="57"
          rx="7"
          fill="#d4e4df"
          stroke={
            checked ? (selected === kind ? '#61d595' : '#ffbe7a') : '#9fb9ae'
          }
          strokeWidth="2"
        />
        <rect
          x={x + 36}
          y="159"
          width="144"
          height="45"
          fill={`url(#${id}grid)`}
        />
        <g transform={`translate(${x + 108} 181) scale(1.4)`}>
          <Glyph kind={selected} />
        </g>
      </g>
      <Label x={x + 108} y={226} size={checked ? 13 : 12.5} fill={pale}>
        {checked
          ? kind === selected
            ? 'Matching tile'
            : 'Check this tile'
          : 'Choose a blueprint tile'}
      </Label>
    </g>
  );
}
function Circuit({
  x,
  id,
  s,
  title,
  kind,
  reveal,
  progress,
  onToggle,
}: {
  x: number;
  id: string;
  s: Setup;
  title: string;
  kind: Output;
  reveal: boolean;
  progress: number;
  onToggle?: () => void;
}) {
  const count = Number(s.cells),
    loads = Number(s.loads),
    closed = s.gate === 'closed',
    voltage = Number(s.voltage) / 2;
  const power = reveal ? outputIndex(s) / 18 : 0;
  // All parts are drawn on the same rectangular loop. Symbols have exactly two ports.
  const cellW = 38,
    cellCenters = Array.from(
      { length: count },
      (_, i) => 108 + (i - (count - 1) / 2) * cellW,
    );
  const outputCenters = Array.from(
    { length: loads },
    (_, i) => 108 + (i - (loads - 1) / 2) * 53,
  );
  return (
    <g transform={`translate(${x} 0)`} data-circuit={title}>
      <BenchFrame x={0} y={53} w={216} h={190} id={id} />
      <Label x={108} y={73} size={15} fill={pale}>
        {title}
      </Label>
      <rect x="10" y="80" width="196" height="105" rx="6" fill="#deebe5" />
      <rect
        x="10"
        y="80"
        width="196"
        height="105"
        rx="6"
        fill={`url(#${id}grid)`}
      />
      <g
        stroke={ink}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path
          d={`M${cellCenters[0] - 19} 97H21V162H${outputCenters[0] - 26}`}
        />
        {cellCenters.map((cx, i) => (
          <g key={i} transform={`translate(${cx} 97)`}>
            <g transform="scale(.72)">
              <Glyph kind="cell" />
            </g>
          </g>
        ))}
        <path d={`M${cellCenters[count - 1] + 19} 97H195V113`} />
        <g
          transform="translate(195 133) rotate(90) scale(.77)"
          data-switch-open={!closed ? 'yes' : 'no'}
          onClick={onToggle}
          className={onToggle ? 'ls-game-touch' : undefined}
        >
          <rect
            x="-26"
            y="-16"
            width="52"
            height="32"
            fill="transparent"
            stroke="none"
          />
          <Glyph kind="switch" closed={closed} />
        </g>
        <path d={`M195 153V162H${outputCenters[loads - 1] + 26}`} />
        {outputCenters.map((cx, i) => (
          <g key={i} transform={`translate(${cx} 162)`} data-output={i + 1}>
            {kind === 'lamp' && power > 0 && (
              <circle
                r={14 + Math.min(1, power) * 19}
                fill={`url(#${id}glow)`}
                stroke="none"
              />
            )}
            <Glyph kind={kind} />
            {i < loads - 1 && <path d="M26 0h1" />}
          </g>
        ))}
      </g>
      <Label
        x={108}
        y={122}
        size={12}
        fill="#22414b"
      >{`${count} × ${voltage} V`}</Label>
      <Label
        x={108}
        y={141}
        size={12}
        fill="#22414b"
      >{`${loads} ${kind}${loads === 1 ? '' : 's'}`}</Label>
      <g transform="translate(45 211) scale(.66)">
        <Physical kind={kind} score={power * progress} id={id} />
      </g>
      <rect x="76" y="195" width="126" height="29" rx="5" fill="#102e3a" />
      <Label x={139} y={207} size={11} fill="#d0e6e2">
        {closed ? 'Switch closed' : 'Switch open'}
      </Label>
      <Label x={139} y={219} size={10.5} fill="#e5d7ae">
        {reveal
          ? closed
            ? 'Output active'
            : 'All outputs off'
          : 'Awaiting test'}
      </Label>
    </g>
  );
}
export function Scene(props: SceneProps) {
  const { level, setup, outcome } = props,
    id = useId().replaceAll(':', ''),
    tested = wasTested(outcome),
    phase = useTrial(props, 480);
  const editable = !props.readOnly && outcome !== 'solved';
  return (
    <>
      <Atlas id={id} />
      <rect
        x="13"
        y="23"
        width="454"
        height="27"
        rx="7"
        fill="#103c4b"
        stroke="#65a8a6"
      />
      <Label x={240} y={41} size={15} fill={pale}>
        {level.mode === 'symbols'
          ? 'AURORA · BLUEPRINT BENCH'
          : 'AURORA · SERIES SIGNAL BENCH'}
      </Label>
      {level.mode === 'symbols' ? (
        <>
          {(['a', 'b'] as const).map((key, i) => (
            <Blueprint
              key={key}
              x={13 + i * 238}
              kind={level.goal[i === 0 ? 'first' : 'second'] as Component}
              selected={setup[key] as Component}
              checked={tested}
              id={id}
              onCycle={
                editable
                  ? () => {
                      const keys = Object.keys(symbols);
                      props.onSet(
                        key,
                        keys[
                          (keys.indexOf(String(setup[key])) + 1) % keys.length
                        ],
                      );
                    }
                  : undefined
              }
            />
          ))}
        </>
      ) : (
        <>
          <Circuit
            x={13}
            id={id}
            title="Reference"
            kind={level.goal.output as Output}
            s={reference(level)}
            reveal
            progress={1}
          />
          <Circuit
            x={251}
            id={id}
            title="Your test"
            kind={level.goal.output as Output}
            s={setup}
            reveal={tested}
            progress={phase}
            onToggle={
              editable
                ? () =>
                    props.onSet(
                      'gate',
                      setup.gate === 'closed' ? 'open' : 'closed',
                    )
                : undefined
            }
          />
          <rect
            x="72"
            y="233"
            width="336"
            height="21"
            rx="6"
            fill="#0a2936"
            stroke="#88b8ad"
          />
          <Label
            x={240}
            y={248}
            fill="#f1e7c8"
            size={fitSize(
              [
                tested
                  ? observation(level, setup)
                  : 'Predict, then test the second circuit.',
              ],
              14,
              310,
            )}
          >
            {tested
              ? observation(level, setup)
              : 'Predict, then test the second circuit.'}
          </Label>
        </>
      )}
    </>
  );
}

// Optional spatial twin workbench. The printed keys and physical parts stay linked to
// the exact flat schematic/model; no decorative wire or unseen connection is added.
export function model({ level, setup, outcome }: ModelProps) {
  const b = bench(),
    tested = wasTested(outcome);
  const panel = (cx: number, head: string) => {
    b.box(cx, 0.12, 0, 2.95, 0.24, 2.0, '#143945', { rough: 0.35 });
    b.box(cx, 0.27, 0, 2.84, 0.12, 1.88, '#437b79', { rough: 0.4 });
    b.box(cx, 0.36, -0.87, 2.65, 0.12, 0.12, '#b7945c', { metal: true });
    b.box(cx, 0.42, 0.89, 2.65, 0.13, 0.09, '#193b49', {
      print: { text: head, ink: '#f4e8c6', letters: 0.13 },
      rough: 0.55,
    });
    for (const dx of [-1.32, 1.32])
      for (const z of [-0.79, 0.79])
        b.disc(cx + dx, 0.35, z, 0.09, 0.06, 0.09, '#e8c98b', { metal: true });
  };
  const component = (
    x: number,
    z: number,
    kind: Component,
    strength: number,
    closed = false,
  ) => {
    if (kind === 'cell') {
      b.pill(x, 0.69, z, 0.31, 0.7, 0.31, '#28656a', { rough: 0.3 });
      b.disc(x, 1.06, z, 0.16, 0.12, 0.16, '#cba876', { metal: true });
      b.box(x, 0.62, z + 0.17, 0.22, 0.27, 0.03, '#dfd4ae', {
        print: { text: '+  −', letters: 0.09 },
      });
    } else if (kind === 'lamp') {
      b.disc(x, 0.48, z, 0.34, 0.22, 0.34, '#947743', { metal: true });
      b.ball(
        x,
        0.81,
        z,
        0.43,
        0.58,
        0.43,
        strength > 0 ? '#ffe2a6' : '#a8c0be',
        {
          clear: 0.25,
          glow: strength > 0 ? 0.15 + strength * 0.65 : 0,
          rough: 0.2,
        },
      );
    } else if (kind === 'motor') {
      b.box(x, 0.52, z, 0.5, 0.32, 0.4, '#8daab1', { metal: true });
      b.disc(x, 0.73, z, 0.12, 0.12, 0.12, '#caa66e', { metal: true });
      b.solids.push({
        id: `rotor-${x}-${z}`,
        shape: 'box',
        at: [x, 0.8, z],
        size: [0.57, 0.045, 0.14],
        color: '#d1e9df',
        metal: true,
        // Do not use the shared fixed-speed spin: that could falsely show unlike motor outputs as equal.
        turn: [strength * 90, 0, 0],
      });
    } else if (kind === 'buzzer') {
      b.box(x, 0.48, z, 0.5, 0.28, 0.42, '#1d5661', { metal: true });
      b.disc(x, 0.64, z, 0.37, 0.035, 0.37, '#102733');
      b.ring(x, 0.67, z, 0.36, 0.04, 0.36, '#e4c68c', { glow: strength * 0.3 });
    } else if (kind === 'switch') {
      b.box(x, 0.44, z, 0.56, 0.15, 0.32, '#214e58', { rough: 0.45 });
      for (const dx of [-0.18, 0.18])
        b.disc(x + dx, 0.55, z, 0.11, 0.1, 0.11, '#cda879', { metal: true });
      b.box(x, 0.64, z, 0.43, 0.06, 0.09, '#e0bf87', {
        metal: true,
        turn: [0, 0, closed ? 0 : 30],
      });
    } else {
      b.ring(x, 0.44, z, 0.55, 0.08, 0.48, '#ba8156', { metal: true });
    }
  };
  // Build the same glyph as raised ink on the top-facing blueprint tile.
  const tileShape = (cx: number, cz: number, kind: Component) => {
    const pen = '#173b48';
    const trace = (x1: number, z1: number, x2: number, z2: number) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len > 0)
        b.box(
          cx + (x1 + x2) / 2,
          0.42,
          cz + (z1 + z2) / 2,
          len + 0.015,
          0.018,
          0.028,
          pen,
          {
            turn: [(-Math.atan2(z2 - z1, x2 - x1) * 180) / Math.PI, 0],
            rough: 0.86,
          },
        );
    };
    if (kind === 'wire') {
      trace(-0.58, 0, 0.58, 0);
      return;
    }
    if (kind === 'cell') {
      trace(-0.58, 0, -0.1, 0);
      trace(0.1, 0, 0.58, 0);
      trace(-0.1, -0.21, -0.1, 0.21);
      trace(0.1, -0.13, 0.1, 0.13);
      return;
    }
    if (kind === 'switch') {
      trace(-0.58, 0, -0.19, 0);
      trace(0.19, 0, 0.58, 0);
      for (const x of [-0.15, 0.15])
        b.ring(cx + x, 0.42, cz, 0.075, 0.018, 0.075, pen);
      trace(-0.12, -0.02, 0.13, -0.2);
      return;
    }
    if (kind === 'buzzer') {
      trace(-0.58, 0, -0.3, 0);
      trace(-0.3, 0, -0.3, 0.13);
      trace(-0.3, 0.13, -0.2, 0.13);
      trace(0.58, 0, 0.3, 0);
      trace(0.3, 0, 0.3, 0.13);
      trace(0.3, 0.13, 0.2, 0.13);
      trace(-0.23, 0.13, 0.23, 0.13);
      for (let j = 0; j < 12; j++) {
        const a = (Math.PI * j) / 12,
          beta = (Math.PI * (j + 1)) / 12;
        trace(
          -0.2 * Math.cos(a),
          0.13 - 0.26 * Math.sin(a),
          -0.2 * Math.cos(beta),
          0.13 - 0.26 * Math.sin(beta),
        );
      }
      return;
    }
    trace(-0.58, 0, -0.22, 0);
    trace(0.22, 0, 0.58, 0);
    b.ring(cx, 0.42, cz, 0.44, 0.026, 0.44, pen);
    if (kind === 'lamp') {
      trace(-0.14, -0.14, 0.14, 0.14);
      trace(-0.14, 0.14, 0.14, -0.14);
    } else {
      trace(-0.13, 0.13, -0.13, -0.13);
      trace(-0.13, -0.13, 0, 0.02);
      trace(0, 0.02, 0.13, -0.13);
      trace(0.13, -0.13, 0.13, 0.13);
    }
  };
  if (level.mode === 'symbols') {
    (['a', 'b'] as const).forEach((key, i) => {
      const cx = i === 0 ? -1.56 : 1.56,
        kind = level.goal[i === 0 ? 'first' : 'second'] as Component;
      panel(cx, components[kind]);
      component(cx, -0.28, kind, 0);
      b.box(cx, 0.36, 0.4, 2.42, 0.09, 0.7, '#e0e9d9', { rough: 0.5 });
      tileShape(cx, 0.4, setup[key] as Component);
    });
  } else {
    [reference(level), setup].forEach((s, i) => {
      const cx = i === 0 ? -1.56 : 1.56,
        kind = level.goal.output as Output,
        n = Number(s.loads),
        cells = Number(s.cells),
        closed = s.gate === 'closed',
        power = i === 0 || tested ? outputIndex(s) / 18 : 0;
      panel(cx, i === 0 ? 'REFERENCE' : 'YOUR TEST');
      // A single physical loop: supply on the back, switch on its right, output bays in front.
      const batteryX = Array.from(
          { length: cells },
          (_, j) => cx + (j - (cells - 1) / 2) * 0.55,
        ),
        outputX = Array.from(
          { length: n },
          (_, j) => cx + (j - (n - 1) / 2) * 0.7,
        );
      const wire = '#c48d57';
      b.box(
        (cx - 1.12 + batteryX[0] - 0.16) / 2,
        0.36,
        -0.46,
        batteryX[0] - 0.16 - (cx - 1.12),
        0.06,
        0.045,
        wire,
        { metal: true },
      );
      batteryX.forEach((x, j) => {
        // Horizontal cell holder with a terminal at each end of the track.
        b.box(x, 0.42, -0.46, 0.39, 0.11, 0.34, '#193b49', { rough: 0.45 });
        b.disc(x, 0.62, -0.46, 0.28, 0.31, 0.28, '#28656a', {
          turn: [0, 0, 90],
          rough: 0.3,
        });
        for (const dx of [-0.16, 0.16]) {
          b.disc(x + dx, 0.62, -0.46, 0.13, 0.06, 0.13, '#d4ae71', {
            turn: [0, 0, 90],
            metal: true,
          });
          b.disc(x + dx, 0.49, -0.46, 0.08, 0.25, 0.08, '#d4ae71', {
            metal: true,
          });
        }
        if (j < cells - 1)
          b.box(x + 0.275, 0.36, -0.46, 0.26, 0.06, 0.045, wire, {
            metal: true,
          });
      });
      b.box(
        (batteryX[cells - 1] + 0.16 + cx + 1.12) / 2,
        0.36,
        -0.46,
        cx + 1.12 - batteryX[cells - 1] - 0.16,
        0.06,
        0.045,
        wire,
        { metal: true },
      );
      b.box(cx - 1.12, 0.36, 0.05, 0.045, 0.06, 1.02, wire, { metal: true });
      b.box(cx + 1.12, 0.36, -0.28, 0.045, 0.06, 0.36, wire, { metal: true });
      b.box(cx + 1.12, 0.36, 0.38, 0.045, 0.06, 0.36, wire, { metal: true });
      // Side-mounted switch ports lie on the Z axis of the loop, with a raised
      // pivoted arm only in the open position. The wire stops at each terminal.
      const sx = cx + 1.12,
        sz = 0.05;
      b.box(sx, 0.43, sz, 0.27, 0.14, 0.53, '#214e58', { rough: 0.45 });
      for (const z of [sz - 0.18, sz + 0.18])
        b.disc(sx, 0.5, z, 0.1, 0.18, 0.1, '#cda879', { metal: true });
      b.box(
        sx,
        closed ? 0.59 : 0.68,
        closed ? sz : sz - 0.024,
        0.36,
        0.045,
        0.07,
        '#e0bf87',
        { metal: true, turn: [-90, 0, closed ? 0 : 30] },
      );
      b.box(
        (cx - 1.12 + outputX[0] - 0.26) / 2,
        0.36,
        0.56,
        Math.max(0.08, outputX[0] - 0.26 - (cx - 1.12)),
        0.06,
        0.045,
        wire,
        { metal: true },
      );
      outputX.forEach((x, j) => {
        component(x, 0.56, kind, power);
        for (const dx of [-0.26, 0.26]) {
          b.disc(x + dx, 0.41, 0.56, 0.085, 0.1, 0.085, '#d4ae71', {
            metal: true,
          });
          b.box(x + dx * 0.8, 0.42, 0.56, 0.13, 0.045, 0.04, '#c48d57', {
            metal: true,
          });
        }
        if (j < n - 1)
          b.box(x + 0.35, 0.36, 0.56, 0.21, 0.06, 0.045, wire, { metal: true });
      });
      b.box(
        (outputX[n - 1] + 0.26 + cx + 1.12) / 2,
        0.36,
        0.56,
        Math.max(0.08, cx + 1.12 - outputX[n - 1] - 0.26),
        0.06,
        0.045,
        wire,
        { metal: true },
      );
      // Relative qualitative indicator rather than a real voltage/current/brightness scale.
      const known = i === 0 || tested;
      if (known) {
        b.box(cx, 0.365, 0.22, 1.45, 0.04, 0.1, '#143847', { rough: 0.75 });
        if (power > 0)
          b.box(
            cx - 0.725 + Math.min(1, power) * 0.725,
            0.399,
            0.22,
            Math.min(1, power) * 1.45,
            0.035,
            0.085,
            '#ebca87',
            { glow: 0.25 },
          );
      }
      b.box(cx, 0.35, 0.04, 1.65, 0.07, 0.24, '#d7e4d8', {
        print: {
          text: `${cells} × ${Number(s.voltage) / 2} V | ${n} ${kind}${n === 1 ? '' : 's'}`,
          face: 'top',
          letters: 0.12,
          ink: '#12333c',
        },
      });
    });
  }
  return {
    solids: b.solids,
    focus: [0, 0.42, 0] as const,
    distance: 7.5,
    lighting: 'studio' as const,
    sky: '#102e49',
    horizon: '#375f63',
    lamps: [
      { at: [-2, 3, 1] as const, color: '#8ff1bc', power: 1.8, reach: 7 },
      { at: [2, 3, -2] as const, color: '#f2c281', power: 2.0, reach: 7 },
    ],
    shadowSpan: 4,
  };
}
