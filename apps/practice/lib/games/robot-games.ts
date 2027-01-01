import { levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';

/**
 * Grade 8 English (Sri Lanka), Units 07 and 08: the simple past and simple
 * future passive. The pupil directs a robot sports replay, moving the
 * close-up camera to the receiver while keeping the action, the day and the
 * doer accurate. Yesterday is a photograph with a solid border; tomorrow is
 * a blueprint plan with a dashed border.
 */

export type TeamId = 'zip' | 'moss' | 'twins';
export type Day = 'yesterday' | 'tomorrow';

export interface Team {
  /** Nameplate label, as printed under the robot. */
  readonly name: string;
  /** How the team reads at the start of a caption. */
  readonly subject: string;
  /** How the team reads after “by”. */
  readonly doer: string;
  readonly plural: boolean;
  /** Bib number shown on the robot. */
  readonly number: string;
}

export const TEAMS: Readonly<Record<TeamId, Team>> = {
  zip: {
    name: 'Zip',
    subject: 'Zip',
    doer: 'Zip',
    plural: false,
    number: '1',
  },
  moss: {
    name: 'Moss',
    subject: 'Moss',
    doer: 'Moss',
    plural: false,
    number: '2',
  },
  twins: {
    name: 'the twins',
    subject: 'The twins',
    doer: 'the twins',
    plural: true,
    number: '3',
  },
};
export const TEAM_IDS: readonly TeamId[] = ['zip', 'moss', 'twins'];
export const HELPERS: readonly string[] = ['was', 'were', 'will be'];

export const isTeam = (value: unknown): value is TeamId =>
  value === 'zip' || value === 'moss' || value === 'twins';

/** The helper a subject needs on a given day. */
export const correctHelper = (day: Day, plural: boolean): string =>
  day === 'tomorrow' ? 'will be' : plural ? 'were' : 'was';

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Whether a noun phrase such as “the banners” is plural. */
export const isPluralPhrase = (phrase: string): boolean =>
  /(?:s|twins)$/.test(phrase.trim().toLowerCase()) &&
  !/(?:ss|us)$/.test(phrase.trim().toLowerCase());

export interface CameraData {
  readonly mode: 'camera';
  readonly day: Day;
  /** The evidence line, shown in full beside the illustration. */
  readonly evidence: string;
  /** The fixed action plate, already a past participle. */
  readonly action: string;
  readonly receiver: TeamId;
  readonly doer: TeamId;
  /** The third team, doing a different job in the picture. */
  readonly bystander: TeamId;
  readonly bystanderJob: string;
  /** Which little scene the evidence panel draws. */
  readonly scene: 'tow' | 'photo' | 'escort' | 'inspect';
}

export interface Track {
  readonly day: Day;
  readonly evidence: string;
  /** Printed subject, such as “The flags”. */
  readonly subject: string;
  readonly plural: boolean;
  readonly doer: TeamId;
  /** The three printed forms of the verb, in tray order. */
  readonly forms: readonly [string, string, string];
  readonly participle: string;
  /** Prop drawn on this track. */
  readonly prop: string;
}

export interface GearsData {
  readonly mode: 'gears';
  readonly tracks: readonly [Track, Track];
}

export interface HandoverEvent {
  readonly day: Day;
  readonly evidence: string;
  readonly doer: TeamId;
  readonly prop: string;
  /** Which little scene this picture draws. */
  readonly scene: string;
}

export interface HandoverData {
  readonly mode: 'handover';
  readonly props: readonly [string, string, string];
  /** Six action tiles: two verb families of three printed forms. */
  readonly actions: readonly string[];
  readonly families: readonly [readonly string[], readonly string[]];
  readonly events: readonly [HandoverEvent, HandoverEvent];
  /** Which of the two pictured events the caption must report. */
  readonly target: 0 | 1;
  readonly prop: string;
  readonly helper: string;
  readonly action: string;
  readonly doer: TeamId;
  /** The complete, accurate caption of the other event. */
  readonly other: Setup;
}

export type RobotData = CameraData | GearsData | HandoverData;

const ID = 'robot-games';
export const DATA: Readonly<Record<string, RobotData>> = {
  [`${ID}-l1`]: {
    mode: 'camera',
    day: 'yesterday',
    evidence: 'Yesterday, Zip towed Moss. The twins watched from the stand.',
    action: 'towed',
    receiver: 'moss',
    doer: 'zip',
    bystander: 'twins',
    bystanderJob: 'watching from the stand',
    scene: 'tow',
  },
  [`${ID}-l2`]: {
    mode: 'gears',
    tracks: [
      {
        day: 'yesterday',
        evidence: 'Yesterday, Moss took the flags.',
        subject: 'The flags',
        plural: true,
        doer: 'moss',
        forms: ['take', 'took', 'taken'],
        participle: 'taken',
        prop: 'flags',
      },
      {
        day: 'tomorrow',
        evidence: 'Tomorrow, Zip will bring the rope.',
        subject: 'The rope',
        plural: false,
        doer: 'zip',
        forms: ['bring', 'brings', 'brought'],
        participle: 'brought',
        prop: 'rope',
      },
    ],
  },
  [`${ID}-l3`]: {
    mode: 'camera',
    day: 'yesterday',
    evidence: 'Yesterday, Moss photographed the twins. Zip held the backdrop.',
    action: 'photographed',
    receiver: 'twins',
    doer: 'moss',
    bystander: 'zip',
    bystanderJob: 'holding the backdrop',
    scene: 'photo',
  },
  [`${ID}-l4`]: {
    mode: 'gears',
    tracks: [
      {
        day: 'yesterday',
        evidence: 'Yesterday, the twins made the cup.',
        subject: 'The cup',
        plural: false,
        doer: 'twins',
        forms: ['make', 'makes', 'made'],
        participle: 'made',
        prop: 'cup',
      },
      {
        day: 'yesterday',
        evidence: 'Yesterday, Zip chose the ribbons.',
        subject: 'The ribbons',
        plural: true,
        doer: 'zip',
        forms: ['choose', 'chose', 'chosen'],
        participle: 'chosen',
        prop: 'ribbons',
      },
    ],
  },
  [`${ID}-l5`]: {
    mode: 'handover',
    props: ['the map', 'the cones', 'the tickets'],
    actions: ['draw', 'drew', 'drawn', 'take', 'took', 'taken'],
    families: [
      ['draw', 'drew', 'drawn'],
      ['take', 'took', 'taken'],
    ],
    events: [
      {
        day: 'yesterday',
        evidence: 'Yesterday, Moss drew the map.',
        doer: 'moss',
        prop: 'the map',
        scene: 'draw-map',
      },
      {
        day: 'yesterday',
        evidence: 'Then the twins took the map to the starting line.',
        doer: 'twins',
        prop: 'the map',
        scene: 'carry-map',
      },
    ],
    target: 0,
    prop: 'the map',
    helper: 'was',
    action: 'drawn',
    doer: 'moss',
    other: { prop: 'the map', helper: 'was', action: 'taken', doer: 'twins' },
  },
  [`${ID}-l6`]: {
    mode: 'camera',
    day: 'tomorrow',
    evidence: 'Tomorrow, the twins will escort Zip. Moss will wave a flag.',
    action: 'escorted',
    receiver: 'zip',
    doer: 'twins',
    bystander: 'moss',
    bystanderJob: 'waving a flag',
    scene: 'escort',
  },
  [`${ID}-l7`]: {
    mode: 'gears',
    tracks: [
      {
        day: 'yesterday',
        evidence: 'Yesterday, Zip gave the badges to the runners.',
        subject: 'The badges',
        plural: true,
        doer: 'zip',
        forms: ['give', 'gave', 'given'],
        participle: 'given',
        prop: 'badges',
      },
      {
        day: 'tomorrow',
        evidence: 'Tomorrow, Moss will give the medals to the judges.',
        subject: 'The medals',
        plural: true,
        doer: 'moss',
        forms: ['give', 'gave', 'given'],
        participle: 'given',
        prop: 'medals',
      },
    ],
  },
  [`${ID}-l8`]: {
    mode: 'handover',
    props: ['the ladder', 'the banners', 'the flag'],
    actions: ['make', 'makes', 'made', 'hang', 'hangs', 'hung'],
    families: [
      ['make', 'makes', 'made'],
      ['hang', 'hangs', 'hung'],
    ],
    events: [
      {
        day: 'yesterday',
        evidence: 'Yesterday, the twins made the banners.',
        doer: 'twins',
        prop: 'the banners',
        scene: 'make-banners',
      },
      {
        day: 'tomorrow',
        evidence:
          'Tomorrow, Zip will hang the banners above the finish gate. ' +
          'Moss will carry a ladder.',
        doer: 'zip',
        prop: 'the banners',
        scene: 'hang-banners',
      },
    ],
    target: 1,
    prop: 'the banners',
    helper: 'will be',
    action: 'hung',
    doer: 'zip',
    other: {
      prop: 'the banners',
      helper: 'were',
      action: 'made',
      doer: 'twins',
    },
  },
  [`${ID}-r1`]: {
    mode: 'camera',
    day: 'yesterday',
    evidence: 'Yesterday the twins inspected Moss.',
    action: 'inspected',
    receiver: 'moss',
    doer: 'twins',
    bystander: 'zip',
    bystanderJob: 'waiting by the gate',
    scene: 'inspect',
  },
  [`${ID}-r2`]: {
    mode: 'gears',
    tracks: [
      {
        day: 'yesterday',
        evidence: 'Yesterday Moss sold the tickets.',
        subject: 'The tickets',
        plural: true,
        doer: 'moss',
        forms: ['sell', 'sells', 'sold'],
        participle: 'sold',
        prop: 'tickets',
      },
      {
        day: 'tomorrow',
        evidence: 'Tomorrow Zip will write the list.',
        subject: 'The list',
        plural: false,
        doer: 'zip',
        forms: ['write', 'wrote', 'written'],
        participle: 'written',
        prop: 'list',
      },
    ],
  },
  [`${ID}-r3`]: {
    mode: 'handover',
    props: ['the crate', 'the tools', 'the cart'],
    actions: ['build', 'builds', 'built', 'take', 'took', 'taken'],
    families: [
      ['build', 'builds', 'built'],
      ['take', 'took', 'taken'],
    ],
    events: [
      {
        day: 'yesterday',
        evidence: 'Yesterday Zip built the crate.',
        doer: 'zip',
        prop: 'the crate',
        scene: 'build-crate',
      },
      {
        day: 'yesterday',
        evidence: 'Then Moss took it away.',
        doer: 'moss',
        prop: 'the crate',
        scene: 'carry-crate',
      },
    ],
    target: 1,
    prop: 'the crate',
    helper: 'was',
    action: 'taken',
    doer: 'moss',
    other: { prop: 'the crate', helper: 'was', action: 'built', doer: 'zip' },
  },
  [`${ID}-bonus`]: {
    mode: 'handover',
    props: ['the sign', 'the posters', 'the cones'],
    actions: ['draw', 'drew', 'drawn', 'bring', 'brings', 'brought'],
    families: [
      ['draw', 'drew', 'drawn'],
      ['bring', 'brings', 'brought'],
    ],
    events: [
      {
        day: 'yesterday',
        evidence: 'Yesterday Moss drew the sign.',
        doer: 'moss',
        prop: 'the sign',
        scene: 'draw-sign',
      },
      {
        day: 'tomorrow',
        evidence: 'Tomorrow the twins will bring it to the gate.',
        doer: 'twins',
        prop: 'the sign',
        scene: 'bring-sign',
      },
    ],
    target: 1,
    prop: 'the sign',
    helper: 'will be',
    action: 'brought',
    doer: 'twins',
    other: { prop: 'the sign', helper: 'was', action: 'drawn', doer: 'moss' },
  },
};

export function robotData(level: Level): RobotData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No robot data for ${level.id}`);
  return data;
}

const teamSubject = (value: unknown): string =>
  isTeam(value) ? TEAMS[value].subject : String(value);
const teamDoer = (value: unknown): string =>
  isTeam(value) ? TEAMS[value].doer : String(value);

/** The caption or captions the display shows for a setup. */
export function captions(data: RobotData, setup: Setup): string[] {
  if (data.mode === 'camera')
    return [
      `${teamSubject(setup.receiver)} ${String(setup.helper)} ` +
        `${data.action} by ${teamDoer(setup.doer)}.`,
    ];
  if (data.mode === 'gears')
    return data.tracks.map(
      (track, i) =>
        `${track.subject} ${String(setup[`t${i + 1}Helper`])} ` +
        `${String(setup[`t${i + 1}Form`])} by ${TEAMS[track.doer].doer}.`,
    );
  return [
    `${capital(String(setup.prop))} ${String(setup.helper)} ` +
      `${String(setup.action)} by ${teamDoer(setup.doer)}.`,
  ];
}

/** The day a helper puts an action on, whatever the evidence says. */
export const helperDay = (helper: unknown): Day =>
  helper === 'will be' ? 'tomorrow' : 'yesterday';

export interface Fault {
  /** The control the replay pauses at, or “event” for the wrong picture. */
  readonly key: string;
  readonly misconception: string;
}

const fault = (key: string, misconception: string): Fault => ({
  key,
  misconception,
});

/** Wrong helper: is it the wrong day, or the wrong number? */
function helperFault(
  key: string,
  day: Day,
  plural: boolean,
  helper: unknown,
): Fault | null {
  if (helper === correctHelper(day, plural)) return null;
  return fault(key, helperDay(helper) !== day ? 'robot-tense' : 'robot-agree');
}

function judgeCamera(
  short: string,
  data: CameraData,
  setup: Setup,
): Fault | null {
  if (setup.receiver === setup.doer) return fault('doer', 'robot-same');
  if (setup.receiver !== data.receiver) {
    if (short === 'l1' && setup.receiver === 'zip' && setup.doer === 'moss')
      return fault('receiver', 'robot-l1-reversed');
    if (short === 'l6' && setup.receiver === 'twins')
      return fault('receiver', 'robot-l6-twins-first');
    return fault('receiver', 'robot-receiver');
  }
  if (setup.helper !== correctHelper(data.day, TEAMS[data.receiver].plural)) {
    if (short === 'l1' && setup.helper === 'were')
      return fault('helper', 'robot-l1-were');
    if (short === 'l3' && setup.helper === 'was')
      return fault('helper', 'robot-l3-was');
    if (short === 'l6' && setup.helper === 'was')
      return fault('helper', 'robot-l6-was');
    return helperFault(
      'helper',
      data.day,
      TEAMS[data.receiver].plural,
      setup.helper,
    );
  }
  if (setup.doer !== data.doer) {
    if (short === 'l3' && setup.doer === 'zip')
      return fault('doer', 'robot-l3-zip');
    return fault('doer', 'robot-doer');
  }
  return null;
}

function judgeGears(
  short: string,
  data: GearsData,
  setup: Setup,
): Fault | null {
  for (const [i, track] of data.tracks.entries()) {
    const helperKey = `t${i + 1}Helper`;
    const formKey = `t${i + 1}Form`;
    const helper = setup[helperKey];
    const form = setup[formKey];
    if (helper !== correctHelper(track.day, track.plural)) {
      if (short === 'l4' && i === 0 && helper === 'were' && form === 'made')
        return fault(helperKey, 'robot-l4-workers');
      if (short === 'l2' && i === 1 && helper === 'was' && form === 'brought')
        return fault(helperKey, 'robot-l2-brought-early');
      if (short === 'l7' && i === 1 && helper === 'were' && form === 'given')
        return fault(helperKey, 'robot-l7-second-were');
      return helperFault(helperKey, track.day, track.plural, helper);
    }
    if (form !== track.participle) {
      if (short === 'l2' && i === 0 && form === 'took')
        return fault(formKey, 'robot-l2-took');
      if (short === 'l4' && i === 1 && form === 'chose')
        return fault(formKey, 'robot-l4-chose');
      if (short === 'l7' && i === 1 && form === 'gave')
        return fault(formKey, 'robot-l7-gave');
      return fault(formKey, 'robot-form');
    }
  }
  return null;
}

function judgeHandover(
  short: string,
  data: HandoverData,
  setup: Setup,
): Fault | null {
  const same = (Object.keys(data.other) as string[]).every(
    (key) => setup[key] === data.other[key],
  );
  if (same) {
    const key =
      short === 'l5'
        ? 'robot-l5-delivery'
        : short === 'l8'
          ? 'robot-l8-first-event'
          : short === 'r3'
            ? 'robot-r3-builder'
            : 'robot-bonus-drawing';
    return fault('event', key);
  }
  if (setup.prop !== data.prop) return fault('prop', 'robot-prop');
  const day = data.events[data.target].day;
  const wrongHelper = helperFault(
    'helper',
    day,
    isPluralPhrase(data.prop),
    setup.helper,
  );
  if (wrongHelper) return wrongHelper;
  const family = data.families.find((words) => words.includes(data.action));
  if (!family?.includes(String(setup.action)))
    return fault('action', 'robot-family');
  if (setup.action !== data.action) return fault('action', 'robot-form');
  if (setup.doer !== data.doer) {
    if (short === 'l5' && setup.doer === 'twins')
      return fault('doer', 'robot-l5-pencil');
    if (short === 'l8' && setup.doer === 'moss')
      return fault('doer', 'robot-l8-moss');
    return fault('doer', 'robot-doer');
  }
  return null;
}

/**
 * The first fault in the scripted checking order, so the scene can pause the
 * replay at the failing word and the verdict can name the same mistake.
 */
export function faultFor(level: Level, setup: Setup): Fault | null {
  const data = robotData(level);
  const short = level.id.slice(ID.length + 1);
  if (data.mode === 'camera') return judgeCamera(short, data, setup);
  if (data.mode === 'gears') return judgeGears(short, data, setup);
  return judgeHandover(short, data, setup);
}

const roles = levelsFor('roles', 'camera');
const forms = levelsFor('forms', 'gears');
const relay = levelsFor('relay', 'handover');

const teamOptions = { zip: 'Zip', moss: 'Moss', twins: 'The twins' };
const helperOptions = { was: 'was', were: 'were', 'will be': 'will be' };

export const robotGames: GameDefinition = {
  id: 'robot-games',
  title: 'The Robot Games',
  genre: 'Robot sports directing',
  setting:
    'A miniature robot sports arena where a mechanical display replays ' +
    'whatever caption is placed in its slot — and the current caption runs ' +
    'the rehearsal backwards through the finish gate.',
  role: 'Arena director',
  guide: {
    name: 'Vik',
    description:
      'the arena announcer, with yesterday’s photographs and tomorrow’s plans',
  },
  intro: [
    'Yesterday three teams rehearsed for a miniature robot sports day. ' +
      'Tomorrow the programme changes.',
    'The display plays any caption in its slot. Right now it makes a tiny ' +
      'robot pull two large ones backwards through the finish gate.',
    'I’ve put the right names on the board. Why is the wrong robot doing ' +
      'the pulling? Make your caption run the same event as the photograph ' +
      'or plan.',
  ],
  invitation: 'Take the controls',
  mission:
    'Direct eight robot replays so each caption matches the photograph or ' +
    'plan, then open the ceremony.',
  testLabel: 'Run the replay',
  skills: [
    {
      id: 'roles',
      label: 'Preserve who does what',
      objective:
        'Put the receiver first as the passive subject, and name the doer ' +
        'after by.',
      mechanic:
        'Place robot nameplates under the close-up camera and in the ' +
        'operator’s box.',
      evidence:
        'The correct robot moves another in the right direction, with both ' +
        'roles and the helper checked.',
    },
    {
      id: 'forms',
      label: 'Build a passive verb',
      objective:
        'Use was or were with the past participle for yesterday, and will ' +
        'be with the participle for tomorrow.',
      mechanic: 'Set time gears and action plates on two display tracks.',
      evidence:
        'Both tracks use the correct helper and action form for the ' +
        'pictured objects.',
    },
    {
      id: 'relay',
      label: 'Report a linked event',
      objective:
        'Turn one step of a linked pair of events into an accurate ' +
        'object-centred report, preserving action, time, receiver and doer.',
      mechanic: 'Follow a prop between teams and publish a complete caption.',
      evidence:
        'One grammatical sentence recreates the requested event without ' +
        'borrowing a role or verb from its neighbour.',
    },
  ],
  levels: [
    roles(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The tow line',
        story: 'Keep Moss in the close-up. Zip should still do the work.',
        task: 'Begin with the robot that received the tow. Show who pulled it.',
        hints: [
          'Look for the robot behind the line.',
          'Put Moss in the first slot.',
          'Use Moss was towed by Zip.',
        ],
        success: 'Moss comes first. Zip still pulls.',
        support:
          'A camera frame sits around Moss and a small motor icon beside ' +
          'Zip: Moss receives the tow, and Zip does the work.',
      },
      {},
      { receiver: 'zip', helper: 'was', doer: 'moss' },
      { receiver: 'moss', helper: 'was', doer: 'zip' },
    ),
    forms(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The equipment lift',
        story: 'The lift has a shelf for records and another for plans.',
        task: 'Fit the helpers and verb forms so both objects travel on the right day.',
        hints: [
          'Read both day labels.',
          'Flags are plural. Tomorrow needs two helper words.',
          'Fit were taken and will be brought.',
        ],
        success: 'Two flags need were. Tomorrow takes will be.',
        support:
          'Yesterday and tomorrow shelves hold sample tiles — was, were ' +
          'and will be. Match each shelf to its day label.',
      },
      {},
      { t1Helper: 'was', t1Form: 'took', t2Helper: 'were', t2Form: 'bring' },
      {
        t1Helper: 'were',
        t1Form: 'taken',
        t2Helper: 'will be',
        t2Form: 'brought',
      },
    ),
    roles(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The victory photograph',
        story: 'The picture must be about the pair on the podium.',
        task: 'Put the photographed team first. Keep the actual photographer after by.',
        hints: [
          'Find the podium.',
          'The twins need were.',
          'Use The twins were photographed by Moss.',
        ],
        success: 'The helper follows the pair in the picture.',
        support:
          'A labelled side view separates the lens, the two subjects on ' +
          'the podium and Zip holding the backdrop.',
      },
      {},
      { receiver: 'moss', helper: 'were', doer: 'zip' },
      { receiver: 'twins', helper: 'were', doer: 'moss' },
    ),
    forms(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The prize workshop',
        story: 'The number of workers has put my gears out of step.',
        task: 'Repair both past captions. Match the helper to the object at the front.',
        hints: [
          'Cover everything after by.',
          'Start The cup was and The ribbons were.',
          'Use was made and were chosen.',
        ],
        success:
          'One cup, several ribbons. The workers come later in each line.',
        support:
          'A single dot sits above the cup and two dots above the ' +
          'ribbons: count the object at the front, not the workers.',
      },
      {},
      { t1Helper: 'were', t1Form: 'made', t2Helper: 'was', t2Form: 'chose' },
      {
        t1Helper: 'was',
        t1Form: 'made',
        t2Helper: 'were',
        t2Form: 'chosen',
      },
    ),
    relay(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The missing map',
        story: 'That tells us where it went. Who created it?',
        task: 'Caption the first event, beginning with the item that was drawn.',
        hints: [
          'Find the first picture.',
          'Stay with the drawing verb family.',
          'Use The map was drawn by Moss.',
        ],
        success: 'The same map had two jobs. You reported its creation.',
        support:
          'The map is bracketed in both pictures, with the pencil ' +
          'separated from the carrier.',
      },
      {},
      { prop: 'the map', helper: 'was', action: 'taken', doer: 'twins' },
      { prop: 'the map', helper: 'was', action: 'drawn', doer: 'moss' },
    ),
    roles(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'Tomorrow’s escort',
        story: 'Keep Zip in view even though the twins are leading.',
        task: 'Describe the planned escort from Zip’s point of view.',
        hints: [
          'Find the team following the leaders.',
          'Begin Zip will be.',
          'End escorted by the twins.',
        ],
        success: 'The action is still to come.',
        support:
          'Yesterday’s photograph moves aside and the planned starting ' +
          'positions are labelled on the blueprint.',
      },
      {},
      { receiver: 'twins', helper: 'were', doer: 'zip' },
      { receiver: 'zip', helper: 'will be', doer: 'twins' },
    ),
    forms(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'Two sets of badges',
        story:
          'The same action appears twice. Only one display belongs in ' +
          'yesterday’s album.',
        task: 'Match each award to its day. Keep the correct participle on both tracks.',
        hints: [
          'Point to yesterday’s award.',
          'Only tomorrow takes will be.',
          'Use were given and will be given.',
        ],
        success: 'The participle stayed. The time changed.',
        support:
          'Both lines align under the same action plate, each with its ' +
          'own day flag.',
      },
      {},
      {
        t1Helper: 'were',
        t1Form: 'given',
        t2Helper: 'were',
        t2Form: 'given',
      },
      {
        t1Helper: 'were',
        t1Form: 'given',
        t2Helper: 'will be',
        t2Form: 'given',
      },
    ),
    relay(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The closing banner',
        story: 'The banners exist. The display still needs to go up.',
        task:
          'Announce who will put up the banners tomorrow. Start with the ' +
          'things that will go over the gate.',
        hints: [
          'Locate tomorrow’s frame.',
          'Start The banners will be.',
          'Complete it with hung by Zip.',
        ],
        success:
          'You kept the banners in focus and gave the right team ' +
          'tomorrow’s job.',
        support:
          'The workshop photograph sits beneath the finish-gate blueprint, ' +
          'with the same banners highlighted in both.',
      },
      {},
      { prop: 'the banners', helper: 'were', action: 'made', doer: 'twins' },
      { prop: 'the banners', helper: 'will be', action: 'hung', doer: 'zip' },
    ),
  ],
  reviews: [
    roles(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Team check',
        story: 'Who carried out the inspection?',
        task: 'Yesterday the twins inspected Moss. Start with the inspected robot.',
        hints: [
          'Find the receiver.',
          'Moss needs was.',
          'Put the twins after by.',
        ],
        success: 'The inspection is on record.',
        support: 'The inspected wheels are circled on Moss’s tracks.',
      },
      {},
      { receiver: 'zip', helper: 'were', doer: 'moss' },
      { receiver: 'moss', helper: 'was', doer: 'twins' },
    ),
    forms(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Ticket desk',
        story: 'The shop needs two captions.',
        task: 'Yesterday Moss sold the tickets. Tomorrow Zip will write the list.',
        hints: [
          'Check both days.',
          'Use were first.',
          'Choose sold and will be written.',
        ],
        success: 'Both jobs filed.',
        support:
          'The desk splits into two dated trays: yesterday’s tickets and ' +
          'tomorrow’s list.',
      },
      {},
      {
        t1Helper: 'was',
        t1Form: 'sold',
        t2Helper: 'will be',
        t2Form: 'wrote',
      },
      {
        t1Helper: 'were',
        t1Form: 'sold',
        t2Helper: 'will be',
        t2Form: 'written',
      },
    ),
    relay(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'The blue crate',
        story: 'Follow the crate.',
        task: 'Yesterday Zip built the crate and Moss took it away. Report the second job.',
        hints: [
          'Look at picture two.',
          'Use taken.',
          'Set the crate, was, taken, Moss.',
        ],
        success: 'Delivery traced.',
        support:
          'The cart carrying the crate is highlighted in the second picture.',
      },
      {},
      { prop: 'the crate', helper: 'was', action: 'built', doer: 'zip' },
      { prop: 'the crate', helper: 'was', action: 'taken', doer: 'moss' },
    ),
  ],
  bonus: relay(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The welcome sign',
      story: 'We have one more visitor.',
      task:
        'Yesterday Moss drew the sign. Tomorrow the twins will bring it ' +
        'to the gate. Announce the delivery.',
      hints: ['Choose the sign.', 'Use will be.', 'End brought by the twins.'],
      success: 'The gate is ready.',
      support:
        'A line connects the sign across the two dates, from yesterday’s ' +
        'drawing to tomorrow’s gate.',
    },
    {},
    { prop: 'the posters', helper: 'were', action: 'drawn', doer: 'zip' },
    { prop: 'the sign', helper: 'will be', action: 'brought', doer: 'twins' },
  ),
  misconceptions: {
    'robot-receiver':
      'Who received the action? Put that robot in the close-up, at the ' +
      'front of the caption.',
    'robot-same':
      'The same team cannot receive and do this job. Check the mirrored ' +
      'nameplates: receiver first, doer after by.',
    'robot-agree':
      'Read the date and count the subject: one takes was and more than ' +
      'one takes were.',
    'robot-tense':
      'Check the day on the frame: was and were belong to yesterday, and ' +
      'will be belongs to tomorrow.',
    'robot-doer':
      'Who operated the equipment? That team goes after by, at the end of ' +
      'the caption.',
    'robot-form':
      'Find the past participle: after was, were or will be, the action ' +
      'plate needs its participle form.',
    'robot-family':
      'Which action is in this frame? Stay with that verb family, not the ' +
      'one from the neighbouring picture.',
    'robot-prop':
      'Follow the named item through both pictures. Start with the item ' +
      'in the event you were asked to report.',
    'robot-l1-reversed':
      'Your caption makes Moss do the pulling. Follow the hook from Zip.',
    'robot-l1-were': 'Moss is one robot, even with two tracks.',
    'robot-l2-took': 'Took tells the active story. The passive needs taken.',
    'robot-l2-brought-early':
      'That would describe a delivery already made. The rope is still a plan.',
    'robot-l3-zip':
      'Holding the backdrop is a different job. Who operated the camera?',
    'robot-l3-was': 'Look at the two robots before the helper.',
    'robot-l4-workers':
      'Two workers made one cup. Read the noun before the gear.',
    'robot-l4-chose': 'Try the participle that ends in -en.',
    'robot-l5-delivery':
      'Your caption fits the delivery. Select the earlier action.',
    'robot-l5-pencil': 'Check the hands holding the pencil.',
    'robot-l6-twins-first': 'That makes them the team being escorted.',
    'robot-l6-was': 'Check the blueprint. The escort is tomorrow.',
    'robot-l7-second-were':
      'Both subjects are plural. Only the badges have already changed hands.',
    'robot-l7-gave':
      'The helper has changed. Keep the same participle as the first line.',
    'robot-l8-first-event':
      'That record is true. The audience needs the next event.',
    'robot-l8-moss':
      'Moss carries equipment. Trace the cable holding the banners.',
    'robot-r3-builder': 'You found the builder. Which team moved it?',
    'robot-bonus-drawing':
      'The drawing was yesterday. The sign travels tomorrow.',
  },
  badges: {
    finish: 'Arena Director',
    bounceBack: 'Replay Repairer',
    secure: 'Voice Expert',
  },
  collectible: 'programme page',
  recap: [
    'Start with the receiver: the robot or item that receives the action ' +
      'comes first, and by names the doer.',
    'Use was or were for the past and will be for the future, matched to ' +
      'the subject at the front of the caption.',
    'Keep the past participle after the helper — towed, taken, brought, ' +
      'chosen, drawn and hung.',
  ],
  sceneNotes:
    'A miniature robot sports arena and broadcast replay desk. Zip is a ' +
    'three-wheeled robot, Moss is tracked and the twins are two small ' +
    'linked robots; nameplates stay visible. Yesterday’s evidence sits in ' +
    'a solid-bordered photograph, tomorrow’s in a dashed blueprint, and ' +
    'the editable caption underneath enacts exactly what it says, pausing ' +
    'at the failing word. A still frame shows every clue without sound.',
  controls: (level) => {
    const data = robotData(level);
    if (data.mode === 'camera')
      return [
        choice('receiver', 'Close-up receiver', teamOptions),
        choice('helper', 'Helper', helperOptions),
        choice('doer', 'Doer after “by”', teamOptions),
      ];
    if (data.mode === 'gears')
      return data.tracks.flatMap((track, i): Control[] => [
        choice(
          `t${i + 1}Helper`,
          `${track.subject} … by ${TEAMS[track.doer].doer}: helper`,
          helperOptions,
        ),
        choice(
          `t${i + 1}Form`,
          `${track.subject} … by ${TEAMS[track.doer].doer}: action form`,
          Object.fromEntries(track.forms.map((form) => [form, form])),
        ),
      ]);
    return [
      choice(
        'prop',
        'Item in close-up',
        Object.fromEntries(data.props.map((prop) => [prop, capital(prop)])),
      ),
      choice('helper', 'Helper', helperOptions),
      choice(
        'action',
        'Action plate',
        Object.fromEntries(data.actions.map((action) => [action, action])),
      ),
      choice('doer', 'Doer after “by”', teamOptions),
    ];
  },
  evaluate: (level, setup): Verdict => {
    const found = faultFor(level, setup);
    return found ? no(found.misconception) : yes;
  },
  describe: (level, setup) => {
    const data = robotData(level);
    const text = captions(data, setup);
    if (data.mode === 'camera')
      return (
        `${capital(data.day)}’s evidence: ${data.evidence} ` +
        `Your replay caption reads: “${text[0]}”`
      );
    if (data.mode === 'gears')
      return (
        `Two display tracks. ${data.tracks[0].evidence} ` +
        `${data.tracks[1].evidence} Your captions read: “${text[0]}” ` +
        `and “${text[1]}”`
      );
    return (
      `Two linked pictures. ${data.events[0].evidence} ` +
      `${data.events[1].evidence} Your caption reads: “${text[0]}”`
    );
  },
};
