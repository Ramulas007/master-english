import { randomUUID } from 'node:crypto';
import { appendFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { readBlobJson, usesBlobStore, writeBlobJson } from './blob-store.server';
import path from 'node:path';
import { getMcqQuestionPools, type McqQuestion } from './mcq-data.server';
import { getLessonTemplate } from './lessons';

export type ExamEventType = 'focus' | 'blur' | 'visibility-hidden' | 'visibility-visible';

export interface McqExamResult {
  attemptId: string;
  score: number;
  /** Score after the track's negative marking (correct - wrong x penalty, floored at 0). */
  negativeScore: number;
  negativeMarking: number;
  mode: 'exam' | 'learn';
  correct: number;
  wrong: number;
  unanswered: number;
  total: number;
  percentage: number;
  timeTakenSeconds: number;
  settings: {
    topics: string[];
    count: number | 'all';
    durationMinutes: number | null;
    questionOrder: 'shuffled' | 'topic';
    shuffleOptions: boolean;
    mode: 'exam' | 'learn';
    negativeMarking: number;
  };
  perTopic: Record<string, { correct: number; total: number }>;
  results: Array<{
    serial: string;
    topic: string;
    question: string;
    options: string[];
    selectedIndex: number | null;
    correctIndex: number;
    correctAnswer: string;
    answerText: string;
  }>;
}

interface Attempt {
  id: string;
  userId: string;
  questions: McqQuestion[];
  optionOrderBySerial: Map<string, number[]>;
  answers: Map<string, number>;
  markedSerials: Set<string>;
  currentIndex: number;
  durationMinutes: number | null;
  mode: 'exam' | 'learn';
  negativeMarking: number;
  settings: McqExamResult['settings'];
  startedAt: number;
  submitted: McqExamResult | null;
}

interface AnswerKey {
  serial: string;
  correctAnswer: string;
  answerText: string;
}

export class McqExamError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

interface StoredAttempt extends Omit<Attempt, 'optionOrderBySerial' | 'answers' | 'markedSerials'> {
  optionOrderBySerial: Array<[string, number[]]>;
  answers: Array<[string, number]>;
  markedSerials: string[];
}

// One blob per attempt: `mcq-attempts/<attemptId>.json` (Blob) or
// `data/mcq-attempts/<attemptId>.json` (local dev). Every read loads the
// attempt fresh from storage, so no server instance can serve a stale
// copy — the old design kept all attempts in one in-memory Map, loaded
// the whole snapshot once per instance, and overwrote other instances'
// answers with whole-file saves. That is what caused "Exam attempt not
// found" on warm instances and lost answers. There is no in-memory
// attempts cache anymore.
const attemptsDirectory = path.join(process.cwd(), 'data', 'mcq-attempts');
const legacyAttemptsPath = path.join(attemptsDirectory, 'attempts.json');
const legacyAttemptsBlobPath = 'mcq-attempts/attempts.json';
const reportsDirectory = path.join(process.cwd(), 'data', 'mcq-reports');
let answerKeyCache: Map<string, AnswerKey> | undefined;
let attemptsWriteQueue: Promise<void> = Promise.resolve();

function isNodeError(error: unknown, code: string): boolean {
  return error instanceof Error && 'code' in error && error.code === code;
}

function attemptBlobPath(attemptId: string): string {
  return `mcq-attempts/${attemptId}.json`;
}

function attemptFilePath(attemptId: string): string {
  return path.join(attemptsDirectory, `${attemptId}.json`);
}

function toStoredAttempt(attempt: Attempt): StoredAttempt {
  return {
    ...attempt,
    optionOrderBySerial: [...attempt.optionOrderBySerial.entries()],
    answers: [...attempt.answers.entries()],
    markedSerials: [...attempt.markedSerials],
  };
}

function fromStoredAttempt(stored: StoredAttempt): Attempt {
  if (
    typeof stored.id !== 'string' ||
    typeof stored.userId !== 'string' ||
    !Array.isArray(stored.questions) ||
    !Array.isArray(stored.optionOrderBySerial) ||
    !Array.isArray(stored.answers) ||
    !Array.isArray(stored.markedSerials) ||
    typeof stored.startedAt !== 'number'
  ) {
    throw new Error('The saved MCQ attempt has an invalid format.');
  }
  return {
    ...stored,
    optionOrderBySerial: new Map(stored.optionOrderBySerial),
    answers: new Map(stored.answers),
    markedSerials: new Set(stored.markedSerials),
  };
}

async function readAttemptBlob(attemptId: string): Promise<StoredAttempt | null> {
  try {
    if (usesBlobStore()) {
      return await readBlobJson<StoredAttempt>(attemptBlobPath(attemptId));
    }
    return JSON.parse(await readFile(attemptFilePath(attemptId), 'utf8')) as StoredAttempt;
  } catch (error) {
    if (isNodeError(error, 'ENOENT')) return null;
    // A missing Blob key surfaces as a not-found error, not null.
    if (error instanceof Error && /not found/i.test(error.message)) return null;
    throw error;
  }
}

async function readLegacyAttempt(attemptId: string): Promise<StoredAttempt | null> {
  // Attempts created before the per-attempt store live in the old
  // whole-file snapshot. Read it once, migrate the attempt to its own
  // blob, and never touch the snapshot again.
  try {
    const stored = usesBlobStore()
      ? ((await readBlobJson<StoredAttempt[]>(legacyAttemptsBlobPath)) ?? [])
      : (JSON.parse(await readFile(legacyAttemptsPath, 'utf8')) as StoredAttempt[]);
    if (!Array.isArray(stored)) return null;
    return stored.find((attempt) => attempt.id === attemptId) ?? null;
  } catch (error) {
    if (isNodeError(error, 'ENOENT')) return null;
    if (error instanceof Error && /not found/i.test(error.message)) return null;
    throw error;
  }
}

async function loadAttempt(attemptId: string, userId: string): Promise<Attempt> {
  const fromBlob = await readAttemptBlob(attemptId);
  const stored = fromBlob ?? (await readLegacyAttempt(attemptId));
  if (!stored) throw new McqExamError('Exam attempt not found.', 404);
  const attempt = fromStoredAttempt(stored);
  if (attempt.userId !== userId) throw new McqExamError('Exam attempt not found.', 404);
  // Migrate a legacy-snapshot attempt to its own blob on first read, so
  // the next read never needs the snapshot again.
  if (fromBlob === null) await saveAttempt(attempt);
  return attempt;
}

async function saveAttempt(attempt: Attempt): Promise<void> {
  const stored = toStoredAttempt(attempt);
  const snapshot = JSON.stringify(stored);
  // Serialize writes within this instance so two saves cannot interleave.
  // Cross-instance races are still last-write-wins on Blob (Supabase will
  // fix that with real rows); each save re-reads fresh first, so a save
  // can only clobber answers written after its own read in the same
  // request — and every mutation here loads fresh, then writes immediately.
  const write = attemptsWriteQueue.catch(() => undefined).then(async () => {
    if (usesBlobStore()) {
      await writeBlobJson(attemptBlobPath(attempt.id), stored);
      return;
    }
    await mkdir(attemptsDirectory, { recursive: true });
    const temporaryPath = `${attemptFilePath(attempt.id)}.${randomUUID()}.tmp`;
    await writeFile(temporaryPath, snapshot, { encoding: 'utf8', mode: 0o600 });
    await rename(temporaryPath, attemptFilePath(attempt.id));
  });
  attemptsWriteQueue = write;
  await write;
}

function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function assertInProgress(attempt: Attempt): void {
  if (attempt.submitted) throw new McqExamError('This attempt has already been submitted.', 409);
}

function assertWithinTime(attempt: Attempt): void {
  if (attempt.durationMinutes !== null && Date.now() >= attempt.startedAt + attempt.durationMinutes * 60_000) {
    throw new McqExamError('The time limit has expired. Submit your attempt.', 410);
  }
}

export async function startMcqAttempt(input: {
  userId: string;
  topics: string[];
  count: number | 'all';
  durationMinutes: number | null;
  questionOrder: 'shuffled' | 'topic';
  shuffleOptions: boolean;
  /** 'exam' hides answers until submit; 'learn' gives instant feedback per question. */
  mode?: 'exam' | 'learn';
  /** Negative marks per wrong answer (0, 0.25 for DU, 0.5 for BCS/Bank). */
  negativeMarking?: number;
  /** Optional serials for a mistake re-test: only these questions are used. */
  serials?: string[];
}): Promise<{ attemptId: string; total: number; durationMinutes: number | null; startedAt: string }> {
  if (!Array.isArray(input.topics) || input.topics.length === 0 || input.topics.some((topic) => typeof topic !== 'string')) {
    throw new McqExamError('Select at least one valid topic.', 400);
  }
  if (new Set(input.topics).size !== input.topics.length) {
    throw new McqExamError('Topics must not be repeated.', 400);
  }
  // Any count from 1 to 100 (or 'all'): mistake re-tests and 1-question
  // drills must be allowed, not just the preset sizes.
  if (
    input.count !== 'all' &&
    (!Number.isInteger(input.count) || input.count < 1 || input.count > 100)
  ) {
    throw new McqExamError('Question count must be between 1 and 100, or all.', 400);
  }
  // Any whole-minute duration from 5 to 120: the DU (25 min) and BCS
  // (35 min) presets must pass validation.
  if (
    input.durationMinutes !== null &&
    (!Number.isInteger(input.durationMinutes) ||
      input.durationMinutes < 5 ||
      input.durationMinutes > 120)
  ) {
    throw new McqExamError('Duration must be between 5 and 120 minutes, or no limit.', 400);
  }
  if (!['shuffled', 'topic'].includes(input.questionOrder)) {
    throw new McqExamError('Invalid question order.', 400);
  }
  if (typeof input.shuffleOptions !== 'boolean') {
    throw new McqExamError('shuffleOptions must be a boolean.', 400);
  }
  const mode = input.mode ?? 'exam';
  if (!['exam', 'learn'].includes(mode)) {
    throw new McqExamError('mode must be exam or learn.', 400);
  }
  const negativeMarking = input.negativeMarking ?? 0;
  if (![0, 0.25, 0.5].includes(negativeMarking)) {
    throw new McqExamError('negativeMarking must be 0, 0.25 or 0.5.', 400);
  }
  if (
    input.serials !== undefined &&
    (!Array.isArray(input.serials) ||
      input.serials.length === 0 ||
      input.serials.some((serial) => typeof serial !== 'string'))
  ) {
    throw new McqExamError('serials must be a non-empty array of question serials.', 400);
  }

  const pools = await getMcqQuestionPools(input.topics);
  const candidates = input.topics.flatMap((topic) => pools.get(topic) || []);
  if (candidates.length === 0) throw new McqExamError('No questions are available for those topics.', 422);

  // Mistake re-test: use exactly the requested serials, in the given order.
  // No repeats: a serial can only appear once in an attempt.
  let selectedQuestions: McqQuestion[];
  if (input.serials) {
    const bySerial = new Map(candidates.map((question) => [question.serial, question]));
    const uniqueSerials = [...new Set(input.serials)];
    selectedQuestions = uniqueSerials
      .map((serial) => bySerial.get(serial))
      .filter((question): question is McqQuestion => !!question);
    if (selectedQuestions.length === 0) {
      throw new McqExamError('None of the requested questions are available for those topics.', 422);
    }
  } else {
    const orderedCandidates = input.questionOrder === 'shuffled' ? shuffle(candidates) : candidates;
    const requestedCount = input.count === 'all' ? candidates.length : input.count;
    selectedQuestions = orderedCandidates.slice(0, Math.min(requestedCount, candidates.length));
  }
  const optionOrderBySerial = new Map<string, number[]>();
  for (const question of selectedQuestions) {
    optionOrderBySerial.set(
      question.serial,
      input.shuffleOptions ? shuffle([0, 1, 2, 3]) : [0, 1, 2, 3],
    );
  }

  const id = randomUUID();
  const startedAt = Date.now();
  const attempt: Attempt = {
    id,
    userId: input.userId,
    questions: selectedQuestions,
    optionOrderBySerial,
    answers: new Map(),
    markedSerials: new Set(),
    currentIndex: 0,
    durationMinutes: input.durationMinutes,
    mode,
    negativeMarking,
    settings: {
      topics: [...input.topics],
      count: input.count,
      durationMinutes: input.durationMinutes,
      questionOrder: input.questionOrder,
      shuffleOptions: input.shuffleOptions,
      mode,
      negativeMarking,
    },
    startedAt,
    submitted: null,
  };
  await saveAttempt(attempt);

  return {
    attemptId: id,
    total: selectedQuestions.length,
    durationMinutes: input.durationMinutes,
    startedAt: new Date(startedAt).toISOString(),
  };
}

export async function getMcqAttemptQuestion(attemptId: string, userId: string, index: number) {
  const attempt = await loadAttempt(attemptId, userId);
  assertInProgress(attempt);
  assertWithinTime(attempt);
  if (!Number.isInteger(index) || index < 0 || index >= attempt.questions.length) {
    throw new McqExamError('Question index is out of range.', 400);
  }

  const question = attempt.questions[index];
  const optionOrder = attempt.optionOrderBySerial.get(question.serial);
  if (!optionOrder) throw new Error(`Option order is missing for ${question.serial}.`);
  return {
    serial: question.serial,
    topic: question.topic,
    question: question.question,
    options: optionOrder.map((optionIndex) => question.options[optionIndex]),
    index,
    total: attempt.questions.length,
  };
}

export async function saveMcqAnswer(attemptId: string, userId: string, serial: string, selectedIndex: number): Promise<{ ok: true }> {
  const attempt = await loadAttempt(attemptId, userId);
  assertInProgress(attempt);
  assertWithinTime(attempt);
  if (!attempt.questions.some((question) => question.serial === serial)) {
    throw new McqExamError('Question does not belong to this attempt.', 400);
  }
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex > 3) {
    throw new McqExamError('selectedIndex must be between 0 and 3.', 400);
  }
  attempt.answers.set(serial, selectedIndex);
  await saveAttempt(attempt);
  return { ok: true };
}

