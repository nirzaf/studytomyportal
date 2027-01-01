import React from 'react';
import {
  add,
  decimalStringToRational,
  rational,
  rationalToNumber,
} from '../../lib/math/rational';
import { getColumnRegroupingSteps } from '../../lib/math/column-regrouping';
import { validateSimplePolygon } from '../../lib/math/geometry';
import { measurementTickStep } from '../../lib/math/measurement';
import type {
  AnswerValue,
  InteractiveManipulativeSpec,
  Rational,
} from '../../lib/curriculum/types';
import { ArrayModel } from './ArrayModel';
import { BaseTenBlocks, computeBaseTenBuckets } from './BaseTenBlocks';
import { ChartCanvas } from './ChartCanvas';
import { ClockFace } from './ClockFace';
import { ColumnCalculation } from './ColumnCalculation';
import { CoordinateGrid } from './CoordinateGrid';
import { DataTable } from './DataTable';
import { FactorGrid } from './FactorGrid';
import { FractionBars } from './FractionBars';
import { HundredGrid } from './HundredGrid';
import { MeasurementScale } from './MeasurementScale';
import { MoneyModel } from './MoneyModel';
import { NumberLine } from './NumberLine';
import { PlaceValueChart } from './PlaceValueChart';
import { PolygonModel } from './PolygonModel';
import { ProtractorModel } from './ProtractorModel';
import { RectilinearShape } from './RectilinearShape';
import { RomanTiles } from './RomanTiles';
import { SequenceStrip } from './SequenceStrip';
import { SolidModel } from './SolidModel';
import { TimetableView } from './TimetableView';
import type {
  ManipulativeKind,
  ManipulativeProps,
  ManipulativeRegistry,
  ManipulativeViewport,
  SpecFor,
} from './types';

export const DEFAULT_MANIPULATIVE_VIEWPORT: ManipulativeViewport = {
  x: 80,
  y: 80,
  width: 1120,
  height: 560,
};

const PLACE_VALUE_NAMES = [
  'ones',
  'tens',
  'hundreds',
  'thousands',
  'ten-thousands',
  'hundred-thousands',
  'millions',
] as const;

function baseTenExchangeLabel(power: number): string {
  const larger = PLACE_VALUE_NAMES[power];
  const smaller = PLACE_VALUE_NAMES[power - 1];
  if (!larger || !smaller) return 'Exchange one block';
  return `Exchange one ${larger.replace(/s$/, '')} for 10 ${smaller}`;
}

export function createManipulativeRegistry(
  components: ManipulativeRegistry,
): ManipulativeRegistry {
  return components;
}

export const manipulativeRegistry: ManipulativeRegistry =
  createManipulativeRegistry({
    'place-value': PlaceValueChart,
    'number-line': NumberLine,
    'base-ten': BaseTenBlocks,
    column: ColumnCalculation,
    arrays: ArrayModel,
    'factor-grid': FactorGrid,
    'fraction-bars': FractionBars,
    'hundred-grid': HundredGrid,
    measurement: MeasurementScale,
    money: MoneyModel,
    clock: ClockFace,
    timetable: TimetableView,
    rectilinear: RectilinearShape,
    solid: SolidModel,
    polygon: PolygonModel,
    protractor: ProtractorModel,
    coordinates: CoordinateGrid,
    chart: ChartCanvas,
    table: DataTable,
    sequence: SequenceStrip,
    roman: RomanTiles,
  });

export function ManipulativeSvg(props: {
  spec: InteractiveManipulativeSpec;
  response: AnswerValue | null;
  onChange: (response: AnswerValue) => void;
  onSpecChange: (spec: InteractiveManipulativeSpec) => void;
  disabled: boolean;
  idPrefix: string;
  viewport?: ManipulativeViewport;
  reducedMotion: boolean;
  renderMode: 'live' | 'export';
  registry?: ManipulativeRegistry;
}): React.ReactElement {
  return renderManipulativeWithRegistry(
    props.registry ?? manipulativeRegistry,
    props,
  );
}

export function assertValidViewport(viewport: ManipulativeViewport): void {
  if (
    !Number.isFinite(viewport.x) ||
    !Number.isFinite(viewport.y) ||
    !Number.isFinite(viewport.width) ||
    !Number.isFinite(viewport.height) ||
    viewport.width <= 0 ||
    viewport.height <= 0
  ) {
    throw new RangeError(
      'ManipulativeViewport must be finite with positive width and height',
    );
  }
}

