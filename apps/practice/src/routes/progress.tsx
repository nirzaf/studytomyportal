import { createFileRoute } from '@tanstack/react-router';
import { LearnerHome } from '@/components/LearnerHome';
import { loadHomeTopics } from '@/src/server/home-topics.functions';
import { seo } from '@/lib/seo/metadata';

export const Route = createFileRoute('/progress')({
  head: () =>
    seo({
      title: 'Mastery & Progress – Year 5 Maths | Studytomy',
      description:
        'Sign in to track your Year 5 Maths and Science mastery progress on Studytomy.',
      path: '/progress',
      noindex: true,
      nofollow: true,
    }),
  loader: () => loadHomeTopics(),
  component: function ProgressPage() {
    return <LearnerHome topics={Route.useLoaderData()} />;
  },
});
