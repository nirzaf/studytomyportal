'use client';

import React from 'react';
import type { LessonDefinition } from '@/lib/curriculum/types';
import { getSceneAtBaseTime } from '@/lib/player/timeline';
import { StageSvg } from './StageSvg';

export interface HyperFramesStageProps {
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
 * Deterministic 16:9 (1280×720) HyperFrames video stage.
 * Renders any LessonDefinition purely from `baseTimeMs` without mutating playback state.
 */
export function HyperFramesStage({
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
}: HyperFramesStageProps) {
  const scene = getSceneAtBaseTime(lesson, baseTimeMs);

  return (
    <div
      className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 shadow-sm select-none"
      data-testid="hyperframes-stage"
      data-lesson-id={lesson.id}
      data-scene-id={scene.id}
      data-time={(baseTimeMs / 1000).toFixed(2)}
    >
      <StageSvg
        lesson={lesson}
        baseTimeMs={baseTimeMs}
        mode={mode}
        idPrefix={idPrefix}
        captionsEnabled={captionsEnabled}
        narrationDisclosure={narrationDisclosure}
        reducedMotion={reducedMotion}
        svgRef={svgRef}
        selectedQuizAnswers={selectedQuizAnswers}
        onSelectQuizAnswer={onSelectQuizAnswer}
      />
    </div>
  );
}
