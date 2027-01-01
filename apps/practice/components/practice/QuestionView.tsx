'use client';

import React, { useEffect, useRef, useState } from 'react';
import type {
  AnswerValue,
  InteractiveManipulativeSpec,
  QuestionItem,
  Rational,
} from '@/lib/curriculum/types';
import {
  ManipulativeExplorerControls,
  ManipulativeControls,
  ManipulativeSvg,
} from '@/components/manipulatives/registry';
import { createStimulusForProblem } from '@/lib/practice/stimulus';
import { parseResponse } from '@/lib/practice/parse-response';
import { manipulativeAnswerToDraft } from '@/lib/practice/manipulative-response';
import {
  add,
  divide,
  formatRationalDisplay,
  multiply,
  rational,
  rationalToNumber,
  subtract,
} from '@/lib/math/rational';
import { classifyAngle } from '@/lib/math/angles';
import { formatTime24h } from '@/lib/math/measurement';

function formatRational(r: Rational): string {
  return formatRationalDisplay(r);
}

function summarizeExploration(spec: InteractiveManipulativeSpec): string {
  const measure = (value: Rational) => `${formatRational(value)}`;
  switch (spec.kind) {
    case 'place-value':
      return `Represented value: ${measure(spec.value)}.`;
    case 'number-line': {
      const values = spec.points.map((point) => rationalToNumber(point.value));
      const jump =
        values.length > 1
          ? `; jump ${Number((values[1] - values[0]).toFixed(3))}`
          : '';
      return `Number line points: ${spec.points.map((point) => `${point.label || point.id} = ${measure(point.value)}`).join(', ') || 'none placed'}${jump}.`;
    }
    case 'base-ten':
      return `Total value remains ${spec.value.toLocaleString('en-GB')} after ${spec.regroupedPowers.length} exchange${spec.regroupedPowers.length === 1 ? '' : 's'}.`;
    case 'column': {
      if (spec.operands.length < 2)
        return 'Add at least two numbers to calculate a result.';
      const result =
        spec.op === 'add'
          ? spec.operands.reduce((sum, value) => add(sum, value), rational(0))
          : spec.op === 'subtract'
            ? subtract(spec.operands[0], spec.operands[1])
            : spec.op === 'multiply'
              ? multiply(spec.operands[0], spec.operands[1])
              : spec.operands[1].n === 0
                ? null
                : divide(spec.operands[0], spec.operands[1]);
      return result
        ? `Calculated result: ${measure(result)}.`
        : 'Division by zero has no defined result.';
    }
    case 'arrays':
      return `${spec.rows} × ${spec.columns} = ${spec.rows * spec.columns}; with ${spec.remainder} leftover, total ${spec.rows * spec.columns + spec.remainder}.`;
    case 'factor-grid':
      return `Grid shows 1 to ${spec.max}; selected numbers: ${spec.selected.join(', ') || 'none'}.`;
    case 'fraction-bars':
      return `Shaded amounts: ${spec.bars.map((bar) => `${bar.id} ${measure(bar.value)}`).join('; ')}.`;
    case 'hundred-grid':
      return `${spec.shaded.length} of 100 squares are shaded: ${spec.shaded.length}%.`;
    case 'measurement':
      return `Scale reading ${measure(spec.value)} ${spec.unit}; measured length ${measure(subtract(spec.value, spec.start))} ${spec.unit}.`;
    case 'money': {
      const total = spec.pricesMinor.reduce(
        (sum, price, index) => sum + price * (spec.quantities[index] ?? 0),
        0,
      );
      return `Items: ${spec.pricesMinor.map((price, index) => `QAR ${(price / 100).toFixed(2)} × ${spec.quantities[index] ?? 0}`).join(', ')}; total QAR ${(total / 100).toFixed(2)}; change QAR ${((spec.tenderMinor - total) / 100).toFixed(2)}.`;
    }
    case 'clock':
      return `Clock time: ${formatTime24h(spec.totalMinutes)} (${spec.totalMinutes} minutes after midnight).`;
    case 'timetable': {
      const serviceId = spec.highlightedServiceId ?? spec.data.services[0]?.id;
      const service = spec.data.services.find((item) => item.id === serviceId);
      const times =
        service?.minutes
          .map((minute, index) =>
            minute === null ? null : { minute, stop: spec.data.stops[index] },
          )
          .filter(
            (item): item is { minute: number; stop: string } => item !== null,
          ) ?? [];
      return service && times.length > 1
        ? `Service ${service.id}: ${times[0].stop} ${formatTime24h(times[0].minute)} to ${times.at(-1)!.stop} ${formatTime24h(times.at(-1)!.minute)}; ${times.at(-1)!.minute - times[0].minute} minutes.`
        : `Service ${service?.id ?? 'not selected'} has ${times.length} scheduled stop${times.length === 1 ? '' : 's'}.`;
    }
    case 'rectilinear': {
      let twiceArea = 0;
      let perimeter = 0;
      spec.vertices.forEach((point, index) => {
        const next = spec.vertices[(index + 1) % spec.vertices.length];
        twiceArea += point.x * next.y - next.x * point.y;
        perimeter += Math.hypot(next.x - point.x, next.y - point.y);
      });
      return `Perimeter ${Number(perimeter.toFixed(2))} ${spec.unit}; area ${Number((Math.abs(twiceArea) / 2).toFixed(2))} ${spec.unit === 'm' ? 'm²' : 'cm²'}.`;
    }
    case 'solid':
      return `${spec.dimensions.width} × ${spec.dimensions.depth} × ${spec.dimensions.height} = ${spec.dimensions.width * spec.dimensions.depth * spec.dimensions.height} unit cubes.`;
    case 'polygon': {
      const perimeter = spec.vertices.reduce((sum, point, index) => {
        const next = spec.vertices[(index + 1) % spec.vertices.length];
        return sum + Math.hypot(next.x - point.x, next.y - point.y);
      }, 0);
      return `${spec.vertices.length}-sided polygon; perimeter ${Number(perimeter.toFixed(2))} units.`;
    }
    case 'protractor':
      return `Baseline ${spec.baseDeg}°; sweep ${spec.sweepDeg}° is a ${classifyAngle(spec.sweepDeg).name.toLowerCase()}.`;
    case 'coordinates':
      return `Points: ${spec.points.map((point) => `${point.id} (${point.point.x}, ${point.point.y})`).join('; ') || 'none plotted'}.`;
    case 'chart': {
      const series = spec.series.map(
        (item) =>
          `${item.label}: ${item.points.map((point) => `(${point.x}, ${point.y})`).join(' ')}`,
      );
      return `Plotted values: ${series.join('; ') || 'no points yet'}.`;
    }
    case 'table': {
      const completeRows = spec.data.cells.map((row) =>
        row.every((cell) => cell !== null),
      );
      const completeCount = spec.data.cells
        .flat()
        .filter((cell) => cell !== null).length;
      const total = spec.data.cells
        .flat()
        .reduce<Rational>(
          (sum, cell) => (cell !== null ? add(sum, cell) : sum),
          rational(0),
        );
      return `Table: ${completeCount} values present; ${completeRows.filter(Boolean).length} complete rows; known total ${measure(total)}.`;
    }
    case 'sequence':
      return `Sequence: ${spec.terms.map((term) => (term === null ? '□' : term)).join(', ')}.`;
    case 'roman':
      return `Roman numeral: ${spec.text || 'empty'}.`;
  }
}

