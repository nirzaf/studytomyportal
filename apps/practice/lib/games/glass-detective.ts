import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';

/** Distances in cm. The vertical image dimension is signed and measured in mm. */
export function optics({ goal: g }: Level, s: Setup, second = false) {
  const H = Number(g.H ?? s.H),
    f = Number(g.f);
  const u = Number(g.u ?? (second ? s.x2 : s.x));
  const D = g.u ? u + Number(s.v) : Number(g.D ?? s.D);
  const v = g.u ? Number(s.v) : D - u;
  const h = Number((second ? s.h2 : s.h) ?? H);
  const product = u * v,
    required = f * (u + v);
  const plane = u === f ? null : (f * u) / (u - f);
  const magnification = -v / u;
  const sharp = u > f && v > 0 && product === required;
  const fits = sharp && h * u === H * v;
  const original = g.original ?? 'top';
  const notch = original === 'top' ? 'bottom' : 'top';
  return {
    D,
    H,
    f,
    u,
    v,
    h,
    product,
    required,
    plane,
    magnification,
    sharp,
    fits,
    original,
    notch,
  };
}

function judgement(o: ReturnType<typeof optics>) {
  if (o.v <= 0) return 'park';
  if (o.u < o.f) return 'virtual';
  if (o.u === o.f) return 'parallel';
  if (o.product < o.required) return 'near';
  if (o.product > o.required) return 'far';
  return null;
}

function heightError(o: ReturnType<typeof optics>) {
  return o.h * o.u < o.H * o.v ? 'overhang' : 'empty';
}

function evaluate(level: Level, s: Setup): Verdict {
  if (level.mode === 'viewer') {
    if (s.x === s.x2) return no('swap');
    // The bench-length check needs no ray tracing or image-size calculation.
    // Keep the same rejection order, and calculate the second image only
    // when the first is in focus.
    const g = level.goal;
    const D = g.u ? Number(g.u) + Number(s.v) : Number(g.D ?? s.D);
    const f = Number(g.f);
    const discriminant = D * (D - 4 * f);
    if (discriminant <= 0 || !Number.isInteger(Math.sqrt(discriminant)))
      return no('length');
    const o = optics(level, s);
    const firstMiss = judgement(o);
    if (firstMiss) return no(firstMiss);
    const b = optics(level, s, true);
    const miss = judgement(b);
    if (miss) return no(miss);
    if (!o.fits || !b.fits) return no('viewerHeight');
    return (o.h - o.H) * (b.h - o.H) < 0 ? yes : no('swap');
  }
  const o = optics(level, s),
    { u, v, h } = o;
  const miss = judgement(o);
  if (miss) {
    if (level.stage === 2 && v === 6) return no('focusPoint');
    if (u === 30 && v === 30) return no('twice');
    if (level.stage === 7 && u === 18) return no('middle');
    if (level.stage === 8 && u === 16) return no('product');
    if (level.id.endsWith('-r1') && v === 18) return no('inside');
    if (level.id.endsWith('-r2') && v === 15) return no('measure');
    return no(miss);
  }
  if (level.goal.brief === 'enlarge' && v <= u) return no('enlarge');
  if (level.goal.brief === 'reduce' && v >= u) return no('reduce');
  if (level.mode === 'register') {
    if (s.notch === o.notch) return yes;
    return no(o.original === 'bottom' ? 'turned' : 'invert');
  }
  if (o.fits) return yes;
  if (level.stage === 3 && h === 3) return no('original');
  if (level.id.endsWith('-l4') && h === 2) return no('square');
  if (level.stage === 6 && h === 5) return no('fork');
  return no(heightError(o));
}

export function glassObservation(level: Level, s: Setup, second = false) {
  const o = optics(level, s, second);
  const side = o.original === 'bottom' ? 'lower' : 'upper';
  if (o.v <= 0) return 'Lens parked at or beyond the screen.';
  if (o.u < o.f)
    return 'Outgoing rays diverge. Only their dashed extensions meet.';
  if (o.u === o.f)
    return 'Outgoing rays run parallel. There is no sharp print.';
  if (!o.sharp)
    return o.product < o.required
      ? 'Blur. Rays still converging.'
      : 'Blur. Rays crossed before the screen.';
  const crop =
    level.goal.window && o.fits
      ? o.v > o.u
        ? ' The window frames the fork.'
        : ' The whole insect and crescent fit.'
      : '';
  return `Sharp, inverted. The ${side} tip projects ${o.notch === 'top' ? 'above' : 'below'} the axis. Full height ${Number(((o.H * o.v) / o.u).toFixed(2))} mm.${crop}`;
}

