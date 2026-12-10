'use client';

import {
  StudentProfile,
  ExamAttempt,
  ConfidenceLevel,
  ErrorType,
  RecoveryStage,
  MistakeRecord,
  Question,
} from './types';
import { QUESTIONS, TOPICS } from './mock-data';
import { getAuthenticatedUser } from './auth';
import { getExamConfig } from './exam-catalog';

const STORAGE_KEYS = {
  PROFILE: 'english_student_profile',
  MISTAKES: 'english_student_mistakes',
  CALIBRATED_MISTAKES: 'english_calibrated_mistakes',
  CONCEPT_MASTERY: 'english_concept_mastery',
  BOOKMARKS: 'english_saved_bookmarks',
  SAVED_WORDS: 'english_saved_words',
  MASTERY: 'english_topic_mastery',
  ATTEMPTS: 'english_exam_attempts',
  ACTIVITY: 'english_study_activity',
  PRACTICE_SESSION: 'english_practice_session',
};

// The demo account starts with ZERO real activity. There is no invented
// 184 solved, 2,480 XP, 7-day streak, 71% readiness or Dec 14, 2026 exam
// date: the server user record has no exam date set, and readiness is
// only computed from real submitted attempts (see lib/student-stats.ts).
// Any numbers shown on Dashboard / Progress / sidebar come from there.
const DEFAULT_PROFILE: StudentProfile = {
  name: 'Rahim Ahmed',
  targetExam: 'DU KHA Unit',
  dreamInstitution: 'Dhaka University',
  streakDays: 0,
  xp: 0,
  level: 1,
  overallMastery: 0,
  totalQuestionsPracticed: 0,
  totalExamsTaken: 0,
  goal: {
    targetExam: 'DU KHA Unit',
    // No exam date set and no readiness measured yet: honest zeroes, not
    // an invented Dec 14, 2026 date or 71% readiness.
    examDate: '',
    daysRemaining: 0,
    targetScore: 24,
    dreamInstitution: 'Dhaka University (Arts & Social Science)',
    readinessPercentage: 0,
    readiness: {
      syllabusCoverage: 0,
      knowledgeDepth: 0,
      knowledgeCoverage: 0,
      memoryRetention: 0,
      speedPacing: 0,
      accuracyRate: 0,
      riskControl: 0,
      overallReadiness: 0,
    },
  },
};

const EMPTY_PROFILE: StudentProfile = {
  name: 'Student',
  targetExam: 'Choose a target exam',
  streakDays: 0,
  xp: 0,
  level: 1,
  overallMastery: 0,
  totalQuestionsPracticed: 0,
  totalExamsTaken: 0,
};

const DEMO_STUDENT_ID = 'usr_demo_student';

function getCurrentUserId(): string | null {
  return getAuthenticatedUser()?.id ?? null;
}

export function isDemoStudent(): boolean {
  return getCurrentUserId() === DEMO_STUDENT_ID;
}

function readState<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;

  const userId = getCurrentUserId();
  if (!userId) return fallback;

  try {
    const saved = localStorage.getItem(`${key}:${userId}`);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (
        parsed === null ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed) !== Array.isArray(fallback)
      ) {
        throw new TypeError('Stored value has an unexpected JSON shape.');
      }
      return parsed as T;
    }
  } catch (error) {
    console.error(`Unable to read student state "${key}".`, error);
  }

  return fallback;
}

function writeState<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;

  const userId = getCurrentUserId();
  if (!userId) return;

  try {
    localStorage.setItem(`${key}:${userId}`, JSON.stringify(value));
  } catch (error) {
    console.error(`Unable to save student state "${key}".`, error);
  }
}

// No sample mastery: a topic only has a mastery score after the
// student has actually answered questions in it.
const DEFAULT_MASTERY: Record<string, number> = {};

// No sample mistakes: the recovery list starts empty and only fills
// with questions this student really missed (server-side, on submit).
const DEFAULT_MISTAKES: Record<string, { count: number; lastFailedAt: string; resolved: boolean }> = {};

const DEFAULT_CALIBRATED_MISTAKES: Record<string, MistakeRecord> = {};

