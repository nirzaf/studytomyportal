import { minus } from '@studytomy/game-engine/words';
import { useId } from 'react';
import {
  gateResult,
  inlay,
  measured,
  metalStrip,
  seam,
  tracingCue,
} from '@studytomy/game-engine/noon-gate';
import { Label, list, type ModelProps, type SceneProps } from '../scene-kit';
import { bench, clamp, grip, Inspect, useTrial } from './physics-kit';

const ink = '#332c3b',
  cream = '#fff1cb',
  water = '#056a76',
  tile = '#b1462a';
const paint: Readonly<Record<string, string>> = {
  Ash: '#d9e2ea',
  Reed: '#6fcabb',
  Sun: '#ffc24f',
};

function Bird({ raised }: { raised: boolean }) {
  return (
    <g stroke={ink} strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M-6 7L-8 20M1 7L8 13L6 20M-11 20H-4M4 20H10"
        strokeWidth="1.6"
        fill="none"
      />
      <path
        d="M-19 -6Q-5 11 5 1Q13 -3 6-10T11-18L14-15Q9 -15 13 -7Q19 6 5 10Q-11 13-19 -6"
        fill="#fffaf1"
        strokeWidth="1.3"
        transform={raised ? '' : 'translate(0 6) scale(1 .58)'}
      />
      <path
        d={raised ? 'M13-17L28-14L13-14Z' : 'M13-4L28-2L13-1Z'}
        fill="#ffb337"
      />
      <path d="M-15-1Q-7 6 1 4Q-6 12-15-1Z" fill="#8bbac3" stroke="none" />
      <circle cx="10" cy={raised ? -17 : -4} r="1.4" fill={ink} />
    </g>
  );
}

function Fish({ parted }: { parted: boolean }) {
  return (
    <g>
      {[-1, 0, 1].map((i) => (
        <g
          key={i}
          transform={`translate(${i === 0 ? 9 : -4} ${i * (parted ? 16 : 11)}) scale(${i === 0 ? 1 : -1} 1)`}
        >
          <path
            d="M-5 0L-13-5V5ZM-6 0Q1-10 11 0Q1 10-6 0"
            fill={i === 0 ? '#ffaf45' : '#97ede5'}
            stroke={ink}
            strokeWidth="1.3"
          />
          <circle cx="6" r="1.5" fill={ink} />
        </g>
      ))}
    </g>
  );
}

function Stonework({ progress, cold }: { progress: number; cold: boolean }) {
  const id = useId();
  const sunX = 65 + progress * 340;
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={cold ? '#2e2a5e' : '#e85d3d'} />
          <stop offset=".3" stopColor={cold ? '#6a5486' : '#f28c53'} />
          <stop offset=".55" stopColor={cold ? '#ce91a7' : '#ffc46b'} />
          <stop offset=".8" stopColor={cold ? '#e8b08a' : '#ffe49b'} />
          <stop offset="1" stopColor={cold ? '#f2c894' : '#fff3c0'} />
        </linearGradient>
        <radialGradient id={id + 'corona'}>
          <stop stopColor="#fffbe0" stopOpacity=".95" />
          <stop offset=".4" stopColor="#ffe98a" stopOpacity=".45" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'vig'} cx=".5" cy=".4" r=".8">
          <stop offset=".66" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#2a1230" stopOpacity=".34" />
        </radialGradient>
        <linearGradient id={id + 's'} x2="0" y2="1">
          <stop stopColor="#fffaab" />
          <stop offset="1" stopColor="#ffcc61" />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id})`} />
      <g aria-hidden="true" pointerEvents="none">
        {cold
          ? list(30).map((i) => (
              <circle
                key={i}
                cx={(i * 67) % 480}
                cy={6 + ((i * 23) % 52)}
                r={0.8 + (i % 3) * 0.5}
                fill="#fff6d8"
                className="ng-twinkle"
                style={{ animationDelay: `${(i % 7) * 0.6}s` }}
              />
            ))
          : list(7).map((i) => (
              <path
                key={i}
                d={`M${36 + i * 62} ${26 + (i % 3) * 9}q6-6 12 0q6-6 12 0`}
                fill="none"
                stroke="#7a3b2e"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity=".55"
                className="ng-bird"
                style={{ animationDelay: `${i * 0.9}s` }}
              />
            ))}
        <ellipse
          cx={sunX}
          cy={cold ? 29 + 44 * progress : 58 - 35 * progress}
          rx="150"
          ry="92"
          fill={`url(#${id}corona)`}
          opacity=".8"
        />
      </g>
      <g
        transform={`translate(${sunX} ${cold ? 29 + 44 * progress : 58 - 35 * progress})`}
      >
        <circle r="52" fill={`url(#${id}corona)`} />
        <circle r="35" fill="#fff7c0" opacity=".27" />
        {list(14).map((i) => (
          <path
            key={i}
            d="M0-25V-32"
            stroke="#fff8ca"
            strokeWidth="2"
            transform={`rotate(${(i * 360) / 14})`}
          />
        ))}
        <circle r="21" fill={`url(#${id}s)`} />
        <circle
          r="21"
          fill="none"
          stroke="#fffbe0"
          strokeWidth="1.6"
          opacity=".8"
          aria-hidden="true"
          pointerEvents="none"
        />
        <circle
          cx="-6"
          cy="-7"
          r="6"
          fill="#ffffff"
          opacity=".55"
          aria-hidden="true"
          pointerEvents="none"
        />
      </g>
      <path
        d="M0 72L69 29L134 69L222 42L322 64L390 37L480 65V144H0Z"
        fill={cold ? '#664760' : '#c76e46'}
      />
      <path
        d="M0 101L80 56L180 76L257 59L351 83L449 48L480 65V142H0Z"
        fill={cold ? '#403851' : '#914b36'}
      />
      {list(9).map((i) => (
        <g key={i} transform={`translate(${i * 60} 45)`}>
          <path
            d="M-30 10H30V74H21V41A21 21 0 0 0-21 41V74H-30Z"
            fill={cold ? '#9b6d78' : '#e58b55'}
            stroke="#7a453a"
            strokeWidth="1.4"
          />
          <rect x="17" y="39" width="27" height="5" fill="#ffca7a" />
          <path d="M-30 10H30" stroke="#ffe5ad" strokeWidth="4" />
        </g>
      ))}
      <path d="M0 104H480V148H0Z" fill="#e7b975" />
      {list(18).map((i) => (
        <path
          key={i}
          d={`M${i * 29} 103l${(i - 8) * 4} 41`}
          stroke="#b37a52"
          strokeWidth="1.4"
        />
      ))}
      <rect x="0" y="140" width="480" height="120" fill={ink} />
      <path d="M0 141H480" stroke="#ffcd77" strokeWidth="4" />
      <g aria-hidden="true" pointerEvents="none">
        {/* long raking shadows across the plaza paving */}
        {list(9).map((i) => (
          <polygon
            key={i}
            points={`${i * 60 - 26},104 ${i * 60 + 4},104 ${i * 60 + (cold ? 52 : 30)},140 ${i * 60 + (cold ? 16 : 2)},140`}
            fill="#5d2c33"
            opacity=".26"
          />
        ))}
        <path
          d="M0 118H480M0 130H480"
          stroke="#b37a52"
          strokeOpacity=".5"
          strokeWidth="1.2"
        />
        {/* heat shimmer rising off the paving (warm) / evening haze (cold) */}
        {list(11).map((i) => (
          <path
            key={i}
            d={`M${26 + i * 43} 140q5-9 0-17q-5-8 0-16`}
            fill="none"
            stroke={cold ? '#e8c8e0' : '#fff3c4'}
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".4"
            className="ng-shimmer"
            style={{ animationDelay: `${(i % 6) * 0.45}s` }}
          />
        ))}
        {list(16).map((i) => (
          <circle
            key={i}
            cx={14 + ((i * 59) % 452)}
            cy={112 + ((i * 17) % 24)}
            r={0.9 + (i % 3) * 0.5}
            fill="#ffe9a8"
            className="ng-mote"
            style={{ animationDelay: `${(i % 8) * 0.7}s` }}
          />
        ))}
        <rect width="480" height="260" fill={`url(#${id}vig)`} />
        <path d="M0 0h7v148q-7-20 0-40Z" fill="#2a1230" opacity=".4" />
        <path d="M480 0h-7v148q7-20 0-40Z" fill="#2a1230" opacity=".4" />
      </g>
    </>
  );
}

