import assert from 'node:assert/strict';
import { test } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import type { InteractiveManipulativeSpec } from '../../lib/curriculum/types';
import { computeClockHandAngles } from '../../lib/math/measurement';
import { polyhedralCounts } from '../../lib/math/geometry';
import { foldCubeCells, oppositeFace } from '../../lib/math/nets';
import { computeBaseTenBuckets } from './BaseTenBlocks';
import {
  DEFAULT_MANIPULATIVE_VIEWPORT,
  manipulativeRegistry,
  ManipulativeSvg,
} from './registry';

const FIXTURE_SPECS: readonly InteractiveManipulativeSpec[] = [
  {
    id: 'pv-1',
    label: 'Place value',
    instructions: 'Inspect digits',
    mode: 'explore',
    showAnswer: true,
    kind: 'place-value',
    value: { n: 40009, d: 1 },
    columns: [4, 3, 2, 1, 0],
    highlightedExponent: 4,
  },
  {
    id: 'nl-1',
    label: 'Number line',
    instructions: 'Move point',
    mode: 'explore',
    showAnswer: true,
    kind: 'number-line',
    min: { n: -10, d: 1 },
    max: { n: 10, d: 1 },
    step: { n: 1, d: 1 },
    points: [
      { id: 'a', value: { n: -4, d: 1 }, label: '-4' },
      { id: 'b', value: { n: 3, d: 1 }, label: '3' },
    ],
  },
  {
    id: 'b10-1',
    label: 'Base ten',
    instructions: 'Exchange',
    mode: 'explore',
    showAnswer: true,
    kind: 'base-ten',
    value: 124,
    largestPower: 2,
    regroupedPowers: [2],
  },
  {
    id: 'col-1',
    label: 'Column multiplication',
    instructions: 'Multiply',
    mode: 'guided',
    showAnswer: true,
    kind: 'column',
    op: 'multiply',
    operands: [
      { n: 2345, d: 1 },
      { n: 23, d: 1 },
    ],
    visibleStep: 2,
  },
  {
    id: 'arr-1',
    label: 'Array',
    instructions: 'Count rows',
    mode: 'explore',
    showAnswer: true,
    kind: 'arrays',
    rows: 4,
    columns: 6,
    rowPartitions: [],
    columnPartitions: [],
    remainder: 2,
  },
  {
    id: 'fg-1',
    label: 'Factor grid',
    instructions: 'Select factors',
    mode: 'explore',
    showAnswer: true,
    kind: 'factor-grid',
    max: 36,
    selected: [1, 2, 3, 4, 6, 9, 12, 18, 36],
    modeOfGrid: 'factors',
  },
  {
    id: 'fb-1',
    label: 'Fraction bars',
    instructions: 'Compare bars',
    mode: 'explore',
    showAnswer: true,
    kind: 'fraction-bars',
    bars: [
      { id: 'b1', value: { n: 3, d: 5 }, partitions: 5 },
      { id: 'b2', value: { n: 12, d: 20 }, partitions: 20 },
    ],
    wholeWidth: 400,
  },
  {
    id: 'hg-1',
    label: 'Hundred grid',
    instructions: 'Shade 25%',
    mode: 'explore',
    showAnswer: true,
    kind: 'hundred-grid',
    rows: 10,
    columns: 10,
    shaded: Array.from({ length: 25 }, (_, i) => i),
  },
  {
    id: 'ms-1',
    label: 'Ruler',
    instructions: 'Measure',
    mode: 'explore',
    showAnswer: true,
    kind: 'measurement',
    instrument: 'ruler',
    min: { n: 0, d: 1 },
    max: { n: 10, d: 1 },
    step: { n: 1, d: 1 },
    start: { n: 2, d: 1 },
    value: { n: 7, d: 1 },
    unit: 'cm',
  },
  {
    id: 'mon-1',
    label: 'Money',
    instructions: 'Check change',
    mode: 'explore',
    showAnswer: true,
    kind: 'money',
    currency: 'QAR',
    pricesMinor: [350],
    quantities: [4],
    tenderMinor: 2000,
  },
  {
    id: 'clk-1',
    label: 'Clock',
    instructions: 'Read time',
    mode: 'explore',
    showAnswer: true,
    kind: 'clock',
    totalMinutes: 160, // 02:40
    showDigital: true,
    format: '12-hour',
  },
  {
    id: 'tt-1',
    label: 'Timetable',
    instructions: 'Read stops',
    mode: 'explore',
    showAnswer: true,
    kind: 'timetable',
    data: {
      stops: ['Stop 1', 'Stop 2'],
      services: [
        { id: 'A', minutes: [490, 505] },
        { id: 'B', minutes: [520, null] },
      ],
    },
    highlightedServiceId: 'A',
  },
  {
    id: 'rect-1',
    label: 'Estimated area',
    instructions: 'Estimate cells',
    mode: 'explore',
    showAnswer: true,
    kind: 'rectilinear',
    vertices: [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 5, y: 4 },
      { x: 0, y: 4 },
    ],
    unit: 'cm',
    gridVisible: true,
    fullCells: [{ x: 0, y: 0 }],
    halfCells: [{ x: 1, y: 0 }],
  },
  {
    id: 'sol-1',
    label: 'Cube',
    instructions: 'Inspect solid',
    mode: 'explore',
    showAnswer: true,
    kind: 'solid',
    name: 'cube',
    view: 'solid',
    dimensions: { width: 2, depth: 2, height: 2 },
    netTemplateId: null,
    netCells: [],
  },
  {
    id: 'poly-1',
    label: 'Rectangle',
    instructions: 'Inspect sides',
    mode: 'explore',
    showAnswer: true,
    kind: 'polygon',
    vertices: [
      { x: 0, y: 0 },
      { x: 6, y: 0 },
      { x: 6, y: 3 },
      { x: 0, y: 3 },
    ],
    labels: ['A', 'B', 'C', 'D'],
    showSideLengths: true,
    showAngleMarks: true,
  },
  {
    id: 'prot-1',
    label: 'Protractor',
    instructions: 'Measure angle',
    mode: 'explore',
    showAnswer: true,
    kind: 'protractor',
    purpose: 'measure',
    vertex: { x: 400, y: 360 },
    baseDeg: 0,
    sweepDeg: 65,
    radius: 180,
    showInstrument: true,
    showNumericAngle: true,
  },
  {
    id: 'coord-1',
    label: 'Coordinates',
    instructions: 'Plot (4, 2)',
    mode: 'explore',
    showAnswer: true,
    kind: 'coordinates',
    xMin: 0,
    xMax: 10,
    yMin: 0,
    yMax: 10,
    gridVisible: true,
    points: [{ id: 'p1', point: { x: 4, y: 2 } }],
    mirror: { axis: 'x', at: 5 },
  },
  {
    id: 'ch-1',
    label: 'Line chart',
    instructions: 'Read points',
    mode: 'explore',
    showAnswer: true,
    kind: 'chart',
    chartType: 'line',
    series: [
      {
        id: 's1',
        label: 'Temp',
        points: [
          { x: 0, y: 12 },
          { x: 1, y: 16 },
        ],
      },
    ],
    xLabel: 'Day',
    yLabel: '°C',
    xDomain: [0, 4],
    yDomain: [0, 20],
    xStep: 1,
    yStep: 5,
    symbolValue: { n: 1, d: 1 },
  },
  {
    id: 'tbl-1',
    label: 'Two-way table',
    instructions: 'Read cells',
    mode: 'explore',
    showAnswer: true,
    kind: 'table',
    data: {
      rowLabels: ['A'],
      columnLabels: ['Walk', 'Bus'],
      cells: [[{ n: 8, d: 1 }, null]],
      rowTotals: [{ n: 15, d: 1 }],
      columnTotals: [{ n: 8, d: 1 }, null],
    },
    editableCells: [{ x: 1, y: 0 }],
  },
  {
    id: 'seq-1',
    label: 'Sequence',
    instructions: 'Find missing term',
    mode: 'explore',
    showAnswer: true,
    kind: 'sequence',
    terms: [3, 8, null, 18, 23],
    showJumps: true,
  },
  {
    id: 'rom-1',
    label: 'Roman tiles',
    instructions: 'Inspect CMXLIV',
    mode: 'explore',
    showAnswer: true,
    kind: 'roman',
    text: 'CMXLIV',
    selectedTokenIndex: null,
  },
];