export async function setMcqReviewFlag(attemptId: string, userId: string, serial: string, marked: boolean): Promise<{ ok: true }> {
  const attempt = await loadAttempt(attemptId, userId);
  assertInProgress(attempt);
  assertWithinTime(attempt);
  if (!attempt.questions.some((question) => question.serial === serial)) {
    throw new McqExamError('Question does not belong to this attempt.', 400);
  }
  if (typeof marked !== 'boolean') throw new McqExamError('marked must be a boolean.', 400);
  if (marked) attempt.markedSerials.add(serial);
  else attempt.markedSerials.delete(serial);
  await saveAttempt(attempt);
  return { ok: true };
}

export async function getMcqAttemptState(attemptId: string, userId: string) {
  const attempt = await loadAttempt(attemptId, userId);
  assertInProgress(attempt);
  const answers: Record<number, number> = {};
  const markedIndexes: number[] = [];
  attempt.questions.forEach((question, index) => {
    const selectedIndex = attempt.answers.get(question.serial);
    if (selectedIndex !== undefined) answers[index] = selectedIndex;
    if (attempt.markedSerials.has(question.serial)) markedIndexes.push(index);
  });
  return {
    total: attempt.questions.length,
    durationMinutes: attempt.durationMinutes,
    startedAt: new Date(attempt.startedAt).toISOString(),
    currentIndex: attempt.currentIndex,
    answers,
    markedIndexes,
    mode: attempt.mode ?? 'exam',
    negativeMarking: attempt.negativeMarking ?? 0,
  };
}

