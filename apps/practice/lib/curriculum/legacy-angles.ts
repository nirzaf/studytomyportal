import { sha256Hex } from './hash';
import type { PauseGate, SfxName, TimelineCue } from './types';

export type SfxEvent = SfxName;

export interface LegacyNarrationCue {
  id: string;
  sceneId: string;
  startSec: number;
  endSec: number;
  text: string;
  sfx?: SfxEvent;
  voiceStyle?: string;
}

export interface LegacyLessonScene {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  startSec: number;
  endSec: number;
  objective: string;
}

export interface LegacyAngleTypeItem {
  id: string;
  name: string;
  sampleDeg: number;
  range: string;
  example: string;
  exampleIcon:
    | 'scissors-closed'
    | 'pizza'
    | 'book'
    | 'laptop'
    | 'ruler'
    | 'pie-reflex'
    | 'clock-full';
  color: string;
}

export interface LegacyQuizQuestion {
  id: number;
  prompt: string;
  kind: 'choice' | 'measure' | 'draw' | 'reflex';
  options?: string[];
  correctAnswer: string;
  targetDeg?: number;
  baseDirection?: 'right' | 'left';
  smallerAngleDeg?: number;
  explanation: string;
  startSec: number;
  revealSec: number;
  endSec: number;
}

export const LEGACY_ANGLES_META = {
  title: 'Exploring Angles – Types, Measuring and Drawing',
  grade: 'Grade 5 Mathematics',
  ageRange: 'Ages 10–11',
  publisher: 'Studytomy',
  durationLabel: '6:30',
};

export const LEGACY_ANGLES_OBJECTIVES_TEXT: string[] = [
  'Understand what an angle is and its parts (vertex, arms, degrees).',
  'Identify all seven types of angles from 0° to 360°.',
  'Understand the parts and dual scales of a 180° semicircular protractor.',
  'Measure acute, right, obtuse, and reflex angles accurately in degrees.',
  'Draw angles of specified measurements independently using a ruler and protractor.',
];

export const LEGACY_ANGLES_TOTAL_DURATION_SEC = 390;

export const LEGACY_ANGLES_SCENES: LegacyLessonScene[] = [
  {
    id: 'scene-1',
    number: 1,
    title: 'What is an angle?',
    shortTitle: 'What is an angle?',
    startSec: 0,
    endSec: 42,
    objective:
      'Recognise angles in everyday objects and understand vertex, arms, and rotation.',
  },
  {
    id: 'scene-2',
    number: 2,
    title: 'Types of angles',
    shortTitle: 'Types of angles',
    startSec: 42,
    endSec: 94,
    objective:
      'Classify zero, acute, right, obtuse, straight, reflex, and full turn angles.',
  },
  {
    id: 'scene-3',
    number: 3,
    title: 'Understanding a protractor',
    shortTitle: 'Protractor anatomy',
    startSec: 94,
    endSec: 130,
    objective:
      'Identify the centre point, baseline, degree markings, and inner vs. outer scales.',
  },
  {
    id: 'scene-4',
    number: 4,
    title: 'How to measure an angle',
    shortTitle: 'Measuring angles',
    startSec: 130,
    endSec: 188,
    objective:
      'Measure 60°, 90°, 120°, and 145° angles accurately using both protractor scales.',
  },
  {
    id: 'scene-5',
    number: 5,
    title: 'How to draw an angle',
    shortTitle: 'Drawing angles',
    startSec: 188,
    endSec: 242,
    objective:
      'Construct 65° and 125° angles step by step with a ruler, pencil, and protractor.',
  },
  {
    id: 'scene-6',
    number: 6,
    title: 'Measuring reflex angles',
    shortTitle: 'Reflex angles',
    startSec: 242,
    endSec: 272,
    objective:
      'Measure the smaller angle and subtract from 360° to find any reflex angle.',
  },
  {
    id: 'scene-7',
    number: 7,
    title: 'Common mistakes',
    shortTitle: 'Common mistakes',
    startSec: 272,
    endSec: 314,
    objective:
      'Spot and fix the six most frequent protractor and angle misconceptions.',
  },
  {
    id: 'scene-8',
    number: 8,
    title: 'Interactive knowledge check',
    shortTitle: 'Knowledge check',
    startSec: 314,
    endSec: 368,
    objective:
      'Test your angle identification, measurement, drawing, and reflex skills.',
  },
  {
    id: 'scene-9',
    number: 9,
    title: 'Lesson summary',
    shortTitle: 'Lesson summary',
    startSec: 368,
    endSec: 390,
    objective:
      'Review all angle types and remember: Centre, Align, Read from zero.',
  },
];

