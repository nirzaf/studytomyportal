import { fullStop } from './words';
import { levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

/**
 * Each notice, poster or announcement is built from chosen lines. The
 * template names each part (headline, feature, closing and so on) and the
 * learner picks the line that fits the purpose and the audience.
 */
interface NoticeControl {
  readonly key: string;
  readonly label: string;
  readonly error: string;
  /** value -> the line itself, used as both button label and notice text. */
  readonly options: Readonly<Record<string, string>>;
}
interface NoticeSpec {
  readonly template: string;
  readonly controls: readonly NoticeControl[];
}

const SPECS: Readonly<Record<string, NoticeSpec>> = {
  'noticeboard-studio-l1': {
    template: 'Headline: {headline}\nDetail: {detail}\nClosing: {closing}',
    controls: [
      {
        key: 'headline',
        label: 'Headline — tell Year 4 the news',
        error: 'purpose-fit',
        options: {
          inform: 'Library Open on Saturday',
          persuade: 'The Best Library in the Whole World!',
          entertain: 'Once Upon a Time in a Library…',
        },
      },
      {
        key: 'detail',
        label: 'Detail — the useful information',
        error: 'purpose-fit',
        options: {
          joke: 'Why did the book go to the doctor? It had a bad spine!',
          inform: 'The library is open from 9 o’clock until 12 o’clock.',
          persuade: 'You simply must come — everyone else will be there!',
        },
      },
      {
        key: 'closing',
        label: 'Closing — end the notice',
        error: 'closing-line',
        options: {
          formal: 'Dear Sir or Madam, I remain your obedient servant.',
          friendly: 'See you there!',
          story: 'And they all lived happily ever after. The end.',
        },
      },
    ],
  },
  'noticeboard-studio-l2': {
    template: 'Heading: {heading}\nFact: {fact}\nPhoto caption: {caption}',
    controls: [
      {
        key: 'heading',
        label: 'Heading — for a fact poster',
        error: 'text-feature',
        options: {
          facts: 'Garden Facts',
          favourite: 'My Favourite Garden in the World',
          tale: 'The Magical Garden Tale',
        },
      },
      {
        key: 'fact',
        label: 'Fact — something true that can be checked',
        error: 'fact-opinion',
        options: {
          opinion: 'Our garden is the prettiest garden anywhere.',
          fact: 'The garden has six beds for growing vegetables.',
          everyone: 'Everyone thinks beans are the tastiest food.',
        },
      },
      {
        key: 'caption',
        label: 'Photo caption — say what the photo shows',
        error: 'text-feature',
        options: {
          imagine: 'Imagine a castle made of beans!',
          tastiest: 'Beans are the tastiest food of all.',
          caption: 'Year 4 planting bean seeds in March.',
        },
      },
    ],
  },
  'noticeboard-studio-l3': {
    template:
      'Opening: {opening}\nPoints in order: {order}\nClosing: {closing}',
    controls: [
      {
        key: 'opening',
        label: 'Opening — start the announcement',
        error: 'opening-line',
        options: {
          closing: 'Thank you for listening, everyone.',
          opening: 'Good morning, everyone. I have news about the book sale.',
          detail: 'The paperbacks cost fifty pence each.',
        },
      },
      {
        key: 'order',
        label: 'Points in order — first, then, finally',
        error: 'point-order',
        options: {
          jumbled:
            'Finally, bring your money. First, the sale is on Friday. Then, choose a book.',
          ordered:
            'First, the sale is on Friday. Then, choose a book. Finally, pay at the desk.',
          single: 'Books are lovely and reading is fun for everyone.',
        },
      },
      {
        key: 'closing',
        label: 'Closing — end the announcement',
        error: 'closing-line',
        options: {
          greeting: 'Good morning, everyone.',
          abrupt: 'The desk is near the door.',
          closing: 'Thank you. Please come to the book sale on Friday.',
        },
      },
    ],
  },
  'noticeboard-studio-l4': {
    template:
      'Headline: {headline}\nInvitation: {register}\nClosing: {closing}',
    controls: [
      {
        key: 'headline',
        label: 'Headline — persuade parents to come',
        error: 'purpose-fit',
        options: {
          inform: 'Bake Sale: Friday at 3 o’clock',
          persuade: 'Taste Our Wonderful Cakes This Friday!',
          instruct: 'How to Bake a Cake in Five Steps',
        },
      },
      {
        key: 'register',
        label: 'Invitation — polite words for parents',
        error: 'audience-register',
        options: {
          slang: 'Hey guys, yummy cakes, see you there, yeah?',
          polite:
            'We would be delighted if you could join us for tea and cake.',
          baby: 'Yum yum, cake for your tummy, grown-ups!',
        },
      },
      {
        key: 'closing',
        label: 'Closing — ask them to come',
        error: 'closing-line',
        options: {
          story: 'And the cake lived happily ever after. The end.',
          action: 'Please join us in the hall and help our school garden.',
          away: 'Please do not come to the hall on Friday.',
        },
      },
    ],
  },
  'noticeboard-studio-l5': {
    template:
      'Heading: {heading}\nBullet points: {bullets}\nFact: {fact}\nPhoto caption: {caption}',
    controls: [
      {
        key: 'heading',
        label: 'Heading — for the pond poster',
        error: 'text-feature',
        options: {
          opinion: 'Why Ponds Are the Best',
          heading: 'Life in Our School Pond',
          story: 'The Frog Who Sang to the Moon',
        },
      },
      {
        key: 'bullets',
        label: 'Bullet points — short facts in a list',
        error: 'text-feature',
        options: {
          paragraph:
            'One day a little frog hopped and hopped until he found a shiny stone…',
          opinions:
            '• Frogs are cute • Ponds are fun • Snails are slow and boring',
          bullets: '• Frogs lay eggs in spring • Snails eat pond plants',
        },
      },
      {
        key: 'fact',
        label: 'Fact — true and checkable',
        error: 'fact-opinion',
        options: {
          fact: 'A frog begins life as an egg in the water.',
          opinion: 'Frogs are the most interesting animals of all.',
          everyone: 'Everybody loves watching frogs more than anything.',
        },
      },
      {
        key: 'caption',
        label: 'Photo caption — under the pond photo',
        error: 'text-feature',
        options: {
          caption: 'Frogspawn in the school pond in March.',
          imagine: 'Imagine diving with the frogs!',
          best: 'The prettiest pond in the whole country.',
        },
      },
    ],
  },
  'noticeboard-studio-l6': {
    template:
      'Opening: {opening}\nMain point: {summary}\nPoints in order: {order}\nClosing: {closing}',
    controls: [
      {
        key: 'opening',
        label: 'Opening — start the gala announcement',
        error: 'opening-line',
        options: {
          detail: 'The pool water is twenty-eight degrees warm.',
          opening:
            'Good afternoon. I have an important message about the swimming gala.',
          thanks: 'Thank you for coming to listen today.',
        },
      },
      {
        key: 'summary',
        label: 'Main point — summarise the message',
        error: 'summary-point',
        options: {
          everything:
            'The gala has races, and towels, and whistles, and chairs, and a blue door, and…',
          summary:
            'The swimming gala moves from Tuesday to Thursday because the pool is being cleaned.',
          unrelated: 'Swimming is my favourite sport in the whole world.',
        },
      },
      {
        key: 'order',
        label: 'Points in order — what to do',
        error: 'point-order',
        options: {
          ordered:
            'First, tell your family. Then, bring your kit on Thursday. Finally, meet by the pool.',
          jumbled:
            'Finally, meet by the pool. First, tell your family. Then, bring your kit.',
          single: 'Thursday is a very nice day for swimming.',
        },
      },
      {
        key: 'closing',
        label: 'Closing — end clearly',
        error: 'closing-line',
        options: {
          greeting: 'Good afternoon, everyone.',
          closing: 'Thank you for listening. See you at the pool on Thursday.',
          abrupt: 'The pool door is painted blue.',
        },
      },
    ],
  },
  'noticeboard-studio-l7': {
    template:
      'Heading: {heading}\nFact box: {fact}\nOur view box: {view}\nPhoto caption: {caption}',
    controls: [
      {
        key: 'heading',
        label: 'Heading — for the recycling leaflet',
        error: 'text-feature',
        options: {
          story: 'The Bottle Who Wanted to Fly',
          heading: 'Recycling at Our School',
          opinion: 'Why Recycling Is Simply Wonderful',
        },
      },
      {
        key: 'fact',
        label: 'Fact box — a true, checkable fact',
        error: 'fact-opinion',
        options: {
          opinion: 'Recycling is the most important job in the world.',
          fact: 'Our school recycled forty bags of paper last term.',
          everyone: 'Everyone agrees that recycling is easy and fun.',
        },
      },
      {
        key: 'view',
        label: 'Our view box — an opinion, clearly labelled',
        error: 'fact-opinion',
        options: {
          fact: 'The blue bin is for paper and card.',
          view: 'We think recycling makes our school a better place.',
          instruction: 'Put bottles in the green bin, please.',
        },
      },
      {
        key: 'caption',
        label: 'Photo caption — under the bin photo',
        error: 'text-feature',
        options: {
          imagine: 'Imagine a mountain of bottles!',
          caption: 'Year 4 sorting paper into the blue bin.',
          best: 'The tidiest bins you will ever see.',
        },
      },
    ],
  },
  'noticeboard-studio-l8': {
    template:
      'Audience: {audience}\nHeadline: {headline}\nMessage: {register}\nClosing: {closing}',
    controls: [
      {
        key: 'audience',
        label: 'Audience — who is this announcement for?',
        error: 'finale-match',
        options: {
          children: 'Young children',
          parents: 'Parents and carers',
          teachers: 'Teachers only',
        },
      },
      {
        key: 'headline',
        label: 'Headline — for your audience',
        error: 'finale-match',
        options: {
          children: 'Come and Play at the School Fair!',
          parents: 'School Fair: Saturday at 10 o’clock',
          story: 'Once Upon a Time at a Fair…',
        },
      },
      {
        key: 'register',
        label: 'Message — words that suit your audience',
        error: 'finale-match',
        options: {
          parents:
            'We would be pleased to welcome you to our school fair on Saturday morning.',
          children: 'There will be games, cakes and a bouncy castle!',
          rude: 'Oi! Turn up on Saturday or else!',
        },
      },
      {
        key: 'closing',
        label: 'Closing — for your audience',
        error: 'finale-match',
        options: {
          story: 'And they all lived happily ever after. The end.',
          children: 'Bring your grown-up and have lots of fun!',
          parents: 'We look forward to welcoming you and your family.',
        },
      },
    ],
  },
  'noticeboard-studio-r1': {
    template: 'Headline: {headline}\nSteps: {steps}\nClosing: {closing}',
    controls: [
      {
        key: 'headline',
        label: 'Headline — instructions for new pupils',
        error: 'purpose-fit',
        options: {
          persuade: 'Our Library Is the Best Place Ever!',
          instruct: 'How to Borrow a Book',
          entertain: 'The Book That Ran Away',
        },
      },
      {
        key: 'steps',
        label: 'Steps — in the right order',
        error: 'point-order',
        options: {
          jumbled:
            '3. Take the book home. 1. Choose a book. 2. Show your card.',
          ordered:
            '1. Choose a book. 2. Show your card. 3. Take the book home.',
          opinion: 'Books are wonderful and everyone should read all day.',
        },
      },
      {
        key: 'closing',
        label: 'Closing — a helpful last line',
        error: 'closing-line',
        options: {
          formal: 'Dear Sir or Madam, I remain your obedient servant.',
          helpful: 'Please ask at the desk if you need help.',
          story: 'The end. They all lived happily ever after.',
        },
      },
    ],
  },
  'noticeboard-studio-r2': {
    template: 'Heading: {heading}\nFact: {fact}\nPhoto caption: {caption}',
    controls: [
      {
        key: 'heading',
        label: 'Heading — for the apple tree poster',
        error: 'text-feature',
        options: {
          favourite: 'My Favourite Tree of All Time',
          heading: 'Our Apple Tree',
          tale: 'The Tree That Whispered Secrets',
        },
      },
      {
        key: 'fact',
        label: 'Fact — true and checkable',
        error: 'fact-opinion',
        options: {
          opinion: 'Apples from our tree taste better than any others.',
          fact: 'The tree was planted ten years ago and gives apples in autumn.',
          everyone: 'Everyone thinks autumn is the best season.',
        },
      },
      {
        key: 'caption',
        label: 'Photo caption — under the tree photo',
        error: 'text-feature',
        options: {
          imagine: 'Imagine climbing to the top of the tree!',
          caption: 'Year 4 picking apples in September.',
          best: 'The most beautiful tree in the world.',
        },
      },
    ],
  },
  'noticeboard-studio-r3': {
    template: 'Opening: {opening}\nMain point: {summary}\nClosing: {closing}',
    controls: [
      {
        key: 'opening',
        label: 'Opening — start the announcement',
        error: 'opening-line',
        options: {
          thanks: 'Thank you for listening to me.',
          opening: 'Hello, everyone. I have a message about a lost jumper.',
          detail: 'The jumper has three blue buttons.',
        },
      },
      {
        key: 'summary',
        label: 'Main point — summarise the message',
        error: 'summary-point',
        options: {
          everything:
            'It is blue, and soft, and has buttons, and a pocket, and sleeves, and…',
          summary:
            'A blue jumper was left in the hall. Please collect it from the office.',
          unrelated: 'Blue is the nicest colour for a jumper.',
        },
      },
      {
        key: 'closing',
        label: 'Closing — end clearly',
        error: 'closing-line',
        options: {
          greeting: 'Hello, everyone.',
          closing: 'Thank you. Please check the office today.',
          abrupt: 'The office door is green.',
        },
      },
    ],
  },
  'noticeboard-studio-bonus': {
    template:
      'Opening: {opening}\nMain point: {summary}\nPoints in order: {order}\nClosing: {closing}',
    controls: [
      {
        key: 'opening',
        label: 'Opening — start the sports day announcement',
        error: 'opening-line',
        options: {
          detail: 'The running track is four hundred metres long.',
          opening: 'Good morning. I have important news about sports day.',
          thanks: 'Thank you for a wonderful sports day.',
        },
      },
      {
        key: 'summary',
        label: 'Main point — summarise the change',
        error: 'summary-point',
        options: {
          everything:
            'There is rain, and clouds, and puddles, and wet grass, and umbrellas, and…',
          summary:
            'Sports day moves from Friday to Monday because of heavy rain.',
          unrelated: 'Running is the most exciting sport of all.',
        },
      },
      {
        key: 'order',
        label: 'Points in order — what families must do',
        error: 'point-order',
        options: {
          jumbled:
            'Finally, bring trainers on Monday. First, tell your family. Then, check the noticeboard.',
          ordered:
            'First, tell your family. Then, check the noticeboard. Finally, bring trainers on Monday.',
          single: 'Monday is often a busy day at school.',
        },
      },
      {
        key: 'closing',
        label: 'Closing — end clearly and politely',
        error: 'closing-line',
        options: {
          greeting: 'Good morning, everyone.',
          closing:
            'Thank you for listening. We look forward to sports day on Monday.',
          rude: 'That is all. Go away now.',
        },
      },
    ],
  },
  'noticeboard-studio-design': {
    template:
      'Purpose: {purpose}\nAudience: {audience}\nHeadline: {headline}\nFeature: {feature}',
    controls: [
      {
        key: 'purpose',
        label: 'Purpose — what should your notice do?',
        error: 'design-headline',
        options: {
          inform: 'Inform — give facts and details',
          persuade: 'Persuade — make people want to come',
          instruct: 'Instruct — tell people how to do something',
        },
      },
      {
        key: 'audience',
        label: 'Audience — who will read it?',
        error: 'design-audience',
        options: {
          children: 'Young children',
          parents: 'Parents and carers',
          teachers: 'Teachers only',
        },
      },
      {
        key: 'headline',
        label: 'Headline — for the garden open day',
        error: 'design-headline',
        options: {
          'inform-parents':
            'Garden Open Day: Saturday, 10 o’clock to 12 o’clock',
          'persuade-children': 'Come and See Our Amazing Garden!',
          'instruct-children': 'How to Plant a Seed',
          'inform-children': 'Our Garden Is Open on Saturday!',
        },
      },
      {
        key: 'feature',
        label: 'Feature — the helpful part of the notice',
        error: 'design-feature',
        options: {
          'inform-parents':
            '• Open 10 o’clock to 12 o’clock • Tea in the hall • Parking by the gate',
          'persuade-children':
            'Speech bubble: “I loved the sunflowers!” — Amara, Year 4',
          'instruct-children':
            '1. Fill the pot. 2. Push in the seed. 3. Water it gently.',
          'inform-children': 'Photo caption: Year 4 watering the sunflowers.',
        },
      },
    ],
  },
};

/** The finished notice, poster or announcement with the chosen lines. */
export function renderNoticeText(level: Level, setup: Setup): string {
  const spec = SPECS[level.id];
  if (!spec) return 'A blank notice is pinned to the board, ready to design.';
  let text = spec.template;
  for (const control of spec.controls) {
    const line = control.options[String(setup[control.key])];
    text = text.replace(`{${control.key}}`, line ?? '…');
  }
  return text;
}

/** Short labels for the board pins, one per control, in order. */
export function noticePins(level: Level, setup: Setup): string[] {
  const spec = SPECS[level.id];
  if (!spec) return [];
  return spec.controls.map((control) => {
    const line = control.options[String(setup[control.key])] ?? '…';
    return line.length > 26 ? line.slice(0, 25) + '…' : line;
  });
}

const purpose = levelsFor('purpose-audience', 'notice');
const fact = levelsFor('fact-opinion', 'notice');
const present = levelsFor('present-clearly', 'announce');

export const noticeboardStudio: GameDefinition = {
  id: 'noticeboard-studio',
  title: 'The Noticeboard Studio',
  genre: 'Notice and announcement design studio',
  setting:
    'A bright studio with a big cork noticeboard, coloured pins, posters and a parrot’s announcement perch.',
  role: 'Notice designer and announcer',
  guide: {
    name: 'Polly',
    description:
      'a parrot announcer and designer with a green crest, a bow tie and a box of coloured pins',
  },
  intro: [
    'Squawk! I am Polly, announcer and chief designer of this studio. Mind the pins!',
    'Every notice has a job: to inform, persuade, entertain or instruct. And every notice has readers, who need the right words.',
    'Help me choose headlines, features and closings that fit the purpose and the audience — then announce them clearly.',
  ],
  invitation: 'Take a pin and start designing',
  mission:
    'Design Polly’s notices and announcements so the right readers understand them.',
  testLabel: 'Pin it on the board',
  skills: [
    {
      id: 'purpose-audience',
      label: 'Match purpose and audience',
      objective:
        'Tell whether a text informs, persuades, entertains or instructs, and choose formal or informal words to suit the audience.',
      mechanic:
        'Choose the headline, message and closing whose purpose and register fit the readers named in the brief.',
      evidence:
        'Selects lines that match the stated purpose and uses a register suited to children, parents or new pupils.',
    },
    {
      id: 'fact-opinion',
      label: 'Tell facts from opinions and use non-fiction features',
      objective:
        'Distinguish facts that can be checked from opinions, and use headings, captions and bullet points to organise information.',
      mechanic:
        'Pick the heading, fact, caption and bullet points for a non-fiction poster or leaflet.',
      evidence:
        'Chooses checkable facts over opinions and uses headings, captions and bullets correctly.',
    },
    {
      id: 'present-clearly',
      label: 'Present a spoken message clearly',
      objective:
        'Open and close a spoken announcement politely, order points with first, then and finally, and summarise the main message.',
      mechanic:
        'Build an announcement from an opening, a summary, ordered points and a closing.',
      evidence:
        'Orders spoken points, summarises the main message and opens and closes clearly.',
    },
  ],
  levels: [
    purpose(
      {
        id: 'noticeboard-studio-l1',
        stage: 2,
        name: 'Library doors open Saturday',
        story:
          '“A notice for Year 4,” squawks Polly. “Its job is to inform: the library is open on Saturday morning.”',
        task: 'Choose the headline, detail and closing that inform Year 4 clearly.',
        hints: [
          'To inform means to give facts: what, when and where.',
          'A story opening entertains, and “the best in the world” tries to persuade.',
          '“Library Open on Saturday”, the opening times, and “See you there!”',
        ],
        success:
          '“Clear facts, friendly closing,” says Polly. “Year 4 will know exactly when to come.”',
        support:
          'Inform gives facts. Persuade tries to change minds. Entertain tells a story or a joke.',
      },
      { form: 'notice' },
      { headline: 'persuade', detail: 'joke', closing: 'formal' },
      { headline: 'inform', detail: 'inform', closing: 'friendly' },
    ),
    fact(
      {
        id: 'noticeboard-studio-l2',
        stage: 3,
        name: 'Facts from the garden beds',
        story:
          '“A fact poster about the school garden,” says Polly. “Facts can be checked. Opinions are what someone thinks.”',
        task: 'Choose the heading, the fact and the photo caption for the poster.',
        hints: [
          'A fact can be checked: you can count the garden beds.',
          '“Prettiest” and “tastiest” are opinions — they say what someone thinks.',
          '“Garden Facts”, the six beds, and the caption about planting bean seeds.',
        ],
        success:
          '“Heading, fact and caption,” says Polly, pinning the poster straight. “Proper non-fiction.”',
        support:
          'If you can check it by counting, looking or measuring, it is a fact. Best, prettiest and tastiest signal opinions.',
      },
      { form: 'poster' },
      { heading: 'favourite', fact: 'opinion', caption: 'imagine' },
      { heading: 'facts', fact: 'fact', caption: 'caption' },
    ),
    present(
      {
        id: 'noticeboard-studio-l3',
        stage: 4,
        name: 'News about the book sale',
        story:
          '“Time to announce the book sale in assembly,” says Polly. “Open politely, order your points, and close with thanks.”',
        task: 'Choose the opening, the points in order, and the closing for the announcement.',
        hints: [
          'An opening greets the listeners and says what the news is about.',
          'First, then and finally keep points in order.',
          'Good morning opening, first–then–finally points, and a thank-you closing.',
        ],
        success:
          '“Good morning, clear points, thank you,” says Polly. “Assembly understood every word.”',
        support:
          'Spoken messages need signposts: an opening, ordered points, and a closing.',
      },
      { form: 'announcement' },
      { opening: 'closing', order: 'jumbled', closing: 'greeting' },
      { opening: 'opening', order: 'ordered', closing: 'closing' },
    ),
    purpose(
      {
        id: 'noticeboard-studio-l4',
        stage: 4,
        name: 'Bake sale for grown-ups',
        story:
          '“This notice must persuade parents to come to the bake sale,” says Polly. “Polite words for grown-up readers, please.”',
        task: 'Choose the persuasive headline, the polite invitation and the closing that asks parents to come.',
        hints: [
          'To persuade means to make people want to come: wonderful cakes!',
          'Parents need polite, formal words, not slang or baby talk.',
          'The wonderful-cakes headline, the delighted invitation, and “Please join us…”',
        ],
        success:
          '“Persuasive and polite,” says Polly. “The parents will be queueing for cake.”',
        support:
          'Register means how formal the words are. Match it to the audience: friendly for children, polite for parents.',
      },
      { form: 'notice' },
      { headline: 'inform', register: 'slang', closing: 'story' },
      { headline: 'persuade', register: 'polite', closing: 'action' },
    ),
    fact(
      {
        id: 'noticeboard-studio-l5',
        stage: 5,
        name: 'Pond life poster page',
        story:
          '“A non-fiction page about our pond,” says Polly. “Heading, bullet points, a fact and a caption — four features to choose.”',
        task: 'Choose the heading, bullet points, fact and photo caption for the pond poster.',
        hints: [
          'Bullet points are short facts in a list, not a story or opinions.',
          'A caption says what the photo shows.',
          '“Life in Our School Pond”, the frog and snail bullets, the frog-egg fact, and the frogspawn caption.',
        ],
        success:
          '“Four features, all doing their jobs,” says Polly. “A poster readers can scan quickly.”',
        support:
          'Non-fiction features help readers find information fast: headings, bullets and captions.',
      },
      { form: 'poster' },
      {
        heading: 'opinion',
        bullets: 'opinions',
        fact: 'opinion',
        caption: 'best',
      },
      {
        heading: 'heading',
        bullets: 'bullets',
        fact: 'fact',
        caption: 'caption',
      },
    ),
    present(
      {
        id: 'noticeboard-studio-l6',
        stage: 5,
        name: 'Swimming gala message, clearly',
        story:
          '“The gala has moved days,” says Polly. “Announce it clearly: open, summarise the main point, order the actions, close.”',
        task: 'Choose the opening, the summary, the ordered points and the closing.',
        hints: [
          'A summary gives the main point in one short sentence, not every detail.',
          'The main point is the move from Tuesday to Thursday, and why.',
          'Good-afternoon opening, the move summary, first–then–finally actions, thank-you closing.',
        ],
        success:
          '“Opened, summarised, ordered, closed,” says Polly. “Nobody will arrive on the wrong day.”',
        support:
          'Summarising means saying the main point briefly. Leave out tiny details like the colour of the door.',
      },
      { form: 'announcement' },
      {
        opening: 'detail',
        summary: 'everything',
        order: 'jumbled',
        closing: 'greeting',
      },
      {
        opening: 'opening',
        summary: 'summary',
        order: 'ordered',
        closing: 'closing',
      },
    ),
    fact(
      {
        id: 'noticeboard-studio-l7',
        stage: 6,
        name: 'Recycling leaflet boxes',
        story:
          '“A leaflet with a fact box and an ‘Our view’ box,” says Polly. “Facts in one, opinions in the other — do not mix them!”',
        task: 'Choose the heading, the fact for the fact box, the opinion for the view box, and the caption.',
        hints: [
          'Forty bags of paper can be counted and checked: that is a fact.',
          '“We think…” signals an opinion, so it belongs in the view box.',
          '“Recycling at Our School”, the forty-bags fact, the “we think” view, and the sorting caption.',
        ],
        success:
          '“Facts and views in their own boxes,” says Polly. “Honest leaflet design.”',
        support:
          'Opinions are allowed in non-fiction when they are labelled as a view, separate from facts.',
      },
      { form: 'leaflet' },
      { heading: 'story', fact: 'opinion', view: 'fact', caption: 'imagine' },
      { heading: 'heading', fact: 'fact', view: 'view', caption: 'caption' },
    ),
    {
      id: 'noticeboard-studio-l8',
      stage: 7,
      skill: 'purpose-audience',
      mode: 'finale-audiences',
      name: 'One fair, two audiences',
      story:
        '“The school fair needs an announcement,” squawks Polly. “Predict: can the same fair be announced in two completely different ways?”',
      task: 'Choose one audience — young children or parents and carers — then match the headline, message and closing to that same audience.',
      goal: { form: 'announcement' },
      start: {
        audience: 'parents',
        headline: 'children',
        register: 'parents',
        closing: 'children',
      },
      solution: {
        audience: 'children',
        headline: 'children',
        register: 'children',
        closing: 'children',
      },
      hints: [
        'Pick your audience first. Every line after that must suit the same readers.',
        'Children need short, exciting, friendly words. Parents need polite words and clear details.',
        'All four choices for young children works — and all four for parents works too.',
      ],
      success:
        '“Come and play!” cheers Polly. “An announcement young children will love.”',
      support:
        'Audience first, then match every line: headline, message and closing in the same register.',
    },
  ],
  reviews: [
    purpose(
      {
        id: 'noticeboard-studio-r1',
        stage: 4,
        name: 'How to borrow a book',
        story:
          '“Instructions for new pupils,” says Polly. “The purpose is to instruct: tell them how, step by step.”',
        task: 'Choose the instruction headline, the steps in order, and the helpful closing.',
        hints: [
          'Instructions often start with “How to…” and use numbered steps.',
          'Choose a book before you show your card and take it home.',
          '“How to Borrow a Book”, steps 1-2-3 in order, and “Please ask at the desk…”',
        ],
        success:
          '“New pupils could follow that,” says Polly, nodding her crest.',
        support:
          'To instruct means to tell someone how to do something, in order.',
      },
      { form: 'notice' },
      { headline: 'persuade', steps: 'jumbled', closing: 'formal' },
      { headline: 'instruct', steps: 'ordered', closing: 'helpful' },
    ),
    fact(
      {
        id: 'noticeboard-studio-r2',
        stage: 4,
        name: 'All about our apple tree',
        story:
          '“Another fact poster,” says Polly. “Heading, checkable fact, honest caption.”',
        task: 'Choose the heading, fact and photo caption for the apple tree poster.',
        hints: [
          'When the tree was planted can be checked. “Better than any others” cannot.',
          'A caption says who is in the photo and what they are doing.',
          '“Our Apple Tree”, the planted-ten-years-ago fact, and the picking-apples caption.',
        ],
        success: '“Facts on the board, opinions off it,” says Polly.',
        support:
          'Best and favourite are opinion words. Dates and numbers often signal facts.',
      },
      { form: 'poster' },
      { heading: 'favourite', fact: 'opinion', caption: 'best' },
      { heading: 'heading', fact: 'fact', caption: 'caption' },
    ),
    present(
      {
        id: 'noticeboard-studio-r3',
        stage: 4,
        name: 'Lost jumper announcement',
        story:
          '“A short announcement about a lost jumper,” says Polly. “Open, summarise, close — no long lists of buttons.”',
        task: 'Choose the opening, the summary and the closing.',
        hints: [
          'The opening says what the message is about.',
          'The summary is the main point: a blue jumper is in the office.',
          'Hello opening, the office summary, and a thank-you closing.',
        ],
        success:
          '“Short, clear and polite,” says Polly. “The jumper will be claimed by lunch.”',
        support:
          'A good summary keeps the main point and drops the tiny details.',
      },
      { form: 'announcement' },
      { opening: 'thanks', summary: 'everything', closing: 'greeting' },
      { opening: 'opening', summary: 'summary', closing: 'closing' },
    ),
  ],
  bonus: present(
    {
      id: 'noticeboard-studio-bonus',
      stage: 8,
      name: 'Rain moves sports day',
      story:
        '“Heavy rain! Sports day must move,” squawks Polly. “Our clearest announcement yet: open, summarise, order, close.”',
      task: 'Choose the opening, summary, ordered points and polite closing for the sports day announcement.',
      hints: [
        'Summarise the change in one sentence: Friday to Monday, because of rain.',
        'First tell your family, then check the board, finally bring trainers.',
        'Good-morning opening, the rain summary, ordered points, and the look-forward-to-it closing.',
      ],
      success:
        '“Every family will know,” says Polly, shaking rain from her crest. “A model announcement.”',
      support:
        'Combine everything: polite opening, brief summary, ordered points, polite closing.',
    },
    { form: 'announcement' },
    {
      opening: 'detail',
      summary: 'everything',
      order: 'jumbled',
      closing: 'rude',
    },
    {
      opening: 'opening',
      summary: 'summary',
      order: 'ordered',
      closing: 'closing',
    },
  ),
  badges: {
    finish: 'Noticeboard Finisher',
    bounceBack: 'Right Readers Star',
    secure: 'Chief Studio Announcer',
  },
  collectible: 'golden noticeboard pin',
  recap: [
    'Every text has a purpose: inform, persuade, entertain or instruct. Choose lines that fit that job.',
    'Facts can be checked; opinions say what someone thinks. Headings, captions and bullet points organise facts.',
    'Present clearly: polite opening, brief summary, points in order, polite closing — in words that suit the audience.',
  ],
  sceneNotes:
    'The notice is pinned line by line onto the cork board with coloured pins, and Polly the parrot announcer watches from her perch beside the studio posters.',
  controls: (level) => {
    const spec = SPECS[level.id];
    if (!spec) return [];
    return spec.controls.map((control) =>
      choice(control.key, control.label, control.options),
    );
  },
  evaluate: (level, setup) => {
    if (level.mode === 'design-notice') {
      const headline = String(setup.headline);
      const feature = String(setup.feature);
      if (!headline.startsWith(`${String(setup.purpose)}-`))
        return no('design-headline');
      if (!feature.startsWith(`${String(setup.purpose)}-`))
        return no('design-feature');
      if (
        !headline.endsWith(`-${String(setup.audience)}`) ||
        !feature.endsWith(`-${String(setup.audience)}`)
      )
        return no('design-audience');
      return yes;
    }
    if (level.mode === 'finale-audiences') {
      const audience = setup.audience;
      if (audience !== 'children' && audience !== 'parents')
        return no('finale-match');
      if (
        setup.headline !== audience ||
        setup.register !== audience ||
        setup.closing !== audience
      )
        return no('finale-match');
      return yes;
    }
    const spec = SPECS[level.id];
    if (!spec) return no('purpose-fit');
    for (const control of spec.controls)
      if (setup[control.key] !== level.solution[control.key])
        return no(control.error);
    return yes;
  },
  describe: (level, setup) =>
    `Your ${String(level.goal.form ?? 'notice')} reads: ${renderNoticeText(level, setup).split('\n').filter(Boolean).map(fullStop).join(' ')} Polly checks it suits its readers.`,
  misconceptions: {
    'purpose-fit':
      '“Check the job of this text,” squawks Polly. “Inform gives facts, persuade makes people want to come, instruct tells them how.”',
    'audience-register':
      '“Mind your register,” says Polly. “Polite, formal words for parents; friendly words for children.”',
    'fact-opinion':
      '“Is that a fact or an opinion?” asks Polly. “Facts can be checked. Best, prettiest and ‘we think’ are opinions.”',
    'text-feature':
      '“Use the feature properly,” says Polly. “Headings name the topic, captions say what the photo shows, bullets list short facts.”',
    'opening-line':
      '“Open politely and say what the news is about,” says Polly. “Save the thank-you for the end.”',
    'point-order':
      '“Order your points,” says Polly. “First, then and finally — in that order.”',
    'summary-point':
      '“Summarise the main point briefly,” says Polly. “One clear sentence, not every tiny detail.”',
    'closing-line':
      '“Close politely and clearly,” says Polly. “Thank the listeners or tell readers what to do next.”',
    'finale-match':
      '“Every line must suit the same audience,” squawks Polly. “Children’s words or parents’ words — do not mix them.”',
  },
  successLine: (level, setup) =>
    level.mode === 'finale-audiences' && setup.audience === 'parents'
      ? '“We look forward to welcoming you,” says Polly, in her politest voice. “An announcement for parents and carers.”'
      : level.success,
  compareEndings: {
    buttonLabel: 'Announce it to the other audience',
    prompt:
      'Predict first: how will the headline, message and closing change for the other audience? Then build that different announcement.',
    reflection:
      'Both announcements are about the same fair. What changed, and what stayed the same?',
    isDifferent: (first, second) => first.audience !== second.audience,
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      setup.audience === 'parents'
        ? 'For parents and carers · polite and detailed'
        : 'For young children · short, friendly and exciting',
  },
  design: {
    id: 'noticeboard-studio-design',
    stage: 7,
    skill: 'purpose-audience',
    mode: 'design-notice',
    name: 'Design your own notice',
    story:
      '“Design a notice for the garden open day,” says Polly. “Choose a purpose and an audience, then a headline and a feature that fit both.”',
    task: 'Choose a purpose and audience, then a headline and feature that match that purpose and those readers. Several notices work.',
    goal: { form: 'notice' },
    start: {
      purpose: 'inform',
      audience: 'children',
      headline: 'persuade-children',
      feature: 'instruct-children',
    },
    solution: {
      purpose: 'inform',
      audience: 'parents',
      headline: 'inform-parents',
      feature: 'inform-parents',
    },
    hints: [
      'Choose the purpose and audience first. The headline and feature must fit both.',
      'Informing parents needs clear times and bullet-point details. Persuading children needs excitement and a speech bubble.',
      'Inform parents with the times headline and bullet details — or persuade or instruct children with their matching lines.',
    ],
    success:
      '“Your own notice, fitted to its readers,” squawks Polly, pinning it in the centre of the board.',
    support:
      'Purpose plus audience is the brief. Headline and feature must both answer that brief.',
  },
  designMisconceptions: {
    'design-headline':
      '“Your headline does not match your purpose,” says Polly. “Informing, persuading and instructing headlines sound different.”',
    'design-feature':
      '“Your feature does not match your purpose,” says Polly. “Bullets inform, speech bubbles persuade, numbered steps instruct.”',
    'design-audience':
      '“Your lines do not suit your audience,” says Polly. “Check whether they were written for children or for parents.”',
  },
};
