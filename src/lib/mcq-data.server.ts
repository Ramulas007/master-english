import { readFile } from 'node:fs/promises';
import path from 'node:path';

// TODO: Review 105 stems containing source-list "[" markers without changing their serials.
export interface McqQuestion {
  id: number;
  serial: string;
  topicSerial: number;
  topic: string;
  question: string;
  options: [string, string, string, string];
}

interface TopicManifest {
  total: number;
  topics: Array<{
    topic: string;
    count: number;
    files: string[];
  }>;
}

const dataRoot = path.join(process.cwd(), 'data', 'questions');
let topicManifest: TopicManifest | undefined;

async function getManifest(): Promise<TopicManifest> {
  if (!topicManifest) {
    topicManifest = JSON.parse(
      await readFile(path.join(dataRoot, 'topics.json'), 'utf8'),
    ) as TopicManifest;
  }
  return topicManifest;
}

export async function listMcqTopics(): Promise<TopicManifest['topics']> {
  const manifest = await getManifest();
  return manifest.topics;
}

export async function getMcqQuestionPools(topics: string[]): Promise<Map<string, McqQuestion[]>> {
  const manifest = await getManifest();
  const pools = new Map<string, McqQuestion[]>();

  for (const topicName of topics) {
    const topic = manifest.topics.find((item) => item.topic === topicName);
    if (!topic) throw new Error(`Unknown topic: ${topicName}`);
    const questions: McqQuestion[] = [];

    for (const file of topic.files) {
      const filePath = path.resolve(dataRoot, file);
      if (!filePath.startsWith(`${dataRoot}${path.sep}`)) {
        throw new Error(`Invalid topic file path for ${topicName}.`);
      }
      const records = JSON.parse(await readFile(filePath, 'utf8')) as McqQuestion[];
      questions.push(...records);
    }

    pools.set(topicName, questions);
  }

  return pools;
}