/**
 * Learn mode only: check one answer immediately and explain it, without
 * revealing anything in exam mode. The answer key is read server-side;
 * the client only ever receives the result for the one question it asked
 * about, after it has answered it.
 */
export async function checkMcqAnswer(
  attemptId: string,
  userId: string,
  serial: string,
  selectedIndex: number,
): Promise<{ correct: boolean; correctIndex: number; answerText: string; rule: string }> {
  const attempt = await loadAttempt(attemptId, userId);
  assertInProgress(attempt);
  if ((attempt.mode ?? 'exam') !== 'learn') {
    throw new McqExamError('Instant feedback is only available in Learn mode.', 403);
  }
  const question = attempt.questions.find((item) => item.serial === serial);
  if (!question) throw new McqExamError('Question does not belong to this attempt.', 400);
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex > 3) {
    throw new McqExamError('selectedIndex must be between 0 and 3.', 400);
  }
  const answerKey = await getAnswerKey();
  const key = answerKey.get(serial);
  if (!key) throw new Error(`A valid answer key entry is missing for ${serial}.`);
  const optionOrder = attempt.optionOrderBySerial.get(serial);
  if (!optionOrder) throw new Error(`Option order is missing for ${serial}.`);
  const keyIndex = key.correctAnswer.charCodeAt(0) - 65;
  const correctIndex = optionOrder.indexOf(keyIndex);
  const lesson = getLessonTemplate(question.topic);
  return {
    correct: optionOrder[selectedIndex] === keyIndex,
    correctIndex,
    answerText: key.answerText,
    rule: lesson
      ? `${lesson.ruleEn} See the ${lesson.topic} lesson in Learn for the full rule, examples and traps.`
      : `Review the ${question.topic} lesson in Learn.`,
  };
}

