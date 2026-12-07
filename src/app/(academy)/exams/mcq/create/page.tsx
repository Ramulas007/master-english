import { McqExamBuilder } from '@/components/exam/McqExamBuilder';
import { listMcqTopics } from '@/lib/mcq-data.server';

export const dynamic = 'force-dynamic';

export default async function McqCreatePage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const topics = await listMcqTopics();
  const { topic } = await searchParams;
  return (
    <McqExamBuilder
      topics={topics.map(({ topic: topicName, count }) => ({ topic: topicName, count }))}
      initialTopic={topic}
    />
  );
}
