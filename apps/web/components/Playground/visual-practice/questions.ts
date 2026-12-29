export const SUBJECTS = ['Maths', 'English', 'Science'] as const;
export type Subject = (typeof SUBJECTS)[number];
type Fraction = { numerator: number; denominator: number };

/** What each answer looks like when it is drawn. */
export type Drawing =
  /** Two parts laid end to end, with the chosen answer underneath on the same scale. */
  | { kind: 'bars'; parts: readonly [Fraction, Fraction]; answer: Fraction }
  /** When the action happens. The question's own fact is that it began at `since` and is still true. */
  | { kind: 'time'; since: string; from: number; to: number; now: number; fades?: boolean }
  /** Where something is after each second. */
  | { kind: 'motion'; positions: readonly [number, number, number, number, number, number]; upright?: boolean; pull?: number };

export interface Option { text: string; says: string; drawing: Drawing }
export interface Question { ask: string; options: readonly [Option, Option, ...Option[]]; right: number }

const bars = (a: Fraction, b: Fraction) => (top: number, bottom: number): Drawing => ({ kind: 'bars', parts: [a, b], answer: { numerator: top, denominator: bottom } });
const f = (numerator: number, denominator: number): Fraction => ({ numerator, denominator });
const halfAndThird = bars(f(1, 2), f(1, 3));
const quarterAndHalf = bars(f(1, 4), f(1, 2));

export type QuestionBank = Readonly<Record<Subject, readonly [Question, ...Question[]]>>;

export const QUESTIONS: QuestionBank = {
  Maths: [
    {
      ask: 'What is 1/2 + 1/3?',
      right: 1,
      options: [
        { text: '2/5', says: 'Two fifths is less than the half you started with. Adding a third can’t make it smaller.', drawing: halfAndThird(2, 5) },
        { text: '5/6', says: 'Cut both into sixths: three sixths and two sixths make five sixths.', drawing: halfAndThird(5, 6) },
        { text: '2/6', says: 'Two sixths is only one of the two pieces. The half has gone missing.', drawing: halfAndThird(2, 6) },
      ],
    },
    {
      ask: 'What is 1/4 + 1/2?',
      right: 2,
      options: [
        { text: '2/6', says: 'Two sixths is less than one half. Express both fractions in quarters before adding them.', drawing: quarterAndHalf(2, 6) },
        { text: '1/6', says: 'One sixth is smaller than either piece.', drawing: quarterAndHalf(1, 6) },
        { text: '3/4', says: 'The half is two quarters. One more quarter makes three.', drawing: quarterAndHalf(3, 4) },
      ],
    },
  ],
  English: [
    {
      ask: 'Nimal still lives in Kandy. He ___ there since 2019.',
      right: 1,
      options: [
        { text: 'lived', says: '“Lived” suggests a finished period here. We need to connect 2019 to the present.', drawing: { kind: 'time', since: '2019', from: 0.3, to: 0.52, now: 0.78 } },
        { text: 'has lived', says: 'It began in 2019 and it’s still true. That’s what “has lived” is for.', drawing: { kind: 'time', since: '2019', from: 0.3, to: 0.78, now: 0.78 } },
        { text: 'lives', says: '“Lives” describes the present. Use the present perfect to show that Nimal moved there in 2019 and still lives there.', drawing: { kind: 'time', since: '2019', from: 0.66, to: 0.9, now: 0.78, fades: true } },
      ],
    },
    {
      ask: 'We are still at the bus stop. We ___ for the bus since seven o’clock.',
      right: 2,
      options: [
        { text: 'waited', says: '“Waited” is over. If the bus still hasn’t come, the waiting hasn’t stopped.', drawing: { kind: 'time', since: '7:00', from: 0.3, to: 0.55, now: 0.78 } },
        { text: 'are waiting', says: '“Are waiting” describes what we’re doing now. Use “have been waiting” to show how long we’ve been here.', drawing: { kind: 'time', since: '7:00', from: 0.68, to: 0.88, now: 0.78, fades: true } },
        { text: 'have been waiting', says: 'It began at seven and it’s still going on now.', drawing: { kind: 'time', since: '7:00', from: 0.3, to: 0.78, now: 0.78 } },
      ],
    },
  ],
  Science: [
    {
      ask: 'A puck glides across level ice with zero resultant force. What happens next?',
      right: 2,
      options: [
        { text: 'It slows down and stops', says: 'The gaps would shrink if a resultant force acted against the puck’s motion. Here the resultant force is zero.', drawing: { kind: 'motion', positions: [0, 0.3, 0.52, 0.66, 0.73, 0.76] } },
        { text: 'It speeds up', says: 'The gaps would grow if a resultant force acted in the direction of motion. Here the resultant force is zero.', drawing: { kind: 'motion', positions: [0, 0.06, 0.18, 0.36, 0.6, 0.9] } },
        { text: 'It keeps the same speed', says: 'Equal gaps, second after second. The ice balances the puck’s weight. With zero resultant force, its speed and direction stay the same.', drawing: { kind: 'motion', positions: [0, 0.18, 0.36, 0.54, 0.72, 0.9] } },
      ],
    },
    {
      ask: 'A lift moves straight up at constant speed. Only the cable and gravity act on it. How does the upward force from the cable compare with the lift’s weight?',
      right: 1,
      options: [
        { text: 'Greater than the weight', says: 'Then the lift would keep getting faster, so the gaps would grow.', drawing: { kind: 'motion', upright: true, pull: 1.5, positions: [0, 0.06, 0.18, 0.36, 0.6, 0.9] } },
        { text: 'The same as the weight', says: 'The two forces cancel out, so the speed doesn’t change. Equal gaps, all the way up.', drawing: { kind: 'motion', upright: true, pull: 1, positions: [0, 0.18, 0.36, 0.54, 0.72, 0.9] } },
        { text: 'Less than the weight', says: 'Then the lift would slow down, so the gaps would shrink.', drawing: { kind: 'motion', upright: true, pull: 0.5, positions: [0, 0.3, 0.52, 0.66, 0.73, 0.76] } },
      ],
    },
  ],
};
