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
import { QUESTIONS } from './mock-data';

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
};

const DEFAULT_PROFILE: StudentProfile = {
  name: 'Rahim Ahmed',
  targetExam: 'University Admission (DU Unit A/B)',
  dreamInstitution: 'Dhaka University',
  streakDays: 7,
  xp: 2480,
  level: 4,
  overallMastery: 68,
  totalQuestionsPracticed: 184,
  totalExamsTaken: 6,
  goal: {
    targetExam: 'DU "KA" & "KHA" Unit Admission 2026',
    examDate: '2026-12-14T09:00:00.000Z',
    daysRemaining: 74,
    targetScore: 24,
    readinessPercentage: 71,
    dreamInstitution: 'Dhaka University (Arts & Social Science)',
    readiness: {
      syllabusCoverage: 82,
      knowledgeDepth: 74,
      knowledgeCoverage: 74,
      memoryRetention: 68,
      speedPacing: 81,
      accuracyRate: 76,
      riskControl: 61,
      overallReadiness: 71,
    },
  },
};

const DEFAULT_MASTERY: Record<string, number> = {
  'subject-verb-agreement': 78,
  'prepositions': 42,
  'tense': 85,
  'voice-change': 71,
  'synonyms-antonyms': 52,
  'sentence-correction': 64,
};

const DEFAULT_MISTAKES: Record<string, { count: number; lastFailedAt: string; resolved: boolean }> = {
  'q-101': { count: 2, lastFailedAt: new Date(Date.now() - 3600000 * 24).toISOString(), resolved: false },
  'q-103': { count: 1, lastFailedAt: new Date(Date.now() - 3600000 * 48).toISOString(), resolved: false },
  'q-105': { count: 3, lastFailedAt: new Date().toISOString(), resolved: false },
};

const DEFAULT_CALIBRATED_MISTAKES: Record<string, MistakeRecord> = {
  'q-101': {
    questionId: 'q-101',
    conceptId: 'concept-sva-distributive',
    topicId: 'subject-verb-agreement',
    count: 2,
    lastFailedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    resolved: false,
    confidence: 'sure',
    errorType: 'conceptual',
    stage: 'stage1_triggered',
    nextReviewDate: new Date(Date.now() + 3600000 * 12).toISOString(),
  },
  'q-103': {
    questionId: 'q-103',
    conceptId: 'concept-prep-competence',
    topicId: 'prepositions',
    count: 1,
    lastFailedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    resolved: false,
    confidence: 'fifty_fifty',
    errorType: 'vocabulary',
    stage: 'stage2_reviewed',
    nextReviewDate: new Date(Date.now() + 3600000 * 24).toISOString(),
  },
  'q-105': {
    questionId: 'q-105',
    conceptId: 'concept-sentence-correlative',
    topicId: 'sentence-correction',
    count: 3,
    lastFailedAt: new Date().toISOString(),
    resolved: false,
    confidence: 'guess',
    errorType: 'careless',
    stage: 'stage1_triggered',
    nextReviewDate: new Date(Date.now() + 3600000 * 6).toISOString(),
  },
};

export function getStoredProfile(): StudentProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!saved) return DEFAULT_PROFILE;
    const parsed = JSON.parse(saved);
    return { ...DEFAULT_PROFILE, ...parsed, goal: parsed.goal || DEFAULT_PROFILE.goal };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function updateStoredProfile(updates: Partial<StudentProfile>): StudentProfile {
  const current = getStoredProfile();
  const updated = { ...current, ...updates };
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
  }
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
  if (typeof window === 'undefined') return DEFAULT_MASTERY;
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.MASTERY);
    return saved ? JSON.parse(saved) : DEFAULT_MASTERY;
  } catch {
    return DEFAULT_MASTERY;
  }
}

export function updateTopicMastery(topicId: string, delta: number): void {
  const mastery = getStoredMastery();
  const current = mastery[topicId] || 50;
  const next = Math.min(100, Math.max(0, current + delta));
  mastery[topicId] = next;
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.MASTERY, JSON.stringify(mastery));
  }
}

export function getStoredMistakes(): Record<string, { count: number; lastFailedAt: string; resolved: boolean }> {
  if (typeof window === 'undefined') return DEFAULT_MISTAKES;
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.MISTAKES);
    return saved ? JSON.parse(saved) : DEFAULT_MISTAKES;
  } catch {
    return DEFAULT_MISTAKES;
  }
}

export function getCalibratedMistakes(): Record<string, MistakeRecord> {
  if (typeof window === 'undefined') return DEFAULT_CALIBRATED_MISTAKES;
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.CALIBRATED_MISTAKES);
    return saved ? JSON.parse(saved) : DEFAULT_CALIBRATED_MISTAKES;
  } catch {
    return DEFAULT_CALIBRATED_MISTAKES;
  }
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
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.CALIBRATED_MISTAKES, JSON.stringify(calibratedMistakes));
    }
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

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.CALIBRATED_MISTAKES, JSON.stringify(calibratedMistakes));
  }

  if (xpGained > 0) {
    addXP(xpGained);
  }

  return { xpGained, stabilityMultiplier, recoveryStage: stage };
}

