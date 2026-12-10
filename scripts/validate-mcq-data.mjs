import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.join(process.cwd(), 'data', 'questions');
const expectedBaseTotal = 11362;
const expectedTopics = 59;
const expectedFiles = 60;
const files = [];

async function collectJsonFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await collectJsonFiles(entryPath);
    } else if (entry.name.endsWith('.json') && entry.name !== 'topics.json') {
      files.push(entryPath);
    }
  }
}

await collectJsonFiles(root);
const serials = new Set();
const topicCounts = new Map();
let total = 0;
let correctAnswerOccurrences = 0;
const failures = [];

for (const file of files) {
  const text = await readFile(file, 'utf8');
  correctAnswerOccurrences += (text.match(/correctAnswer/g) || []).length;
  let questions;
  try {
    questions = JSON.parse(text);
  } catch {
    failures.push(`${path.relative(root, file)} is not valid JSON`);
    continue;
  }
  if (!Array.isArray(questions)) {
    failures.push(`${path.relative(root, file)} must contain an array`);
    continue;
  }
  for (const question of questions) {
    total += 1;
    if (
      typeof question.serial !== 'string' ||
      typeof question.topic !== 'string' ||
      typeof question.question !== 'string' ||
      !Array.isArray(question.options) ||
      question.options.length !== 4
    ) {
      failures.push(`Invalid question shape at ${question.serial ?? '(missing serial)'}`);
      continue;
    }
    if (serials.has(question.serial)) failures.push(`Duplicate serial ${question.serial}`);
    serials.add(question.serial);
    if (question.options.some((option) => typeof option !== 'string' || !option.trim())) {
      failures.push(`Empty or non-string option at ${question.serial}`);
    }
    if (new Set(question.options).size !== 4) failures.push(`Repeated option at ${question.serial}`);
    topicCounts.set(question.topic, (topicCounts.get(question.topic) || 0) + 1);
    if (Object.hasOwn(question, 'correctAnswer')) {
      failures.push(`Answer field found at ${question.serial}`);
    }
  }
}

let manifest;
try {
  manifest = JSON.parse(await readFile(path.join(root, 'topics.json'), 'utf8'));
} catch {
  failures.push('Missing or invalid topics.json manifest');
}

if (topicCounts.size !== expectedTopics) failures.push(`Expected ${expectedTopics} topics; found ${topicCounts.size}`);
if (files.length !== expectedFiles) failures.push(`Expected ${expectedFiles} topic files; found ${files.length}`);
if ([...topicCounts.values()].reduce((sum, count) => sum + count, 0) !== total) {
  failures.push('Per-topic counts do not sum to the total');
}
if (manifest?.total !== total || manifest?.topics?.length !== expectedTopics) {
  failures.push('Manifest totals do not match the topic data');
}
const auditExclusions = Array.isArray(manifest?.auditExcludedSerials)
  ? manifest.auditExcludedSerials
  : [];
const expectedTotal = expectedBaseTotal - auditExclusions.length;
if (manifest?.baseTotal !== expectedBaseTotal) failures.push(`Expected base total ${expectedBaseTotal}`);
if (total !== expectedTotal) failures.push(`Expected ${expectedTotal} questions after audit exclusions; found ${total}`);

console.log(`Questions: ${total}`);
console.log(`Topics: ${topicCounts.size}`);
console.log(`Topic files: ${files.length}`);
console.log(`Unique serials: ${serials.size === total ? 'yes' : 'no'}`);
console.log(`correctAnswer occurrences: ${correctAnswerOccurrences}`);
console.log(`Per-topic counts sum to total: ${[...topicCounts.values()].reduce((sum, count) => sum + count, 0) === total ? 'yes' : 'no'}`);

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
