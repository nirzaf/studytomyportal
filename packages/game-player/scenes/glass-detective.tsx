import { useId } from 'react';
import {
  optics,
  glassObservation,
  rubbingCue,
} from '@studytomy/game-engine/glass-detective';
import { Label, list, type ModelProps, type SceneProps } from '../scene-kit';
import { bench, clamp, grip, Inspect, useTrial } from './physics-kit';

const ink = '#30233e',
  gold = '#f6ba60',
  brass = '#ac6828',
  paper = '#fff2ce',
  blue = '#7fe6fa';
type Reading = ReturnType<typeof optics>;

/** Hand-cut etchings, each ten drawing units across the measured vertical span. */
function Etching({ plate }: { plate: string }) {
  switch (plate) {
    case 'label':
    case 'tag':
    case 'stamp':
    case 'seal':
      return (
        <g>
          <path d="M-5-5H3L5-3V5H-5Z" fill="#8f3345" />
          <path d="M-4-4H2L4-2V4H-4Z" fill={paper} />
          <path d="M-2-3H2L0 0L2 3H-2L0 0Z" fill={ink} />
          <circle cx="-3" cy="-3" r=".55" fill={ink} />
        </g>
      );
    case 'leaf':
      return (
        <g>
          <path
            d="M0-5Q6-2 3 0L4 1L2 2L3 3L0 5L-3 3L-2 2L-4 1L-3 0Q-6-2 0-5"
            fill="#20694c"
          />
          <path
            d="M0-4V5M0 1L-2-2M0 2L3-1"
            stroke={paper}
            strokeWidth=".32"
            fill="none"
          />
        </g>
      );
    case 'seed':
      return (
        <g>
          <path d="M-2 5Q-6-2 2-5Q5 3-2 5Z" fill="#8e4229" />
          <path
            d="M-2 4Q-3 0 1-4"
            fill="none"
            stroke="#ffd088"
            strokeWidth=".8"
          />
        </g>
      );
    case 'crest':
      return (
        <g>
          <path d="M-5-5H5V0L0 5L-5 0Z" fill="#77294a" />
          <path d="M-4-3L-2 1L0-2L2 1L4-3L2 2H-2Z" fill={gold} />
        </g>
      );
    case 'wing':
    case 'leg':
    case 'tail':
      return (
        <g stroke={ink} fill="none" strokeLinecap="round" strokeWidth=".72">
          <path d="M-3 4.6L0 0L-2-4.6M0 0L4-4.6" />
          <path d="M-1 1L3 1L4-2" strokeWidth=".36" />
        </g>
      );
    default:
      return (
        <g stroke={ink} fill="#66b2ad" strokeWidth=".25">
          <path
            d="M-6-5a1.6 1.6 0 1 0 1.7 2.4Q-6.4-2.8-6-5"
            fill={brass}
            stroke="none"
          />
          {[-1, 1].map((d) => (
            <g key={d} transform={`scale(${d} 1)`}>
              <path d="M0-1 Q5-6 6-2 Q6 .2 1 .4 Q6 .5 4 3.5 Q2 4.5 0 1Z" />
              <path
                d="M0 .1L2-1L4-3M2-1L5-.8M.3 .7L3 2.8M.3-2L1.5-4.5"
                fill="none"
                strokeWidth=".35"
              />
            </g>
          ))}
          <ellipse cx="0" cy="1.6" rx=".5" ry="3.3" fill={ink} />
          <circle cy="-1.7" r=".78" fill={ink} />
          <path
            d="M0 1.65V0L-1.8-1.1M0 0L1.8-1.1"
            stroke={gold}
            fill="none"
            strokeWidth=".42"
          />
        </g>
      );
  }
}

