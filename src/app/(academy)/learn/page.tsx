'use client';

import * as React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { TOPICS } from '@/lib/mock-data';
import { getStoredMastery } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function LearnIndexPage() {
  const [activeCategory, setActiveCategory] = React.useState<'all' | 'grammar' | 'vocabulary' | 'sentence'>('all');
  const [mastery] = React.useState<Record<string, number>>(getStoredMastery);

  const filteredTopics = React.useMemo(() => {
    if (activeCategory === 'all') return TOPICS;
    return TOPICS.filter((t) => t.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Page Title & Intro */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Learn English
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Structured atomic lessons engineered for high-frequency competitive exam patterns.
        </p>
      </div>

      {/* Category Filter Pills (Section 8) */}
      <div className="flex flex-wrap gap-2 pb-2">
        {[
          { id: 'all', label: 'All Topics' },
          { id: 'grammar', label: 'Grammar' },
          { id: 'vocabulary', label: 'Vocabulary' },
          { id: 'sentence', label: 'Sentence Correction' },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id as 'all' | 'grammar' | 'vocabulary' | 'sentence')}
            className={cn(
              'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer select-none',
              activeCategory === cat.id
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Topics Grid with Mastery Progress (Section 8) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredTopics.map((topic) => {
          const score = mastery[topic.id] || 60;
          const isWeak = score < 50;

          return (
            <Link key={topic.id} href={`/learn/${topic.slug}`}>
              <Card
                className={cn(
                  'p-5 sm:p-6 transition-all hover:border-primary/50 group flex flex-col justify-between h-full bg-card interactive-lift',
                  isWeak && 'border-rose-200/70 dark:border-rose-900/40'
                )}
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <Badge variant={isWeak ? 'destructive' : 'secondary'} className="text-[10px] capitalize">
                      {topic.category}
                    </Badge>
                    <span className="text-xs font-bold text-muted-foreground">
                      {topic.lessonsCount} Lessons • {topic.totalQuestions} Qs
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                    {topic.title}
                  </h3>
                  <p className="text-xs font-serif text-muted-foreground mt-0.5">
                    {topic.bengaliTitle}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {topic.description}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="mt-5 pt-3 border-t border-border/70 space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className={cn('text-muted-foreground', isWeak && 'text-rose-600 font-bold')}>
                      {isWeak ? 'Needs Work' : 'Mastery'}
                    </span>
                    <span className="text-foreground">{score}%</span>
                  </div>
                  <Progress
                    value={score}
                    indicatorColor={isWeak ? 'bg-rose-500' : score > 75 ? 'bg-emerald-500' : 'bg-primary'}
                  />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
