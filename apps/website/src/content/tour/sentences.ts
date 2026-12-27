import type { CommaPuzzle } from '@/lib/tour/commas';

export type SceneName = 'pot' | 'cook' | 'free' | 'pile' | 'student-asleep' | 'teacher-asleep';

/** Three sentences that change their meaning when a comma moves. */
export const SENTENCES: readonly CommaPuzzle<SceneName>[] = [
  {
    id: 'amma',
    goal: 'Amma (Mum) is in trouble. Save her with one comma.',
    words: ['Let’s', 'cook', 'Amma'],
    end: '!',
    commas: 1,
    readings: {
      '': { says: 'Amma is what’s for dinner.', scene: 'pot' },
      '1': { says: 'You’re asking Amma to cook with you.', scene: 'cook', solved: true },
    },
    hints: { '*': '“Let’s” and “cook” belong together. Try the other gap.' },
  },
  {
    id: 'homework',
    goal: 'Good news. One comma can spoil it.',
    words: ['No', 'more', 'homework'],
    end: '!',
    commas: 1,
    readings: {
      '': { says: 'It’s finished. There’s none left.', scene: 'free' },
      '0': { says: '“Can we stop?” “No. Here’s more homework.”', scene: 'pile', solved: true },
    },
    hints: { '*': 'Now you’re talking to the homework. Try the other gap.' },
  },
  {
    id: 'asleep',
    goal: 'Wake the student up. This one takes two commas.',
    words: ['The', 'teacher', 'said', 'the', 'student', 'is', 'asleep'],
    end: '.',
    commas: 2,
    readings: {
      '': { says: 'The teacher is talking. The student is asleep.', scene: 'student-asleep' },
      '1,4': { says: 'The student is talking. The teacher is asleep.', scene: 'teacher-asleep', solved: true },
    },
    hints: {
      '1': 'That comma opens a gap. Another one has to close it.',
      '4': 'That comma closes a gap. Another one has to open it.',
      '*': 'Two commas can lift a few words out of the middle. Which words could be lifted out?',
    },
  },
];
