import { randomUUID } from 'node:crypto';
import { appendFile, mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { listBlobPathnames, readBlobJson, usesBlobStore, writeBlobJson } from './blob-store.server';
import { getExplanations } from './explanations.server';
import path from 'node:path';
import { getMcqQuestionPools, type McqQuestion } from './mcq-data.server';
import { normalizeBankTopic } from './learn-groups';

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
    /**
     * Plain-language explanation, or null when the row has none (flagged
     * rows). Reference-only in storage: new attempt records store null
     * here and the text is attached by serial lookup at read/display time
     * (attachExplanations). Records stored before that change carry the
     * text itself, which display keeps using as-is.
     */
    explanation: string | null;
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

// ---------------------------------------------------------------------------
// Student stats: computed ONLY from this user's real submitted attempts.
// ---------------------------------------------------------------------------
// Every attempt is recorded in the student's own index when it is created
// and updated when it is submitted. Dashboard, Progress, Study Plan,
// sidebar and header all read the same stats, so a student who solves 10
// questions sees exactly 10 — never an invented 184 solved /
// 71% readiness. A user with no submitted attempt has zeros and no
// readiness figure at all. Attempts submitted before this index existed
// are deliberately NOT backfilled: they were never indexed, so the index
// is the single source of truth from here on.
//
// The index is one small Blob object PER ATTEMPT (mcq-attempts/index/
// <user>/<attemptId>.json), never one shared file per user. The old design
// kept a single per-user index file updated by read-modify-write: a start
// or submit that had read the file before another submit's write landed
// overwrote the submitted entry with its stale copy, so a submitted
// attempt vanished from Dashboard/Progress (0 answered) while the
// in-memory sidebar still showed the count — the dashboard-zero bug. A
// per-attempt object cannot be clobbered by any other attempt's write:
// starting or submitting attempt B never touches attempt A's entry.
// The legacy per-user file is still read (merged, per-attempt entries
// win) so entries written before this change are not lost.
//
// Streak is consecutive days with at least one submitted attempt,
// ending today or yesterday.
export type AttemptLabel = 'diagnostic' | 'challenge' | 'mock' | 'practice' | 'learn' | 'model-test';

export interface StudentAttemptIndexEntry {
  attemptId: string;
  startedAt: string;
  submittedAt: string | null;
  label: AttemptLabel;
  mode: 'exam' | 'learn';
  topics: string[];
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  percentage: number;
  negativeScore: number;
  perTopic: Record<string, { correct: number; total: number }>;
}

export interface StudentMistake {
  serial: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  answerText: string;
  /**
   * Plain-language explanation, or null when the row has none (flagged
   * rows). Stored mistake records carry null; getStudentMistakes and
   * resolveStudentMistake attach the text by serial at read time.
   */
  explanation: string | null;
  selectedIndex: number | null;
  count: number;
  firstSeen: string;
  lastSeen: string;
  resolved: boolean;
  attemptId: string;
}

export interface StudentStats {
  answered: number;
  correct: number;
  wrong: number;
  unanswered: number;
  totalQuestions: number;
  submittedAttempts: number;
  mocksTaken: number;
  streakDays: number;
  perTopic: Record<string, { correct: number; total: number; answered: number }>;
  activity: Array<{ date: string; questions: number; correct: number }>;
  readiness: { overall: number; accuracy: number; topicsAttempted: number; topicsTotal: number } | null;
  latestMock: {
    attemptId: string;
    correct: number;
    total: number;
    percentage: number;
    submittedAt: string;
    topics: string[];
  } | null;
  challenge: { doneToday: boolean; totalDone: number; streakDays: number };
  mistakesCount: number;
  /**
   * Most recent submitted attempts, newest first, capped at 20. Built
   * from the same index entries getStudentStats already reads, so the
   * attempt-history list on Progress costs no extra Blob reads. Each
   * entry links to the existing results route for that attempt.
   */
  recentAttempts: Array<{
    attemptId: string;
    label: AttemptLabel;
    submittedAt: string;
    correct: number;
    wrong: number;
    unanswered: number;
    total: number;
    percentage: number;
    topics: string[];
  }>;
}

function studentFileKey(userId: string): string {
  return userId.replace(/[^A-Za-z0-9_-]/g, '_');
}

function attemptIndexBlobPath(userId: string): string {
  return `mcq-attempts/index/${studentFileKey(userId)}.json`;
}

function mistakesBlobPath(userId: string): string {
  return `student-mistakes/${studentFileKey(userId)}.json`;
}

async function readStudentJson<T>(blobPath: string, filePath: string): Promise<T | null> {
  try {
    if (usesBlobStore()) return await readBlobJson<T>(blobPath);
    return JSON.parse(await readFile(filePath, 'utf8')) as T;
  } catch (error) {
    if (isNodeError(error, 'ENOENT')) return null;
    if (error instanceof Error && /not found/i.test(error.message)) return null;
    throw error;
  }
}

async function writeStudentJson(blobPath: string, filePath: string, value: unknown): Promise<void> {
  const write = attemptsWriteQueue.catch(() => undefined).then(async () => {
    if (usesBlobStore()) {
      await writeBlobJson(blobPath, value);
      return;
    }
    await mkdir(path.dirname(filePath), { recursive: true });
    const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(value), { encoding: 'utf8', mode: 0o600 });
    await rename(temporaryPath, filePath);
  });
  attemptsWriteQueue = write;
  await write;
}

