import { useSuspenseQuery } from '@tanstack/react-query';
import { Classroom, type View } from './classroom';
import { workspaceQueryOptions } from '@/lib/classroom-query';

export function WorkspacePage({ view }: { view: View }) {
  const { data } = useSuspenseQuery(workspaceQueryOptions);
  return <Classroom workspace={data} view={view} />;
}

export function WorkspaceLoading() {
  return <div className="loading-screen"><div><strong>Opening your classroom…</strong><p className="muted">Loading your latest learning progress.</p></div></div>;
}
