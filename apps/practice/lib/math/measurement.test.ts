import assert from 'node:assert/strict';
import { test } from 'bun:test';

import {
  computeClockHandAngles,
  measurementTickStep,
  solveConvert,
  solveEstimatedArea,
  solveMoney,
  solveTime,
  solveVolume,
} from './measurement';
import { rationalToNumber } from './rational';

test('measurement tick steps stay exact and bound long scales to 120 marks', () => {
  assert.deepEqual(measurementTickStep(501), { n: 5, d: 1 });
  assert.deepEqual(measurementTickStep(0.002), { n: 1, d: 1000 });
  assert.ok(2001 / rationalToNumber(measurementTickStep(2001)) <= 119);
  assert.throws(() => measurementTickStep(0), RangeError);
});

test('unit conversions handle exact metric/imperial and supplied approximate factors', () => {
  assert.deepEqual(
    solveConvert({
      value: { n: 275, d: 100 },
      from: 'm',
      to: 'cm',
      suppliedFactor: null,
      approximate: false,
    }),
    { kind: 'rational', value: { n: 275, d: 1 }, unit: 'cm' },
  );
  assert.deepEqual(
    solveConvert({
      value: { n: 6, d: 1 },
      from: 'in',
      to: 'cm',
      suppliedFactor: null,
      approximate: false,
    }),
    { kind: 'rational', value: { n: 381, d: 25 }, unit: 'cm' }, // 15.24
  );
  assert.deepEqual(
    solveConvert({
      value: { n: 5, d: 1 },
      from: 'mi',
      to: 'km',
      suppliedFactor: { n: 8, d: 5 },
      approximate: true,
    }),
    { kind: 'rational', value: { n: 8, d: 1 }, unit: 'km' },
  );
  assert.deepEqual(
    solveConvert({
      value: { n: 2, d: 1 },
      from: 'lb',
      to: 'g',
      suppliedFactor: { n: 450, d: 1 },
      approximate: true,
    }),
    { kind: 'rational', value: { n: 900, d: 1 }, unit: 'g' },
  );
  assert.deepEqual(
    solveConvert({
      value: { n: 2, d: 1 },
      from: 'uk-pint',
      to: 'ml',
      suppliedFactor: { n: 568, d: 1 },
      approximate: true,
    }),
    { kind: 'rational', value: { n: 1136, d: 1 }, unit: 'ml' },
  );
  assert.deepEqual(
    solveConvert({
      value: { n: 1500, d: 1 },
      from: 'cm3',
      to: 'ml',
      suppliedFactor: null,
      approximate: false,
    }),
    { kind: 'rational', value: { n: 1500, d: 1 }, unit: 'ml' },
  );
  assert.throws(
    () =>
      solveConvert({
        value: { n: 5, d: 1 },
        from: 'mi',
        to: 'km',
        suppliedFactor: null,
        approximate: true,
      }),
    RangeError,
  );
  assert.throws(
    () =>
      solveConvert({
        value: { n: 5, d: 1 },
        from: 'cm',
        to: 'g',
        suppliedFactor: null,
        approximate: false,
      }),
    RangeError,
  );
});

test('money, time, clock hands, estimatedArea, and volume', () => {
  assert.deepEqual(
    solveMoney({
      pricesMinor: [2890],
      quantities: [1],
      tenderMinor: 5000,
      query: 'change',
    }),
    { kind: 'rational', value: { n: 211, d: 10 }, unit: 'QAR' }, // 21.10
  );
  assert.throws(
    () =>
      solveMoney({
        pricesMinor: [5000],
        quantities: [1],
        tenderMinor: 4000,
        query: 'change',
      }),
    RangeError,
  );

  // 23:45 = 1425, next-day 00:20 = 1460 -> 35 min
  assert.deepEqual(
    solveTime({
      startMinutes: 23 * 60 + 45,
      endMinutes: 24 * 60 + 20,
      durationMinutes: 0,
      query: 'elapsed',
    }),
    { kind: 'rational', value: { n: 35, d: 1 }, unit: 'min' },
  );
  assert.deepEqual(
    solveTime({
      startMinutes: 15,
      endMinutes: 0,
      durationMinutes: 0,
      query: '12-hour',
    }),
    { kind: 'text', value: '12:15 am' },
  );
  assert.deepEqual(
    solveTime({
      startMinutes: 12 * 60,
      endMinutes: 0,
      durationMinutes: 0,
      query: '12-hour',
    }),
    { kind: 'text', value: '12:00 pm' },
  );
  assert.deepEqual(
    solveTime({
      startMinutes: 19 * 60 + 25,
      endMinutes: 0,
      durationMinutes: 0,
      query: '12-hour',
    }),
    { kind: 'text', value: '7:25 pm' },
  );
  assert.deepEqual(
    solveTime({
      startMinutes: 2 * 60 + 40,
      endMinutes: 0,
      durationMinutes: 0,
      query: 'clock-read',
    }),
    {
      kind: 'tuple',
      values: [
        { kind: 'rational', value: { n: 2, d: 1 }, unit: 'none' },
        { kind: 'rational', value: { n: 40, d: 1 }, unit: 'none' },
      ],
    },
  );
  const hands = computeClockHandAngles(2 * 60 + 40);
  assert.equal(hands.hourAngleDeg, 80);
  assert.equal(hands.minuteAngleDeg, 240);

  assert.deepEqual(
    solveEstimatedArea({
      wholeCells: 17,
      halfCells: 6,
      cellArea: { n: 1, d: 1 },
      unit: 'cm2',
    }),
    { kind: 'rational', value: { n: 20, d: 1 }, unit: 'cm2' },
  );
  assert.deepEqual(
    solveVolume({
      width: 3,
      depth: 3,
      height: 3,
      unitCubeCm: 1,
      query: 'estimate-count',
    }),
    { kind: 'rational', value: { n: 30, d: 1 }, unit: 'none' },
  );
});