export const LEGACY_ANGLES_TYPE_CATALOG: LegacyAngleTypeItem[] = [
  {
    id: 'zero',
    name: 'Zero angle',
    sampleDeg: 0,
    range: 'Exactly 0°',
    example: 'Closed scissors blades',
    exampleIcon: 'scissors-closed',
    color: '#475569',
  },
  {
    id: 'acute',
    name: 'Acute angle',
    sampleDeg: 45,
    range: 'Between 0° and 90°',
    example: 'A sharp slice of pizza',
    exampleIcon: 'pizza',
    color: '#0284C7',
  },
  {
    id: 'right',
    name: 'Right angle',
    sampleDeg: 90,
    range: 'Exactly 90°',
    example: 'Corner of a textbook',
    exampleIcon: 'book',
    color: '#059669',
  },
  {
    id: 'obtuse',
    name: 'Obtuse angle',
    sampleDeg: 130,
    range: 'Between 90° and 180°',
    example: 'An open laptop screen',
    exampleIcon: 'laptop',
    color: '#D97706',
  },
  {
    id: 'straight',
    name: 'Straight angle',
    sampleDeg: 180,
    range: 'Exactly 180°',
    example: 'A flat ruler edge',
    exampleIcon: 'ruler',
    color: '#7C3AED',
  },
  {
    id: 'reflex',
    name: 'Reflex angle',
    sampleDeg: 245,
    range: 'Between 180° and 360°',
    example: 'Remaining cake after one slice',
    exampleIcon: 'pie-reflex',
    color: '#E11D48',
  },
  {
    id: 'full',
    name: 'Full turn',
    sampleDeg: 360,
    range: 'Exactly 360°',
    example: 'Full sweep of a clock hand',
    exampleIcon: 'clock-full',
    color: '#0D9488',
  },
];

export const LEGACY_ANGLES_QUIZ_QUESTIONS: LegacyQuizQuestion[] = [
  {
    id: 1,
    prompt: 'What type of angle is 45°?',
    kind: 'choice',
    options: ['Acute angle', 'Right angle', 'Obtuse angle', 'Reflex angle'],
    correctAnswer: 'Acute angle',
    targetDeg: 45,
    explanation:
      '45° is greater than 0° and less than 90°, so it is an acute angle.',
    startSec: 314,
    revealSec: 319,
    endSec: 322,
  },
  {
    id: 2,
    prompt: 'What type of angle is 135°?',
    kind: 'choice',
    options: ['Acute angle', 'Right angle', 'Obtuse angle', 'Straight angle'],
    correctAnswer: 'Obtuse angle',
    targetDeg: 135,
    explanation:
      '135° is greater than 90° and less than 180°, making it an obtuse angle.',
    startSec: 322,
    revealSec: 327,
    endSec: 330,
  },
  {
    id: 3,
    prompt: 'Measure this angle using the displayed protractor.',
    kind: 'measure',
    options: ['70°', '110°', '60°', '80°'],
    correctAnswer: '70°',
    targetDeg: 70,
    baseDirection: 'right',
    explanation:
      'The starting arm points right, so read the inner scale from 0°: the second arm lands cleanly on 70°.',
    startSec: 330,
    revealSec: 335,
    endSec: 338,
  },
  {
    id: 4,
    prompt: 'Which scale should you read when the starting arm points left?',
    kind: 'choice',
    options: ['Inner scale', 'Outer scale', 'Either scale', 'Start from 180°'],
    correctAnswer: 'Outer scale',
    targetDeg: 115,
    baseDirection: 'left',
    explanation:
      'The outer scale starts at 0° on the left side, so always read the outer scale when the starting arm points left.',
    startSec: 338,
    revealSec: 343,
    endSec: 346,
  },
  {
    id: 5,
    prompt: 'Draw a 75° angle using a ruler and protractor.',
    kind: 'draw',
    options: ['Acute · 75° on inner scale', 'Obtuse · 105° on outer scale'],
    correctAnswer: 'Acute · 75° on inner scale',
    targetDeg: 75,
    baseDirection: 'right',
    explanation:
      'Draw the base ray, place the centre point on the vertex, mark 75° from 0° on the inner scale, and connect with your ruler.',
    startSec: 346,
    revealSec: 351,
    endSec: 354,
  },
  {
    id: 6,
    prompt: 'Draw a 140° angle using a ruler and protractor.',
    kind: 'draw',
    options: ['Acute · 40° on inner scale', 'Obtuse · 140° on inner scale'],
    correctAnswer: 'Obtuse · 140° on inner scale',
    targetDeg: 140,
    baseDirection: 'right',
    explanation:
      '140° is obtuse (wider than 90°). Count past 90° from 0° on the inner scale to 140°, mark it, and draw the second ray.',
    startSec: 354,
    revealSec: 359,
    endSec: 361,
  },
  {
    id: 7,
    prompt: 'Calculate the reflex angle when the smaller angle is 80°.',
    kind: 'reflex',
    options: ['280°', '260°', '100°', '300°'],
    correctAnswer: '280°',
    targetDeg: 280,
    smallerAngleDeg: 80,
    explanation:
      'Subtract the smaller angle from a full turn: 360° − 80° = 280°.',
    startSec: 361,
    revealSec: 365,
    endSec: 368,
  },
];