function attemptIndexEntryBlobPath(userId: string, attemptId: string): string {
  return `mcq-attempts/index/${studentFileKey(userId)}/${attemptId}.json`;
}

function attemptIndexEntryFilePath(userId: string, attemptId: string): string {
  return path.join(attemptsDirectory, 'index', studentFileKey(userId), `${attemptId}.json`);
}

/** One attempt's index entry, or null when it was never indexed. */
async function readIndexEntry(userId: string, attemptId: string): Promise<StudentAttemptIndexEntry | null> {
  const entry = await readStudentJson<StudentAttemptIndexEntry>(
    attemptIndexEntryBlobPath(userId, attemptId),
    attemptIndexEntryFilePath(userId, attemptId),
  );
  return entry && typeof entry.attemptId === 'string' ? entry : null;
}

async function readAttemptIndex(userId: string): Promise<StudentAttemptIndexEntry[]> {
  const byId = new Map<string, StudentAttemptIndexEntry>();
  // Legacy single-file index (written before per-attempt entries existed).
  const legacy = await readStudentJson<StudentAttemptIndexEntry[]>(
    attemptIndexBlobPath(userId),
    path.join(attemptsDirectory, 'index', `${studentFileKey(userId)}.json`),
  );
  if (Array.isArray(legacy)) {
    for (const entry of legacy) {
      if (entry && typeof entry.attemptId === 'string') byId.set(entry.attemptId, entry);
    }
  }
  // Per-attempt entries win over the legacy file: they are the newer
  // write path, and each one is written by exactly one submit/start.
  // Entries are read in parallel, not one await per entry: the old
  // sequential loop made every stats call O(attempts) round trips, so
  // the dashboard fetch got slower with every attempt the student took
  // and a full load could still show the empty stats while it ran.
  // One unreadable entry must not hide every other attempt.
  if (usesBlobStore()) {
    const prefix = `mcq-attempts/index/${studentFileKey(userId)}/`;
    const pathnames = await listBlobPathnames(prefix);
    const entries = await Promise.all(
      pathnames.map((pathname) => readBlobJson<StudentAttemptIndexEntry>(pathname).catch(() => null)),
    );
    for (const entry of entries) {
      if (entry && typeof entry.attemptId === 'string') byId.set(entry.attemptId, entry);
    }
  } else {
    const directory = path.join(attemptsDirectory, 'index', studentFileKey(userId));
    let names: string[] = [];
    try {
      names = await readdir(directory);
    } catch {
      names = [];
    }
    const entries = await Promise.all(
      names
        .filter((item) => item.endsWith('.json'))
        .map(async (name) => {
          try {
            const entry = JSON.parse(await readFile(path.join(directory, name), 'utf8')) as StudentAttemptIndexEntry;
            return entry && typeof entry.attemptId === 'string' ? entry : null;
          } catch {
            return null;
          }
        }),
    );
    for (const entry of entries) {
      if (entry) byId.set(entry.attemptId, entry);
    }
  }
  return [...byId.values()];
}

