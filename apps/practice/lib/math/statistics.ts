import type {
  AnswerValue,
  Point,
  ProblemArguments,
  Rational,
  TableData,
  UnitCode,
} from '../curriculum/types';
import { formatTime24h } from './measurement';
import {
  add,
  assertSafeInt,
  compare,
  decimalStringToRational,
  multiply,
  rational,
  reduceRational,
  subtract,
} from './rational';

function validateTableData(data: TableData): void {
  const rows = data.cells.length;
  const cols = data.columnLabels.length;
  if (rows === 0 || cols === 0) {
    throw new RangeError('Table must have at least one row and one column');
  }
  if (data.rowLabels.length !== rows) {
    throw new RangeError('rowLabels length must match cells rows');
  }
  if (data.rowTotals.length !== rows) {
    throw new RangeError('rowTotals length must match cells rows');
  }
  if (data.columnTotals.length !== cols) {
    throw new RangeError('columnTotals length must match columnLabels length');
  }

  for (let r = 0; r < rows; r += 1) {
    if (data.cells[r].length !== cols) {
      throw new RangeError(`cells[${r}] length must match column count`);
    }
    let rowSum: Rational = { n: 0, d: 1 };
    let complete = true;
    for (let c = 0; c < cols; c += 1) {
      const cell = data.cells[r][c];
      if (cell === null) {
        complete = false;
      } else {
        const red = reduceRational(cell, `cells[${r}][${c}]`);
        if (red.n < 0) {
          throw new RangeError(`cells[${r}][${c}] cannot be negative`);
        }
        rowSum = add(rowSum, red);
      }
    }
    const rt = data.rowTotals[r];
    if (rt !== null) {
      const rtRed = reduceRational(rt, `rowTotals[${r}]`);
      if (rtRed.n < 0) {
        throw new RangeError(`rowTotals[${r}] cannot be negative`);
      }
      if (complete && compare(rowSum, rtRed) !== 0) {
        throw new RangeError(`rowTotals[${r}] disagrees with row sum`);
      }
    }
  }

  for (let c = 0; c < cols; c += 1) {
    let colSum: Rational = { n: 0, d: 1 };
    let complete = true;
    for (let r = 0; r < rows; r += 1) {
      const cell = data.cells[r][c];
      if (cell === null) {
        complete = false;
      } else {
        colSum = add(colSum, reduceRational(cell, `cells[${r}][${c}]`));
      }
    }
    const ct = data.columnTotals[c];
    if (ct !== null) {
      const ctRed = reduceRational(ct, `columnTotals[${c}]`);
      if (ctRed.n < 0) {
        throw new RangeError(`columnTotals[${c}] cannot be negative`);
      }
      if (complete && compare(colSum, ctRed) !== 0) {
        throw new RangeError(`columnTotals[${c}] disagrees with column sum`);
      }
    }
  }
}

