import { createFileRoute } from '@tanstack/react-router';
import { WorkspacePage, WorkspaceLoading } from '@/components/classroom/workspace-page';
import { workspaceQueryOptions } from '@/lib/classroom-query';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/_authenticated/subjects')({
  head: () => pageHead('My subjects | Smart Classroom.AI', 'Choose a subject and begin a diagnostic assessment across its key learning topics.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  pendingComponent: WorkspaceLoading,
  component: Subjects,
});

function Subjects() { return <WorkspacePage view="subjects" />; }
