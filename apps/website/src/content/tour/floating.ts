import type { LessonLine } from '@/lib/tour/lessonSearch';

/** What to draw beside an answer: one object in water, with the forces on it. */
export interface FloatPicture {
  /** g/cm³ */
  object: number;
  /** Share of the water that is salt, in percent. */
  salt: number;
  shape: 'block' | 'egg' | 'stone' | 'hull';
  /** A second object to compare with. */
  beside?: { object: number; shape: 'block' | 'egg' | 'stone' };
  arrows: 'none' | 'up' | 'both';
  caption: string;
}

export interface Line extends LessonLine {
  simply: string;
  example: string;
  check: { ask: string; options: readonly string[]; right: number; why: string };
  picture: FloatPicture;
}

export const FLOATING = {
  subject: 'Science',
  strand: 'Physics',
  title: 'Why things float',
} as const;

/** A short sample lesson. Every answer on the page points back to one of these lines. */
export const LINES: readonly Line[] = [
  {
    id: 'forces',
    text: 'Two forces balance on a block floating at rest. Its weight acts down and the water pushes it up.',
    also: 'force gravity act pull push',
    simply: 'The Earth pulls the object down. Water pressure is greater lower down, giving an overall upward push. You can feel that push when you hold a ball under water.',
    example: 'A block with a weight of 2 N rests on water. The water pushes up with 2 N, so the block stays where it is.',
    check: { ask: 'Which way does weight act?', options: ['Up', 'Down'], right: 1, why: 'Weight is the pull of the Earth, so it always points down.' },
    picture: { object: 0.65, salt: 0, shape: 'block', arrows: 'both', caption: 'Equal arrows: the block stays where it is.' },
  },
  {
    id: 'upthrust',
    text: 'The upward push is called upthrust. It increases as the object displaces more water.',
    also: 'buoyancy buoyant bigger increase deep submerged',
    simply: 'Upthrust equals the weight of the water pushed aside. Once a rigid object is fully submerged in water of uniform density, pushing it deeper does not increase the upthrust.',
    example: 'Push a sealed, rigid bottle into a bucket. The first bit is easy. It gets harder as more of the bottle goes under.',
    check: { ask: 'When is the upthrust on a ball greatest?', options: ['When it just touches the water', 'When it is half under', 'When it is completely under'], right: 2, why: 'The ball displaces its full volume of water when completely submerged.' },
    picture: { object: 0.24, salt: 0, shape: 'block', beside: { object: 0.92, shape: 'block' }, arrows: 'up', caption: 'More under water means a longer upthrust arrow.' },
  },
  {
    id: 'balance',
    text: 'A floating object at rest has upthrust equal to its weight. If even full immersion gives too little upthrust, the object sinks.',
    also: 'why balance tie sank sunk',
    simply: 'When an object floats at rest, the water pushes up as hard as gravity pulls down. If its weight exceeds the maximum upthrust, it sinks.',
    example: 'A 3 N toy that can get up to 5 N of upthrust floats. A 3 N stone that can get only 1 N sinks.',
    check: { ask: 'An object weighs 4 N and can get up to 3 N of upthrust. What does it do?', options: ['It floats', 'It sinks'], right: 1, why: 'The most the water can give is 3 N, and holding it up would take 4 N.' },
    picture: { object: 0.65, salt: 0, shape: 'block', beside: { object: 2.7, shape: 'stone' }, arrows: 'both', caption: 'Upthrust alone cannot support the stone. The bottom supplies the remaining upward force.' },
  },
  {
    id: 'density',
    text: 'Density is mass per unit volume. Divide mass in grams by volume in cubic centimetres to get density in g/cm³.',
    also: 'dense heavy light formula volume divide gram g cm mean definition per unit',
    simply: 'Cut a piece of the same size from two materials. The heavier piece comes from the denser material.',
    example: 'A teak block has a mass of 130 g and a volume of 200 cm³. Its density is 130 ÷ 200 = 0.65 g/cm³.',
    check: { ask: 'A 20 cm³ stone has a mass of 50 g. What is its density?', options: ['0.4 g/cm³', '2.5 g/cm³', '70 g/cm³'], right: 1, why: 'Divide the mass by the volume: 50 ÷ 20 = 2.5.' },
    picture: { object: 0.65, salt: 0, shape: 'block', beside: { object: 2.7, shape: 'block' }, arrows: 'none', caption: 'These blocks have the same volume but different densities of 0.65 g/cm³ and 2.7 g/cm³.' },
  },
  {
    id: 'rule',
    text: 'Fresh water has a density of about 1 g/cm³. Objects with a lower average density float and denser objects sink.',
    also: 'material dense rule less more than compare cork wood granite which',
    simply: 'Compare the whole object with the water. A lower average density means it floats. At equal density it can stay suspended.',
    example: 'The density of cork is about 0.24 g/cm³, so it floats high in fresh water. The density of granite is about 2.7 g/cm³, so it sinks.',
    check: { ask: 'A piece of candle wax has a density of 0.9 g/cm³. What does it do in fresh water?', options: ['It floats', 'It sinks'], right: 0, why: '0.9 is less than 1, so wax floats, with only a little showing above the water.' },
    picture: { object: 0.24, salt: 0, shape: 'block', beside: { object: 2.7, shape: 'stone' }, arrows: 'none', caption: 'Cork is less dense than fresh water. Granite is denser.' },
  },
  {
    id: 'salt',
    text: 'Salt makes water denser, so an egg that sinks in tap water can float in salty water.',
    also: 'dense sea ocean dead swim brine easy',
    simply: 'Adding salt increases the density of the water. For the same volume of water displaced, the egg now experiences greater upthrust.',
    example: 'The density of a fresh egg is about 1.08 g/cm³. A solution containing 15% salt by mass has a density of about 1.11 g/cm³. The egg floats because it is less dense than the salt water. When it floats at rest, the upward force (upthrust) equals its weight.',
    check: { ask: 'Why is it easier to float in the sea than in a river?', options: ['The sea is deeper', 'Sea water is denser'], right: 1, why: 'At the same submerged volume, denser sea water gives a greater upthrust.' },
    picture: { object: 1.08, salt: 15, shape: 'egg', arrows: 'both', caption: 'An egg floating in a solution containing 15% salt by mass.' },
  },
  {
    id: 'ship',
    text: 'A steel ship can float because its hollow hull encloses air. The ship’s average density, including the air, is then lower than the density of water.',
    also: 'boat metal iron heavy big huge shape hull',
    simply: 'A lump of steel sinks. Shaped into a wide, hollow hull, the same steel pushes aside enough water to hold it up.',
    example: 'A solid ball of modelling clay that is denser than water sinks. Shape the same clay into a wide, hollow bowl and it can float.',
    check: { ask: 'What would happen if the hull filled with water?', options: ['Nothing would change', 'The ship would sink'], right: 1, why: 'Water would replace the air, and steel with water inside is denser than water.' },
    picture: { object: 0.5, salt: 0, shape: 'hull', arrows: 'both', caption: 'Steel around the outside, air inside.' },
  },
];

/** Asked on purpose about something this lesson does not cover. */
export const OUTSIDE_LESSON = 'How do planes fly?';
export const ASK_FIRST = [
  'Why does a heavy ship float?',
  'What is upthrust?',
  'Why is it easier to float in the sea?',
  OUTSIDE_LESSON,
] as const;