function Print({
  props,
  o,
  cx,
  caption,
  crop = false,
  second = false,
  reveal,
}: {
  props: SceneProps;
  o: Reading;
  cx: number;
  caption: string;
  crop?: boolean;
  second?: boolean;
  reveal: number;
}) {
  const id = useId();
  const { level: l, onSet } = props;
  const register = l.mode === 'register';
  const scale = 7,
    h = scale * (crop ? 4 : 12),
    cy = 205;
  const visible = o.sharp && reveal > 0;
  const height = o.H * Math.abs(o.magnification) * scale;
  const edge = visible ? height / 2 : 35;
  const notch = cy + (props.setup.notch === 'top' ? -edge : edge);
  const top = o.original === 'top';
  const turn = () => {
    if (!props.readOnly && props.outcome !== 'solved')
      onSet('notch', props.setup.notch === 'top' ? 'bottom' : 'top');
  };
  return (
    <>
      <rect
        x={cx - 100}
        y="140"
        width="208"
        height="119"
        rx="8"
        fill="#140d24"
        opacity=".55"
        aria-hidden="true"
        pointerEvents="none"
      />
      <rect
        x={cx - 104}
        y="135"
        width="208"
        height="119"
        rx="8"
        fill="#382643"
        stroke="#ad7851"
        strokeWidth="2"
      />
      <g aria-hidden="true" pointerEvents="none">
        <rect
          x={cx - 99}
          y="140"
          width="198"
          height="109"
          rx="6"
          fill="none"
          stroke="#f6ba60"
          strokeOpacity=".28"
        />
        {[-92, 92].map((dx) =>
          [147, 242].map((y) => (
            <g key={`${dx}-${y}`}>
              <circle cx={cx + dx} cy={y} r="3.2" fill="#c98a4b" />
              <path
                d={`M${cx + dx - 2} ${y}h4`}
                stroke="#5d3418"
                strokeWidth="1.1"
              />
            </g>
          )),
        )}
        <path
          d={`M${cx - 104} 254L${cx - 30} 135h34L${cx - 70} 254Z`}
          fill="#ffffff"
          opacity=".045"
        />
      </g>
      <Label x={cx} y={154} size={14} fill={paper}>
        {caption}
      </Label>
      <defs>
        <clipPath id={id}>
          <rect x={cx - 70} y={cy - h / 2} width="140" height={h} />
        </clipPath>
        <radialGradient id={id + 'b'}>
          <stop stopColor="#704559" stopOpacity=".72" />
          <stop offset="1" stopColor="#814356" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect
        x={cx - 70}
        y={cy - 42}
        width="140"
        height="84"
        rx="4"
        fill={crop ? '#764453' : paper}
      />
      <rect x={cx - 70} y={cy - h / 2} width="140" height={h} fill={paper} />
      <g clipPath={`url(#${id})`} opacity={reveal}>
        {visible ? (
          <g
            transform={`translate(${cx} ${cy}) rotate(${top ? 180 : 0}) scale(${height / 10})`}
          >
            <Etching plate={String(l.goal.plate)} />
            {register && <path d="M-1-5H1L0-3Z" fill="#027d7f" />}
          </g>
        ) : (
          o.v > 0 && (
            <ellipse
              cx={cx}
              cy={cy}
              rx={34 + Math.min(30, Math.abs(o.product - o.required) / 6)}
              ry="39"
              fill={`url(#${id}b)`}
            />
          )
        )}
      </g>
      {crop ? (
        <>
          <path
            d={`M${cx - 74} 191h148M${cx - 74} 219h148`}
            stroke={gold}
            strokeWidth="3"
          />
        </>
      ) : (
        <>
          {list(13).map((i) => (
            <path
              key={i}
              d={`M${cx + 74} ${cy + (6 - i) * scale}h${i % 2 ? 6 : 11}`}
              stroke={paper}
              strokeWidth="1.6"
            />
          ))}
          {register ? (
            <g onClick={turn} className="ls-game-touch">
              <rect
                x={cx - 53}
                y={cy - edge}
                width="106"
                height={2 * edge}
                fill="transparent"
                stroke={brass}
                strokeWidth="2"
              />
              <path
                d={`M${cx - 47} ${notch}h94`}
                stroke={brass}
                strokeWidth="4"
              />
              <path
                transform={`translate(${cx} ${notch}) scale(1 ${props.setup.notch === 'top' ? 1 : -1})`}
                d="M-7 0H7L0 5Z"
                fill="#04665c"
              />
            </g>
          ) : (
            <g
              {...grip(props, (_, y) =>
                onSet(
                  second ? 'h2' : 'h',
                  clamp(Math.round((Math.abs(y - cy) * 2) / scale), 1, 12),
                ),
              )}
            >
              <rect
                x={cx - 69}
                y={cy - 43}
                width="138"
                height="86"
                fill="transparent"
              />
              {[-1, 1].map((d) => (
                <path
                  key={d}
                  d={`M${cx - 62} ${cy + (d * o.h * scale) / 2}h124`}
                  stroke="#bd4c21"
                  strokeWidth="2.6"
                  strokeDasharray="10 3"
                />
              ))}
              {props.supported &&
                l.mode === 'frame' &&
                o.H <= 6 &&
                [0, 1].map((i) => (
                  <path
                    key={i}
                    d={`M${cx - 50} ${cy + (i - 1) * o.H * scale}h-6v${o.H * scale}h6`}
                    stroke="#00585f"
                    strokeWidth="2.5"
                    fill="none"
                  />
                ))}
            </g>
          )}
        </>
      )}
    </>
  );
}