function withPolygonViewBounds(
  spec: InteractiveManipulativeSpec,
): InteractiveManipulativeSpec {
  if (spec.kind !== 'polygon' || spec.viewBounds) return spec;
  const minX = Math.min(...spec.vertices.map((point) => point.x));
  const maxX = Math.max(...spec.vertices.map((point) => point.x));
  const minY = Math.min(...spec.vertices.map((point) => point.y));
  const maxY = Math.max(...spec.vertices.map((point) => point.y));
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  return {
    ...spec,
    viewBounds: {
      minX: minX - spanX * 0.5,
      maxX: maxX + spanX * 0.5,
      minY: minY - spanY * 0.5,
      maxY: maxY + spanY * 0.5,
    },
  };
}

export function serializeAnswerValue(val: AnswerValue): string {
  switch (val.kind) {
    case 'rational':
      return `${formatRational(val.value)}${val.unit && val.unit !== 'none' ? ` ${val.unit}` : ''}`;
    case 'text':
      return val.value;
    case 'relation':
      return val.value;
    case 'boolean':
      return val.value ? 'true' : 'false';
    case 'angle':
      return `${val.degrees}`;
    case 'list':
      return val.values.map(formatRational).join(', ');
    case 'pairs':
      return val.values
        .map(([a, b]) => `(${formatRational(a)}, ${formatRational(b)})`)
        .join(', ');
    case 'tuple':
      return val.values.map(serializeAnswerValue).join(', ');
    case 'points':
      return val.values.map((p) => `(${p.x}, ${p.y})`).join(', ');
    case 'choice':
      return val.ids.join(', ');
    case 'table':
      return JSON.stringify(val.cells.map((row) => row.map(formatRational)));
  }
}

