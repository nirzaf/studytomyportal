import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { solveChart, solveTable, solveTimetable } from './statistics';

test('table validates totals, missing cells, and grand totals', () => {
  const fullData = {
    rowLabels: ['Class A', 'Class B'],
    columnLabels: ['Walk', 'Bus', 'Car'],
    cells: [
      [
        { n: 8, d: 1 },
        { n: 7, d: 1 },
        { n: 5, d: 1 },
      ],
      [
        { n: 6, d: 1 },
        { n: 9, d: 1 },
        { n: 5, d: 1 },
      ],
    ],
    rowTotals: [
      { n: 20, d: 1 },
      { n: 20, d: 1 },
    ],
    columnTotals: [
      { n: 14, d: 1 },
      { n: 16, d: 1 },
      { n: 10, d: 1 },
    ],
  };

  assert.deepEqual(
    solveTable({
      data: fullData,
      row: 0,
      column: 1,
      query: 'cell',
      otherRow: 0,
      otherColumn: 0,
    }),
    { kind: 'rational', value: { n: 7, d: 1 }, unit: 'none' },
  );
  assert.deepEqual(
    solveTable({
      data: fullData,
      row: 0,
      column: 0,
      query: 'grand-total',
      otherRow: 0,
      otherColumn: 0,
    }),
    { kind: 'rational', value: { n: 40, d: 1 }, unit: 'none' },
  );

  const missingData = {
    ...fullData,
    cells: [fullData.cells[0], [{ n: 6, d: 1 }, null, { n: 5, d: 1 }]],
  };
  assert.deepEqual(
    solveTable({
      data: missingData,
      row: 1,
      column: 1,
      query: 'missing',
      otherRow: 0,
      otherColumn: 0,
    }),
    { kind: 'rational', value: { n: 9, d: 1 }, unit: 'none' },
  );

  // Inconsistent rowTotal rejected
  assert.throws(
    () =>
      solveTable({
        data: {
          ...fullData,
          rowTotals: [
            { n: 99, d: 1 },
            { n: 20, d: 1 },
          ],
        },
        row: 0,
        column: 0,
        query: 'cell',
        otherRow: 0,
        otherColumn: 0,
      }),
    RangeError,
  );
});

test('timetable handles departure, elapsed, skipped stops, and deadlines', () => {
  const timetable = {
    stops: ['Stop 1', 'Stop 2', 'Stop 3', 'Stop 4'],
    services: [
      {
        id: 'A',
        minutes: [8 * 60 + 10, 8 * 60 + 25, 8 * 60 + 45, 8 * 60 + 55],
      },
      {
        id: 'B',
        minutes: [8 * 60 + 40, 8 * 60 + 55, 9 * 60 + 15, 9 * 60 + 25],
      },
      { id: 'C', minutes: [8 * 60 + 50, null, 9 * 60 + 10, 9 * 60 + 20] },
    ],
  };

  assert.deepEqual(
    solveTimetable({
      data: timetable,
      serviceId: 'B',
      fromStop: 1,
      toStop: 3,
      query: 'departure',
      earliestDeparture: 0,
      latestArrival: 0,
    }),
    { kind: 'text', value: '08:55' },
  );
  assert.deepEqual(
    solveTimetable({
      data: timetable,
      serviceId: 'A',
      fromStop: 0,
      toStop: 2,
      query: 'elapsed',
      earliestDeparture: 0,
      latestArrival: 0,
    }),
    { kind: 'rational', value: { n: 35, d: 1 }, unit: 'min' },
  );

  // Skipped stop rejected
  assert.throws(
    () =>
      solveTimetable({
        data: timetable,
        serviceId: 'C',
        fromStop: 1,
        toStop: 3,
        query: 'departure',
        earliestDeparture: 0,
        latestArrival: 0,
      }),
    RangeError,
  );

  const abOnly = {
    ...timetable,
    services: timetable.services.slice(0, 2),
  };
  assert.deepEqual(
    solveTimetable({
      data: abOnly,
      serviceId: 'A',
      fromStop: 0,
      toStop: 3,
      query: 'latest-before-arrival',
      earliestDeparture: 0,
      latestArrival: 8 * 60 + 50,
    }),
    { kind: 'text', value: 'no-service' },
  );
  assert.deepEqual(
    solveTimetable({
      data: abOnly,
      serviceId: 'A',
      fromStop: 0,
      toStop: 3,
      query: 'latest-before-arrival',
      earliestDeparture: 0,
      latestArrival: 9 * 60,
    }),
    { kind: 'text', value: 'A' },
  );
  assert.deepEqual(
    solveTimetable({
      data: abOnly,
      serviceId: 'A',
      fromStop: 0,
      toStop: 3,
      query: 'latest-before-arrival',
      earliestDeparture: 0,
      latestArrival: 9 * 60 + 25,
    }),
    { kind: 'text', value: 'B' },
  );
});

test('chart handles line change, pictogram half symbols, and tied maximum-x', () => {
  const temps = [
    {
      id: 'temp',
      label: 'Temp',
      points: [
        { x: 0, y: 12 },
        { x: 1, y: 16 },
        { x: 2, y: 14 },
        { x: 3, y: 18 },
        { x: 4, y: 15 },
      ],
    },
  ];
  assert.deepEqual(
    solveChart(
      {
        series: temps,
        query: 'change',
        seriesId: 'temp',
        otherSeriesId: 'temp',
        x: 0,
        otherX: 4,
        symbolValue: { n: 1, d: 1 },
      },
      'degC',
    ),
    { kind: 'rational', value: { n: 3, d: 1 }, unit: 'degC' },
  );

  // Pictogram: 3.5 symbols with key 4 -> 14
  assert.deepEqual(
    solveChart({
      series: [{ id: 'pic', label: 'Books', points: [{ x: 0, y: 3.5 }] }],
      query: 'read',
      seriesId: 'pic',
      otherSeriesId: 'pic',
      x: 0,
      otherX: 0,
      symbolValue: { n: 4, d: 1 },
    }),
    { kind: 'rational', value: { n: 14, d: 1 }, unit: 'none' },
  );

  // Tied maximum returns all maximizing x values ascending
  assert.deepEqual(
    solveChart({
      series: [
        {
          id: 'ties',
          label: 'Ties',
          points: [
            { x: 0, y: 5 },
            { x: 1, y: 10 },
            { x: 2, y: 8 },
            { x: 3, y: 10 },
          ],
        },
      ],
      query: 'maximum-x',
      seriesId: 'ties',
      otherSeriesId: 'ties',
      x: 0,
      otherX: 0,
      symbolValue: { n: 1, d: 1 },
    }),
    {
      kind: 'list',
      values: [
        { n: 1, d: 1 },
        { n: 3, d: 1 },
      ],
      ordered: true,
    },
  );
});
