import { createFileRoute } from '@tanstack/react-router';
import { WorkspacePage, WorkspaceLoading } from '@/components/classroom/workspace-page';
import { workspaceQueryOptions } from '@/lib/classroom-query';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/_authenticated/assessments')({
  head: () => pageHead('Assessments | Smart Classroom.AI', 'Assign diagnostics, review personalised assessments, and complete approved learning activities.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  pendingComponent: WorkspaceLoading,
  component: Assessments,
});

function Assessments() { return <WorkspacePage view="assessments" />; }
