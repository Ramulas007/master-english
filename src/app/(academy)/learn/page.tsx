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
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12 text-center text-[15px] sm:text-[14px] text-[#8E8E8E] app-state-loading">
        Loading topic progress...
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5 max-md:bg-[#F7F5EF] max-md:text-[#14201B]">
      {/* Phone app header: merges under the deep-green phone header.
          md:hidden — the desktop heading below is unchanged. Totals are
          the same real counts used in the desktop copy. */}
      <section className="md:hidden -mx-4 -mt-5 rounded-b-[32px] bg-[#0B3D2E] px-5 pb-6 pt-5 text-white">
        <h1 className="text-[27px] font-extrabold leading-tight">Learn</h1>
        <p className="mt-1 text-[14px] text-white/75">
          59 topics · 7 subjects · {LEARN_TOTAL_QUESTIONS.toLocaleString()} questions
        </p>
      </section>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-md:hidden max-md:mb-0!">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Learn </span>
            <span className="text-[#8E8E8E]">English</span>
          </h1>
          <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E]">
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
                'inline-flex flex-1 sm:flex-none min-h-11 sm:min-h-0 items-center justify-center px-4 py-2 rounded-[12px] text-[14px] sm:text-[13px] font-semibold transition-colors cursor-pointer select-none',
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

      <div className="rounded-[18px] bg-white p-3 max-md:bg-transparent max-md:p-0">
        <label className="relative block">
          <span className="sr-only">Search topics</span>
          <Search className="absolute left-3.5 max-md:left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E8E] max-md:text-[#5C6B63]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search 59 topics…"
            className="w-full h-12 sm:h-[42px] pl-10 pr-4 rounded-[12px] bg-[#F5F5F5] text-[15px] sm:text-[14px] text-[#181818] placeholder:text-[#8E8E8E] outline-none focus:bg-white focus:ring-2 focus:ring-[#007AFF]/20 max-md:h-[52px] max-md:rounded-full max-md:bg-white max-md:pl-12 max-md:text-[16px] max-md:text-[#14201B] max-md:shadow-[0_8px_22px_rgba(11,61,46,0.07)] max-md:focus:ring-[#0B7A55]/25"
          />
        </label>
      </div>


      {/* Phone: horizontally scrollable filter chips (existing exam filters) */}
      <div className="md:hidden -mx-4 flex gap-[9px] overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
              'shrink-0 whitespace-nowrap rounded-full border-[1.5px] px-4 py-2.5 text-[14px] font-bold cursor-pointer select-none',
              track === item.id
                ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                : 'border-[#E1E8E0] bg-white text-[#14201B]',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {demoAccount && (
        <div className="rounded-[14px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] px-4 py-3.5 sm:py-3 text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63] flex items-center gap-2">
          <span className="px-2.5 sm:px-2 py-1 sm:py-0.5 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] text-[12px] sm:text-[11px] font-semibold shrink-0">
            Demo
          </span>
          <span>Starting topic mastery values are sample data.</span>
        </div>
      )}

      {filteredSubjects.length === 0 && (
        <p className="rounded-[14px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] p-5 sm:p-6 text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:font-semibold max-md:text-[#5C6B63]">
          No topics match your search and filter. Try a different exam or search term.
        </p>
      )}

      {filteredSubjects.map((subject) => (
        <section key={subject.id} className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pt-2">
            <div>
              <h2 className="text-[20px] max-md:text-[17px] font-semibold max-md:font-extrabold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B] break-words">{subject.title}</h2>
              <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E]">
                {subject.bengaliTitle} · {subject.topics.length} topics
              </p>
            </div>
            <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-w-md w-full sm:w-auto text-left sm:text-right">{subject.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-md:gap-2.5">
            {subject.topics.map((item) => {
              const score = mastery[item.slug];
              const isWeak = score !== undefined && score < 50;
              const isStrong = score !== undefined && score >= 75;
              return (
                <Link key={item.slug} href={`/learn/${item.slug}`} className="group block">
                  <div className="rounded-[20px] max-md:rounded-[20px] bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] p-5 sm:p-6 max-md:p-[15px] flex flex-col justify-between max-md:justify-start h-full transition-transform duration-200 hover:-translate-y-0.5">
                    <div className="space-y-3 max-md:flex max-md:items-start max-md:gap-3 max-md:space-y-0">
                      <span aria-hidden="true" className="md:hidden flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px] bg-[#EFF7E4] text-[15px] font-extrabold text-[#0B7A55]">
                        {item.topic.split(/\s+/).slice(0, 2).map((w) => w.charAt(0)).join('')}
                      </span>
                      <div className="space-y-3 max-md:min-w-0 max-md:flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-1 rounded-full text-[12px] sm:text-[11px] font-semibold max-md:hidden',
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
                      </div>
                      <div>
                        <h3 className="text-[20px] max-md:text-[15.5px] font-semibold max-md:font-bold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B] group-hover:text-[#007AFF] transition-colors leading-snug break-words">
                          {item.topic}
                        </h3>
                        {item.bengaliTitle && (
                          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] mt-0.5">{item.bengaliTitle}</p>
                        )}
                      </div>
                      <p className="text-[15px] sm:text-[14px] text-[#8E8E8E] leading-relaxed line-clamp-none sm:line-clamp-2 break-words max-md:hidden">{item.description}</p>
                      </div>
                    </div>
                    <div className="mt-5 sm:mt-6 pt-4 border-t border-[#E0E0E0]/60 space-y-2.5 max-md:mt-2.5 max-md:border-0 max-md:pt-0 max-md:space-y-1.5">
                      <div className="flex items-center justify-between gap-3 text-[14px] sm:text-[13px]">
                        <span className={cn('font-medium', isWeak ? 'text-rose-600 font-semibold' : 'text-[#8E8E8E]')}>
                          {score === undefined ? (<><span className="max-md:hidden">Not measured</span><span className="md:hidden">Not started</span></>) : isWeak ? 'Needs focus' : 'Practice mastery'}
                        </span>
                        <span className="inline-flex items-center gap-2 font-semibold text-[#181818]">
                          {score !== undefined && <span>{score}%</span>}
                          <ArrowRight className="h-4 w-4 text-[#8E8E8E] group-hover:text-[#007AFF] group-hover:translate-x-0.5 transition-all" />
                        </span>
                      </div>
                      {score !== undefined && (
                        <div className="h-2 w-full rounded-full bg-[#F5F5F5] overflow-hidden">
                          <div
                            className={cn('h-full rounded-full transition-all', isWeak ? 'bg-rose-500' : isStrong ? 'bg-[#BBF451]' : 'bg-[#007AFF] max-md:bg-[#0B7A55]')}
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

      <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] text-center pt-2">
        Showing {visibleCount} of 59 topics · {LEARN_TOTAL_QUESTIONS.toLocaleString()} questions in the bank
      </p>
    </div>
  );
}
