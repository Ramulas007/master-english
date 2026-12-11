// Practice Engine: the daily loop that drives the Academy home.
//
// Diagnostic (10 questions / 10 minutes) -> weak-topic drill -> full mock
// -> mistake re-test. One per-topic mastery score is shared across Learn,
// Practice and Mock through the mastery record in store.ts. Challenge,
// streak and vocabulary SRS state live in localStorage (per user, same
// pattern as store.ts). Nothing here contains answer keys.

import { getAuthenticatedUser } from './auth';
import { LEARN_TOPICS, type LearnTopic } from './learn-groups';

export type ExamMode = 'exam' | 'learn';

export interface MockPreset {
  id: string;
  track: 'du' | 'bcs' | 'bank';
  trackLabel: string;
  count: 25 | 50 | 100;
  durationMinutes: number;
  negativeMarking: number;
  topics: string[];
}

// Topic mixes follow the real exam weighting: DU leans on grammar and
// prepositions, BCS adds literature, Bank leans on vocabulary and analogy.
const DU_TOPICS = [
  'Right Form of Verb',
  'Appropriate Prepositions',
  'Subject-Verb Agreement',
  'Idioms & Phrases',
  'Synonym',
  'Translation',
  'Voice',
  'Narration/Speech',
  'Preposition',
  'Noun',
  'Correct Spelling',
  'Articles',
];

const BCS_TOPICS = [
  'Literature, Literary terms, Titles, Authors & their works',
  'Right Form of Verb',
  'Appropriate Prepositions',
  'Idioms & Phrases',
  'Synonym',
  'Antonym',
  'Figures of Speech',
  'Quotations',
  'Correction',
  'Conditional Sentence',
  'Preposition',
  'Proverbs',
];

const BANK_TOPICS = [
  'Analogy',
  'Synonym',
  'Antonym',
  'Substitution/Single Word',
  'Right Form of Verb',
  'Appropriate Prepositions',
  'Idioms & Phrases',
  'Group Verbs/Phrasal verbs/Verbal Idioms',
  'Vocabulary',
  'Correct Spelling',
  'Sentence',
  'Voice',
];

export const MOCK_PRESETS: MockPreset[] = (['du', 'bcs', 'bank'] as const).flatMap((track) => {
  const base = track === 'du'
    ? { trackLabel: 'DU Admission', topics: DU_TOPICS, negativeMarking: 0.25, durationMinutes: 25 }
    : track === 'bcs'
      ? { trackLabel: 'BCS Preliminary', topics: BCS_TOPICS, negativeMarking: 0.5, durationMinutes: 35 }
      : { trackLabel: 'Bank Officer', topics: BANK_TOPICS, negativeMarking: 0.5, durationMinutes: 20 };
  return ([25, 50, 100] as const).map((count) => ({
    id: `${track}-${count}`,
    track,
    ...base,
    count,
  }));
});

export const DIAGNOSTIC_TOPICS = [
  'Right Form of Verb',
  'Appropriate Prepositions',
  'Idioms & Phrases',
  'Synonym',
  'Subject-Verb Agreement',
];

export const DIAGNOSTIC_COUNT = 10;
export const DIAGNOSTIC_MINUTES = 10;
export const DAILY_CHALLENGE_COUNT = 10;

export function getWeakestTopic(mastery: Record<string, number>): LearnTopic | null {
  const entries = Object.entries(mastery);
  if (entries.length === 0) {
    return LEARN_TOPICS.find((item) => item.topic === 'Right Form of Verb') ?? LEARN_TOPICS[0];
  }
  const weakest = entries
    .map(([key, score]) => ({ key, score }))
    .sort((a, b) => a.score - b.score)[0];
  // Mastery keys are legacy topic ids/slugs; match by slug where possible.
  const bySlug = LEARN_TOPICS.find((item) => item.slug === weakest.key);
  if (bySlug) return bySlug;
  const legacyMap: Record<string, string> = {
    'subject-verb-agreement': 'Subject-Verb Agreement',
    prepositions: 'Appropriate Prepositions',
    tense: 'Right Form of Verb',
    'voice-change': 'Voice',
    'synonyms-antonyms': 'Synonym',
    'sentence-correction': 'Correction',
  };
  const mapped = legacyMap[weakest.key];
  return LEARN_TOPICS.find((item) => item.topic === mapped) ?? LEARN_TOPICS[0];
}

export function getWeakestScore(mastery: Record<string, number>): number | null {
  const values = Object.values(mastery);
  return values.length ? Math.min(...values) : null;
}

// --- Daily challenge + streak (localStorage, per user) ----------------------

const CHALLENGE_KEY = 'master-english-daily-challenge';
const STREAK_KEY = 'master-english-challenge-streak';

export interface ChallengeState {
  lastDoneDate: string | null;
  streakDays: number;
  totalDone: number;
}

function userSuffix(): string {
  const user = typeof window === 'undefined' ? null : getAuthenticatedUser();
  return user?.id ? `:${user.id}` : '';
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(`${key}${userSuffix()}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${key}${userSuffix()}`, JSON.stringify(value));
  } catch {
    // Storage full or unavailable: the challenge simply is not persisted.
  }
}

// Calendar date in Asia/Dhaka, not the device's local timezone: the
// app serves Bangladeshi students, and the server counts activity by
// Dhaka dates (see mcq-exams.server.ts), so client-side "today" must
// be the same day or the challenge, vocab due dates and next-mock
// maths disagree with the server by a day after midnight UTC.
const dhakaDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Dhaka',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function localDateKey(date: Date): string {
  return dhakaDateFormatter.format(date);
}

export function getChallengeState(): ChallengeState {
  return readJson<ChallengeState>(CHALLENGE_KEY, { lastDoneDate: null, streakDays: 0, totalDone: 0 });
}