export async function setMcqCurrentIndex(attemptId: string, userId: string, index: number): Promise<{ ok: true }> {
  const attempt = await loadAttempt(attemptId, userId);
  assertInProgress(attempt);
  if (!Number.isInteger(index) || index < 0 || index >= attempt.questions.length) {
    throw new McqExamError('Question index is out of range.', 400);
  }
  attempt.currentIndex = index;
  await saveAttempt(attempt);
  return { ok: true };
}

async function getAnswerKey(): Promise<Map<string, AnswerKey>> {
  if (answerKeyCache) return answerKeyCache;
  // On Vercel the server answer key lives in Blob (it must never be
  // committed to the repo or shipped to the browser); locally it is read
  // from a file via MASTER_ENGLISH_ANSWER_KEY_PATH or the default path.
  const entries = usesBlobStore()
    ? ((await readBlobJson<AnswerKey[]>('mcq/answer-key-server-full.json')) ??
      (() => {
        throw new Error('The server answer key has not been uploaded to Blob yet.');
      })())
    : JSON.parse(
        await readFile(
          process.env.MASTER_ENGLISH_ANSWER_KEY_PATH
            ? path.resolve(process.env.MASTER_ENGLISH_ANSWER_KEY_PATH)
            : path.join(process.cwd(), 'src', 'mcq-json', 'answer-key-server-full.json'),
          'utf8',
        ),
      ) as AnswerKey[];
  if (!Array.isArray(entries) || entries.length !== 11211) {
    throw new Error('The server answer key must contain exactly 11,211 entries.');
  }
  const keys = new Map<string, AnswerKey>();
  for (const entry of entries) {
    if (
      typeof entry.serial !== 'string' ||
      !/^[A-D]$/.test(entry.correctAnswer) ||
      typeof entry.answerText !== 'string' ||
      !entry.answerText.trim() ||
      keys.has(entry.serial)
    ) {
      throw new Error(`The server answer key contains an invalid entry at ${entry.serial ?? '(missing serial)'}.`);
    }
    keys.set(entry.serial, entry);
  }
  answerKeyCache = keys;
  return answerKeyCache;
}