function Beam({
  x,
  y,
  width,
  color,
  anchor,
}: {
  x: number;
  y: number;
  width: number;
  color: string;
  anchor: number;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height="28"
        rx="3"
        fill={color}
        stroke={ink}
        strokeWidth="2"
      />
      <g aria-hidden="true" pointerEvents="none">
        <rect
          x={x + 1}
          y={y + 1}
          width={Math.max(0, width - 2)}
          height="8"
          rx="3"
          fill="#ffffff"
          opacity=".34"
        />
        <rect
          x={x + 1}
          y={y + 20}
          width={Math.max(0, width - 2)}
          height="7"
          rx="3"
          fill="#332c3b"
          opacity=".22"
        />
        {list(Math.max(0, Math.floor(width / 34))).map((i) => (
          <circle
            key={i}
            cx={x + 14 + i * 34}
            cy={y + 14}
            r="2.1"
            fill="#fff6d8"
            opacity=".75"
          />
        ))}
      </g>
      <path
        d={`M${x + 3} ${y + 5}h${width - 6}`}
        stroke="#ffffff"
        strokeWidth="2"
        opacity=".6"
      />
      {list(Math.floor(width / 18)).map((i) => (
        <path
          key={i}
          d={`M${x + 5 + i * 18} ${y + 18}l5-8l5 8Z`}
          fill={ink}
          fillOpacity=".33"
        />
      ))}
      <rect
        x={anchor - 7}
        y={y - 5}
        width="14"
        height="38"
        rx="2"
        fill="#564454"
        stroke={ink}
        strokeWidth="2"
      />
      {[y + 2, y + 26].map((cy) => (
        <circle key={cy} cx={anchor} cy={cy} r="3" fill={cream} />
      ))}
    </g>
  );
}

function Ruler({
  x0,
  x1,
  steps,
  minor = true,
}: {
  x0: number;
  x1: number;
  steps: number;
  minor?: boolean;
}) {
  return (
    <g>
      <path d={`M${x0} 212H${x1}`} stroke={cream} strokeWidth="2" />
      {list(steps + 1).map(
        (i) =>
          (minor || i === 0 || i === steps) && (
            <path
              key={i}
              d={`M${x0 + (i * (x1 - x0)) / steps} 212v${i % 2 ? 6 : 10}`}
              stroke={cream}
              strokeWidth="1.6"
            />
          ),
      )}
    </g>
  );
}

