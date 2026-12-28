import { Check } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { RECTANGLE_TARGET } from '@/content/demos/questions';
import { PLAYGROUND_ACTIVITIES } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import type { DemoState } from '@/lib/demos/demoState';
import {
  checkRectangle, clamp, convertArea, convertLength, formatNumber, rectangleArea, rectanglePerimeter,
  type LengthUnit, type RectangleHint,
} from '@/lib/demos/mathematics';
import { ActivityHeading, Button, Choice, Feedback, Reading, Slider } from '../controls';

const INFO = PLAYGROUND_ACTIVITIES.find(({ id }) => id === 'geometry')!;
const UNITS = [{ value: 'mm', label: 'mm' }, { value: 'cm', label: 'cm' }, { value: 'm', label: 'm' }] as const satisfies readonly { value: LengthUnit; label: string }[];
/* The grid is 14 by 10 squares, and each square is 1 cm. */
const GRID = { width: 14, height: 10, cell: 50 };
const STEP = 0.5;
const MIN = 0.5;
const MAX = { width: 12, height: 9 };

const CORNERS = [
  { x: 0, y: 0, name: 'Bottom left corner' },
  { x: 1, y: 0, name: 'Bottom right corner' },
  { x: 0, y: 1, name: 'Top left corner' },
  { x: 1, y: 1, name: 'Top right corner' },
] as const;

const HINTS: Record<Exclude<RectangleHint, 'done'>, string> = {
  'perimeter-low': 'The distance around the edge is too short. Make a side longer.',
  'perimeter-high': 'The distance around the edge is too long. Make a side shorter.',
  'area-low': 'The perimeter is right, but the area is too small. Make the sides closer in length.',
  'area-high': 'The perimeter is right, but the area is too big. Make one side longer and the other shorter.',
};
const snap = (value: number) => Math.round(value / STEP) * STEP;

