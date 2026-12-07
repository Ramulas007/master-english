import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import type { ReviewRecord, ReviewStatus } from '@/lib/content-review';
import { getSessionFromRequest } from '@/lib/session.server';

const DATA_PATH = path.join(process.cwd(), 'data', 'content-review', 'records.json');
const AUDIT_PATH = path.join(process.cwd(), 'data', 'content-review', 'audit.jsonl');
const ADMIN_ROLES = new Set(['admin', 'super_admin', 'editor', 'reviewer']);
const SUBJECTS = new Set([
  'parts-of-speech',
  'pronouns',
  'verbs',
  'tenses',
  'voice',
  'narration',
  'prepositions',
  'subject-verb-agreement',
  'conditionals',
  'modals',
  'gerund-participle',
  'correction',
  'spelling',
  'vocabulary',
  'synonyms',
  'antonyms',
  'idioms',
  'foreign-phrases',
  'substitution-single-word',
  'proverbs',
  'translation',
  'analogy',
  'literature',
  'sentence-structure',
  'punctuation',
  'miscellaneous',
  'uncategorized',
  'needs-review',
]);

function getAdminSession(request: Request): { userId: string; role: string } | null {
  const session = getSessionFromRequest(request);
  return session && ADMIN_ROLES.has(session.role)
    ? { userId: session.userId, role: session.role }
    : null;
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  return !origin || origin === new URL(request.url).origin;
}

function normalizeRecord(record: ReviewRecord): ReviewRecord {
  return {
    ...record,
    question: record.question || '',
    subtopic: record.subtopic || '',
    explanation: record.explanation || '',
    revision: record.revision || 1,
    updatedAt: record.updatedAt || new Date(0).toISOString(),
    options: {
      A: record.options?.A || '',
      B: record.options?.B || '',
      C: record.options?.C || '',
      D: record.options?.D || '',
    },
  };
}

function validateRecord(record: ReviewRecord): string | null {
  if (!['needs-review', 'approved', 'rejected'].includes(record.status)) return 'Invalid review status.';
  if (!record.question.trim()) return 'Question text is required.';
  if (!SUBJECTS.has(record.subject)) return 'Subject is not in the controlled taxonomy.';
  if (!record.subtopic.trim()) return 'Subtopic is required.';
  if (Object.values(record.options).some((option) => !option.trim())) return 'All four options are required.';
  if (record.answer && !['A', 'B', 'C', 'D'].includes(record.answer)) return 'Answer must be A, B, C, or D.';
  if (record.status === 'approved' && (!record.answer || !record.explanation.trim())) {
    return 'Approved records require a verified answer and explanation.';
  }
  if (!record.source.file || !record.source.page || !record.source.chapter) return 'Source provenance is required.';
  return null;
}

async function readRecords(): Promise<ReviewRecord[]> {
  const contents = await fs.readFile(DATA_PATH, 'utf8');
  return (JSON.parse(contents) as ReviewRecord[]).map(normalizeRecord);
}

async function writeRecords(records: ReviewRecord[]): Promise<void> {
  const temporaryPath = `${DATA_PATH}.tmp`;
  await fs.writeFile(temporaryPath, JSON.stringify(records), 'utf8');
  await fs.rename(temporaryPath, DATA_PATH);
}

async function writeAudit(event: Record<string, unknown>): Promise<void> {
  await fs.appendFile(AUDIT_PATH, `${JSON.stringify(event)}\n`, 'utf8');
}

export async function GET(request: Request) {
  if (!getAdminSession(request)) return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page') || '1'));
  const pageSize = Math.min(100, Math.max(10, Number(searchParams.get('pageSize') || '25')));
  const status = searchParams.get('status') as ReviewStatus | 'all' | null;
  const subject = searchParams.get('subject');
  const query = searchParams.get('q')?.trim().toLowerCase();
  const records = await readRecords();
  const filtered = records.filter((record) => {
    const matchesStatus = !status || status === 'all' || record.status === status;
    const matchesSubject = !subject || subject === 'all' || record.subject === subject;
    const matchesQuery =
      !query ||
      record.question.toLowerCase().includes(query) ||
      record.id.toLowerCase().includes(query) ||
      record.source.file.toLowerCase().includes(query);
    return matchesStatus && matchesSubject && matchesQuery;
  });
  const start = (page - 1) * pageSize;

  return NextResponse.json({
    records: filtered.slice(start, start + pageSize),
    page,
    pageSize,
    total: filtered.length,
    totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
  });
}

export async function PATCH(request: Request) {
  const session = getAdminSession(request);
  if (!session) return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  if (!isAllowedOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const body = (await request.json()) as Partial<ReviewRecord> & { id?: string; revision?: number };
  if (!body.id) {
    return NextResponse.json({ error: 'Record id is required.' }, { status: 400 });
  }

  const records = await readRecords();
  const index = records.findIndex((record) => record.id === body.id);
  if (index === -1) {
    return NextResponse.json({ error: 'Review record not found.' }, { status: 404 });
  }

  const current = records[index];
  if (body.revision !== current.revision) {
    return NextResponse.json({ error: 'This record changed since it was loaded. Reload before saving.' }, { status: 409 });
  }
  const updated: ReviewRecord = {
    ...current,
    ...(body.question !== undefined ? { question: body.question } : {}),
    ...(body.subject !== undefined ? { subject: body.subject } : {}),
    ...(body.subtopic !== undefined ? { subtopic: body.subtopic } : {}),
    ...(body.options !== undefined ? { options: body.options } : {}),
    ...(body.answer !== undefined ? { answer: body.answer } : {}),
    ...(body.explanation !== undefined ? { explanation: body.explanation } : {}),
    ...(body.status !== undefined ? { status: body.status } : {}),
    id: current.id,
    revision: (current.revision || 1) + 1,
    updatedAt: new Date().toISOString(),
    reviewedBy: session.userId,
    source: { ...current.source, ...(body.source || {}) },
  };
  const validationError = validateRecord(updated);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 422 });
  records[index] = updated;
  await writeRecords(records);
  await writeAudit({
    type: 'review-record-updated',
    recordId: updated.id,
    status: updated.status,
    reviewerId: session.userId,
    revision: updated.revision,
    timestamp: updated.updatedAt,
  });

  return NextResponse.json({ record: updated });
}