test('all 21 registry members render finite portable SVG without export violations', () => {
  assert.equal(Object.keys(manipulativeRegistry).length, 21);

  for (const spec of FIXTURE_SPECS) {
    const markupA = renderToStaticMarkup(
      <svg viewBox="0 0 1280 720">
        <ManipulativeSvg
          spec={spec}
          response={null}
          onChange={() => {}}
          onSpecChange={() => {}}
          disabled={true}
          idPrefix="instA"
          viewport={DEFAULT_MANIPULATIVE_VIEWPORT}
          reducedMotion={true}
          renderMode="export"
        />
      </svg>,
    );
    const markupB = renderToStaticMarkup(
      <svg viewBox="0 0 1280 720">
        <ManipulativeSvg
          spec={spec}
          response={null}
          onChange={() => {}}
          onSpecChange={() => {}}
          disabled={true}
          idPrefix="instB"
          viewport={DEFAULT_MANIPULATIVE_VIEWPORT}
          reducedMotion={true}
          renderMode="export"
        />
      </svg>,
    );

    assert.ok(!markupA.includes('NaN'), `${spec.kind} contains NaN`);
    assert.ok(!markupA.includes('Infinity'), `${spec.kind} contains Infinity`);
    assert.ok(
      !markupA.includes('<foreignObject'),
      `${spec.kind} uses foreignObject in export`,
    );
    assert.ok(
      !markupA.includes('<canvas'),
      `${spec.kind} uses canvas in export`,
    );
    assert.ok(
      !markupA.includes('var(--'),
      `${spec.kind} uses CSS variables in export`,
    );

    const idsA = [...markupA.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    const idsB = [...markupB.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(idsA).size, idsA.length);
    for (const id of idsA) {
      assert.ok(!idsB.includes(id), `Colliding id ${id} across instances`);
    }
  }
});

test('manipulatives enforce answer hiding, unanswered draw secrecy, zero cubes, and invariants', () => {
  // Hidden answer label on hundred grid
  const hiddenGrid = renderToStaticMarkup(
    <svg>
      <ManipulativeSvg
        spec={{
          id: 'hg-hidden',
          label: 'Grid',
          instructions: 'Shade',
          mode: 'assessment',
          showAnswer: false,
          kind: 'hundred-grid',
          rows: 10,
          columns: 10,
          shaded: [0, 1, 2],
        }}
        response={null}
        onChange={() => {}}
        onSpecChange={() => {}}
        disabled={false}
        idPrefix="hid"
        reducedMotion={false}
        renderMode="live"
      />
    </svg>,
  );
  assert.ok(!hiddenGrid.includes('3%'));

  // Unanswered draw protractor renders 0°, never target sweep 65°
  const drawMarkup = renderToStaticMarkup(
    <svg>
      <ManipulativeSvg
        spec={{
          id: 'prot-draw',
          label: 'Draw the target angle',
          instructions: 'Draw',
          mode: 'assessment',
          showAnswer: false,
          kind: 'protractor',
          purpose: 'draw',
          vertex: { x: 400, y: 360 },
          baseDeg: 0,
          sweepDeg: 65,
          radius: 180,
          showInstrument: true,
          showNumericAngle: false,
        }}
        response={null}
        onChange={() => {}}
        onSpecChange={() => {}}
        disabled={false}
        idPrefix="draw"
        reducedMotion={false}
        renderMode="live"
      />
    </svg>,
  );
  assert.ok(!drawMarkup.includes('65°'));
  // Target 65° ray endpoint with rayLen=216 would be x≈491.285, y≈164.238; must be absent
  assert.ok(!drawMarkup.includes('491.285'));

  // Zero-cube rendering without degenerate mesh
  const zeroCubes = renderToStaticMarkup(
    <svg>
      <ManipulativeSvg
        spec={{
          id: 'zero-c',
          label: 'Zero box',
          instructions: 'Count',
          mode: 'explore',
          showAnswer: true,
          kind: 'solid',
          name: 'cuboid',
          view: 'unit-cubes',
          dimensions: { width: 0, depth: 3, height: 2 },
          netTemplateId: null,
          netCells: [],
        }}
        response={null}
        onChange={() => {}}
        onSpecChange={() => {}}
        disabled={false}
        idPrefix="zc"
        reducedMotion={false}
        renderMode="live"
      />
    </svg>,
  );
  assert.ok(zeroCubes.includes('0 unit cubes'));

  // Base-ten exchange conservation
  const before = computeBaseTenBuckets(100, 2, []);
  const after = computeBaseTenBuckets(100, 2, [2]);
  const sum = (b: typeof before) =>
    b.reduce((acc, x) => acc + x.count * Math.pow(10, x.power), 0);
  assert.equal(sum(before), 100);
  assert.equal(sum(after), 100);

  // Coupled clock hands at 02:40
  const hands = computeClockHandAngles(160);
  assert.equal(hands.hourAngleDeg, 80);
  assert.equal(hands.minuteAngleDeg, 240);

  // Cube net opposite pairs and invalid 2x3 net
  assert.equal(oppositeFace('cube-cross', 'B'), 'D');
  assert.equal(
    foldCubeCells([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ]).valid,
    false,
  );
  assert.deepEqual(polyhedralCounts('triangular-prism'), {
    faces: 5,
    edges: 9,
    vertices: 6,
  });
});
