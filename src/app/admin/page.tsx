'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Users,
  HelpCircle,
  Award,
  Plus,
  CheckSquare,
  ArrowRight,
  Check,
} from 'lucide-react';

const INITIAL_PENDING = [
  {
    id: 'rev-01',
    stem: 'One of the following sentences is correct:',
    source: 'Master English Ch. 4 (OCR Raw)',
    difficulty: 'Medium',
    topic: 'Subject-Verb Agreement',
    date: '2 hours ago',
  },
  {
    id: 'rev-02',
    stem: 'He has no control ___ his sons.',
    source: '44th BCS Question Bank',
    difficulty: 'Easy',
    topic: 'Appropriate Prepositions',
    date: '5 hours ago',
  },
  {
    id: 'rev-03',
    stem: 'The word "LUCID" is most similar in meaning to:',
    source: 'Dhaka University Unit B 2023',
    difficulty: 'Hard',
    topic: 'Synonyms & Antonyms',
    date: 'Yesterday',
  },
];

export default function AdminDashboardPage() {
  const [approvedIds, setApprovedIds] = React.useState<string[]>([]);

  const handleQuickApprove = (id: string) => {
    setApprovedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Content </span>
            <span className="text-[#8E8E8E]">Pipeline &amp; CMS</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            Internal authoring engine separating raw OCR material from verified published student items.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/review"
            className="inline-flex items-center justify-center h-[42px] px-5 rounded-[14px] bg-white hover:bg-[#EAEAEA] text-[#181818] text-[13px] font-semibold transition-colors"
          >
            Review Queue
          </Link>
          <Link
            href="/admin/questions"
            className="inline-flex items-center justify-center gap-1.5 h-[42px] px-5 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[13px] font-semibold transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Question</span>
          </Link>
        </div>
      </div>

      {/* 4-Card Talkee Bento Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bg-[#181818] text-white p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase text-[#8E8E8E]">Active Students</span>
            <Users className="h-4 w-4 text-[#BBF451]" />
          </div>
          <p className="text-[32px] font-semibold tracking-[-0.03em] leading-tight">24,821</p>
          <span className="inline-block text-[12px] font-medium text-[#BBF451]">+1,240 this month</span>
        </div>

        <div className="rounded-[20px] bg-white p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase text-[#8E8E8E]">Question Bank</span>
            <HelpCircle className="h-4 w-4 text-[#007AFF]" />
          </div>
          <p className="text-[32px] font-semibold tracking-[-0.03em] text-[#181818] leading-tight">11,361</p>
          <span className="inline-block text-[12px] text-[#8E8E8E]">Across 59 topics</span>
        </div>

        <div className="rounded-[20px] bg-[#007AFF] text-white p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase text-white/75">Mock Tests</span>
            <Award className="h-4 w-4 text-white" />
          </div>
          <p className="text-[32px] font-semibold tracking-[-0.03em] leading-tight">127</p>
          <span className="inline-block text-[12px] text-white/80">Admission, BCS &amp; Bank</span>
        </div>

        <div className="rounded-[20px] bg-[#BBF451] text-[#181818] p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase text-[#181818]/70">Review Queue</span>
            <CheckSquare className="h-4 w-4 text-[#181818]" />
          </div>
          <p className="text-[32px] font-semibold tracking-[-0.03em] leading-tight">
            {Math.max(0, 24 - approvedIds.length)}
          </p>
          <span className="inline-block text-[12px] font-medium text-[#181818]/75">
            Awaiting verification
          </span>
        </div>
      </div>

      {/* Pending Content Review Queue */}
      <div id="review" className="rounded-[20px] bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#181818]">
              Pending Content Review Queue
            </h2>
            <p className="text-[13px] text-[#8E8E8E]">
              OCR-extracted questions verified against syllabus before publishing to students.
            </p>
          </div>
          <Link
            href="/admin/review"
            className="inline-flex items-center gap-1.5 h-[40px] px-4 rounded-[12px] bg-[#F5F5F5] hover:bg-[#181818] hover:text-white text-[#181818] text-[13px] font-semibold transition-colors w-fit shrink-0"
          >
            <span>Open Review Workspace</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="space-y-3">
          {INITIAL_PENDING.map((item) => {
            const isApproved = approvedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="rounded-[16px] bg-[#F5F5F5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-[#181818] text-[11px] font-semibold">
                      {item.topic}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-[#8E8E8E] font-mono text-[11px]">
                      {item.difficulty}
                    </span>
                    <span className="text-[12px] text-[#8E8E8E]">
                      {item.source} · {item.date}
                    </span>
                  </div>
                  <p className="text-[15px] font-semibold text-[#181818]">{item.stem}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                  <Link
                    href="/admin/questions"
                    className="inline-flex items-center justify-center h-[38px] px-4 rounded-[10px] bg-white hover:bg-[#EAEAEA] text-[#181818] text-[12px] font-semibold transition-colors"
                  >
                    Edit
                  </Link>
                  {isApproved ? (
                    <span className="inline-flex items-center gap-1 h-[38px] px-4 rounded-[10px] bg-[#BBF451] text-[#181818] text-[12px] font-semibold">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                      Published
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleQuickApprove(item.id)}
                      className="inline-flex items-center justify-center h-[38px] px-4 rounded-[10px] bg-[#181818] hover:bg-[#007AFF] text-white text-[12px] font-semibold transition-colors cursor-pointer"
                    >
                      Approve &amp; Publish
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
