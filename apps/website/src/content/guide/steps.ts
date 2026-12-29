import type { LabId, PlaygroundActivityId } from '@/content/demos/learningActivities';
import type { GuideStep } from '@/lib/guide/guide';

/**
 * What the visual guide points at in each demo. `say` is read out by screen readers and is
 * never shown. Each guide teaches the controls, then leaves the challenge to the visitor.
 */

const challenge: GuideStep = { at: 'challenge', gesture: 'tap', say: 'Choose “Try a challenge”.' };

export const LAB_GUIDES: Record<LabId | 'carried', readonly GuideStep[]> = {
  momentum: [
    { at: 'predict', gesture: 'tap', say: 'Choose “Predict, then test”.' },
    { at: 'outcomes', gesture: 'tap', say: 'Pick what you think will happen.' },
    { at: 'test', gesture: 'tap', say: 'Choose “Test my prediction”.' },
    { at: 'scene', gesture: 'watch', until: 'result', say: 'Watch the two carts meet.' },
    { at: 'own-values', gesture: 'tap', say: 'Choose “Change the values myself”.' },
    { at: 'bounce', gesture: 'slide', to: 0, shows: '0', say: 'Move Bounciness down to 0, so that the carts stick.' },
    { at: 'start', gesture: 'tap', say: 'Choose Start.' },
    { at: 'scene', gesture: 'watch', until: 'result', say: 'Watch the carts stick together.' },
  ],
  // The visitor has just brought their own two carts from the Playground.
  carried: [
    { at: 'start', gesture: 'tap', say: 'Choose Start to run the carts you brought.' },
    { at: 'scene', gesture: 'watch', until: 'result', say: 'Watch your two carts.' },
    { at: 'predict', gesture: 'tap', say: 'Choose “Predict, then test”.' },
  ],
  circuit: [
    { at: 'voltage', gesture: 'slide', to: 12, shows: '12 V', say: 'Raise the battery voltage to 12 volts.' },
    { at: 'resistor', gesture: 'slide', to: 0, shows: '0 Ω', say: 'Lower the resistor to 0 ohms and look at the bulb.' },
    { at: 'switch', gesture: 'tap', say: 'Open the switch.' },
    { at: 'switch', gesture: 'tap', say: 'Close the switch again.' },
    { at: 'flow-electrons', gesture: 'tap', say: 'Show the flow of electrons.' },
    challenge,
  ],
  refraction: [
    { at: 'light', gesture: 'drag', path: [0.25, 0.2, 0.4, 0.1], by: 'angle', say: 'Drag across the picture to aim the light, or use the Angle of incidence slider.' },
    { at: 'swap', gesture: 'tap', say: 'Choose “Swap the materials”.' },
    challenge,
  ],
};

export const PLAYGROUND_GUIDES: Record<PlaygroundActivityId, readonly GuideStep[]> = {
  fractions: [
    { at: 'cut', gesture: 'slide', to: 3, shows: '3', say: 'Cut each part into 3 and check that the shaded length stays the same.' },
    { at: 'shade', gesture: 'slide', to: 1, shows: '1', say: 'Lower the shaded parts to 1.' },
    { at: 'row-6', gesture: 'tap', say: 'Choose the last row, where every part is cut into six.' },
    challenge,
  ],
  geometry: [
    { at: 'corner', gesture: 'drag', path: [0.5, 0.5, 3.1, -1.4], by: 'width', say: 'Drag a corner of the rectangle, or use the Width slider.' },
    { at: 'unit-mm', gesture: 'tap', say: 'Show the measurements in millimetres.' },
    { at: 'unit-cm', gesture: 'tap', say: 'Go back to centimetres.' },
    challenge,
  ],
  graph: [
    { at: 'a', gesture: 'slide', to: -2, shows: '−2', say: 'Move a down to minus 2 and watch the curve turn over.' },
    { at: 'c', gesture: 'slide', to: 6, shows: '6', say: 'Raise c to 6 and watch the curve move up.' },
    { at: 'b', gesture: 'slide', to: 4, shows: '4', say: 'Raise b to 4 and watch the turning point move.' },
    challenge,
  ],
  cell: [
    { at: 'part-chloroplast', gesture: 'tap', say: 'Choose the chloroplast to see its job.' },
    { at: 'part-nucleus', gesture: 'tap', say: 'Choose the nucleus and compare.' },
    { at: 'apart', gesture: 'tap', optional: true, say: 'Turn on “Pull the parts apart”.' },
    { at: 'turnable', gesture: 'drag', path: [0.35, 0.5, 0.65, 0.42], optional: true, say: 'Drag the picture to turn the cell.' },
    { at: 'challenge', gesture: 'tap', say: 'Choose “Start the quiz”.' },
  ],
  momentum: [
    { at: 'velocity-a', gesture: 'slide', to: 6, shows: '6 m/s', say: 'Raise the velocity of Cart A to 6 metres per second.' },
    { at: 'mass-b', gesture: 'slide', to: 5, shows: '5 kg', say: 'Raise the mass of Cart B to 5 kilograms.' },
    { at: 'to-lab', gesture: 'tap', say: 'Choose “Run a Virtual Experiment” to take these carts to the lab.' },
  ],
};

