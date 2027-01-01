import type {
  PracticeGenerator,
  TableData,
  TimetableData,
} from '../../curriculum/types';
import { createObjectiveGenerator, makeRational } from '../generator-helper';
import { formatTime24h } from '../../math/measurement';

function makeTable(rng: { int: (lo: number, hi: number) => number }): {
  data: TableData;
  vals: number[][];
} {
  const r0c0 = rng.int(10, 35);
  const r0c1 = rng.int(12, 38);
  const r1c0 = rng.int(14, 40);
  const r1c1 = rng.int(11, 36);
  const vals = [
    [r0c0, r0c1],
    [r1c0, r1c1],
  ];
  const data: TableData = {
    rowLabels: ['Year 5A', 'Year 5B'],
    columnLabels: ['Bus', 'Walk'],
    cells: vals.map((row) => row.map((v) => makeRational(v))),
    rowTotals: [makeRational(r0c0 + r0c1), makeRational(r1c0 + r1c1)],
    columnTotals: [makeRational(r0c0 + r1c0), makeRational(r0c1 + r1c1)],
  };
  return { data, vals };
}

export const genL45A = createObjectiveGenerator({
  objectiveId: 'L45-A',
  build: (ctx, rng) => {
    const { data, vals } = makeTable(rng);
    const row = ctx.index % 2;
    const col = Math.floor(ctx.index / 2) % 2;
    const askRowTotal = ctx.demand === 'application';
    return {
      prompt: askRowTotal
        ? `From the two-way table, what is the row total for ${data.rowLabels[row]}?`
        : `From the two-way table, how many pupils are in ${data.rowLabels[row]} who ${data.columnLabels[col].toLowerCase()}?`,
      model: {
        solver: 'table',
        args: {
          data,
          row,
          column: col,
          query: askRowTotal ? 'row-total' : 'cell',
          otherRow: 0,
          otherColumn: 0,
        },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'table',
        id: `tbl-45a-${ctx.index}`,
        label: 'Class travel two-way table',
        instructions: 'Cross-reference the row and column labels.',
        mode: 'guided',
        showAnswer: false,
        data,
        editableCells: [],
      },
      hints: [
        `Locate row "${data.rowLabels[row]}".`,
        askRowTotal
          ? 'Add both entries across that row.'
          : `Read the intersection with column "${data.columnLabels[col]}".`,
      ],
      solution: [
        {
          text: askRowTotal
            ? `Row total = ${vals[row][0] + vals[row][1]}.`
            : `Intersection cell = ${vals[row][col]}.`,
          equation: `${askRowTotal ? vals[row][0] + vals[row][1] : vals[row][col]}`,
        },
      ],
    };
  },
});

export const genL45B = createObjectiveGenerator({
  objectiveId: 'L45-B',
  build: (ctx, rng) => {
    const { data, vals } = makeTable(rng);
    const row = ctx.index % 2;
    const col = (ctx.index + 1) % 2;
    const missingVal = vals[row][col];
    const incompleteData: TableData = {
      ...data,
      cells: data.cells.map((r, ri) =>
        r.map((cell, ci) => (ri === row && ci === col ? null : cell)),
      ),
    };
    return {
      prompt: `Find the missing value for ${data.rowLabels[row]} / ${data.columnLabels[col]} using the table totals.`,
      model: {
        solver: 'table',
        args: {
          data: incompleteData,
          row,
          column: col,
          query: 'missing',
          otherRow: 0,
          otherColumn: 0,
        },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'table',
        id: `tbl-45b-${ctx.index}`,
        label: 'Complete two-way table',
        instructions: 'Subtract the known cell from its row or column total.',
        mode: 'guided',
        showAnswer: false,
        data: incompleteData,
        editableCells: [{ x: col, y: row }],
      },
      hints: [
        `Row total for ${data.rowLabels[row]} is ${vals[row][0] + vals[row][1]}.`,
        `Subtract the known entry (${vals[row][1 - col]}) from that row total.`,
      ],
      solution: [
        {
          text: `${vals[row][0] + vals[row][1]} − ${vals[row][1 - col]} = ${missingVal}.`,
          equation: `${missingVal}`,
        },
      ],
    };
  },
});

export const genL45C = createObjectiveGenerator({
  objectiveId: 'L45-C',
  build: (ctx, rng) => {
    const { data, vals } = makeTable(rng);
    const diff = Math.abs(vals[0][0] - vals[1][1]);
    return {
      prompt: `Find the difference between ${data.rowLabels[0]} (${data.columnLabels[0]}) and ${data.rowLabels[1]} (${data.columnLabels[1]}).`,
      model: {
        solver: 'table',
        args: {
          data,
          row: 0,
          column: 0,
          query: 'difference',
          otherRow: 1,
          otherColumn: 1,
        },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'table',
        id: `tbl-45c-${ctx.index}`,
        label: 'Compare table entries',
        instructions:
          'Read both cells and subtract the smaller from the larger.',
        mode: 'guided',
        showAnswer: false,
        data,
        editableCells: [],
      },
      hints: [
        `Read both cells: ${vals[0][0]} and ${vals[1][1]}.`,
        'Compute larger − smaller.',
      ],
      solution: [
        {
          text: `|${vals[0][0]} − ${vals[1][1]}| = ${diff}.`,
          equation: `${diff}`,
        },
      ],
    };
  },
});

