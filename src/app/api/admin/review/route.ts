import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import type { ReviewRecord, ReviewStatus } from '@/lib/content-review';

const DATA_PATH = path.join(process.cwd(), 'data', 'content-review', 'records.json');

async function readRecords(): Promise<ReviewRecord[]> {
  const contents = await fs.readFile(DATA_PATH, 'utf8');
  return JSON.parse(contents) as ReviewRecord[];
}

async function writeRecords(records: ReviewRecord[]): Promise<void> {
  const temporaryPath = `${DATA_PATH}.tmp`;
  await fs.writeFile(temporaryPath, JSON.stringify(records), 'utf8');
  await fs.rename(temporaryPath, DATA_PATH);
}

export async function GET(request: Request) {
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
  const body = (await request.json()) as Partial<ReviewRecord> & { id?: string };
  if (!body.id) {
    return NextResponse.json({ error: 'Record id is required.' }, { status: 400 });
  }

  const records = await readRecords();
  const index = records.findIndex((record) => record.id === body.id);
  if (index === -1) {
    return NextResponse.json({ error: 'Review record not found.' }, { status: 404 });
  }

  const current = records[index];
  const updated: ReviewRecord = {
    ...current,
    ...body,
    id: current.id,
    source: { ...current.source, ...(body.source || {}) },
  };
  records[index] = updated;
  await writeRecords(records);

  return NextResponse.json({ record: updated });
}
