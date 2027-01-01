/**
 * Places Tomy visits on the browsing pages, and what he says there.
 * Pages mark each place with `data-tomy-stop="<id>"`. Every line is short
 * enough for a small speech bubble, and every bubble has one way to go on.
 */
export const stops = {
  search: {
    lines: [
      'Looking for something? Type any topic here, like “angles” or “magnets”.',
      'I know a secret: press / and you can search straight away!',
      'Type a topic here and I’ll find games and questions for it.',
    ],
    action: 'Search',
  },
  surprise: {
    lines: [
      'Can’t choose? Surprise me picks a game for you!',
      'Feeling lucky? Let the dice choose your next game.',
    ],
    action: 'Surprise me',
  },
  topics: {
    lines: [
      'Tap a topic to see everything about it.',
      'Fractions, plants, light… pick one and off we go!',
    ],
    action: 'Pick a topic',
  },
  years: {
    lines: [
      'Tap your year and I’ll line up games just for you.',
      'Which year are you in? Pick it here.',
    ],
    action: 'Pick my year',
  },
  'all-games': {
    lines: ['Every single game lives behind this link. Every one!'],
    action: 'See all games',
  },
  featured: {
    lines: [
      'Psst! This game is the star of the show. Fancy a go?',
      'This one’s a favourite of mine. Want to play?',
    ],
    action: 'Play now',
  },
  reel: {
    lines: [
      'Tap a picture to swap the big game.',
      'More games here. Each one has its own story!',
    ],
    action: 'Have a look',
  },
  'new-games': {
    lines: [
      'Fresh games, just added. Still warm!',
      'These are the newest games. Be one of the first to play!',
    ],
    action: 'See them all',
  },
  daily: {
    lines: [
      'Five new questions every day. Can you get all five?',
      'Got five minutes? Try today’s daily challenge.',
    ],
    action: 'Today’s five',
  },
  mix: {
    lines: ['Mix two topics into one practice. A bit like a smoothie!'],
    action: 'Mix two topics',
  },
  subjects: {
    lines: [
      'Maths, science or English? Pick your favourite.',
      'Choose a subject to see all its games and questions.',
    ],
    action: 'Choose a subject',
  },
  progress: {
    lines: [
      'Your stars and finished games are saved here.',
      'Want to see how far you’ve come? It’s all in My progress.',
    ],
    action: 'My progress',
  },
} as const satisfies Record<
  string,
  { lines: readonly string[]; action: string }
>;

export type StopId = keyof typeof stops;

export function isStop(id: string | undefined): id is StopId {
  return !!id && Object.hasOwn(stops, id);
}

/** A line for this stop, not the one said last time where there's a choice. */
export function stopLine(id: StopId, last?: string, random = Math.random) {
  const lines: readonly string[] = stops[id].lines;
  const pool = lines.length > 1 ? lines.filter((l) => l !== last) : lines;
  return pool[Math.floor(random() * pool.length)];
}