function BenchView({
  props,
  o,
  reveal,
  second,
}: {
  props: SceneProps;
  o: Reading;
  reveal: number;
  second: boolean;
}) {
  const id = useId();
  const { level: l, supported, inspection } = props;
  const sealed = l.mode === 'sealed' || l.mode === 'viewer';
  const measure = !!inspection?.inspect;
  const start = 34,
    axis = 74;
  const length = sealed ? Math.max(o.D, 35) : o.u + 36;
  const scale = 405 / length;
  const lens = start + o.u * scale;
  const screen = lens + o.v * scale;
  const tall = (o.original === 'bottom' ? 1 : -1) * o.H * 2.7;
  const to = lens + Math.max(0, o.v) * scale * reveal;
  const travel = (to - lens) / scale;
  const showF = l.stage !== 6 || supported;
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x="6" y="30" width="468" height="79" rx="5" />
        </clipPath>
        <linearGradient id={id + 'l'}>
          <stop stopColor="#9feeff" />
          <stop offset=".45" stopColor="#267685" />
          <stop offset=".7" stopColor="#437c9f" />
          <stop offset="1" stopColor="#d5ffff" />
        </linearGradient>
      </defs>
      <Label
        x={12}
        y={20}
        fill={gold}
        anchor="start"
        size={15}
      >{`f ${o.f} cm`}</Label>
      <Label x={238} y={20} fill={paper} size={15}>
        {o.v > 0 ? `u ${o.u} cm   ·   v ${o.v} cm` : 'Lens parked'}
      </Label>
      <Label x={468} y={20} fill={blue} anchor="end" size={14}>
        {'Height enlarged'}
      </Label>
      <g aria-hidden="true" pointerEvents="none">
        <defs>
          <radialGradient id={id + 'halo'}>
            <stop stopColor="#ffe9a8" stopOpacity=".85" />
            <stop offset=".45" stopColor="#f6ba60" stopOpacity=".32" />
            <stop offset="1" stopColor="#f6ba60" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id + 'beam'} x2="1" y2="0">
            <stop stopColor="#ffe9a8" stopOpacity=".34" />
            <stop offset=".55" stopColor="#9feeff" stopOpacity=".13" />
            <stop offset="1" stopColor="#fff6d8" stopOpacity=".26" />
          </linearGradient>
        </defs>
        <polygon
          points={`${start},${axis + tall} ${lens},${axis - 34} ${screen},${axis - 38} ${screen},${axis + 38} ${lens},${axis + 34}`}
          fill={`url(#${id}beam)`}
          className="gd-beam"
        />
        <ellipse
          cx={start}
          cy={axis}
          rx="34"
          ry="46"
          fill={`url(#${id}halo)`}
        />
        <ellipse
          cx={lens}
          cy={axis}
          rx="30"
          ry="44"
          fill={`url(#${id}halo)`}
          opacity=".8"
        />
        <ellipse
          cx={screen}
          cy={axis}
          rx="26"
          ry="42"
          fill={`url(#${id}halo)`}
          opacity=".65"
        />
        {list(9).map((i) => (
          <ellipse
            key={i}
            cx={lens + 18 + i * ((screen - lens) / 9)}
            cy={104 + (i % 3) * 3}
            rx={13 + (i % 4) * 4}
            ry="2.6"
            fill="#9feeff"
            opacity={0.1 + (i % 3) * 0.05}
            className="gd-caustic"
            style={{ animationDelay: `${i * 0.37}s` }}
          />
        ))}
        {list(26).map((i) => (
          <circle
            key={i}
            cx={start + ((i * 53) % 420)}
            cy={40 + ((i * 29) % 62)}
            r={0.9 + (i % 3) * 0.55}
            fill="#fff3c4"
            opacity={0.25 + (i % 4) * 0.13}
            className="gd-dust"
            style={{ animationDelay: `${(i % 9) * 0.8}s` }}
          />
        ))}
      </g>
      <path
        d="M16 74H464"
        stroke="#947e9c"
        strokeWidth="1.4"
        strokeDasharray="6 4"
      />
      <rect x="14" y="108" width="452" height="9" rx="3" fill={brass} />
      <path d="M16 109H463" stroke={gold} strokeWidth="2" />
      {(measure || supported) &&
        list(length + 1).map((i) => (
          <path
            key={i}
            d={`M${start + i * scale} 110v${i % 5 ? 4 : 9}`}
            stroke={ink}
            strokeWidth="1.6"
          />
        ))}
      {(measure || supported) && (
        <>
          <path d={`M${start} 124H${lens}`} stroke={blue} strokeWidth="5" />
          <path d={`M${lens} 124H${screen}`} stroke={gold} strokeWidth="5" />
        </>
      )}
      {supported && l.id.endsWith('-l6') && (
        <path
          d={`M${lens + o.f * scale} 101h${o.f * scale}`}
          stroke={blue}
          strokeWidth="5"
        />
      )}
      {supported &&
        l.stage === 8 &&
        list(5).map((i) => (
          <path
            key={i}
            d={`M${start + (i * scale * o.D) / 4} 118v11`}
            stroke={paper}
            strokeWidth="2"
          />
        ))}
      <rect x={start - 5} y="35" width="10" height="74" rx="3" fill={gold} />
      <path
        d={`M${start} ${axis}v${tall}l-7 ${-Math.sign(tall) * 6}h14l-7 ${Math.sign(tall) * 6}`}
        stroke="#87303b"
        fill="#a3373d"
        strokeWidth="3"
      />
      <rect x={screen - 4} y="32" width="8" height="77" rx="2" fill="#fff8dc" />
      <ellipse
        cx={lens}
        cy={axis}
        rx="8"
        ry="34"
        fill={`url(#${id}l)`}
        stroke={blue}
        strokeWidth="1.5"
      />
      <g aria-hidden="true" pointerEvents="none">
        <path
          d={`M${lens - 5} 46Q${lens - 9} 74 ${lens - 5} 102`}
          fill="none"
          stroke="#eaffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity=".85"
        />
        <path
          d={`M${lens + 6} 52Q${lens + 9} 74 ${lens + 6} 96`}
          fill="none"
          stroke="#f6ba60"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity=".7"
        />
        <circle cx={lens - 3} cy="55" r="2.2" fill="#ffffff" opacity=".9" />
        <path d={`M${screen - 4} 34h3v72h-3Z`} fill="#ffffff" opacity=".55" />
      </g>
      <rect x={lens - 13} y="105" width="26" height="8" rx="2" fill={gold} />
      <g clipPath={`url(#${id})`} fill="none" strokeWidth="2.2">
        <path
          d={`M${start} ${axis + tall}L${lens} ${axis}L${to} ${axis - (tall * travel) / o.u}`}
          stroke={blue}
        />
        <path
          d={`M${start} ${axis + tall}H${lens}L${to} ${axis + tall * (1 - travel / o.f)}`}
          stroke={gold}
          opacity={supported && l.mode === 'register' && reveal < 1 ? 0.25 : 1}
        />
        {o.u < o.f && o.plane !== null && reveal > 0 && (
          <path
            d={`M${lens} ${axis}L${lens + o.plane * scale} ${axis - (o.plane * tall) / o.u}L${lens} ${axis + tall}`}
            stroke={paper}
            strokeDasharray="3 4"
          />
        )}
        {supported && l.id.endsWith('-l4') && (
          <path
            d={`M${start} ${axis}v${tall}L${lens} ${axis}L${screen} ${axis - (tall * o.v) / o.u}V${axis}`}
            stroke={blue}
            fill={blue}
            fillOpacity=".2"
          />
        )}
      </g>
      {showF &&
        [-2, -1, 1, 2].map((n) => {
          const x = lens + n * o.f * scale;
          return x > 13 &&
            x < 465 &&
            (Math.abs(n) === 1 || l.stage === 2 || supported) ? (
            <g key={n}>
              <circle cx={x} cy="74" r="3.5" fill={paper} stroke={ink} />
              <rect
                x={x - 10}
                y="31"
                width="20"
                height="16"
                rx="4"
                fill={ink}
              />
              <Label x={x} y={43} fill={paper} size={12}>
                {Math.abs(n) === 1 ? 'F' : '2F'}
              </Label>
            </g>
          ) : null;
        })}
      {sealed &&
        [start, screen].map((x) => (
          <g key={x}>
            <circle
              cx={x}
              cy="109"
              r="9"
              fill="#a5294c"
              stroke="#ff926b"
              strokeWidth="2"
            />
            <path d={`M${x - 4} 109l4 -4l4 4l-4 4Z`} fill={gold} />
          </g>
        ))}
      <rect
        x="15"
        y="31"
        width="448"
        height="97"
        fill="transparent"
        {...grip(props, (x) =>
          props.onSet(
            sealed ? (second ? 'x2' : 'x') : 'v',
            clamp(
              Math.round((x - (sealed ? start : lens)) / scale),
              1,
              sealed ? 35 : 36,
            ),
          ),
        )}
      />
    </>
  );
}

