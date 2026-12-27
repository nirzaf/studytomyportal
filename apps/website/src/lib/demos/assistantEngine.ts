/**
 * Chooses a prepared answer for the assistant preview.
 *
 * Matching happens in the browser with a few word patterns. No question is sent,
 * stored or logged. A live service could later implement `AnswerSource` instead.
 */

import { TOPICS, topicById, type TopicId } from '@/content/demos/conversations';

export type AssistantAction = 'explain' | 'simpler' | 'example' | 'steps' | 'quiz' | 'flashcards';

export type AssistantReply =
  | { kind: 'answer'; topic: TopicId; action: AssistantAction }
  /** Nothing matched, so the interface offers the topics it does have. */
  | { kind: 'unsupported' };

export interface AnswerSource {
  reply(question: string, currentTopic: TopicId | null): AssistantReply;
}

export const MAX_QUESTION_LENGTH = 200;

/** Lower case, plain quotes and single spaces. Keeps the slash in fractions. */
export function normaliseQuestion(text: string): string {
  return text
    .slice(0, MAX_QUESTION_LENGTH)
    .toLowerCase()
    .replace(/[‘’“”'"`]/g, ' ')
    .replace(/[^a-z0-9/ ]+/g, ' ')
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Each pattern adds its weight. A topic needs at least 2 points to be chosen. */
const TOPIC_PATTERNS: Record<TopicId, [RegExp, number][]> = {
  'plant-cell': [
    [/\bplants?\b.*\bcells?\b|\bcells?\b.*\bplants?\b/, 3],
    [/\b(chloroplasts?|chlorophyll|organelles?|vacuoles?|mitochondri(a|on)|cell (wall|membrane)|cytoplasm|ribosomes?|golgi)\b/, 2],
    [/\bphotosynthesis\b/, 2],
    [/\bcells?\b/, 1],
    [/\b(biology|nucleus)\b/, 1],
  ],
  bonding: [
    [/\b(ionic|covalent)\b/, 3],
    [/\b(atoms?|chemical|molecules?|ions?)\b.*\bbond(s|ed|ing)?\b|\bbond(s|ed|ing)?\b.*\b(atoms?|chemical|molecules?|ions?)\b/, 3],
    [/\bbond(s|ed|ing)?\b/, 1],
    [/\b(atoms?|electrons?|chemistry)\b/, 1],
  ],
  collisions: [
    [/\bmomentum\b/, 3],
    [/\bcolli(de|des|ded|ding|sion|sions)\b/, 3],
    [/\b(crash(es|ed)?|bump(s|ed)?|hits?)\b.*\b(objects?|carts?|cars?|trolleys?|balls?)\b|\b(objects?|carts?|cars?|trolleys?|balls?)\b.*\b(crash(es|ed)?|bump(s|ed)?|hits?)\b/, 2],
    [/\b(mass|velocity)\b/, 1],
  ],
  fractions: [
    [/\b(equivalent|equal|same)\b.*\bfractions?\b|\bfractions?\b.*\b(equivalent|equal|same)\b/, 3],
    [/\b2\/3\b.*\b4\/6\b|\b4\/6\b.*\b2\/3\b/, 3],
    [/\btwo thirds\b.*\bfour sixths\b|\bfour sixths\b.*\btwo thirds\b/, 3],
    [/\bfractions?\b/, 2],
    [/\b(numerator|denominator)s?\b/, 2],
    [/\b\d+\/\d+\b.*\b(equal|same)\b|\b(equal|same)\b.*\b\d+\/\d+\b/, 2],
  ],
  'be-verbs': [
    // "is" and "are" turn up in almost every question, so they only count together with "am".
    [/\bis\b.*\bam\b|\bam\b.*\bare\b|\bam\b.*\bis\b|\bare\b.*\bam\b/, 3],
    [/\bis (or|and|vs|versus) are\b|\bare (or|and|vs|versus) is\b/, 3],
    [/\bverb (to )?be\b|\bbe verbs?\b/, 3],
    [/\b(grammar|verbs?)\b/, 1],
  ],
};

const ACTION_PATTERNS: [AssistantAction, RegExp][] = [
  ['flashcards', /\bflash ?cards?\b|\brevis(e|ion)\b/],
  ['simpler', /\bsimpl(e|er|y|ify)\b|\beasier\b|\bconfus(ed|ing)\b|\b(don t|do not|dont) (understand|get it)\b/],
  ['example', /\bexamples?\b/],
  ['quiz', /\bquiz\b|\btest me\b|\b(give|ask|set) me (a|another|some) questions?\b|\bcheck my\b/],
  ['steps', /\bstep(s| by step)?\b|\bwork(ed)? (it )?(out|through)\b/],
];

export function matchTopic(normalised: string): TopicId | null {
  let best: { id: TopicId; score: number } | null = null;
  for (const { id } of TOPICS) {
    const score = TOPIC_PATTERNS[id].reduce((sum, [pattern, weight]) => sum + (pattern.test(normalised) ? weight : 0), 0);
    if (score >= 2 && (!best || score > best.score)) best = { id, score };
  }
  return best?.id ?? null;
}

export function matchAction(normalised: string): AssistantAction | null {
  return ACTION_PATTERNS.find(([, pattern]) => pattern.test(normalised))?.[0] ?? null;
}

/** The prepared answers used on the public home page. */
export const sampleAnswers: AnswerSource = {
  reply(question, currentTopic) {
    const text = normaliseQuestion(question);
    const topic = matchTopic(text);
    const action = matchAction(text);
    if (topic) return { kind: 'answer', topic, action: action ?? 'explain' };
    // "Give me an example" only makes sense about something already on screen.
    if (action && currentTopic) return { kind: 'answer', topic: currentTopic, action };
    return { kind: 'unsupported' };
  },
};

/** Moves through a topic's questions, so "another question" is a different one. */
export function nextQuizIndex(topic: TopicId, asked: number): number {
  return asked % topicById(topic).quiz.length;
}
