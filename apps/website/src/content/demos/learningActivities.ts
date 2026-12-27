/** The Playground and Virtual Labs activities offered on the public home page. */

export type DemoId = 'assistant' | 'playground' | 'labs';
export type PlaygroundActivityId = 'fractions' | 'geometry' | 'graph' | 'cell' | 'momentum';
export type LabId = 'momentum' | 'circuit' | 'refraction';
export type Subject = 'Maths' | 'Science' | 'English';

export interface ActivityInfo<Id extends string> {
  id: Id;
  name: string;
  subject: Subject;
  strand: string;
  /** What a visitor does, in one short line. */
  goal: string;
}

export const PLAYGROUND_ACTIVITIES: ActivityInfo<PlaygroundActivityId>[] = [
  { id: 'fractions', name: 'Equivalent fractions', subject: 'Maths', strand: 'Fractions', goal: 'Cut the bar into smaller parts and watch what stays the same.' },
  { id: 'geometry', name: 'Area and perimeter', subject: 'Maths', strand: 'Geometry', goal: 'Drag a corner of the rectangle and watch both measurements.' },
  { id: 'graph', name: 'Graph explorer', subject: 'Maths', strand: 'Algebra', goal: 'Change a, b and c, and see what each one does to the curve.' },
  { id: 'cell', name: 'Plant cell', subject: 'Science', strand: 'Biology', goal: 'Turn the cell around and choose a part to see what it does.' },
  { id: 'momentum', name: 'Mass and velocity', subject: 'Science', strand: 'Physics', goal: 'See momentum as an area, then take your carts to the lab.' },
];

export const LABS: ActivityInfo<LabId>[] = [
  { id: 'momentum', name: 'Momentum', subject: 'Science', strand: 'Physics', goal: 'Set two carts moving and see what happens when they meet.' },
  { id: 'circuit', name: 'Electric circuit', subject: 'Science', strand: 'Physics', goal: 'Change the voltage and resistance, and watch the bulb.' },
  { id: 'refraction', name: 'Light and refraction', subject: 'Science', strand: 'Physics', goal: 'Aim a ray of light at water or glass and see where it goes.' },
];

export interface DemoInfo {
  id: DemoId;
  /** The word that opens it from the headline. */
  verb: string;
  name: string;
  headline: string;
  copy: string;
}

export const DEMOS: DemoInfo[] = [
  {
    id: 'assistant',
    verb: 'Ask.',
    name: 'AI Assistant',
    headline: 'Meet your personal study assistant.',
    copy: 'Stuck on a difficult topic? Ask for an explanation, explore an example or test your understanding.',
  },
  {
    id: 'playground',
    verb: 'Explore.',
    name: 'Playground',
    headline: 'Don’t just read it. Play with it.',
    copy: 'Move sliders, change values and discover how concepts work through instant visual feedback.',
  },
  {
    id: 'labs',
    verb: 'Experiment.',
    name: 'Virtual Labs',
    headline: 'A science laboratory at your fingertips.',
    copy: 'Change the conditions, run experiments and discover how scientific principles work.',
  },
];

/** What the invitation says after each kind of finished preview. */
export const PORTAL_CTA = {
  assistant: 'Continue Learning in Studytomy',
  check: 'Explore Studytomy Portal',
  maths: 'Explore More Practice Activities',
  cell: 'Explore Interactive Science',
  lab: 'Discover More Experiments',
} as const;
export type PortalCtaId = keyof typeof PORTAL_CTA;