export function Scene(props: SceneProps) {
  const { level: l, setup: s, inspection, outcome } = props;
  const id = useId();
  const viewer = l.mode === 'viewer',
    second = viewer && !!inspection?.second;
  const read = optics(l, s, second),
    a = optics(l, s);
  const progress = useTrial(props, 900);
  const tested = outcome !== 'none';
  const fraction = tested ? (inspection?.step === 0 ? 0 : progress) : 0;
  const show = clamp((fraction - 0.65) / 0.35, 0, 1);
  return (
    <>
      <style>{`@media (prefers-reduced-motion: reduce) {.gd-spark, .gd-flare, .gd-ring {display: none}}@media (prefers-reduced-motion: no-preference) {
    @keyframes gd-dust {0% {transform:translate(0,0);opacity:.15} 50% {opacity:.75} 100% {transform:translate(9px,-11px);opacity:.15}}
    @keyframes gd-caustic {0%,100% {opacity:.08} 50% {opacity:.3}}
    @keyframes gd-beam {0%,100% {opacity:.72} 50% {opacity:1}}
    @keyframes gd-spark {0% {transform:scale(.2) rotate(0deg);opacity:0} 35% {opacity:1} 100% {transform:scale(1.25) rotate(70deg);opacity:0}}
    @keyframes gd-flare {0% {transform:scaleX(.1);opacity:0} 30% {opacity:.85} 100% {transform:scaleX(1);opacity:0}}
    @keyframes gd-ring {0% {transform:scale(.55);opacity:.9} 100% {transform:scale(1.35);opacity:0}}
    .gd-dust {animation:gd-dust 7s ease-in-out infinite alternate}
    .gd-caustic {animation:gd-caustic 3.4s ease-in-out infinite}
    .gd-beam {animation:gd-beam 5s ease-in-out infinite}
    .gd-spark {transform-box:fill-box;transform-origin:center;animation:gd-spark 1.9s ease-out both}
    .gd-flare {transform-origin:240px 74px;animation:gd-flare 1.6s ease-out both}
    .gd-ring {transform-origin:119px 205px;animation:gd-ring 1.8s ease-out both}
  }`}</style>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#171233" />
          <stop offset=".34" stopColor="#2c2148" />
          <stop offset=".62" stopColor="#4f304d" />
          <stop offset=".85" stopColor="#7a433f" />
          <stop offset="1" stopColor="#925437" />
        </linearGradient>
        <radialGradient id={id + 'vig'} cx=".5" cy=".42" r=".78">
          <stop offset=".68" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#0d0820" stopOpacity=".36" />
        </radialGradient>
        <radialGradient id={id + 'glow'}>
          <stop stopColor="#ffdf9e" stopOpacity=".5" />
          <stop offset="1" stopColor="#ffdf9e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id})`} />
      <g aria-hidden="true" pointerEvents="none">
        {/* cabinet arches and specimen shelves behind the bench */}
        {list(6).map((i) => (
          <path
            key={i}
            d={`M${14 + i * 78} 132V52Q${14 + i * 78} 30 ${42 + i * 78} 30Q${70 + i * 78} 30 ${70 + i * 78} 52V132`}
            fill="none"
            stroke="#0f0b26"
            strokeOpacity=".34"
            strokeWidth="7"
          />
        ))}
        {list(6).map((i) => (
          <path
            key={i}
            d={`M${14 + i * 78} 132V52Q${14 + i * 78} 30 ${42 + i * 78} 30Q${70 + i * 78} 30 ${70 + i * 78} 52V132`}
            fill="none"
            stroke="#f6ba60"
            strokeOpacity=".13"
            strokeWidth="1.6"
          />
        ))}
        <ellipse cx="70" cy="70" rx="150" ry="86" fill={`url(#${id}glow)`} />
        <ellipse
          cx="420"
          cy="64"
          rx="130"
          ry="78"
          fill={`url(#${id}glow)`}
          opacity=".55"
        />
        {/* hanging archive lamps */}
        {[86, 240, 394].map((x) => (
          <g key={x}>
            <path
              d={`M${x} 0v16`}
              stroke="#0f0b26"
              strokeWidth="3"
              opacity=".6"
            />
            <path
              d={`M${x - 13} 27L${x} 14L${x + 13} 27Z`}
              fill="#241a3d"
              opacity=".75"
            />
            <circle cx={x} cy="29" r="3.4" fill="#ffe9a8" opacity=".8" />
          </g>
        ))}
        <rect
          x="0"
          y="128"
          width="480"
          height="4"
          fill="#140d24"
          opacity=".45"
        />
        <path d="M0 132H480" stroke="#f6ba60" strokeOpacity=".22" />
      </g>
      <BenchView
        props={props}
        o={read}
        reveal={Math.min(1, fraction * 1.45)}
        second={second}
      />
      <Print
        props={props}
        o={a}
        cx={119}
        caption={
          viewer
            ? `A · ${s.h} mm`
            : l.mode === 'register'
              ? `Carrier · ${s.notch}`
              : `Full frame · ${a.h} mm`
        }
        reveal={show}
      />
      {viewer ? (
        <Print
          props={props}
          o={optics(l, s, true)}
          second
          cx={361}
          caption={`B · ${s.h2} mm`}
          reveal={show}
        />
      ) : l.goal.window ? (
        <Print
          props={props}
          o={a}
          cx={361}
          caption="Window · 4 mm"
          crop
          reveal={a.fits ? show : 0}
        />
      ) : (
        <g>
          <rect
            x="262"
            y="140"
            width="208"
            height="119"
            fill="#140d24"
            opacity=".5"
            rx="7"
            aria-hidden="true"
            pointerEvents="none"
          />
          <rect x="258" y="135" width="208" height="119" fill={paper} rx="7" />
          <g aria-hidden="true" pointerEvents="none">
            <rect
              x="264"
              y="141"
              width="196"
              height="107"
              rx="5"
              fill="none"
              stroke="#ac6828"
              strokeOpacity=".55"
            />
            <path
              d="M258 254L332 135h30L288 254Z"
              fill="#ffffff"
              opacity=".16"
            />
            {list(7).map((i) => (
              <path
                key={i}
                d={`M272 ${166 + i * 12}h${34 + (i % 3) * 9}`}
                stroke="#c99a5b"
                strokeOpacity=".35"
                strokeWidth="1.4"
              />
            ))}
          </g>
          <Label
            x={362}
            y={156}
            size={15}
            fill={ink}
          >{`Original · ${a.H} mm`}</Label>
          <g
            transform={`translate(362 201) scale(${a.H * 0.78}) rotate(${a.original === 'top' ? 0 : 180})`}
          >
            <Etching plate={String(l.goal.plate)} />
            {l.mode === 'register' && <path d="M-1-5H1L0-3Z" fill="#027d7f" />}
          </g>
          <Label x={362} y={246} size={13} fill={ink}>
            {l.mode === 'register'
              ? `Notch at ${a.original}`
              : `${l.goal.plate} · backlit`}
          </Label>
        </g>
      )}
      {outcome === 'solved' && (
        <g aria-hidden="true" pointerEvents="none">
          <ellipse
            cx="119"
            cy="205"
            rx="112"
            ry="62"
            fill="none"
            stroke="#ffe9a8"
            strokeWidth="3"
            className="gd-ring"
          />
          <path
            d="M20 74H460"
            stroke="#fff3c4"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="gd-flare"
          />
          <path
            d="M70 74H410"
            stroke="#7fe6fa"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity=".7"
            className="gd-flare"
          />
          {list(18).map((i) => {
            const x = 22 + i * 25.5;
            const y = i % 2 ? 126 : 256;
            return (
              <path
                key={i}
                className="gd-spark"
                style={{ animationDelay: `${(i % 6) * 0.16}s` }}
                transform={`translate(${x} ${y})`}
                d="M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8Z"
                fill={i % 3 ? '#ffe9a8' : '#7fe6fa'}
              />
            );
          })}
          <path
            d="M236 121a9 9 0 1 0 6 15a11 11 0 1 1-6-15Z"
            fill="#f6ba60"
            opacity=".9"
          />
        </g>
      )}
      <g aria-hidden="true" pointerEvents="none">
        <rect width="480" height="260" fill={`url(#${id}vig)`} />
        <path d="M0 260V214Q10 240 24 260Z" fill="#0d0820" opacity=".5" />
        <path d="M480 260V214Q470 240 456 260Z" fill="#0d0820" opacity=".5" />
        <rect x="0" y="0" width="5" height="260" fill="#0d0820" opacity=".45" />
        <rect
          x="475"
          y="0"
          width="5"
          height="260"
          fill="#0d0820"
          opacity=".45"
        />
      </g>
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
    supported,
  } = props;
  const second = !!inspection?.second;
  const o = optics(l, s, second);
  return (
    <>
      {!readOnly && (
        <Inspect props={props} label={inspection?.inspect ? 'Rays' : 'Ruler'} />
      )}
      {!readOnly &&
        l.mode === 'viewer' &&
        [0, 1].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={Number(second) === n}
            onClick={() => onInspect?.('second', n)}
          >
            Bench {n ? 'B' : 'A'}
          </button>
        ))}
      {!readOnly && outcome !== 'none' && o.v > 0 && (
        <button
          type="button"
          onClick={() => onInspect?.('step', inspection?.step === 0 ? 1 : 0)}
        >
          {inspection?.step === 0 ? 'Trace to screen' : 'Trace one point'}
        </button>
      )}
      <p>
        <strong style={{ color: '#12637e' }}>Blue</strong> goes through the
        centre. <strong style={{ color: '#874510' }}>Gold</strong> enters
        parallel and turns towards the far focus.
      </p>
      {(inspection?.inspect || supported) && o.v > 0 && (
        <p>{`Distance product ${o.u} × ${o.v} = ${o.product} cm². Focal length × total distance = ${o.required} cm². Height ratio ${o.v}/${o.u}.`}</p>
      )}
      {outcome !== 'none' && (
        <p>
          {inspection?.step === 0
            ? 'Paused at the lens. Both incident rays start at the same point.'
            : l.mode === 'viewer'
              ? `A. ${glassObservation(l, s)} B. ${glassObservation(l, s, true)}`
              : glassObservation(l, s)}
        </p>
      )}
      {outcome === 'solved' && <p>{rubbingCue(l, s)[0]}</p>}
      {l.goal.window &&
        o.fits &&
        outcome !== 'none' &&
        inspection?.step !== 0 && (
          <details>
            <summary>Enlarge the full print and window</summary>
            <svg
              viewBox="0 130 238 258"
              style={{ width: '100%', maxWidth: '24rem', margin: 'auto' }}
              role="img"
              aria-label={`Inverted ${o.h} mm print above the centred 4 mm crop`}
            >
              <Print
                {...{ props, o }}
                cx={119}
                caption={`Full print · ${o.h} mm`}
                reveal={1}
              />
              <g transform="translate(0 129)">
                <Print
                  {...{ props, o }}
                  cx={119}
                  caption="Window · 4 mm"
                  crop
                  reveal={1}
                />
              </g>
            </svg>
          </details>
        )}
    </>
  );
}