async function scoreAttempt(attempt: Attempt): Promise<McqExamResult> {
  const answerKey = await getAnswerKey();
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;
  const perTopic: McqExamResult['perTopic'] = {};
  const results: McqExamResult['results'] = [];

  for (const question of attempt.questions) {
    const key = answerKey.get(question.serial);
    if (!key || !/^[A-D]$/.test(key.correctAnswer)) {
      throw new Error(`A valid answer key entry is missing for ${question.serial}.`);
    }
    const optionOrder = attempt.optionOrderBySerial.get(question.serial);
    if (!optionOrder) throw new Error(`Option order is missing for ${question.serial}.`);
    const keyIndex = key.correctAnswer.charCodeAt(0) - 65;
    const correctIndex = optionOrder.indexOf(keyIndex);
    if (correctIndex < 0) throw new Error(`Correct option index is missing for ${question.serial}.`);
    const selectedIndex = attempt.answers.get(question.serial) ?? null;
    if (!perTopic[question.topic]) perTopic[question.topic] = { correct: 0, total: 0 };
    perTopic[question.topic].total += 1;
    if (selectedIndex === null) unanswered += 1;
    else if (optionOrder[selectedIndex] === keyIndex) {
      correct += 1;
      perTopic[question.topic].correct += 1;
    } else {
      wrong += 1;
    }
    results.push({
      serial: question.serial,
      topic: question.topic,
      question: question.question,
      options: optionOrder.map((optionIndex) => question.options[optionIndex]),
      selectedIndex,
      correctIndex,
      correctAnswer: key.correctAnswer,
      answerText: key.answerText,
    });
  }

  const timeTakenSeconds = Math.max(
    0,
    Math.floor((Date.now() - attempt.startedAt) / 1000),
  );
  const negativeMarking = attempt.negativeMarking ?? 0;
  const negativeScore = Math.max(0, Math.round((correct - wrong * negativeMarking) * 100) / 100);
  return {
    attemptId: attempt.id,
    score: correct,
    negativeScore,
    negativeMarking,
    mode: attempt.mode ?? 'exam',
    correct,
    wrong,
    unanswered,
    total: attempt.questions.length,
    percentage: attempt.questions.length ? Math.round((correct / attempt.questions.length) * 100) : 0,
    timeTakenSeconds:
      attempt.durationMinutes === null
        ? timeTakenSeconds
        : Math.min(timeTakenSeconds, attempt.durationMinutes * 60),
    settings: attempt.settings,
    perTopic,
    results,
  };
}