export function getStoredProfile(): StudentProfile {
  const user = typeof window === 'undefined' ? null : getAuthenticatedUser();
  const fallback = user?.id === DEMO_STUDENT_ID
    ? DEFAULT_PROFILE
    : {
      ...EMPTY_PROFILE,
      name: user?.name || EMPTY_PROFILE.name,
      targetExam: user?.primaryExamGoalId
        ? getExamConfig(user.primaryExamGoalId).name
        : EMPTY_PROFILE.targetExam,
    };
  const saved = readState<Partial<StudentProfile>>(STORAGE_KEYS.PROFILE, fallback);
  return { ...fallback, ...saved };
}

export function updateStoredProfile(updates: Partial<StudentProfile>): StudentProfile {
  const current = getStoredProfile();
  const updated = { ...current, ...updates };
  writeState(STORAGE_KEYS.PROFILE, updated);
  return updated;
}

export function addXP(amount: number): number {
  const profile = getStoredProfile();
  const newXP = profile.xp + amount;
  const newLevel = Math.floor(newXP / 700) + 1;
  updateStoredProfile({ xp: newXP, level: newLevel });
  return newXP;
}

export function getStoredMastery(): Record<string, number> {
  const fallback = getCurrentUserId() === DEMO_STUDENT_ID ? DEFAULT_MASTERY : {};
  return readState(STORAGE_KEYS.MASTERY, fallback);
}

export function updateTopicMastery(topicId: string, delta: number): void {
  const mastery = getStoredMastery();
  const current = mastery[topicId] || 50;
  const next = Math.min(100, Math.max(0, current + delta));
  mastery[topicId] = next;
  writeState(STORAGE_KEYS.MASTERY, mastery);
  const values = Object.values(mastery);
  updateStoredProfile({ overallMastery: Math.round(values.reduce((sum, score) => sum + score, 0) / values.length) });
}

export function getStoredMistakes(): Record<string, { count: number; lastFailedAt: string; resolved: boolean }> {
  const fallback = getCurrentUserId() === DEMO_STUDENT_ID ? DEFAULT_MISTAKES : {};
  return readState(STORAGE_KEYS.MISTAKES, fallback);
}

export function getCalibratedMistakes(): Record<string, MistakeRecord> {
  const fallback = getCurrentUserId() === DEMO_STUDENT_ID ? DEFAULT_CALIBRATED_MISTAKES : {};
  return readState(STORAGE_KEYS.CALIBRATED_MISTAKES, fallback);
}

export function confirmStudentErrorReason(
  questionId: string,
  reason: 'careless_click' | 'misread_stem' | 'unknown_rule' | 'confusing_distractor' | 'time_panic'
): void {
  const calibratedMistakes = getCalibratedMistakes();
  if (calibratedMistakes[questionId]) {
    calibratedMistakes[questionId].studentConfirmedReason = reason;
    if (reason === 'careless_click' || reason === 'misread_stem') {
      calibratedMistakes[questionId].errorType = 'careless';
    } else if (reason === 'unknown_rule') {
      calibratedMistakes[questionId].errorType = 'conceptual';
    }
    writeState(STORAGE_KEYS.CALIBRATED_MISTAKES, calibratedMistakes);
  }
}

