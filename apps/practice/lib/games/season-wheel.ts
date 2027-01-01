import { levelsFor, pickOptions } from './level';
import { choice, no, range, yes, type GameDefinition } from './types';
import { mid } from './words';

export const SEASONS: Readonly<
  Record<string, { label: string; colour: string }>
> = {
  spring: { label: 'Spring', colour: '#8fce6e' },
  summer: { label: 'Summer', colour: '#f6c945' },
  autumn: { label: 'Autumn', colour: '#e08a3c' },
  winter: { label: 'Winter', colour: '#bcd9ea' },
};

const MONTHS: Readonly<Record<string, string>> = {
  january: 'January',
  march: 'March',
  april: 'April',
  june: 'June',
  july: 'July',
  september: 'September',
  october: 'October',
  december: 'December',
};

const SIGNS: Readonly<Record<string, string>> = {
  'blossom-lambs': 'Blossom opens and lambs are born',
  'leaves-fall': 'Leaves turn orange and fall',
  'frost-bare': 'Frost sparkles and trees are bare',
  'long-warm': 'Long, warm days and green trees',
  'snow-every-day': 'Snow falls every single day',
  'new-leaves': 'New leaves unfurl and birds build nests',
  'harvest-fruit': 'Apples ripen and leaves begin to turn',
};

const SUN_PATHS: Readonly<Record<string, string>> = {
  low: 'Low arc — Sun stays low in the sky',
  'medium-low': 'Medium-low arc',
  medium: 'Medium arc',
  high: 'High arc — Sun climbs high in the sky',
  'never-rises': 'The Sun never rises at all',
};

export const COATS: Readonly<Record<string, string>> = {
  'brown-thin': 'Brown, thinner coat',
  'white-thick': 'White, thick coat',
  patchy: 'Patchy, changing coat',
  'patchy-white': 'Coat turning white in patches',
};

export const SYMBOLS: Readonly<Record<string, string>> = {
  sunny: 'Sunny',
  rainy: 'Rainy',
  cloudy: 'Cloudy',
  snowy: 'Snowy',
  windy: 'Windy',
};

export const CLOTHING: Readonly<Record<string, string>> = {
  'waterproof-boots': 'Waterproof coat and boots',
  'hat-shorts': 'Sun hat and shorts',
  'thick-coat': 'Thick coat, hat and gloves',
  'jumper-trousers': 'Jumper and trousers',
};

const pick = (names: Readonly<Record<string, string>>, list: unknown) =>
  pickOptions(names, String(list).split(','));
const seasonOptions = () =>
  Object.fromEntries(
    Object.entries(SEASONS).map(([key, info]) => [key, info.label]),
  );

export const seasonLabel = (key: unknown): string =>
  SEASONS[String(key)]?.label ?? 'a season';

const seasons = levelsFor('seasons', 'seasons');
const daylight = levelsFor('daylight', 'daylight');
const record = levelsFor('record', 'record');

