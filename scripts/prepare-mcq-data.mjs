import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const sourcePath = path.join(root, 'src', 'mcq-json', 'master-english-mcq-full-serial.json');
const outputRoot = path.join(root, 'data', 'questions');
const excludedSerials = new Set([
  'PIN-0001',
  'PIN-0003',
  'PIN-0005',
  'PIN-0014',
  'CORR-0062',
  'SPELL-0068',
  'IDIOM-0345',
  'CORR-0008',
]);
const duplicateDrops = ['IDIOM-0345', 'CORR-0008'];
const expectedSourceCount = 11219;
const expectedBaseCount = 11362;

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n') {
      row.push(field.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error('The wrong-answer audit CSV has an unterminated quoted field.');
  if (field || row.length) {
    row.push(field.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows;
}

async function getConfirmedWrongSerials() {
  const auditPath = path.join(root, 'src', 'mcq-json', 'problem-mcqs-full.csv');
  let csv;
  try {
    csv = await readFile(auditPath, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const [header, ...rows] = parseCsv(csv);
  const columns = header.map((name) => name.trim().toLowerCase());
  const serialColumn = columns.indexOf('serial');
  const problemColumn = columns.indexOf('problem type');
  if (serialColumn < 0 || problemColumn < 0) {
    throw new Error('The wrong-answer audit CSV must contain serial and problem type columns.');
  }
  const confirmedWrong = new Set();
  for (const row of rows) {
    const serial = row[serialColumn]?.trim();
    const problem = row[problemColumn]?.trim().toLowerCase() || '';
    if (/confirmed.{0,20}wrong|wrong.{0,20}confirmed/.test(problem)) {
      if (!sourceBySerial.has(serial)) throw new Error(`Unknown serial in wrong-answer audit: ${serial}`);
      confirmedWrong.add(serial);
    }
  }
  return [...confirmedWrong];
}

function topicSlug(topic) {
  return topic
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function validateSourceQuestion(question) {
  if (
    typeof question.serial !== 'string' ||
    typeof question.topic !== 'string' ||
    typeof question.question !== 'string' ||
    !Array.isArray(question.options) ||
    question.options.length !== 4
  ) {
    throw new Error(`Invalid source question shape at serial ${question.serial ?? '(missing)'}.`);
  }
}

const source = JSON.parse(await readFile(sourcePath, 'utf8'));
if (!Array.isArray(source) || source.length !== expectedSourceCount) {
  throw new Error(`Expected ${expectedSourceCount} source questions.`);
}

const sourceBySerial = new Map();
for (const question of source) {
  validateSourceQuestion(question);
  if (sourceBySerial.has(question.serial)) {
    throw new Error(`Duplicate serial in source: ${question.serial}`);
  }
  sourceBySerial.set(question.serial, question);
}

for (const serial of excludedSerials) {
  if (!sourceBySerial.has(serial)) {
    throw new Error(`Required exclusion is missing from source: ${serial}`);
  }
}

const auditExcludedSerials = (await getConfirmedWrongSerials()).filter(
  (serial) => !excludedSerials.has(serial),
);
const excluded = new Set([...excludedSerials, ...auditExcludedSerials]);
const eligible = source
  .map((question, index) => ({ question, index }))
  .filter(({ question }) => !excluded.has(question.serial));
const expectedCleanCount = expectedBaseCount - auditExcludedSerials.length;

if (eligible.length !== expectedCleanCount) {
  throw new Error(`Expected ${expectedCleanCount} questions after exclusions; found ${eligible.length}.`);
}

try {
  const previous = JSON.parse(await readFile(path.join(outputRoot, 'topics.json'), 'utf8'));
  for (const topic of previous.topics || []) {
    for (const relativePath of topic.files || []) {
      const filePath = path.resolve(outputRoot, relativePath);
      if (!filePath.startsWith(`${outputRoot}${path.sep}`)) {
        throw new Error(`Invalid old topic file path: ${relativePath}`);
      }
      try {
        await unlink(filePath);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const topics = new Map();
const topicSlugs = new Set();
for (const { question, index } of eligible) {
  const half = index < 6848 ? 'by-topic-client' : 'by-topic-client-part3-4';
  const slug = topicSlug(question.topic);
  const pathKey = `${half}/${slug}.json`;
  if (!topics.has(question.topic)) {
    topics.set(question.topic, { topic: question.topic, count: 0, files: new Map() });
  }
  const topic = topics.get(question.topic);
  topic.count += 1;
  const file = topic.files.get(pathKey) || [];
  file.push({
    id: question.id,
    serial: question.serial,
    topicSerial: question.topicSerial,
    topic: question.topic,
    question: question.question,
    options: question.options,
  });
  topic.files.set(pathKey, file);
  topicSlugs.add(pathKey);
}

if (topicSlugs.size !== 60 || topics.size !== 59) {
  throw new Error(`Expected 60 topic files and 59 topics; found ${topicSlugs.size} files and ${topics.size} topics.`);
}

for (const data of topics.values()) {
  for (const [relativePath, questions] of data.files) {
    const destination = path.join(outputRoot, relativePath);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
  }
}

const summary = [...topics.values()]
  .map(({ topic, count, files }) => ({
    topic,
    count,
    files: [...files.keys()],
  }))
  .sort((a, b) => a.topic.localeCompare(b.topic));
await writeFile(
  path.join(outputRoot, 'topics.json'),
  `${JSON.stringify({
    sourceTotal: expectedSourceCount,
    baseTotal: expectedBaseCount,
    auditExcludedSerials,
    total: expectedCleanCount,
    topics: summary,
  }, null, 2)}\n`,
  'utf8',
);

console.log(`Prepared ${expectedCleanCount} questions across 59 topics and 60 files.`);
console.log(`Removed OCR rows: ${['PIN-0001', 'PIN-0003', 'PIN-0005', 'PIN-0014', 'CORR-0062', 'SPELL-0068'].join(', ')}`);
console.log(`Removed duplicate copies: ${duplicateDrops.join(', ')}`);
console.log(
  auditExcludedSerials.length
    ? `Excluded confirmed wrong answers: ${auditExcludedSerials.join(', ')}`
    : 'Wrong-answer audit: problem-mcqs-full.csv was not present; keys remain unverified.',
);