export function renderManipulativeWithRegistry(
  registry: ManipulativeRegistry,
  props: {
    spec: InteractiveManipulativeSpec;
    response: AnswerValue | null;
    onChange: (response: AnswerValue) => void;
    onSpecChange: (spec: InteractiveManipulativeSpec) => void;
    disabled: boolean;
    idPrefix: string;
    viewport?: ManipulativeViewport;
    reducedMotion: boolean;
    renderMode: 'live' | 'export';
  },
): React.ReactElement {
  const viewport = props.viewport ?? DEFAULT_MANIPULATIVE_VIEWPORT;
  assertValidViewport(viewport);
  const { spec } = props;

  switch (spec.kind) {
    case 'place-value': {
      const C = registry['place-value'];
      return (
        <C
          {...(props as ManipulativeProps<'place-value'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'number-line': {
      const C = registry['number-line'];
      return (
        <C
          {...(props as ManipulativeProps<'number-line'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'base-ten': {
      const C = registry['base-ten'];
      return (
        <C
          {...(props as ManipulativeProps<'base-ten'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'column': {
      const C = registry['column'];
      return (
        <C
          {...(props as ManipulativeProps<'column'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'arrays': {
      const C = registry['arrays'];
      return (
        <C
          {...(props as ManipulativeProps<'arrays'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'factor-grid': {
      const C = registry['factor-grid'];
      return (
        <C
          {...(props as ManipulativeProps<'factor-grid'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'fraction-bars': {
      const C = registry['fraction-bars'];
      return (
        <C
          {...(props as ManipulativeProps<'fraction-bars'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'hundred-grid': {
      const C = registry['hundred-grid'];
      return (
        <C
          {...(props as ManipulativeProps<'hundred-grid'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'measurement': {
      const C = registry['measurement'];
      return (
        <C
          {...(props as ManipulativeProps<'measurement'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'money': {
      const C = registry['money'];
      return (
        <C
          {...(props as ManipulativeProps<'money'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'clock': {
      const C = registry['clock'];
      return (
        <C
          {...(props as ManipulativeProps<'clock'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'timetable': {
      const C = registry['timetable'];
      return (
        <C
          {...(props as ManipulativeProps<'timetable'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'rectilinear': {
      const C = registry['rectilinear'];
      return (
        <C
          {...(props as ManipulativeProps<'rectilinear'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'solid': {
      const C = registry['solid'];
      return (
        <C
          {...(props as ManipulativeProps<'solid'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'polygon': {
      const C = registry['polygon'];
      return (
        <C
          {...(props as ManipulativeProps<'polygon'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'protractor': {
      const C = registry['protractor'];
      return (
        <C
          {...(props as ManipulativeProps<'protractor'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'coordinates': {
      const C = registry['coordinates'];
      return (
        <C
          {...(props as ManipulativeProps<'coordinates'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'chart': {
      const C = registry['chart'];
      return (
        <C
          {...(props as ManipulativeProps<'chart'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'table': {
      const C = registry['table'];
      return (
        <C
          {...(props as ManipulativeProps<'table'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'sequence': {
      const C = registry['sequence'];
      return (
        <C
          {...(props as ManipulativeProps<'sequence'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'roman': {
      const C = registry['roman'];
      return (
        <C
          {...(props as ManipulativeProps<'roman'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
  }
}

export interface ManipulativeControlsProps {
  spec: InteractiveManipulativeSpec;
  response: AnswerValue | null;
  onChange: (response: AnswerValue) => void;
  onSpecChange: (spec: InteractiveManipulativeSpec) => void;
  disabled: boolean;
}

/**
 * Accessible HTML controls paired with any SVG manipulative so every pointer
 * interaction has a keyboard/numeric equivalent producing identical grading.
 */
export function ManipulativeControls({
  spec,
  response,
  onChange,
  onSpecChange,
  disabled,
}: ManipulativeControlsProps) {
  const canEditSpec = !disabled && spec.mode === 'explore';

  switch (spec.kind) {
    case 'protractor': {
      const currentDeg =
        response?.kind === 'angle'
          ? response.degrees
          : spec.purpose === 'draw'
            ? 0
            : spec.sweepDeg;

      const updateDeg = (next: number) => {
        if (disabled) return;
        const clamped = Math.max(0, Math.min(360, Number(next.toFixed(2))));
        if (spec.mode === 'explore') {
          onSpecChange({ ...spec, sweepDeg: clamped });
        } else {
          onChange({ kind: 'angle', degrees: clamped });
        }
      };

      return (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label className="flex items-center gap-2 font-medium text-slate-700">
            <span>Angle (degrees)</span>
            <input
              type="number"
              min={0}
              max={360}
              step={1}
              value={currentDeg}
              disabled={disabled}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (Number.isFinite(v)) updateDeg(v);
              }}
              className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 min-h-[44px]"
            />
          </label>
          <button
            type="button"
            disabled={disabled}
            onClick={() => updateDeg(currentDeg - 10)}
            className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-100"
          >
            -10°
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => updateDeg(currentDeg - 1)}
            className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-100"
          >
            -1°
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => updateDeg(currentDeg + 1)}
            className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-100"
          >
            +1°
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => updateDeg(currentDeg + 10)}
            className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-100"
          >
            +10°
          </button>
        </div>
      );
    }

    case 'clock': {
      const m = ((spec.totalMinutes % 1440) + 1440) % 1440;
      const hour = Math.floor(m / 60);
      const min = m % 60;
      return (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-slate-700">
            Time: {String(hour).padStart(2, '0')}:{String(min).padStart(2, '0')}
          </span>
          {canEditSpec && (
            <>
              <button
                type="button"
                onClick={() =>
                  onSpecChange({
                    ...spec,
                    totalMinutes: Math.max(0, spec.totalMinutes - 5),
                  })
                }
                className="min-h-[44px] rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100"
              >
                -5 min
              </button>
              <button
                type="button"
                onClick={() =>
                  onSpecChange({
                    ...spec,
                    totalMinutes: spec.totalMinutes + 5,
                  })
                }
                className="min-h-[44px] rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100"
              >
                +5 min
              </button>
              <button
                type="button"
                onClick={() =>
                  onSpecChange({
                    ...spec,
                    format: spec.format === '12-hour' ? '24-hour' : '12-hour',
                  })
                }
                className="min-h-[44px] rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100"
              >
                Toggle 12h/24h
              </button>
            </>
          )}
        </div>
      );
    }

    case 'coordinates': {
      const currentPoints =
        response?.kind === 'points'
          ? response.values
          : spec.points.map((p) => p.point);
      const p0 = currentPoints[0] ?? { x: spec.xMin, y: spec.yMin };
      const updateCoord = (x: number, y: number) => {
        if (disabled) return;
        const nx = Math.max(spec.xMin, Math.min(spec.xMax, x));
        const ny = Math.max(spec.yMin, Math.min(spec.yMax, y));
        if (spec.mode === 'explore') {
          const updated =
            spec.points.length > 0
              ? spec.points.map((pt, idx) =>
                  idx === 0 ? { ...pt, point: { x: nx, y: ny } } : pt,
                )
              : [{ id: 'p1', point: { x: nx, y: ny } }];
          onSpecChange({ ...spec, points: updated });
        } else {
          onChange({
            kind: 'points',
            values: [{ x: nx, y: ny }],
            ordered: true,
          });
        }
      };

      return (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-1.5">
            <span>x</span>
            <input
              type="number"
              min={spec.xMin}
              max={spec.xMax}
              step={1}
              value={p0.x}
              disabled={disabled}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (Number.isFinite(v)) updateCoord(v, p0.y);
              }}
              className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 min-h-[44px]"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span>y</span>
            <input
              type="number"
              min={spec.yMin}
              max={spec.yMax}
              step={1}
              value={p0.y}
              disabled={disabled}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (Number.isFinite(v)) updateCoord(p0.x, v);
              }}
              className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 min-h-[44px]"
            />
          </label>
        </div>
      );
    }

    case 'base-ten': {
      if (!canEditSpec) return null;
      const exchangeBucket = computeBaseTenBuckets(
        spec.value,
        spec.largestPower,
        spec.regroupedPowers,
      ).find((bucket) => bucket.power >= 1 && bucket.count > 0);
      const exchangePower = exchangeBucket?.power ?? 0;
      const canExchange = exchangeBucket !== undefined;
      return (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            disabled={!canExchange}
            onClick={() => {
              if (!canExchange) return;
              onSpecChange({
                ...spec,
                regroupedPowers: [...spec.regroupedPowers, exchangePower],
              });
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {canExchange
              ? baseTenExchangeLabel(exchangePower)
              : 'No block can be exchanged'}
          </button>
          {spec.regroupedPowers.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onSpecChange({
                  ...spec,
                  regroupedPowers: spec.regroupedPowers.slice(0, -1),
                })
              }
              className="min-h-[44px] rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100"
            >
              Undo exchange
            </button>
          )}
        </div>
      );
    }

    case 'hundred-grid': {
      return (
        <div className="text-sm text-slate-600">
          Shaded cells: {spec.shaded.length} / 100
          {spec.showAnswer ? ` (${spec.shaded.length}%)` : ''}
        </div>
      );
    }

    default:
      return (
        <p className="text-xs text-slate-600">
          {spec.label}: {spec.instructions}
        </p>
      );
  }
}

function ExplorationNumberField({
  label,
  value,
  min,
  max,
  step = 1,
  onValue,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onValue: (value: number) => void;
}) {
  return (
    <label className="flex min-w-40 flex-col gap-1 text-xs font-semibold text-slate-700">
      <span>{label}</span>
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : min}
        onChange={(event) => {
          const next = Number(event.currentTarget.value);
          if (Number.isFinite(next))
            onValue(Math.max(min, Math.min(max, next)));
        }}
        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm font-medium text-slate-900"
      />
    </label>
  );
}

function ExplorationRange({
  label,
  value,
  min,
  max,
  step = 1,
  onValue,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onValue: (value: number) => void;
}) {
  return (
    <label className="flex min-w-44 flex-col gap-1 text-xs font-semibold text-slate-700">
      <span>
        {label}: {Number(value.toFixed(3))}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.max(
          min,
          Math.min(max, Number.isFinite(value) ? value : min),
        )}
        onChange={(event) => onValue(Number(event.currentTarget.value))}
        className="min-h-[44px] w-full accent-sky-700"
      />
    </label>
  );
}

/** Accessible, responsive editing controls for the mathematical model itself. */
export function ManipulativeExplorerControls({
  spec,
  onSpecChange,
}: Pick<ManipulativeControlsProps, 'spec' | 'onSpecChange'>) {
  const [selectedCoordinateIndex, setSelectedCoordinateIndex] =
    React.useState(0);
  const [selectedPolygonVertex, setSelectedPolygonVertex] = React.useState(0);
  const initialPolygonSize = React.useRef<{ id: string; size: number } | null>(
    null,
  );
  const [selectedTimetableStop, setSelectedTimetableStop] = React.useState(0);
  const set = (next: InteractiveManipulativeSpec) => onSpecChange(next);
  const field = (
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    onValue: (value: number) => void,
  ) => (
    <ExplorationNumberField
      key={label}
      {...{ label, value, min, max, step, onValue }}
    />
  );

  switch (spec.kind) {
    case 'place-value': {
      const value = rationalToNumber(spec.value);
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="place-value"
        >
          {field(
            'Change the number',
            value,
            -999999.999,
            999999.999,
            0.001,
            (next) => {
              try {
                set({ ...spec, value: decimalStringToRational(String(next)) });
              } catch {
                /* keep the last valid model */
              }
            },
          )}
          <p className="pb-3 text-xs text-slate-600">
            Tap a place-value column in the chart to highlight its digit.
          </p>
        </div>
      );
    }
    case 'number-line': {
      const first = spec.points[0];
      const min = rationalToNumber(spec.min);
      const max = rationalToNumber(spec.max);
      const value = first ? rationalToNumber(first.value) : min;
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="number-line"
        >
          <ExplorationRange
            label="Move the first point"
            value={value}
            min={min}
            max={max}
            step={Math.max(0.001, rationalToNumber(spec.step))}
            onValue={(next) => {
              const point = {
                id: 'P1',
                value: decimalStringToRational(String(next)),
                label: first?.label ?? 'P',
              };
              set({
                ...spec,
                points: first
                  ? spec.points.map((current, index) =>
                      index === 0 ? point : current,
                    )
                  : [point],
              });
            }}
          />
          {spec.points.length === 0 && (
            <p className="pb-3 text-xs text-slate-600">
              Drag a point onto the number line to place it.
            </p>
          )}
        </div>
      );
    }
    case 'base-ten': {
      const exchangeBucket = computeBaseTenBuckets(
        spec.value,
        spec.largestPower,
        spec.regroupedPowers,
      ).find((bucket) => bucket.power >= 1 && bucket.count > 0);
      const exchangePower = exchangeBucket?.power ?? 0;
      const canExchange = exchangeBucket !== undefined;
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="base-ten"
        >
          {field('Number represented', spec.value, 0, 1_000_000, 1, (value) =>
            set({
              ...spec,
              value: Math.round(value),
              largestPower: Math.min(
                6,
                Math.max(
                  spec.largestPower,
                  String(Math.round(value)).length - 1,
                ),
              ),
            }),
          )}
          <button
            type="button"
            disabled={!canExchange}
            onClick={() => {
              if (!canExchange) return;
              set({
                ...spec,
                regroupedPowers: [...spec.regroupedPowers, exchangePower],
              });
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {canExchange
              ? baseTenExchangeLabel(exchangePower)
              : 'No block can be exchanged'}
          </button>
          {spec.regroupedPowers.length > 0 && (
            <button
              type="button"
              onClick={() =>
                set({
                  ...spec,
                  regroupedPowers: spec.regroupedPowers.slice(0, -1),
                })
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
            >
              Undo exchange
            </button>
          )}
          <p className="pb-3 text-xs text-slate-600">
            An exchange keeps the represented number the same while changing the
            block groups.
          </p>
        </div>
      );
    }
    case 'column': {
      const regroupingSteps = getColumnRegroupingSteps(spec.op, spec.operands);
      const completedSteps = Math.min(
        regroupingSteps.length,
        Math.max(0, spec.visibleStep),
      );
      const nextStep = regroupingSteps[completedSteps] ?? regroupingSteps[0];
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="column"
        >
          {spec.operands.map((operand, index) =>
            field(
              `Operand ${index + 1}`,
              rationalToNumber(operand),
              -999999,
              999999,
              0.1,
              (value) => {
                try {
                  set({
                    ...spec,
                    visibleStep: 0,
                    operands: spec.operands.map((current, currentIndex) =>
                      currentIndex === index
                        ? decimalStringToRational(String(value))
                        : current,
                    ),
                  });
                } catch {
                  /* keep the last valid model */
                }
              },
            ),
          )}
          {regroupingSteps.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Column regrouping practice"
            >
              <button
                type="button"
                disabled={completedSteps >= regroupingSteps.length}
                onClick={() =>
                  set({ ...spec, visibleStep: completedSteps + 1 })
                }
                className="min-h-[44px] rounded-lg border border-sky-700 bg-sky-700 px-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Show next {nextStep?.kind}
              </button>
              <button
                type="button"
                disabled={completedSteps === 0}
                onClick={() =>
                  set({ ...spec, visibleStep: completedSteps - 1 })
                }
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Undo regroup
              </button>
              <button
                type="button"
                disabled={completedSteps === 0}
                onClick={() => set({ ...spec, visibleStep: 0 })}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reset working
              </button>
              <p
                className="basis-full text-xs text-slate-600"
                aria-live="polite"
              >
                {completedSteps === 0
                  ? `${regroupingSteps.length} regrouping step${regroupingSteps.length === 1 ? '' : 's'} available. Show one when you're ready.`
                  : `Step ${completedSteps} of ${regroupingSteps.length}: ${regroupingSteps[completedSteps - 1].text}`}
              </p>
            </div>
          )}
          <p className="pb-3 text-xs text-slate-600">
            Change the operands, then practise each carry or exchange. The final
            answer stays hidden until you submit.
          </p>
        </div>
      );
    }
    case 'arrays':
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="arrays"
        >
          {field('Rows', spec.rows, 0, 14, 1, (value) =>
            set({ ...spec, rows: Math.round(value) }),
          )}
          {field('Columns', spec.columns, 0, 24, 1, (value) =>
            set({ ...spec, columns: Math.round(value) }),
          )}
          {field('Unmatched objects', spec.remainder, 0, 24, 1, (value) =>
            set({ ...spec, remainder: Math.round(value) }),
          )}
          <p className="pb-3 text-xs text-slate-600">
            Rows, columns and leftover objects update the array model.
          </p>
        </div>
      );
    case 'factor-grid':
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="factor-grid"
        >
          {field('Numbers shown', spec.max, 1, 200, 1, (value) =>
            set({
              ...spec,
              max: Math.round(value),
              selected: spec.selected.filter((n) => n <= value),
            }),
          )}
          <p className="pb-3 text-xs text-slate-600">
            Select or clear numbers in the grid to test factors and multiples.
          </p>
        </div>
      );
    case 'fraction-bars':
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="fraction-bars"
        >
          {spec.bars.map((bar, index) => (
            <React.Fragment key={bar.id}>
              {field(
                `Bar ${index + 1} numerator`,
                rationalToNumber(bar.value) * bar.partitions,
                0,
                100,
                1,
                (numerator) => {
                  const value = rational(Math.round(numerator), bar.partitions);
                  set({
                    ...spec,
                    bars: spec.bars.map((current, currentIndex) =>
                      currentIndex === index ? { ...current, value } : current,
                    ),
                  });
                },
              )}
              {field(
                `Bar ${index + 1} sections`,
                bar.partitions,
                1,
                100,
                1,
                (partitions) => {
                  const value = rational(
                    Math.round(rationalToNumber(bar.value) * partitions),
                    Math.round(partitions),
                  );
                  set({
                    ...spec,
                    bars: spec.bars.map((current, currentIndex) =>
                      currentIndex === index
                        ? {
                            ...current,
                            partitions: Math.round(partitions),
                            value,
                          }
                        : current,
                    ),
                  });
                },
              )}
            </React.Fragment>
          ))}
          <p className="pb-3 text-xs text-slate-600">
            Shaded lengths and equal sections change together.
          </p>
        </div>
      );
    case 'hundred-grid':
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="hundred-grid"
        >
          <ExplorationRange
            label="Shaded squares"
            value={spec.shaded.length}
            min={0}
            max={100}
            onValue={(value) =>
              set({
                ...spec,
                shaded: Array.from(
                  { length: Math.round(value) },
                  (_, index) => index,
                ),
              })
            }
          />
          <p className="pb-3 text-xs text-slate-600">
            Tap any square to shade or clear it; the percentage changes
            immediately.
          </p>
        </div>
      );
    case 'measurement': {
      const min = rationalToNumber(spec.min);
      const max = rationalToNumber(spec.max);
      const value = rationalToNumber(spec.value);
      const start = rationalToNumber(spec.start);
      const step = rationalToNumber(spec.step);
      const decimal = (number: number) => Number(number.toFixed(3));
      const commitScale = (candidate: {
        min?: number;
        max?: number;
        start?: number;
        value?: number;
        step?: number;
      }) => {
        const nextMin = decimal(candidate.min ?? min);
        const nextMax = decimal(candidate.max ?? max);
        if (nextMin >= nextMax) return;
        const span = nextMax - nextMin;
        const minimumStep = rationalToNumber(measurementTickStep(span));
        const nextStep = Math.max(
          0.001,
          decimal(candidate.step ?? step),
          minimumStep,
        );
        const nextStart = decimal(
          Math.max(nextMin, Math.min(nextMax, candidate.start ?? start)),
        );
        const readingMin = spec.instrument === 'ruler' ? nextStart : nextMin;
        const nextValue = decimal(
          Math.max(readingMin, Math.min(nextMax, candidate.value ?? value)),
        );
        set({
          ...spec,
          min: decimalStringToRational(String(nextMin)),
          max: decimalStringToRational(String(nextMax)),
          start: decimalStringToRational(String(nextStart)),
          value: decimalStringToRational(String(nextValue)),
          step: decimalStringToRational(String(nextStep)),
        });
      };
      const minimumStep = rationalToNumber(measurementTickStep(max - min));
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="measurement"
        >
          {field('Scale minimum', min, -10000, max - 0.001, 0.1, (next) =>
            commitScale({ min: next }),
          )}
          {field('Scale maximum', max, min + 0.001, 10000, 0.1, (next) =>
            commitScale({ max: next }),
          )}
          {field('Object start', start, min, max, 0.1, (next) =>
            commitScale({ start: next }),
          )}
          {field(
            'Tick step',
            step,
            minimumStep,
            Math.max(minimumStep, max - min),
            minimumStep,
            (next) => commitScale({ step: next }),
          )}
          <ExplorationRange
            label={`Move the ${spec.instrument} reading (${spec.unit})`}
            value={value}
            min={spec.instrument === 'ruler' ? Math.max(min, start) : min}
            max={max}
            step={Math.max(0.001, rationalToNumber(spec.step))}
            onValue={(next) => commitScale({ value: next })}
          />
          <p className="pb-3 text-xs text-slate-600">
            Bounds stay ordered, tick spacing keeps the scale readable, and a
            ruler reading cannot fall before the object's start.
          </p>
        </div>
      );
    }
    case 'money':
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="money"
        >
          {field(
            'First item price (QAR)',
            (spec.pricesMinor[0] ?? 0) / 100,
            0,
            1000,
            0.01,
            (value) =>
              set({
                ...spec,
                pricesMinor: spec.pricesMinor.map((price, index) =>
                  index === 0 ? Math.round(value * 100) : price,
                ),
              }),
          )}
          {field(
            'First item quantity',
            spec.quantities[0] ?? 1,
            0,
            99,
            1,
            (value) =>
              set({
                ...spec,
                quantities: spec.quantities.map((quantity, index) =>
                  index === 0 ? Math.round(value) : quantity,
                ),
              }),
          )}
          {field(
            'Cash tendered (QAR)',
            spec.tenderMinor / 100,
            0,
            5000,
            0.01,
            (value) => set({ ...spec, tenderMinor: Math.round(value * 100) }),
          )}
          <p className="pb-3 text-xs text-slate-600">
            The total and change update from the item values.
          </p>
        </div>
      );
    case 'clock':
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="clock"
        >
          <ExplorationRange
            label="Move the minute hand"
            value={spec.totalMinutes}
            min={0}
            max={2879}
            step={1}
            onValue={(value) =>
              set({ ...spec, totalMinutes: Math.round(value) })
            }
          />
          <button
            type="button"
            aria-pressed={spec.showDigital}
            onClick={() => set({ ...spec, showDigital: !spec.showDigital })}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
          >
            {spec.showDigital ? 'Hide digital display' : 'Show digital display'}
          </button>
          <button
            type="button"
            onClick={() =>
              set({
                ...spec,
                format: spec.format === '12-hour' ? '24-hour' : '12-hour',
              })
            }
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
          >
            Switch to {spec.format === '12-hour' ? '24-hour' : '12-hour'} time
          </button>
          <p className="pb-3 text-xs text-slate-600">
            Rotate the hand or move the slider. The hour hand and optional
            digital display stay synchronised.
          </p>
        </div>
      );
    case 'timetable': {
      const selectedServiceId =
        spec.highlightedServiceId ?? spec.data.services[0]?.id ?? '';
      const selectedService = spec.data.services.find(
        (service) => service.id === selectedServiceId,
      );
      const stopIndex = Math.min(
        Math.max(0, selectedTimetableStop),
        Math.max(0, spec.data.stops.length - 1),
      );
      const minutes = selectedService?.minutes[stopIndex] ?? null;
      const previousMinute =
        selectedService?.minutes
          .slice(0, stopIndex)
          .filter((value): value is number => value !== null)
          .at(-1) ?? 0;
      const nextMinute =
        selectedService?.minutes
          .slice(stopIndex + 1)
          .find((value): value is number => value !== null) ?? 2879;
      const updateSelectedTime = (next: number | null) => {
        if (!selectedService) return;
        const services = spec.data.services.map((service) => {
          if (service.id !== selectedService.id) return service;
          const nextMinutes = [...service.minutes];
          nextMinutes[stopIndex] =
            next === null
              ? null
              : Math.max(
                  previousMinute,
                  Math.min(nextMinute, Math.round(next)),
                );
          return { ...service, minutes: nextMinutes };
        });
        set({ ...spec, data: { ...spec.data, services } });
      };
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="timetable"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-slate-700">
              Select a service
            </span>
            {spec.data.services.map((service) => (
              <button
                key={service.id}
                type="button"
                aria-pressed={selectedServiceId === service.id}
                onClick={() =>
                  set({ ...spec, highlightedServiceId: service.id })
                }
                className={`min-h-[44px] rounded-lg border px-3 text-sm font-semibold ${selectedServiceId === service.id ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 bg-white text-slate-700'}`}
              >
                Service {service.id}
              </button>
            ))}
          </div>
          <label className="flex min-w-44 flex-col gap-1 text-xs font-semibold text-slate-700">
            <span>Stop to edit</span>
            <select
              value={stopIndex}
              onChange={(event) =>
                setSelectedTimetableStop(Number(event.currentTarget.value))
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
            >
              {spec.data.stops.map((stop, index) => (
                <option key={stop} value={index}>
                  {stop}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-48 flex-col gap-1 text-xs font-semibold text-slate-700">
            <span>
              Time at {spec.data.stops[stopIndex] ?? 'selected stop'} (minutes
              after midnight)
            </span>
            <input
              type="number"
              min={previousMinute}
              max={nextMinute}
              step={1}
              value={minutes ?? ''}
              onChange={(event) => {
                if (event.currentTarget.value === '') {
                  updateSelectedTime(null);
                  return;
                }
                const next = Number(event.currentTarget.value);
                if (Number.isFinite(next)) updateSelectedTime(next);
              }}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
            />
          </label>
          <button
            type="button"
            disabled={minutes === null}
            onClick={() => updateSelectedTime(null)}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:opacity-50"
          >
            Clear stop time
          </button>
          <p className="basis-full text-xs text-slate-600">
            Times are bounded by neighbouring stops, so a service cannot run
            backwards.
          </p>
        </div>
      );
    }
    case 'rectilinear': {
      const minX = Math.min(...spec.vertices.map((point) => point.x));
      const maxX = Math.max(...spec.vertices.map((point) => point.x));
      const minY = Math.min(...spec.vertices.map((point) => point.y));
      const maxY = Math.max(...spec.vertices.map((point) => point.y));
      const width = Math.max(0.1, maxX - minX);
      const height = Math.max(0.1, maxY - minY);
      const resize = (nextWidth: number, nextHeight: number) =>
        set({
          ...spec,
          vertices: spec.vertices.map((point) => ({
            x: ((point.x - minX) / width) * nextWidth,
            y: ((point.y - minY) / height) * nextHeight,
          })),
        });
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="rectilinear"
        >
          {field('Width', width, 0.1, 40, 0.5, (value) =>
            resize(value, height),
          )}
          {field('Height', height, 0.1, 40, 0.5, (value) =>
            resize(width, value),
          )}
          <button
            type="button"
            aria-pressed={spec.gridVisible}
            onClick={() => set({ ...spec, gridVisible: !spec.gridVisible })}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
          >
            {spec.gridVisible ? 'Hide grid' : 'Show grid'}
          </button>
        </div>
      );
    }
    case 'solid':
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="solid"
        >
          {(['width', 'depth', 'height'] as const).map((dimension) =>
            field(
              `${dimension[0].toUpperCase()}${dimension.slice(1)} in cubes`,
              spec.dimensions[dimension],
              1,
              8,
              1,
              (value) =>
                set({
                  ...spec,
                  dimensions: {
                    ...spec.dimensions,
                    [dimension]: Math.round(value),
                  },
                }),
            ),
          )}
          <label className="flex min-w-40 flex-col gap-1 text-xs font-semibold text-slate-700">
            <span>View</span>
            <select
              value={spec.view}
              onChange={(event) =>
                set({
                  ...spec,
                  view: event.currentTarget.value as typeof spec.view,
                })
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
            >
              <option value="solid">Solid</option>
              <option value="net">Net</option>
              <option value="unit-cubes">Unit cubes</option>
            </select>
          </label>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Build and unfold the solid"
          >
            <button
              type="button"
              disabled={spec.dimensions.height >= 8}
              onClick={() =>
                set({
                  ...spec,
                  dimensions: {
                    ...spec.dimensions,
                    height: Math.min(8, spec.dimensions.height + 1),
                  },
                })
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add one layer of unit cubes
            </button>
            <button
              type="button"
              disabled={spec.dimensions.height <= 1}
              onClick={() =>
                set({
                  ...spec,
                  dimensions: {
                    ...spec.dimensions,
                    height: Math.max(1, spec.dimensions.height - 1),
                  },
                })
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Remove one layer of unit cubes
            </button>
            <button
              type="button"
              onClick={() => set({ ...spec, view: 'net' })}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
            >
              Unfold to net
            </button>
            <button
              type="button"
              onClick={() => set({ ...spec, view: 'solid' })}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
            >
              Fold into solid
            </button>
          </div>
          <p className="basis-full text-xs text-slate-600">
            Change the height one cube layer at a time; the volume model updates
            with the solid.
          </p>
        </div>
      );
    case 'polygon': {
      const centroid = spec.vertices.reduce(
        (sum, point) => ({
          x: sum.x + point.x / spec.vertices.length,
          y: sum.y + point.y / spec.vertices.length,
        }),
        { x: 0, y: 0 },
      );
      const size = Math.max(
        0.25,
        Math.sqrt(
          spec.vertices.reduce(
            (sum, point) =>
              sum + (point.x - centroid.x) ** 2 + (point.y - centroid.y) ** 2,
            0,
          ) / spec.vertices.length,
        ),
      );
      if (initialPolygonSize.current?.id !== spec.id) {
        initialPolygonSize.current = { id: spec.id, size };
      }
      const startingSize = initialPolygonSize.current.size;
      const minimumSize = Math.max(0.25, startingSize * 0.5);
      const maximumSize = startingSize * 1.5;
      const bounds =
        spec.viewBounds ??
        ({ minX: -40, maxX: 40, minY: -40, maxY: 40 } as const);
      const vertexIndex = Math.min(
        Math.max(0, selectedPolygonVertex),
        spec.vertices.length - 1,
      );
      const vertex = spec.vertices[vertexIndex];
      const updateVertex = (x: number, y: number) => {
        const vertices = spec.vertices.map((point, index) =>
          index === vertexIndex
            ? { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) }
            : point,
        );
        try {
          validateSimplePolygon(vertices);
          set({ ...spec, vertices });
        } catch {
          // Keep the last valid, non-crossing polygon.
        }
      };
      const rotate = (direction: 1 | -1) => {
        const vertices = spec.vertices.map((point) => {
          const x = point.x - centroid.x;
          const y = point.y - centroid.y;
          return {
            x: centroid.x + direction * -y,
            y: centroid.y + direction * x,
          };
        });
        try {
          validateSimplePolygon(vertices);
          set({ ...spec, vertices });
        } catch {
          // Keep the last valid polygon if a transform violates its geometry.
        }
      };
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="polygon"
        >
          <label className="flex min-w-40 flex-col gap-1 text-xs font-semibold text-slate-700">
            <span>Vertex to edit</span>
            <select
              value={vertexIndex}
              onChange={(event) =>
                setSelectedPolygonVertex(Number(event.currentTarget.value))
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
            >
              {spec.vertices.map((_, index) => (
                <option key={index} value={index}>
                  {spec.labels[index] ?? `Vertex ${index + 1}`}
                </option>
              ))}
            </select>
          </label>
          {field('Vertex x', vertex.x, bounds.minX, bounds.maxX, 0.25, (x) =>
            updateVertex(x, vertex.y),
          )}
          {field('Vertex y', vertex.y, bounds.minY, bounds.maxY, 0.25, (y) =>
            updateVertex(vertex.x, y),
          )}
          <ExplorationRange
            label="Resize the shape"
            value={size}
            min={minimumSize}
            max={maximumSize}
            step={Math.max(0.05, Number((startingSize / 20).toFixed(3)))}
            onValue={(nextSize) =>
              set({
                ...spec,
                vertices: spec.vertices.map((point) => ({
                  x: centroid.x + ((point.x - centroid.x) * nextSize) / size,
                  y: centroid.y + ((point.y - centroid.y) * nextSize) / size,
                })),
              })
            }
          />
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Rotate polygon"
          >
            <button
              type="button"
              onClick={() => rotate(-1)}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
            >
              Rotate 90° clockwise
            </button>
            <button
              type="button"
              onClick={() => rotate(1)}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
            >
              Rotate 90° anticlockwise
            </button>
          </div>
          <button
            type="button"
            aria-pressed={spec.showSideLengths}
            onClick={() =>
              set({ ...spec, showSideLengths: !spec.showSideLengths })
            }
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
          >
            {spec.showSideLengths ? 'Hide side lengths' : 'Show side lengths'}
          </button>
          <button
            type="button"
            aria-pressed={spec.showAngleMarks}
            onClick={() =>
              set({ ...spec, showAngleMarks: !spec.showAngleMarks })
            }
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
          >
            {spec.showAngleMarks ? 'Hide angle marks' : 'Show angle marks'}
          </button>
        </div>
      );
    }
    case 'protractor':
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="protractor"
        >
          {field(
            'Rotate the baseline (degrees)',
            spec.baseDeg,
            -360,
            360,
            1,
            (value) => set({ ...spec, baseDeg: value }),
          )}
          {field(
            'Rotate the arm (degrees)',
            spec.sweepDeg,
            0,
            360,
            1,
            (value) => set({ ...spec, sweepDeg: value }),
          )}
          <p className="pb-3 text-xs text-slate-600">
            The rays, protractor markings and angle sector update together.
          </p>
        </div>
      );
    case 'coordinates': {
      const pointIndex = Math.min(
        Math.max(0, selectedCoordinateIndex),
        Math.max(0, spec.points.length - 1),
      );
      const point = spec.points[pointIndex]?.point ?? { x: 0, y: 0 };
      const mirrorX =
        spec.mirror?.axis === 'x'
          ? spec.mirror.at
          : Math.floor((spec.xMin + spec.xMax) / 2);
      const mirrorY =
        spec.mirror?.axis === 'y'
          ? spec.mirror.at
          : Math.floor((spec.yMin + spec.yMax) / 2);
      const translateShape = (dx: number, dy: number) => {
        const points = spec.points.map((entry) => ({
          ...entry,
          point: { x: entry.point.x + dx, y: entry.point.y + dy },
        }));
        if (
          points.some(
            (entry) =>
              entry.point.x < spec.xMin ||
              entry.point.x > spec.xMax ||
              entry.point.y < spec.yMin ||
              entry.point.y > spec.yMax,
          )
        )
          return;
        set({ ...spec, points });
      };
      const canReflectVertical =
        spec.points.length > 0 &&
        spec.points.every(
          (entry) =>
            2 * mirrorX - entry.point.x >= spec.xMin &&
            2 * mirrorX - entry.point.x <= spec.xMax,
        );
      const canReflectHorizontal =
        spec.points.length > 0 &&
        spec.points.every(
          (entry) =>
            2 * mirrorY - entry.point.y >= spec.yMin &&
            2 * mirrorY - entry.point.y <= spec.yMax,
        );
      const transformButton = (
        label: string,
        onClick: () => void,
        unavailable = false,
      ) => (
        <button
          key={label}
          type="button"
          disabled={unavailable}
          onClick={onClick}
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {label}
        </button>
      );
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="coordinates"
        >
          <label className="flex min-w-40 flex-col gap-1 text-xs font-semibold text-slate-700">
            <span>Point to edit</span>
            <select
              value={pointIndex}
              onChange={(event) =>
                setSelectedCoordinateIndex(Number(event.currentTarget.value))
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
            >
              {(spec.points.length > 0
                ? spec.points
                : [{ id: 'P', point: { x: 0, y: 0 } }]
              ).map((entry, index) => (
                <option key={entry.id} value={index}>
                  {entry.id}
                </option>
              ))}
            </select>
          </label>
          {field('Point x', point.x, spec.xMin, spec.xMax, 1, (x) =>
            set({
              ...spec,
              points: spec.points.length
                ? spec.points.map((current, index) =>
                    index === pointIndex
                      ? { ...current, point: { ...point, x: Math.round(x) } }
                      : current,
                  )
                : [{ id: 'P', point: { ...point, x: Math.round(x) } }],
            }),
          )}
          {field('Point y', point.y, spec.yMin, spec.yMax, 1, (y) =>
            set({
              ...spec,
              points: spec.points.length
                ? spec.points.map((current, index) =>
                    index === pointIndex
                      ? { ...current, point: { ...point, y: Math.round(y) } }
                      : current,
                  )
                : [{ id: 'P', point: { ...point, y: Math.round(y) } }],
            }),
          )}
          {field(
            'Vertical mirror line x',
            mirrorX,
            spec.xMin,
            spec.xMax,
            1,
            (x) => set({ ...spec, mirror: { axis: 'x', at: Math.round(x) } }),
          )}
          {field(
            'Horizontal mirror line y',
            mirrorY,
            spec.yMin,
            spec.yMax,
            1,
            (y) => set({ ...spec, mirror: { axis: 'y', at: Math.round(y) } }),
          )}
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Transform coordinate shape"
          >
            {transformButton(
              'Translate left',
              () => translateShape(-1, 0),
              spec.points.length === 0 ||
                spec.points.some((entry) => entry.point.x <= spec.xMin),
            )}
            {transformButton(
              'Translate right',
              () => translateShape(1, 0),
              spec.points.length === 0 ||
                spec.points.some((entry) => entry.point.x >= spec.xMax),
            )}
            {transformButton(
              'Translate up',
              () => translateShape(0, 1),
              spec.points.length === 0 ||
                spec.points.some((entry) => entry.point.y >= spec.yMax),
            )}
            {transformButton(
              'Translate down',
              () => translateShape(0, -1),
              spec.points.length === 0 ||
                spec.points.some((entry) => entry.point.y <= spec.yMin),
            )}
            {transformButton(
              `Reflect across vertical line x = ${mirrorX}`,
              () =>
                set({
                  ...spec,
                  points: spec.points.map((entry) => ({
                    ...entry,
                    point: {
                      ...entry.point,
                      x: 2 * mirrorX - entry.point.x,
                    },
                  })),
                  mirror: { axis: 'x', at: mirrorX },
                }),
              !canReflectVertical,
            )}
            {transformButton(
              `Reflect across horizontal line y = ${mirrorY}`,
              () =>
                set({
                  ...spec,
                  points: spec.points.map((entry) => ({
                    ...entry,
                    point: {
                      ...entry.point,
                      y: 2 * mirrorY - entry.point.y,
                    },
                  })),
                  mirror: { axis: 'y', at: mirrorY },
                }),
              !canReflectHorizontal,
            )}
          </div>
          <p className="pb-3 text-xs text-slate-600">
            Drag a point or translate and reflect the shape. Moves stop at the
            labelled grid boundaries.
          </p>
        </div>
      );
    }
    case 'chart': {
      const seriesIndex = 0;
      const point = spec.series[seriesIndex]?.points[0];
      if (!point)
        return (
          <div
            className="flex flex-wrap items-center gap-3"
            data-model-controls="chart"
          >
            <button
              type="button"
              onClick={() =>
                set({
                  ...spec,
                  series:
                    spec.series.length > 0
                      ? spec.series.map((series, index) =>
                          index === 0
                            ? {
                                ...series,
                                points: [
                                  { x: spec.xDomain[0], y: spec.yDomain[0] },
                                ],
                              }
                            : series,
                        )
                      : [
                          {
                            id: 'data',
                            label: 'Data',
                            points: [
                              { x: spec.xDomain[0], y: spec.yDomain[0] },
                            ],
                          },
                        ],
                })
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
            >
              Add a data point
            </button>
            <p className="text-xs text-slate-600">
              Place a new point at the origin of the chart.
            </p>
          </div>
        );
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="chart"
        >
          {field(
            'First point x',
            point.x,
            spec.xDomain[0],
            spec.xDomain[1],
            spec.xStep,
            (x) =>
              set({
                ...spec,
                series: spec.series.map((series, index) =>
                  index !== seriesIndex
                    ? series
                    : {
                        ...series,
                        points: series.points.map((current, pointIndex) =>
                          pointIndex === 0 ? { ...current, x } : current,
                        ),
                      },
                ),
              }),
          )}
          {field(
            'First point y',
            point.y,
            spec.yDomain[0],
            spec.yDomain[1],
            spec.yStep,
            (y) =>
              set({
                ...spec,
                series: spec.series.map((series, index) =>
                  index !== seriesIndex
                    ? series
                    : {
                        ...series,
                        points: series.points.map((current, pointIndex) =>
                          pointIndex === 0 ? { ...current, y } : current,
                        ),
                      },
                ),
              }),
          )}
          <p className="pb-3 text-xs text-slate-600">
            The plotted point and connected line update as the data changes.
          </p>
        </div>
      );
    }
    case 'table': {
      const editable = spec.editableCells[0] ?? { x: 0, y: 0 };
      const cell = spec.data.cells[editable.y]?.[editable.x] ?? null;
      const updateCell = (value: number | null) => {
        const cells = spec.data.cells.map((row, rowIndex) =>
          row.map((old, columnIndex) =>
            rowIndex === editable.y && columnIndex === editable.x
              ? value === null
                ? null
                : rational(Math.max(0, Math.min(99999, Math.round(value))))
              : old,
          ),
        );
        const rowTotals = cells.map((row) =>
          row.some((value) => value === null)
            ? null
            : row.reduce<Rational>(
                (sum, value) => add(sum, value ?? rational(0)),
                rational(0),
              ),
        );
        const columnTotals = spec.data.columnLabels.map((_, columnIndex) =>
          cells.some((row) => row[columnIndex] === null)
            ? null
            : cells.reduce<Rational>(
                (sum, row) => add(sum, row[columnIndex] ?? rational(0)),
                rational(0),
              ),
        );
        set({
          ...spec,
          data: { ...spec.data, cells, rowTotals, columnTotals },
        });
      };
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="table"
        >
          <label className="flex min-w-48 flex-col gap-1 text-xs font-semibold text-slate-700">
            <span>Cell to edit</span>
            <select
              value={`${editable.x},${editable.y}`}
              onChange={(event) => {
                const [x, y] = event.currentTarget.value.split(',').map(Number);
                set({ ...spec, editableCells: [{ x, y }] });
              }}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
            >
              {spec.data.cells.flatMap((row, y) =>
                row.map((_, x) => (
                  <option key={`${x},${y}`} value={`${x},${y}`}>
                    {spec.data.rowLabels[y] ?? `Row ${y + 1}`} ·{' '}
                    {spec.data.columnLabels[x] ?? `Column ${x + 1}`}
                  </option>
                )),
              )}
            </select>
          </label>
          <label className="flex min-w-40 flex-col gap-1 text-xs font-semibold text-slate-700">
            <span>
              Row {editable.y + 1}, column {editable.x + 1}
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={99999}
              step={1}
              value={cell === null ? '' : rationalToNumber(cell)}
              onChange={(event) => {
                if (event.currentTarget.value === '') {
                  updateCell(null);
                  return;
                }
                const value = Number(event.currentTarget.value);
                if (Number.isFinite(value)) updateCell(value);
              }}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
            />
          </label>
          <button
            type="button"
            disabled={cell === null}
            onClick={() => updateCell(null)}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:opacity-50"
          >
            Leave cell blank
          </button>
          <p className="pb-3 text-xs text-slate-600">
            Edit any cell. Missing entries stay blank and incomplete totals stay
            hidden.
          </p>
        </div>
      );
    }
    case 'sequence': {
      const editableIndex = Math.max(
        0,
        spec.terms.findIndex((value) => value === null),
      );
      const current = spec.terms[editableIndex] ?? 0;
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="sequence"
        >
          {field(
            `Term ${editableIndex + 1}`,
            current,
            -999999,
            999999,
            1,
            (value) =>
              set({
                ...spec,
                terms: spec.terms.map((term, index) =>
                  index === editableIndex ? Math.round(value) : term,
                ),
              }),
          )}
          <button
            type="button"
            aria-pressed={spec.showJumps}
            onClick={() => set({ ...spec, showJumps: !spec.showJumps })}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
          >
            {spec.showJumps ? 'Hide jumps' : 'Show jumps'}
          </button>
        </div>
      );
    }
    case 'roman':
      return (
        <div
          className="flex flex-wrap items-end gap-3"
          data-model-controls="roman"
        >
          <label className="flex min-w-40 flex-col gap-1 text-xs font-semibold text-slate-700">
            <span>Roman numeral</span>
            <input
              type="text"
              value={spec.text}
              maxLength={20}
              onChange={(event) =>
                set({ ...spec, text: event.currentTarget.value.toUpperCase() })
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-mono text-slate-900"
            />
          </label>
          <p className="pb-3 text-xs text-slate-600">
            The tiles rebuild from the Roman numeral you enter.
          </p>
        </div>
      );
  }
}

export type {
  ManipulativeKind,
  ManipulativeProps,
  ManipulativeRegistry,
  ManipulativeViewport,
  SpecFor,
};

export {
  createDefaultScienceSpec,
  scienceManipulativeRegistry,
  ScienceManipulativeControls,
  ScienceManipulativeSvg,
} from './science-registry';

export type {
  ScienceManipulativeKind,
  ScienceManipulativeProps,
  ScienceManipulativeRegistry,
  ScienceManipulativeResponse,
  ScienceManipulativeSpec,
  ScienceSpecFor,
} from './science-types';