export interface QuestionViewProps {
  question: QuestionItem;
  rawDraft: string;
  onChangeDraft: (nextRaw: string) => void;
  onExplorationChange?: (exploring: boolean) => void;
  allowExploration?: boolean;
  disabled: boolean;
  idPrefix: string;
  reducedMotion?: boolean;
  answerActions?: React.ReactNode;
  onSubmitEnter?: () => void;
}

export function QuestionView({
  question,
  rawDraft,
  onChangeDraft,
  onExplorationChange,
  allowExploration = true,
  disabled,
  idPrefix,
  reducedMotion = false,
  onSubmitEnter,
  answerActions,
}: QuestionViewProps) {
  const initialSpec = withPolygonViewBounds(
    question.stimulus ??
      createStimulusForProblem(question.model, `prac-${question.id}-model`),
  );
  const [localSpec, setLocalSpec] =
    useState<InteractiveManipulativeSpec | null>(initialSpec);
  const [exploring, setExploring] = useState(false);
  const [undoDrafts, setUndoDrafts] = useState<string[]>([]);
  const [undoSpecs, setUndoSpecs] = useState<InteractiveManipulativeSpec[]>([]);
  const latestDraft = useRef(rawDraft);
  const rawDraftRef = useRef(rawDraft);
  const latestSpec = useRef<InteractiveManipulativeSpec | null>(initialSpec);
  rawDraftRef.current = rawDraft;

  useEffect(() => {
    const next = withPolygonViewBounds(
      question.stimulus ??
        createStimulusForProblem(question.model, `prac-${question.id}-model`),
    );
    setLocalSpec(next);
    latestSpec.current = next;
    setExploring(false);
    onExplorationChange?.(false);
    setUndoDrafts([]);
    setUndoSpecs([]);
    latestDraft.current = rawDraftRef.current;
  }, [question.id, question.model, question.stimulus, onExplorationChange]);

  useEffect(() => {
    if (latestDraft.current !== rawDraft) {
      setUndoDrafts((current) => [...current, latestDraft.current].slice(-12));
      latestDraft.current = rawDraft;
    }
  }, [rawDraft]);

  const handleManipulativeChange = (val: AnswerValue) => {
    onChangeDraft(manipulativeAnswerToDraft(question, val));
  };

  const parsedDraft = rawDraft.trim()
    ? parseResponse(rawDraft, question)
    : null;
  const response = parsedDraft?.error === null ? parsedDraft.value : null;
  const manipulativeResponse = (() => {
    if (
      response?.kind === 'choice' &&
      question.model.solver === 'prime' &&
      response.ids.length === 1
    ) {
      return {
        kind: 'list' as const,
        values: [rational(question.model.args.value)],
        ordered: true,
      };
    }
    if (
      response?.kind === 'tuple' &&
      question.model.solver === 'coordinates' &&
      question.model.args.query === 'read' &&
      response.values.length === 2 &&
      response.values[0].kind === 'rational' &&
      response.values[1].kind === 'rational'
    ) {
      return {
        kind: 'points' as const,
        values: [
          {
            x: response.values[0].value.n / response.values[0].value.d,
            y: response.values[1].value.n / response.values[1].value.d,
          },
        ],
        ordered: true,
      };
    }
    if (
      response?.kind !== 'choice' ||
      question.model.solver !== 'angle' ||
      response.ids.length !== 1
    ) {
      return response;
    }
    const selected = question.choices.find(
      (choice) => choice.id === response.ids[0],
    )?.mathematicalValue;
    if (selected?.kind !== 'text') return response;
    const degrees: Readonly<Record<string, number>> = {
      zero: 0,
      acute: 45,
      right: 90,
      obtuse: 135,
      straight: 180,
      reflex: 225,
      'full-turn': 360,
    };
    const degreesForChoice = degrees[selected.value.toLowerCase()];
    return degreesForChoice === undefined
      ? response
      : { kind: 'angle' as const, degrees: degreesForChoice };
  })();

  const handleSpecChange = (next: InteractiveManipulativeSpec) => {
    const previous = latestSpec.current;
    if (exploring && previous && previous !== next) {
      setUndoSpecs((current) => [...current, previous].slice(-12));
    }
    const prepared = withPolygonViewBounds(next);
    latestSpec.current = prepared;
    setLocalSpec(prepared);
  };

  const setExplorationMode = (next: boolean) => {
    setExploring(next);
    onExplorationChange?.(next);
    setUndoSpecs([]);
    setLocalSpec((current) => {
      if (!current) return current;
      const original = withPolygonViewBounds(
        question.stimulus ??
          createStimulusForProblem(question.model, `prac-${question.id}-model`),
      );
      const updated: InteractiveManipulativeSpec = next
        ? { ...current, mode: 'explore', showAnswer: true }
        : { ...original, mode: 'guided', showAnswer: false };
      latestSpec.current = updated;
      return updated;
    });
  };

  const resetActivity = () => {
    const original = withPolygonViewBounds(
      question.stimulus ??
        createStimulusForProblem(question.model, `prac-${question.id}-model`),
    );
    const updated: InteractiveManipulativeSpec = {
      ...original,
      mode: exploring ? 'explore' : 'guided',
      showAnswer: false,
    };
    latestSpec.current = updated;
    setLocalSpec(updated);
    setUndoDrafts([]);
    setUndoSpecs([]);
    latestDraft.current = '';
    onChangeDraft('');
  };

  const undoAnswer = () => {
    const previous = undoDrafts.at(-1);
    if (previous === undefined) return;
    setUndoDrafts((current) => current.slice(0, -1));
    latestDraft.current = previous;
    onChangeDraft(previous);
  };

  const undoModel = () => {
    const previous = undoSpecs.at(-1);
    if (!previous) return;
    latestSpec.current = previous;
    setLocalSpec(previous);
    setUndoSpecs((current) => current.slice(0, -1));
  };

  const renderInput = () => {
    if (question.answerKind === 'choice' && question.choices.length > 0) {
      return (
        <div
          role="radiogroup"
          aria-label="Answer choices"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {question.choices.map((ch) => {
            const selected = rawDraft === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => onChangeDraft(ch.id)}
                className={`min-h-[44px] text-left px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed ${
                  selected
                    ? 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                }`}
              >
                {ch.label}
              </button>
            );
          })}
        </div>
      );
    }

    if (question.answerKind === 'relation') {
      return (
        <div
          role="radiogroup"
          aria-label="Comparison relation"
          className="flex gap-2"
        >
          {(['<', '=', '>'] as const).map((sym) => {
            const selected = rawDraft.trim() === sym;
            return (
              <button
                key={sym}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => onChangeDraft(sym)}
                className={`min-h-[44px] min-w-[56px] px-4 py-2 rounded-xl border text-base font-bold font-mono cursor-pointer ${
                  selected
                    ? 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                }`}
              >
                {sym}
              </button>
            );
          })}
        </div>
      );
    }

    if (question.answerKind === 'boolean') {
      return (
        <div
          role="radiogroup"
          aria-label="True or False"
          className="flex gap-2"
        >
          {[
            { id: 'true', label: 'True' },
            { id: 'false', label: 'False' },
          ].map((opt) => {
            const selected = rawDraft.trim().toLowerCase() === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => onChangeDraft(opt.id)}
                className={`min-h-[44px] px-5 py-2 rounded-xl border text-sm font-semibold cursor-pointer ${
                  selected
                    ? 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      );
    }

    if (
      (question.expected.kind === 'points' &&
        question.expected.values.length === 1) ||
      (question.expected.kind === 'tuple' &&
        question.expected.values.length === 2 &&
        question.model.solver === 'coordinates' &&
        question.model.args.query === 'read')
    ) {
      const match = rawDraft.match(
        /^\s*\(?\s*([^,\s)]*)\s*,\s*([^,\s)]*)\s*\)?\s*$/,
      );
      const xVal = match ? match[1] : '';
      const yVal = match ? match[2] : '';
      const updateXY = (nx: string, ny: string) => {
        onChangeDraft(
          question.expected.kind === 'points'
            ? `(${nx}, ${ny})`
            : `${nx}, ${ny}`,
        );
      };
      return (
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
            <span>x =</span>
            <input
              type="text"
              inputMode="numeric"
              disabled={disabled}
              value={xVal}
              onChange={(e) => updateXY(e.target.value, yVal)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSubmitEnter) onSubmitEnter();
              }}
              placeholder="0"
              className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>
          <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
            <span>y =</span>
            <input
              type="text"
              inputMode="numeric"
              disabled={disabled}
              value={yVal}
              onChange={(e) => updateXY(xVal, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSubmitEnter) onSubmitEnter();
              }}
              placeholder="0"
              className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>
        </div>
      );
    }

    if (question.expected.kind === 'tuple') {
      const count = question.expected.values.length;
      const tokens =
        rawDraft.includes(':') &&
        count === 2 &&
        question.model.solver === 'time'
          ? rawDraft.split(':')
          : rawDraft.split(',');
      const updateSlot = (idx: number, nextPart: string) => {
        const next = Array.from({ length: count }, (_, i) =>
          i === idx ? nextPart.trim() : (tokens[i] ?? '').trim(),
        );
        onChangeDraft(next.join(', '));
      };
      return (
        <div className="flex flex-wrap items-center gap-3">
          {Array.from({ length: count }, (_, idx) => (
            <label
              key={idx}
              className="flex flex-col gap-1 text-xs font-medium text-slate-600"
            >
              <span>Part {idx + 1}</span>
              <input
                type="text"
                disabled={disabled}
                value={(tokens[idx] ?? '').trim()}
                onChange={(e) => updateSlot(idx, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && onSubmitEnter) onSubmitEnter();
                }}
                className="w-36 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </label>
          ))}
        </div>
      );
    }

    if (question.expected.kind === 'table') {
      const rows = question.expected.cells.length;
      const cols = question.expected.cells[0]?.length ?? 1;
      let matrix: string[][] = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => ''),
      );
      try {
        const parsed = JSON.parse(rawDraft);
        if (Array.isArray(parsed)) {
          matrix = Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) =>
              parsed[r]?.[c] !== undefined ? String(parsed[r][c]) : '',
            ),
          );
        }
      } catch {
        // leave blank editable grid
      }
      const updateCell = (r: number, c: number, val: string) => {
        const next = matrix.map((row, ri) =>
          row.map((cell, ci) => (ri === r && ci === c ? val : cell)),
        );
        onChangeDraft(JSON.stringify(next));
      };
      return (
        <div className="overflow-x-auto">
          <table className="border-collapse border border-slate-300 text-xs">
            <tbody>
              {matrix.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="border border-slate-300 p-1">
                      <input
                        type="text"
                        aria-label={`Table row ${ri + 1} column ${ci + 1}`}
                        disabled={disabled}
                        value={cell}
                        onChange={(e) =>
                          updateCell(ri, cIdxOrVal(ci), e.target.value)
                        }
                        className="w-16 rounded px-2 py-1 text-center text-sm text-slate-900"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    const unit = question.grading.requiredUnit;
    const unitBadge =
      unit && unit !== 'none'
        ? unit === 'degree'
          ? '°'
          : unit === 'percent'
            ? '%'
            : unit
        : null;

    return (
      <div className="flex items-center gap-2 max-w-md">
        <input
          type="text"
          aria-label="Your answer"
          disabled={disabled}
          value={rawDraft}
          onChange={(e) => onChangeDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onSubmitEnter) onSubmitEnter();
          }}
          placeholder={
            question.answerKind === 'list'
              ? 'e.g. 1, 2, 3, 6'
              : question.answerKind === 'pairs'
                ? 'e.g. (1, 12), (2, 6)'
                : 'Type your answer...'
          }
          className="flex-1 min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white"
        />
        {unitBadge && (
          <span className="px-2.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-mono font-semibold text-slate-700">
            {unitBadge}
          </span>
        )}
      </div>
    );
  };

  return (
    <div
      className="study-question-layout study-essential-controls"
      data-workspace={Boolean(localSpec)}
    >
      <p className="study-stage-question font-semibold text-slate-950">
        {question.prompt}
      </p>

      {localSpec && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {allowExploration && (
              <div
                className="inline-flex rounded-xl border border-slate-200 bg-white p-1"
                role="group"
                aria-label="Practice activity mode"
              >
                <button
                  type="button"
                  aria-pressed={!exploring}
                  onClick={() => setExplorationMode(false)}
                  className={`min-h-[40px] rounded-md px-3 text-sm font-semibold ${!exploring ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'}`}
                >
                  Answer
                </button>
                <button
                  type="button"
                  aria-pressed={exploring}
                  onClick={() => setExplorationMode(true)}
                  className={`min-h-[40px] rounded-md px-3 text-sm font-semibold ${exploring ? 'bg-sky-50 text-brand-accent ring-1 ring-brand-accent' : 'text-slate-700 hover:bg-slate-50'}`}
                >
                  Explore model
                </button>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {!exploring && (
                <button
                  type="button"
                  disabled={disabled || undoDrafts.length === 0}
                  onClick={undoAnswer}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:opacity-50"
                >
                  Undo answer
                </button>
              )}
              {exploring && (
                <button
                  type="button"
                  disabled={disabled || undoSpecs.length === 0}
                  onClick={undoModel}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:opacity-50"
                >
                  Undo model
                </button>
              )}
              <button
                type="button"
                disabled={disabled}
                onClick={resetActivity}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
              >
                Reset activity
              </button>
            </div>
          </div>
          <p className="text-xs text-slate-600" aria-live="polite">
            {exploring
              ? 'Exploration mode: change the model and watch its mathematical value update. Your answer is not graded until you switch back to Answer.'
              : allowExploration
                ? 'Answer mode: use the diagram or answer controls, then check your answer.'
                : 'Use the model or the answer field to record your response.'}
          </p>
          <svg
            viewBox="0 0 1280 720"
            className="w-full max-w-2xl h-auto mx-auto block"
            role="img"
            aria-label={localSpec.label}
          >
            <ManipulativeSvg
              spec={localSpec}
              response={manipulativeResponse}
              onChange={handleManipulativeChange}
              onSpecChange={handleSpecChange}
              disabled={disabled}
              idPrefix={idPrefix}
              reducedMotion={reducedMotion}
              renderMode="live"
            />
          </svg>
          {exploring && (
            <p
              data-testid="exploration-result"
              aria-live="polite"
              className="mx-auto max-w-2xl rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm font-semibold text-sky-950"
            >
              {summarizeExploration(localSpec)}
            </p>
          )}
          <div className="border-t border-slate-200 pt-2.5">
            {exploring ? (
              <ManipulativeExplorerControls
                spec={localSpec}
                onSpecChange={handleSpecChange}
              />
            ) : (
              <ManipulativeControls
                spec={localSpec}
                response={manipulativeResponse}
                onChange={handleManipulativeChange}
                onSpecChange={handleSpecChange}
                disabled={disabled}
              />
            )}
          </div>
        </div>
      )}

      <div
        className={
          localSpec
            ? 'space-y-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4'
            : undefined
        }
      >
        {renderInput()}
        {answerActions}
      </div>
    </div>
  );
}

function cIdxOrVal(n: number): number {
  return n;
}