function describe(level: Level, s: Setup) {
  const o = optics(level, s);
  const fixed = `Focal length ${o.f} cm. Object height ${o.H} mm. `;
  if (level.mode === 'viewer')
    return (
      fixed +
      `Bench length ${o.D} cm. A at ${s.x} cm, frame ${s.h} mm. B at ${s.x2} cm, frame ${s.h2} mm.`
    );
  const plate = `The ${level.goal.plate} is ${o.u} cm from the lens. `;
  const screen =
    level.mode === 'sealed'
      ? `Seals ${o.D} cm apart. `
      : `Screen ${o.v} cm from the lens. `;
  const setting =
    level.mode === 'register'
      ? `Original notch at the ${o.original}, carrier notch at the ${s.notch}.`
      : `Measuring frame ${o.h} mm high.`;
  return fixed + plate + screen + setting;
}

const pair = (suffix = '', prefix = '') => [
  range('x' + suffix, prefix + 'Lens from object', 1, 35, 1, 'cm'),
  range('h' + suffix, prefix + 'Full frame height', 1, 12, 1, 'mm'),
];

const rubbingCues: Readonly<
  Record<
    string,
    readonly [string, ReturnType<NonNullable<GameDefinition['contact']>>]
  >
> = {
  'glass-detective-l1': [
    'A soft tick marks the label in the cabinet.',
    [1540, 0.13, 0.22, 1],
  ],
  'glass-detective-l2': [
    'The leaf frame clicks across six divisions.',
    [1103, 0.16, 0.32, 2],
  ],
  'glass-detective-l3': [
    'The stamp knocks against the upper cut.',
    [255, 0.1, 0.28, 1],
  ],
  'glass-detective-l4': ['A brush skims the seed margin.', [612, 0.3, 0.95, 2]],
  'glass-detective-l5': [
    'The enlarged crest lands with a stamp.',
    [137, 0.21, 0.48, 1],
  ],
  'glass-detective-l6': [
    'The distant tag flicks into its drawer.',
    [1189, 0.11, 0.63, 1],
  ],
  'glass-detective-l7': [
    'A pencil scratches out the wing detail.',
    [1514, 0.19, 0.86, 3],
  ],
  'glass-detective-l8': [
    'The wing study slides behind the window with a scratch.',
    [718, 0.25, 0.89, 3],
  ],
  'glass-detective-r1': [
    'The tail mark settles with a tap.',
    [418, 0.14, 0.25, 1],
  ],
  'glass-detective-r2': [
    'The frame clicks shut on the folded leg.',
    [1046, 0.15, 0.28, 2],
  ],
  'glass-detective-r3': [
    'The tiny seal presses down with a thud.',
    [166, 0.17, 0.42, 1],
  ],
  'glass-detective-bonus': [
    'The second specimen slides into view.',
    [871, 0.19, 0.74, 2],
  ],
  'glass-detective-design': [
    'The folding viewer snaps open.',
    [578, 0.16, 0.35, 2],
  ],
  alternative: [
    'The shutter clicks on the whole insect.',
    [867, 0.14, 0.38, 2],
  ],
};

export function rubbingCue(l: Level, s: Setup) {
  return l.id === 'glass-detective-l8' && Number(s.x) > 18
    ? rubbingCues.alternative
    : rubbingCues[l.id];
}

