import { describe, expect, it } from 'vitest';
import { BULB_RESISTANCE, currentFrom, powerFrom, readCircuit, voltageFrom } from '@/lib/demos/circuitPhysics';
import { MEDIA, mediumName, traceRay } from '@/lib/demos/opticsPhysics';

const sine = (degrees: number) => Math.sin((degrees * Math.PI) / 180);

describe('circuit', () => {
  it('follows V = IR and P = VI', () => {
    expect(currentFrom(6, 30)).toBeCloseTo(0.2, 12);
    expect(voltageFrom(0.2, 30)).toBeCloseTo(6, 12);
    expect(powerFrom(6, 0.2)).toBeCloseTo(1.2, 12);
  });

  it('matches a worked example: 6 V across 20 Ω and a 10 Ω bulb', () => {
    const reading = readCircuit({ voltage: 6, resistance: 20, closed: true });
    expect(reading.current).toBeCloseTo(0.2, 12);
    expect(reading.volts.resistor).toBeCloseTo(4, 12);
    expect(reading.volts.bulb).toBeCloseTo(2, 12);
    expect(reading.bulbPower).toBeCloseTo(0.4, 12);
  });

  it('shares the battery voltage and power around the loop at every setting', () => {
    let last = Infinity;
    for (let resistance = 0; resistance <= 100; resistance += 5) {
      const reading = readCircuit({ voltage: 9, resistance, closed: true });
      expect(reading.volts.resistor + reading.volts.bulb).toBeCloseTo(9, 10);
      expect(reading.resistorPower + reading.bulbPower).toBeCloseTo(reading.batteryPower, 10);
      expect(reading.totalResistance).toBe(resistance + BULB_RESISTANCE);
      expect(reading.current).toBeLessThan(last);
      last = reading.current;
    }
  });

  it('stops the current when the switch opens, with the battery voltage across the gap', () => {
    const open = readCircuit({ voltage: 9, resistance: 20, closed: false });
    expect(open.totalResistance).toBe(Infinity);
    expect(open).toMatchObject({ current: 0, bulbPower: 0, brightness: 0, volts: { battery: 9, switch: 9, bulb: 0, resistor: 0 } });
  });

  it('is brightest at full voltage with no added resistance, and dark at 0 V', () => {
    expect(readCircuit({ voltage: 12, resistance: 0, closed: true }).brightness).toBe(1);
    expect(readCircuit({ voltage: 0, resistance: 0, closed: true }).brightness).toBe(0);
  });
});

describe('refraction', () => {
  it('matches worked angles for common materials', () => {
    expect(traceRay({ angle: 45, fromIndex: 1, toIndex: 1.5 }).refraction).toBeCloseTo(28.13, 2);
    expect(traceRay({ angle: 30, fromIndex: 1.33, toIndex: 1 }).refraction).toBeCloseTo(41.68, 2);
  });

  it('obeys Snell’s law and the law of reflection across every angle', () => {
    for (const [fromIndex, toIndex] of [[1, 1.33], [1, 1.5], [1.33, 1.5], [1.5, 1.33], [1.5, 1]] as const) {
      for (let angle = 0; angle <= 89; angle += 1) {
        const ray = traceRay({ angle, fromIndex, toIndex });
        expect(ray.reflection).toBe(angle);
        if (ray.refraction === null) expect(angle).toBeGreaterThan(ray.criticalAngle!);
        else expect(fromIndex * sine(angle)).toBeCloseTo(toIndex * sine(ray.refraction), 10);
      }
    }
  });

  it('reflects all the light beyond the critical angle, and only from the denser side', () => {
    const critical = traceRay({ angle: 0, fromIndex: 1.5, toIndex: 1 }).criticalAngle!;
    expect(critical).toBeCloseTo(41.81, 2);
    expect(traceRay({ angle: 41, fromIndex: 1.5, toIndex: 1 }).totalInternalReflection).toBe(false);
    expect(traceRay({ angle: critical, fromIndex: 1.5, toIndex: 1 }).refraction).toBeCloseTo(90, 4);
    expect(traceRay({ angle: 42, fromIndex: 1.5, toIndex: 1 })).toMatchObject({ totalInternalReflection: true, refraction: null, reflectedShare: 1 });
    expect(traceRay({ angle: 89, fromIndex: 1, toIndex: 1.5 })).toMatchObject({ totalInternalReflection: false, criticalAngle: null });
  });

  it('goes straight through along the normal or between equal materials', () => {
    expect(traceRay({ angle: 0, fromIndex: 1, toIndex: 1.5 })).toMatchObject({ refraction: 0, bends: 'straight' });
    for (const angle of [0, 30, 50, 89]) {
      expect(traceRay({ angle, fromIndex: 1.33, toIndex: 1.33 }).reflectedShare).toBe(0);
    }
    expect(traceRay({ angle: 50, fromIndex: 1.33, toIndex: 1.33 }).refraction).toBeCloseTo(50, 10);
  });

  it('reflects 4% of light meeting glass head-on', () => {
    expect(traceRay({ angle: 0, fromIndex: 1, toIndex: 1.5 }).reflectedShare).toBeCloseTo(0.04, 10);
  });

  it('names the listed materials and nothing else', () => {
    expect(mediumName(MEDIA.water.index)).toBe('Water');
    expect(mediumName(1.7)).toBe('Custom material');
  });
});
