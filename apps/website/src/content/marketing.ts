export const subjects = [
  { name: 'English', sample: 'Use a character’s actions to describe their personality.', trackingId: 'subject-1' },
  { name: 'Mathematics', sample: 'Compare fractions using equal parts of a whole.', trackingId: 'subject-0' },
  { name: 'Science', sample: 'Predict what happens to a floating egg as you add salt to water.', trackingId: 'subject-2' },
  { name: 'Biology', sample: 'Explore how chloroplasts help plants use sunlight to make food.', trackingId: 'subject-3' },
  { name: 'Physics', sample: 'See how the mass and speed of a cart affect its momentum.', trackingId: 'subject-4' },
  { name: 'Chemistry', sample: 'Discover how sodium and chloride ions attract each other to form salt.', trackingId: 'subject-5' },
] as const;

export type SubjectName = (typeof subjects)[number]['name'];
export const subjectList = new Intl.ListFormat('en-GB').format(subjects.map(({ name }) => name));

export const curriculum = 'Sample subjects';

export const plans = [
  {
    name: 'Free',
    price: '0',
    detail: 'Browse course descriptions for free. Upgrade to open paid lessons and quizzes. The Free plan does not include AI help.',
  },
  {
    name: 'Pro',
    price: '7,000',
    detail:
      'Study lessons, take quizzes and get 1,000 AI credits each month. Playground access is included when activities are published.',
  },
  {
    name: 'Pro Plus',
    price: '12,000',
    detail:
      'Includes all Pro features and a total of 3,000 AI credits each month. You need separate permission to use published Virtual Labs.',
  },
];

export const faq = [
  [
    'What is Studytomy Portal?',
    'Studytomy Portal is an online learning space for school students. Work through lessons, explore examples and check your understanding with quizzes. Paid plans include AI study help. Pro Plus learners also need separate permission to use published Virtual Labs.',
  ],
  [
    'How does online learning work?',
    'Browse courses for your curriculum, grade and subject. With a paid plan, open a lesson, follow a worked example and try a question. You can track your progress and complete any assignments in your course.',
  ],
  [
    'Which curricula do you support?',
    'Studytomy offers courses for the Sri Lankan National Curriculum, Pearson Edexcel and Cambridge International. Available courses vary by grade and curriculum.',
  ],
  [
    'Which subjects can I study?',
    `You can study ${subjectList}. Browse the Portal to see which subjects are available for your grade and curriculum.`,
  ],
  [
    'Can I study on my own?',
    'Yes. Study at your own pace and revisit difficult topics. The number of attempts you can make depends on the activity. If your plan includes AI support, you can ask the study assistant to explain a step.',
  ],
  [
    'Where can I see my progress?',
    'Sign in and go to your progress page to see which activities you’ve completed in each course.',
  ],
  [
    'How does AI help me learn?',
    'On a paid plan, ask the AI assistant to explain a lesson in different words. Check its answer against the lesson or with a teacher. Pro includes 1,000 AI credits each month and Pro Plus includes 3,000.',
  ],
  [
    'How do I open the Portal?',
    'Select “Explore Studytomy Portal” on the homepage, then sign in or create an account.',
  ],
  [
    'Do I need an account?',
    'You can try every demo and the sample lesson on this page without signing in. Create a free account to see the course catalogue. If a course shows “Upgrade to start learning”, you’ll need a paid plan to open its lessons.',
  ],
  [
    'How much does Studytomy cost?',
    'Browsing is free. Pro costs LKR 7,000 per month and Pro Plus costs LKR 12,000 per month. Contact us to arrange an upgrade.',
  ],
  [
    'Can I learn on my phone?',
    'Yes. Open the site in your mobile browser. You may prefer a larger screen for longer activities.',
  ],
  [
    'How is student information protected?',
    'The Portal requires sign-in for personal progress. The demos on this page run in your browser and don’t save your answers. Read our privacy policy for details about the public website.',
  ],
  [
    'How can parents contact Studytomy?',
    'Email info@studytomy.com or use the WhatsApp link on our contact page to ask about subjects or course access.',
  ],
] as const;

export const journey = [
  ['Choose', 'Find a subject and open a chapter.'],
  ['Learn', 'Read the idea and follow an example.'],
  ['Practise', 'Try a question on your own.'],
  ['Check', 'Compare your answer with the explanation.'],
  ['Review', 'Look back at completed activities.'],
  ['Continue', 'Revisit a tricky idea or start the next lesson.'],
] as const;