export function solveTable(
  args: ProblemArguments['table'],
  unit: UnitCode = 'none',
): AnswerValue {
  validateTableData(args.data);
  const rows = args.data.cells.length;
  const cols = args.data.columnLabels.length;
  assertSafeInt(args.row, 'args.row');
  assertSafeInt(args.column, 'args.column');

  const checkBounds = (r: number, c: number, prefix: string) => {
    if (r < 0 || r >= rows) throw new RangeError(`${prefix} row out of bounds`);
    if (c < 0 || c >= cols)
      throw new RangeError(`${prefix} column out of bounds`);
  };

  switch (args.query) {
    case 'cell': {
      checkBounds(args.row, args.column, 'table.cell');
      const v = args.data.cells[args.row][args.column];
      if (v === null) {
        throw new RangeError('Selected cell is null');
      }
      return { kind: 'rational', value: reduceRational(v), unit };
    }
    case 'row-total': {
      checkBounds(args.row, 0, 'table.row-total');
      const row = args.data.cells[args.row];
      if (row.some((c) => c === null)) {
        const rt = args.data.rowTotals[args.row];
        if (rt === null) {
          throw new RangeError('Row is incomplete and has no rowTotal');
        }
        return { kind: 'rational', value: reduceRational(rt), unit };
      }
      const sum = row.reduce<Rational>(
        (acc, c) => add(acc, reduceRational(c!)),
        { n: 0, d: 1 },
      );
      return { kind: 'rational', value: sum, unit };
    }
    case 'column-total': {
      checkBounds(0, args.column, 'table.column-total');
      const colCells = args.data.cells.map((r) => r[args.column]);
      if (colCells.some((c) => c === null)) {
        const ct = args.data.columnTotals[args.column];
        if (ct === null) {
          throw new RangeError('Column is incomplete and has no columnTotal');
        }
        return { kind: 'rational', value: reduceRational(ct), unit };
      }
      const sum = colCells.reduce<Rational>(
        (acc, c) => add(acc, reduceRational(c!)),
        { n: 0, d: 1 },
      );
      return { kind: 'rational', value: sum, unit };
    }
    case 'grand-total': {
      let total: Rational = { n: 0, d: 1 };
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const v = args.data.cells[r][c];
          if (v === null) {
            throw new RangeError('grand-total requires complete table cells');
          }
          total = add(total, reduceRational(v));
        }
      }
      if (args.data.rowTotals.every((t) => t !== null)) {
        const rtSum = args.data.rowTotals.reduce<Rational>(
          (acc, t) => add(acc, reduceRational(t!)),
          { n: 0, d: 1 },
        );
        if (compare(rtSum, total) !== 0) {
          throw new RangeError('rowTotals sum disagrees with grand total');
        }
      }
      if (args.data.columnTotals.every((t) => t !== null)) {
        const ctSum = args.data.columnTotals.reduce<Rational>(
          (acc, t) => add(acc, reduceRational(t!)),
          { n: 0, d: 1 },
        );
        if (compare(ctSum, total) !== 0) {
          throw new RangeError('columnTotals sum disagrees with grand total');
        }
      }
      return { kind: 'rational', value: total, unit };
    }
    case 'difference': {
      assertSafeInt(args.otherRow, 'args.otherRow');
      assertSafeInt(args.otherColumn, 'args.otherColumn');
      checkBounds(args.row, args.column, 'table.difference.a');
      checkBounds(args.otherRow, args.otherColumn, 'table.difference.b');
      const a = args.data.cells[args.row][args.column];
      const b = args.data.cells[args.otherRow][args.otherColumn];
      if (a === null || b === null) {
        throw new RangeError('difference cells cannot be null');
      }
      const ra = reduceRational(a);
      const rb = reduceRational(b);
      const diff = compare(ra, rb) >= 0 ? subtract(ra, rb) : subtract(rb, ra);
      return { kind: 'rational', value: diff, unit };
    }
    case 'missing': {
      checkBounds(args.row, args.column, 'table.missing');
      if (args.data.cells[args.row][args.column] !== null) {
        throw new RangeError('missing cell must be null');
      }
      const rowTotal = args.data.rowTotals[args.row];
      if (rowTotal === null) {
        throw new RangeError('missing query requires known rowTotal');
      }
      let knownRowSum: Rational = { n: 0, d: 1 };
      for (let c = 0; c < cols; c += 1) {
        if (c === args.column) continue;
        const v = args.data.cells[args.row][c];
        if (v === null) {
          throw new RangeError('missing row must have exactly one null cell');
        }
        knownRowSum = add(knownRowSum, reduceRational(v));
      }
      const inferred = subtract(reduceRational(rowTotal), knownRowSum);
      if (inferred.n < 0) {
        throw new RangeError('inferred missing count cannot be negative');
      }
      const colTotal = args.data.columnTotals[args.column];
      if (colTotal !== null) {
        let otherColNulls = 0;
        let knownColSum: Rational = { n: 0, d: 1 };
        for (let r = 0; r < rows; r += 1) {
          if (r === args.row) continue;
          const v = args.data.cells[r][args.column];
          if (v === null) otherColNulls += 1;
          else knownColSum = add(knownColSum, reduceRational(v));
        }
        if (
          otherColNulls === 0 &&
          compare(add(knownColSum, inferred), reduceRational(colTotal)) !== 0
        ) {
          throw new RangeError(
            'inferred missing cell disagrees with columnTotal',
          );
        }
      }
      return { kind: 'rational', value: inferred, unit };
    }
  }
}