/**
 * Legacy cues preserving the original IDs s1-1..s9-2; in L35_SPLIT_CUES below,
 * Scene 8 prompt vs solution narration is split cleanly across each gate boundary.
 */
export const LEGACY_ANGLES_NARRATION_CUES: LegacyNarrationCue[] = [
  {
    id: 's1-1',
    sceneId: 'scene-1',
    startSec: 0,
    endSec: 11,
    text: 'Swing a door open a little, then wider. The door stays the same length. The turn changes. Today we measure and draw angles.',
    sfx: 'chime',
  },
  {
    id: 's1-2',
    sceneId: 'scene-1',
    startSec: 11,
    endSec: 26,
    text: 'An angle is formed when two straight rays meet at a single point called the vertex. The two rays are the arms, and we measure the turn between them in degrees using the degree symbol.',
    sfx: 'pencil',
  },
  {
    id: 's1-3',
    sceneId: 'scene-1',
    startSec: 26,
    endSec: 42,
    text: 'Watch closely! Even when the arms grow longer or shorter, the angle stays 45 degrees. An angle measures the amount of turn, not the length of its arms.',
    sfx: 'chime',
  },
  {
    id: 's2-1',
    sceneId: 'scene-2',
    startSec: 42,
    endSec: 50,
    text: 'Let us rotate one arm all the way around to meet all seven types of angles. First, at zero degrees with no turn at all, we have a zero angle.',
    sfx: 'tick',
  },
  {
    id: 's2-2',
    sceneId: 'scene-2',
    startSec: 50,
    endSec: 58,
    text: 'Between 0 and 90 degrees is an acute angle — sharp and smaller than a square corner, just like a slice of pizza.',
    sfx: 'tick',
  },
  {
    id: 's2-3',
    sceneId: 'scene-2',
    startSec: 58,
    endSec: 65,
    text: 'At exactly 90 degrees we get a right angle, like the corner of a book. We always mark a right angle with a small square.',
    sfx: 'chime',
  },
  {
    id: 's2-4',
    sceneId: 'scene-2',
    startSec: 65,
    endSec: 72,
    text: 'Wider than 90 degrees but less than 180 degrees is an obtuse angle — like an open laptop screen.',
    sfx: 'tick',
  },
  {
    id: 's2-5',
    sceneId: 'scene-2',
    startSec: 72,
    endSec: 79,
    text: 'At exactly 180 degrees, the arms form a flat line called a straight angle, just like a ruler edge.',
    sfx: 'tick',
  },
  {
    id: 's2-6',
    sceneId: 'scene-2',
    startSec: 79,
    endSec: 86,
    text: 'Past 180 degrees and below 360 degrees is a reflex angle — more than half a turn around.',
    sfx: 'tick',
  },
  {
    id: 's2-7',
    sceneId: 'scene-2',
    startSec: 86,
    endSec: 94,
    text: 'And all the way back to the start at 360 degrees is a full turn, one complete circle.',
    sfx: 'chime',
  },
  {
    id: 's3-1',
    sceneId: 'scene-3',
    startSec: 94,
    endSec: 106,
    text: 'To measure angles accurately, we use a transparent 180-degree semicircular protractor. Look at its centre point in the middle and its straight baseline running across the bottom.',
    sfx: 'protractor',
  },
  {
    id: 's3-2',
    sceneId: 'scene-3',
    startSec: 106,
    endSec: 118,
    text: 'Around the curved edge are degree markings from 0 to 180. Notice there are two scales: an inner scale starting at 0 on the right, and an outer scale starting at 0 on the left.',
    sfx: 'tick',
  },
  {
    id: 's3-3',
    sceneId: 'scene-3',
    startSec: 118,
    endSec: 130,
    text: 'Why two scales? Because angles can face right or left! On this protractor, the inner scale starts on the right and the outer scale starts on the left. Follow the scale with zero on the first ray.',
    sfx: 'chime',
  },
  {
    id: 's4-1',
    sceneId: 'scene-4',
    startSec: 130,
    endSec: 148,
    text: 'Let us measure a 60-degree angle. Place the centre point right on the vertex, align the baseline with the bottom arm, find 0 on the inner scale, and follow the second arm up to 60 degrees.',
    sfx: 'protractor',
  },
  {
    id: 's4-2',
    sceneId: 'scene-4',
    startSec: 148,
    endSec: 159,
    text: 'Next, a 90-degree right angle. Centre on the vertex, baseline aligned, and the upright arm points straight to 90 degrees right at the top.',
    sfx: 'chime',
  },
  {
    id: 's4-3',
    sceneId: 'scene-4',
    startSec: 159,
    endSec: 174,
    text: 'Now this angle opens from a left-pointing arm. First estimate: it is wider than 90 degrees, so it is obtuse. Starting from 0 on the outer scale on the left, the other arm lands on 120 degrees!',
    sfx: 'protractor',
  },
  {
    id: 's4-4',
    sceneId: 'scene-4',
    startSec: 174,
    endSec: 188,
    text: 'One more: this arm points right, and the angle looks obtuse. Reading the inner scale from 0 on the right, we pass 90 and stop cleanly at 145 degrees — not 35!',
    sfx: 'chime',
  },
  {
    id: 's5-1',
    sceneId: 'scene-5',
    startSec: 188,
    endSec: 205,
    text: 'Now let us draw a 65-degree angle! Step one: use your ruler to draw a straight ray and mark the vertex. Next, place the protractor centre on the vertex and align the baseline.',
    sfx: 'ruler',
  },
  {
    id: 's5-2',
    sceneId: 'scene-5',
    startSec: 205,
    endSec: 219,
    text: 'Starting from 0 on the inner scale, find 65 degrees and make a neat pencil mark. Lift the protractor away, connect the vertex through the mark with your ruler, and label 65 degrees.',
    sfx: 'pencil',
  },
  {
    id: 's5-3',
    sceneId: 'scene-5',
    startSec: 219,
    endSec: 242,
    text: 'Let us repeat for an obtuse 125-degree angle. Draw the base ray, align the protractor, count past 90 to 125 on the inner scale, mark it, join with your ruler, and draw the arc: 125 degrees!',
    sfx: 'chime',
  },
  {
    id: 's6-1',
    sceneId: 'scene-6',
    startSec: 242,
    endSec: 256,
    text: 'What about reflex angles larger than 180 degrees? A semicircular protractor only goes up to 180, so we use a clever shortcut: measure the smaller inside angle first.',
    sfx: 'protractor',
  },
  {
    id: 's6-2',
    sceneId: 'scene-6',
    startSec: 256,
    endSec: 272,
    text: 'Here, the smaller angle measures 110 degrees. Because a full turn is 360 degrees, subtract: 360 minus 110 equals 250 degrees. Our reflex angle is 250 degrees!',
    sfx: 'chime',
  },
  {
    id: 's7-1',
    sceneId: 'scene-7',
    startSec: 272,
    endSec: 286,
    text: 'Watch out for common mistakes! Never place the centre point off the vertex, and never let the baseline tilt away from the arm. Always snap the centre on the vertex and align the baseline.',
    sfx: 'error',
  },
  {
    id: 's7-2',
    sceneId: 'scene-7',
    startSec: 286,
    endSec: 300,
    text: 'Do not read the wrong scale or count backwards from 180. Always begin at zero on the arm you aligned, and double-check your estimate.',
    sfx: 'error',
  },
  {
    id: 's7-3',
    sceneId: 'scene-7',
    startSec: 300,
    endSec: 314,
    text: 'Finally, remember that longer arms do not make a bigger angle, and never mix up acute angles below 90 with obtuse angles above 90.',
    sfx: 'chime',
  },
  {
    id: 's8-1',
    sceneId: 'scene-8',
    startSec: 314,
    endSec: 322,
    text: 'Time for a quick knowledge check! Question 1: What type of angle is 45 degrees? Think carefully... It is less than 90 degrees, so it is an acute angle!',
    sfx: 'tick',
  },
  {
    id: 's8-2',
    sceneId: 'scene-8',
    startSec: 322,
    endSec: 330,
    text: 'Question 2: What type of angle is 135 degrees? Between 90 and 180 degrees — that is an obtuse angle!',
    sfx: 'tick',
  },
  {
    id: 's8-3',
    sceneId: 'scene-8',
    startSec: 330,
    endSec: 338,
    text: 'Question 3: Look at the protractor and measure this angle. Starting at 0 on the right inner scale, the arm points right to 70 degrees!',
    sfx: 'tick',
  },
  {
    id: 's8-4',
    sceneId: 'scene-8',
    startSec: 338,
    endSec: 346,
    text: 'Question 4: Which scale should you read when the starting arm points left? Zero is on the left on the outer scale!',
    sfx: 'tick',
  },
  {
    id: 's8-5',
    sceneId: 'scene-8',
    startSec: 346,
    endSec: 354,
    text: 'Question 5: How do we draw a 75-degree angle? Align the protractor, mark seventy-five degrees on the scale that starts at zero on the first ray, and connect with a ruler.',
    sfx: 'pencil',
  },
  {
    id: 's8-6',
    sceneId: 'scene-8',
    startSec: 354,
    endSec: 361,
    text: 'Question 6: Now draw a 140-degree angle. Start at zero on the first ray. Mark one hundred and forty degrees and draw the second ray through the mark.',
    sfx: 'pencil',
  },
  {
    id: 's8-7',
    sceneId: 'scene-8',
    startSec: 361,
    endSec: 368,
    text: 'Question 7: Find the reflex angle when the smaller angle is 80 degrees. 360 minus 80 equals 280 degrees!',
    sfx: 'chime',
  },
  {
    id: 's9-1',
    sceneId: 'scene-9',
    startSec: 368,
    endSec: 379,
    text: 'An angle measures turn, not arm length. A right angle is ninety degrees. A full turn is three hundred and sixty degrees.',
    sfx: 'chime',
  },
  {
    id: 's9-2',
    sceneId: 'scene-9',
    startSec: 379,
    endSec: 390,
    text: 'Whenever you pick up a protractor, remember the three golden rules: Centre, Align, Read from zero. Now try the Practice Lab to measure and draw angles on your own!',
    sfx: 'complete',
  },
];

