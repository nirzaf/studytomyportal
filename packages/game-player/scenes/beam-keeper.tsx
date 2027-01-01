import { useId, type PointerEvent } from 'react';
import { beamFromRight } from '@studytomy/game-engine/beam-keeper';
import type { Value } from '@studytomy/game-engine/types';
import { Label, list, type SceneProps } from '../scene-kit';

const point = (angle: number, radius: number) => {
  const a = (angle * Math.PI) / 180;
  return [240 + radius * Math.cos(a), 232 - radius * Math.sin(a)] as const;
};

function Harbour() {
  const sky = useId();
  return (
    <>
      <defs>
        <linearGradient id={sky} x2="0" y2="1">
          <stop stopColor="#102346" />
          <stop offset=".56" stopColor="#476495" />
          <stop offset=".82" stopColor="#ffab81" />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${sky})`} />
      <circle cx="446" cy="35" r="18" fill="#ffefd0" />
      <circle cx="439" cy="29" r="17" fill="#20365b" />
      {list(34).map((i) => (
        <circle
          key={i}
          cx={(i * 103) % 479}
          cy={((i * 37) % 101) + 5}
          r={i % 4 === 0 ? 1.6 : 0.85}
          fill="#fff6d1"
        />
      ))}
      <path
        d="M0 141L34 125L92 156L360 172L453 130L480 145V260H0Z"
        fill="#304971"
      />
      <path
        d="M0 169L30 158L70 176H390L454 151L480 165V260H0Z"
        fill="#173758"
      />
      <path d="M0 187H480V260H0Z" fill="#0a526a" />
      {list(21).map((i) => (
        <path
          key={i}
          d={`M${(i * 97) % 470} ${190 + ((i * 23) % 63)}h${((i % 4) + 1) * 8}`}
          stroke={i % 5 === 0 ? '#fcca84' : '#70c5cd'}
          strokeWidth="2"
          opacity=".65"
        />
      ))}
      <g transform="translate(28 117)">
        <path d="M-13 47L-7 0H7L13 47Z" fill="#f9efce" />
        <path d="M-11 32L-10 22L9 15L10 25ZM-8 10L-7 0H7V4Z" fill="#dc5742" />
        <path
          d="M-7 0V-13H7V0"
          stroke="#102746"
          strokeWidth="3"
          fill="#ffdf70"
        />
        <path d="M-13-13L0-23L13-13ZM-12 0H12V4H-12Z" fill="#102746" />
        <circle cy="-7" r="13" fill="#fff49b" opacity=".26" />
      </g>
      <rect y="236" width="480" height="24" fill="#102746" />
    </>
  );
}

function Numbers({ zero, turn }: { zero?: Value; turn: number }) {
  return (
    <g stroke="#fcf7e9" strokeWidth="2.6" paintOrder="stroke">
      {(['left', 'right'] as const).map((side) => (
        <g
          key={side}
          fill={side === 'left' ? '#9b340e' : '#064f79'}
          opacity={!zero || side === zero ? 1 : 0.7}
          fontSize="12.5"
          fontWeight="800"
          textAnchor="middle"
        >
          {list(19).map((i) => {
            const [x, y] = point(i * 10, side === 'left' ? 172 : 143);
            return (
              <text
                key={i}
                x={x}
                y={y + (i === 0 || i === 18 ? -6 : 4)}
                transform={
                  turn
                    ? `rotate(${-turn} ${x} ${y + (i === 0 || i === 18 ? -10 : 0)})`
                    : undefined
                }
              >
                {side === 'left' ? 180 - i * 10 : i * 10}
              </text>
            );
          })}
        </g>
      ))}
    </g>
  );
}

function Scale() {
  return (
    <g>
      <path
        d="M40 232A200 200 0 0 1 440 232Z"
        fill="#fcf7e9"
        stroke="#102746"
        strokeWidth="3"
      />
      <path
        d="M116 232A124 124 0 0 1 364 232Z"
        fill="#d6edf1"
        stroke="#96bbc4"
        strokeWidth="2"
      />
      {list(37).map((i) => {
        const [x1, y1] = point(i * 5, 199);
        const [x2, y2] = point(i * 5, i % 2 ? 192 : 185);
        return (
          <line
            key={i}
            {...{ x1, x2, y1, y2 }}
            stroke="#203447"
            strokeWidth={i % 2 ? 1.5 : 2.5}
          />
        );
      })}
      <path d="M228 232H252M240 218V232" stroke="#172d45" strokeWidth="2" />
    </g>
  );
}

// Fit even a misaligned half-disc on screen. The wall, ray and scale zoom together.
function frame(offset: number, turn: number) {
  if (!offset && !turn) return;
  const rim = list(181).map((i) => point(i - turn, 204));
  const min = Math.min(0, ...rim.map(([x]) => x + offset));
  const max = Math.max(480, ...rim.map(([x]) => x + offset));
  const bottom = Math.max(236, ...rim.map(([, y]) => y));
  const zoom = Math.min(480 / (max - min), 236 / bottom);
  return `translate(${240 - ((min + max) * zoom) / 2} 0) scale(${zoom})`;
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const left = level.goal.ray === 'left';
  const angle = beamFromRight(level, setup);
  const reading = level.mode === 'read';
  const lining = level.mode === 'line-up';
  const solved = outcome === 'solved';
  const turn = lining && setup.baseline === 'beam' ? (left ? 50 : -50) : 0;
  const slide = lining
    ? ({ middle: 100, end: 200 }[String(setup.centre)] ?? 0) * (left ? -1 : 1)
    : 0;
  const length = reading ? 110 * Number(level.goal.length) : 207;
  const [x, y] = point(angle, length);
  const tick = point(angle, 200);
  const arcStart = point(left ? 180 : 0, 47);
  const arcEnd = point(angle, 47);
  const drag = (event: PointerEvent<SVGRectElement>) => {
    if (solved || (event.type === 'pointermove' && !(event.buttons & 1)))
      return;
    const rect = event.currentTarget;
    const matrix = rect.getScreenCTM();
    if (!matrix) return;
    rect.setPointerCapture(event.pointerId);
    const cursor = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );
    const degrees =
      (Math.atan2(Math.max(0, 232 - cursor.y), cursor.x - 240) * 180) / Math.PI;
    onSet('beam', Math.round((left ? 180 - degrees : degrees) / 5) * 5);
  };
  return (
    <>
      <Harbour />
      <g transform={frame(slide, turn)}>
        <g transform={`translate(${slide} 0) rotate(${turn} 240 232)`}>
          <Scale />
        </g>
        <path
          d={`M240 232H${left ? 40 : 440}`}
          stroke="#7d4327"
          strokeWidth="8"
        />
        <path
          d={`M${arcStart.join(' ')} A47 47 0 0 ${left ? 1 : 0} ${arcEnd.join(' ')}`}
          stroke="#0c6472"
          strokeWidth="3"
          fill="none"
        />
        {length < 200 && (
          <line
            x1={x}
            y1={y}
            x2={tick[0]}
            y2={tick[1]}
            stroke="#934216"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        )}
        <line
          x1="240"
          y1="232"
          x2={x}
          y2={y}
          stroke={solved ? '#f29b13' : '#d34a18'}
          strokeWidth="4"
          strokeLinecap="round"
          data-beam="ray"
        />
        {solved && (
          <line
            x1="240"
            y1="232"
            x2={x}
            y2={y}
            stroke="#ffcb33"
            strokeWidth="12"
            opacity=".28"
          />
        )}
        <g transform={`translate(${slide} 0) rotate(${turn} 240 232)`}>
          <Numbers
            turn={turn}
            zero={
              setup.zero ?? (level.stage === 2 ? level.goal.ray : undefined)
            }
          />
        </g>
        <circle
          cx="240"
          cy="232"
          r="7"
          fill="#ffcb3e"
          stroke="#102746"
          strokeWidth="2"
        />
        {(reading || solved) && (
          <g transform={`translate(${x} ${y})`}>
            <path
              d="M-15 3H15L9 11H-9Z"
              stroke="#142743"
              strokeWidth="2"
              fill="#cf4533"
            />
            <path
              d="M0 3V-14L12 0H0"
              fill="#fff9dc"
              stroke="#142743"
              strokeWidth="2"
            />
            <circle r="3" fill="#ffde76" stroke="#67300f" />
          </g>
        )}
      </g>
      <Label x={left ? 102 : 378} y={254} fill="#fff" size={16}>
        Harbour wall
      </Label>
      {level.mode === 'draw' && !solved && (
        <rect
          width="480"
          height="260"
          fill="transparent"
          className="ls-game-drag"
          onPointerDown={drag}
          onPointerMove={drag}
        />
      )}
    </>
  );
}
