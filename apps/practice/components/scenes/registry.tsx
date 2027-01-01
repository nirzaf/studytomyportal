import React from 'react';
import type { LessonDefinition, SceneSpec } from '../../lib/curriculum/types';
import { ConceptScene } from './ConceptScene';
import { Scene1WhatIsAngle } from './Scene1WhatIsAngle';
import { Scene2TypesOfAngles } from './Scene2TypesOfAngles';
import { Scene3ProtractorAnatomy } from './Scene3ProtractorAnatomy';
import { Scene4MeasuringAngles } from './Scene4MeasuringAngles';
import { Scene5DrawingAngles } from './Scene5DrawingAngles';
import { Scene6ReflexAngles } from './Scene6ReflexAngles';
import { Scene7CommonMistakes } from './Scene7CommonMistakes';
import { Scene8KnowledgeCheck } from './Scene8KnowledgeCheck';
import { Scene9Summary } from './Scene9Summary';

export function renderSceneVisual(props: {
  lesson: LessonDefinition;
  scene: SceneSpec;
  baseTimeMs: number;
  mode: 'interactive' | 'export';
  idPrefix: string;
  reducedMotion?: boolean;
  selectedQuizAnswers?: Record<number, string>;
  onSelectQuizAnswer?: (questionId: number, option: string) => void;
}): React.ReactNode {
  const {
    scene,
    baseTimeMs,
    mode,
    idPrefix,
    reducedMotion = false,
    selectedQuizAnswers = {},
    onSelectQuizAnswer,
  } = props;

  if (scene.visual.renderer === 'manipulative') {
    const localMs = Math.max(0, baseTimeMs - scene.startMs);
    return (
      <ConceptScene
        scene={scene}
        localMs={localMs}
        mode={mode}
        idPrefix={idPrefix}
        reducedMotion={reducedMotion}
      />
    );
  }

  const localTimeSec = Math.max(0, (baseTimeMs - scene.startMs) / 1000);
  const globalTimeSec = baseTimeMs / 1000;

  switch (scene.visual.sceneNumber) {
    case 1:
      return <Scene1WhatIsAngle localTime={localTimeSec} />;
    case 2:
      return <Scene2TypesOfAngles localTime={localTimeSec} />;
    case 3:
      return <Scene3ProtractorAnatomy localTime={localTimeSec} />;
    case 4:
      return (
        <Scene4MeasuringAngles localTime={localTimeSec} idPrefix={idPrefix} />
      );
    case 5:
      return <Scene5DrawingAngles localTime={localTimeSec} />;
    case 6:
      return (
        <Scene6ReflexAngles localTime={localTimeSec} idPrefix={idPrefix} />
      );
    case 7:
      return <Scene7CommonMistakes localTime={localTimeSec} />;
    case 8:
      return (
        <Scene8KnowledgeCheck
          globalTime={globalTimeSec}
          selectedAnswers={selectedQuizAnswers}
          onSelectAnswer={
            mode === 'interactive' ? onSelectQuizAnswer : undefined
          }
        />
      );
    case 9:
      return <Scene9Summary localTime={localTimeSec} />;
  }
}