export function model({ level: l, setup: s, outcome }: ModelProps) {
  const { solids, box, ball, ring, rod, disc, cone } = bench();
  const metal = { metal: true };
  const sealed = !l.goal.u;
  const a = optics(l, s);
  const scale = 4 / (sealed ? 35 + (a.D > 35 ? 1 : 0) : a.u + 36);
  box(0, 0.03, 0, 4.62, 0.28, 1.88, '#603530');
  for (const z of [-0.65, 0.65])
    box(0, 0.189, z, 4.42, 0.07, 0.09, brass, metal);
  for (let i = 0; i <= 40; i++)
    box(
      -2 + 0.1 * i,
      0.189,
      0.82,
      0.014,
      0.025,
      i % 5 ? 0.07 : 0.18,
      gold,
      metal,
    );
  function rail(o: Reading, z: number) {
    const ox = -2,
      x = ox + o.u * scale,
      target = x + o.v * scale,
      y = 1;
    const sign = o.original === 'top' ? 1 : -1;
    const tall = o.H * 0.038 * sign;
    box(0, 0.21, z, 4.5, 0.09, 0.19, '#c18640', metal);
    for (const pos of [ox, x, target]) {
      box(pos, 0.3, z, 0.19, 0.13, 0.31, brass, metal);
      disc(pos, 0.5, z, 0.06, 0.42, 0.06, gold, metal);
    }
    box(ox, y, z, 0.08, 0.87, 0.56, paper, { glow: 0.28 });
    box(ox + 0.046, y, z, 0.025, 2 * Math.abs(tall), 0.24, '#762d41');
    box(target, y, z, 0.05, 0.98, 0.76, paper);
    ball(x, y, z, 0.14, 0.82, 0.82, '#79d2ea', {
      clear: 0.49,
      rough: 0.07,
      metal: true,
    });
    ring(x, y, z, 0.94, 0.08, 0.94, gold, { turn: [0, 0, 90], metal: true });
    if (sealed)
      for (const px of [ox, target])
        ball(px, 0.35, z + 0.13, 0.18, 0.18, 0.075, '#c32b49');
    rod(ox, y + tall, x, y, z, 0.019, blue, 0.8);
    rod(ox, y + tall, x, y + tall, z, 0.019, gold, 0.8);
    if (outcome !== 'none' && o.v > 0) {
      const v1 = Math.min(o.v, (0.8 * o.u) / Math.abs(tall));
      const v2 = Math.min(o.v, o.f * (1 + 0.8 / Math.abs(tall)));
      rod(x, y, x + v1 * scale, y - (tall * v1) / o.u, z, 0.02, blue, 0.8);
      rod(
        x,
        y + tall,
        x + v2 * scale,
        y + tall * (1 - v2 / o.f),
        z,
        0.02,
        gold,
        0.8,
      );
      if (o.sharp) {
        const height = Math.min(0.92, Math.abs(2 * tall * o.magnification));
        for (const d of [-1, 1]) {
          const xx = target + d * 0.037;
          if (
            l.mode === 'register' ||
            l.goal.plate === 'crest' ||
            l.goal.plate === 'seal'
          ) {
            box(xx, y, z, 0.019, height, height * 0.65, '#923a47');
            box(
              xx + d * 0.007,
              y - height * 0.36 * sign,
              z,
              0.02,
              height * 0.25,
              height * 0.25,
              paper,
              { turn: [0, 45] },
            );
          } else if (l.goal.plate === 'seed' || l.goal.plate === 'leaf') {
            ball(
              xx,
              y,
              z,
              0.03,
              height,
              height * 0.53,
              l.goal.plate === 'seed' ? '#994b24' : '#15674d',
              { turn: [0, 12] },
            );
            box(xx + d * 0.01, y, z, 0.02, height * 0.8, 0.018, paper, {
              turn: [0, 12],
            });
          } else if (l.goal.plate === 'leg' || l.goal.plate === 'wing') {
            for (const side of [-1, 1])
              box(
                xx,
                y - height * 0.25,
                z + side * height * 0.15,
                0.024,
                height * 0.55,
                0.032,
                ink,
                { turn: [0, -side * 30] },
              );
            box(xx, y + height * 0.25, z, 0.025, height * 0.5, 0.036, ink);
          } else {
            ball(xx, y, z, 0.023, height, 0.085, ink);
            for (const side of [-1, 1])
              ball(
                xx,
                y - height * 0.12,
                z + side * height * 0.24,
                0.027,
                height * 0.38,
                height * 0.48,
                '#236674',
              );
          }
        }
      }
    }
    if (l.mode !== 'register')
      for (const side of [-1, 1])
        box(target, y + side * o.h * 0.038, z, 0.107, 0.025, 0.77, '#cb4830');
    else
      box(
        target,
        y + (s.notch === 'top' ? 0.39 : -0.39),
        z,
        0.104,
        0.065,
        0.3,
        '#137775',
      );
  }
  // Cinematic cabinet set dressing (decorative solids only).
  box(0, 1.05, -1.08, 4.9, 2.5, 0.14, '#2c2148');
  box(0, 2.32, -1.0, 4.9, 0.14, 0.3, brass, metal);
  for (const px of [-2.32, -1.16, 0, 1.16, 2.32]) {
    box(px, 1.05, -0.97, 0.13, 2.34, 0.1, '#4a2f43');
    ball(px, 2.24, -0.94, 0.11, 0.11, 0.08, gold, metal);
  }
  for (const sy of [1.62, 2.02]) {
    box(0, sy, -0.88, 4.55, 0.055, 0.3, '#6b4034');
    for (let i = 0; i < 9; i++) {
      const jx = -2 + i * 0.5 + (sy > 1.8 ? 0.14 : 0);
      disc(
        jx,
        sy + 0.16,
        -0.88,
        0.19,
        0.27,
        0.19,
        i % 3 ? '#7fb7ad' : '#c98a4b',
        {
          clear: i % 3 ? 0.42 : 0,
          rough: 0.18,
        },
      );
      disc(jx, sy + 0.315, -0.88, 0.2, 0.04, 0.2, brass, metal);
    }
  }
  for (const lx of [-1.55, 0, 1.55]) {
    disc(lx, 2.18, -0.35, 0.035, 0.42, 0.035, ink);
    cone(lx, 1.94, -0.35, 0.42, 0.24, 0.42, '#241a3d', metal);
    ball(lx, 1.82, -0.35, 0.13, 0.13, 0.13, paper, { glow: 0.95 });
  }
  for (const dx of [-1.55, 0, 1.55]) {
    box(dx, -0.34, 0.72, 1.34, 0.42, 0.34, '#4a2c33');
    box(dx, -0.34, 0.9, 1.18, 0.3, 0.03, '#6b4034');
    disc(dx, -0.34, 0.94, 0.09, 0.05, 0.09, gold, {
      ...metal,
      turn: [90, 0, 0],
    });
  }
  for (const lx of [-2.15, 2.15])
    for (const lz of [-0.72, 0.72])
      box(lx, -0.42, lz, 0.14, 0.62, 0.14, '#3a2430');
  for (let i = 0; i < 22; i++)
    ball(
      -2.1 + ((i * 37) % 42) / 10,
      0.55 + ((i * 23) % 13) / 10,
      -0.55 + ((i * 17) % 11) / 10,
      0.022,
      0.022,
      0.022,
      '#ffe9a8',
      { glow: 0.75 },
    );
  for (let i = 0; i < 8; i++)
    disc(-1.6 + i * 0.46, 0.185, 0.42, 0.3, 0.012, 0.13, blue, { glow: 0.3 });
  rail(a, l.mode === 'viewer' ? -0.43 : 0);
  if (l.mode === 'viewer') rail(optics(l, s, true), 0.43);
  return {
    solids,
    lighting: 'stage' as const,
    sky: ink,
    horizon: '#a55451',
    distance: 5.12,
    focus: [0, 0.48, 0] as const,
    lamps: [
      { at: [-1.7, 1.6, 0.18] as const, color: paper, power: 2 },
      { at: [1.1, 1.6, 0.95] as const, color: blue, power: 2.5 },
      { at: [0, 2.05, -0.3] as const, color: gold, power: 1.7 },
      { at: [2.05, 0.9, 0.75] as const, color: '#ff9d6b', power: 1.2 },
    ],
  };
}