export async function submitMcqAttempt(attemptId: string, userId: string): Promise<McqExamResult> {
  const attempt = await loadAttempt(attemptId, userId);
  assertInProgress(attempt);
  const result = await scoreAttempt(attempt);
  if (attempt.submitted) throw new McqExamError('This attempt has already been submitted.', 409);
  attempt.submitted = result;
  await saveAttempt(attempt);
  return result;
}

export async function getSubmittedMcqResult(attemptId: string, userId: string): Promise<McqExamResult> {
  const attempt = await loadAttempt(attemptId, userId);
  if (!attempt.submitted) throw new McqExamError('This attempt has not been submitted.', 409);
  return attempt.submitted;
}

export async function logMcqExamEvent(attemptId: string, userId: string, eventType: ExamEventType): Promise<{ ok: true }> {
  await loadAttempt(attemptId, userId);
  if (!['focus', 'blur', 'visibility-hidden', 'visibility-visible'].includes(eventType)) {
    throw new McqExamError('Invalid focus event type.', 400);
  }
  // Focus events are analytics only; on Vercel there is no writable file
  // for them, so they are accepted and dropped until Supabase lands.
  if (usesBlobStore()) return { ok: true };
  await mkdir(reportsDirectory, { recursive: true });
  await appendFile(
    path.join(reportsDirectory, 'focus-events.jsonl'),
    `${JSON.stringify({ attemptId, userId, eventType, timestamp: new Date().toISOString() })}\n`,
    'utf8',
  );
  return { ok: true };
}

export async function reportMcqQuestion(
  attemptId: string,
  userId: string,
  serial: string,
  note: string,
): Promise<{ ok: true }> {
  const attempt = await loadAttempt(attemptId, userId);
  if (!attempt.submitted) throw new McqExamError('Submit the attempt before reporting a question.', 409);
  if (!attempt.questions.some((question) => question.serial === serial)) {
    throw new McqExamError('Question does not belong to this attempt.', 400);
  }
  if (typeof note !== 'string' || !note.trim() || note.trim().length > 1000) {
    throw new McqExamError('Note must contain 1 to 1000 characters.', 400);
  }
  // Wrong-question reports are accepted and dropped on Vercel until
  // Supabase lands; there is no writable file for them there.
  if (usesBlobStore()) return { ok: true };
  await mkdir(reportsDirectory, { recursive: true });
  await appendFile(
    path.join(reportsDirectory, 'wrong-question-reports.jsonl'),
    `${JSON.stringify({ attemptId, userId, serial, note: note.trim(), timestamp: new Date().toISOString() })}\n`,
    'utf8',
  );
  return { ok: true };
}