export function recordQuestionMistake(questionId: string): void {
  const mistakes = getStoredMistakes();
  const existing = mistakes[questionId] || { count: 0, lastFailedAt: '', resolved: false };
  mistakes[questionId] = {
    count: existing.count + 1,
    lastFailedAt: new Date().toISOString(),
    resolved: false,
  };
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.MISTAKES, JSON.stringify(mistakes));
  }
}

export function resolveQuestionMistake(questionId: string): void {
  const mistakes = getStoredMistakes();
  if (mistakes[questionId]) {
    mistakes[questionId].resolved = true;
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.MISTAKES, JSON.stringify(mistakes));
    }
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
  const calibrated = getCalibratedMistakes();
  const unresolved = Object.values(calibrated).filter((m) => !m.resolved);

  const items: PriorityQueueItem[] = [];

  // 1. Misconception recovery (highest priority)
  const urgentMisconception = unresolved.find((m) => m.confidence === 'sure');
  if (urgentMisconception) {
    items.push({
      id: 'queue-misconception',
      type: 'misconception',
      title: 'Misconception Recovery: Subject-Verb Agreement',
      subtitle: 'Neither of + Plural Noun (Failed yesterday with high confidence)',
      reason: 'Calibration Alert: High confidence on incorrect answer signals a deep cognitive trap.',
      href: '/practice/mistakes',
      badge: 'Urgent Recovery',
      badgeVariant: 'destructive',
      estMinutes: 4,
      whyAmISeeingThis: {
        triggerEvent: 'Answered "Neither of the boys were" with 100% confidence on DU past paper Q14.',
        stabilityMetric: 'Cognitive stability collapsed to 0.25 (misconception penalty).',
        examWeight: 'Subject-Verb Agreement accounts for 12–15% of DU Unit A/B English marks.',
        modelVersion: 'adaptive-engine-v2.1',
      },
    });
  }

  // 2. Spaced memory retention decay (Ebbinghaus < 70%)
  items.push({
    id: 'queue-spaced',
    type: 'spaced_decay',
    title: 'Spaced Memory Retrieval: Appropriate Prepositions',
    subtitle: 'Proficient in, Weak in, & Adjective Collocations',
    reason: 'Retention threshold reached (61% estimated retrievability). Re-test now prevents forgetting.',
    href: '/practice?topic=prepositions',
    badge: 'Spaced Retrieval',
    badgeVariant: 'warning',
    estMinutes: 6,
    whyAmISeeingThis: {
      triggerEvent: 'Last reviewed 4 days ago. Ebbinghaus exponential decay threshold dropped to 61%.',
      stabilityMetric: 'Target retrievability for exam week is > 85%. Reviewing today resets stability to 9 days.',
      examWeight: 'Fixed Prepositions account for 4–6 questions in DU & BCS Preliminary.',
      modelVersion: 'adaptive-engine-v2.1',
    },
  });

  // 3. Exam Milestone Challenge
  items.push({
    id: 'queue-milestone',
    type: 'milestone',
    title: 'Target Exam Simulation: DU Quick-Fire Drill',
    subtitle: '10 High-Discrimination Questions (a > 1.5)',
    reason: 'Strengthens test pacing and negative marking discipline.',
    href: '/practice?mode=speed',
    badge: 'Exam Drill',
    badgeVariant: 'default',
    estMinutes: 8,
    whyAmISeeingThis: {
      triggerEvent: 'Speed index at 62/100; pace benchmark is 34s/question vs 45s target.',
      stabilityMetric: 'Timed conditions train risk-control and negative marking discipline.',
      examWeight: 'Direct simulation for 2026 DU Admission Exam.',
      modelVersion: 'adaptive-engine-v2.1',
    },
  });

  return items;
}


export function getSavedWordIds(): string[] {
  if (typeof window === 'undefined') return ['vocab-1', 'vocab-4'];
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.SAVED_WORDS);
    return saved ? JSON.parse(saved) : ['vocab-1', 'vocab-4'];
  } catch {
    return ['vocab-1', 'vocab-4'];
  }
}

export function toggleSaveWord(wordId: string): boolean {
  const words = getSavedWordIds();
  const exists = words.includes(wordId);
  const updated = exists ? words.filter((id) => id !== wordId) : [...words, wordId];
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.SAVED_WORDS, JSON.stringify(updated));
  }
  return !exists;
}

export function getExamAttempts(): ExamAttempt[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function recordExamAttempt(attempt: ExamAttempt): void {
  const attempts = getExamAttempts();
  const updated = [attempt, ...attempts];
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(updated));
  }
  const profile = getStoredProfile();
  updateStoredProfile({ totalExamsTaken: profile.totalExamsTaken + 1 });
}

