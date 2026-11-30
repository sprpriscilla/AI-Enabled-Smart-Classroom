import { createFileRoute } from '@tanstack/react-router';
import { LandingPage } from '@/components/classroom/landing';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/')({
  head: () => pageHead(
    'Smart Classroom.AI | A next step for every learner',
    'Adaptive assessments, topic-wise learning insights, and personalised practice for teachers and students.',
  ),
  component: LandingPage,
});
