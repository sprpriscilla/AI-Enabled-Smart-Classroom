import { queryOptions } from '@tanstack/react-query';
import { getWorkspace } from '@/lib/classroom.functions';

export const workspaceQueryOptions = queryOptions({
  queryKey: ['workspace'],
  queryFn: () => getWorkspace(),
});
