export type ReviewStatus = 'needs-review' | 'approved' | 'rejected';

export interface ReviewRecord {
  id: string;
  subject: string;
  subtopic: string;
  question: string;
  options: Record<'A' | 'B' | 'C' | 'D', string>;
  answer: 'A' | 'B' | 'C' | 'D' | null;
  explanation: string;
  status: ReviewStatus;
  confidence: number;
  source: {
    file: string;
    page: number;
    chapter: string;
  };
}

const STORAGE_KEY = 'english_content_review_queue';

const SEED_RECORDS: ReviewRecord[] = [
  {
    id: 'master-review-0001',
    subject: 'tenses',
    subtopic: 'mixed tenses',
    question: 'Choose the correct form: He _____ here since morning.',
    options: { A: 'works', B: 'has been working', C: 'worked', D: 'is working' },
    answer: 'B',
    explanation: '',
    status: 'needs-review',
    confidence: 0.67,
    source: { file: 'Master English (Jahangir Alam) [Unlocked]-1-300.pdf', page: 100, chapter: 'verb' },
  },
  {
    id: 'master-review-0002',
    subject: 'voice',
    subtopic: 'passive voice',
    question: 'Choose the correct passive form: “The boy pleased us.”',
    options: { A: 'We were pleased by the boy.', B: 'We were pleased at the boy.', C: 'We were pleased with the boy.', D: 'We were pleased to the boy.' },
    answer: 'C',
    explanation: '',
    status: 'needs-review',
    confidence: 0.72,
    source: { file: 'Master English (Jahangir Alam) [Unlocked]-301-599.pdf', page: 397, chapter: 'voice' },
  },
  {
    id: 'master-review-0003',
    subject: 'parts-of-speech',
    subtopic: 'word usage',
    question: 'He is a man of ____.',
    options: { A: 'parts', B: 'parting', C: 'parted', D: 'part' },
    answer: null,
    explanation: '',
    status: 'needs-review',
    confidence: 0.42,
    source: { file: 'Master English (Jahangir Alam) [Unlocked]-1-300.pdf', page: 4, chapter: 'parts of speech' },
  },
];

function isReviewRecord(value: unknown): value is ReviewRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as Partial<ReviewRecord>;
  return (
    typeof record.id === 'string' &&
    typeof record.question === 'string' &&
    typeof record.subject === 'string' &&
    typeof record.status === 'string' &&
    typeof record.source?.file === 'string' &&
    typeof record.source?.page === 'number'
  );
}

export function getReviewRecords(): ReviewRecord[] {
  if (typeof window === 'undefined') return SEED_RECORDS;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return SEED_RECORDS;

  const parsed: unknown = JSON.parse(stored);
  return Array.isArray(parsed) && parsed.every(isReviewRecord) ? parsed : SEED_RECORDS;
}

export function saveReviewRecords(records: ReviewRecord[]): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }
}

export function updateReviewRecord(id: string, updates: Partial<ReviewRecord>): ReviewRecord[] {
  const next = getReviewRecords().map((record) =>
    record.id === id ? { ...record, ...updates, source: { ...record.source, ...(updates.source || {}) } } : record
  );
  saveReviewRecords(next);
  return next;
}
