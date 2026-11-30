import { createFileRoute } from '@tanstack/react-router';
import { WorkspacePage, WorkspaceLoading } from '@/components/classroom/workspace-page';
import { workspaceQueryOptions } from '@/lib/classroom-query';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/_authenticated/students')({
  head: () => pageHead('My students | Smart Classroom.AI', 'View assigned students, individual assessment scores, progress, and learning support needs.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  pendingComponent: WorkspaceLoading,
  component: Students,
});

function Students() { return <WorkspacePage view="students" />; }
