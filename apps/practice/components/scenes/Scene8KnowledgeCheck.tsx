import React from 'react';
import {
  describeAngleArc,
  describeAngleSector,
  easeInOutCubic,
  polarToCartesian,
  segmentProgress,
} from '@/lib/angles-math';
import { QUIZ_QUESTIONS } from '@/lib/lesson-timeline';
import { ProtractorSVG } from '@/components/geometry/ProtractorSVG';
import { wrapSvgLines } from './svg-text';
import {
  AngleRaySVG,
  PencilSVG,
  VertexDotSVG,
} from '@/components/geometry/DrawingToolsSVG';

interface SceneProps {
  globalTime: number; // 314 .. 368s
  selectedAnswers: Record<number, string>;
  onSelectAnswer?: (questionId: number, option: string) => void;
  revealedQuestionIds?: ReadonlySet<number>;
}

export function Scene8KnowledgeCheck({
  globalTime,
  selectedAnswers,
  onSelectAnswer,
  revealedQuestionIds,
}: SceneProps) {
  const q =
    QUIZ_QUESTIONS.find(
      (item) => globalTime >= item.startSec && globalTime < item.endSec,
    ) ?? QUIZ_QUESTIONS[QUIZ_QUESTIONS.length - 1];

  const userChoice = selectedAnswers[q.id];
  const isRevealed =
    Boolean(userChoice) || Boolean(revealedQuestionIds?.has(q.id));
  const thinkRemaining = Math.max(0, Math.ceil(q.revealSec - globalTime));
  const thinkProgress = segmentProgress(globalTime, q.startSec, q.revealSec);

  const cx = 365;
  const cy = 445;

  return (
    <g>
      {/* Left Illustrated Geometry Card */}
      <rect
        x={64}
        y={108}
        width={616}
        height={476}
        rx={18}
        fill="#FFFFFF"
        stroke="#E0D9C3"
        strokeWidth={1.8}
      />

      <text
        x={92}
        y={146}
        fill="#245570"
        fontSize={14}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Question {q.id} of {QUIZ_QUESTIONS.length}
      </text>

      {/* Visual Diagram for each question */}
      {(q.id === 1 || q.id === 2) && q.targetDeg && (
        <g>
          <path
            d={describeAngleSector(cx, cy, 108, 0, q.targetDeg)}
            fill={
              q.id === 1 ? 'rgba(2, 132, 199, 0.2)' : 'rgba(217, 119, 6, 0.2)'
            }
          />
          <path
            d={describeAngleArc(cx, cy, 108, 0, q.targetDeg)}
            fill="none"
            stroke={q.id === 1 ? '#245570' : '#D97706'}
            strokeWidth={4}
          />
          <AngleRaySVG
            cx={cx}
            cy={cy}
            angleDeg={0}
            length={220}
            color="#003049"
            strokeWidth={5}
          />
          <AngleRaySVG
            cx={cx}
            cy={cy}
            angleDeg={q.targetDeg}
            length={220}
            color="#003049"
            strokeWidth={5}
          />
          <VertexDotSVG cx={cx} cy={cy} radius={7.5} />
          <text
            x={polarToCartesian(cx, cy, 145, q.targetDeg / 2).x}
            y={polarToCartesian(cx, cy, 145, q.targetDeg / 2).y}
            textAnchor="middle"
            fill="#2B2E44"
            fontSize={30}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            {q.targetDeg}°
          </text>
        </g>
      )}

      {/* Q3: Measure illustrated 70° angle on protractor */}
      {q.id === 3 && (
        <g>
          <path
            d={describeAngleSector(cx, cy, 100, 0, 70)}
            fill="rgba(2, 132, 199, 0.18)"
          />
          <AngleRaySVG
            cx={cx}
            cy={cy}
            angleDeg={0}
            length={245}
            color="#003049"
            strokeWidth={5}
          />
          <AngleRaySVG
            cx={cx}
            cy={cy}
            angleDeg={70}
            length={245}
            color="#003049"
            strokeWidth={5}
          />
          <VertexDotSVG cx={cx} cy={cy} radius={7} />
          <ProtractorSVG
            cx={cx}
            cy={cy}
            radius={220}
            opacity={0.94}
            highlightScale={isRevealed ? 'inner' : null}
            highlightAngleDeg={isRevealed ? 70 : null}
          />
        </g>
      )}

      {/* Q4: Left-pointing starting arm */}
      {q.id === 4 && (
        <g>
          <AngleRaySVG
            cx={cx}
            cy={cy}
            angleDeg={180}
            length={245}
            color="#003049"
            strokeWidth={5}
          />
          <AngleRaySVG
            cx={cx}
            cy={cy}
            angleDeg={65}
            length={245}
            color="#003049"
            strokeWidth={5}
          />
          <VertexDotSVG cx={cx} cy={cy} radius={7} />
          <ProtractorSVG
            cx={cx}
            cy={cy}
            radius={220}
            opacity={0.94}
            highlightPart={isRevealed ? 'outer' : 'zeros'}
          />
          <text
            x={cx - 135}
            y={cy + 46}
            textAnchor="middle"
            fill="#B45309"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ← Starting arm points LEFT
          </text>
        </g>
      )}

      {/* Q5 (75°) and Q6 (140°): Guided Drawing Verification */}
      {(q.id === 5 || q.id === 6) && q.targetDeg && (
        <g>
          <AngleRaySVG
            cx={cx}
            cy={cy}
            angleDeg={0}
            length={240}
            color="#003049"
            strokeWidth={5}
          />
          <VertexDotSVG cx={cx} cy={cy} radius={7} />
          <ProtractorSVG
            cx={cx}
            cy={cy}
            radius={218}
            opacity={isRevealed ? 0.85 : 0.94}
            highlightScale="inner"
            highlightAngleDeg={isRevealed ? q.targetDeg : null}
          />
          {isRevealed && (
            <g>
              <path
                d={describeAngleSector(cx, cy, 92, 0, q.targetDeg)}
                fill={
                  q.id === 5
                    ? 'rgba(2, 132, 199, 0.2)'
                    : 'rgba(217, 119, 6, 0.2)'
                }
              />
              <AngleRaySVG
                cx={cx}
                cy={cy}
                angleDeg={q.targetDeg}
                length={
                  240 *
                  easeInOutCubic(
                    segmentProgress(globalTime, q.revealSec, q.revealSec + 1.2),
                  )
                }
                color="#059669"
                strokeWidth={5}
              />
              <PencilSVG
                tipX={polarToCartesian(cx, cy, 226, q.targetDeg).x}
                tipY={polarToCartesian(cx, cy, 226, q.targetDeg).y}
              />
            </g>
          )}
        </g>
      )}

      {/* Q7: Reflex angle when smaller angle is 80° */}
      {q.id === 7 && (
        <g>
          <path
            d={describeAngleSector(cx, cy - 60, 108, 80, 280)}
            fill="rgba(225, 29, 72, 0.17)"
          />
          <path
            d={describeAngleArc(cx, cy - 60, 108, 80, 280)}
            fill="none"
            stroke="#E11D48"
            strokeWidth={4.2}
          />
          <path
            d={describeAngleSector(cx, cy - 60, 74, 0, 80)}
            fill="rgba(2, 132, 199, 0.22)"
          />
          <AngleRaySVG
            cx={cx}
            cy={cy - 60}
            angleDeg={0}
            length={195}
            color="#003049"
            strokeWidth={5}
          />
          <AngleRaySVG
            cx={cx}
            cy={cy - 60}
            angleDeg={80}
            length={195}
            color="#003049"
            strokeWidth={5}
          />
          <VertexDotSVG cx={cx} cy={cy - 60} radius={7} />
          <text
            x={cx + 58}
            y={cy - 102}
            fill="#003049"
            fontSize={22}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            80°
          </text>
          <text
            x={cx - 88}
            y={cy + 65}
            fill="#BE123C"
            fontSize={26}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            {isRevealed ? '280°' : '?°'}
          </text>
        </g>
      )}

      {/* Right Interactive Question & Answer Card */}
      <rect
        x={704}
        y={108}
        width={512}
        height={476}
        rx={18}
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth={1.8}
      />

      <text
        x={734}
        y={152}
        fill="#64748B"
        fontSize={13}
        fontWeight={700}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Knowledge Check · Q{q.id} / {QUIZ_QUESTIONS.length}
      </text>
      <text
        x={1186}
        y={152}
        textAnchor="end"
        fill={isRevealed ? '#047857' : '#003049'}
        fontSize={13}
        fontWeight={700}
        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
      >
        {isRevealed
          ? 'Answer revealed'
          : `Pause to answer (${thinkRemaining}s)`}
      </text>
      <rect x={734} y={166} width={452} height={6} rx={3} fill="#F4EFDA" />
      <rect
        x={734}
        y={166}
        width={Math.round(452 * Math.max(0, Math.min(1, thinkProgress)))}
        height={6}
        rx={3}
        fill="#245570"
      />
      <text
        x={734}
        y={202}
        fill="#2B2E44"
        fontSize={21}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        {wrapSvgLines(q.prompt, 36).map((line, i) => (
          <tspan key={i} x={734} dy={i === 0 ? 0 : 26}>
            {line}
          </tspan>
        ))}
      </text>
      {(q.options ?? []).map((opt, idx) => {
        const isCorrect = opt === q.correctAnswer;
        const isSelected = userChoice === opt;
        const oy = 266 + idx * 54;
        const fill = isRevealed
          ? isCorrect
            ? '#ECFDF5'
            : isSelected
              ? '#FFF1F2'
              : '#F9F7ED'
          : '#F9F7ED';
        const stroke = isRevealed
          ? isCorrect
            ? '#10B981'
            : isSelected
              ? '#FB7185'
              : '#E0D9C3'
          : '#CBD5E1';
        const textFill = isRevealed
          ? isCorrect
            ? '#065F46'
            : isSelected
              ? '#881337'
              : '#94A3B8'
          : '#1E293B';

        return (
          <g
            key={opt}
            onClick={() => onSelectAnswer?.(q.id, opt)}
            style={onSelectAnswer ? { cursor: 'pointer' } : undefined}
          >
            <rect
              x={734}
              y={oy}
              width={452}
              height={44}
              rx={10}
              fill={fill}
              stroke={stroke}
              strokeWidth={1.6}
            />
            <text
              x={750}
              y={oy + 27}
              fill={textFill}
              fontSize={15}
              fontWeight={isRevealed && isCorrect ? 700 : 500}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              {opt}
            </text>
            {isRevealed && isCorrect && (
              <text
                x={1170}
                y={oy + 27}
                textAnchor="end"
                fill="#047857"
                fontSize={13}
                fontWeight={700}
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              >
                ✓ Correct
              </text>
            )}
            {isRevealed && isSelected && !isCorrect && (
              <text
                x={1170}
                y={oy + 27}
                textAnchor="end"
                fill="#BE123C"
                fontSize={13}
                fontWeight={700}
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              >
                ✗ Try again
              </text>
            )}
          </g>
        );
      })}
      <rect
        x={734}
        y={490}
        width={452}
        height={72}
        rx={12}
        fill={isRevealed ? '#ECFDF5' : '#F9F7ED'}
        stroke={isRevealed ? '#A7F3D0' : '#E0D9C3'}
        strokeWidth={1.4}
      />
      <text
        x={748}
        y={516}
        fill={isRevealed ? '#064E3B' : '#5C5668'}
        fontSize={13.5}
        fontWeight={500}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {wrapSvgLines(
          isRevealed
            ? `Explanation: ${q.explanation}`
            : 'Pause at the check gate to submit your answer or reveal the solution.',
          54,
        ).map((line, i) => (
          <tspan key={i} x={748} dy={i === 0 ? 0 : 19}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}
