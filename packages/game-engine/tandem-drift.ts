import { levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';
import { spoken } from './words';

/**
 * Grade 11 English (Sri Lanka), Unit 8, Reading Is Fun: conjunctions of
 * time, reason, contrast, addition and alternatives. Asha and Ren ride
 * separate transparent floors; Ren always rides from mark 3 to mark 5 and
 * Asha's two-interval ride can start at 0, 1, 3 or 6. A shared endpoint has
 * no overlapping duration.
 */

export const STARTS: readonly number[] = [0, 1, 3, 6];
export const REN_FROM = 3;
export const REN_TO = 5;
export const TIME_LINKS = ['while', 'until', 'after'] as const;
export const CLAUSE_LINKS = ['and', 'because', 'but', 'or'] as const;
export type Lane = 'A' | 'B' | 'C';
export const LANES: readonly Lane[] = ['A', 'B', 'C'];

export interface LaneInfo {
  readonly lane: Lane;
  /** What the lane does, in words a reader can check against the drawing. */
  readonly feature: string;
  /** Drawing kind for the overhead track. */
  readonly shape:
    | 'straight'
    | 'bend'
    | 'double'
    | 'fork'
    | 'stamps'
    | 'rim'
    | 'wave'
    | 'flags'
    | 'suns'
    | 'blank';
}

export interface ScoreInfo {
  /** Asha's opening clause, such as “I turn”. */
  readonly asha: string;
  /** Ren's action in the present form, such as “circles the spot”. */
  readonly ren: string;
  /** Ren's action after “starts to”, such as “circle the spot”. */
  readonly renBase: string;
}

export interface ForkInfo {
  readonly lanes: readonly LaneInfo[];
  /** Sentence before the conjunction, with {lane} for the chosen letter. */
  readonly before: string;
  /** Sentence after the conjunction, without its final full stop. */
  readonly after: string;
}

export type DriftData =
  | {
      readonly mode: 'score';
      readonly scene: string;
      readonly score: ScoreInfo;
      readonly accepted: readonly (readonly [number, string])[];
    }
  | {
      readonly mode: 'fork';
      readonly scene: string;
      readonly fork: ForkInfo;
      readonly accepted: readonly (readonly [Lane, string])[];
    }
  | {
      readonly mode: 'duet';
      readonly scene: string;
      readonly score: ScoreInfo;
      readonly fork: ForkInfo;
      readonly accepted: readonly (readonly [number, string, Lane, string])[];
    };

const ID = 'tandem-drift';
export const DATA: Readonly<Record<string, DriftData>> = {
  [`${ID}-l1`]: {
    mode: 'score',
    scene: 'rings',
    score: {
      asha: 'I turn',
      ren: 'circles the spot',
      renBase: 'circle the spot',
    },
    accepted: [[3, 'while']],
  },
  [`${ID}-l2`]: {
    mode: 'fork',
    scene: 'rim',
    fork: {
      lanes: [
        { lane: 'A', feature: 'passes a cone', shape: 'straight' },
        { lane: 'B', feature: 'reaches a brass rim', shape: 'rim' },
        { lane: 'C', feature: 'reaches a flag', shape: 'straight' },
      ],
      before: 'I choose lane {lane}',
      after: 'it leads to the brass rim',
    },
    accepted: [['B', 'because']],
  },
  [`${ID}-l3`]: {
    mode: 'score',
    scene: 'stripe',
    score: {
      asha: 'I ride my lap',
      ren: 'crosses the stripe',
      renBase: 'cross the stripe',
    },
    accepted: [[6, 'after']],
  },
  [`${ID}-l4`]: {
    mode: 'fork',
    scene: 'hook',
    fork: {
      lanes: [
        {
          lane: 'A',
          feature: 'looks wide and runs straight',
          shape: 'straight',
        },
        {
          lane: 'B',
          feature: 'looks narrow and doubles back',
          shape: 'double',
        },
        { lane: 'C', feature: 'looks wide and doubles back', shape: 'double' },
      ],
      before: 'Lane {lane} looks wide',
      after: 'it doubles back',
    },
    accepted: [['C', 'but']],
  },
  [`${ID}-l5`]: {
    mode: 'duet',
    scene: 'stamps',
    score: {
      asha: 'I ride the bend',
      ren: 'turns a corner',
      renBase: 'turn a corner',
    },
    fork: {
      lanes: [
        {
          lane: 'A',
          feature: 'touches the star and the moon',
          shape: 'stamps',
        },
        { lane: 'B', feature: 'touches only the star', shape: 'bend' },
        { lane: 'C', feature: 'touches only the moon', shape: 'bend' },
      ],
      before: 'On lane {lane} I collect a star',
      after: 'a moon',
    },
    accepted: [[3, 'while', 'A', 'and']],
  },
  [`${ID}-l6`]: {
    mode: 'score',
    scene: 'relay',
    score: {
      asha: 'I coast',
      ren: 'pedals across the depot',
      renBase: 'pedal across the depot',
    },
    accepted: [[1, 'until']],
  },
  [`${ID}-l7`]: {
    mode: 'fork',
    scene: 'fork',
    fork: {
      lanes: [
        { lane: 'A', feature: 'ends at a cone', shape: 'straight' },
        {
          lane: 'B',
          feature: 'splits so the rider can reach one bell or one flag',
          shape: 'fork',
        },
        {
          lane: 'C',
          feature: 'passes both the bell and the flag in a row, with no bypass',
          shape: 'straight',
        },
      ],
      before: 'On lane {lane} I can reach a bell',
      after: 'a flag',
    },
    accepted: [['B', 'or']],
  },
  [`${ID}-l8`]: {
    mode: 'duet',
    scene: 'wheel',
    score: {
      asha: 'I trace the arc',
      ren: 'circles the hub',
      renBase: 'circle the hub',
    },
    fork: {
      lanes: [
        {
          lane: 'A',
          feature: 'supplies two rim halves that join only during overlap',
          shape: 'rim',
        },
        {
          lane: 'B',
          feature: 'leaves a single straight line',
          shape: 'straight',
        },
        {
          lane: 'C',
          feature:
            'supplies a wave that follows Ren’s stroke only after a one-mark pause',
          shape: 'wave',
        },
      ],
      before: 'I choose lane {lane}',
      after: 'it completes our design',
    },
    accepted: [
      [3, 'while', 'A', 'because'],
      [6, 'after', 'C', 'because'],
    ],
  },
  [`${ID}-r1`]: {
    mode: 'score',
    scene: 'ribbon',
    score: { asha: 'I wave', ren: 'turns', renBase: 'turn' },
    accepted: [[1, 'until']],
  },
  [`${ID}-r2`]: {
    mode: 'fork',
    scene: 'arch',
    fork: {
      lanes: [
        { lane: 'A', feature: 'reaches the arch', shape: 'bend' },
        { lane: 'B', feature: 'reaches a banner', shape: 'straight' },
        { lane: 'C', feature: 'reaches a cone', shape: 'straight' },
      ],
      before: 'I take lane {lane}',
      after: 'it runs under the arch',
    },
    accepted: [['A', 'because']],
  },
  [`${ID}-r3`]: {
    mode: 'duet',
    scene: 'flags',
    score: { asha: 'I turn', ren: 'weaves', renBase: 'weave' },
    fork: {
      lanes: [
        { lane: 'A', feature: 'passes blue only', shape: 'flags' },
        { lane: 'B', feature: 'passes gold only', shape: 'flags' },
        { lane: 'C', feature: 'passes blue and gold', shape: 'flags' },
      ],
      before: 'On lane {lane} I pass blue',
      after: 'gold',
    },
    accepted: [[6, 'after', 'C', 'and']],
  },
  [`${ID}-bonus`]: {
    mode: 'duet',
    scene: 'suns',
    score: { asha: 'I glide', ren: 'rolls', renBase: 'roll' },
    fork: {
      lanes: [
        { lane: 'A', feature: 'is blank', shape: 'blank' },
        {
          lane: 'B',
          feature: 'draws overlapping suns during simultaneous motion',
          shape: 'suns',
        },
        {
          lane: 'C',
          feature: 'draws twin rising suns with a one-mark gap',
          shape: 'suns',
        },
      ],
      before: 'I use lane {lane}',
      after: 'it draws the suns',
    },
    accepted: [
      [3, 'while', 'B', 'because'],
      [6, 'after', 'C', 'because'],
    ],
  },
};

export function driftData(level: Level): DriftData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No tandem-drift data for ${level.id}`);
  return data;
}

/** Asha's sentence for a score setup, with the until form handled. */
export function scoreSentence(score: ScoreInfo, link: unknown): string {
  if (link === 'until')
    return `${score.asha} until Ren starts to ${score.renBase}.`;
  return `${score.asha} ${String(link)} Ren ${score.ren}.`;
}

/** Asha's sentence for a fork setup. */
export function forkSentence(
  fork: ForkInfo,
  lane: unknown,
  link: unknown,
): string {
  return `${fork.before.replace('{lane}', String(lane))} ${String(link)} ${fork.after}.`;
}

/** Every drafted commentary sentence for a setup, in reading order. */
export function commentary(data: DriftData, setup: Setup): string[] {
  const lines: string[] = [];
  if (data.mode !== 'fork')
    lines.push(scoreSentence(data.score, setup.timeLink));
  if (data.mode !== 'score')
    lines.push(forkSentence(data.fork, setup.lane, setup.link));
  return lines;
}

/** How Asha's strip sits against Ren's 3-to-5 ride, in words. */
export function timingWords(start: number): string {
  if (start === 3) return 'exactly together with Ren, sharing the whole ride';
  if (start === 1) return 'ending at mark three, the moment Ren starts';
  if (start === 6) return 'starting at mark six, one mark after Ren finishes';
  return 'ending at mark two, leaving a gap before Ren starts';
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'drift-l1-touch':
    'Our marks touch at three. Do we spend any time moving together?',
  'drift-l2-and': 'And adds another fact. Which link answers why?',
  'drift-l3-together':
    'Starting at three puts us together. Measure from the end of Ren’s crossing.',
  'drift-l4-entrance':
    'The entrance matches. Follow the lane all the way back.',
  'drift-l5-or': 'Or offers a choice. The trail needs both prints.',
  'drift-l6-gap': 'Zero ends the coast at two. Ren is still waiting then.',
  'drift-l7-both':
    'C makes the rider pass both. Look for a split before the prizes.',
  'drift-l8-settle':
    'C needs the earlier trail to settle. Does your strip leave that pause?',
  'drift-r1-late': 'Three would start your wave too late.',
  'drift-r2-surprise': 'But suggests a surprise. Give the reason instead.',
  'drift-r3-gold': 'A misses gold. Find the lane that passes both colours.',
  'drift-bonus-rhythm': 'Check the lane against the rhythm.',
};

function judge(data: DriftData, short: string, setup: Setup): Verdict {
  // Check the start, time link, lane and clause link in order, skipping
  // absent controls. In the finale and encore the start determines the
  // eligible lane, so a wheel timing with a wave lane is rejected even
  // when both sentences are grammatical.
  const rows: readonly (readonly unknown[])[] = data.accepted;
  let eligible = rows;
  if (data.mode !== 'fork') {
    eligible = rows.filter((row) => row[0] === Number(setup.start));
    if (eligible.length === 0) {
      if (short === 'l1' && Number(setup.start) === 1)
        return no('drift-l1-touch');
      if (short === 'l3' && Number(setup.start) === 3)
        return no('drift-l3-together');
      if (short === 'l6' && Number(setup.start) === 0)
        return no('drift-l6-gap');
      if (short === 'r1' && Number(setup.start) === 3)
        return no('drift-r1-late');
      return no('drift-start');
    }
    if (!eligible.some((row) => row[1] === setup.timeLink))
      return no('drift-time');
  }
  if (data.mode !== 'score') {
    const laneAt = data.mode === 'fork' ? 0 : 2;
    const linkAt = data.mode === 'fork' ? 1 : 3;
    if (!eligible.some((row) => row[laneAt] === setup.lane)) {
      if (short === 'l4' && setup.lane === 'A') return no('drift-l4-entrance');
      if (short === 'l7' && setup.lane === 'C') return no('drift-l7-both');
      if (short === 'l8' && setup.lane === 'C' && Number(setup.start) === 3)
        return no('drift-l8-settle');
      if (short === 'r3' && setup.lane === 'A') return no('drift-r3-gold');
      if (short === 'bonus') return no('drift-bonus-rhythm');
      return no('drift-lane');
    }
    if (!eligible.some((row) => row[linkAt] === setup.link)) {
      if (short === 'l2' && setup.link === 'and') return no('drift-l2-and');
      if (short === 'l5' && setup.link === 'or') return no('drift-l5-or');
      if (short === 'r2' && setup.link === 'but')
        return no('drift-r2-surprise');
      return no('drift-link');
    }
  }
  return yes;
}

const timing = levelsFor('timing', 'score');
const link = levelsFor('link', 'fork');
const sequence = levelsFor('sequence', 'duet');

export const tandemDrift: GameDefinition = {
  id: 'tandem-drift',
  title: 'Tandem Drift',
  genre: 'Tactical BMX choreography in a converted bus depot',
  setting:
    'A converted bus depot where Asha and Ren ride separate floors made from transparent tiles, and their glowing tyre marks overlap when viewed from above.',
  role: 'Choreographer',
  guide: {
    name: 'Asha',
    description:
      'one of the two riders, who speaks the commentary that must explain what the audience sees',
  },
  intro: [
    'From here we’re on different floors. From up there we can draw with two wheels.',
    'A stroke on one floor can complete a shape on the other, even when Ren and I never meet.',
    'Place the actions. Tell the riders how their parts fit together.',
  ],
  invitation: 'Take the roof camera',
  mission:
    'Complete eight routines to switch on the roof display, finishing with a revolving split wheel or a wave that rolls across both floors.',
  testLabel: 'Run the routine',
  skills: [
    {
      id: 'timing',
      label: 'Connect actions in time',
      objective: 'Place two actions in time and express their relationship.',
      mechanic: 'Move Asha’s ride under Ren’s and fit a spoken link.',
      evidence:
        'Both the placement and the clause describe the requested timing.',
    },
    {
      id: 'link',
      label: 'Express a relationship',
      objective: 'Connect two clauses to explain a physical route.',
      mechanic: 'Trace a lane and join two statements about its features.',
      evidence:
        'The route supports both clauses and the link expresses the requested intention.',
    },
    {
      id: 'sequence',
      label: 'Make a coherent routine',
      objective: 'Coordinate timing and meaning across a two-sentence routine.',
      mechanic: 'Combine timing, route and commentary.',
      evidence: 'Both lines match the same feasible design.',
    },
  ],
  levels: [
    timing(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'Side by side',
        story: 'The top camera needs both circles moving together.',
        task: 'Match both ends of Ren’s ride. Say that the turns overlap.',
        hints: [
          'Find the top strip.',
          'Match both starts.',
          'Set 3 and while.',
        ],
        success: 'We shared the whole turn.',
        support: 'A bracket shows the shared duration between the two strips.',
      },
      { start: '3', timeLink: 'while' },
      { start: '1', timeLink: 'while' },
      { start: '3', timeLink: 'while' },
    ),
    link(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The brass rim',
        story: 'I want the gold reflection. Tell them why I chose my lane.',
        task: 'Reach the rim and state the reason for choosing that lane.',
        hints: [
          'Follow the yellow ring symbol.',
          'B ends at the rim.',
          'Use B and because.',
        ],
        success: 'The second part gives my reason.',
        support: 'A trail is projected from Asha’s goal back to her choice.',
      },
      { lane: 'B', link: 'because' },
      { lane: 'A', link: 'and' },
      { lane: 'B', link: 'because' },
    ),
    timing(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The vanishing stripe',
        story: 'Let the stripe go dark for one whole interval first.',
        task: 'Start Asha’s lap one mark after Ren finishes crossing. Match the words.',
        hints: [
          'Find Ren’s last mark.',
          'Count one more from five.',
          'Place 6 and after.',
        ],
        success: 'First Ren, then me.',
        support: 'The empty interval from 5 to 6 is outlined.',
      },
      { start: '6', timeLink: 'after' },
      { start: '3', timeLink: 'after' },
      { start: '6', timeLink: 'after' },
    ),
    link(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The wide way round',
        story: 'The wide entrance hides a surprising turn.',
        task: 'Find the wide lane with a return bend. Emphasise the surprise.',
        hints: [
          'Eliminate the narrow entrance.',
          'C turns back.',
          'Use C and but.',
        ],
        success: 'But makes the turn sound unexpected.',
        support: 'Each entrance is placed beside its exit arrow.',
      },
      { lane: 'C', link: 'but' },
      { lane: 'A', link: 'because' },
      { lane: 'C', link: 'but' },
    ),
    sequence(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'Two stamps',
        story: 'I want both stamps in a single ride.',
        task: 'Ride together throughout. Describe both marks as things you collect.',
        hints: [
          'Align the riders.',
          'Follow the only double stamp.',
          'Use 3, while, A, and.',
        ],
        success: 'One route did both jobs.',
        support: 'Two stamp outlines are placed on the lower score strip.',
      },
      { start: '3', timeLink: 'while', lane: 'A', link: 'and' },
      { start: '6', timeLink: 'after', lane: 'B', link: 'or' },
      { start: '3', timeLink: 'while', lane: 'A', link: 'and' },
    ),
    timing(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The handover',
        story: 'There can be no gap and no time together.',
        task: 'Keep Asha coasting right up to the moment Ren starts to pedal. Then stop Asha.',
        hints: [
          'Aim for an end at three.',
          'Count back two.',
          'Place 1 and until.',
        ],
        success: 'The end of my movement is his start.',
        support: 'A vertical baton is placed at mark 3.',
      },
      { start: '1', timeLink: 'until' },
      { start: '0', timeLink: 'until' },
      { start: '1', timeLink: 'until' },
    ),
    link(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The forked ribbon',
        story: 'Our guest should be able to choose just one ending.',
        task: 'Set up the fork. Offer two alternatives.',
        hints: [
          'Find the branching lane.',
          'Offer alternatives.',
          'Choose B and or.',
        ],
        success: 'A rider gets a choice.',
        support: 'Each branch of the fork is traced separately.',
      },
      { lane: 'B', link: 'or' },
      { lane: 'C', link: 'and' },
      { lane: 'B', link: 'or' },
    ),
    sequence(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'A roof full of wheels',
        story:
          'Same floor, same riders. Which picture should we put over the city?',
        task: 'Make the split wheel together or draw the wave in succession. Explain why you chose the lane.',
        hints: [
          'Choose a shape.',
          'A overlaps. C follows.',
          'Try 3, while, A, because.',
        ],
        success: 'Two halves, one wheel!',
        support:
          'Still diagrams of both shapes are offered beside their required timing.',
      },
      { start: '3', timeLink: 'while', lane: 'A', link: 'because' },
      { start: '3', timeLink: 'after', lane: 'C', link: 'and' },
      { start: '3', timeLink: 'while', lane: 'A', link: 'because' },
    ),
  ],
  reviews: [
    timing(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Ribbon drop',
        story: 'The flag drops at his first move.',
        task: 'Stop waving exactly when Ren begins.',
        hints: ['Locate the start.', 'Finish at three.', 'Use 1 and until.'],
        success: 'No gap.',
        support: 'The flag is pinned at the shared endpoint, mark 3.',
      },
      { start: '1', timeLink: 'until' },
      { start: '3', timeLink: 'until' },
      { start: '1', timeLink: 'until' },
    ),
    link(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Secret arch',
        story: 'I need shelter.',
        task: 'Choose the arch and give your reason.',
        hints: ['Track the arch.', 'Give the reason.', 'A and because.'],
        success: 'Dry wheels.',
        support: 'The covered tiles under the arch are outlined.',
      },
      { lane: 'A', link: 'because' },
      { lane: 'B', link: 'but' },
      { lane: 'A', link: 'because' },
    ),
    sequence(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Spare flags',
        story: 'Both colours after his turn.',
        task: 'Start one mark after Ren finishes. Add both colours.',
        hints: ['Start later.', 'Collect two.', 'Use 6, after, C, and.'],
        success: 'Both colours!',
        support: 'The pause and the two flags are combined in one diagram.',
      },
      { start: '6', timeLink: 'after', lane: 'C', link: 'and' },
      { start: '1', timeLink: 'until', lane: 'A', link: 'or' },
      { start: '6', timeLink: 'after', lane: 'C', link: 'and' },
    ),
  ],
  bonus: sequence(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Two suns',
      story: 'Let the roof wake up.',
      task: 'Choose joined or successive suns. Explain the route.',
      hints: ['B joins.', 'C follows.', 'Try 3, while, B, because.'],
      success: 'Morning!',
      support: 'The two timing strips are superimposed.',
    },
    { start: '3', timeLink: 'while', lane: 'B', link: 'because' },
    { start: '1', timeLink: 'until', lane: 'A', link: 'but' },
    { start: '3', timeLink: 'while', lane: 'B', link: 'because' },
  ),
  misconceptions: {
    'drift-start': 'Compare both ends of the strips.',
    'drift-time': 'Are we overlapping, stopping at a point or following?',
    'drift-lane': 'Trace the whole lane.',
    'drift-link': 'Does the commentary give the relationship requested?',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Roof Designer',
    bounceBack: 'Fresh Tyres',
    secure: 'Two Tracks',
  },
  collectible: 'routine tile',
  recap: [
    'While can overlap. Until sets an endpoint.',
    'The other links tell us why, what surprises us or how choices fit together.',
    'Each link controls its own pair of clauses, and the words must match the picture.',
  ],
  sceneNotes:
    'An overhead plan of two transparent depot floors linked to a two-row movement timeline. Ren rides from mark 3 to mark 5 on the upper floor; Asha’s two-interval strip slides beneath. Start and finish marks and the spoken clauses stay visible during playback. Comparing endings reopens the finale with the other lane selected; the design challenge cuts a two-shot trailer with one shared movement and one handover.',
  controls: (level) => {
    const data = driftData(level);
    const start = choice(
      'start',
      'Asha’s start mark',
      Object.fromEntries(
        STARTS.map((mark) => [
          String(mark),
          `Start at mark ${mark}, finish at mark ${mark + 2}`,
        ]),
      ),
    );
    const timeLink = choice('timeLink', 'Time link', {
      while: 'while',
      until: 'until',
      after: 'after',
    });
    const lane =
      data.mode === 'score'
        ? null
        : choice(
            'lane',
            'Lane',
            Object.fromEntries(
              data.fork.lanes.map((info) => [
                info.lane,
                `Lane ${info.lane} — ${info.feature}`,
              ]),
            ),
          );
    const link = choice('link', 'Clause link', {
      and: 'and',
      because: 'because',
      but: 'but',
      or: 'or',
    });
    if (data.mode === 'score') return [start, timeLink];
    if (data.mode === 'fork') return [lane!, link];
    return [start, timeLink, lane!, link];
  },
  evaluate: (level, setup) =>
    judge(driftData(level), level.id.slice(ID.length + 1), setup),
  successLine: (level, setup) => {
    if (level.id === `${ID}-l8`)
      return Number(setup.start) === 6
        ? 'Your wave followed mine!'
        : 'Two halves, one wheel!';
    return level.success;
  },
  describe: (level, setup) => {
    const data = driftData(level);
    const parts: string[] = [
      'Asha and Ren ride on separate transparent floors.',
    ];
    if (data.mode !== 'fork') {
      const start = Number(setup.start);
      parts.push(
        `Ren rides from mark ${spoken(REN_FROM)} to mark ${spoken(REN_TO)}. Asha starts at mark ${spoken(start)} and finishes at mark ${spoken(start + 2)}, ${timingWords(start)}.`,
      );
    }
    if (data.mode !== 'score') {
      parts.push(
        `On Asha’s floor, ${data.fork.lanes
          .map((info) => `lane ${info.lane} ${info.feature}`)
          .join('; ')}. Asha chooses lane ${String(setup.lane)}.`,
      );
    }
    parts.push(`Commentary: “${commentary(data, setup).join(' ')}”`);
    return parts.join(' ');
  },
  ending: {
    label: 'Change the roof',
    invite:
      'Keep both links and the start mark for now. Predict which lane draws the other picture, then ride it.',
    question:
      'Both routines end at the same mark. Which conjunction joined the riders, and which one handed over?',
    alternate: (solved) => ({
      ...solved,
      lane: solved.lane === 'A' ? 'C' : 'A',
    }),
    name: (_level, setup) =>
      setup.lane === 'C' ? 'Wave in succession' : 'Split wheel together',
  },
};
