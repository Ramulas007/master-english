import { McqExamEngine } from '@/components/exam/McqExamEngine';

export default async function McqAttemptPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  return <McqExamEngine attemptId={attemptId} />;
}
