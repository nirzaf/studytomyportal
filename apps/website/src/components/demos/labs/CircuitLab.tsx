import { useEffect, useRef, type PointerEvent } from 'react';
import { LABS } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import { useOnScreen } from '@/hooks/useOnScreen';
import { BULB_RESISTANCE, CIRCUIT_LIMITS, readCircuit, type CircuitReadings, type VoltmeterPlace } from '@/lib/demos/circuitPhysics';
import type { DemoState } from '@/lib/demos/demoState';
import { clamp, formatNumber } from '@/lib/demos/mathematics';
import { ActivityHeading, Button, Choice, Feedback, Reading, Slider, Toggle } from '../controls';
import SceneView from '../three/SceneView';
import CircuitDiagram from './CircuitDiagram';

const INFO = LABS.find(({ id }) => id === 'circuit')!;
const PLACES = [
  { value: 'battery', label: 'Battery' }, { value: 'resistor', label: 'Resistor' }, { value: 'bulb', label: 'Bulb' }, { value: 'switch', label: 'Switch' },
] as const satisfies readonly { value: VoltmeterPlace; label: string }[];
const FLOWS = [{ value: 'conventional', label: '+ to −' }, { value: 'electrons', label: 'Electrons' }] as const;

/** 9 V through 30 Ω, of which the bulb is 10 Ω, gives 0.3 A. */
const TARGET = { voltage: 9, current: 0.3 };

const WIDTH = 440;
const HEIGHT = 230;
const PLOT = { left: 48, right: WIDTH - 16, top: 14, bottom: HEIGHT - 40 };
const gx = (volts: number) => PLOT.left + (volts / CIRCUIT_LIMITS.voltage.max) * (PLOT.right - PLOT.left);
const gy = (amps: number) => PLOT.bottom - (amps / 1.2) * (PLOT.bottom - PLOT.top);

/** Current against voltage for the present resistance. Drag along it to change the battery. */
function CurrentGraph({ voltage, readings, onVoltage }: { voltage: number; readings: CircuitReadings; onVoltage: (value: number) => void }) {
  const set = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * WIDTH;
    const { min, max, step } = CIRCUIT_LIMITS.voltage;
    onVoltage(clamp(Math.round((((x - PLOT.left) / (PLOT.right - PLOT.left)) * max) / step) * step, min, max));
  };
  const open = !Number.isFinite(readings.totalResistance);
  const most = CIRCUIT_LIMITS.voltage.max / readings.totalResistance;
  return (
    <figure>
      <figcaption className="mb-1 text-sm font-semibold text-navy">Current against voltage</figcaption>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full cursor-ew-resize touch-pan-y select-none" role="img"
        aria-label={open ? 'Open circuit. The graph stays at 0 A at every voltage.' : `A straight line through zero. With ${formatNumber(readings.totalResistance)} ohms in total, 12 volts would give ${formatNumber(most)} amps. The battery is at ${formatNumber(voltage)} volts.`}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          set(event);
        }}
        onPointerMove={(event) => event.buttons === 1 && set(event)}
      >
        {[0, 0.4, 0.8, 1.2].map((amps) => (
          <g key={amps}>
            <path d={`M${PLOT.left} ${gy(amps)}H${PLOT.right}`} stroke={amps ? '#dbe3e8' : '#8ba0ac'} />
            <text x={PLOT.left - 8} y={gy(amps) + 4} textAnchor="end" fontSize="12" fill="#47616f">{amps} A</text>
          </g>
        ))}
        {[0, 3, 6, 9, 12].map((volts) => <text key={volts} x={gx(volts)} y={PLOT.bottom + 20} textAnchor="middle" fontSize="12" fill="#47616f">{volts} V</text>)}
        <path d={`M${gx(0)} ${gy(0)}L${gx(12)} ${gy(most)}`} stroke="#f27b1f" strokeWidth="4" strokeLinecap="round" />
        {readings.current > 0 && <path d={`M${gx(voltage)} ${gy(0)}V${gy(readings.current)}H${gx(0)}`} fill="none" stroke="#01304c" strokeWidth="1.5" strokeDasharray="4 4" />}
        <circle cx={gx(voltage)} cy={gy(readings.current)} r="8" fill="#01304c" stroke="#fff" strokeWidth="3" />
      </svg>
      <p className="text-[13px] text-navy-soft">{open ? 'The switch is open, so no current flows at any voltage.' : 'A steeper line means less resistance. Drag along the graph to change the voltage.'}</p>
    </figure>
  );
}