export const LEGACY_ANGLES_VOICE_STYLES: Record<string, string> = {
  'scene-1':
    'Warm, welcoming primary school math teacher introducing angles with curiosity, clear articulation, and friendly pacing for 10-year-old students.',
  'scene-2':
    'Clear, rhythmic, enthusiastic elementary teacher presenting each angle type distinctly with slight emphasis on each angle name and degree number.',
  'scene-3':
    'Calm, precise, patient geometry teacher pointing out parts of a protractor slowly and clearly so students can follow every label.',
  'scene-4':
    'Patient step-by-step math coach carefully guiding Grade 5 students through placing a protractor, estimating first, and reading the exact degree.',
  'scene-5':
    'Encouraging hands-on workshop teacher narrating each ruler, pencil, and protractor drawing step calmly with gentle pauses between steps.',
  'scene-6':
    'Clever, reassuring primary math teacher explaining the reflex angle subtraction shortcut clearly and emphasizing the numbers 360 minus 110 equals 250.',
  'scene-7':
    'Friendly, alert teacher highlighting common protractor mistakes with gentle caution, then warmly reinforcing the correct habit.',
  'scene-8':
    'Upbeat, encouraging quiz host teacher reading each math question clearly, pausing briefly for student thinking time, and celebrating the correct answer.',
  'scene-9':
    'Proud, celebratory primary school teacher wrapping up the lesson warmly and emphasizing Centre, Align, Read from zero with memorable clarity.',
};