function Strip({ props, progress }: { props: SceneProps; progress: number }) {
  const { setup: s, level: l, onSet, supported } = props;
  const { mm, target } = metalStrip(l, s);
  const x0 = mm < 0 ? 398 : 82;
  const sign = Math.sign(mm),
    unit = mm < 0 ? 48 : 42;
  const end = 59 + Number(s.L) * 67;
  const moving = x0 + mm * unit * progress,
    mark = x0 + target * unit;
  const detail = supported || props.inspection?.inspect;
  return (
    <>
      {l.stage === 2 && (
        <g>
          <path
            d="M46 114V43H201V71"
            stroke={ink}
            strokeWidth="4"
            fill="none"
          />
          {list(10).map((i) => (
            <path
              key={i}
              d={`M${44 + 16 * i} 39h16v18q-8 14-16 0Z`}
              fill={i % 2 ? cream : tile}
              stroke="#873427"
            />
          ))}
        </g>
      )}
      {l.id.endsWith('-l6') && (
        <g>
          <path
            d="M141 40V49H338V40"
            fill="none"
            stroke={ink}
            strokeWidth="2.5"
          />
          <Label x={153} y={43} size={14}>
            {'20 °C'}
          </Label>
          <Label x={322} y={43} size={14}>
            {'50 °C'}
          </Label>
          {supported && (
            <Label x={240} y={43} size={15}>
              {'30 K'}
            </Label>
          )}
        </g>
      )}
      <Beam
        x={59}
        y={77}
        width={end - 59 + mm * 2 * progress}
        anchor={59}
        color={paint[s.metal]}
      />
      {list(6).map((i) => (
        <g key={i}>
          <path d={`M${59 + i * 67} 107v7`} stroke={ink} strokeWidth="1.6" />
          <Label x={59 + i * 67} y={133} size={15}>{`${i} m`}</Label>
        </g>
      ))}
      {supported && l.goal.maxLength && (
        <path
          d="M59 68H260V107"
          stroke="#fff4d1"
          strokeWidth="4"
          fill="none"
          strokeDasharray="5 3"
        />
      )}
      <rect
        x="46"
        y="68"
        width="381"
        height="69"
        fill="transparent"
        {...grip(props, (x) =>
          onSet('L', clamp(Math.round((x - 59) / 67), 1, 5)),
        )}
      />
      <Ruler
        x0={x0}
        x1={x0 + sign * unit * (mm < 0 ? 6 : 8)}
        steps={mm < 0 ? 12 : 16}
        minor={l.stage !== 4 || !!detail}
      />
      <rect
        x={Math.min(x0, moving)}
        y="187"
        width={Math.abs(moving - x0)}
        height="19"
        fill={paint[s.metal]}
      />
      {detail &&
        list(Number(s.L)).map((i) => (
          <path
            key={i}
            d={`M${x0 + ((moving - x0) * i) / Number(s.L)} 187v19`}
            stroke={ink}
            strokeWidth="1.5"
          />
        ))}
      <path d={`M${x0} 180V223`} stroke={cream} strokeWidth="2" />
      <path
        d={`M${mark} 174V222`}
        stroke="#ffbb77"
        strokeWidth="3"
        strokeDasharray="4 2"
      />
      <path d={`M${moving - 6} 176h12l-6 9Z`} fill="#92edda" />
      <Label x={x0} y={243} fill={cream} size={15}>
        {'0'}
      </Label>
      <Label
        x={mark}
        y={243}
        anchor={Math.abs(target) < 1 ? 'start' : 'middle'}
        fill="#ffcc79"
        size={15}
      >{`${minus(target)} mm`}</Label>
      {detail && (
        <Label
          x={240}
          y={173}
          fill={cream}
          size={13}
        >{`${s.L} × ${Number((mm / Number(s.L)).toFixed(2))} mm`}</Label>
      )}
    </>
  );
}

function Ring({ props, progress }: { props: SceneProps; progress: number }) {
  const { level: l, setup: s, onSet, supported, inspection } = props;
  const { D, bore, insert, mm } = inlay(l, s);
  const width = 34 + (bore - D) * progress * 6;
  const dial = Number(s.n);
  const final = progress === 1;
  const seated = final && mm >= 0;
  const cx = 117;
  const magnitude = 55;
  const boreRadius = 86 + ((bore - D) * magnitude * progress) / 2,
    discRadius = 86 + ((insert - D) * magnitude) / 2;
  return (
    <>
      <circle
        cx={cx}
        cy="80"
        r="63"
        fill="#ffe9a8"
        opacity=".22"
        aria-hidden="true"
        pointerEvents="none"
      />
      <circle
        cx={cx}
        cy="80"
        r="54"
        fill={paint[s.metal]}
        stroke={ink}
        strokeWidth="3"
      />
      <g aria-hidden="true" pointerEvents="none">
        {list(24).map((i) => (
          <path
            key={i}
            d={`M${cx} 29v${i % 6 ? 5 : 9}`}
            stroke="#332c3b"
            strokeOpacity=".45"
            strokeWidth="1.8"
            transform={`rotate(${i * 15} ${cx} 80)`}
          />
        ))}
        <path
          d={`M${cx - 40} 48A46 46 0 0 1 ${cx + 30} 40`}
          fill="none"
          stroke="#ffffff"
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".5"
        />
      </g>
      <circle
        cx={cx}
        cy="80"
        r={width}
        fill={supported ? '#ffdd86' : ink}
        stroke="#715142"
        strokeWidth="2"
      />
      <circle
        cx={seated ? cx : 241}
        cy={seated ? 80 : 73}
        r={34 + (insert - D) * 6}
        fill="#e2a96a"
        stroke={ink}
        strokeWidth="3"
      />
      <path
        d={`M${(seated ? cx : 241) - 13} ${seated ? 80 : 73}h26m-13-13v26`}
        stroke="#ffe7b0"
        strokeWidth="3"
      />
      <g aria-hidden="true" pointerEvents="none">
        <circle
          cx={seated ? cx : 241}
          cy={seated ? 80 : 73}
          r={26 + (insert - D) * 6}
          fill="none"
          stroke="#ffe7b0"
          strokeOpacity=".65"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        <circle
          cx={(seated ? cx : 241) - 10}
          cy={(seated ? 80 : 73) - 12}
          r="5"
          fill="#ffffff"
          opacity=".4"
        />
      </g>
      <g transform="translate(369 81)">
        <circle r="53" fill={ink} stroke={cream} strokeWidth="2" />
        {list(15).map((i) => (
          <path
            key={i}
            d="M0-40V-49"
            stroke={i === dial - 1 ? '#98efdb' : cream}
            strokeWidth="3"
            transform={`rotate(${(i - 7) * 19})`}
          />
        ))}
        <path
          d="M-5 -21H5L0 -40Z"
          fill="#ffa958"
          transform={`rotate(${(dial - 8) * 19})`}
        />
        <Label x={0} y={6} fill={cream}>{`#${dial}`}</Label>
        <circle
          r="56"
          fill="transparent"
          {...grip(props, (x, y) =>
            onSet(
              'n',
              clamp(
                Math.round((Math.atan2(x - 369, 81 - y) * 180) / Math.PI / 19) +
                  8,
                1,
                15,
              ),
            ),
          )}
        />
      </g>
      <Label x={240} y={131} size={14}>{`${measured(insert)} mm`}</Label>
      <path
        d={`M25 192H${240 - boreRadius}V216H25ZM455 192H${240 + boreRadius}V216H455Z`}
        fill={paint[s.metal]}
      />
      <rect
        x={240 - discRadius}
        y={seated ? 194 : 169}
        width={2 * discRadius}
        height="19"
        rx="4"
        fill="#dfa666"
        stroke={cream}
        strokeWidth="2"
      />
      {(supported || inspection?.inspect || (seated && l.id.endsWith('-l4'))) &&
        [-1, 1].map((d) => (
          <g key={d}>
            <path
              d={`M${240 + d * discRadius} 186V222H${240 + d * boreRadius}V186`}
              stroke={cream}
              fill="none"
              strokeWidth="2"
            />
            {final && (
              <Label
                x={240 + d * 145}
                y={239}
                size={13}
                fill={cream}
              >{`${measured(mm / 2)} mm`}</Label>
            )}
          </g>
        ))}
      <Label
        x={240}
        y={237}
        size={14}
        fill={cream}
      >{`Bore ${measured(D + (bore - D) * progress)} mm`}</Label>
    </>
  );
}

