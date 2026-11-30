import { createFileRoute } from '@tanstack/react-router';
import { WorkspacePage, WorkspaceLoading } from '@/components/classroom/workspace-page';
import { workspaceQueryOptions } from '@/lib/classroom-query';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/_authenticated/settings')({
  head: () => pageHead('Account settings | Smart Classroom.AI', 'Manage your classroom password and review how personalised learning recommendations work.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  pendingComponent: WorkspaceLoading,
  component: Settings,
});

function Settings() { return <WorkspacePage view="settings" />; }
