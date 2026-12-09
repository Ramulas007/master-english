'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { LEARN_SUBJECTS, LEARN_TOTAL_QUESTIONS, type ExamTrack } from '@/lib/learn-groups';
import { getStoredMastery, isDemoStudent } from '@/lib/store';
import { cn } from '@/lib/utils';
import { useHasHydrated } from '@/lib/use-hydrated';

/**
 * Learn index: all 59 topics grouped into 7 subjects, sorted by exam
 * weight (question count) and then by weakness — never A–Z. Search and
 * DU / BCS / Bank filters narrow the list to the student's exam.
 */
export default function LearnIndexPage() {
  const isHydrated = useHasHydrated();
  const [query, setQuery] = React.useState('');
  const [track, setTrack] = React.useState<'all' | ExamTrack>('all');
  const [mastery] = React.useState<Record<string, number>>(getStoredMastery);
  const demoAccount = isDemoStudent();

  const filteredSubjects = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEARN_SUBJECTS.map((subject) => ({
      ...subject,
      topics: subject.topics
        .filter((item) => (track === 'all' || item.tracks.includes(track)))
        .filter((item) => !q || item.topic.toLowerCase().includes(q) || item.bengaliTitle.includes(query.trim()))
        // Exam weight first, then weakest mastery first.
        .sort((a, b) => {
          const scoreA = mastery[a.slug] ?? 50;
          const scoreB = mastery[b.slug] ?? 50;
          if (b.count !== a.count) return b.count - a.count;
          return scoreA - scoreB;
        }),
    })).filter((subject) => subject.topics.length > 0);
  }, [query, track, mastery]);

  const visibleCount = filteredSubjects.reduce((sum, subject) => sum + subject.topics.length, 0);

  if (!isHydrated) {
    return (
      <div className="max-w-[1160px] mx-auto px-6 py-12 text-center text-[14px] text-[#8E8E8E]">
        Loading topic progress...
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Learn </span>
            <span className="text-[#8E8E8E]">English</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            {LEARN_TOTAL_QUESTIONS.toLocaleString()} questions across 59 topics, grouped into 7 subjects — highest-weight topics first.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'all', label: 'All exams' },
            { id: 'du', label: 'DU Admission' },
            { id: 'bcs', label: 'BCS' },
            { id: 'bank', label: 'Bank' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={track === item.id}
              onClick={() => setTrack(item.id)}
              className={cn(
                'px-4 py-2 rounded-[12px] text-[13px] font-semibold transition-colors cursor-pointer select-none',
                track === item.id
                  ? 'bg-[#181818] text-white'
                  : 'bg-white text-[#181818]/75 hover:text-[#181818] hover:bg-white/80',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[18px] bg-white p-3">
        <label className="relative block">
          <span className="sr-only">Search topics</span>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E8E]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search 59 topics…"
            className="w-full h-[42px] pl-10 pr-4 rounded-[12px] bg-[#F5F5F5] text-[14px] text-[#181818] placeholder:text-[#8E8E8E] outline-none focus:bg-white focus:ring-2 focus:ring-[#007AFF]/20"
          />
        </label>
      </div>

      {demoAccount && (
        <div className="rounded-[14px] bg-white px-4 py-3 text-[13px] text-[#8E8E8E] flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-[#BBF451] text-[#181818] text-[11px] font-semibold shrink-0">
            Demo
          </span>
          <span>Starting topic mastery values are sample data.</span>
        </div>
      )}

      {filteredSubjects.length === 0 && (
        <p className="rounded-[14px] bg-white p-6 text-[14px] text-[#8E8E8E]">
          No topics match your search and filter. Try a different exam or search term.
        </p>
      )}

      {filteredSubjects.map((subject) => (
        <section key={subject.id} className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pt-2">
            <div>
              <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#181818]">{subject.title}</h2>
              <p className="text-[13px] text-[#8E8E8E]">
                {subject.bengaliTitle} · {subject.topics.length} topics ·{' '}
                {subject.topics.reduce((sum, item) => sum + item.count, 0).toLocaleString()} questions
              </p>
            </div>
            <p className="text-[13px] text-[#8E8E8E] max-w-md text-right">{subject.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subject.topics.map((item) => {
              const score = mastery[item.slug];
              const isWeak = score !== undefined && score < 50;
              const isStrong = score !== undefined && score >= 75;
              return (
                <Link key={item.slug} href={`/learn/${item.slug}`} className="group block">
                  <div className="rounded-[20px] bg-white p-6 flex flex-col justify-between h-full transition-transform duration-200 hover:-translate-y-0.5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold',
                            isWeak
                              ? 'bg-rose-100 text-rose-700'
                              : isStrong
                                ? 'bg-[#BBF451] text-[#181818]'
                                : 'bg-[#F5F5F5] text-[#181818]',
                          )}
                        >
                          <BookOpen className="h-3 w-3" />
                          {item.top12 ? 'High-yield' : subject.title.split(':')[0]}
                        </span>
                        <span className="font-mono text-[12px] text-[#8E8E8E]">
                          {item.count.toLocaleString()} Qs
                        </span>
                      </div>
                      <div>
                        <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-[#181818] group-hover:text-[#007AFF] transition-colors leading-snug">
                          {item.topic}
                        </h3>
                        {item.bengaliTitle && (
                          <p className="text-[13px] text-[#8E8E8E] mt-0.5">{item.bengaliTitle}</p>
                        )}
                      </div>
                      <p className="text-[14px] text-[#8E8E8E] leading-relaxed line-clamp-2">{item.description}</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-[#E0E0E0]/60 space-y-2.5">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className={cn('font-medium', isWeak ? 'text-rose-600 font-semibold' : 'text-[#8E8E8E]')}>
                          {score === undefined ? 'Not measured' : isWeak ? 'Needs focus' : 'Practice mastery'}
                        </span>
                        <span className="inline-flex items-center gap-2 font-semibold text-[#181818]">
                          {score !== undefined && <span>{score}%</span>}
                          <ArrowRight className="h-4 w-4 text-[#8E8E8E] group-hover:text-[#007AFF] group-hover:translate-x-0.5 transition-all" />
                        </span>
                      </div>
                      {score !== undefined && (
                        <div className="h-2 w-full rounded-full bg-[#F5F5F5] overflow-hidden">
                          <div
                            className={cn('h-full rounded-full transition-all', isWeak ? 'bg-rose-500' : isStrong ? 'bg-[#BBF451]' : 'bg-[#007AFF]')}
                            style={{ width: `${Math.min(100, Math.max(4, score))}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      <p className="text-[12px] text-[#8E8E8E] text-center pt-2">
        Showing {visibleCount} of 59 topics · {LEARN_TOTAL_QUESTIONS.toLocaleString()} questions in the bank
      </p>
    </div>
  );
}