function styleForScene(sceneId: string): TimelineCue['style'] {
  if (sceneId === 'scene-3' || sceneId === 'scene-4' || sceneId === 'scene-6') {
    return 'precise';
  }
  if (sceneId === 'scene-7' || sceneId === 'scene-9') {
    return 'reflective';
  }
  return 'warm';
}

const SCENE8_SPLIT_TEXTS: Readonly<
  Record<string, { prompt: string; solution: string }>
> = {
  's8-1': {
    prompt:
      'Time for a quick knowledge check! Question 1: What type of angle is 45 degrees? Think carefully.',
    solution:
      'It is greater than 0 and less than 90 degrees, so 45 degrees is an acute angle!',
  },
  's8-2': {
    prompt: 'Question 2: What type of angle is 135 degrees?',
    solution: 'Between 90 and 180 degrees — 135 degrees is an obtuse angle!',
  },
  's8-3': {
    prompt:
      'Question 3: Look at the protractor and measure this angle from 0 on the right inner scale.',
    solution:
      'Starting at 0 on the right inner scale, the arm points right to 70 degrees!',
  },
  's8-4': {
    prompt:
      'Question 4: Which scale should you read when the starting arm points left?',
    solution:
      'Zero is on the left on the outer scale, so read the outer scale!',
  },
  's8-5': {
    prompt: 'Question 5: How do we draw a 75-degree angle?',
    solution:
      'Align the protractor, mark seventy-five degrees on the scale that starts at zero on the first ray, and connect with a ruler.',
  },
  's8-6': {
    prompt: 'Question 6: Now plan how to draw a 140-degree angle.',
    solution:
      'Start at zero on the first ray. Mark one hundred and forty degrees and draw the second ray through the mark.',
  },
  's8-7': {
    prompt:
      'Question 7: Find the reflex angle when the smaller angle is 80 degrees.',
    solution: 'Subtract from a full turn: 360 minus 80 equals 280 degrees!',
  },
};