function Leaves({ props, progress }: { props: SceneProps; progress: number }) {
  const { level: l, setup: s, comparison, supported, inspection } = props;
  const result = seam(l, s);
  const { gap, left, right, a, b } = result;
  const { x, y } = result.at(progress);
  const x0 = 69,
    dx = 342 / gap;
  const leftEnd = 210 + (60 * x) / gap,
    rightEnd = 210 + (60 * y) / gap;
  const anchorL = 210 - 28 * Number(s.L),
    anchorR = 270 + 28 * Number(s.R);
  const done = props.outcome === 'solved' && progress >= 0.99;
  const carved = !!l.goal.heron;
  const showBird = done && carved && result.position === l.goal.heron;
  const showFish = done && carved && !showBird;
  const mark = (value: number) => x0 + dx * value;
  return (
    <>
      {carved && (
        <g>
          <g aria-hidden="true" pointerEvents="none">
            <circle
              cx="98"
              cy="53"
              r="42"
              fill="#fff3c4"
              opacity={showBird ? 0.34 : 0.12}
            />
            <circle
              cx="380"
              cy="53"
              r="42"
              fill="#bff3ec"
              opacity={showFish ? 0.34 : 0.12}
            />
            <circle
              cx="98"
              cy="53"
              r="42"
              fill="none"
              stroke="#ffe9a8"
              strokeOpacity=".4"
              strokeDasharray="3 5"
            />
            <circle
              cx="380"
              cy="53"
              r="42"
              fill="none"
              stroke="#98efdb"
              strokeOpacity=".4"
              strokeDasharray="3 5"
            />
          </g>
          <g transform="translate(98 53)" opacity={showBird ? 1 : 0.42}>
            <Bird raised={showBird} />
          </g>
          <g transform="translate(380 53)" opacity={showFish ? 1 : 0.42}>
            <Fish parted={showFish} />
          </g>
        </g>
      )}
      {supported && l.goal.shorter && (
        <path
          d="M151 68h59v44h-59Z"
          stroke={cream}
          fill={cream}
          fillOpacity=".3"
          strokeDasharray="6 3"
          strokeWidth="2"
        />
      )}
      <Beam
        x={anchorL}
        y={78}
        width={leftEnd - anchorL}
        anchor={anchorL}
        color={paint[left]}
      />
      <Beam
        x={rightEnd}
        y={78}
        width={anchorR - rightEnd}
        anchor={anchorR}
        color={paint[right]}
      />
      <Label x={119} y={131} size={15}>{`${left} · ${s.L} m`}</Label>
      <Label x={361} y={131} size={15}>{`${right} · ${s.R} m`}</Label>
      <rect
        x="15"
        y="63"
        width="210"
        height="70"
        fill="transparent"
        {...grip(props, (x) =>
          props.onSet('L', clamp(Math.round((210 - x) / 28), 1, 6)),
        )}
      />
      <rect
        x="255"
        y="63"
        width="210"
        height="70"
        fill="transparent"
        {...grip(props, (x) =>
          props.onSet('R', clamp(Math.round((x - 270) / 28), 1, 6)),
        )}
      />
      <rect
        x={x0}
        y="183"
        width={Math.max(0, x * dx)}
        height="24"
        fill={paint[left]}
      />
      <rect
        x={mark(y)}
        y="183"
        width={Math.max(0, (gap - y) * dx)}
        height="24"
        fill={paint[right]}
      />
      <path
        d={`M${mark(x)} 179V210M${mark(y)} 179V210`}
        stroke={cream}
        strokeWidth="3"
      />
      <Ruler x0={x0} x1={411} steps={l.stage === 8 ? 5 : gap * 2} />
      {supported &&
        l.stage === 7 &&
        list(7).map((i) => (
          <rect
            key={i}
            x={mark(i) + 1}
            y="185"
            width={dx - 2}
            height="20"
            fill="none"
            stroke={cream}
            strokeWidth="1.5"
          />
        ))}
      <Label x={x0} y={243} size={14} fill={cream}>
        {'0'}
      </Label>
      <Label x={411} y={243} size={14} fill={cream}>{`${gap} mm`}</Label>
      {(inspection?.inspect || supported) && (
        <Label x={240} y={173} size={13} fill={cream}>
          {supported && l.stage === 7
            ? `Length ${Number(s.L) + Number(s.R)} m of 7 m`
            : `Growth factors ${a} + ${b}`}
        </Label>
      )}
      {carved &&
        [Number(l.goal.heron), Number(l.goal.shoal)].map((v, i) => (
          <g key={v}>
            <path
              d={`M${mark(v)} 179V219`}
              stroke={i ? '#ffaf5b' : '#fffad3'}
              strokeWidth="2"
              strokeDasharray="5 3"
            />
            <Label
              x={mark(v)}
              y={242}
              size={14}
              fill={cream}
            >{`${i ? 'Fish' : 'Bird'} ${v}`}</Label>
          </g>
        ))}
      {comparison && done && (
        <path
          d={`M${mark(seam(l, comparison).position)} 178V217`}
          stroke="#fc7d9e"
          strokeWidth="4"
          strokeDasharray="4 4"
        />
      )}
      {done && (
        <g aria-hidden="true" pointerEvents="none">
          <polygon
            points={`${mark(x) - 13},140 ${mark(x) + 13},140 ${mark(x) + 4},78 ${mark(x) - 4},78`}
            fill="#fff3c4"
            opacity=".34"
            className="ng-beam"
          />
          <path
            d={`M${mark(x)} 66V118`}
            stroke="#fffbe0"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".9"
          />
          {list(10).map((i) => (
            <circle
              key={i}
              cx={mark(x) + (i - 4.5) * 9}
              cy={72 + (i % 3) * 15}
              r={1.4 + (i % 3)}
              fill="#ffe9a8"
              className="ng-mote"
              style={{ animationDelay: `${i * 0.3}s` }}
            />
          ))}
        </g>
      )}
      {done && carved && (
        <g>
          <path
            d={`M${mark(x)} 181V178H${showBird ? 37 : 443}V98L${showBird ? 99 : 381} 68`}
            stroke={cream}
            strokeWidth="2"
            strokeDasharray="5 3"
            fill="none"
          />
          {list(8).map((i) => (
            <circle
              key={i}
              cx={(showBird ? 98 : 380) + 32 * Math.cos(i * 0.785)}
              cy={53 + 23 * Math.sin(i * 0.785)}
              r="2.5"
              fill="#fff8a8"
            />
          ))}
        </g>
      )}
    </>
  );
}