export function recordCalibratedAnswer(params: {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  confidence: ConfidenceLevel;
  timeSpentSeconds?: number;
  errorType?: ErrorType;
}): { xpGained: number; stabilityMultiplier: number; recoveryStage: RecoveryStage } {
  const { questionId, isCorrect, confidence, errorType } = params;
  const question = QUESTIONS.find((q) => q.id === questionId);
  const topicId = question?.topicId || 'grammar';

  let xpGained = 0;
  let stabilityMultiplier = 1.0;
  let stage: RecoveryStage = isCorrect ? 'healthy' : 'stage1_triggered';

  if (isCorrect) {
    if (confidence === 'sure') {
      xpGained = 20;
      stabilityMultiplier = 1.2;
      updateTopicMastery(topicId, 3);
    } else if (confidence === 'fifty_fifty') {
      xpGained = 15;
      stabilityMultiplier = 1.0;
      updateTopicMastery(topicId, 2);
    } else {
      // lucky guess
      xpGained = 10;
      stabilityMultiplier = 0.5;
      updateTopicMastery(topicId, 1);
    }
    resolveQuestionMistake(questionId);
    stage = 'healthy';
  } else {
    // Error
    xpGained = 0;
    if (confidence === 'sure') {
      // Dangerous misconception: confidence was high, but answer failed
      stabilityMultiplier = 0.25;
      updateTopicMastery(topicId, -2);
      stage = 'stage1_triggered';
    } else if (confidence === 'fifty_fifty') {
      stabilityMultiplier = 0.6;
      updateTopicMastery(topicId, -1);
      stage = 'stage1_triggered';
    } else {
      stabilityMultiplier = 0.8;
      stage = 'stage1_triggered';
    }
    recordQuestionMistake(questionId);
  }

  // Update calibrated mistake ledger
  const calibratedMistakes = getCalibratedMistakes();
  const existing = calibratedMistakes[questionId];

  if (!isCorrect) {
    calibratedMistakes[questionId] = {
      questionId,
      conceptId: question?.conceptId,
      topicId,
      count: (existing?.count || 0) + 1,
      lastFailedAt: new Date().toISOString(),
      resolved: false,
      confidence,
      errorType: errorType || (confidence === 'sure' ? 'conceptual' : 'careless'),
      stage: 'stage1_triggered',
      nextReviewDate: new Date(Date.now() + 3600000 * 24).toISOString(),
    };
  } else if (existing && !existing.resolved) {
    // Advance recovery stage
    const nextStage: RecoveryStage =
      existing.stage === 'stage1_triggered'
        ? 'stage2_reviewed'
        : existing.stage === 'stage2_reviewed'
        ? 'stage3_isomorphic'
        : existing.stage === 'stage3_isomorphic'
        ? 'stage4_spaced'
        : 'healthy';

    calibratedMistakes[questionId] = {
      ...existing,
      resolved: nextStage === 'healthy',
      stage: nextStage,
    };
  }

  writeState(STORAGE_KEYS.CALIBRATED_MISTAKES, calibratedMistakes);

  if (xpGained > 0) {
    addXP(xpGained);
  }
  recordStudyActivity(isCorrect);

  return { xpGained, stabilityMultiplier, recoveryStage: stage };
}

export interface StudyActivityDay {
  date: string;
  questions: number;
  correct: number;
}

export interface StoredPracticeSession {
  topicId: string;
  difficulty: 'all' | 'easy' | 'medium' | 'hard';
  questionCount: number;
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, { selectedOptionId: string; isCorrect: boolean }>;
}

export function getStoredPracticeSession(): StoredPracticeSession | null {
  return readState<StoredPracticeSession | null>(STORAGE_KEYS.PRACTICE_SESSION, null);
}

export function savePracticeSession(session: StoredPracticeSession): void {
  writeState(STORAGE_KEYS.PRACTICE_SESSION, session);
}

export function clearPracticeSession(): void {
  const userId = getCurrentUserId();
  if (typeof window === 'undefined' || !userId) return;
  try {
    localStorage.removeItem(`${STORAGE_KEYS.PRACTICE_SESSION}:${userId}`);
  } catch (error) {
    console.error('Unable to clear the saved practice session.', error);
  }
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function recordStudyActivity(isCorrect: boolean): void {
  const today = localDateKey(new Date());
  const activity = readState<StudyActivityDay[]>(STORAGE_KEYS.ACTIVITY, []);
  const todayActivity = activity.find((item) => item.date === today);

  if (todayActivity) {
    todayActivity.questions += 1;
    todayActivity.correct += isCorrect ? 1 : 0;
  } else {
    activity.push({ date: today, questions: 1, correct: isCorrect ? 1 : 0 });
  }

  writeState(STORAGE_KEYS.ACTIVITY, activity);

  const activeDates = new Set(activity.filter((item) => item.questions > 0).map((item) => item.date));
  const cursor = new Date();
  if (!activeDates.has(today)) cursor.setDate(cursor.getDate() - 1);
  let streakDays = 0;
  while (activeDates.has(localDateKey(cursor))) {
    streakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const profile = getStoredProfile();
  updateStoredProfile({
    totalQuestionsPracticed: profile.totalQuestionsPracticed + 1,
    streakDays,
  });
}

export function getStudyActivity(days = 7): StudyActivityDay[] {
  const activity = readState<StudyActivityDay[]>(STORAGE_KEYS.ACTIVITY, []);
  const byDate = new Map(activity.map((item) => [item.date, item]));
  const today = new Date();

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (days - index - 1));
    const key = localDateKey(date);
    return byDate.get(key) || { date: key, questions: 0, correct: 0 };
  });
}