export function isChallengeDoneToday(): boolean {
  return getChallengeState().lastDoneDate === localDateKey(new Date());
}

export function recordChallengeDone(): ChallengeState {
  const state = getChallengeState();
  const today = localDateKey(new Date());
  if (state.lastDoneDate === today) return state;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const next: ChallengeState = {
    lastDoneDate: today,
    streakDays: state.lastDoneDate === localDateKey(yesterday) ? state.streakDays + 1 : 1,
    totalDone: state.totalDone + 1,
  };
  writeJson(CHALLENGE_KEY, next);
  return next;
}

export function getChallengeStreak(): number {
  return readJson<number>(STREAK_KEY, getChallengeState().streakDays);
}

// --- Vocabulary spaced repetition: 1 / 3 / 7 / 14-day ladder ---------------

export const SRS_LADDER_DAYS = [1, 3, 7, 14];

export interface VocabCardState {
  word: string;
  rung: number; // 0 = new, 1..4 = ladder rungs
  dueDate: string; // YYYY-MM-DD
  source: 'cluster' | 'mock-mistake' | 'saved';
}

const VOCAB_DECK_KEY = 'master-english-vocab-deck';

export function getVocabDeck(): VocabCardState[] {
  return readJson<VocabCardState[]>(VOCAB_DECK_KEY, []);
}

export function saveVocabCard(card: VocabCardState): boolean {
  const deck = getVocabDeck();
  if (deck.some((item) => item.word.toLowerCase() === card.word.toLowerCase())) return false;
  deck.push(card);
  writeJson(VOCAB_DECK_KEY, deck);
  return true;
}

export function removeVocabCard(word: string): boolean {
  const deck = getVocabDeck();
  const kept = deck.filter((item) => item.word.toLowerCase() !== word.toLowerCase());
  if (kept.length === deck.length) return false;
  writeJson(VOCAB_DECK_KEY, kept);
  return true;
}

/**
 * A deck card must be a real word or short phrase. Missed mock answers are
 * saved verbatim as cards, and for idiom questions the answer text can be a
 * garbled OCR fragment ("negligible difference AVA HET") — that is not a
 * word and must never become a flashcard. Rules: 1–3 words, letters/spaces/
 * hyphens/apostrophes only, every word at least 2 letters, and no short
 * all-caps fragment (OCR junk such as AVA / HET, 3 letters or fewer).
 * Longer all-caps words are real cluster words — LAUD is 4 letters — and
 * must pass: the deck prune runs on every load, so rejecting them silently
 * undid a cluster save the moment the page reloaded (the toast still said
 * "saved to your deck"). Judgement call — see the Phase 5 change log.
 */
export function isValidVocabWord(word: string): boolean {
  const text = word.trim();
  if (text.length < 2 || text.length > 40) return false;
  if (!/^[A-Za-z][A-Za-z'’\- ]*$/.test(text)) return false;
  const words = text.split(/\s+/);
  if (words.length < 1 || words.length > 3) return false;
  return words.every((w) => {
    const letters = w.replace(/['’\-]/g, '');
    if (letters.length < 2) return false;
    if (/^[A-Z]{2,}$/.test(letters) && letters.length <= 3) return false;
    return true;
  });
}

/** Auto-save a word missed in a mock into the flashcard deck. Returns false when the text is not a real word and was not saved. */
export function saveMissedWord(word: string): boolean {
  if (!isValidMockMistakeWord(word)) return false;
  const today = new Date();
  return saveVocabCard({ word: word.trim(), rung: 0, dueDate: localDateKey(today), source: 'mock-mistake' });
}

/**
 * A mock-mistake card must be a single word. The deck is a vocabulary
 * deck: its cards are headwords to learn, not answer phrases. The old
 * 1–3-word rule let definition phrases through ("Economic slow down",
 * "take into") — real English, but not words, and they polluted the
 * deck. Judgement call — see the Phase 6 change log. Single-word
 * answers from vocab topics ("Unimportant") still save: they are
 * genuine words from a substitution question.
 */
export function isValidMockMistakeWord(word: string): boolean {
  const text = word.trim();
  if (/\s/.test(text)) return false;
  return isValidVocabWord(text);
}

/**
 * Drop cards that fail the real-word check (legacy garbage saved before
 * the filter existed). Multi-word mock-mistake cards are dropped too:
 * they were saved under the old 1–3-word rule and are answer phrases,
 * not headwords. Returns how many were removed.
 */
export function pruneVocabDeck(): number {
  const deck = getVocabDeck();
  const kept = deck.filter((card) =>
    card.source === 'mock-mistake' ? isValidMockMistakeWord(card.word) : isValidVocabWord(card.word),
  );
  if (kept.length === deck.length) return 0;
  writeJson(VOCAB_DECK_KEY, kept);
  return deck.length - kept.length;
}

export function getDueVocabCards(): VocabCardState[] {
  const today = localDateKey(new Date());
  return getVocabDeck().filter((card) => card.dueDate <= today);
}

export function advanceVocabCard(word: string, remembered: boolean): void {
  const deck = getVocabDeck();
  const card = deck.find((item) => item.word.toLowerCase() === word.toLowerCase());
  if (!card) return;
  if (remembered) {
    card.rung = Math.min(card.rung + 1, SRS_LADDER_DAYS.length);
  } else {
    card.rung = 0;
  }
  const due = new Date();
  const days = card.rung === 0 ? 1 : SRS_LADDER_DAYS[Math.min(card.rung - 1, SRS_LADDER_DAYS.length - 1)];
  due.setDate(due.getDate() + days);
  card.dueDate = localDateKey(due);
  writeJson(VOCAB_DECK_KEY, deck);
}
