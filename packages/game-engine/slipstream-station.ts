import {
  choice,
  no,
  range,
  validSetup,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Stage,
} from './types';

export const surfaces = {
  smooth: 'Smooth contact',
  rough: 'Textured contact',
  oil: 'Lubricated bearing',
} as const;
export const soles = {
  plain: 'Plain sole',
  worn: 'Worn tread',
  grooved: 'Grooved tread',
} as const;
export const shapes = {
  blunt: 'Blunt test body',
  capsule: 'Rounded streamlined body',
  tapered: 'Tapered streamlined body',
} as const;
const directions = {
  down: 'Towards Earth',
  up: 'Away from Earth',
  side: 'Along the ground',
};
const units = { N: 'Newtons (N)', kg: 'Kilograms (kg)', g: 'Grams (g)' };
const moves = {
  steady: 'Motion stays the same',
  faster: 'Speeds up to the right',
  slower: 'Slows down first',
};
const comparisons = { more: 'More', less: 'Less', same: 'Same' };
const media = { air: 'Air', water: 'Water' };
const speeds = {
  low: 'Low matched speed',
  medium: 'Medium matched speed',
  high: 'High matched speed',
};
const pressures = {
  low: 'Low contact load',
  normal: 'Reference contact load',
  high: 'High contact load',
};
const ground = { dry: 'Dry test tile', wet: 'Wet test tile' };

