import { McqTopicBrowser } from '@/components/exam/McqTopicBrowser';
import { listMcqTopics } from '@/lib/mcq-data.server';

export const dynamic = 'force-dynamic';

export default async function McqTopicsPage() {
  const topics = await listMcqTopics();
  const total = topics.reduce((sum, item) => sum + item.count, 0);
  return (
    <McqTopicBrowser
      topics={topics.map(({ topic, count }) => ({ topic, count }))}
      total={total}
    />
  );
}
