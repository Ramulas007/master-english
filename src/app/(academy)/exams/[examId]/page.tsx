'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import { MOCK_EXAMS } from '@/lib/mock-data';
import { ExamEngine } from '@/components/exam/ExamEngine';

export default function LiveExamPage() {
  const params = useParams();
  const examId = params.examId as string;

  const exam = MOCK_EXAMS.find((e) => e.id === examId) || MOCK_EXAMS[0];

  return <ExamEngine exam={exam} />;
}