export const ASSISTANT_GUIDE: readonly GuideStep[] = [
  { at: 'ask', gesture: 'tap', say: 'Choose one of the sample questions.' },
  { at: 'visual', gesture: 'tap', optional: true, say: 'Try the picture in the answer.' },
  { at: 'follow-quiz', gesture: 'tap', say: 'Choose “Give me a question”.' },
  { at: 'quiz-choices', gesture: 'tap', say: 'Pick an answer.' },
  { at: 'follow-flashcards', gesture: 'tap', say: 'Choose “Create flashcards”.' },
  { at: 'flashcard', gesture: 'tap', say: 'Turn the card over.' },
];

export const PAGE_GUIDES = {
  assistant: [
    { at: 'line-upthrust', gesture: 'tap', say: 'Choose line 2, about upthrust.' },
    { at: 'mode-example', gesture: 'tap', say: 'Choose “Example”.' },
    { at: 'mode-check', gesture: 'tap', say: 'Choose “Check me”.' },
    { at: 'check-answers', gesture: 'tap', say: 'Pick an answer.' },
    { at: 'ask-outside', gesture: 'tap', say: 'Ask something that isn’t in the lesson.' },
  ],
  sentence: [
    { at: 'comma', gesture: 'drag', onto: 'comma-gap', until: 'sentence-next', say: 'Drag the comma into the sentence, or move it with the arrow keys.' },
    { at: 'sentence-next', gesture: 'tap', say: 'Choose “Next sentence”.' },
  ],
  equation: [
    { at: 'take-next', gesture: 'tap', until: 'equation-next', say: 'Take 1 off each side in turn until the box is alone.' },
    { at: 'equation-next', gesture: 'tap', say: 'Choose “Next equation”.' },
  ],
  tank: [
    { at: 'tank-teak', gesture: 'tap', say: 'Lift the teak and drop it in the water.' },
    { at: 'salt', gesture: 'slide', to: 15, shows: '15%', say: 'Raise the salt in the water to 15%.' },
    { at: 'tank-egg', gesture: 'watch', say: 'Watch the egg rise.' },
    { at: 'forces', gesture: 'tap', say: 'Turn on “Show forces”.' },
  ],
  practice: [
    { at: 'answers', hand: 'answer-wrong', gesture: 'tap', say: 'Pick an answer, even a wrong one.' },
    { at: 'answer-drawing', gesture: 'watch', say: 'Compare the drawing with your answer.' },
    { at: 'answers', hand: 'answer-right', gesture: 'tap', until: 'answer-solved', say: 'Try again until the drawing fits.' },
    { at: 'answer-solved', gesture: 'tap', say: 'Choose “Try a different question”.' },
  ],
  assignment: [
    { at: 'sheet-choice', gesture: 'tap', say: 'Answer question 1.' },
    { at: 'sheet-number', gesture: 'type', types: '0.9', say: 'Type your answer to question 2.' },
    { at: 'sheet-pad', gesture: 'drag', path: [0.5, 0.78, 0.5, 0.42], say: 'Draw your answer to question 3, or choose to answer in words.' },
    { at: 'sheet-hand-in', gesture: 'tap', until: 'sheet-marked', say: 'Choose “Hand it in”.' },
    { at: 'sheet-own-marks', gesture: 'tap', optional: true, say: 'Tick what you got right.' },
  ],
  path: [
    { at: 'path-go', gesture: 'tap', say: 'Finish the first course and watch the signal.' },
    { at: 'path-go', gesture: 'tap', say: 'Finish the second course.' },
    { at: 'path-fork', gesture: 'tap', say: 'Choose which way to go.' },
    { at: 'path-go', gesture: 'tap', say: 'Finish the course you chose.' },
    { at: 'path-certificate', gesture: 'watch', say: 'See your sample certificate.' },
  ],
  lesson: [
    { at: 'lesson-next', gesture: 'tap', say: 'Go on to Practise.' },
    { at: 'lesson-choices', gesture: 'tap', say: 'Choose the fraction the boat has crossed.' },
    { at: 'lesson-explore', gesture: 'tap', say: 'Open Explore.' },
    { at: 'lesson-distance', gesture: 'slide', to: 4, shows: '4/4', say: 'Sail the boat to the end.' },
  ],
} satisfies Record<string, readonly GuideStep[]>;
export type PageGuideId = keyof typeof PAGE_GUIDES;
