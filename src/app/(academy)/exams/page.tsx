'use client';

import * as React from 'react';
import Link from 'next/link';
import { Clock, FileText, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';
import { MOCK_EXAMS } from '@/lib/mock-data';
import { MockPresets } from '@/components/exam/MockPresets';
import { LEARN_TOPICS } from '@/lib/learn-groups';

// Track totals computed from the real bank (LEARN_TOPICS, 59 topics /
// 11,053 questions) — never hardcoded. A topic can belong to more than
// one track, so the three tracks' totals overlap by design. The
// per-track question totals are no longer displayed (Phase 6: per-topic
// question counts were removed from the UI); only the topic counts show.
function trackStats(track: 'du' | 'bcs' | 'bank') {
  const topics = LEARN_TOPICS.filter((topic) => topic.tracks.includes(track));
  return {
    topics: topics.length,
    questions: topics.reduce((sum, topic) => sum + topic.count, 0),
  };
}
const TRACK_STATS = {
  du: trackStats('du'),
  bcs: trackStats('bcs'),
  bank: trackStats('bank'),
};

// The model test each track card links to, with its real size — the
// 9-question, 15-minute test must not be mistaken for the 25-question
// one-tap DU mock advertised on the marketing page.
const MODEL_TESTS = {
  du: MOCK_EXAMS.find((exam) => exam.id === 'exam-admission-01'),
  bcs: MOCK_EXAMS.find((exam) => exam.id === 'exam-bcs-preli-01'),
  bank: MOCK_EXAMS.find((exam) => exam.id === 'exam-bank-officer-01'),
};

export default function ExamsIndexPage() {
  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Simple, Clean Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-md:-mx-4 max-md:-mt-5 max-md:rounded-b-[32px] max-md:bg-[#0B3D2E] max-md:px-[22px] max-md:pt-6 max-md:pb-7 max-md:shadow-[0_12px_28px_rgba(11,61,46,0.22)]">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818] max-md:text-white">Mock </span>
            <span className="text-[#8E8E8E] max-md:text-[#B8E62E]">Exams</span>
          </h1>
          <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-white/75">
            Choose your exam track to start a timed simulation with real negative marking.
          </p>
        </div>

        <Link
          href="/exams/mcq"
          className="inline-flex items-center justify-center gap-2 h-12 sm:h-[42px] px-5 rounded-[14px] bg-[#181818] hover:bg-[#2A2A2A] text-white max-md:rounded-full max-md:bg-[#B8E62E] max-md:text-[#0B3D2E] max-md:font-bold text-[14px] sm:text-[13px] font-semibold transition-colors w-full sm:w-fit shrink-0"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#BBF451] max-md:text-[#0B3D2E]" />
          <span>MCQ Bank (59 Topics)</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#BBF451] max-md:text-[#0B3D2E]" />
        </Link>
      </div>

      {/* 3-Column Exam Track Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-[20px] bg-white p-5 sm:p-6 max-md:rounded-3xl max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] flex flex-col justify-between gap-5 sm:gap-6">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1.5 sm:py-1 rounded-full bg-[#007AFF] text-white text-[12px] max-md:bg-[#EFF7E4] max-md:text-[#0B7A55] max-md:font-bold sm:text-[11px] font-semibold">
              University
            </span>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B] max-md:font-extrabold">
              University Admission
            </h2>
            <p className="text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed">
              DU KHA Unit, RU, CU, and GST entrance English syllabus.
            </p>
            <div className="flex gap-3 text-[13px] sm:text-[12px] font-mono text-[#8E8E8E] max-md:text-[#5C6B63] pt-1">
              <span>{TRACK_STATS.du.topics} Topics</span>
            </div>
            {MODEL_TESTS.du && (
              <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                Model test: {MODEL_TESTS.du.questionCount} questions · {MODEL_TESTS.du.durationMinutes} mins
              </p>
            )}
          </div>
          <Link
            href="/exams/exam-admission-01"
            className="inline-flex items-center justify-center h-12 sm:h-[44px] w-full rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[14px] font-semibold max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:font-bold transition-colors"
          >
            Start Admission Prep
          </Link>
        </div>

        <div className="rounded-[20px] bg-white p-5 sm:p-6 max-md:rounded-3xl max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] flex flex-col justify-between gap-5 sm:gap-6">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1.5 sm:py-1 rounded-full bg-[#F5F5F5] text-[#181818] text-[12px] max-md:bg-[#EFF7E4] max-md:text-[#0B7A55] max-md:font-bold sm:text-[11px] font-semibold">
              Civil Service
            </span>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B] max-md:font-extrabold">
              BCS &amp; Govt Jobs
            </h2>
            <p className="text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed">
              46th/47th BCS Preliminary &amp; non-cadre government competitive exams.
            </p>
            <div className="flex gap-3 text-[13px] sm:text-[12px] font-mono text-[#8E8E8E] max-md:text-[#5C6B63] pt-1">
              <span>{TRACK_STATS.bcs.topics} Topics</span>
            </div>
            {MODEL_TESTS.bcs && (
              <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                Model test: {MODEL_TESTS.bcs.questionCount} questions · {MODEL_TESTS.bcs.durationMinutes} mins
              </p>
            )}
          </div>
          <Link
            href="/exams/exam-bcs-preli-01"
            className="inline-flex items-center justify-center h-12 sm:h-[44px] w-full rounded-[14px] bg-[#F5F5F5] hover:bg-[#181818] hover:text-white text-[#181818] text-[14px] font-semibold max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:text-white max-md:font-bold transition-colors"
          >
            Start BCS Prep
          </Link>
        </div>

        <div className="rounded-[20px] bg-[#BBF451] p-5 sm:p-6 max-md:rounded-3xl max-md:bg-[#B8E62E] max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] flex flex-col justify-between gap-5 sm:gap-6 text-[#181818] max-md:text-[#14201B]">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1.5 sm:py-1 rounded-full bg-[#181818]/10 max-md:bg-[#0B3D2E]/10 max-md:font-bold text-[#181818] max-md:text-[#14201B] text-[12px] sm:text-[11px] font-semibold">
              Financial
            </span>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B] max-md:font-extrabold">
              Bank Recruitment
            </h2>
            <p className="text-[15px] sm:text-[14px] text-[#181818] max-md:text-[#14201B]/80 leading-relaxed">
              Bangladesh Bank AD and Combined 8 Banks Officer recruitment exams.
            </p>
            <div className="flex gap-3 text-[13px] sm:text-[12px] font-mono text-[#181818] max-md:text-[#14201B]/75 pt-1">
              <span>{TRACK_STATS.bank.topics} Topics</span>
            </div>
            {MODEL_TESTS.bank && (
              <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#181818] max-md:text-[#14201B]/75">
                Model test: {MODEL_TESTS.bank.questionCount} questions · {MODEL_TESTS.bank.durationMinutes} mins
              </p>
            )}
          </div>
          <Link
            href="/exams/exam-bank-officer-01"
            className="inline-flex items-center justify-center h-12 sm:h-[44px] w-full rounded-[14px] bg-[#181818] hover:bg-[#2A2A2A] text-white text-[14px] font-semibold max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:font-bold transition-colors"
          >
            Start Bank Prep
          </Link>
        </div>
      </div>

      {/* One-tap mocks: DU / BCS / Bank x 25 / 50 / 100. 25 fits on one page; 50/100 split into pages of 30, Submit below each page. */}
      <MockPresets />

      {/* Compact Dark Custom MCQ Bank Strip */}
      <div className="rounded-[20px] bg-[#181818] text-white p-4 sm:p-6 max-md:rounded-3xl max-md:bg-[#0B3D2E] max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-[#BBF451] text-[#181818] max-md:bg-[#B8E62E] max-md:text-[#0B3D2E] max-md:font-bold text-[12px] sm:text-[11px] font-semibold">
              11,053 Questions
            </span>
            <span className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-white/70">Custom exams: no negative marking · One-tap mocks &amp; model tests use the track penalty</span>
          </div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em]">
            Build a custom topic-based MCQ exam
          </h2>
        </div>

        <Link
          href="/exams/mcq"
          className="inline-flex items-center justify-center gap-2 h-12 sm:h-[44px] px-6 rounded-[14px] bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] max-md:rounded-2xl max-md:bg-[#B8E62E] max-md:text-[#0B3D2E] max-md:font-bold text-[15px] sm:text-[14px] font-semibold transition-colors shrink-0 w-full sm:w-fit"
        >
          <span>Browse 59 Topics</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Live Available Mock Tests */}
      <div className="rounded-[20px] bg-white p-4 sm:p-6 max-md:rounded-3xl max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] space-y-4">
        <div className="space-y-0.5">
          <h2 className="text-[18px] font-semibold text-[#181818] max-md:text-[#14201B]">
            Model Tests
          </h2>
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
            Timed 9-question simulations with automated negative-mark scoring
          </p>
        </div>

        <div className="space-y-3">
          {MOCK_EXAMS.map((exam) => (
            <div
              key={exam.id}
              className="rounded-[16px] bg-[#F5F5F5] p-4 sm:p-5 max-md:rounded-[20px] max-md:bg-[#F7F5EF] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#EFEFEF] transition-colors"
            >
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-white text-[#181818] max-md:text-[#0B7A55] text-[12px] max-md:font-bold sm:text-[11px] font-mono uppercase">
                    {exam.category}
                  </span>
                  <span className="text-[13px] sm:text-[12px] text-[#8E8E8E] max-md:text-[#5C6B63] font-medium">
                    {exam.subcategory}
                  </span>
                </div>
                <h3 className="text-[18px] sm:text-[17px] font-semibold leading-snug break-words text-[#181818] max-md:text-[#14201B]">
                  {exam.title}
                </h3>
                <p className="text-[14px] sm:text-[13px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed break-words">
                  {exam.description}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] sm:text-[12px] font-semibold text-[#181818] max-md:text-[#14201B]/80 pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#8E8E8E] max-md:text-[#5C6B63]" /> {exam.durationMinutes} mins
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-[#8E8E8E] max-md:text-[#5C6B63]" /> {exam.questionCount} Questions
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-rose-600">
                    <ShieldAlert className="h-3.5 w-3.5" /> -{exam.negativeMarkPerWrong} penalty
                  </span>
                </div>
              </div>

              <Link
                href={`/exams/${exam.id}`}
                className="inline-flex items-center justify-center gap-2 h-12 sm:h-[44px] px-5 rounded-[14px] bg-[#181818] hover:bg-[#007AFF] text-white max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:font-bold text-[15px] sm:text-[14px] font-semibold transition-colors shrink-0 self-stretch sm:self-center"
              >
                <span>Take Test Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
