export const subjects = [
  { name: 'Maths', sample: 'Compare fractions using equal parts of a whole.' },
  { name: 'English', sample: 'Use a character’s actions to describe their personality.' },
  { name: 'Science', sample: 'Explain an observation using evidence.' },
] as const;

export const curricula = [
  { name: 'Sri Lankan school subjects', channel: 'Portal', subjects: ['Maths', 'English', 'Science'] },
  { name: 'Australian Curriculum', channel: 'Tutoring', subjects: ['Maths', 'English', 'Science'] },
  {
    name: 'SACE & VCE',
    channel: 'Tutoring',
    subjects: ['Maths', 'English', 'Biology', 'Chemistry', 'Physics'],
  },
  { name: 'NAPLAN preparation', channel: 'Tutoring', subjects: ['Numeracy', 'Reading', 'Writing'] },
  {
    name: 'Cambridge & Edexcel',
    channel: 'Tutoring',
    subjects: ['Maths', 'English', 'Biology', 'Chemistry', 'Physics'],
  },
  { name: 'International Baccalaureate', channel: 'Tutoring', subjects: ['Maths', 'English', 'Science'] },
] as const;

export const plans = [
  {
    name: 'Free',
    price: '0',
    detail: 'Sign in to browse course descriptions. Lessons and quizzes require an upgrade.',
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
      'Everything in Pro with 3,000 AI credits in total each month. Virtual Labs need a separate access grant once published.',
  },
];

export const faq = [
  [
    'What is Studytomy Portal?',
    'It’s a study space for school students. Pick a course, work through the chapters and practise with quizzes.',
  ],
  [
    'How does online learning work?',
    'Open a lesson in your course, read the worked example and try a question. Return to the lesson if you want to check a step.',
  ],
  [
    'Which curriculums do you support?',
    'The Portal focuses on Sri Lankan school subjects. Our separate tutoring service supports Australian and international programmes. Ask us about your year level and exam board.',
  ],
  [
    'Which subjects can I study?',
    'Explore Maths, English and Science in the Portal. For tutoring, tell us your subject and level so we can check tutor availability.',
  ],
  [
    'Can I study on my own?',
    'Yes. You choose when to open a lesson and how often to review it. Live tutoring is optional.',
  ],
  [
    'Where can I see my progress?',
    'Sign in and open Progress to see your course activity. Completing an activity records the work you’ve done, without predicting an exam result.',
  ],
  [
    'Can I work with a tutor?',
    'Yes. Book a free trial to discuss one-to-one or group lessons. Tutoring is arranged separately from Portal plans.',
  ],
  [
    'How do I open the Portal?',
    'Choose Explore Studytomy Portal, then sign in with your existing account or create one.',
  ],
  [
    'Do I need an account?',
    'You can try the interactive previews and the sample lesson here without signing in. Create a free account to see the course catalogue. Paid access is required to study the courses.',
  ],
  [
    'How much does Studytomy cost?',
    'Browsing is free. Pro costs LKR 7,000 per month and Pro Plus costs LKR 12,000 per month. Contact us to arrange an upgrade or ask about tutoring fees.',
  ],
  [
    'Can I learn on my phone?',
    'Yes. Open the site in your mobile browser. You may prefer a larger screen for longer activities.',
  ],
  [
    'How is student information protected?',
    'The Portal requires sign-in for personal progress. This sample runs in your browser and does not save your answers to an account. Read our privacy policy for details about the public website.',
  ],
  [
    'How can parents contact Studytomy?',
    'Use the contact form or WhatsApp to ask about a subject, course access or a tutoring trial.',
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
