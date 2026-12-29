// Copy for the About page. Keep it to what Studytomy aims to do and how it works today:
// no student counts, ratings, rankings or endorsements that the business can't back up.

export const about = {
  title: 'About Studytomy | Our vision and objectives',
  description:
    'Learn how Studytomy combines self-paced lessons, hands-on activities and AI study help for school students in Sri Lanka.',
  intro:
    'Studytomy helps school students in Sri Lanka explore a topic, check their understanding and practise at their own pace.',
  vision:
    'We want every student to have a dependable place to learn at their own pace, with clear lessons, honest feedback and a fair chance to try again until an idea makes sense. We want families and teachers to see real progress, while learners stay in control of who can see their records.',
  mission:
    'We build self-paced lessons, practice questions and hands-on activities for Maths, English and Science, starting with Sri Lankan school subjects. Educators choose the syllabus and review the materials. AI tools help students work through lessons.',
} as const;

export const objectives = [
  {
    title: 'Learn at your own pace',
    description: 'Open a lesson when it suits you, follow a worked example and come back to it as often as you need.',
  },
  {
    title: 'Practise and check your understanding',
    description: 'Try a question on your own, compare your answer with the explanation, then try a different question if the idea hasn’t clicked yet.',
  },
  {
    title: 'Learn by doing',
    description: 'Try a Playground activity or a virtual lab demo to see what happens when you change one thing at a time.',
  },
  {
    title: 'Teach from reviewed materials',
    description: 'Educators choose the syllabus edition, review the teaching materials and decide what counts as evidence of learning.',
  },
  {
    title: 'Use AI help carefully',
    description: 'On a paid plan, students can ask the AI assistant to explain a lesson in different words, then check its answer against the lesson or with a teacher.',
  },
  {
    title: 'Report progress honestly',
    description: 'Show students which activities they have completed and what they can work on next. A completion record does not predict an exam result.',
  },
] as const;