export function Scene(props: SceneProps) {
  const { level: l, inspection, outcome } = props;
  const fraction = useTrial(props, 1500);
  const progress =
    outcome === 'none' ? 0 : (inspection?.step ?? fraction * 4) / 4;
  const cold = Number(l.goal.T) < 0;
  const T =
    l.mode === 'gate' || l.mode === 'centre'
      ? seam(l, props.setup).time
      : Number(l.goal.T);
  return (
    <>
      <style>{`@media (prefers-reduced-motion: reduce) {.ng-spark, .ng-burst {display: none}}@media (prefers-reduced-motion: no-preference) {
    @keyframes ng-shimmer {0% {transform:translateY(3px);opacity:.12} 50% {opacity:.55} 100% {transform:translateY(-5px);opacity:.12}}
    @keyframes ng-mote {0% {transform:translate(0,0);opacity:.2} 50% {opacity:.9} 100% {transform:translate(7px,-9px);opacity:.2}}
    @keyframes ng-twinkle {0%,100% {opacity:.25} 50% {opacity:1}}
    @keyframes ng-bird {0% {transform:translate(0,0)} 100% {transform:translate(14px,-4px)}}
    @keyframes ng-beam {0%,100% {opacity:.2} 50% {opacity:.48}}
    @keyframes ng-spark {0% {transform:scale(.2) rotate(0deg);opacity:0} 35% {opacity:1} 100% {transform:scale(1.3) rotate(80deg);opacity:0}}
    @keyframes ng-burst {0% {transform:scale(.3);opacity:.95} 100% {transform:scale(1.5);opacity:0}}
    .ng-shimmer {animation:ng-shimmer 2.6s ease-in-out infinite alternate}
    .ng-mote {animation:ng-mote 6s ease-in-out infinite alternate}
    .ng-twinkle {animation:ng-twinkle 3s ease-in-out infinite}
    .ng-bird {animation:ng-bird 9s ease-in-out infinite alternate}
    .ng-beam {animation:ng-beam 3.2s ease-in-out infinite}
    .ng-spark {transform-box:fill-box;transform-origin:center;animation:ng-spark 1.9s ease-out both}
    .ng-burst {transform-origin:240px 92px;animation:ng-burst 1.7s ease-out both}
  }`}</style>
      <Stonework progress={progress} cold={cold} />
      <rect x="133" y="4" width="214" height="23" rx="10" fill={ink} />
      <Label x={240} y={21} fill={cream} size={14}>
        {l.id.endsWith('-l6')
          ? `${measured(20 + progress * T)} °C · noon 50 °C`
          : `Change ${measured(progress * T)} K`}
      </Label>
      {l.mode === 'strip' ? (
        <Strip props={props} progress={progress} />
      ) : l.mode === 'ring' ? (
        <Ring props={props} progress={progress} />
      ) : (
        <Leaves props={props} progress={progress} />
      )}
      <Label x={240} y={158} size={13} fill={cream}>
        {inspection?.inspect
          ? 'Cutaway · movement enlarged'
          : 'Ruler · movement enlarged'}
      </Label>
      {outcome === 'solved' && (
        <g aria-hidden="true" pointerEvents="none">
          <circle
            cx="240"
            cy="92"
            r="58"
            fill="none"
            stroke="#ffe9a8"
            strokeWidth="3"
            className="ng-burst"
          />
          <circle
            cx="240"
            cy="92"
            r="40"
            fill="none"
            stroke="#98efdb"
            strokeWidth="2"
            className="ng-burst"
            style={{ animationDelay: '.22s' }}
          />
          {list(16).map((i) => {
            const angle = (i * Math.PI) / 8;
            return (
              <path
                key={i}
                className="ng-spark"
                style={{ animationDelay: `${(i % 5) * 0.15}s` }}
                transform={`translate(${240 + 196 * Math.cos(angle)} ${92 + 62 * Math.sin(angle)})`}
                d="M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8Z"
                fill={i % 3 ? '#ffe9a8' : '#98efdb'}
              />
            );
          })}
          {list(12).map((i) => (
            <circle
              key={i}
              cx={30 + i * 38}
              cy={i % 2 && (i < 3 || i > 8) ? 150 : 254}
              r="2.4"
              fill="#ffcc79"
              className="ng-mote"
              style={{ animationDelay: `${i * 0.25}s` }}
            />
          ))}
        </g>
      )}
    </>
  );
}

