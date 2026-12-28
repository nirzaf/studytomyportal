/**
 * A battery, switch, resistor and bulb joined in one loop.
 *
 * This is the simplified school model: wires, closed switch and ammeter have no resistance,
 * the voltmeter takes no current, the battery has no internal resistance, and the
 * bulb keeps one fixed resistance. A real filament's resistance rises as it heats.
 */

import { clamp } from './mathematics';

export interface CircuitSetup {
  /** V */
  voltage: number;
  /** Ω */
  resistance: number;
  closed: boolean;
}

export const CIRCUIT_LIMITS = {
  voltage: { min: 0, max: 12, step: 0.5 },
  resistance: { min: 0, max: 100, step: 5 },
} as const;

export const BULB_RESISTANCE = 10;
export const DEFAULT_CIRCUIT: CircuitSetup = { voltage: 6, resistance: 20, closed: true };

/** Ohm's law, V = IR, rearranged for the current. */
export const currentFrom = (voltage: number, resistance: number) =>
  resistance <= 0 ? (voltage === 0 ? 0 : Infinity) : voltage / resistance;
export const voltageFrom = (current: number, resistance: number) => current * resistance;
export const powerFrom = (voltage: number, current: number) => voltage * current;

export type VoltmeterPlace = 'battery' | 'resistor' | 'bulb' | 'switch';

export interface CircuitReadings {
  totalResistance: number;
  /** A */
  current: number;
  volts: Record<VoltmeterPlace, number>;
  /** W */
  batteryPower: number;
  resistorPower: number;
  bulbPower: number;
  /** 0 is dark and 1 is the brightest this circuit can make the bulb. */
  brightness: number;
}

const BRIGHTEST = (CIRCUIT_LIMITS.voltage.max / BULB_RESISTANCE) ** 2 * BULB_RESISTANCE;

export function readCircuit(setup: CircuitSetup): CircuitReadings {
  const voltage = clamp(setup.voltage, CIRCUIT_LIMITS.voltage.min, CIRCUIT_LIMITS.voltage.max);
  const resistance = clamp(setup.resistance, CIRCUIT_LIMITS.resistance.min, CIRCUIT_LIMITS.resistance.max);
  const totalResistance = setup.closed ? resistance + BULB_RESISTANCE : Infinity;
  const current = currentFrom(voltage, totalResistance);
  const resistor = voltageFrom(current, resistance);
  const bulb = voltageFrom(current, BULB_RESISTANCE);
  const bulbPower = powerFrom(bulb, current);
  return {
    totalResistance,
    current,
    // With the switch open the whole battery voltage appears across the gap.
    volts: { battery: voltage, resistor, bulb, switch: setup.closed ? 0 : voltage },
    batteryPower: powerFrom(voltage, current),
    resistorPower: powerFrom(resistor, current),
    bulbPower,
    // The square root keeps dim settings visible. It is a drawing choice, not a measurement.
    brightness: Math.sqrt(clamp(bulbPower / BRIGHTEST, 0, 1)),
  };
}
