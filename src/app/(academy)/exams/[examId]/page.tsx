'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { MOCK_EXAMS } from '@/lib/mock-data';
import { ExamEngine } from '@/components/exam/ExamEngine';

export default function LiveExamPage() {
  const params = useParams();
  const examId = params.examId as string;

  // An unknown exam id used to silently serve the first model test
  // (Admission, 9 questions), so /exams/exam-du-kha-01 showed the
  // Admission test while the DU track advertises a 25-question mock.
  // Show a plain not-found instead of the wrong exam.
  const exam = MOCK_EXAMS.find((e) => e.id === examId);
  if (!exam) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16 text-center space-y-4 max-md:mx-4 max-md:mt-4 max-md:rounded-3xl max-md:bg-white max-md:px-5 max-md:py-10 max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <h1 className="text-[24px] font-semibold text-[#181818] max-md:font-extrabold max-md:text-[#14201B]">That model test does not exist</h1>
        <p className="text-[14px] text-[#8E8E8E] leading-relaxed max-md:text-[15px] max-md:text-[#5C6B63]">
          There is no model test with the id “{examId}”. The DU, BCS and Bank
          one-tap mocks (25 / 35 / 20 minutes) are on the Mock Exams page.
        </p>
        <Link
          href="/exams"
          className="inline-flex items-center justify-center h-[42px] px-5 rounded-[14px] bg-[#181818] text-white text-[14px] font-semibold max-md:min-h-[56px] max-md:w-full max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:font-bold"
        >
          Back to Mock Exams
        </Link>
      </div>
    );
  }

  return <ExamEngine exam={exam} />;
}
