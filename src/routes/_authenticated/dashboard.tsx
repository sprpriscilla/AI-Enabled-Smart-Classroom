import { createFileRoute } from '@tanstack/react-router';
import { WorkspacePage, WorkspaceLoading } from '@/components/classroom/workspace-page';
import { workspaceQueryOptions } from '@/lib/classroom-query';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/_authenticated/dashboard')({
  head: () => pageHead('Classroom overview | Smart Classroom.AI', 'Your latest assessments, topic insights, learning gaps, and next steps.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  pendingComponent: WorkspaceLoading,
  component: Dashboard,
});

function Dashboard() { return <WorkspacePage view="dashboard" />; }
