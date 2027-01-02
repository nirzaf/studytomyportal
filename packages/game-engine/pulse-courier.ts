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
const oxygenCounts = {
  '0': '0 of 100',
  '16': '16 of 100',
  '21': '21 of 100',
  '100': '100 of 100',
};
const mainGases = {
  nitrogen: 'Nitrogen',
  oxygen: 'Oxygen',
  carbon: 'Carbon dioxide',
};
const places = { chest: 'Chest', abdomen: 'Abdomen', muscle: 'Leg muscle' };
const happenings = {
  air: 'Air moves in and out',
  oxygen: 'Cells use oxygen to release energy',
  blood: 'Blood is pumped onwards',
};
/**
 * Rounded particles out of 100 for dry air breathed in, and for air breathed
 * out (which also carries water vapour, left out here). Approximate values
 * for a model, the usual school figures: about 78% nitrogen and 21% oxygen
 * in, about 16% oxygen and 4% carbon dioxide out.
 */
export const AIR = {
  inhaled: { nitrogen: 78, oxygen: 21, carbon: 0, other: 1 },
  exhaled: { nitrogen: 78, oxygen: 16, carbon: 4, other: 2 },
} as const;
/** Where each process happens, and what happens there, in this model. */
export const PROCESS = {
  breathing: { place: 'chest', happens: 'air' },
  respiration: { place: 'muscle', happens: 'oxygen' },
} as const;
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
function air(
  id: string,
  stage: Stage,
  name: string,
  sample: 'inhaled' | 'exhaled',
): Level {
  const mix = AIR[sample];
  return {
    id,
    stage,
    skill: 'breathing',
    name,
    mode: 'air',
    goal: { sample },
    story:
      sample === 'inhaled'
        ? 'The breath scope holds a sample of the air we breathe in, drawn as 100 particles.'
        : 'The breath scope now holds a sample of air breathed out, drawn as 100 particles.',
    task:
      sample === 'inhaled'
        ? 'Set how many of the 100 particles are oxygen, and name the most common gas in air.'
        : 'Set how many of the 100 particles are oxygen in air breathed out, and name its most common gas.',
    start: { oxygen: '100', main: 'oxygen' },
    solution: { oxygen: String(mix.oxygen), main: 'nitrogen' },
    hints: [
      'Air is a mixture of gases. Oxygen is one of them, but not the largest part.',
      sample === 'inhaled'
        ? 'About a fifth of the air we breathe in is oxygen. Most of it is nitrogen.'
        : 'The body takes some oxygen from the air, not all of it. Air breathed out is still mostly nitrogen.',
      'Choose ' +
        mix.oxygen +
        ' of 100 for oxygen, and nitrogen as the most common gas.',
    ],
    success:
      sample === 'inhaled'
        ? 'Air is a mixture: about 78 of every 100 particles are nitrogen and about 21 are oxygen.'
        : 'Air breathed out still holds oxygen, about 16 of every 100 particles, with more carbon dioxide than before.',
    support:
      'Picture 100 marbles in a jar: most are one colour, nitrogen, and about one in five is another, oxygen.',
  };
}
function where(
  id: string,
  stage: Stage,
  name: string,
  process: 'breathing' | 'respiration',
): Level {
  const answer = PROCESS[process];
  return {
    id,
    stage,
    skill: 'breathing',
    name,
    mode: 'where',
    goal: { process },
    story:
      process === 'breathing'
        ? 'The body map needs a marker for breathing.'
        : 'The courier is running, and the leg muscles need extra energy. Respiration is not another word for breathing.',
    task:
      process === 'breathing'
        ? 'Place the breathing marker and choose what happens there.'
        : 'Place the respiration marker where the extra oxygen for running is used, and choose what happens there.',
    start: {
      place: process === 'breathing' ? 'abdomen' : 'chest',
      happens: process === 'breathing' ? 'blood' : 'air',
    },
    solution: { place: answer.place, happens: answer.happens },
    hints: [
      'Breathing moves air in and out of the lungs. Respiration is what cells do with oxygen.',
      process === 'breathing'
        ? 'The lungs sit in the chest, inside the rib cage.'
        : 'Cells in every organ respire. A working leg muscle is a busy example.',
      process === 'breathing'
        ? 'Place the marker on the chest and choose air moving in and out.'
        : 'Place the marker on the leg muscle and choose cells using oxygen to release energy.',
    ],
    success:
      process === 'breathing'
        ? 'Breathing moves air in and out of the lungs, which are in the chest.'
        : 'Respiration happens in cells, here in a muscle: they use oxygen to release energy from food.',
    support:
      'Breathing is the air moving in and out. Respiration is the cells using the oxygen that blood brings.',
  };
}
export const pulseCourier: GameDefinition = {
  id: 'pulse-courier',
  title: 'Pulse Courier: The Living Loop',
  genre: 'Circulation routing, breath lab and data investigation',
  setting:
    'A futuristic dispatch station that models two connected circulation loops, a breath lab with a body map, and a fictional pulse recorder.',
  role: 'Circulation investigator',
  guide: {
    name: 'Pipette',
    description: 'a small monitoring robot with a glowing heart badge',
  },
  intro: [
    'I’m Pipette. Our dispatch board models blood travelling through a body. It is a diagram, not an anatomical drawing.',
    'Follow the two loops from the heart to the lungs and to working muscles. Blood does not disappear or stop after making a delivery.',
    'In the breath lab, look inside a sample of air and find where breathing and respiration happen. They are two different things.',
    'Then investigate recordings from an imaginary character. Compare the beat counts in equal time windows; you do not need to exercise or share health information.',
  ],
  mission:
    'Restore the circulation routes, sort breathing from respiration, and explain a simulated change in pulse.',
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
      id: 'breathing',
      label: 'Breathing and respiration',
      objective:
        'Locate the lungs in the chest, describe air as a mixture of gases that includes oxygen, and tell breathing (air moving in and out of the lungs) from respiration (cells using oxygen).',
      mechanic:
        'Set the oxygen particles in a 100-particle air sample, and place breathing and respiration markers on a body map.',
      evidence:
        'Sets the oxygen share of air, names nitrogen as its main gas, and places each process where it happens with what happens there.',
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
    air('pc-air', 3, 'The breath scope', 'inhaled'),
    where('pc-breathing', 4, 'The breathing marker', 'breathing'),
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
    where('pc-respire', 6, 'The respiration marker', 'respiration'),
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
    air('pc-breath-review', 4, 'A breath out', 'exhaled'),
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
    pure: 'Air is not pure oxygen. It is a mixture of gases, and most of it is nitrogen.',
    mixture:
      'Carbon dioxide is only a small part of air. The most common gas in air is nitrogen.',
    exhaled:
      'The body takes some of the oxygen from each breath, not all of it. Air breathed out still contains oxygen.',
    amount:
      'Check the oxygen count. In air breathed in, about one particle in five is oxygen; breathed out, a little less.',
    place:
      'Breathing happens in the lungs, in the chest. Respiration happens in cells all over the body, and the extra oxygen for running is used by the working leg muscle.',
    process:
      'The place fits, but what happens there does not. Breathing moves air in and out; respiration is cells using oxygen to release energy.',
  },
  badges: {
    finish: 'Route Keeper',
    bounceBack: 'Signal Restorer',
    secure: 'Circulation Explorer',
  },
  collectible: 'dispatch stamp',
  recap: [
    'The heart pumps blood around the body in blood vessels.',
    'The lungs, in the chest, are for breathing. Air is a mixture of gases; most is nitrogen, and about a fifth is oxygen.',
    'Breathing moves air in and out of the lungs. Respiration is different: cells use oxygen to release energy.',
    'Blood collects oxygen in the lungs and supplies oxygen and nutrients to body tissues.',
    'In these recordings, active muscles need more oxygen and nutrients. The heart beats faster. Compare pulse using beats per minute.',
  ],
  sceneNotes:
    'A stylised circulation schematic preserves the actual double route. A separate dashed proposed route can be wrong; it never redraws the real circulation loop. The breath scope shows 100 particles in rounded, approximate proportions for dry air; the real mixture appears only after a test. The body map is a simplified diagram, not an anatomical drawing. Synthetic counts use equivalent 15- and 30-second windows. No personal data, exercise instructions or diagnostic claims.',
  controls: (l) =>
    l.mode === 'route'
      ? [
          choice('destination', 'Next destination', destinations),
          choice('cargo', 'Dispatch job', cargo),
        ]
      : l.mode === 'air'
        ? [
            choice('oxygen', 'Oxygen particles', oxygenCounts),
            choice('main', 'Most common gas', mainGases),
          ]
        : l.mode === 'where'
          ? [
              choice('place', 'Place the marker', places),
              choice('happens', 'What happens there', happenings),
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
    if (l.mode === 'air') {
      const target = AIR[l.goal.sample as keyof typeof AIR].oxygen;
      if (s.oxygen === '100' || s.main === 'oxygen') return no('pure');
      if (s.main !== 'nitrogen') return no('mixture');
      if (s.oxygen === '0')
        return no(l.goal.sample === 'exhaled' ? 'exhaled' : 'amount');
      return Number(s.oxygen) === target ? yes : no('amount');
    }
    if (l.mode === 'where') {
      const answer = PROCESS[l.goal.process as keyof typeof PROCESS];
      return s.place !== answer.place
        ? no('place')
        : s.happens !== answer.happens
          ? no('process')
          : yes;
    }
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
    if (l.mode === 'air') {
      const sample = l.goal.sample as keyof typeof AIR;
      const mix = AIR[sample];
      return (
        (sample === 'inhaled' ? 'Air breathed in' : 'Air breathed out') +
        ', drawn as 100 particles. Your oxygen count: ' +
        s.oxygen +
        '. Your most common gas: ' +
        mainGases[s.main as keyof typeof mainGases] +
        '.' +
        (tested
          ? ' Model sample: about ' +
            mix.nitrogen +
            ' nitrogen, ' +
            mix.oxygen +
            ' oxygen' +
            (mix.carbon ? ', ' + mix.carbon + ' carbon dioxide' : '') +
            ' and ' +
            mix.other +
            ' other.'
          : '')
      );
    }
    if (l.mode === 'where') {
      const answer = PROCESS[l.goal.process as keyof typeof PROCESS];
      return (
        'Marker: ' +
        l.goal.process +
        '. Placed on: ' +
        places[s.place as keyof typeof places] +
        '. What happens: ' +
        happenings[s.happens as keyof typeof happenings] +
        '.' +
        (tested
          ? ' ' +
            (s.place === answer.place && s.happens === answer.happens
              ? l.goal.process === 'breathing'
                ? 'Air flows in and out of the lungs in the chest.'
                : 'Muscle cells use oxygen from the blood to release energy.'
              : 'That is not where, or not what, ' + l.goal.process + ' is.')
          : '')
      );
    }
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