export function weight(s: Setup) {
  return Number(s.payload) * 2;
}
export function net(s: Setup) {
  return Number(s.right) - Number(s.left);
}
export function motion(s: Setup) {
  const n = net(s);
  return n > 0 ? 'faster' : n < 0 ? 'slower' : 'steady';
}
/** Dimensionless comparison models, not measured drag/grip coefficients. */
export function contactScore(s: Setup) {
  return (
    ({ smooth: 2, rough: 4, oil: 1 }[s.surface as 'smooth' | 'rough' | 'oil'] ??
      0) *
    ({ low: 1, normal: 2, high: 3 }[s.pressure as 'low' | 'normal' | 'high'] ??
      0)
  );
}
export function gripScore(s: Setup) {
  // A fictional, wet-tile drainage comparison. Real grip depends on material and surface.
  const wet = s.ground === 'wet';
  return wet
    ? ({ plain: 1, worn: 2, grooved: 3 }[
        s.sole as 'plain' | 'worn' | 'grooved'
      ] ?? 0)
    : 3;
}
export function flowScore(s: Setup) {
  // Ordered model classes at matched frontal area; not an empirical formula.
  const shape = s.shape === 'blunt' ? 3 : 1;
  const fluid = s.medium === 'water' ? 4 : 1;
  const speed =
    { low: 1, medium: 2, high: 3 }[s.speed as 'low' | 'medium' | 'high'] ?? 0;
  return shape * fluid * speed * speed;
}
export function reference(l: Level): Setup {
  if (l.mode === 'contact')
    return { surface: l.goal.surface, pressure: l.goal.pressure };
  if (l.mode === 'grip') return { sole: l.goal.sole, ground: l.goal.ground };
  return { shape: l.goal.shape, medium: l.goal.medium, speed: l.goal.speed };
}
export function relation(l: Level, s: Setup) {
  const score =
    l.mode === 'contact'
      ? contactScore
      : l.mode === 'grip'
        ? gripScore
        : flowScore;
  const a = score(reference(l)),
    b = score(s);
  return b > a ? 'more' : b < a ? 'less' : 'same';
}
export function observation(l: Level, s: Setup) {
  if (l.mode === 'weight')
    return `The instrument reads ${weight(s)} N. Gravity pulls the payload towards Earth.`;
  if (l.mode === 'vector') {
    const n = net(s);
    return n === 0
      ? 'Balanced horizontal forces. The moving trolley continues at the same velocity.'
      : n > 0
        ? `Resultant ${n} N to the right. The trolley speeds up.`
        : `Resultant ${-n} N to the left. The right-moving trolley slows first.`;
  }
  const result = comparisons[relation(l, s)];
  return l.mode === 'grip'
    ? `${result} model grip than the reference tile.`
    : `${result} model resistance than the reference test.`;
}
const weigh = (id: string, stage: Stage, target: number): Level => ({
  id,
  stage,
  skill: 'forces',
  mode: 'weight',
  name: 'Gravity gantry',
  story:
    'The coastal rescue station needs a checked payload before a practice drop. Read the model spring scale and prepare a proposed gravity marker.',
  task: `Choose the payload whose scale reads ${target} N. Point the proposed gravity arrow towards Earth and choose the unit for force.`,
  goal: { target },
  start: { payload: target === 4 ? 1 : 2, arrow: 'up', unit: 'kg' },
  solution: { payload: target / 2, arrow: 'down', unit: 'N' },
  hints: [
    'Each identical payload block adds two newtons to the model reading.',
    'Gravity acts towards Earth. The reading is a force, not a mass.',
    `Use ${target / 2} payload block${target === 2 ? '' : 's'}, point towards Earth and select newtons.`,
  ],
  success:
    'The spring scale measures weight, a force due to gravity. If released, the unsupported object initially falls towards Earth.',
  support:
    'Compare the scale pointer with its graduated markings. The arrow is a proposed answer; gravity itself does not change direction.',
});
const trolley = (
  id: string,
  stage: Stage,
  target: number,
  name: string,
): Level => {
  const direction =
    target === 0
      ? 'balanced'
      : target > 0
        ? `${target} N to the right`
        : `${-target} N to the left`;
  const solution =
    target === 0
      ? { left: 4, right: 4, predict: 'steady' }
      : target > 0
        ? { left: 2, right: 4, predict: 'faster' }
        : { left: 4, right: 2, predict: 'slower' };
  return {
    id,
    stage,
    name,
    skill: 'forces',
    mode: 'vector',
    story:
      'The service trolley is already rolling to the right. Opposed winches now exert two horizontal pulls. Vertical forces are balanced.',
    task: `Keep both winches pulling and make the horizontal forces ${direction === 'balanced' ? 'balanced' : 'give a resultant of ' + direction}. Predict the immediate effect on the moving trolley.`,
    goal: { target },
    start: { left: 0, right: 6, predict: 'steady' },
    solution,
    hints: [
      'Arrow length shows the size of a force; arrows point in the direction of the pull.',
      'Subtract the smaller opposing pull from the larger one. Equal pulls give a zero resultant.',
      `Try a left pull of ${solution.left} N and a right pull of ${solution.right} N. ${moves[solution.predict as keyof typeof moves]}.`,
    ],
    success:
      'The arrow lengths and predicted change agree. Zero resultant force does not mean a moving object must stop.',
    support:
      'Imagine the trolley already moving right. A leftward resultant slows it first; a rightward resultant speeds it up. Two equal opposite pulls do not change its velocity.',
  };
};
const contact = (id: string, stage: Stage, bearing: boolean): Level => {
  const goal = bearing
    ? { surface: 'rough', pressure: 'normal', target: 'oil' }
    : { surface: 'smooth', pressure: 'normal', target: 'rough' };
  return {
    id,
    stage,
    skill: bearing ? 'friction' : 'forces',
    mode: 'contact',
    name: bearing ? 'Quiet bearing bay' : 'Brake-pad trial',
    story: bearing
      ? 'A virtual bearing rubs on its housing. Compare the station’s lubricated contact with its textured reference.'
      : 'The brake rig has a smooth reference pad. Find a textured contact that supplies greater braking resistance at the same load.',
    task: bearing
      ? 'Choose the lubricated bearing, keep contact load unchanged and predict the resistance.'
      : 'Fit the textured contact, keep contact load unchanged and predict the resistance.',
    goal,
    start: { surface: 'smooth', pressure: 'high', predict: 'same' },
    solution: {
      surface: goal.target,
      pressure: 'normal',
      predict: bearing ? 'less' : 'more',
    },
    hints: [
      'Friction opposes relative sliding. It can be useful in braking or unwanted in a rubbing bearing.',
      'This is a fair test: keep the contact load at the reference setting.',
      bearing
        ? 'Choose the lubricated bearing at normal load and predict less model resistance.'
        : 'Choose the textured contact at normal load and predict more model resistance.',
    ],
    success: bearing
      ? 'Less model rubbing helps a bearing move freely. Lubrication is useful where friction is unwanted.'
      : 'Greater model friction helps braking because it opposes the moving wheel.',
    support:
      'Keep the contact load fixed before comparing the two surfaces. This is a qualitative model, not actual equipment or maintenance advice.',
  };
};
const grip = (id: string, stage: Stage): Level => ({
  id,
  stage,
  name: 'Wet-tile grip laboratory',
  skill: 'friction',
  mode: 'grip',
  story:
    'Rescue crew footwear is compared on the same model wet tile. A grooved tread gives water a route away from the contact area.',
  task: 'Choose a grooved tread and the same wet tile as the plain-sole reference. Predict how the model grip compares.',
  goal: { sole: 'plain', ground: 'wet' },
  start: { sole: 'worn', ground: 'dry', predict: 'less' },
  solution: { sole: 'grooved', ground: 'wet', predict: 'more' },
  hints: [
    'Grip depends on the contact between surfaces. This test is about the specified wet tile, not every real shoe.',
    'The grooves give water paths out of the contact area. Do not compare a dry tile with a wet tile.',
    'Choose grooved tread, wet tile, and more model grip.',
  ],
  success:
    'The comparison demonstrates how tread can improve grip on the specified wet model surface.',
  support:
    'Keep both tiles wet. Change only the tread. A tread may help in a particular wet condition, but no design guarantees real safety.',
});
const tunnel = (
  id: string,
  stage: Stage,
  medium: 'air' | 'water',
  name: string,
  changeMedium = false,
): Level => ({
  id,
  stage,
  name,
  skill: 'drag',
  mode: 'flow',
  story: changeMedium
    ? 'An identical virtual body is tested in the air chamber and in the water chamber at matched speed.'
    : `The ${medium === 'air' ? 'wind tunnel' : 'water tunnel'} compares body shapes at the same imposed speed and frontal width. The body faces the incoming flow.`,
  task: changeMedium
    ? 'Use the same blunt body and speed in water. Predict its model resistance compared with the air reference.'
    : 'Choose either streamlined body, keep the same medium and speed as the blunt reference, and predict its resistance.',
  goal: {
    shape: 'blunt',
    medium: changeMedium ? 'air' : medium,
    speed: 'medium',
    changeMedium: changeMedium ? 'yes' : 'no',
  },
  start: {
    shape: 'blunt',
    medium: medium === 'air' ? 'water' : 'air',
    speed: 'high',
    predict: 'same',
  },
  solution: {
    shape: changeMedium ? 'blunt' : 'capsule',
    medium: changeMedium ? 'water' : medium,
    speed: 'medium',
    predict: changeMedium ? 'more' : 'less',
  },
  hints: [
    'A fluid exerts resistance on an object moving relative to it. This tunnel holds the relative speed at a chosen setting.',
    changeMedium
      ? 'Keep shape and speed fixed; change only the fluid.'
      : 'Keep the medium and speed fixed. A smoother outline that tapers lets fluid pass more readily in this model.',
    changeMedium
      ? 'Choose water, the blunt body and the medium speed setting. Predict more resistance in this model.'
      : `Choose either streamlined shape, ${medium}, the medium matched speed, and predict less resistance.`,
  ],
  success:
    'The observation isolates the changed variable. Resistance acts against the relative movement; the model compares direction of change, not real forces or speeds.',
  support:
    'Compare the labels on both test bays. Flow arrows show incoming fluid, force arrows show resistance on the body. Their direction alone does not measure actual drag.',
});
const controls = (l: Level) => {
  if (l.mode === 'weight')
    return [
      range('payload', 'Payload blocks', 1, 3),
      choice('arrow', 'Proposed gravity direction', directions),
      choice('unit', 'Force unit', units),
    ];
  if (l.mode === 'vector')
    return [
      range('left', 'Left pull', 0, 6, 2, 'N'),
      range('right', 'Right pull', 0, 6, 2, 'N'),
      choice('predict', 'Predict immediate motion', moves),
    ];
  if (l.mode === 'contact')
    return [
      choice('surface', 'Fit the contact', surfaces),
      choice('pressure', 'Contact load', pressures),
      choice('predict', 'Predict model resistance', comparisons),
    ];
  if (l.mode === 'grip')
    return [
      choice('sole', 'Fit the sole', soles),
      choice('ground', 'Test tile', ground),
      choice('predict', 'Predict model grip', comparisons),
    ];
  return [
    choice('shape', 'Fit the test body', shapes),
    choice('medium', 'Tunnel medium', media),
    choice('speed', 'Relative flow speed', speeds),
    choice('predict', 'Predict model resistance', comparisons),
  ];
};

