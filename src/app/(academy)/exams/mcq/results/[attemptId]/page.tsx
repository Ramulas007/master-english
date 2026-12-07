import { McqExamResultsPage } from '@/components/exam/McqExamEngine';

export default async function McqResultsRoute({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  return <McqExamResultsPage attemptId={attemptId} />;
}