export function getL35TimelineCues(): TimelineCue[] {
  const cues: TimelineCue[] = [];
  for (const c of LEGACY_ANGLES_NARRATION_CUES) {
    if (c.sceneId !== 'scene-8') {
      cues.push({
        id: c.id,
        lessonId: 'L35',
        sceneId: c.sceneId,
        startMs: c.startSec * 1000,
        endMs: c.endSec * 1000,
        text: c.text,
        style: styleForScene(c.sceneId),
        sfx: c.sfx ?? null,
        spokenTextHash: sha256Hex(c.text),
      });
    } else {
      const q = LEGACY_ANGLES_QUIZ_QUESTIONS.find(
        (item) => item.startSec === c.startSec,
      );
      const split = SCENE8_SPLIT_TEXTS[c.id];
      if (q && split) {
        cues.push({
          id: c.id,
          lessonId: 'L35',
          sceneId: 'scene-8',
          startMs: q.startSec * 1000,
          endMs: q.revealSec * 1000,
          text: split.prompt,
          style: 'warm',
          sfx: c.sfx ?? null,
          spokenTextHash: sha256Hex(split.prompt),
        });
        cues.push({
          id: `${c.id}-sol`,
          lessonId: 'L35',
          sceneId: 'scene-8',
          startMs: q.revealSec * 1000,
          endMs: q.endSec * 1000,
          text: split.solution,
          style: 'reflective',
          sfx: 'chime',
          spokenTextHash: sha256Hex(split.solution),
        });
      }
    }
  }
  return cues;
}

export const L35_PAUSE_GATES: readonly PauseGate[] = [
  {
    id: 'L35-gate-foundation',
    atMs: 314000,
    kind: 'knowledge-check',
    questions: [
      {
        objectiveId: 'L35-A',
        generatorId: 'L35-A.v1',
        seed: 20261206,
        index: 1,
      },
      {
        objectiveId: 'L35-E',
        generatorId: 'L35-E.v1',
        seed: 20261206,
        index: 1,
      },
    ],
    allowReveal: true,
  },
  ...LEGACY_ANGLES_QUIZ_QUESTIONS.map((q) => {
    const objId =
      q.kind === 'measure'
        ? ('L35-D' as const)
        : q.kind === 'draw'
          ? ('L35-E' as const)
          : q.kind === 'reflex'
            ? ('L35-F' as const)
            : q.id === 4
              ? ('L35-C' as const)
              : ('L35-B' as const);
    return {
      id: `L35-gate-q${q.id}`,
      atMs: q.revealSec * 1000,
      kind: 'knowledge-check' as const,
      questions: [
        {
          objectiveId: objId,
          generatorId: `${objId}.v1` as const,
          seed: 20261206,
          index: q.id + 1,
        },
      ],
      allowReveal: true,
    };
  }),
];