async function readStudentMistakes(userId: string): Promise<StudentMistake[]> {
  const mistakes = await readStudentJson<StudentMistake[]>(
    mistakesBlobPath(userId),
    path.join(process.cwd(), 'data', 'student-mistakes', `${studentFileKey(userId)}.json`),
  );
  return Array.isArray(mistakes) ? mistakes : [];
}

// All calendar dates in this file are Asia/Dhaka dates: the app serves
// Bangladeshi students, and a question answered at 01:30 in Dhaka is
// that day's work, not the previous day's. Stored timestamps stay UTC
// instants (ISO strings); only the date-key derivation converts, at
// computation time. The old code sliced the UTC date off the ISO
// string, so an account created 11 Dec 01:51 +06 showed "Joined Dec 10"
// and the Progress chart attributed that night's questions to Dec 10.
const DHAKA_TZ = 'Asia/Dhaka';
const dhakaDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: DHAKA_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function dateKey(iso: string): string {
  return dhakaDateFormatter.format(new Date(iso));
}

function dhakaTodayKey(): string {
  return dhakaDateFormatter.format(new Date());
}

function streakFromDates(dates: Set<string>): number {
  // Dates are Asia/Dhaka calendar days (see dateKey). The streak is
  // live if there was activity today or yesterday, in Dhaka time.
  const cursor = new Date(`${dhakaTodayKey()}T00:00:00Z`);
  if (!dates.has(cursor.toISOString().slice(0, 10))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (dates.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

function recordMistakesForResult(
  mistakes: StudentMistake[],
  result: McqExamResult,
): StudentMistake[] {
  const now = new Date().toISOString();
  for (const item of result.results) {
    if (item.selectedIndex === null || item.selectedIndex === item.correctIndex) continue;
    const existing = mistakes.find((m) => m.serial === item.serial);
    if (existing) {
      existing.count += 1;
      existing.lastSeen = now;
      existing.selectedIndex = item.selectedIndex;
      existing.attemptId = result.attemptId;
      existing.resolved = false;
      // Drop the legacy points flag an older write may have stored.
      delete (existing as unknown as Record<string, unknown>).xpAwarded;
      // Reference-only storage: a record being rewritten drops any
      // explanation text an older write may have stored. Display already
      // ignores stored text and attaches by serial at read time, so this
      // changes nothing a student sees.
      existing.explanation = null;
    } else {
      mistakes.push({
        serial: item.serial,
        topic: item.topic,
        question: item.question,
        options: item.options,
        correctIndex: item.correctIndex,
        answerText: item.answerText,
        // Stored records carry no explanation; getStudentMistakes attaches
        // it at read time from the server store.
        explanation: null,
        selectedIndex: item.selectedIndex,
        count: 1,
        firstSeen: now,
        lastSeen: now,
        resolved: false,
        attemptId: result.attemptId,
      });
    }
  }
  return mistakes;
}

async function upsertIndexEntry(userId: string, entry: StudentAttemptIndexEntry): Promise<void> {
  // Write only this attempt's own entry object. There is deliberately no
  // read-modify-write of a shared index file here: a start or submit that
  // read a shared file before another submit's write landed used to
  // overwrite the submitted entry with its stale copy (dashboard-zero).
  // This write cannot touch any other attempt's entry, and no other
  // attempt's write can touch this one.
  await writeStudentJson(
    attemptIndexEntryBlobPath(userId, entry.attemptId),
    attemptIndexEntryFilePath(userId, entry.attemptId),
    entry,
  );
}

export async function getStudentStats(userId: string): Promise<StudentStats> {
  const entries = await readAttemptIndex(userId);
  const mistakes = await readStudentMistakes(userId);
  const submitted = entries.filter((entry) => entry.submittedAt !== null);
  let answered = 0;
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;
  let totalQuestions = 0;
  const perTopic: StudentStats['perTopic'] = {};
  const activityByDate = new Map<string, { questions: number; correct: number }>();
  const submittedDates = new Set<string>();
  const challengeDates = new Set<string>();
  let challengeTotal = 0;
  let mocksTaken = 0;
  let latestMock: StudentStats['latestMock'] = null;

  for (const entry of submitted) {
    const entryAnswered = entry.correct + entry.wrong;
    answered += entryAnswered;
    correct += entry.correct;
    wrong += entry.wrong;
    unanswered += entry.unanswered;
    totalQuestions += entry.total;
    submittedDates.add(dateKey(entry.submittedAt as string));
    const day = activityByDate.get(dateKey(entry.submittedAt as string)) ?? { questions: 0, correct: 0 };
    day.questions += entryAnswered;
    day.correct += entry.correct;
    activityByDate.set(dateKey(entry.submittedAt as string), day);
    if (entry.mode === 'exam') {
      mocksTaken += 1;
      if (!latestMock || (entry.submittedAt as string) > latestMock.submittedAt) {
        latestMock = {
          attemptId: entry.attemptId,
          correct: entry.correct,
          total: entry.total,
          percentage: entry.percentage,
          submittedAt: entry.submittedAt as string,
          topics: entry.topics,
        };
      }
    }
    if (entry.label === 'challenge') {
      challengeTotal += 1;
      challengeDates.add(dateKey(entry.submittedAt as string));
    }
  }
  // Per-topic accuracy is stored on each index entry at submit time,
  // so the numbers are exact and no attempt blob has to be re-read here.
  // Keys are normalised to bank topic names: model-test entries store
  // short slugs ('prepositions', 'tense', …) which would otherwise be
  // orphan keys that no Focus Areas / Study Plan list ever matches,
  // while still inflating topicsAttempted. Merging here also repairs
  // attempts recorded before the normalisation existed.
  for (const entry of submitted) {
    for (const [topic, split] of Object.entries(entry.perTopic ?? {})) {
      const topicName = normalizeBankTopic(topic);
      const current = perTopic[topicName] ?? { correct: 0, total: 0, answered: 0 };
      current.correct += split.correct;
      current.total += split.total;
      current.answered += split.total;
      perTopic[topicName] = current;
    }
  }

  const todayKey = dhakaTodayKey();
  const activity: StudentStats['activity'] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    // Walk back from today's Dhaka date; the keys are Dhaka dates, so
    // the loop must be anchored on Dhaka today, not UTC today.
    const day = new Date(`${todayKey}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() - offset);
    const key = day.toISOString().slice(0, 10);
    const found = activityByDate.get(key);
    activity.push({ date: key, questions: found?.questions ?? 0, correct: found?.correct ?? 0 });
  }
  return {
    answered,
    correct,
    wrong,
    unanswered,
    totalQuestions,
    submittedAttempts: submitted.length,
    mocksTaken,
    streakDays: streakFromDates(submittedDates),
    perTopic,
    activity,
    // Readiness is a stated blend, not raw accuracy: 70% accuracy +
    // 30% topic coverage. A fresh account that answered 10 questions
    // on one topic at 90% used to read "90% ready", which is not
    // exam-ready; the same record now reads 70% × 90 + 30% × 2 ≈ 64%.
    // `accuracy` stays pure accuracy so the two inputs are visible
    // wherever the number is shown. The blend weights are a judgement
    // call (see the Phase 4 change log) — the formula is printed on
    // the dashboard and Progress pages, never hidden.
    readiness:
      answered >= 10
        ? {
            overall: Math.round(
              (correct / answered) * 70 +
                (Object.keys(perTopic).length / 59) * 30,
            ),
            accuracy: Math.round((correct / answered) * 100),
            topicsAttempted: Object.keys(perTopic).length,
            topicsTotal: 59,
          }
        : null,
    latestMock,
    challenge: {
      doneToday: challengeDates.has(todayKey),
      totalDone: challengeTotal,
      streakDays: streakFromDates(challengeDates),
    },
    mistakesCount: mistakes.filter((m) => !m.resolved).length,
    recentAttempts: [...submitted]
      .sort((a, b) => (b.submittedAt as string).localeCompare(a.submittedAt as string))
      .slice(0, 20)
      .map((entry) => ({
        attemptId: entry.attemptId,
        label: entry.label,
        submittedAt: entry.submittedAt as string,
        correct: entry.correct,
        wrong: entry.wrong,
        unanswered: entry.unanswered,
        total: entry.total,
        percentage: entry.percentage,
        topics: entry.topics,
      })),
  };
}

export async function getStudentMistakes(userId: string): Promise<StudentMistake[]> {
  const mistakes = await readStudentMistakes(userId);
  // Attach explanations at read time so mistakes recorded before the
  // explanations store existed get them too. Stored records are untouched.
  // Topics are normalised to bank names for the same reason as in
  // getStudentStats (model-test slugs never matched a topic list).
  const explanations = await getExplanations();
  const withExplanations = mistakes.map((mistake) => ({
    ...mistake,
    topic: normalizeBankTopic(mistake.topic),
    explanation: explanations.get(mistake.serial) ?? null,
  }));
  return [...withExplanations].sort((a, b) => (a.resolved === b.resolved ? b.lastSeen.localeCompare(a.lastSeen) : a.resolved ? 1 : -1));
}

export async function resolveStudentMistake(userId: string, serial: string): Promise<StudentMistake> {
  const mistakes = await readStudentMistakes(userId);
  const mistake = mistakes.find((m) => m.serial === serial);
  if (!mistake) throw new McqExamError('That mistake is not in your list.', 404);
  if (!mistake.resolved) {
    mistake.resolved = true;
    delete (mistake as unknown as Record<string, unknown>).xpAwarded;
    // Reference-only storage (see recordMistakesForResult): the record
    // being rewritten stores no explanation text; the return value below
    // attaches it by serial.
    mistake.explanation = null;
    await writeStudentJson(
      mistakesBlobPath(userId),
      path.join(process.cwd(), 'data', 'student-mistakes', `${studentFileKey(userId)}.json`),
      mistakes,
    );
  }
  const explanations = await getExplanations();
  return { ...mistake, explanation: explanations.get(mistake.serial) ?? null };
}

/**
 * Record a submitted attempt that was NOT created by the MCQ engine
 * (the old 9-question model tests in ExamEngine). The summary and the
 * wrong answers go into the same per-user index and mistake store, so
 * the dashboard counts them exactly once, like any other attempt.
 */
export async function recordExternalAttempt(
  userId: string,
  input: {
    attemptId: string;
    label: AttemptLabel;
    topics: string[];
    total: number;
    /** Negative marking per wrong answer for this attempt (model tests). */
    negativeMarking?: number;
    results: Array<{
      serial: string;
      topic: string;
      question: string;
      options: string[];
      selectedIndex: number | null;
      correctIndex: number;
      answerText: string;
    }>;
  },
): Promise<StudentStats> {
  if (!input.attemptId || !Array.isArray(input.results) || input.results.length === 0) {
    throw new McqExamError('A recorded attempt needs at least one question result.', 400);
  }
  const correct = input.results.filter((r) => r.selectedIndex !== null && r.selectedIndex === r.correctIndex).length;
  const wrong = input.results.filter((r) => r.selectedIndex !== null && r.selectedIndex !== r.correctIndex).length;
  const unanswered = input.results.filter((r) => r.selectedIndex === null).length;
  const negativeMarking = typeof input.negativeMarking === 'number' && input.negativeMarking > 0 ? input.negativeMarking : 0;
  const negativeScore = Math.max(0, correct - wrong * negativeMarking);
  const now = new Date().toISOString();
  // Model-test questions carry short topic slugs ('prepositions',
  // 'tense', …). Normalise them to bank topic names before the result
  // is built, so the index entry, the per-topic split and every mistake
  // recorded from this attempt use the same names the dashboard and
  // Study Plan look up. The input itself is not mutated.
  const results = input.results.map((r) => ({ ...r, topic: normalizeBankTopic(r.topic) }));
  const topics = [...new Set(results.map((r) => r.topic))];
  const result: McqExamResult = {
    attemptId: input.attemptId,
    score: correct,
    negativeScore,
    negativeMarking,
    mode: 'exam',
    correct,
    wrong,
    unanswered,
    total: results.length,
    percentage: Math.round((correct / results.length) * 100),
    timeTakenSeconds: 0,
    settings: {
      topics,
      count: results.length,
      durationMinutes: null,
      questionOrder: 'topic',
      shuffleOptions: false,
      mode: 'exam',
      negativeMarking,
    },
    perTopic: {},
    results: results.map((r) => ({
      ...r,
      correctAnswer: String.fromCharCode(65 + r.correctIndex),
      // Reference-only: no explanation text is built into this result.
      // It is never persisted or returned (only the index entry, the
      // mistakes and the stats leave this function), and model-test
      // serials are curated ids ('q-101', …) with no entry in the
      // explanations store — their "Why:" text is static content in the
      // exam definition, shown by ExamResultSummary.
      explanation: null,
    })),
  };
  for (const r of results) {
    const split = result.perTopic[r.topic] ?? { correct: 0, total: 0 };
    split.total += 1;
    if (r.selectedIndex !== null && r.selectedIndex === r.correctIndex) split.correct += 1;
    result.perTopic[r.topic] = split;
  }
  await upsertIndexEntry(userId, {
    attemptId: input.attemptId,
    startedAt: now,
    submittedAt: now,
    label: input.label,
    mode: 'exam',
    topics,
    total: results.length,
    correct,
    wrong,
    unanswered,
    percentage: result.percentage,
    negativeScore,
    perTopic: result.perTopic,
  });
  const mistakes = recordMistakesForResult(await readStudentMistakes(userId), result);
  await writeStudentJson(
    mistakesBlobPath(userId),
    path.join(process.cwd(), 'data', 'student-mistakes', `${studentFileKey(userId)}.json`),
    mistakes,
  );
  return getStudentStats(userId);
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
  /** 'exam' is timed with negative marking; 'learn' is untimed. Both hide answers until submit. */
  mode?: 'exam' | 'learn';
  /** Negative marks per wrong answer (0, 0.25 for DU, 0.5 for BCS/Bank). */
  negativeMarking?: number;
  /** Optional serials for a mistake re-test: only these questions are used. */
  serials?: string[];
  /** What kind of attempt this is, for the student's own stats (challenge / diagnostic / mock / learn). */
  label?: AttemptLabel;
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
  // Record the attempt in the student's own index so Dashboard/Progress
  // can count it even before it is submitted (submittedAt stays null
  // until submit fills in the score).
  const label: AttemptLabel =
    input.label ?? (mode === 'learn' ? 'learn' : 'mock');
  await upsertIndexEntry(input.userId, {
    attemptId: id,
    startedAt: new Date(startedAt).toISOString(),
    submittedAt: null,
    label,
    mode,
    topics: [...input.topics],
    total: selectedQuestions.length,
    correct: 0,
    wrong: 0,
    unanswered: selectedQuestions.length,
    percentage: 0,
    negativeScore: 0,
    perTopic: {},
  });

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
  if (!Array.isArray(entries) || entries.length !== 11053) {
    throw new Error('The server answer key must contain exactly 11,053 entries.');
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
      // Reference-only storage: the stored attempt record keeps the
      // serial (above) and no explanation text. attachExplanations
      // fills this in by serial lookup when the result is displayed,
      // so the same ~174-char strings are no longer duplicated into
      // every student's attempt record.
      explanation: null,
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

/**
 * Attach explanation text to a result for display, by serial lookup in
 * the central explanations store. New stored records are reference-only
 * (explanation: null, serial kept), so this is where their "Why:" text
 * comes from. Records stored before that change carry the text itself:
 * stored text wins and is returned untouched, so old attempts render
 * exactly as they did when submitted. The lookup only fills rows with
 * no stored text. Returns a copy — the stored record is never mutated
 * or rewritten by a read.
 */
async function attachExplanations(result: McqExamResult): Promise<McqExamResult> {
  if (result.results.every((item) => item.explanation?.trim())) return result;
  const explanations = await getExplanations();
  return {
    ...result,
    results: result.results.map((item) => ({
      ...item,
      explanation: item.explanation?.trim()
        ? item.explanation
        : (explanations.get(item.serial) ?? null),
    })),
  };
}

export async function submitMcqAttempt(attemptId: string, userId: string): Promise<McqExamResult> {
  const attempt = await loadAttempt(attemptId, userId);
  assertInProgress(attempt);
  const result = await scoreAttempt(attempt);
  if (attempt.submitted) throw new McqExamError('This attempt has already been submitted.', 409);
  attempt.submitted = result;
  await saveAttempt(attempt);
  // Update the student's index with the real score, and record every
  // wrong answer as a mistake — this is what Dashboard, Progress and
  // the Mistakes page now read. If the index entry is missing (attempt
  // started before the index existed), create it from the result.
  // Read only this attempt's own entry (startedAt / label from when it
  // was created) — never the whole index: a whole-index read here is what
  // let a stale copy overwrite the submitted entry.
  const entry = await readIndexEntry(userId, attemptId);
  await upsertIndexEntry(userId, {
    attemptId,
    startedAt: entry?.startedAt ?? new Date(attempt.startedAt).toISOString(),
    submittedAt: new Date().toISOString(),
    label: entry?.label ?? (attempt.mode === 'learn' ? 'learn' : 'mock'),
    mode: attempt.mode ?? 'exam',
    topics: attempt.settings.topics,
    total: result.total,
    correct: result.correct,
    wrong: result.wrong,
    unanswered: result.unanswered,
    percentage: result.percentage,
    negativeScore: result.negativeScore,
    perTopic: result.perTopic,
  });
  // Verify the submitted entry is actually readable before returning:
  // if the write did not land, write it once more (a single-entry write
  // is idempotent). A submit must never report success while the
  // dashboard would still show 0 for it.
  const verified = await readIndexEntry(userId, attemptId);
  if (!verified || verified.submittedAt === null) {
    await upsertIndexEntry(userId, {
      attemptId,
      startedAt: entry?.startedAt ?? new Date(attempt.startedAt).toISOString(),
      submittedAt: new Date().toISOString(),
      label: entry?.label ?? (attempt.mode === 'learn' ? 'learn' : 'mock'),
      mode: attempt.mode ?? 'exam',
      topics: attempt.settings.topics,
      total: result.total,
      correct: result.correct,
      wrong: result.wrong,
      unanswered: result.unanswered,
      percentage: result.percentage,
      negativeScore: result.negativeScore,
      perTopic: result.perTopic,
    });
  }
  const mistakes = recordMistakesForResult(await readStudentMistakes(userId), result);
  await writeStudentJson(
    mistakesBlobPath(userId),
    path.join(process.cwd(), 'data', 'student-mistakes', `${studentFileKey(userId)}.json`),
    mistakes,
  );
  // The stored record above is reference-only (no explanation text);
  // the response still carries the "Why:" text for immediate review.
  return attachExplanations(result);
}

export async function getSubmittedMcqResult(attemptId: string, userId: string): Promise<McqExamResult> {
  const attempt = await loadAttempt(attemptId, userId);
  if (!attempt.submitted) throw new McqExamError('This attempt has not been submitted.', 409);
  // Reference-only records get their "Why:" text by serial lookup here;
  // older records keep the text they were stored with.
  return attachExplanations(attempt.submitted);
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