export const slipstreamStation: GameDefinition = {
  id: 'slipstream-station',
  title: 'Slipstream Station: Rescue Test Range',
  genre: 'Coastal force laboratory and controlled trials',
  setting:
    'A dusk-lit harbour research station with a spring scale, opposing winches, grip tiles and glass flow tunnels.',
  role: 'Rescue test engineer',
  guide: {
    name: 'TOMY',
    description: 'your cheerful orange coastal test assistant',
  },
  intro: [
    'Welcome to Slipstream Station. We need evidence before our rescue practice mission.',
    'Read the payload scale, balance the winches, and test contact surfaces and flow bodies.',
    'These are ideal virtual experiments. Real equipment needs proper safety assessment; model comparisons are not real measurements.',
  ],
  invitation:
    'The test range is ready. Set the apparatus, predict the result and record the evidence.',
  mission:
    'Investigate weight, force balance, friction, grip and water and air resistance.',
  testLabel: 'Run the trial',
  skills: [
    {
      id: 'forces',
      label: 'Force instruments',
      objective:
        'Recognise weight in newtons, compare opposed horizontal forces, and apply braking friction.',
      mechanic:
        'Load the model scale, adjust the opposed trolley winches, and select a matched braking trial.',
      evidence:
        'Reads the instrument, chooses force unit/direction, predicts immediate motion, and selects useful braking friction.',
    },
    {
      id: 'friction',
      label: 'Control the contact',
      objective: 'Distinguish useful and unwanted friction and tread grip.',
      mechanic:
        'Swap friction contact or sole against a fixed reference while controlling the load or tile.',
      evidence:
        'Makes the specified fair comparison and predicts the relative response.',
    },
    {
      id: 'drag',
      label: 'Compare fluid resistance',
      objective:
        'Explain how air and water resist relative movement and how streamlining can reduce drag.',
      mechanic: 'Fit body shapes to twin flow tunnels at matched conditions.',
      evidence:
        'Controls medium and speed and predicts qualitative resistance.',
    },
  ],
  levels: [
    weigh('ss-weight', 2, 6),
    trolley('ss-balance', 3, 0, 'Balance the winches'),
    trolley('ss-slow', 4, -2, 'Slow the rolling trolley'),
    contact('ss-brake', 4, false),
    contact('ss-bearing', 5, true),
    grip('ss-grip', 5),
    tunnel('ss-air', 6, 'air', 'Wind tunnel trials'),
    tunnel('ss-water', 7, 'water', 'Harbour channel finale'),
  ],
  reviews: [
    trolley('ss-force-review', 4, 2, 'Recheck the arrow sum'),
    grip('ss-grip-review', 5),
    tunnel('ss-drag-review', 6, 'air', 'Controlled wind comparison'),
  ],
  bonus: tunnel(
    'ss-medium-bonus',
    8,
    'water',
    'Air and water comparison',
    true,
  ),
  design: tunnel('ss-lab', 8, 'water', 'Independent streamlining lab'),
  misconceptions: {
    load: 'The scale does not read the requested weight. Compare the pointer with the graduated markings.',
    gravity:
      'Gravity pulls the unsupported payload towards Earth. The proposed arrow must point down, not up or sideways.',
    unit: 'Weight is a force, measured in newtons (N). Kilograms and grams measure mass.',
    resultant:
      'Both winches must pull. Compare their opposing arrow lengths and make the requested resultant.',
    motion:
      'The trolley already moves right. A zero resultant keeps its velocity; an opposing resultant slows it first.',
    controlled:
      'Keep the specified conditions matched to the reference so one deliberate change is tested.',
    surface:
      'Fit the requested contact. Textured pads increase model braking resistance; a lubricated bearing reduces rubbing.',
    tread:
      'Fit the grooved tread for this wet-tile comparison. The plain or worn sole is not the requested design.',
    body: 'Choose the requested body or medium. The streamlined shape comparison is at matched frontal width, medium and speed.',
    prediction:
      'The setup fits the comparison but the prediction does not match the model. Look at the observation, then revise the prediction.',
  },
  badges: {
    finish: 'Harbour Test Engineer',
    bounceBack: 'Trial Recovery',
    secure: 'Force Investigator',
  },
  collectible: 'calibrated trial stamp',
  recap: [
    'Gravity pulls objects towards Earth; weight is a force in newtons.',
    'Use arrow lengths and direction to compare forces. A balanced moving object need not stop.',
    'Contact friction, tread and fluid resistance depend on conditions. Streamlining can reduce drag; use controlled tests and avoid real performance claims.',
  ],
  sceneNotes:
    'Model scale, horizontal vector winches, fixed-reference contact/grip and fluid-shape comparison bays. Force arrow length is proportional to the labelled newton values. Proposed direction is clearly marked. Qualitative model observations appear only after testing. No actual safety, drag coefficients, speeds or times are predicted.',
  controls,
  evaluate: (l, s) => {
    if (!validSetup(controls(l), s))
      return no(
        l.mode === 'weight'
          ? 'load'
          : l.mode === 'vector'
            ? 'resultant'
            : 'controlled',
      );
    if (l.mode === 'weight')
      return weight(s) !== l.goal.target
        ? no('load')
        : s.arrow !== 'down'
          ? no('gravity')
          : s.unit !== 'N'
            ? no('unit')
            : yes;
    if (l.mode === 'vector')
      return !s.left || !s.right || net(s) !== l.goal.target
        ? no('resultant')
        : s.predict !== motion(s)
          ? no('motion')
          : yes;
    if (l.mode === 'contact') {
      if (s.pressure !== l.goal.pressure) return no('controlled');
      if (s.surface !== l.goal.target) return no('surface');
    } else if (l.mode === 'grip') {
      if (s.ground !== l.goal.ground) return no('controlled');
      if (s.sole !== 'grooved') return no('tread');
    } else {
      if (s.speed !== l.goal.speed) return no('controlled');
      if (l.goal.changeMedium === 'yes') {
        if (s.shape !== l.goal.shape || s.medium !== 'water') return no('body');
      } else {
        if (s.medium !== l.goal.medium) return no('controlled');
        if (s.shape === 'blunt') return no('body');
      }
    }
    return s.predict !== relation(l, s) ? no('prediction') : yes;
  },
  describe: (l, s, tested = false) => {
    let caption =
      l.mode === 'weight'
        ? `Payload: ${s.payload} blocks. Model scale reads ${weight(s)} N. Proposed arrow: ${directions[s.arrow as keyof typeof directions]}. Selected unit: ${units[s.unit as keyof typeof units]}.`
        : l.mode === 'vector'
          ? `Trolley moving right. Left pull: ${s.left} N. Right pull: ${s.right} N. Prediction: ${moves[s.predict as keyof typeof moves]}.`
          : l.mode === 'contact'
            ? `Reference: ${surfaces[l.goal.surface as keyof typeof surfaces]}, reference contact load. Test: ${surfaces[s.surface as keyof typeof surfaces]}, ${pressures[s.pressure as keyof typeof pressures]}. Prediction: ${comparisons[s.predict as keyof typeof comparisons]} resistance.`
            : l.mode === 'grip'
              ? `Reference: plain sole on wet tile. Test: ${soles[s.sole as keyof typeof soles]}, ${ground[s.ground as keyof typeof ground]}. Prediction: ${comparisons[s.predict as keyof typeof comparisons]} grip.`
              : `Reference: ${shapes[l.goal.shape as keyof typeof shapes]}, ${media[l.goal.medium as keyof typeof media]}, medium matched speed. Test: ${shapes[s.shape as keyof typeof shapes]}, ${media[s.medium as keyof typeof media]}, ${speeds[s.speed as keyof typeof speeds]}. Prediction: ${comparisons[s.predict as keyof typeof comparisons]} resistance.`;
    caption += tested
      ? ` Observation: ${observation(l, s)}`
      : ' Run the trial to reveal the observation.';
    return caption;
  },
  compareEndings: {
    buttonLabel: 'Test another streamlined body',
    prompt:
      'Find the other streamlined body that reduces model drag at the same medium and speed.',
    reflection:
      'Why does keeping speed and medium fixed help us compare the effect of shape?',
    sameEnding: 'That is the earlier body. Fit the other streamlined body.',
    isDifferent: (a, b) => a.shape !== b.shape,
    describeEnding: (_l, s) => shapes[s.shape as keyof typeof shapes],
  },
};