export const glassDetective: GameDefinition = {
  contact: (l, s) => rubbingCue(l, s)[1],
  id: 'glass-detective',
  title: 'The Glass Detective',
  genre: 'Optical reconstruction mystery',
  setting: 'A brass optical bench under the archive skylight.',
  role: 'Cabinet detective',
  guide: {
    name: 'Uma',
    description: 'The illustrator with a crescent pin and round spectacles.',
  },
  intro: [
    'The seals are intact. What could the illustrator have moved?',
    'One drawing shows a whole fossil insect beside a crescent. Another shows a fork in its wing. Both come from the same cabinet.',
  ],
  mission:
    'Restore the earlier projections. Watch where rays from the same point meet.',
  invitation: 'Open the cabinet',
  testLabel: 'Focus the screen',
  skills: [
    {
      id: 'focus',
      label: 'Register a real image',
      objective:
        'Object distance and focal length determine image distance. The real image is inverted.',
      mechanic:
        'Slide a screen and turn a notched carrier through half a turn.',
      evidence: 'A sharp image meets the correct edge of the carrier.',
    },
    {
      id: 'scale',
      label: 'Predict linear magnification',
      objective:
        'The ratio of image height to object height in magnitude is v/u.',
      mechanic: 'Move the screen and open a measuring frame.',
      evidence: 'The sharp image just touches both frame edges.',
    },
    {
      id: 'reverse',
      label: 'Find conjugate positions',
      objective:
        'Exchanging object and image distances preserves focus and inverts the magnitude ratio.',
      mechanic: 'Move the lens alone and size an outline on a sealed screen.',
      evidence: 'A sharp image matches the measured outline and the brief.',
    },
  ],
  levels: [
    {
      id: 'glass-detective-l1',
      name: 'The crooked label',
      story: 'I cut a notch so we could tell which end turned over.',
      task: 'Move the screen into focus and turn its notch to meet the projected notch.',
      stage: 2,
      skill: 'focus',
      mode: 'register',
      hints: [
        'Find twice the focal length.',
        'An object there gives an image equally far away.',
        'Set 12 cm and bottom.',
      ],
      success: 'Equal distances, opposite ends.',
      support:
        'Follow the upper tip through the lens centre. It arrives below the axis.',
      goal: { f: 6, u: 12, original: 'top', plate: 'label', H: 4 },
      start: { v: 6, notch: 'top' },
      solution: { v: 12, notch: 'bottom' },
    },
    {
      id: 'glass-detective-l2',
      name: 'A serrated edge',
      story: 'If we cut off one tooth, the drawing changes.',
      task: 'Focus the leaf and open the frame to its full projected height.',
      stage: 3,
      skill: 'scale',
      mode: 'frame',
      hints: [
        'Use v = fu/(u − f).',
        'The image plane is 18 cm from the lens.',
        'Set 18 cm and 6 mm.',
      ],
      success: 'Twice as far and twice as high.',
      support: 'Two 3 mm brackets fit against the projected leaf.',
      goal: { f: 6, u: 9, H: 3, plate: 'leaf' },
      start: { v: 9, h: 3 },
      solution: { v: 18, h: 6 },
    },
    {
      id: 'glass-detective-l3',
      name: 'The turned plate',
      story: 'Somebody rotated this one before filing it.',
      task: 'Register the stamp exactly as projected.',
      stage: 4,
      skill: 'focus',
      mode: 'register',
      hints: [
        'Subtract eight from twelve.',
        'Divide 96 by four.',
        'Set 24 cm and top.',
      ],
      success: 'The lower tip projects above the axis.',
      support:
        'Trace the lower notch through the centre first. Then add the parallel ray.',
      goal: { f: 8, u: 12, original: 'bottom', plate: 'stamp', H: 4 },
      start: { v: 16, notch: 'bottom' },
      solution: { v: 24, notch: 'top' },
    },
    {
      id: 'glass-detective-l4',
      name: 'A seed in the margin',
      story: 'Give the seed just enough room in the margin.',
      task: 'Focus the seed and fit both frame edges.',
      stage: 4,
      skill: 'scale',
      mode: 'frame',
      hints: [
        'This object is beyond twice f.',
        'The image distance is 12 cm.',
        'Use 12 cm and 4 mm.',
      ],
      success: 'Half the distance ratio gives half the height.',
      support:
        'The two triangles have the same shape. The shorter base halves the height.',
      goal: { f: 8, u: 24, H: 8, plate: 'seed' },
      start: { v: 12, h: 8 },
      solution: { v: 12, h: 4 },
    },
    {
      id: 'glass-detective-l5',
      name: 'Sealed at both ends',
      story: 'The archivist asked for a larger crest.',
      task: 'Keep both seals intact. Move the lens and frame a sharp enlargement.',
      stage: 5,
      skill: 'reverse',
      mode: 'sealed',
      hints: [
        'Both distances add to 27.',
        'Their product is 162. Put the lens closer to the object.',
        'Use 9 cm and 12 mm.',
      ],
      success: 'Nine on this side and eighteen on that.',
      support:
        'Split 27 cm in two. Multiply those lengths and compare the product with 162.',
      goal: { f: 6, H: 6, D: 27, brief: 'enlarge', plate: 'crest' },
      start: { x: 6, h: 6 },
      solution: { x: 9, h: 12 },
    },
    {
      id: 'glass-detective-l6',
      name: 'The far tag',
      story:
        'The old note says the tag was far away. Does that put the screen far away too?',
      task: 'Register the tag on the white screen.',
      stage: 5,
      skill: 'focus',
      mode: 'register',
      hints: [
        'Find 30 minus 10.',
        'Divide 300 by that difference.',
        'Set 15 cm and bottom.',
      ],
      success: 'The image lies between f and twice f.',
      support: 'Mark the interval from 10 cm to 20 cm on the image side.',
      goal: { f: 10, u: 30, original: 'top', plate: 'tag', H: 4 },
      start: { v: 30, notch: 'bottom' },
      solution: { v: 15, notch: 'bottom' },
    },
    {
      id: 'glass-detective-l7',
      name: 'A fork in the wing',
      story: 'The two veins should meet just inside the frame.',
      task: 'Project the fragment sharply and fit the full height.',
      stage: 6,
      skill: 'scale',
      mode: 'frame',
      hints: [
        'Find the difference between 18 and 12.',
        'Divide 216 by six.',
        'Set 36 cm and 10 mm.',
      ],
      success: 'The image is twice the height of the fragment.',
      support:
        'Compare the linked rulers. Each centimetre on the object side corresponds to two on the image side.',
      goal: { f: 12, u: 18, H: 5, plate: 'wing' },
      start: { v: 18, h: 10 },
      solution: { v: 36, h: 10 },
    },
    {
      id: 'glass-detective-l8',
      name: 'One fossil, two drawings',
      story: 'The crescent and the fork both belong to this plate.',
      task: 'Make a sharp drawing of either size. Fit the frame to the full image before viewing the print.',
      stage: 7,
      skill: 'reverse',
      mode: 'sealed',
      hints: [
        'The two distances sum to 36.',
        'Find factors of 288 that add to 36.',
        'Try 12 cm with 8 mm or 24 cm with 2 mm.',
      ],
      success: 'The central fork fills the opening.',
      support:
        'Keep the total at 36 cm. Divide the screen-side bar by the object-side bar to find the height ratio.',
      goal: { f: 8, H: 4, D: 36, plate: 'insect', window: 4 },
      start: { x: 18, h: 4 },
      solution: { x: 12, h: 8 },
    },
  ],
  reviews: [
    {
      id: 'glass-detective-r1',
      name: 'Tail mark',
      story: 'The tail starts below the axis.',
      task: 'Register the bottom notch with f = 9 and u = 12.',
      stage: 4,
      skill: 'focus',
      mode: 'register',
      hints: [
        'The denominator is three.',
        'Divide 108 by three.',
        'Use 36 cm and top.',
      ],
      success: 'The tail points up.',
      support:
        'Trace the lower tip through the optical centre to see where the notch lands.',
      goal: { f: 9, u: 12, original: 'bottom', plate: 'tail', H: 4 },
      start: { v: 18, notch: 'bottom' },
      solution: { v: 36, notch: 'top' },
    },
    {
      id: 'glass-detective-r2',
      name: 'Folded leg',
      story: 'Measure the folded outline.',
      task: 'Focus and frame H = 4 with f = 10 and u = 15.',
      stage: 4,
      skill: 'scale',
      mode: 'frame',
      hints: [
        'Divide 150 by five.',
        'The ratio is two.',
        'Use 30 cm and 8 mm.',
      ],
      success: 'Both tips fit.',
      support: 'Double the height bracket to match the longer image distance.',
      goal: { f: 10, u: 15, H: 4, plate: 'leg' },
      start: { v: 15, h: 4 },
      solution: { v: 30, h: 8 },
    },
    {
      id: 'glass-detective-r3',
      name: 'Tiny seal',
      story: 'This print must shrink.',
      task: 'Reduce H = 6 with f = 4 and D = 18.',
      stage: 4,
      skill: 'reverse',
      mode: 'sealed',
      hints: [
        'Find factors of 72.',
        'Use six and twelve.',
        'Set 12 cm and 3 mm.',
      ],
      success: 'Half-size seal.',
      support:
        'Exchange the ruler segments. The object must be farther from the lens.',
      goal: { f: 4, H: 6, D: 18, plate: 'seal', brief: 'reduce' },
      start: { x: 6, h: 12 },
      solution: { x: 12, h: 3 },
    },
  ],
  bonus: {
    id: 'glass-detective-bonus',
    name: 'Second specimen',
    story: 'A second cabinet has different seals.',
    task: 'Frame either sharp projection with H = 3, f = 6 and D = 32.',
    stage: 8,
    skill: 'reverse',
    mode: 'sealed',
    hints: [
      'The sum is 32.',
      'One distance is three times the other.',
      'Use 8 cm with 9 mm or 24 cm with 1 mm.',
    ],
    success: 'A vein or a beetle.',
    support:
      'Divide the bench into four equal parts. Place one part on one side and three on the other.',
    goal: { f: 6, H: 3, D: 32, plate: 'beetle', window: 4 },
    start: { x: 16, h: 3 },
    solution: { x: 8, h: 9 },
  },
  badges: {
    finish: 'Cabinet Detective',
    bounceBack: 'Refocused',
    secure: 'Optical Illustrator',
  },
  collectible: 'ink rubbing',
  recap: [
    'A sharp real image inverts the plate.',
    'Its height follows the distance ratio.',
    'Exchanging the distances keeps the focus and reverses the ratio.',
  ],
  sceneNotes:
    'A thin converging lens in air. Follow a paraxial ray through the centre and one parallel to the axis. Measure the whole print before looking through the window.',
  controls(level) {
    if (level.mode === 'viewer')
      return [
        range('D', 'Bench length', 21, 35, 1, 'cm'),
        choice('H', 'Object height', { '3': '3 mm', '4': '4 mm', '6': '6 mm' }),
        ...pair('', 'A · '),
        ...pair('2', 'B · '),
      ];
    if (level.mode === 'sealed') return pair();
    return [
      range('v', 'Screen from lens', 1, 36, 1, 'cm'),
      level.mode === 'frame'
        ? range('h', 'Full frame height', 1, 12, 1, 'mm')
        : choice('notch', 'Carrier notch', { top: 'Top', bottom: 'Bottom' }),
    ];
  },
  evaluate,
  describe,
  misconceptions: {
    park: 'Place the lens before the screen.',
    virtual: 'The rays diverge. Increase object distance.',
    parallel:
      'Parallel rays never meet on this screen. Increase the object distance.',
    near: 'Rays still converging. Increase the distance product relative to the required product.',
    far: 'Rays crossed before the screen. Reduce the distance product relative to the required product.',
    focusPoint:
      'The focal point collects parallel rays. This label is quite close.',
    twice: 'Equal distances work at twice f. This tag sits at three times f.',
    middle:
      'The midpoint would work if the bench were four focal lengths long. Compare 36 with 32.',
    product: 'Check the product against 192.',
    inside: 'This object is inside twice f.',
    measure: 'Measure from the lens on both sides.',
    enlarge: 'That is a sharp reduction. Exchange the two distances.',
    reduce: 'The longer distance must face the object.',
    turned: 'The original was already upside down. Follow its lower tip.',
    invert: 'The upper tip now sits below the axis. Turn the carrier.',
    original: 'You measured the original. Compare the two distances.',
    square:
      'Squaring the ratio would compare areas. We are measuring one length.',
    fork: 'The screen is twice as far from the lens as the fragment.',
    overhang: 'The print overhangs the frame. Increase the full height.',
    empty: 'An empty strip remains. Reduce the full height.',
  },
  successLine: (l, s) =>
    l.stage === 7 && l.mode === 'sealed' && Number(s.x) > 18
      ? 'There is the crescent beside the wing.'
      : l.success,
  compareEndings: {
    buttonLabel: 'Reconstruct the other drawing',
    predictionInvite:
      'Before moving the lens to the conjugate position, predict whether the other sharp print will be enlarged or reduced compared with the 4 mm insect.',
    prompt:
      'Keep the seals fixed. Predict how the size will change, then find and frame the other sharp print.',
    reflection:
      'How can the same lens give two sharp images of different sizes at a fixed object–screen distance?',
    initialSetup: (s) => ({ ...s }),
    isDifferent: (a, b) => Number(a.h) > 4 !== Number(b.h) > 4,
    describeEnding: (_, s) =>
      Number(s.h) > 4
        ? 'Wing fork · 8 mm print, twice life size'
        : 'Whole insect and crescent · 2 mm print, half life size',
  },
  design: {
    id: 'glass-detective-design',
    name: 'Invent a folding viewer',
    stage: 7,
    skill: 'reverse',
    mode: 'viewer',
    story: 'One set of seals, two different views.',
    task: 'Find a new bench that can show a detail and a portrait. Fit two sharp images, one larger and one smaller than the object. The focal length stays at 6 cm.',
    goal: { f: 6, plate: 'insect' },
    start: { D: 25, H: '4', x: 10, h: 4, x2: 15, h2: 4 },
    solution: { D: 27, H: '4', x: 9, h: 8, x2: 18, h2: 2 },
    hints: [
      'Swap the two distances.',
      'Use factors of six times the bench length.',
      'Try a 27 cm bench and a 4 mm object. Fit 8 mm and 2 mm frames.',
    ],
    success: 'Your viewer folds from a detail to a complete portrait.',
    support: 'Both prints must be in focus before you fit the frames.',
  },
  designMisconceptions: {
    swap: 'Swap the two distances.',
    length:
      'Change the bench length. Look for two factors of six times that length.',
    viewerHeight:
      'Match both frames to the full height. Try another object if the frame cannot fit.',
  },
};