export default function GeometryExplorer() {
  const { state, dispatch } = useDemoState();
  const { width, height, unit, challenge } = state.geometry;
  const [origin, setOrigin] = useState({ x: 1, y: 1 });
  const [dragging, setDragging] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const change = (value: Partial<DemoState['geometry']>) => dispatch({ type: 'patch', slice: 'geometry', value });

  // Keeps the rectangle on the grid whichever control changed its size.
  const left = clamp(origin.x, 0, GRID.width - width);
  const bottom = clamp(origin.y, 0, GRID.height - height);
  const area = rectangleArea(width, height);
  const perimeter = rectanglePerimeter(width, height);
  const hint = checkRectangle({ width, height }, RECTANGLE_TARGET);
  const done = challenge && hint === 'done';

  useEffect(() => {
    if (done) dispatch({ type: 'finish', demo: 'playground', cta: 'maths' });
  }, [done, dispatch]);

  /** Moves one corner to a point on the grid while the opposite corner stays still. */
  const moveCorner = (index: number, x: number, y: number) => {
    const corner = CORNERS[index];
    const fixedX = corner.x ? left : left + width;
    const fixedY = corner.y ? bottom : bottom + height;
    const reach = (at: number, fixed: number, forward: number, most: number, size: number) =>
      clamp(snap(forward ? at - fixed : fixed - at), MIN, Math.min(most, forward ? size - fixed : fixed));
    const nextWidth = reach(x, fixedX, corner.x, MAX.width, GRID.width);
    const nextHeight = reach(y, fixedY, corner.y, MAX.height, GRID.height);
    if (nextWidth === width && nextHeight === height) return;
    setOrigin({ x: corner.x ? fixedX : fixedX - nextWidth, y: corner.y ? fixedY : fixedY - nextHeight });
    change({ width: nextWidth, height: nextHeight });
  };

  const onPointerMove = (event: PointerEvent) => {
    if (dragging === null || !svg.current) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.current.getScreenCTM()!.inverse());
    moveCorner(dragging, point.x / GRID.cell, GRID.height - point.y / GRID.cell);
  };

  const onKey = (index: number) => (event: KeyboardEvent) => {
    const by = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, STEP], ArrowDown: [0, -STEP] }[event.key];
    if (!by) return;
    event.preventDefault();
    const corner = CORNERS[index];
    moveCorner(index, left + corner.x * width + by[0], bottom + corner.y * height + by[1]);
  };

  const at = (x: number, y: number) => [x * GRID.cell, (GRID.height - y) * GRID.cell] as const;
  const [rectX, rectY] = at(left, bottom + height);
  const length = (value: number) => `${formatNumber(convertLength(value, unit), 4)} ${unit}`;
  const square = (value: number) => `${formatNumber(convertArea(value, unit), 6)} ${unit}²`;
  const edgeColour = done ? '#1c7a4a' : '#d52927';

  return (
    <div className="p-4 sm:p-6">
      <ActivityHeading title={INFO.name} goal={INFO.goal}>
        <Button data-guide="challenge" look={challenge ? 'quiet' : 'accent'} onClick={() => change({ challenge: !challenge })}>{challenge ? 'Back to exploring' : 'Try a challenge'}</Button>
      </ActivityHeading>
      {challenge && (
        <p className="mt-4 rounded-xl bg-navy px-4 py-3.5 text-lg font-semibold leading-snug text-white sm:px-5">
          Can you create a rectangle with an area of 24 cm² and a perimeter of 20 cm?
        </p>
      )}
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-7 gap-y-5 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0">
          <svg
            ref={svg} viewBox={`-14 -14 ${GRID.width * GRID.cell + 28} ${GRID.height * GRID.cell + 28}`} className="w-full select-none rounded-xl bg-soft"
            role="group" aria-label={`A rectangle ${length(width)} wide and ${length(height)} high on a grid`}
            onPointerMove={onPointerMove} onPointerUp={() => setDragging(null)} onPointerCancel={() => setDragging(null)}
          >
            <path
              d={`${Array.from({ length: GRID.width + 1 }, (_, x) => `M${x * GRID.cell} 0V${GRID.height * GRID.cell}`).join('')}${Array.from({ length: GRID.height + 1 }, (_, y) => `M0 ${y * GRID.cell}H${GRID.width * GRID.cell}`).join('')}`}
              stroke="#c9d5dc" strokeWidth="1.5"
            />
            <rect x={rectX} y={rectY} width={width * GRID.cell} height={height * GRID.cell} fill={done ? '#bfe5cf' : '#fbd0ad'} />
            <path
              d={`${Array.from({ length: Math.ceil(width) - 1 }, (_, x) => `M${rectX + (x + 1) * GRID.cell} ${rectY}v${height * GRID.cell}`).join('')}${Array.from({ length: Math.ceil(height) - 1 }, (_, y) => `M${rectX} ${rectY + height * GRID.cell - (y + 1) * GRID.cell}h${width * GRID.cell}`).join('')}`}
              stroke="#01304c" strokeOpacity="0.28" strokeWidth="1.5"
            />
            <rect x={rectX} y={rectY} width={width * GRID.cell} height={height * GRID.cell} fill="none" stroke={edgeColour} strokeWidth="6" strokeLinejoin="round" />
            <g fontSize="25" fontWeight="700" fill="#01304c" textAnchor="middle" pointerEvents="none" stroke="#fff" strokeWidth="6" paintOrder="stroke" strokeLinejoin="round">
              <text x={rectX + (width * GRID.cell) / 2} y={bottom + height > GRID.height - 0.8 ? rectY + 34 : rectY - 16}>{length(width)}</text>
              <text transform={`translate(${left + width > GRID.width - 0.8 ? rectX + width * GRID.cell - 20 : rectX + width * GRID.cell + 32} ${rectY + (height * GRID.cell) / 2}) rotate(-90)`}>{length(height)}</text>
            </g>
            {CORNERS.map((corner, index) => {
              const [x, y] = at(left + corner.x * width, bottom + corner.y * height);
              return (
                <g
                  key={corner.name} data-guide="corner" transform={`translate(${x} ${y})`} tabIndex={0} role="button"
                  aria-label={`${corner.name}. Use the arrow keys to resize. Now ${length(width)} by ${length(height)}.`}
                  className={`touch-none outline-none [&:focus-visible>.ring]:opacity-100 ${dragging === index ? 'cursor-grabbing' : 'cursor-grab'}`}
                  onKeyDown={onKey(index)}
                  onPointerDown={(event) => {
                    event.preventDefault();
                    event.currentTarget.setPointerCapture(event.pointerId);
                    event.currentTarget.focus({ preventScroll: true });
                    setDragging(index);
                  }}
                >
                  <circle r="38" fill="transparent" />
                  <circle className="ring opacity-0" r="23" fill="none" stroke="#f27b1f" strokeWidth="5" />
                  <circle r="14" fill="#fff" stroke="#01304c" strokeWidth="5" />
                </g>
              );
            })}
            {done && (
              <g transform={`translate(${rectX + (width * GRID.cell) / 2} ${rectY + (height * GRID.cell) / 2})`} pointerEvents="none">
                <circle r="34" fill="#1c7a4a" />
                <path d="M-15 1L-4 12L16 -11" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </svg>
          <p className="mt-2 text-[13px] text-navy-soft">Each square is {length(1)} wide and covers {square(1)}.</p>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {([['Width', width, MAX.width, 'width'], ['Height', height, MAX.height, 'height']] as const).map(([label, value, max, key]) => (
              <label key={key} className="text-sm font-medium text-navy">
                {label} (cm)
                <input
                  type="number" inputMode="decimal" min={MIN} max={max} step={STEP} value={value}
                  onChange={(event) => {
                    const next = event.currentTarget.valueAsNumber;
                    if (Number.isFinite(next) && next >= MIN) change({ [key]: clamp(snap(next), MIN, max) });
                  }}
                  className="mt-1 h-11 w-full rounded-lg border border-navy/30 bg-white px-3 text-base font-semibold tabular-nums"
                />
              </label>
            ))}
          </div>
          <Slider guide="width" label="Width" unit="cm" value={width} min={MIN} max={MAX.width} step={STEP} onChange={(value) => change({ width: value })} />
          <Slider label="Height" unit="cm" value={height} min={MIN} max={MAX.height} step={STEP} onChange={(value) => change({ height: value })} />
          <Choice guide="unit" label="Show measurements in" options={UNITS} value={unit} onChange={(value) => change({ unit: value })} />
        </div>
        <dl className="grid gap-x-8 gap-y-3 border-t border-navy/12 pt-4 sm:grid-cols-2 lg:col-span-2" aria-live="polite">
          <Reading label="Area, the space inside" colour={done ? '#1c7a4a' : '#f27b1f'} value={square(area)} note={`${formatNumber(convertLength(width, unit), 4)} × ${formatNumber(convertLength(height, unit), 4)}`} />
          <Reading label="Perimeter, the distance around" colour={edgeColour} value={length(perimeter)} note={`2 × (${formatNumber(convertLength(width, unit), 4)} + ${formatNumber(convertLength(height, unit), 4)})`} />
        </dl>
        {challenge && (
          <div className="lg:col-span-2">
            {hint === 'done' ? (
              <Feedback tone="right"><Check size={16} aria-hidden="true" className="mr-1 inline" />{formatNumber(width)} × {formatNumber(height)} = 24 cm² and 2 × ({formatNumber(width)} + {formatNumber(height)}) = 20 cm. Both targets are met.</Feedback>
            ) : (
              <Feedback tone="hint">{HINTS[hint]}</Feedback>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