export function recordQuestionMistake(questionId: string): void {
  const mistakes = getStoredMistakes();
  const existing = mistakes[questionId] || { count: 0, lastFailedAt: '', resolved: false };
  mistakes[questionId] = {
    count: existing.count + 1,
    lastFailedAt: new Date().toISOString(),
    resolved: false,
  };
  writeState(STORAGE_KEYS.MISTAKES, mistakes);
}

export function resolveQuestionMistake(questionId: string): void {
  const mistakes = getStoredMistakes();
  if (mistakes[questionId]) {
    mistakes[questionId].resolved = true;
    writeState(STORAGE_KEYS.MISTAKES, mistakes);
  }
}

export function getMistakeQuestions(): Question[] {
  const mistakes = getStoredMistakes();
  const unresolvedIds = Object.keys(mistakes).filter((id) => !mistakes[id].resolved);
  return QUESTIONS.filter((q) => unresolvedIds.includes(q.id));
}

export interface PriorityQueueItem {
  id: string;
  type: 'misconception' | 'spaced_decay' | 'milestone';
  title: string;
  subtitle: string;
  reason: string;
  href: string;
  badge: string;
  badgeVariant: 'destructive' | 'warning' | 'default' | 'success';
  estMinutes: number;
  whyAmISeeingThis: {
    triggerEvent: string;
    stabilityMetric: string;
    examWeight: string;
    modelVersion: string;
  };
}

export function getPriorityStudyQueue(): PriorityQueueItem[] {
  // Only real, unresolved mistakes this student actually made — recorded
  // on submit. No invented triggers, no "DU past paper Q14", no
  // Ebbinghaus decay percentages, no discrimination scores. With no
  // mistakes there is no queue at all (the dashboard shows its empty
  // state instead).
  const calibrated = getCalibratedMistakes();
  const unresolved = Object.values(calibrated).filter((m) => !m.resolved);
  const items: PriorityQueueItem[] = [];
  unresolved.slice(0, 3).forEach((mistake) => {
    const topic = TOPICS.find((item) => item.id === mistake.topicId);
    items.push({
      id: `queue-mistake-${mistake.questionId}`,
      type: 'misconception',
      title: `Review ${topic?.title || 'a missed question'}`,
      subtitle: `${mistake.count} previous ${mistake.count === 1 ? 'mistake' : 'mistakes'} recorded`,
      reason: 'This question is still in your mistake-recovery list.',
      href: '/practice/mistakes',
      badge: 'Mistake review',
      badgeVariant: 'warning',
      estMinutes: 4,
      whyAmISeeingThis: {
        triggerEvent: `Question ${mistake.questionId} was answered incorrectly.`,
        stabilityMetric: 'No retention score is calculated for this item.',
        examWeight: topic ? `Topic: ${topic.title}.` : 'Topic weight is not available.',
        modelVersion: 'recorded-from-your-submitted-attempts',
      },
    });
  });
  return items;
}


export function getSavedWordIds(): string[] {
  const fallback: string[] = []; // No sample saved words.
  return readState(STORAGE_KEYS.SAVED_WORDS, fallback);
}

export function toggleSaveWord(wordId: string): boolean {
  const words = getSavedWordIds();
  const exists = words.includes(wordId);
  const updated = exists ? words.filter((id) => id !== wordId) : [...words, wordId];
  writeState(STORAGE_KEYS.SAVED_WORDS, updated);
  return !exists;
}

export function getExamAttempts(): ExamAttempt[] {
  return readState(STORAGE_KEYS.ATTEMPTS, []);
}

export function recordExamAttempt(attempt: ExamAttempt): void {
  const attempts = getExamAttempts();
  const updated = [attempt, ...attempts];
  writeState(STORAGE_KEYS.ATTEMPTS, updated);
  const profile = getStoredProfile();
  updateStoredProfile({ totalExamsTaken: profile.totalExamsTaken + 1 });
}