/** Two translucent studies slide together on the crescent registration mark. */
export function Opening() {
  const id = useId();
  return (
    <>
      <style>{`@media (prefers-reduced-motion: no-preference) {
    @keyframes glass-file {0%,12% {transform:scaleY(1)} 100% {transform:scaleY(.135)}}
    @keyframes glass-join {0%,42% {transform:translateX(56px) rotate(9deg)} 100%{transform:translateX(0) rotate(0deg)}}
    .glass-file-cover {transform-origin:240px 148px;animation:glass-file 1.14s cubic-bezier(.4,.1,.22,1) both}
    .glass-study {transform-origin:240px 90px;animation:glass-join 1.8s cubic-bezier(.5,0,.2,1) both}
  }`}</style>
      <defs>
        <radialGradient id={id}>
          <stop stopColor="#9c5146" />
          <stop offset="1" stopColor="#221939" />
        </radialGradient>
        <linearGradient id={id + 'wax'} x2=".6" y2="1">
          <stop stopColor="#ff7049" />
          <stop offset="1" stopColor="#841731" />
        </linearGradient>
        <linearGradient id={id + 'page'} x2=".2" y2="1">
          <stop stopColor="#ffecbd" />
          <stop offset="1" stopColor="#c78043" />
        </linearGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id})`} />
      <g aria-hidden="true" pointerEvents="none">
        <polygon
          points="60,0 210,0 330,180 130,180"
          fill="#ffe9a8"
          opacity=".1"
        />
        <polygon
          points="330,0 410,0 480,140 480,180 430,180"
          fill="#7fe6fa"
          opacity=".07"
        />
        <ellipse
          cx="240"
          cy="86"
          rx="210"
          ry="86"
          fill="#ffdf9e"
          opacity=".12"
        />
      </g>
      {list(32).map((i) => (
        <circle
          key={i}
          cx={(i * 73) % 480}
          cy={(i * 37) % 180}
          r={1 + (i % 3) * 0.5}
          fill={gold}
          opacity=".42"
        />
      ))}
      <path
        d="M35 144V37Q35 24 48 24H78L88 12H192L207 24H421Q437 24 437 42V154H35Z"
        fill="#a06031"
        stroke="#f8bd70"
        strokeWidth="3"
      />
      <path
        d="M47 141V36H425V141"
        fill="#563343"
        stroke={ink}
        strokeWidth="3"
      />
      <g transform="rotate(-3 165 85)">
        <rect x="73" y="23" width="190" height="117" rx="3" fill={paper} />
        <rect
          x="80"
          y="30"
          width="176"
          height="103"
          rx="3"
          stroke="#ca9155"
          fill="none"
        />
        <g transform="translate(154 84) scale(9.7)">
          <Etching plate="insect" />
        </g>
        <path
          d="M90 40H115M90 44H103M90 48H99"
          stroke={brass}
          strokeWidth="2"
        />
      </g>
      <g className="glass-study">
        <path
          d="M219 32L379 15L396 129L236 146Z"
          fill="#fff1c4"
          fillOpacity=".84"
          stroke="#f8d897"
          strokeWidth="2"
        />
        <path d="M227 38L373 22L388 124L242 139Z" fill="none" stroke={brass} />
        <g transform="translate(308 82) scale(9) rotate(15)">
          <Etching plate="wing" />
        </g>
        <path d="M250 63A21 21 0 1 0 254 98Q230 91 250 63Z" fill="#a86121" />
        <path
          d="M347 113h25m-21-5h21m-11-5h11"
          stroke={brass}
          strokeWidth="2"
        />
        <path
          d="M198 71L226 60M202 93L228 107"
          stroke={ink}
          strokeDasharray="3 3"
        />
      </g>
      <g
        className="glass-file-cover"
        style={{ transform: 'scaleY(.135)', transformOrigin: '240px 148px' }}
      >
        <path
          d="M35 149L53 34H421L438 149Z"
          fill={`url(#${id}page)`}
          stroke="#d69854"
          strokeWidth="3"
        />
        <path
          d="M51 136L64 45H410L422 136Z"
          fill="none"
          stroke={brass}
          strokeWidth="2"
        />
      </g>
      <rect
        x="27"
        y="146"
        width="425"
        height="15"
        rx="5"
        fill={brass}
        stroke={gold}
        strokeWidth="2"
      />
      {list(40).map((i) => (
        <path
          key={i}
          d={`M${41 + i * 10} 146v${i % 5 ? 5 : 10}`}
          stroke={ink}
          strokeWidth="1.6"
        />
      ))}
      {[48, 430].map((x) => (
        <g key={x} transform={`translate(${x} 90)`}>
          <path d="M0-61V63" stroke="#93213b" strokeWidth="7" />
          <path
            d="M-4-21Q3-29 12-21Q27-20 23-7Q30 6 20 14Q17 26 4 23Q-7 29-16 18Q-27 17-23 4Q-31-9-20-13Q-18-27-4-21"
            fill={`url(#${id}wax)`}
            stroke="#711b37"
            strokeWidth="2"
          />
          <circle r="17" stroke="#ff9872" fill="#ac2142" strokeWidth="2" />
          <path
            d="M-10 0L0-11L10 0L0 11Z"
            stroke="#ffaf82"
            fill="none"
            strokeWidth="2"
          />
          <circle r="3" fill="#ffaf82" />
        </g>
      ))}
    </>
  );
}
