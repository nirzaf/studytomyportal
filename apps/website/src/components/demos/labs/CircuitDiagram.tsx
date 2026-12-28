import type { CSSProperties } from 'react';
import type { CircuitReadings, CircuitSetup, VoltmeterPlace } from '@/lib/demos/circuitPhysics';
import { formatNumber } from '@/lib/demos/mathematics';

const INK = '#01304c';
const LOOP = 'M118 350V110H642V350Z';

/* Where the voltmeter's two wires join the loop, and where its dial sits. */
const METER: Record<VoltmeterPlace, { wires: string; x: number; y: number }> = {
  battery: { wires: 'M290 350V278H352M408 278H470V350', x: 380, y: 278 },
  switch: { wires: 'M176 110V182H222M278 182H324V110', x: 250, y: 182 },
  resistor: { wires: 'M424 110V182H462M518 182H556V110', x: 490, y: 182 },
  bulb: { wires: 'M642 174H574V202M574 258V286H642', x: 574, y: 230 },
};

function Meter({ x, y, letter, reading }: { x: number; y: number; letter: string; reading: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="30" fill="#fff" stroke={INK} strokeWidth="4" />
      <text y="-3" textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>{letter}</text>
      <text y="16" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={INK}>{reading}</text>
    </g>
  );
}

/** The same circuit as a circuit diagram with the standard symbols. */
export default function CircuitDiagram({ circuit, readings, meter, flow, running }: {
  circuit: CircuitSetup; readings: CircuitReadings; meter: VoltmeterPlace; flow: 'conventional' | 'electrons'; running: boolean;
}) {
  const moving = readings.current > 0;
  const forwards = flow === 'conventional';
  const place = METER[meter];
  const colour = forwards ? '#d52927' : '#1f6fb2';
  return (
    <svg viewBox="60 62 640 336" className="size-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d={LOOP} fill="none" stroke={INK} strokeWidth="4" />
      {moving && (
        <path
          d={LOOP} fill="none" stroke={colour} strokeWidth="11" strokeLinecap="round" strokeDasharray="0 38"
          className={running ? 'motion-safe:animate-[demo-flow_var(--flow)_linear_infinite]' : ''}
          style={{ '--flow': `${(0.55 / Math.max(0.04, readings.current)).toFixed(2)}s`, animationDirection: forwards ? 'normal' : 'reverse' } as CSSProperties}
        />
      )}
      {moving && [[118, 160, -90], [642, 320, 90], [350, 110, 0]].map(([x, y, turn]) => (
        <path key={`${x}-${y}`} d="M-11 -14L15 0L-11 14Z" fill={colour} transform={`translate(${x} ${y}) rotate(${turn + (forwards ? 0 : 180)})`} />
      ))}
      <g transform="translate(250 110)">
        <rect x="-36" y="-34" width="72" height="42" fill="#e9eff3" />
        <path d={circuit.closed ? 'M-34 0H34' : 'M-34 0L24 -32'} stroke={INK} strokeWidth="5" strokeLinecap="round" className="transition-[d] duration-150" />
        <circle cx="-34" r="7" fill="#fff" stroke={INK} strokeWidth="4" />
        <circle cx="34" r="7" fill="#fff" stroke={INK} strokeWidth="4" />
        <text y="34" textAnchor="middle" fontSize="17" fontWeight="600" fill={INK}>{circuit.closed ? 'closed' : 'open'}</text>
      </g>
      <g transform="translate(490 110)">
        <rect x="-46" y="-17" width="92" height="34" fill="#fff" stroke={INK} strokeWidth="4" />
        <text y="6" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{formatNumber(circuit.resistance)} Ω</text>
      </g>
      <g transform="translate(642 230)">
        <circle r={34 + readings.brightness * 34} fill="#ffc64a" opacity={readings.brightness * 0.45} />
        <circle r="28" fill={readings.brightness > 0 ? '#ffd978' : '#fff'} fillOpacity={readings.brightness > 0 ? 0.35 + readings.brightness * 0.65 : 1} stroke={INK} strokeWidth="4" />
        <path d="M-20 -20L20 20M20 -20L-20 20" stroke={INK} strokeWidth="4" />
      </g>
      <g transform="translate(380 350)">
        <rect x="-38" y="-8" width="76" height="16" fill="#e9eff3" />
        <path d="M-36 -24V24M14 -24V24" stroke={INK} strokeWidth="4" />
        <path d="M-14 -13V13M36 -13V13" stroke={INK} strokeWidth="9" />
        <path d="M-14 0H14" stroke={INK} strokeWidth="4" strokeDasharray="5 4" />
        <text x="-54" y="-14" textAnchor="middle" fontSize="24" fontWeight="800" fill={INK}>+</text>
        <text x="54" y="-14" textAnchor="middle" fontSize="24" fontWeight="800" fill={INK}>−</text>
        <text y="45" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{formatNumber(circuit.voltage)} V</text>
      </g>
      <Meter x={118} y={230} letter="A" reading={`${formatNumber(readings.current, 3)} A`} />
      <path d={place.wires} fill="none" stroke="#47616f" strokeWidth="3.5" />
      <Meter x={place.x} y={place.y} letter="V" reading={`${formatNumber(readings.volts[meter])} V`} />
    </svg>
  );
}
