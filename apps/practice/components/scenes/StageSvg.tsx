import React from 'react';
import type { LessonDefinition } from '../../lib/curriculum/types';
import { renderSceneVisual } from './registry';

function formatMsTimecode(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function wrapCaption(text: string, maxChars = 76): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if (!line) line = w;
    else if (line.length + 1 + w.length <= maxChars) line += ` ${w}`;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

export interface StageSvgProps {
  lesson: LessonDefinition;
  baseTimeMs: number;
  mode: 'interactive' | 'export';
  idPrefix: string;
  captionsEnabled?: boolean;
  narrationDisclosure?: boolean;
  reducedMotion?: boolean;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  selectedQuizAnswers?: Record<number, string>;
  onSelectQuizAnswer?: (questionId: number, option: string) => void;
}

/**
 * Pure, deterministic 1280×720 SVG frame renderer shared between live playback and export.
 */
export function StageSvg({
  lesson,
  baseTimeMs,
  mode,
  idPrefix,
  captionsEnabled = true,
  narrationDisclosure = false,
  reducedMotion = false,
  svgRef,
  selectedQuizAnswers,
  onSelectQuizAnswer,
}: StageSvgProps) {
  const clampedMs = Math.max(0, Math.min(lesson.instructionalMs, baseTimeMs));
  const scene =
    lesson.scenes.find((s) => clampedMs >= s.startMs && clampedMs < s.endMs) ??
    lesson.scenes[lesson.scenes.length - 1];

  const activeCue =
    lesson.cues.find((c) => clampedMs >= c.startMs && clampedMs < c.endMs) ??
    null;

  const gridId = `${idPrefix}-hf-grid`;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1280 720"
      className="w-full h-full block"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${lesson.id} ${lesson.title} — Scene ${scene.number}: ${scene.title}`}
    >
      <defs>
        <pattern
          id={gridId}
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.2" fill="#CFC6AD" opacity="0.55" />
        </pattern>
      </defs>

      <rect x={0} y={0} width={1280} height={720} fill="#F9F7ED" />
      <rect x={0} y={76} width={1280} height={544} fill={`url(#${gridId})`} />

      {/* Header bar */}
      <rect x={0} y={0} width={1280} height={76} fill="#003049" />
      <line
        x1={0}
        y1={76}
        x2={1280}
        y2={76}
        stroke="#FCBF49"
        strokeWidth={1.5}
      />
      <text
        x={40}
        y={32}
        fill="#FCBF49"
        fontSize={14}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Pearson iPrimary Grade 5 · {lesson.id} · {lesson.unitId}
      </text>
      <text
        x={40}
        y={58}
        fill="#FFFFFF"
        fontSize={22}
        fontWeight={800}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Scene {scene.number}: {scene.title}
      </text>
      <text
        x={1240}
        y={48}
        textAnchor="end"
        fill="#EAE2B7"
        fontSize={18}
        fontWeight={700}
        fontFamily="'IBM Plex Mono', monospace"
      >
        {formatMsTimecode(clampedMs)} /{' '}
        {formatMsTimecode(lesson.instructionalMs)}
      </text>
      {narrationDisclosure && (
        <g aria-label="AI-generated narration">
          <rect
            x={1022}
            y={12}
            width={218}
            height={22}
            rx={11}
            fill="#F9EFCD"
          />
          <text
            x={1131}
            y={27}
            textAnchor="middle"
            fill="#003049"
            fontSize={11}
            fontWeight={700}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            AI-generated narration
          </text>
        </g>
      )}

      {renderSceneVisual({
        lesson,
        scene,
        baseTimeMs: clampedMs,
        mode,
        idPrefix,
        reducedMotion,
        selectedQuizAnswers,
        onSelectQuizAnswer,
      })}

      {/* Caption bar */}
      {captionsEnabled && (
        <g>
          <rect x={0} y={620} width={1280} height={100} fill="#2B2E44" />
          <text
            x={640}
            y={662}
            textAnchor="middle"
            fill="#F9F7ED"
            fontSize={20}
            fontWeight={600}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            {activeCue
              ? wrapCaption(activeCue.text).map((line, i) => (
                  <tspan key={i} x={640} dy={i === 0 ? 0 : 28}>
                    {line}
                  </tspan>
                ))
              : `${lesson.title} — ${scene.title}`}
          </text>
        </g>
      )}
    </svg>
  );
}
