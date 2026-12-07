import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import type { ReviewRecord } from '@/lib/content-review';

const DATA_PATH = path.join(process.cwd(), 'data', 'content-review', 'records.json');

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const subject = searchParams.get('subject');
  const contents = await fs.readFile(DATA_PATH, 'utf8');
  const records = (JSON.parse(contents) as ReviewRecord[]).filter(
    (record) =>
      record.status === 'approved' &&
      (!subject || record.subject === subject) &&
      record.answer &&
      record.explanation?.trim() &&
      Object.values(record.options || {}).every((option) => option?.trim()),
  );

  return NextResponse.json({
    records,
    total: records.length,
    policy: 'Only human-approved records with complete options, answer, explanation, and provenance are returned.',
  });
}
