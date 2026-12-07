'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft, BookOpen, ArrowRight, Dumbbell } from 'lucide-react';
import { TOPICS, SAMPLE_LESSONS, QUESTIONS } from '@/lib/mock-data';
import type { Lesson } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { InteractiveQuestionCard } from '@/components/quiz/InteractiveQuestionCard';
import { getStoredMastery } from '@/lib/store';

export default function LessonPlayerPage() {
  const params = useParams();
  const topicId = params.topicId as string;

  const topic = TOPICS.find((t) => t.slug === topicId || t.id === topicId);
  const topicQuestions = topic ? QUESTIONS.filter((q) => q.topicId === topic.id) : [];
  const authoredLesson = topic ? SAMPLE_LESSONS[topic.id] : undefined;
  const lesson: Lesson | undefined = topic
    ? authoredLesson ?? {
      id: `topic-overview-${topic.id}`,
      topicId: topic.id,
      title: `${topic.title} Overview`,
      bengaliTitle: topic.bengaliTitle,
      sequence: 1,
      estMinutes: 3,
      sections: [
        {
          id: 'topic-overview',
          type: 'rule',
          title: 'Topic overview',
          content: topic.description,
        },
        ...(topicQuestions[0]
          ? [{
            id: 'topic-quick-check',
            type: 'quick-check' as const,
            title: 'Quick Check',
            checkQuestion: topicQuestions[0],
          }]
          : []),
      ],
    }
    : undefined;
  const [mastery] = React.useState<Record<string, number>>(getStoredMastery);

  if (!topic || !lesson) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Card className="space-y-3 p-6 text-center">
          <h1 className="text-xl font-bold text-foreground">Lesson not found</h1>
          <p className="text-sm text-muted-foreground">This topic is unavailable. Choose a lesson from the topic list.</p>
          <Button asChild className="mx-auto">
            <Link href="/learn">Browse all topics</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const topicMastery = mastery[topic.id];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Breadcrumb & Back Link */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" asChild className="gap-1 text-muted-foreground hover:text-foreground">
          <Link href="/learn">
            <ChevronLeft className="h-4 w-4" />
            <span>All Topics</span>
          </Link>
        </Button>

        <Button size="sm" variant="outline" asChild className="gap-1.5 font-bold">
          <Link href={`/practice?topic=${topic.id}`}>
            <Dumbbell className="h-3.5 w-3.5" />
            <span>Practice Topic</span>
          </Link>
        </Button>
      </div>

      {/* Lesson Header (Section 9) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-muted-foreground uppercase tracking-wider">
          <span>{topic.title}</span>
          <span>Lesson {lesson.sequence} of {topic.lessonsCount}</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
          {lesson.title}
        </h1>
        {lesson.bengaliTitle && (
          <p className="text-sm text-primary font-serif">{lesson.bengaliTitle}</p>
        )}
        {!authoredLesson && (
          <p role="status" className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs font-medium text-amber-800 dark:text-amber-300">
            A full lesson is being prepared. Start with this topic overview and quick check.
          </p>
        )}
        <p className="pt-2 text-xs text-muted-foreground">
          {topicMastery === undefined
            ? 'Practice mastery is not measured yet. Try the topic practice after this lesson.'
            : `Current practice mastery: ${topicMastery}%`}
        </p>
      </div>

      {/* Content Units: Atomic Rules & Interactive Checks (Section 9 & 10) */}
      <div className="space-y-6 pt-2">
        {lesson.sections.map((section, idx) => {
          if (section.type === 'rule') {
            return (
              <Card key={section.id} className="p-5 sm:p-6 border-border space-y-4 bg-card">
                <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                  <BookOpen className="h-4 w-4" />
                  <span>{section.title || `Rule ${idx + 1}`}</span>
                </div>

                <div className="p-4 rounded-xl bg-secondary/70 border border-border">
                  <p className="text-sm sm:text-base font-semibold text-foreground leading-relaxed">
                    {section.content}
                  </p>
                </div>

                {section.bengaliContent && (
                  <div className="p-3.5 rounded-xl bg-accent/30 border border-border/80">
                    <p className="text-xs sm:text-sm text-foreground/90 font-serif leading-relaxed">
                      {section.bengaliContent}
                    </p>
                  </div>
                )}

                {section.examples && section.examples.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Exam Examples:
                    </h4>
                    <div className="space-y-2">
                      {section.examples.map((ex, i) => (
                        <div key={i} className="p-3 rounded-xl bg-card border border-border/70 text-xs sm:text-sm">
                          <p className="font-semibold text-foreground">&ldquo;{ex.sentence}&rdquo;</p>
                          {ex.bengali && (
                            <p className="text-xs text-muted-foreground font-serif mt-1">
                              {ex.bengali}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            );
          }

          if (section.type === 'quick-check' && section.checkQuestion) {
            return (
              <div key={section.id} className="space-y-3 pt-2">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                    Quick Check: Test Your Understanding
                  </h3>
                </div>
                <InteractiveQuestionCard
                  question={section.checkQuestion}
                  showNextButton={false}
                />
              </div>
            );
          }

          return null;
        })}
      </div>

      {/* Completion CTA */}
      <div className="flex items-center justify-between pt-6 border-t border-border">
        <Button variant="outline" asChild>
          <Link href="/learn">Back to Topics</Link>
        </Button>

        <Button asChild className="gap-2 font-bold">
          <Link href={`/practice?topic=${topic.id}`}>
            <span>Start Topic Practice</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
