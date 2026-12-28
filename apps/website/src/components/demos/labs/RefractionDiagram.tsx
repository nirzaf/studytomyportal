import type { OpticsResult, OpticsSetup } from '@/lib/demos/opticsPhysics';
import { formatNumber } from '@/lib/demos/mathematics';

const INK = '#01304c';
const RED = '#d52927';
const REACH = 236;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** A deeper tint for a denser material, so the two sides are easy to tell apart. */
export const mediumColour = (index: number) => {
  const amount = Math.min(1, Math.max(0, (index - 1) / 1.5));
  const mix = (from: number, to: number) => Math.round(from + (to - from) * amount);
  return `rgb(${mix(243, 78)} ${mix(248, 158)} ${mix(251, 190)})`;
};

/** An arc from the normal to a ray, with its angle written beyond it. */
function Angle({ from, degrees, radius, colour, label }: { from: 'up' | 'down'; degrees: number; radius: number; colour: string; label: string }) {
  // `degrees` is positive to the right of the normal.
  const sign = from === 'up' ? -1 : 1;
  const end = { x: Math.sin(radians(degrees)) * radius, y: sign * Math.cos(radians(degrees)) * radius };
  // A narrow angle has no room for its label, so the label goes just outside the ray.
  const place = Math.abs(degrees) < 42 ? degrees + Math.sign(degrees) * 17 : degrees / 2;
  const middle = { x: Math.sin(radians(place)) * (radius + 30), y: sign * Math.cos(radians(place)) * (radius + 26) };
  const sweep = (from === 'up') === degrees > 0 ? 1 : 0;
  if (Math.abs(degrees) < 2) return null;
  return (
    <g>
      <path d={`M0 ${sign * radius}A${radius} ${radius} 0 0 ${sweep} ${end.x} ${end.y}`} fill="none" stroke={colour} strokeWidth="3.5" />
      <text x={middle.x} y={middle.y + 7} textAnchor="middle" fontSize="20" fontWeight="700" fill={INK} stroke="#fff" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">{label}</text>
    </g>
  );
}

function Ray({ x, y, inwards, strength }: { x: number; y: number; inwards?: boolean; strength: number }) {
  const angle = (Math.atan2(inwards ? -y : y, inwards ? -x : x) * 180) / Math.PI;
  return (
    <g opacity={0.12 + strength * 0.88}>
      <path d={`M0 0L${x} ${y}`} stroke={RED} strokeWidth={3 + strength * 4} strokeLinecap="round" />
      <path d="M-12 -12L12 0L-12 12Z" fill={RED} transform={`translate(${x * 0.6} ${y * 0.6}) rotate(${angle})`} />
    </g>
  );
}

const TICKS = Array.from({ length: 72 }, (_, index) => index * 5);

/** The light bench as a ray diagram over a protractor. */
export default function RefractionDiagram({ optics, result }: { optics: OpticsSetup; result: OpticsResult }) {
  const { incidence, refraction, reflectedShare } = result;
  const sin = Math.sin(radians(incidence));
  const cos = Math.cos(radians(incidence));
  return (
    <svg viewBox="-360 -270 720 540" className="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="-700" y="-500" width="1400" height="500" fill={mediumColour(optics.fromIndex)} />
      <rect x="-700" width="1400" height="500" fill={mediumColour(optics.toIndex)} />
      <circle r="216" fill="#fff" fillOpacity="0.35" stroke={INK} strokeOpacity="0.45" strokeWidth="1.5" />
      {TICKS.map((angle) => {
        const long = angle % 30 === 0;
        return <path key={angle} d={`M0 -216V${long ? -200 : -208}`} stroke={INK} strokeOpacity="0.55" strokeWidth={long ? 2.5 : 1.25} transform={`rotate(${angle})`} />;
      })}
      {[30, 60, 90].flatMap((angle) => [angle, -angle, 180 - angle, angle - 180]).filter((angle, index, all) => all.indexOf(angle) === index).map((angle) => (
        <text key={angle} x={Math.sin(radians(angle)) * 184} y={-Math.cos(radians(angle)) * 184 + 5} textAnchor="middle" fontSize="14" fill={INK} fillOpacity="0.75">{Math.abs(angle) > 90 ? 180 - Math.abs(angle) : Math.abs(angle)}</text>
      ))}
      <path d="M-700 0H700" stroke={INK} strokeWidth="2.5" />
      <path d="M0 -250V250" stroke={INK} strokeWidth="2.5" strokeDasharray="9 7" />
      <text x="10" y="-236" fontSize="16" fontWeight="600" fill={INK}>normal</text>
      {reflectedShare > 0 && <Ray x={sin * REACH} y={-cos * REACH} strength={reflectedShare} />}
      {refraction !== null && <Ray x={Math.sin(radians(refraction)) * REACH} y={Math.cos(radians(refraction)) * REACH} strength={1 - reflectedShare} />}
      <Ray x={-sin * REACH} y={-cos * REACH} inwards strength={1} />
      <g transform={`translate(${-sin * REACH} ${-cos * REACH}) rotate(${-incidence + 90})`}>
        <rect x="-52" y="-15" width="58" height="30" rx="6" fill={INK} />
        <rect x="4" y="-8" width="8" height="16" rx="2" fill="#f27b1f" />
      </g>
      <Angle from="up" degrees={-incidence} radius={76} colour={RED} label={`${formatNumber(incidence, 1)}°`} />
      {reflectedShare > 0 && <Angle from="up" degrees={incidence} radius={96} colour="#47616f" label={`${formatNumber(incidence, 1)}°`} />}
      {refraction !== null && <Angle from="down" degrees={refraction} radius={76} colour={RED} label={`${formatNumber(refraction, 1)}°`} />}
    </svg>
  );
}