export function Tools(props: SceneProps) {
  const {
    level: l,
    setup: s,
    inspection,
    onInspect,
    outcome,
    readOnly,
  } = props;
  const step = inspection?.step ?? 4;
  return (
    <>
      {!readOnly && (
        <Inspect
          props={props}
          label={inspection?.inspect ? 'Plan' : 'Cutaway'}
        />
      )}
      {!readOnly && outcome !== 'none' && (
        <>
          <button
            type="button"
            disabled={step === 0}
            onClick={() => onInspect?.('step', step - 1)}
          >
            Earlier
          </button>
          <button
            type="button"
            disabled={step === 4}
            onClick={() => onInspect?.('step', step + 1)}
          >
            Later
          </button>
          <button type="button" onClick={() => onInspect?.('step', 0)}>
            Reset view
          </button>
        </>
      )}
      {inspection?.inspect && (
        <p>
          {l.mode === 'strip'
            ? 'Left end fixed. The measured shift equals metal number × metres × change in kelvin ÷ 1,000.'
            : l.mode === 'ring'
              ? 'The disc stays the same size. The ring and the hole change together. The two edge gaps add to the diametral clearance.'
              : 'The starting tips stay at zero and the gap mark. Each fixed outer anchor forces its leaf to grow inwards.'}
        </p>
      )}
      {outcome !== 'none' && <p>{gateResult(l, s)}</p>}
      {outcome === 'solved' && <p>{tracingCue(l, s)[0]}</p>}
    </>
  );
}

