import React, { useEffect, useRef } from 'react';
import {
  add,
  divide,
  formatRationalDisplay,
  multiply,
  rationalToNumber,
  subtract,
} from '../../lib/math/rational';
import { getColumnRegroupingSteps } from '../../lib/math/column-regrouping';
import type { ManipulativeProps } from './types';

export function ColumnCalculation({
  spec,
  idPrefix,
  viewport,
  reducedMotion,
  renderMode,
}: ManipulativeProps<'column'>) {
  const carryMotion = useRef<SVGAnimateMotionElement | null>(null);
  const opSymbol =
    spec.op === 'add'
      ? '+'
      : spec.op === 'subtract'
        ? '−'
        : spec.op === 'multiply'
          ? '×'
          : '÷';

  const formattedOperands = spec.operands.map((r) => formatRationalDisplay(r));
  const regroupingSteps = getColumnRegroupingSteps(spec.op, spec.operands);
  const visibleRegroupingSteps =
    spec.mode === 'explore'
      ? regroupingSteps.slice(0, spec.visibleStep)
      : spec.showAnswer
        ? regroupingSteps
        : [];
  useEffect(() => {
    if (
      spec.mode === 'explore' &&
      renderMode === 'live' &&
      !reducedMotion &&
      visibleRegroupingSteps.length > 0
    ) {
      carryMotion.current?.beginElement();
    }
  }, [
    reducedMotion,
    renderMode,
    spec.mode,
    spec.visibleStep,
    visibleRegroupingSteps.length,
  ]);
  const result = (() => {
    if (spec.operands.length === 0) return null;
    if (spec.op === 'add') {
      return spec.operands.reduce((acc, v) => add(acc, v), { n: 0, d: 1 });
    }
    if (spec.op === 'subtract' && spec.operands.length >= 2) {
      return subtract(spec.operands[0], spec.operands[1]);
    }
    if (spec.op === 'multiply' && spec.operands.length >= 2) {
      return multiply(spec.operands[0], spec.operands[1]);
    }
    if (spec.op === 'divide' && spec.operands.length >= 2) {
      if (spec.operands[1].n === 0) return null;
      return divide(spec.operands[0], spec.operands[1]);
    }
    return null;
  })();

  const maxChars = Math.max(
    ...formattedOperands.map((s) => s.length),
    result ? formatRationalDisplay(result).length : 1,
    4,
  );
  const cellW = Math.min(44, (viewport.width * 0.55) / (maxChars + 2));
  const rightX = viewport.x + viewport.width * 0.62;
  const startY = viewport.y + 100;
  const rowH = 52;

  // Partial products for 2-digit whole multiplication
  const partialRows: string[] = [];
  if (
    spec.op === 'multiply' &&
    spec.operands.length === 2 &&
    spec.operands[0].d === 1 &&
    spec.operands[1].d === 1 &&
    Math.abs(spec.operands[1].n) >= 10
  ) {
    const a = spec.operands[0].n;
    const b = spec.operands[1].n;
    const ones = b % 10;
    const tens = Math.floor(b / 10) * 10;
    partialRows.push(`${a * ones}  (${a} × ${ones})`);
    partialRows.push(`${a * tens}  (${a} × ${tens})`);
  }

  // Short division summary
  const divSummary =
    spec.op === 'divide' &&
    spec.operands.length === 2 &&
    spec.operands[0].d === 1 &&
    spec.operands[1].d === 1 &&
    spec.operands[1].n > 0
      ? (() => {
          const dvd = spec.operands[0].n;
          const dvs = spec.operands[1].n;
          const q = Math.floor(dvd / dvs);
          const r = dvd % dvs;
          return `${dvd} = ${dvs} × ${q} + ${r}`;
        })()
      : null;

  return (
    <g data-manipulative="column">
      <title id={`${idPrefix}-col-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-col-desc`}>{spec.instructions}</desc>
      <text
        x={viewport.x + 24}
        y={viewport.y + 34}
        fill="#2B2E44"
        fontSize={22}
        fontWeight={700}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {spec.label}
      </text>
      <rect
        x={viewport.x + 80}
        y={startY - 36}
        width={viewport.width - 160}
        height={viewport.height - 130}
        rx={16}
        fill="#FFFFFF"
        stroke="#E0D9C3"
        strokeWidth={2}
      />

      {spec.op === 'divide' && spec.operands.length === 2 ? (
        <g>
          <text
            x={viewport.x + 220}
            y={startY + 70}
            textAnchor="end"
            fill="#2B2E44"
            fontSize={36}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', monospace"
          >
            {formattedOperands[1]}
          </text>
          <path
            d={`M ${viewport.x + 236} ${startY + 80} L ${viewport.x + 236} ${startY + 32} L ${viewport.x + 480} ${startY + 32}`}
            fill="none"
            stroke="#2B2E44"
            strokeWidth={3}
          />
          <text
            x={viewport.x + 252}
            y={startY + 70}
            fill="#2B2E44"
            fontSize={36}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', monospace"
          >
            {formattedOperands[0]}
          </text>
          {spec.showAnswer && divSummary && (
            <text
              x={viewport.x + 252}
              y={startY + 130}
              fill="#245570"
              fontSize={24}
              fontWeight={700}
              fontFamily="'IBM Plex Mono', monospace"
            >
              {divSummary}
            </text>
          )}
        </g>
      ) : (
        <g>
          {formattedOperands.map((str, rowIdx) => {
            const y = startY + 36 + rowIdx * rowH;
            const chars = str.split('');
            return (
              <g key={rowIdx}>
                {rowIdx === formattedOperands.length - 1 && (
                  <text
                    x={rightX - (maxChars + 1) * cellW}
                    y={y}
                    fill="#245570"
                    fontSize={32}
                    fontWeight={700}
                    fontFamily="'IBM Plex Mono', monospace"
                  >
                    {opSymbol}
                  </text>
                )}
                {chars.map((ch, ci) => {
                  const posFromRight = chars.length - 1 - ci;
                  const x = rightX - posFromRight * cellW;
                  return (
                    <text
                      key={ci}
                      x={x}
                      y={y}
                      textAnchor="middle"
                      fill="#2B2E44"
                      fontSize={34}
                      fontWeight={700}
                      fontFamily="'IBM Plex Mono', monospace"
                    >
                      {ch}
                    </text>
                  );
                })}
              </g>
            );
          })}
          {visibleRegroupingSteps.length > 0 && (
            <g aria-label="Regrouping changes">
              {(() => {
                const lastStep = visibleRegroupingSteps.at(-1);
                if (lastStep?.kind === 'borrow' && lastStep.adjustedDigits) {
                  return (
                    <g>
                      <text
                        x={rightX - (maxChars + 1) * cellW}
                        y={startY + 14}
                        fill="#003049"
                        fontSize={12}
                        fontWeight={700}
                        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                      >
                        After exchange
                      </text>
                      {lastStep.adjustedDigits.map((digit, exponent) => (
                        <text
                          key={exponent}
                          x={rightX - exponent * cellW}
                          y={startY + 14}
                          textAnchor="middle"
                          fill="#003049"
                          fontSize={18}
                          fontWeight={800}
                          fontFamily="'IBM Plex Mono', monospace"
                        >
                          {digit}
                        </text>
                      ))}
                    </g>
                  );
                }
                const latestCarryByPlace = new Map<number, number>();
                for (const step of visibleRegroupingSteps) {
                  if (step.kind === 'carry')
                    latestCarryByPlace.set(step.targetExponent, step.value);
                }
                return Array.from(latestCarryByPlace, ([exponent, value]) => (
                  <text
                    key={exponent}
                    x={rightX - exponent * cellW}
                    y={startY + 14}
                    textAnchor="middle"
                    fill="#003049"
                    fontSize={16}
                    fontWeight={800}
                    fontFamily="'IBM Plex Mono', monospace"
                  >
                    ↑{value}
                  </text>
                ));
              })()}
              {spec.mode === 'explore' &&
                renderMode === 'live' &&
                !reducedMotion &&
                (() => {
                  const step = visibleRegroupingSteps.at(-1);
                  if (!step) return null;
                  const sourceExponent =
                    step.kind === 'carry'
                      ? step.targetExponent - 1
                      : step.targetExponent + 1;
                  const sourceX = rightX - sourceExponent * cellW;
                  const targetX = rightX - step.targetExponent * cellW;
                  return (
                    <g
                      key={`${spec.visibleStep}-${step.kind}`}
                      pointerEvents="none"
                    >
                      <circle
                        cx={sourceX}
                        cy={startY + 48}
                        r={14}
                        fill="#FEF3C7"
                        stroke="#D97706"
                        strokeWidth={2}
                      />
                      <text
                        x={sourceX}
                        y={startY + 53}
                        textAnchor="middle"
                        fill="#92400E"
                        fontSize={14}
                        fontWeight={800}
                        fontFamily="'IBM Plex Mono', monospace"
                      >
                        {step.kind === 'carry' ? step.value : '1'}
                        <animateMotion
                          ref={carryMotion}
                          begin="indefinite"
                          path={`M 0 0 L ${targetX - sourceX} 0`}
                          dur="520ms"
                          fill="freeze"
                        />
                      </text>
                      {step.kind === 'borrow' && (
                        <text
                          x={targetX}
                          y={startY + 72}
                          textAnchor="middle"
                          fill="#003049"
                          fontSize={13}
                          fontWeight={800}
                          fontFamily="'IBM Plex Mono', monospace"
                        >
                          +10 units
                        </text>
                      )}
                    </g>
                  );
                })()}
            </g>
          )}
          <line
            x1={rightX - (maxChars + 1.5) * cellW}
            y1={startY + 16 + formattedOperands.length * rowH}
            x2={rightX + cellW * 0.6}
            y2={startY + 16 + formattedOperands.length * rowH}
            stroke="#2B2E44"
            strokeWidth={3}
          />
          {spec.showAnswer &&
            partialRows.map((pRow, pi) => (
              <text
                key={pi}
                x={rightX + cellW * 0.3}
                y={startY + 60 + (formattedOperands.length + pi) * rowH}
                textAnchor="end"
                fill="#5C5668"
                fontSize={24}
                fontWeight={600}
                fontFamily="'IBM Plex Mono', monospace"
              >
                {pRow}
              </text>
            ))}
          {spec.showAnswer && result && (
            <text
              x={rightX + cellW * 0.3}
              y={
                startY +
                60 +
                (formattedOperands.length + partialRows.length) * rowH
              }
              textAnchor="end"
              fill="#245570"
              fontSize={36}
              fontWeight={800}
              fontFamily="'IBM Plex Mono', monospace"
            >
              {rationalToNumber(result) === Math.floor(rationalToNumber(result))
                ? formatRationalDisplay(result)
                : formatRationalDisplay(result)}
            </text>
          )}
        </g>
      )}
    </g>
  );
}
