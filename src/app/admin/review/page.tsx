'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronLeft,
  FileText,
  Loader2,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import { ReviewRecord, ReviewStatus } from '@/lib/content-review';
import { cn } from '@/lib/utils';

const SUBJECTS = [
  'tenses',
  'voice',
  'narration',
  'prepositions',
  'parts-of-speech',
  'vocabulary',
  'correction',
];
const OPTIONS = ['A', 'B', 'C', 'D'] as const;

export default function ContentReviewPage() {
  const [records, setRecords] = React.useState<ReviewRecord[]>([]);
  const [selectedId, setSelectedId] = React.useState('');
  const [filter, setFilter] = React.useState<ReviewStatus | 'all'>('needs-review');
  const [saved, setSaved] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const loadRecords = React.useCallback(async (nextPage: number, status: ReviewStatus | 'all') => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `/api/admin/review?page=${nextPage}&pageSize=25&status=${status}`
      );
      if (!response.ok) throw new Error('Unable to load the review queue.');
      const payload = (await response.json()) as {
        records: ReviewRecord[];
        total: number;
        totalPages: number;
      };
      setRecords(payload.records);
      setTotal(payload.total);
      setTotalPages(payload.totalPages);
      setSelectedId(payload.records[0]?.id || '');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load the review queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRecords(page, filter);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [filter, loadRecords, page]);

  const selected = records.find((record) => record.id === selectedId) || records[0];

  const updateSelected = (updates: Partial<ReviewRecord>) => {
    if (!selected) return;
    setRecords((current) =>
      current.map((record) =>
        record.id === selected.id
          ? { ...record, ...updates, source: { ...record.source, ...(updates.source || {}) } }
          : record
      )
    );
    setSaved(false);
  };

  const updateOption = (label: (typeof OPTIONS)[number], value: string) => {
    if (!selected) return;
    updateSelected({ options: { ...selected.options, [label]: value } });
  };

  const setStatus = (status: ReviewStatus) => updateSelected({ status });

  const handleSave = () => {
    if (!selected) return;
    void (async () => {
      const response = await fetch('/api/admin/review', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selected),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error || 'Unable to save this review record.');
        return;
      }
      const payload = (await response.json()) as { record: ReviewRecord };
      setRecords((current) =>
        current.map((record) => (record.id === payload.record.id ? payload.record : record))
      );
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    })();
  };

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#8E8E8E] hover:text-[#181818]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>CMS Dashboard</span>
          </Link>
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">OCR Content </span>
            <span className="text-[#8E8E8E]">Review</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            Verify extracted questions before publishing them to the student question bank.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={!selected || loading}
          className="inline-flex items-center justify-center gap-2 h-[44px] px-6 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] disabled:opacity-50 text-white text-[14px] font-semibold transition-colors cursor-pointer w-fit"
        >
          <Save className="h-4 w-4" />
          <span>Save Review State</span>
        </button>
      </div>

      {saved && (
        <div className="rounded-[14px] bg-[#BBF451] text-[#181818] px-5 py-3.5 flex items-center gap-2 text-[14px] font-semibold">
          <Check className="h-4 w-4 stroke-[2.5]" />
          <span>Review state saved to the content repository.</span>
        </div>
      )}
      {error && (
        <div className="rounded-[14px] bg-rose-50 border border-rose-200 px-5 py-3.5 text-[14px] font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* 2-Column Review Workspace */}
      <div className="grid gap-4 lg:grid-cols-[310px_minmax(0,1fr)] items-start">
        {/* Left Queue Sidebar */}
        <div className="rounded-[20px] bg-white overflow-hidden">
          <div className="p-4 border-b border-[#E0E0E0]/70 space-y-2">
            <label
              htmlFor="review-filter"
              className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E] block"
            >
              Queue Filter
            </label>
            <select
              id="review-filter"
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value as ReviewStatus | 'all');
                setPage(1);
              }}
              className="h-[42px] w-full rounded-[12px] bg-[#F5F5F5] px-3 text-[13px] font-semibold text-[#181818] outline-none"
            >
              <option value="needs-review">Needs review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="all">All records</option>
            </select>
          </div>

          <div className="max-h-[62vh] overflow-y-auto p-2 space-y-1">
            {loading ? (
              <div className="flex items-center gap-2 p-4 text-[13px] text-[#8E8E8E]">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading queue...
              </div>
            ) : records.length === 0 ? (
              <p className="p-4 text-[13px] text-[#8E8E8E]">No records in this queue.</p>
            ) : (
              records.map((record) => {
                const isSelected = record.id === selected?.id;
                return (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => setSelectedId(record.id)}
                    className={cn(
                      'w-full rounded-[14px] p-3.5 text-left transition-colors cursor-pointer',
                      isSelected
                        ? 'bg-[#181818] text-white'
                        : 'hover:bg-[#F5F5F5] text-[#181818]'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'font-mono text-[10px] uppercase',
                          isSelected ? 'text-[#BBF451]' : 'text-[#8E8E8E]'
                        )}
                      >
                        {record.subject}
                      </span>
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-full text-[10px] font-semibold',
                          record.status === 'approved'
                            ? 'bg-[#BBF451] text-[#181818]'
                            : record.status === 'rejected'
                            ? 'bg-rose-100 text-rose-700'
                            : isSelected
                            ? 'bg-white/15 text-white'
                            : 'bg-[#F5F5F5] text-[#181818]'
                        )}
                      >
                        {record.status}
                      </span>
                    </div>
                    <p
                      className={cn(
                        'mt-1.5 line-clamp-2 text-[13px] font-medium',
                        isSelected ? 'text-white' : 'text-[#181818]'
                      )}
                    >
                      {record.question}
                    </p>
                    <span className="mt-1 block font-mono text-[10px] text-[#8E8E8E]">
                      Page {record.source.page}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#E0E0E0]/70 p-3.5 text-[12px] text-[#8E8E8E]">
            <span>{total.toLocaleString()} records</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="px-2.5 py-1 rounded-[8px] bg-[#F5F5F5] hover:bg-[#EAEAEA] disabled:opacity-40 text-[#181818] font-semibold cursor-pointer"
              >
                Prev
              </button>
              <span className="font-mono px-1">
                {page}/{totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="px-2.5 py-1 rounded-[8px] bg-[#F5F5F5] hover:bg-[#EAEAEA] disabled:opacity-40 text-[#181818] font-semibold cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Right Review Editor */}
        {selected ? (
          <div className="rounded-[20px] bg-white p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E0E0E0]/70">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#181818] text-[#BBF451] text-[11px] font-semibold uppercase">
                    {selected.status}
                  </span>
                  <span className="font-mono text-[12px] text-[#8E8E8E]">
                    OCR Confidence {Math.round(selected.confidence * 100)}%
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-[12px] text-[#8E8E8E]">
                  <FileText className="h-3.5 w-3.5" />
                  {selected.source.file} · page {selected.source.page} · {selected.source.chapter}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="review-question"
                  className="block text-[13px] font-semibold text-[#181818]"
                >
                  Question
                </label>
                <textarea
                  id="review-question"
                  value={selected.question}
                  onChange={(event) => updateSelected({ question: event.target.value })}
                  rows={3}
                  className="w-full p-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] outline-none resize-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {OPTIONS.map((label) => (
                  <div key={label} className="space-y-1.5">
                    <label
                      htmlFor={`review-option-${label}`}
                      className="block text-[12px] font-semibold text-[#8E8E8E]"
                    >
                      Option {label}
                    </label>
                    <input
                      id={`review-option-${label}`}
                      value={selected.options[label]}
                      onChange={(event) => updateOption(label, event.target.value)}
                      className="w-full h-[44px] px-3.5 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[14px] text-[#181818] outline-none"
                    />
                  </div>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="review-subject"
                    className="block text-[12px] font-semibold text-[#8E8E8E]"
                  >
                    Subject
                  </label>
                  <select
                    id="review-subject"
                    value={selected.subject}
                    onChange={(event) => updateSelected({ subject: event.target.value })}
                    className="h-[44px] w-full rounded-[12px] bg-[#F5F5F5] px-3 text-[14px] text-[#181818] outline-none"
                  >
                    {SUBJECTS.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="review-subtopic"
                    className="block text-[12px] font-semibold text-[#8E8E8E]"
                  >
                    Subtopic
                  </label>
                  <input
                    id="review-subtopic"
                    value={selected.subtopic}
                    onChange={(event) => updateSelected({ subtopic: event.target.value })}
                    className="w-full h-[44px] px-3.5 rounded-[12px] bg-[#F5F5F5] text-[14px] text-[#181818] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="review-answer"
                    className="block text-[12px] font-semibold text-[#8E8E8E]"
                  >
                    Verified Answer
                  </label>
                  <select
                    id="review-answer"
                    value={selected.answer || ''}
                    onChange={(event) =>
                      updateSelected({ answer: (event.target.value || null) as ReviewRecord['answer'] })
                    }
                    className="h-[44px] w-full rounded-[12px] bg-[#F5F5F5] px-3 text-[14px] text-[#181818] outline-none"
                  >
                    <option value="">Not verified</option>
                    {OPTIONS.map((label) => (
                      <option key={label} value={label}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="review-explanation"
                  className="block text-[13px] font-semibold text-[#181818]"
                >
                  Explanation
                </label>
                <textarea
                  id="review-explanation"
                  value={selected.explanation}
                  onChange={(event) => updateSelected({ explanation: event.target.value })}
                  placeholder="Add the verified rule or explanation before approval."
                  rows={3}
                  className="w-full p-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[14px] text-[#181818] outline-none resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#E0E0E0]/70">
                <button
                  type="button"
                  onClick={() => setStatus('approved')}
                  className="inline-flex items-center gap-1.5 h-[42px] px-5 rounded-[12px] bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                  <span>Approve</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('rejected')}
                  className="inline-flex items-center gap-1.5 h-[42px] px-5 rounded-[12px] bg-rose-50 hover:bg-rose-100 text-rose-700 text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                  <span>Reject</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('needs-review')}
                  className="inline-flex items-center gap-1.5 h-[42px] px-5 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Return to Review</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-[20px] bg-white flex min-h-64 items-center justify-center p-6 text-[14px] text-[#8E8E8E]">
            Select a record to review.
          </div>
        )}
      </div>
    </div>
  );
}
