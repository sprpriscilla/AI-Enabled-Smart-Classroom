import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/components/classroom/auth';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/auth')({
  validateSearch: (search: Record<string, unknown>): { reset?: boolean } => search['reset'] === '1' ? { reset: true } : {},
  head: () => pageHead(
    'Sign in | Smart Classroom.AI',
    'Secure teacher and student access to assessments, learning progress, and personalised practice.',
  ),
  component: AuthRoute,
});

function AuthRoute() {
  const { reset } = Route.useSearch();
  return <AuthPage reset={reset ?? false} />;
}
