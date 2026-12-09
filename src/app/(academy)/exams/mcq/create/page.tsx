import { McqExamBuilder } from '@/components/exam/McqExamBuilder';
import { listMcqTopics } from '@/lib/mcq-data.server';

export const dynamic = 'force-dynamic';

const ALLOWED_COUNTS: Array<number | 'all'> = [10, 20, 25, 50, 100, 'all'];

export default async function McqCreatePage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; preset?: string; count?: string }>;
}) {
  const topics = await listMcqTopics();
  const { topic, preset, count } = await searchParams;
  const initialCount =
    count === 'all' ? 'all' : count && ALLOWED_COUNTS.includes(Number(count)) ? Number(count) : undefined;
  return (
    <McqExamBuilder
      topics={topics.map(({ topic: topicName, count }) => ({ topic: topicName, count }))}
      initialTopic={topic}
      preset={preset}
      initialCount={initialCount}
    />
  );
}
