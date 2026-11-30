import { createFileRoute } from '@tanstack/react-router';
import { WorkspacePage, WorkspaceLoading } from '@/components/classroom/workspace-page';
import { workspaceQueryOptions } from '@/lib/classroom-query';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/_authenticated/progress')({
  head: () => pageHead('My learning progress | Smart Classroom.AI', 'Compare assessment attempts, understand topic mastery, and see your improvement over time.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  pendingComponent: WorkspaceLoading,
  component: Progress,
});

function Progress() { return <WorkspacePage view="progress" />; }