export function solveTimetable(
  args: ProblemArguments['timetable'],
): AnswerValue {
  const { stops, services } = args.data;
  if (stops.length === 0 || services.length === 0) {
    throw new RangeError('Timetable must have stops and services');
  }
  const seenIds = new Set<string>();
  for (const s of services) {
    if (!s.id.trim() || seenIds.has(s.id)) {
      throw new RangeError(`Duplicate or empty service id: ${s.id}`);
    }
    seenIds.add(s.id);
    if (s.minutes.length !== stops.length) {
      throw new RangeError(
        `Service ${s.id} minutes length must match stops length`,
      );
    }
    let prev = -1;
    for (let i = 0; i < s.minutes.length; i += 1) {
      const m = s.minutes[i];
      if (m !== null) {
        assertSafeInt(m, `service[${s.id}].minutes[${i}]`);
        if (m < 0 || m < prev) {
          throw new RangeError(
            `Service ${s.id} times must be nonnegative and nondecreasing`,
          );
        }
        prev = m;
      }
    }
  }

  assertSafeInt(args.fromStop, 'args.fromStop');
  assertSafeInt(args.toStop, 'args.toStop');
  if (args.fromStop < 0 || args.fromStop >= stops.length) {
    throw new RangeError('args.fromStop out of bounds');
  }
  if (args.toStop < 0 || args.toStop >= stops.length) {
    throw new RangeError('args.toStop out of bounds');
  }

  switch (args.query) {
    case 'departure': {
      const svc = services.find((s) => s.id === args.serviceId);
      if (!svc) throw new RangeError(`Unknown serviceId: ${args.serviceId}`);
      const m = svc.minutes[args.fromStop];
      if (m === null) {
        throw new RangeError(`Service ${svc.id} skips fromStop`);
      }
      return { kind: 'text', value: formatTime24h(m) };
    }
    case 'arrival': {
      const svc = services.find((s) => s.id === args.serviceId);
      if (!svc) throw new RangeError(`Unknown serviceId: ${args.serviceId}`);
      const m = svc.minutes[args.toStop];
      if (m === null) {
        throw new RangeError(`Service ${svc.id} skips toStop`);
      }
      return { kind: 'text', value: formatTime24h(m) };
    }
    case 'elapsed': {
      const svc = services.find((s) => s.id === args.serviceId);
      if (!svc) throw new RangeError(`Unknown serviceId: ${args.serviceId}`);
      const dep = svc.minutes[args.fromStop];
      const arr = svc.minutes[args.toStop];
      if (dep === null || arr === null) {
        throw new RangeError(`Service ${svc.id} skips selected stop`);
      }
      if (arr < dep) {
        throw new RangeError('Arrival cannot precede departure');
      }
      return {
        kind: 'rational',
        value: rational(arr - dep, 1),
        unit: 'min',
      };
    }
    case 'earliest-service': {
      assertSafeInt(args.earliestDeparture, 'args.earliestDeparture');
      if (args.earliestDeparture < 0) {
        throw new RangeError('earliestDeparture must be nonnegative');
      }
      if (args.toStop < args.fromStop) {
        throw new RangeError('toStop must be >= fromStop');
      }
      const candidates = services
        .filter((s) => {
          const dep = s.minutes[args.fromStop];
          const arr = s.minutes[args.toStop];
          return dep !== null && arr !== null && dep >= args.earliestDeparture;
        })
        .sort((a, b) => {
          const da = a.minutes[args.fromStop]!;
          const db = b.minutes[args.fromStop]!;
          if (da !== db) return da - db;
          return a.id.localeCompare(b.id);
        });
      return {
        kind: 'text',
        value: candidates.length > 0 ? candidates[0].id : 'no-service',
      };
    }
    case 'latest-before-arrival': {
      assertSafeInt(args.earliestDeparture, 'args.earliestDeparture');
      assertSafeInt(args.latestArrival, 'args.latestArrival');
      if (args.earliestDeparture < 0 || args.latestArrival < 0) {
        throw new RangeError('timetable bounds must be nonnegative');
      }
      if (args.toStop < args.fromStop) {
        throw new RangeError('toStop must be >= fromStop');
      }
      const candidates = services
        .filter((s) => {
          const dep = s.minutes[args.fromStop];
          const arr = s.minutes[args.toStop];
          return (
            dep !== null &&
            arr !== null &&
            dep >= args.earliestDeparture &&
            arr <= args.latestArrival
          );
        })
        .sort((a, b) => {
          const da = a.minutes[args.fromStop]!;
          const db = b.minutes[args.fromStop]!;
          if (da !== db) return db - da;
          return a.id.localeCompare(b.id);
        });
      return {
        kind: 'text',
        value: candidates.length > 0 ? candidates[0].id : 'no-service',
      };
    }
  }
}

