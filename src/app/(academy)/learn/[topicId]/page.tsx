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
import { getLearnTopic } from '@/lib/learn-groups';
import { getLessonTemplate } from '@/lib/lessons';

export default function LessonPlayerPage() {
  const params = useParams();
  const topicId = params.topicId as string;

  // Grouped bank topics (all 59, with full lessons in lessons.ts) win over
  // the 6 legacy hand-written topics in mock-data. The legacy slugs only
  // survive as aliases: /learn/prepositions and /learn/sentence-correction
  // used to show one-line stubs, while the same material has a full lesson
  // under its grouped slug. Unknown slugs still fall back to the legacy
  // topic so old links do not 404.
  const LEGACY_TOPIC_ALIASES: Record<string, string> = {
    prepositions: 'appropriate-prepositions',
    'voice-change': 'voice',
    'synonyms-antonyms': 'synonym',
    'sentence-correction': 'correction',
    tense: 'sequence-of-tense',
  };
  const grouped = getLearnTopic(topicId) ?? getLearnTopic(LEGACY_TOPIC_ALIASES[topicId] ?? '');
  const legacyTopic = grouped ? undefined : TOPICS.find((t) => t.slug === topicId || t.id === topicId);
  // A grouped topic (one of the 59 bank topics) behaves like a legacy
  // topic for this page, with its lesson from lessons.ts.
  const topic = legacyTopic ?? (grouped ? {
    id: grouped.topic.slug,
    slug: grouped.topic.slug,
    title: grouped.topic.topic,
    bengaliTitle: grouped.topic.bengaliTitle,
    category: 'grammar' as const,
    description: grouped.topic.description,
    totalQuestions: grouped.topic.count,
    lessonsCount: 1,
  } : undefined);
  const topicQuestions = legacyTopic ? QUESTIONS.filter((q) => q.topicId === legacyTopic.id) : [];
  const authoredLesson = legacyTopic ? SAMPLE_LESSONS[legacyTopic.id] : undefined;
  const template = grouped ? getLessonTemplate(grouped.topic.topic) : undefined;
  const lesson: Lesson | undefined = topic
    ? authoredLesson ?? (template ? {
      id: `lesson-${template.slug}`,
      topicId: topic.id,
      title: `${template.topic} — Full Lesson`,
      bengaliTitle: topic.bengaliTitle,
      sequence: 1,
      estMinutes: 8,
      sections: [
        {
          id: 'lesson-rule',
          type: 'rule' as const,
          title: 'Rule — নিয়ম',
          content: template.ruleEn,
          bengaliContent: template.ruleBn,
          examples: template.examples.map((example) => ({ sentence: example.sentence, bengali: example.bengali })),
        },
        {
          id: 'lesson-traps',
          type: 'rule' as const,
          title: 'Common traps — সাধারণ ভুল',
          content: template.traps.join(' '),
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
    } : {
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
    })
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
          <Link href={`/exams/mcq/create?topic=${encodeURIComponent(topic.title)}&count=${Math.min(10, topic.totalQuestions)}&autostart=1`}>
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
        {!authoredLesson && template && !template.full && (
          <p role="status" className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs font-medium text-amber-800 dark:text-amber-300">
            A full lesson for this topic is being prepared. Start with this overview and the {Math.min(10, topic.totalQuestions)}-question quick check below.
          </p>
        )}
        {grouped && (
          <p className="rounded-lg border border-border bg-card p-3 text-xs font-medium text-muted-foreground">
            {grouped.topic.count.toLocaleString()} questions in the bank for this topic · Subject: {grouped.subject.title}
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
                          <p className="font-semibold text-foreground">{ex.sentence}</p>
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

      {/* Quick check from the real bank — capped at the bank size, so a
          5-question topic offers 5 questions, not 10. */}
      <Card className="p-5 sm:p-6 border-border space-y-3 bg-card">
        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
          {Math.min(10, topic.totalQuestions)}-question quick check
        </h3>
        <p className="text-sm text-muted-foreground">
          {Math.min(10, topic.totalQuestions)} questions from the {topic.totalQuestions.toLocaleString()}-question {topic.title} bank, in Learn mode, untimed — or in Exam mode, timed. Answers are reviewed after you submit, never during the test.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="gap-2 font-bold">
            <Link href={`/exams/mcq/create?topic=${encodeURIComponent(topic.title)}&count=${Math.min(10, topic.totalQuestions)}&autostart=1`}>
              <span>Start {Math.min(10, topic.totalQuestions)}-question check</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Card>

      {/* Completion CTA */}
      <div className="flex items-center justify-between pt-6 border-t border-border">
        <Button variant="outline" asChild>
          <Link href="/learn">Back to Topics</Link>
        </Button>

        <Button asChild className="gap-2 font-bold">
          <Link href={`/exams/mcq/create?topic=${encodeURIComponent(topic.title)}&count=${Math.min(10, topic.totalQuestions)}&autostart=1`}>
            <span>Start Topic Practice</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