export const seasonWheel: GameDefinition = {
  id: 'season-wheel',
  title: 'The Season Wheel',
  genre: 'Seasons and weather simulation',
  setting:
    'A great turning wheel with four season quarters, a Sun arc and a weather diary.',
  role: 'Season keeper',
  guide: {
    name: 'Alba',
    description: 'an arctic fox whose coat changes with the seasons',
  },
  intro: [
    'Hello, I’m Alba the arctic fox. My coat is white in winter and brown in summer — it changes with the seasons!',
    'In many places in the northern part of the world, the year turns through spring, summer, autumn and winter. Seasons are different in other parts of the world.',
    'Turn my season wheel, follow the Sun’s path, and record the weather in our diary.',
  ],
  mission: 'Turn the wheel through a whole year of seasons.',
  testLabel: 'Turn the wheel',
  skills: [
    {
      id: 'seasons',
      label: 'Spot the signs of each season',
      objective:
        'Match signs such as blossom, falling leaves and frost to spring, summer, autumn and winter in many northern places.',
      mechanic:
        'Set the wheel to a season and month, then choose the sign that belongs to it.',
      evidence: 'Season, month and sign all match.',
    },
    {
      id: 'daylight',
      label: 'Follow day length and the Sun',
      objective:
        'Describe how day length and the Sun’s path change through the year, and how animals such as Alba respond.',
      mechanic:
        'Set the Sun’s arc and the length of the day, then choose Alba’s coat for the season.',
      evidence: 'Sun path, day length in hours and coat all fit the season.',
    },
    {
      id: 'record',
      label: 'Record weather and choose wisely',
      objective:
        'Record weather with symbols and temperature in degrees Celsius, and choose clothing from the evidence.',
      mechanic:
        'Fill in the weather diary with a symbol and temperature, then dress for the day.',
      evidence:
        'Diary symbol and temperature match the day, and clothing suits the weather.',
    },
  ],
  levels: [
    seasons(
      {
        id: 'sw-tutorial',
        stage: 2,
        name: 'Blossom and lambs',
        story:
          'I’m Alba. In many northern places, blossom is opening and lambs are being born. Turn the wheel to this season.',
        task: 'Set the season, a month in that season, and the sign that belongs to it.',
        hints: [
          'Blossom and baby animals are signs of new growth.',
          'This season comes after winter and before summer.',
          'Spring, in March, with blossom and lambs.',
        ],
        success:
          'Spring! Blossom opens, lambs are born, and my coat starts to change.',
        support:
          'Think of the year as a wheel: winter, spring, summer, autumn, and round again.',
      },
      {
        signs: 'blossom-lambs,leaves-fall,frost-bare,long-warm',
        months: 'march,june,september,december',
      },
      { season: 'winter', month: 'december', sign: 'frost-bare' },
      { season: 'spring', month: 'march', sign: 'blossom-lambs' },
    ),
    daylight(
      {
        id: 'sw-guided',
        stage: 3,
        name: 'Long summer days',
        story:
          'It is June in many northern places. The Sun climbs high and the day lasts about 16 hours. My coat is brown and thinner now.',
        task: 'Set the Sun’s path, the length of the day in hours, and my coat.',
        hints: [
          'In summer the Sun climbs high in the sky.',
          'Summer days are the longest of the year — about 16 hours here.',
          'High arc, 16 hours, and a brown, thinner coat.',
        ],
        success:
          'Long, bright days! The high Sun gives us about 16 hours of daylight.',
        support: 'Think of bedtime in summer — it is still light outside.',
      },
      { coats: 'brown-thin,white-thick,patchy' },
      { sunPath: 'low', dayLength: 8, coat: 'white-thick' },
      { sunPath: 'high', dayLength: 16, coat: 'brown-thin' },
    ),
    record(
      {
        id: 'sw-rainy-diary',
        stage: 4,
        name: 'Rainy day diary',
        story:
          'Today’s weather diary: rain is falling and the thermometer shows 10 °C. Record the day and dress me for a walk.',
        task: 'Choose the weather symbol, the temperature, and clothing for this day.',
        hints: [
          'Rain needs a rainy symbol in the diary.',
          'The thermometer shows 10 °C.',
          'A waterproof coat and boots keep the rain out.',
        ],
        success:
          'Diary complete: rainy, 10 °C, and waterproofs on. Splish, splash!',
        support:
          'Weather symbols are picture clues. A cloud with drops means rain.',
      },
      {
        symbols: 'rainy,sunny,snowy,windy',
        tempMin: 0,
        tempMax: 30,
        thirdKind: 'clothing',
        clothing: 'waterproof-boots,hat-shorts,thick-coat,jumper-trousers',
      },
      { symbol: 'sunny', temperature: 25, third: 'hat-shorts' },
      { symbol: 'rainy', temperature: 10, third: 'waterproof-boots' },
    ),
    seasons(
      {
        id: 'sw-autumn',
        stage: 4,
        name: 'Leaves tumble down',
        story:
          'Leaves are turning orange and falling, and apples are ripe. In many northern places this happens in September. Turn the wheel.',
        task: 'Set the season, a month in that season, and the sign that belongs to it.',
        hints: [
          'Falling leaves are a sign of the season after summer.',
          'September is in this season in many northern places.',
          'Autumn, in September, with leaves falling.',
        ],
        success:
          'Autumn! Leaves tumble down and my coat grows thicker for the cold ahead.',
        support: 'Crunchy leaves underfoot mean autumn is here.',
      },
      {
        signs: 'leaves-fall,blossom-lambs,frost-bare,long-warm',
        months: 'september,march,june,december',
      },
      { season: 'spring', month: 'march', sign: 'blossom-lambs' },
      { season: 'autumn', month: 'september', sign: 'leaves-fall' },
    ),
    daylight(
      {
        id: 'sw-winter-days',
        stage: 4,
        name: 'Short winter days',
        story:
          'It is December in many northern places. The Sun stays low and the day lasts about 8 hours. My coat is white and thick, to hide in snow and keep me warm.',
        task: 'Set the Sun’s path, the length of the day in hours, and my coat.',
        hints: [
          'In winter the Sun stays low in the sky.',
          'Winter days are the shortest — about 8 hours here.',
          'Low arc, 8 hours, and a white, thick coat.',
        ],
        success:
          'Short, cold days and long nights. My white coat hides me in the snow.',
        support:
          'Think of coming home from school in winter — it is already getting dark.',
      },
      { coats: 'white-thick,brown-thin,patchy' },
      { sunPath: 'high', dayLength: 16, coat: 'brown-thin' },
      { sunPath: 'low', dayLength: 8, coat: 'white-thick' },
    ),
    seasons(
      {
        id: 'sw-winter',
        stage: 5,
        name: 'Frost and bare branches',
        story:
          'Frost sparkles on the grass and the trees are bare. It is December in many northern places. Turn the wheel — and remember, it does not snow every day!',
        task: 'Set the season, a month in that season, and the sign that truly belongs to it.',
        hints: [
          'Frost and bare trees come in the coldest season.',
          'December is in this season in many northern places.',
          'Winter, in December, with frost and bare trees. Snow does not fall every day.',
        ],
        success:
          'Winter! Frost, bare branches and short days — and sometimes snow, but not every day.',
        support:
          'A whole season is a pattern over many weeks, not just one day’s weather.',
      },
      {
        signs: 'frost-bare,snow-every-day,blossom-lambs,long-warm',
        months: 'december,march,june,september',
      },
      { season: 'summer', month: 'june', sign: 'snow-every-day' },
      { season: 'winter', month: 'december', sign: 'frost-bare' },
    ),
    record(
      {
        id: 'sw-snowy-spring',
        stage: 6,
        name: 'Snow in springtime',
        story:
          'Our diary for April shows a surprise: snow fell today and the thermometer shows 0 °C. Blossom was opening last week. Record the day, then say which season it still is.',
        task: 'Choose the weather symbol, the temperature, and the season this April day belongs to.',
        hints: [
          'The diary records today’s weather: snow and 0 °C.',
          'One snowy day does not change the season.',
          'Snowy, 0 °C, and it is still spring.',
        ],
        success:
          'Exactly! One snowy day is weather. The season is still spring, with blossom on the trees.',
        support:
          'Weather is what happens today. A season is the pattern over many weeks.',
      },
      {
        symbols: 'snowy,sunny,rainy,cloudy',
        tempMin: -5,
        tempMax: 25,
        thirdKind: 'season',
      },
      { symbol: 'sunny', temperature: 20, third: 'winter' },
      { symbol: 'snowy', temperature: 0, third: 'spring' },
    ),
    daylight(
      {
        id: 'sw-final',
        stage: 7,
        name: 'March on the wheel',
        story:
          'Our diary chart for March shows day and night are about the same length — about 12 hours of daylight. The Sun follows a medium arc and my coat is patchy as it changes.',
        task: 'Set the Sun’s path, the length of the day in hours, and my coat for March.',
        hints: [
          'March days are neither the longest nor the shortest.',
          'Day and night are about the same: 12 hours of daylight.',
          'Medium arc, 12 hours, and a patchy, changing coat.',
        ],
        success:
          'Spring is here! Medium Sun, about 12 hours of daylight, and my coat is changing. You know the whole wheel!',
        support:
          'Compare June’s 16 hours and December’s 8 hours. March sits in between.',
      },
      { coats: 'patchy,white-thick,brown-thin' },
      { sunPath: 'high', dayLength: 16, coat: 'brown-thin' },
      { sunPath: 'medium', dayLength: 12, coat: 'patchy' },
    ),
  ],
  reviews: [
    seasons(
      {
        id: 'sw-seasons-review',
        stage: 4,
        name: 'Ice cream weather',
        story:
          'The days are long and warm and the trees are green. It is June in many northern places. Turn the wheel.',
        task: 'Set the season, a month in that season, and the sign that belongs to it.',
        hints: [
          'Long, warm days come in the warmest season.',
          'June is in this season in many northern places.',
          'Summer, in June, with long, warm days.',
        ],
        success: 'Summer! Long, warm days and my brown, thinner coat.',
        support: 'Ice cream weather means summer is here.',
      },
      {
        signs: 'long-warm,leaves-fall,frost-bare,blossom-lambs',
        months: 'june,march,september,december',
      },
      { season: 'autumn', month: 'september', sign: 'leaves-fall' },
      { season: 'summer', month: 'june', sign: 'long-warm' },
    ),
    daylight(
      {
        id: 'sw-daylight-review',
        stage: 4,
        name: 'October evenings',
        story:
          'Our diary chart for October shows about 10 hours of daylight. The Sun follows a medium-low arc and my coat is turning white in patches.',
        task: 'Set the Sun’s path, the length of the day in hours, and my coat for October.',
        hints: [
          'October days are getting shorter after summer.',
          'The chart shows about 10 hours of daylight.',
          'Medium-low arc, 10 hours, and a coat turning white.',
        ],
        success:
          'Autumn evenings draw in. My coat is turning white, ready for winter.',
        support:
          'October sits between September and December, and the days keep shrinking.',
      },
      { coats: 'patchy-white,brown-thin,white-thick' },
      { sunPath: 'high', dayLength: 16, coat: 'brown-thin' },
      { sunPath: 'medium-low', dayLength: 10, coat: 'patchy-white' },
    ),
    record(
      {
        id: 'sw-record-review',
        stage: 4,
        name: 'Sunny day diary',
        story:
          'Today’s weather diary: the Sun is shining and the thermometer shows 25 °C. Record the day and dress me for a walk.',
        task: 'Choose the weather symbol, the temperature, and clothing for this day.',
        hints: [
          'Sunshine needs a sunny symbol in the diary.',
          'The thermometer shows 25 °C, which is warm.',
          'A sun hat and shorts suit a warm, sunny day.',
        ],
        success: 'Diary complete: sunny, 25 °C, and sun hat on. What a day!',
        support: 'Warm sunshine calls for light clothing and a hat.',
      },
      {
        symbols: 'sunny,rainy,snowy,cloudy',
        tempMin: 0,
        tempMax: 30,
        thirdKind: 'clothing',
        clothing: 'hat-shorts,waterproof-boots,thick-coat,jumper-trousers',
      },
      { symbol: 'rainy', temperature: 10, third: 'waterproof-boots' },
      { symbol: 'sunny', temperature: 25, third: 'hat-shorts' },
    ),
  ],
  bonus: seasons(
    {
      id: 'sw-bonus',
      stage: 8,
      name: 'New leaves and nests',
      story:
        'New leaves are unfurling and birds are building nests. It is April in many northern places. Turn the wheel one more time.',
      task: 'Set the season, a month in that season, and the sign that belongs to it.',
      hints: [
        'New leaves and nesting birds are signs of spring.',
        'April is a spring month in many northern places.',
        'Spring, in April, with new leaves and nests.',
      ],
      success:
        'Spring again! The wheel has turned through a whole year. Well done, season keeper!',
      support:
        'After winter, the wheel always turns to spring in these places.',
    },
    {
      signs: 'new-leaves,harvest-fruit,frost-bare,long-warm',
      months: 'april,july,october,january',
    },
    { season: 'autumn', month: 'october', sign: 'harvest-fruit' },
    { season: 'spring', month: 'april', sign: 'new-leaves' },
  ),
  misconceptions: {
    'wrong-season':
      'That season does not match the signs. Think about where we are on the wheel: spring, summer, autumn, winter.',
    'wrong-month':
      'That month belongs to a different season in many northern places. Check the wheel again.',
    'wrong-sign':
      'That sign belongs to a different season. Look for blossom, falling leaves, frost or long warm days.',
    'winter-always-snow':
      'Winter does not mean snow every day. Many winter days are frosty, rainy or just cold and bare.',
    'wrong-sun-path':
      'The Sun’s path changes through the year: high in summer, low in winter, and in between in spring and autumn.',
    'day-length-same':
      'Day length is not the same all year. Summer days are long and winter days are short in many northern places.',
    'wrong-day-length':
      'Count the daylight hours on the chart again. Longest in summer, shortest in winter.',
    'wrong-coat':
      'My coat changes with the season: white and thick in winter, brown and thinner in summer, patchy in between.',
    'wrong-symbol':
      'That symbol does not match today’s weather. Diary symbols are picture clues for sun, rain, cloud or snow.',
    'wrong-temperature':
      'Read the thermometer again and record the temperature in degrees Celsius.',
    'wrong-clothing':
      'That clothing does not suit today’s weather. Dress for the symbol and temperature in the diary.',
    'one-day-not-season':
      'One day’s weather does not make a season. A season is the pattern over many weeks, so an April snow day is still spring.',
  },
  badges: {
    finish: 'Season Keeper',
    bounceBack: 'Second-turn Star',
    secure: 'Weather Expert',
  },
  collectible: 'golden leaf',
  recap: [
    'In many northern places the year turns through spring, summer, autumn and winter, each with its own signs. Seasons differ in other parts of the world.',
    'Days are longest in summer when the Sun climbs high, and shortest in winter when the Sun stays low.',
    'Weather is what happens today; a season is the pattern over many weeks. One snowy day does not make it winter.',
  ],
  sceneNotes:
    'A big wheel shows four labelled season quarters with the chosen season highlighted, a Sun arc whose height matches the setup, Alba with a coat colour that changes by season, and weather diary symbols.',
  controls: (level) => {
    if (level.mode === 'seasons')
      return [
        choice('season', 'Season', seasonOptions()),
        choice('month', 'Month', pick(MONTHS, level.goal.months)),
        choice('sign', 'Sign of the season', pick(SIGNS, level.goal.signs)),
      ];
    if (level.mode === 'daylight')
      return [
        choice('sunPath', 'Sun’s path', SUN_PATHS),
        range('dayLength', 'Daylight each day', 6, 18, 2, ' hours'),
        choice('coat', 'Alba’s coat', pick(COATS, level.goal.coats)),
      ];
    return [
      choice('symbol', 'Weather symbol', pick(SYMBOLS, level.goal.symbols)),
      range(
        'temperature',
        'Temperature',
        Number(level.goal.tempMin),
        Number(level.goal.tempMax),
        5,
        ' °C',
      ),
      level.goal.thirdKind === 'season'
        ? choice('third', 'Season', seasonOptions())
        : choice('third', 'Clothing', pick(CLOTHING, level.goal.clothing)),
    ];
  },
  evaluate: (level, setup) => {
    const solution = level.solution;
    if (level.mode === 'seasons') {
      if (setup.season !== solution.season) return no('wrong-season');
      if (setup.month !== solution.month) return no('wrong-month');
      if (setup.sign === 'snow-every-day') return no('winter-always-snow');
      return setup.sign === solution.sign ? yes : no('wrong-sign');
    }
    if (level.mode === 'daylight') {
      if (setup.sunPath !== solution.sunPath) return no('wrong-sun-path');
      if (setup.dayLength !== solution.dayLength)
        return no(
          Number(setup.dayLength) === 12 && Number(solution.dayLength) !== 12
            ? 'day-length-same'
            : 'wrong-day-length',
        );
      return setup.coat === solution.coat ? yes : no('wrong-coat');
    }
    if (setup.symbol !== solution.symbol) return no('wrong-symbol');
    if (setup.temperature !== solution.temperature)
      return no('wrong-temperature');
    if (setup.third !== solution.third)
      return no(
        level.goal.thirdKind === 'season'
          ? 'one-day-not-season'
          : 'wrong-clothing',
      );
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'seasons')
      return `The wheel is set to ${seasonLabel(setup.season).toLowerCase()} in ${MONTHS[String(setup.month)] ?? 'a month'}, with this sign: ${SIGNS[String(setup.sign)]?.toLowerCase() ?? 'a seasonal sign'}.`;
    if (level.mode === 'daylight')
      return `${setup.sunPath === 'never-rises' ? 'The Sun never rises at all' : `The Sun follows a ${mid(SUN_PATHS[String(setup.sunPath)] ?? 'path').replace(/ — .*/, '')}`}, daylight lasts about ${setup.dayLength} hours, and Alba wears a ${COATS[String(setup.coat)]?.toLowerCase() ?? 'coat'}.`;
    const third =
      level.goal.thirdKind === 'season'
        ? `the season chosen is ${seasonLabel(setup.third).toLowerCase()}`
        : `clothing chosen is ${CLOTHING[String(setup.third)]?.toLowerCase() ?? 'clothing'}`;
    return `The weather diary shows ${SYMBOLS[String(setup.symbol)]?.toLowerCase() ?? 'weather'} at ${setup.temperature} degrees Celsius, and ${third}.`;
  },
};