function numToRational(val: number, path: string): Rational {
  if (!Number.isFinite(val)) {
    throw new RangeError(`${path} must be finite`);
  }
  if (Number.isInteger(val)) return rational(val, 1);
  return decimalStringToRational(String(Number(val.toFixed(6))), path);
}

export function solveChart(
  args: ProblemArguments['chart'],
  unit: UnitCode = 'none',
): AnswerValue {
  if (args.series.length === 0) {
    throw new RangeError('chart must contain at least one series');
  }
  const sym = reduceRational(args.symbolValue, 'args.symbolValue');
  if (sym.n <= 0) {
    throw new RangeError('args.symbolValue must be positive');
  }
  const seenSeries = new Set<string>();
  for (const s of args.series) {
    if (!s.id.trim() || seenSeries.has(s.id)) {
      throw new RangeError(`Duplicate or empty series id: ${s.id}`);
    }
    seenSeries.add(s.id);
    if (s.points.length === 0) {
      throw new RangeError(`Series ${s.id} must have at least one point`);
    }
    let prevX = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < s.points.length; i += 1) {
      const p = s.points[i];
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
        throw new RangeError(`Series ${s.id} point ${i} must be finite`);
      }
      if (p.x <= prevX) {
        throw new RangeError(
          `Series ${s.id} x values must be strictly increasing`,
        );
      }
      prevX = p.x;
    }
  }

  const primary = args.series.find((s) => s.id === args.seriesId);
  if (!primary) {
    throw new RangeError(`Unknown seriesId: ${args.seriesId}`);
  }

  const findPoint = (points: readonly Point[], x: number, label: string) => {
    const pt = points.find((p) => p.x === x);
    if (!pt) {
      throw new RangeError(`Missing exact ${label}=${x} in series`);
    }
    return pt;
  };

  switch (args.query) {
    case 'read': {
      const pt = findPoint(primary.points, args.x, 'x');
      return {
        kind: 'rational',
        value: multiply(numToRational(pt.y, 'chart.y'), sym),
        unit,
      };
    }
    case 'change': {
      const p1 = findPoint(primary.points, args.x, 'x');
      const p2 = findPoint(primary.points, args.otherX, 'otherX');
      const v1 = multiply(numToRational(p1.y, 'chart.y1'), sym);
      const v2 = multiply(numToRational(p2.y, 'chart.y2'), sym);
      return { kind: 'rational', value: subtract(v2, v1), unit };
    }
    case 'difference': {
      const other = args.series.find((s) => s.id === args.otherSeriesId);
      if (!other) {
        throw new RangeError(`Unknown otherSeriesId: ${args.otherSeriesId}`);
      }
      const p1 = findPoint(primary.points, args.x, 'x');
      const p2 = findPoint(other.points, args.otherX, 'otherX');
      const v1 = multiply(numToRational(p1.y, 'chart.y1'), sym);
      const v2 = multiply(numToRational(p2.y, 'chart.y2'), sym);
      const diff = compare(v1, v2) >= 0 ? subtract(v1, v2) : subtract(v2, v1);
      return { kind: 'rational', value: diff, unit };
    }
    case 'sum': {
      let total: Rational = { n: 0, d: 1 };
      for (const p of primary.points) {
        total = add(total, multiply(numToRational(p.y, 'chart.y'), sym));
      }
      return { kind: 'rational', value: total, unit };
    }
    case 'maximum-x': {
      let maxY = Number.NEGATIVE_INFINITY;
      for (const p of primary.points) {
        if (p.y > maxY) maxY = p.y;
      }
      const maxXs = primary.points
        .filter((p) => p.y === maxY)
        .map((p) => numToRational(p.x, 'chart.x'));
      return { kind: 'list', values: maxXs, ordered: true };
    }
    case 'plot': {
      return {
        kind: 'points',
        values: primary.points.map((p) => ({ x: p.x, y: p.y })),
        ordered: true,
      };
    }
  }
}
