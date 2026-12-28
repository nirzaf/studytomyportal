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
  { id: 'cell', name: 'Plant cell', subject: 'Science', strand: 'Biology', goal: 'Choose a part to see what it does. In 3D you can also turn the cell.' },
  { id: 'momentum', name: 'Mass and velocity', subject: 'Science', strand: 'Physics', goal: 'See momentum as an area, then take your carts to the lab.' },
];

export const LABS: ActivityInfo<LabId>[] = [
  { id: 'momentum', name: 'Momentum', subject: 'Science', strand: 'Physics', goal: 'Set two carts moving and see what happens when they meet.' },
  { id: 'circuit', name: 'Electric circuit', subject: 'Science', strand: 'Physics', goal: 'Change the voltage and resistance, and watch the bulb.' },
  { id: 'refraction', name: 'Light and refraction', subject: 'Science', strand: 'Physics', goal: 'Aim a ray of light at water or glass and see where it goes.' },
];

export interface DemoInfo {
  id: DemoId;
  name: string;
}

export const DEMOS: DemoInfo[] = [
  {
    id: 'assistant',
    name: 'AI Assistant',
  },
  {
    id: 'playground',
    name: 'Playground',
  },
  {
    id: 'labs',
    name: 'Virtual Labs',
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
