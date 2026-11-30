import { createFileRoute } from '@tanstack/react-router';
import { WorkspacePage, WorkspaceLoading } from '@/components/classroom/workspace-page';
import { workspaceQueryOptions } from '@/lib/classroom-query';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/_authenticated/question-bank')({
  head: () => pageHead('Question bank | Smart Classroom.AI', 'Create, edit, and organise subject questions for diagnostic and personalised assessments.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  pendingComponent: WorkspaceLoading,
  component: QuestionBank,
});

function QuestionBank() { return <WorkspacePage view="question-bank" />; }
