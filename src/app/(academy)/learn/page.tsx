'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { TOPICS } from '@/lib/mock-data';
import { getStoredMastery, isDemoStudent } from '@/lib/store';
import { cn } from '@/lib/utils';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function LearnIndexPage() {
  const isHydrated = useHasHydrated();
  const [activeCategory, setActiveCategory] = React.useState<'all' | 'grammar' | 'vocabulary' | 'sentence'>('all');
  const [mastery] = React.useState<Record<string, number>>(getStoredMastery);
  const demoAccount = isDemoStudent();

  const filteredTopics = React.useMemo(() => {
    if (activeCategory === 'all') return TOPICS;
    return TOPICS.filter((t) => t.category === activeCategory);
  }, [activeCategory]);

  if (!isHydrated) {
    return (
      <div className="max-w-[1160px] mx-auto px-6 py-12 text-center text-[14px] text-[#8E8E8E]">
        Loading topic progress...
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Two-Tone Talkee Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Learn </span>
            <span className="text-[#8E8E8E]">English</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            Structured atomic lessons engineered for high-frequency competitive exam patterns.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Topics' },
            { id: 'grammar', label: 'Grammar' },
            { id: 'vocabulary', label: 'Vocabulary' },
            { id: 'sentence', label: 'Sentence Correction' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id as 'all' | 'grammar' | 'vocabulary' | 'sentence')}
              className={cn(
                'px-4 py-2 rounded-[12px] text-[13px] font-semibold transition-colors cursor-pointer select-none',
                activeCategory === cat.id
                  ? 'bg-[#181818] text-white'
                  : 'bg-white text-[#181818]/75 hover:text-[#181818] hover:bg-white/80'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {demoAccount && (
        <div className="rounded-[14px] bg-white px-4 py-3 text-[13px] text-[#8E8E8E] flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-[#BBF451] text-[#181818] text-[11px] font-semibold shrink-0">
            Demo
          </span>
          <span>Starting topic mastery values are sample data.</span>
        </div>
      )}

      {/* Topics Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTopics.map((topic) => {
          const score = mastery[topic.id];
          const isWeak = score !== undefined && score < 50;
          const isStrong = score !== undefined && score >= 75;

          return (
            <Link key={topic.id} href={`/learn/${topic.slug}`} className="group block">
              <div className="rounded-[20px] bg-white p-6 flex flex-col justify-between h-full transition-transform duration-200 hover:-translate-y-0.5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold capitalize',
                        isWeak
                          ? 'bg-rose-100 text-rose-700'
                          : isStrong
                          ? 'bg-[#BBF451] text-[#181818]'
                          : 'bg-[#F5F5F5] text-[#181818]'
                      )}
                    >
                      <BookOpen className="h-3 w-3" />
                      {topic.category}
                    </span>
                    <span className="font-mono text-[12px] text-[#8E8E8E]">
                      {topic.lessonsCount} Lessons · {topic.totalQuestions} Qs
                    </span>
                  </div>

                  <div>
                    <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-[#181818] group-hover:text-[#007AFF] transition-colors leading-snug">
                      {topic.title}
                    </h3>
                    <p className="text-[13px] text-[#8E8E8E] mt-0.5">
                      {topic.bengaliTitle}
                    </p>
                  </div>

                  <p className="text-[14px] text-[#8E8E8E] leading-relaxed line-clamp-2">
                    {topic.description}
                  </p>
                </div>

                {/* Progress Bar + Action */}
                <div className="mt-6 pt-4 border-t border-[#E0E0E0]/60 space-y-2.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span
                      className={cn(
                        'font-medium',
                        isWeak ? 'text-rose-600 font-semibold' : 'text-[#8E8E8E]'
                      )}
                    >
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
                        className={cn(
                          'h-full rounded-full transition-all',
                          isWeak ? 'bg-rose-500' : isStrong ? 'bg-[#BBF451]' : 'bg-[#007AFF]'
                        )}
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
    </div>
  );
}