export function model({ level: l, setup: s, outcome }: ModelProps) {
  const { solids, disc, box, ring, ball, rod, cone } = bench();
  const tested = outcome !== 'none',
    metal = { metal: true };
  const warm = Number(l.goal.T) > 0;
  box(0, -0.1, 0, 4.65, 0.26, 2.64, '#ae5533');
  for (const i of list(9))
    for (const j of list(5))
      box(
        (i - 4) * 0.5,
        0.055,
        (j - 2) * 0.5,
        0.48,
        0.056,
        0.48,
        (i + j) % 2 ? '#eaa463' : '#f4c285',
      );
  for (const i of list(6)) {
    const x = (i - 2.5) * 0.79;
    box(x, 0.16, -0.98, 0.28, 0.15, 0.33, tile);
    disc(x, 0.62, -0.98, 0.2, 0.86, 0.2, '#e69051', { sides: 8, taper: 0.86 });
    box(x, 1.08, -0.98, 0.28, 0.12, 0.33, tile);
    cone(x, 1.25, -0.98, 0.28, 0.23, 0.28, '#ffbd56', { sides: 4 });
    if (i < 5) box(x + 0.395, 1.03, -0.98, 0.62, 0.08, 0.18, cream);
  }
  const sun = tested ? 1.19 : -1.16;
  ball(sun, 1.51, -1.28, 0.46, 0.46, 0.46, warm ? '#ff941e' : '#fdd9a0', {
    glow: 0.43,
  });
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * i) / 6;
    rod(
      sun + 0.27 * Math.sin(angle),
      1.51 + 0.27 * Math.cos(angle),
      sun + 0.34 * Math.sin(angle),
      1.51 + 0.34 * Math.cos(angle),
      -1.28,
      0.022,
      warm ? '#f4782b' : '#f4c877',
      0.28,
    );
  }
  for (let i = 0; i < 21; i++)
    box((i - 10) * 0.195, 0.11, 1, 0.024, 0.024, i % 5 ? 0.095 : 0.19, ink);
  // Cinematic plaza set dressing (decorative solids only).
  ball(sun, 1.51, -1.34, 0.78, 0.78, 0.2, warm ? '#ffb347' : '#ffe9a8', {
    glow: 0.35,
    clear: 0.55,
  });
  for (const d of [-1, 1]) {
    box(d * 2.28, 0.62, -0.98, 0.42, 1.5, 0.42, '#c96a42');
    box(d * 2.28, 1.42, -0.98, 0.54, 0.14, 0.54, tile);
    ball(d * 2.28, 1.66, -0.98, 0.42, 0.36, 0.42, water, { rough: 0.25 });
    cone(d * 2.28, 1.98, -0.98, 0.2, 0.34, 0.2, '#ffbd56', { sides: 8 });
    box(d * 2.28, 0.95, -0.74, 0.2, 0.62, 0.03, d < 0 ? water : tile);
    disc(d * 2.28, 1.3, -0.72, 0.12, 0.04, 0.12, cream, { turn: [90, 0, 0] });
    // palm silhouettes framing the plaza
    rod(d * 2.05, 0.05, d * 1.88, 1.05, 0.78, 0.07, '#7a4a2e');
    for (let i = 0; i < 6; i++)
      rod(
        d * 1.88,
        1.05,
        d * 1.88 + 0.42 * Math.cos((i * Math.PI) / 3),
        1.22 - 0.16 * Math.abs(Math.sin((i * Math.PI) / 3)),
        0.78 + 0.3 * Math.sin((i * Math.PI) / 3),
        0.035,
        '#2e7d5b',
      );
    ball(d * 1.84, 0.98, 0.82, 0.09, 0.09, 0.09, '#8e5a2b');
  }
  for (const i of list(6)) {
    const x = (i - 2.5) * 0.79;
    box(x + 0.18, 0.095, -0.55, 0.2, 0.015, 0.85, '#8a4a3a', {
      turn: [0, warm ? -14 : 18, 0],
    });
    box(x, 0.62, -0.8, 0.05, 0.7, 0.03, i % 2 ? water : tile);
  }
  for (let i = 0; i < 5; i++)
    disc(-1.6 + i * 0.8, 0.09, 0.62, 0.34, 0.018, 0.34, i % 2 ? water : tile);
  box(0, 0.02, 1.32, 3.6, 0.1, 0.28, '#c96a42');
  box(0, -0.05, 1.52, 4.1, 0.08, 0.26, '#ae5533');
  for (let i = 0; i < 14; i++)
    ball(
      -2 + ((i * 31) % 40) / 10,
      0.35 + ((i * 19) % 11) / 10,
      0.35 + ((i * 13) % 8) / 10,
      0.02,
      0.02,
      0.02,
      '#ffe9a8',
      { glow: 0.7 },
    );
  for (let i = 0; i < 5; i++)
    box(-1.7 + i * 0.85, 1.72 + (i % 2) * 0.14, -1.25, 0.2, 0.035, 0.035, ink, {
      turn: [0, 0, i % 2 ? 18 : -18],
    });
  if (l.mode === 'strip') {
    const length =
      0.69 * Number(s.L) + (tested ? metalStrip(l, s).mm * 0.092 : 0);
    box(-1.89 + length / 2, 0.32, 0, length, 0.28, 0.74, paint[s.metal], metal);
    box(-1.9, 0.35, 0, 0.17, 0.43, 0.93, ink, metal);
    box(
      -1.89 + 0.69 * Number(s.L) + Number(l.goal.target) * 0.092,
      0.129,
      0.1,
      0.035,
      0.04,
      1.27,
      water,
    );
  } else if (l.mode === 'ring') {
    const { D, bore, insert, mm } = inlay(l, s);
    const diameter = 1.09 + (insert - D) * 0.22;
    const width = 1.09 + (tested ? bore - D : 0) * 0.22;
    ring(0, 0.28, 0, width + 0.52, 0.26, width + 0.52, paint[s.metal], metal);
    const fits = tested && mm >= 0;
    disc(0, fits ? 0.19 : 0.79, 0, diameter, 0.19, diameter, '#ae5529', metal);
    for (let i = 0; i < 8; i++)
      box(
        0.24 * Math.cos((i * Math.PI) / 4),
        fits ? 0.29 : 0.89,
        0.24 * Math.sin((i * Math.PI) / 4),
        0.19,
        0.026,
        0.06,
        cream,
        { turn: [-i * 45, 0] },
      );
  } else {
    const result = seam(l, s);
    const { x, y } = result.at(tested ? 1 : 0);
    for (const d of [-1, 1]) {
      const outer = d * (0.46 + 0.257 * Number(d === -1 ? s.L : s.R));
      const inner = ((d === -1 ? x : y) * 0.92) / result.gap - 0.46;
      box(
        (outer + inner) / 2,
        0.41,
        0,
        Math.abs(outer - inner),
        0.52,
        0.59,
        paint[d === -1 ? result.left : result.right],
        metal,
      );
      box(outer, 0.46, 0, 0.12, 0.74, 0.86, tile);
      for (const z of [-0.23, 0.23])
        disc(outer, 0.86, z, 0.085, 0.075, 0.085, cream, { sides: 6 });
    }
    if (l.goal.heron) {
      const px = (Number(l.goal.heron) * 0.92) / result.gap - 0.46;
      const bird = outcome === 'solved' && result.position === l.goal.heron;
      const h = bird ? 0.91 : 0.28;
      ball(px, h, 0.54, 0.37, 0.18, 0.16, cream);
      ball(px - 0.043, h + 0.02, 0.6, 0.26, 0.11, 0.05, '#80b0c0', {
        turn: [0, 0, -11],
      });
      for (const d of [-1, 1])
        rod(
          px + d * 0.04,
          h - 0.05,
          px + d * 0.062,
          h - 0.19,
          0.55,
          0.021,
          ink,
        );
      rod(px + 0.1, h, px + 0.15, h + 0.21, 0.54, 0.059, cream);
      ball(px + 0.15, h + 0.21, 0.54, 0.13, 0.11, 0.12, cream);
      ball(px + 0.17, h + 0.22, 0.595, 0.025, 0.025, 0.025, ink);
      rod(px + 0.19, h + 0.21, px + 0.34, h + 0.2, 0.54, 0.035, tile);
      const shoal = outcome === 'solved' && !bird;
      for (const i of [-1, 0, 1]) {
        const a = -px + i * (shoal ? 0.29 : 0.16),
          b = (shoal ? 0.84 : 0.25) + i * 0.11;
        ball(a, b, 0.75, 0.23, 0.12, 0.08, water);
        ball(a + 0.061, b + 0.01, 0.79, 0.026, 0.026, 0.025, cream);
        cone(a - 0.142, b, 0.75, 0.14, 0.11, 0.09, water, {
          turn: [0, 0, -90],
          sides: 3,
        });
      }
    }
  }
  return {
    solids,
    lighting: warm ? ('day' as const) : ('stage' as const),
    sky: warm ? '#ffb272' : '#665193',
    horizon: '#ffdaa5',
    distance: 5.55,
    focus: [0, 0.38, 0] as const,
    sun: [tested ? 3 : -3, 4, 2] as const,
    lamps: [
      {
        at: [1, 1.7, 0.45] as const,
        color: warm ? '#ffd689' : '#9682fa',
        power: 1.6,
      },
      {
        at: [tested ? 1.6 : -1.6, 1.9, -0.6] as const,
        color: warm ? '#ff9d4d' : '#ffb08a',
        power: 1.5,
      },
      { at: [0, 0.7, 1.5] as const, color: '#fff1cb', power: 0.9 },
    ],
  };
}