function makeTimetable(baseHour: number): TimetableData {
  const m = baseHour * 60;
  return {
    stops: ['Central', 'Museum', 'Harbour', 'Airport'],
    services: [
      { id: 'S1', minutes: [m + 10, m + 28, m + 45, m + 70] },
      { id: 'S2', minutes: [m + 40, null, m + 72, m + 95] },
      { id: 'S3', minutes: [m + 75, m + 92, m + 110, m + 132] },
    ],
  };
}

export const genL46A = createObjectiveGenerator({
  objectiveId: 'L46-A',
  build: (ctx, rng) => {
    const data = makeTimetable(rng.int(8, 13));
    const svc = data.services[0];
    const query = ctx.index % 2 === 0 ? 'departure' : 'arrival';
    const timeMin = query === 'departure' ? svc.minutes[0]! : svc.minutes[3]!;
    return {
      prompt:
        query === 'departure'
          ? `According to the timetable, what 24-hour time does service ${svc.id} depart from ${data.stops[0]}?`
          : `According to the timetable, what 24-hour time does service ${svc.id} arrive at ${data.stops[3]}?`,
      model: {
        solver: 'timetable',
        args: {
          data,
          serviceId: svc.id,
          fromStop: 0,
          toStop: 3,
          query,
          earliestDeparture: 0,
          latestArrival: 1440,
        },
      },
      grading: { form: 'canonical-text' },
      stimulus: {
        kind: 'timetable',
        id: `tt-46a-${ctx.index}`,
        label: 'Metro Express Timetable',
        instructions:
          'Follow the service column down to the named station row.',
        mode: 'guided',
        showAnswer: false,
        data,
        highlightedServiceId: svc.id,
      },
      hints: [
        `Look down the column headed ${svc.id}.`,
        'Enter time in HH:MM 24-hour format.',
      ],
      solution: [
        {
          text: `Service ${svc.id} ${query === 'departure' ? `leaves ${data.stops[0]}` : `arrives at ${data.stops[3]}`} at ${formatTime24h(timeMin)}.`,
          equation: formatTime24h(timeMin),
        },
      ],
    };
  },
});

export const genL46B = createObjectiveGenerator({
  objectiveId: 'L46-B',
  build: (ctx, rng) => {
    const data = makeTimetable(rng.int(8, 12));
    const svc = data.services[ctx.index % data.services.length];
    const fromStop = 0;
    const toStop = svc.id === 'S2' ? 2 : 3;
    const elapsed = svc.minutes[toStop]! - svc.minutes[fromStop]!;
    return {
      prompt: `How many minutes does service ${svc.id} take to travel from ${data.stops[fromStop]} to ${data.stops[toStop]}?`,
      model: {
        solver: 'timetable',
        args: {
          data,
          serviceId: svc.id,
          fromStop,
          toStop,
          query: 'elapsed',
          earliestDeparture: 0,
          latestArrival: 1440,
        },
      },
      grading: { form: 'integer', requiredUnit: 'min' },
      stimulus: {
        kind: 'timetable',
        id: `tt-46b-${ctx.index}`,
        label: 'Journey duration timetable',
        instructions:
          'Compare departure and arrival times for the same service.',
        mode: 'guided',
        showAnswer: false,
        data,
        highlightedServiceId: svc.id,
      },
      hints: [
        `Read both ${data.stops[fromStop]} and ${data.stops[toStop]} in column ${svc.id}.`,
        'Bridge through the next whole hour in base-60 minutes.',
      ],
      solution: [
        {
          text: `Elapsed journey duration is ${elapsed} min.`,
          equation: `${elapsed} min`,
        },
      ],
    };
  },
});

export const genL46C = createObjectiveGenerator({
  objectiveId: 'L46-C',
  build: (ctx, rng) => {
    const baseHour = rng.int(8, 11);
    const data = makeTimetable(baseHour);
    const earliest = baseHour * 60 + 25;
    return {
      prompt: `Which service id (S1, S2, or S3) is the earliest bus leaving ${data.stops[0]} at or after ${formatTime24h(earliest)} that stops at ${data.stops[2]}?`,
      model: {
        solver: 'timetable',
        args: {
          data,
          serviceId: 'S2',
          fromStop: 0,
          toStop: 2,
          query: 'earliest-service',
          earliestDeparture: earliest,
          latestArrival: 1440,
        },
      },
      grading: { form: 'canonical-text' },
      stimulus: {
        kind: 'timetable',
        id: `tt-46c-${ctx.index}`,
        label: 'Choose earliest service',
        instructions: 'Check which columns depart at or after the target time.',
        mode: 'guided',
        showAnswer: false,
        data,
        highlightedServiceId: null,
      },
      hints: [
        `S1 departs at ${formatTime24h(data.services[0].minutes[0]!)}, which is too early.`,
        `Check S2 at ${formatTime24h(data.services[1].minutes[0]!)}.`,
      ],
      solution: [
        {
          text: 'S2 is the first service departing at or after the target time.',
          equation: 'S2',
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL45A,
  genL45B,
  genL45C,
  genL46A,
  genL46B,
  genL46C,
];
