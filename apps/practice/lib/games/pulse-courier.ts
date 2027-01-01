import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Stage,
  type Setup,
} from './types';

const destinations = { lungs: 'Lungs', body: 'Body muscles', heart: 'Heart' };
const cargo = {
  gain: 'Pick up oxygen',
  deliver: 'Deliver oxygen and nutrients',
  return: 'Carry blood back to the pump',
};
const reasons = {
  demand: 'Working muscles need more oxygen and nutrients',
  lungs: 'Lungs pump blood faster',
  nochange: 'Blood does not carry nutrients',
};
const windows = { '15': '15 seconds', '30': '30 seconds' };
const bpmChoices = (rest: number, active: number) =>
  Object.fromEntries(
    [...new Set([rest, active, active / 2, active * 2])]
      .sort((a, b) => a - b)
      .map((n) => [String(n), n + ' bpm']),
  );
export const routeOf = (start: string, to: string) => {
  if (start === 'heart-to-lungs' && to === 'lungs') return 'gain';
  if (start === 'heart-to-body' && to === 'body') return 'deliver';
  if ((start === 'lungs' || start === 'body') && to === 'heart')
    return 'return';
  return null;
};
export const BPM = (beats: number, seconds: number) => (60 * beats) / seconds;
export const trial = (l: Level, s: Setup) => {
  const seconds = Number(s.window);
  const resting = (Number(l.goal.rest) * seconds) / 60;
  const active = (Number(l.goal.active) * seconds) / 60;
  return {
    seconds,
    resting,
    active,
    restingRate: BPM(resting, seconds),
    activeRate: BPM(active, seconds),
  };
};
function route(
  id: string,
  stage: Stage,
  name: string,
  start: string,
  to: string,
  role: string,
  story: string,
  task: string,
): Level {
  const correct = routeOf(start, to);
  return {
    id,
    stage,
    skill: 'circulation',
    name,
    mode: 'route',
    goal: { origin: start, to, role },
    story,
    task,
    start: {
      destination: to === 'heart' ? 'lungs' : 'heart',
      cargo: correct === 'gain' ? 'deliver' : 'gain',
    },
    solution: { destination: to, cargo: role },
    hints: [
      'Find the start marker. Blood follows a circuit through the heart, lungs and the rest of the body.',
      start === 'heart-to-lungs'
        ? 'Blood goes to the lungs to collect oxygen.'
        : start === 'heart-to-body'
          ? 'From the pump, oxygen-rich blood travels to working organs.'
          : 'After visiting the lungs or body, blood returns to the heart.',
      'Select ' +
        destinations[to as keyof typeof destinations] +
        ', then ' +
        cargo[role as keyof typeof cargo].toLowerCase() +
        '.',
    ],
    success:
      'Route complete. ' +
      (role === 'gain'
        ? 'Blood receives oxygen in the lungs.'
        : role === 'deliver'
          ? 'Blood carries oxygen and nutrients to muscles.'
          : 'Blood returns to the heart, ready for the next part of its journey.'),
    support:
      'Imagine a delivery route with the heart as the pump. Each trip has a destination and a job.',
  };
}
function sample(
  id: string,
  stage: Stage,
  name: string,
  rest: number,
  active: number,
): Level {
  return {
    id,
    stage,
    skill: 'pulse',
    name,
    mode: 'sample',
    goal: { rest, active },
    story:
      'Compare two recordings from the same imaginary character, resting and just after movement. The data are invented for this investigation, not health advice.',
    task: 'Choose a counting window. Read the counts, calculate the active rate in beats per minute, and explain the change.',
    start: { window: '15', rate: String(rest), reason: 'lungs' },
    solution: { window: '15', rate: String(active), reason: 'demand' },
    hints: [
      'Both samples use the same length of time. Compare their beat counts.',
      'For 15 seconds multiply the count by four; for 30 seconds multiply it by two.',
      'The active rate is ' +
        active +
        ' beats per minute. During movement, muscles need more oxygen and nutrients.',
    ],
    success:
      'Both recordings use a fair counting window. The active rate is ' +
      active +
      ' beats per minute; the heart is supplying working muscles.',
    support:
      'Four lots of 15 seconds make one minute. Two lots of 30 seconds make one minute.',
  };
}
export const pulseCourier: GameDefinition = {
  id: 'pulse-courier',
  title: 'Pulse Courier: The Living Loop',
  genre: 'Circulation routing and data investigation',
  setting:
    'A futuristic dispatch station that models two connected circulation loops and records a fictional pulse.',
  role: 'Circulation investigator',
  guide: {
    name: 'Pipette',
    description: 'a small monitoring robot with a glowing heart badge',
  },
  intro: [
    'I’m Pipette. Our dispatch board models blood travelling through a body. It is a diagram, not an anatomical drawing.',
    'Follow the two loops from the heart to the lungs and to working muscles. Blood does not disappear or stop after making a delivery.',
    'Then investigate recordings from an imaginary character. Compare the beat counts in equal time windows; you do not need to exercise or share health information.',
  ],
  mission:
    'Restore the circulation routes and explain a simulated change in pulse.',
  testLabel: 'Check the evidence',
  skills: [
    {
      id: 'circulation',
      label: 'Route blood and deliveries',
      objective:
        'Explain how blood pumped by the heart travels in vessels, collects oxygen in the lungs and carries oxygen and nutrients to body tissues.',
      mechanic:
        'Send each dispatch to the correct destination and choose its role.',
      evidence:
        'Identifies where blood travels and what is exchanged or delivered.',
    },
    {
      id: 'pulse',
      label: 'Compare pulse recordings',
      objective:
        'Compare pulse rates using beats per minute and explain why active muscles need an increased blood supply.',
      mechanic:
        'Choose a counting window, convert counts into a rate and select a reason.',
      evidence:
        'Correctly interprets the synthetic counts in either time window and explains the activity-related change.',
    },
  ],
  levels: [
    route(
      'pc-lungs',
      2,
      'The first dispatch',
      'heart-to-lungs',
      'lungs',
      'gain',
      'The pump has sent a dispatch carrying blood with less oxygen.',
      'Choose its next destination and job.',
    ),
    route(
      'pc-return',
      3,
      'Return to the pump',
      'lungs',
      'heart',
      'return',
      'Blood has picked up oxygen in the lungs.',
      'Choose where the blood goes next and what that movement does.',
    ),
    route(
      'pc-muscles',
      4,
      'A busy muscle',
      'heart-to-body',
      'body',
      'deliver',
      'Oxygen-rich blood leaves the heart on the body loop.',
      'Choose the destination and what blood delivers there.',
    ),
    sample('pc-first-record', 4, 'Two recordings', 72, 108),
    route(
      'pc-used',
      5,
      'The return lane',
      'body',
      'heart',
      'return',
      'Muscles have used some of the delivered oxygen. Blood remains in vessels.',
      'Choose where the returning blood goes next and what it is doing.',
    ),
    sample('pc-same-time', 5, 'The fair comparison', 80, 120),
    sample('pc-fresh-record', 6, 'A fresh recording', 68, 112),
    sample('pc-final', 7, 'The dispatch report', 76, 124),
  ],
  reviews: [
    route(
      'pc-route-review',
      4,
      'Find the exchange station',
      'heart-to-lungs',
      'lungs',
      'gain',
      'Follow the blood that needs more oxygen.',
      'Choose the next destination and job.',
    ),
    sample('pc-rate-review', 4, 'One whole minute', 64, 96),
  ],
  bonus: sample('pc-bonus', 8, 'Another character', 84, 132),
  design: sample('pc-design', 8, 'Compare the recording windows', 88, 116),
  misconceptions: {
    destination:
      'That proposed route does not match this stage of the loop. Trace the connected blood vessels back through the heart.',
    cargo:
      'The destination fits, but the job does not. Check where oxygen enters blood, where nutrients and oxygen are delivered, and where blood returns.',
    rate: 'Compare the count with the length of the recording window. Convert to a full minute.',
    reason:
      'The rate changes because active muscles need a greater supply of oxygen and nutrients. The heart pumps blood; the lungs do not pump blood.',
  },
  badges: {
    finish: 'Route Keeper',
    bounceBack: 'Signal Restorer',
    secure: 'Circulation Explorer',
  },
  collectible: 'dispatch stamp',
  recap: [
    'The heart pumps blood around the body in blood vessels.',
    'Blood collects oxygen in the lungs and supplies oxygen and nutrients to body tissues.',
    'In these recordings, active muscles need more oxygen and nutrients. The heart beats faster. Compare pulse using beats per minute.',
  ],
  sceneNotes:
    'A stylised circulation schematic preserves the actual double route. A separate dashed proposed route can be wrong; it never redraws the real circulation loop. Synthetic counts use equivalent 15- and 30-second windows. No personal data, exercise instructions or diagnostic claims.',
  controls: (l) =>
    l.mode === 'route'
      ? [
          choice('destination', 'Next destination', destinations),
          choice('cargo', 'Dispatch job', cargo),
        ]
      : [
          choice('window', 'Recording window', windows),
          choice(
            'rate',
            'Active pulse rate',
            bpmChoices(Number(l.goal.rest), Number(l.goal.active)),
          ),
          choice('reason', 'Why does it change?', reasons),
        ],
  evaluate: (l, s) => {
    if (l.mode === 'route')
      return s.destination !== l.goal.to
        ? no('destination')
        : s.cargo !== routeOf(String(l.goal.origin), String(s.destination))
          ? no('cargo')
          : yes;
    return Number(s.rate) !== trial(l, s).activeRate
      ? no('rate')
      : s.reason !== 'demand'
        ? no('reason')
        : yes;
  },
  describe: (l, s, tested = false) => {
    if (l.mode === 'route') {
      const origin = String(l.goal.origin).startsWith('heart')
        ? 'Heart'
        : destinations[String(l.goal.origin) as keyof typeof destinations];
      return (
        'Start: ' +
        origin +
        '. Proposed destination: ' +
        destinations[s.destination as keyof typeof destinations] +
        '. Proposed job: ' +
        cargo[s.cargo as keyof typeof cargo] +
        '.' +
        (tested
          ? ' ' +
            (s.destination === l.goal.to
              ? 'The destination matches the circulation loop.'
              : 'The dashed proposed route is not the required blood-vessel route.')
          : '')
      );
    }
    const r = trial(l, s);
    return (
      'Fictional recording window: ' +
      r.seconds +
      ' seconds. Resting count: ' +
      r.resting +
      ' beats. Active count: ' +
      r.active +
      ' beats. Your estimate: ' +
      s.rate +
      ' beats per minute.' +
      (tested
        ? ' Resting rate: ' +
          r.restingRate +
          ' beats per minute. Active rate: ' +
          r.activeRate +
          ' beats per minute.'
        : '')
    );
  },
  compareEndings: {
    buttonLabel: 'Compare recording windows',
    prompt: 'Calculate the same rate using the other counting window.',
    reflection:
      'Why can two different window lengths give the same number of beats per minute?',
    isDifferent: (a, b) => a.window !== b.window,
    describeEnding: (l, s) => {
      const a = trial(l, s);
      return (
        a.active +
        ' beats in ' +
        a.seconds +
        ' seconds = ' +
        a.activeRate +
        ' beats per minute'
      );
    },
  },
};