export function Opening() {
  const id = useId();
  return (
    <>
      <style>{`@media (prefers-reduced-motion: no-preference) {
  @keyframes noon-sun-turn {0% {transform:rotate(-130deg)} 100% {transform:rotate(0deg)}}
  @keyframes noon-etch {0%,15% {stroke-dashoffset:1} 100%{stroke-dashoffset:0}}
  @keyframes noon-spark {0%,65% {opacity:0;transform:scale(.1)} 88% {opacity:1;transform:scale(1.5)} 100%{opacity:1;transform:scale(1)}}
  .noon-sun-turn {animation:noon-sun-turn 1.9s cubic-bezier(.32,0,.18,1) both}
  .noon-etch {animation:noon-etch 1.65s ease-out both}
  .noon-spark {animation:noon-spark 1.85s ease-out both}
  }`}</style>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#df6144" />
          <stop offset=".54" stopColor="#ffd171" />
          <stop offset="1" stopColor="#ffed9a" />
        </linearGradient>
        <linearGradient id={id + 'metal'} x2="0" y2="1">
          <stop stopColor="#60c6bc" />
          <stop offset=".5" stopColor="#188e8a" />
          <stop offset="1" stopColor="#155861" />
        </linearGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id})`} />
      <path
        d="M0 85L60 24L106 62L139 33L202 81L330 32L368 55L426 17L480 58V156H0Z"
        fill="#c66945"
      />
      <g transform="translate(240 60)">
        <circle r="58" fill="#ffe690" opacity=".34" />
        <g className="noon-sun-turn">
          {list(16).map((i) => (
            <g key={i} transform={`rotate(${i * 22.5})`}>
              <path d="M-8 -36L0-56L8 -36Z" fill="#fff2a4" />
              <path d="M0-56L8-36H0Z" fill="#ed9128" />
            </g>
          ))}
          <circle r="38" fill="#ffdc66" stroke="#bc6427" strokeWidth="2" />
          {list(12).map((i) => (
            <path
              key={i}
              transform={`rotate(${i * 30})`}
              d="M0 0L-9.8-36L9.8-36Z"
              fill={i % 2 ? '#fff0a7' : '#ffbf44'}
            />
          ))}
          <circle r="9" fill="#ad4829" stroke={cream} strokeWidth="3" />
          <circle r="3" fill="#ffcd56" />
        </g>
      </g>
      <g aria-hidden="true" pointerEvents="none">
        <ellipse
          cx="240"
          cy="60"
          rx="190"
          ry="86"
          fill="#fff3c4"
          opacity=".22"
        />
        {list(7).map((i) => (
          <path
            key={i}
            d={`M${30 + i * 68} ${18 + (i % 3) * 8}q6-6 12 0q6-6 12 0`}
            fill="none"
            stroke="#7a3b2e"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity=".5"
          />
        ))}
      </g>
      <rect y="125" width="480" height="55" fill="#efb26e" />
      <g aria-hidden="true" pointerEvents="none">
        {list(11).map((i) => (
          <path
            key={i}
            d={`M${26 + i * 43} 146q5-8 0-15q-5-7 0-14`}
            fill="none"
            stroke="#fff3c4"
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".45"
          />
        ))}
      </g>
      {list(16).map((i) => (
        <path
          key={i}
          d={`M${16 + 30 * i} 124L${-102 + 46 * i} 180`}
          stroke="#b77148"
          strokeWidth="1.5"
        />
      ))}
      <path d="M0 147H480M0 167H480" stroke="#b77148" strokeWidth="1.5" />
      {[-1, 1].map((d) => (
        <g
          key={d}
          transform={d === 1 ? 'translate(480 0) scale(-1 1)' : undefined}
        >
          {list(3).map((i) => (
            <g transform={`translate(${-8 + 53 * i} 35)`} key={i}>
              <path
                d="M0 5H53V93H45V51Q45 28 26 21Q8 28 8 51V93H0Z"
                fill="#ffe08b"
                stroke="#934327"
                strokeWidth="2"
              />
              <path d="M0 4H53M0 13H53" stroke={tile} strokeWidth="5" />
            </g>
          ))}
          <path d="M56 143H233L210 153H25Z" fill="#7f3a3c" opacity=".38" />
          <path
            d="M50 72H236V140H50Z"
            fill={`url(#${id}metal)`}
            stroke={ink}
            strokeWidth="3"
          />
          <path
            d="M57 79H228V132H57Z"
            stroke="#f6c568"
            strokeWidth="2"
            fill="none"
          />
          {list(11).map((i) => (
            <path
              key={i}
              d={`M${72 + 14 * i} 81l7 6 7-6M${72 + 14 * i} 130l7-6 7 6`}
              fill="none"
              stroke="#70d9ba"
              strokeWidth="2"
            />
          ))}
          <rect
            x="28"
            y="64"
            width="34"
            height="81"
            fill={tile}
            stroke="#722832"
            strokeWidth="3"
          />
          <path
            d="M20 145H69V135H20ZM22 75H69V66H22ZM29 62L45 41L61 62Z"
            fill="#ffbf58"
            stroke="#903329"
            strokeWidth="2"
          />
          <path
            d="M44 87L54 105L44 124L35 105Z"
            stroke="#ffbf58"
            fill="#7f3c2e"
            strokeWidth="3"
          />
          <path
            d="M153 109Q169 90 188 104T235 107"
            fill="none"
            stroke="#123e4a"
            strokeWidth="6"
          />
          <path
            className="noon-etch"
            pathLength="1"
            strokeDasharray="1 1"
            d="M153 109Q169 90 188 104T235 107"
            fill="none"
            stroke="#ffe274"
            strokeWidth="3"
          />
        </g>
      ))}
      <g transform="translate(116 106)">
        <Bird raised={false} />
      </g>
      <g transform="translate(363 106)">
        <Fish parted={false} />
      </g>
      <g transform="translate(240 107)">
        <path
          className="noon-spark"
          d="M0-16L3-3L12 0L3 3L0 16L-3 3L-12 0L-3-3Z"
          fill="#fff9af"
        />
      </g>
    </>
  );
}
