import { createFileRoute } from '@tanstack/react-router';
import { Classroom } from '@/components/classroom/classroom';
import type { Workspace } from '@/lib/classroom.functions';
import { pageHead } from '@/lib/page-head';
import demoWorkspace from '@/lib/demo-workspace.json';

export const Route = createFileRoute('/demo')({
  head: () => pageHead(
    'Teacher demonstration | Smart Classroom.AI',
    'Explore a fictional classroom with diagnostic results, learning gaps, and personalised assessments awaiting review.',
  ),
  component: DemoPage,
});

function DemoPage() {
  return <Classroom workspace={demoWorkspace as unknown as Workspace} preview />;
}