export default function CircuitLab() {
  const { state, dispatch } = useDemoState();
  const { circuit } = state;
  const readings = readCircuit(circuit);
  const area = useRef<HTMLDivElement>(null);
  const running = useOnScreen(area);
  const change = (value: Partial<DemoState['circuit']>) => dispatch({ type: 'patch', slice: 'circuit', value });
  const { current, volts, bulbPower } = readings;
  const done = circuit.challenge && circuit.closed && circuit.voltage === TARGET.voltage && Math.abs(current - TARGET.current) < 1e-9;

  useEffect(() => {
    if (done) dispatch({ type: 'finish', demo: 'labs', cta: 'lab' });
  }, [done, dispatch]);

  const hint = !circuit.closed
    ? 'Close the switch first. No current can flow across the gap.'
    : circuit.voltage !== TARGET.voltage
      ? 'Set the battery to 9 V.'
      : `The current is ${formatNumber(current)} A. ${current > TARGET.current ? 'More resistance would lower it.' : 'Less resistance would raise it.'}`;

  return (
    <div className="p-4 sm:p-6">
      <ActivityHeading title={INFO.name} goal={INFO.goal}>
        <Button data-guide="challenge" look={circuit.challenge ? 'quiet' : 'accent'} onClick={() => change({ challenge: !circuit.challenge })}>{circuit.challenge ? 'Back to exploring' : 'Try a challenge'}</Button>
      </ActivityHeading>
      {circuit.challenge && (
        <p className="mt-4 rounded-xl bg-navy px-4 py-3.5 text-lg font-semibold leading-snug text-white sm:px-5">With a 9 V battery, what value of the adjustable resistor gives a current of 0.3 A?</p>
      )}
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-5 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div ref={area} className="min-w-0">
          <SceneView
            scene="circuit" className="aspect-[4/3] sm:aspect-video"
            label={`A battery, switch, resistor, bulb and ammeter in one loop, with a voltmeter across the ${circuit.meter}. The switch is ${circuit.closed ? 'closed' : 'open'} and the bulb is ${readings.brightness === 0 ? 'off' : readings.brightness < 0.4 ? 'dim' : 'bright'}.`}
            flat={<CircuitDiagram circuit={circuit} readings={readings} meter={circuit.meter} flow={circuit.flow} running={running} />}
          />
          {circuit.challenge && <div className="mt-3">{done ? <Feedback tone="right">9 V ÷ 0.3 A = 30 Ω in total. The bulb is 10 Ω, so the resistor must be 20 Ω.</Feedback> : <Feedback tone="hint">{hint}</Feedback>}</div>}
        </div>
        <div className="space-y-3">
          <Toggle guide="switch" label={circuit.closed ? 'Switch closed' : 'Switch open'} checked={circuit.closed} onChange={(closed) => change({ closed })} />
          <Slider guide="voltage" label="Battery voltage" unit="V" value={circuit.voltage} {...CIRCUIT_LIMITS.voltage} colour="#f27b1f" onChange={(voltage) => change({ voltage })} />
          <Slider guide="resistor" label="Resistor" unit="Ω" value={circuit.resistance} {...CIRCUIT_LIMITS.resistance} onChange={(resistance) => change({ resistance })} />
          <Choice label="Voltmeter across" options={PLACES} value={circuit.meter} onChange={(meter) => change({ meter })} className="[&_label]:basis-[45%]" />
          <Choice guide="flow" label="Show the flow of" options={FLOWS} value={circuit.flow} onChange={(flow) => change({ flow })} />
          <p className="text-[13px] leading-relaxed text-navy-soft">
            {!current ? 'There is no net flow of charge.' : circuit.flow === 'conventional' ? 'Conventional current runs from the positive terminal round to the negative one.' : 'Electrons are negative, so they drift the opposite way to conventional current.'}
          </p>
        </div>
        <div className="border-t border-navy/12 pt-5 lg:col-span-2">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-5 lg:grid-cols-2">
            <div>
              <dl className="grid grid-cols-2 gap-x-5 gap-y-3" aria-live="polite">
                <Reading label="Ammeter" value={`${formatNumber(current, 3)} A`} note="the same all round the loop" />
                <Reading label={`Voltmeter, ${circuit.meter}`} value={`${formatNumber(volts[circuit.meter])} V`} />
                <Reading label="Total resistance" value={circuit.closed ? `${formatNumber(readings.totalResistance)} Ω` : '∞ Ω'} note={circuit.closed ? `${formatNumber(circuit.resistance)} Ω plus the ${BULB_RESISTANCE} Ω bulb` : 'ideal open switch'} />
                <Reading label="Bulb power" value={`${formatNumber(bulbPower, 4)} W`} />
              </dl>
              <div className="mt-4 space-y-1.5 border-l-4 border-brand pl-4 text-[15px] tabular-nums text-navy">
                {circuit.closed
                  ? <p><strong>V = IR</strong>, so I = {formatNumber(circuit.voltage)} V ÷ {formatNumber(readings.totalResistance)} Ω ≈ {formatNumber(current, 3)} A</p>
                  : <p>The open switch breaks the circuit. I = 0 A and the potential difference across the gap is {formatNumber(volts.switch)} V.</p>}
                <p><strong>P = VI</strong>, so bulb power ≈ {formatNumber(volts.bulb, 3)} V × {formatNumber(current, 3)} A ≈ {formatNumber(bulbPower, 4)} W</p>
              </div>
            </div>
            <CurrentGraph voltage={circuit.voltage} readings={readings} onVoltage={(voltage) => change({ voltage })} />
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-navy-soft">
            This is the simple classroom model. Wires and meters are perfect and the bulb is always 10 Ω. A real filament’s resistance rises as it heats up.
          </p>
        </div>
      </div>
    </div>
  );
}
