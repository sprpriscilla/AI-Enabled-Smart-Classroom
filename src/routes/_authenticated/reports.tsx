import { createFileRoute } from '@tanstack/react-router';
import { WorkspacePage, WorkspaceLoading } from '@/components/classroom/workspace-page';
import { workspaceQueryOptions } from '@/lib/classroom-query';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/_authenticated/reports')({
  head: () => pageHead('Performance reports | Smart Classroom.AI', 'Download individual learning reports with topic mastery, progress, and recommended next steps.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  pendingComponent: WorkspaceLoading,
  component: Reports,
});

function Reports() { return <WorkspacePage view="reports" />; }
