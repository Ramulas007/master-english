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
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-10">
        <Card className="space-y-3 p-5 sm:p-6 text-center max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
          <h1 className="text-[22px] sm:text-xl font-bold text-foreground max-md:text-[#14201B] max-md:font-extrabold">Lesson not found</h1>
          <p className="text-[15px] sm:text-sm leading-relaxed sm:leading-normal text-muted-foreground max-md:text-[#5C6B63]">This topic is unavailable. Choose a lesson from the topic list.</p>
          <Button asChild className="mx-auto min-h-11 sm:min-h-0 w-full sm:w-auto text-[15px] sm:text-sm max-md:min-h-[56px] max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:font-bold max-md:text-white max-md:hover:bg-[#0B3D2E]">
            <Link href="/learn">Browse all topics</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const topicMastery = mastery[topic.id];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6 max-md:bg-[#F7F5EF] max-md:text-[#14201B]">
      {/* Phone: deep-green rounded-bottom header zone merging under the
          phone header; on desktop this wrapper is plain and spacing is
          the same as before. */}
      <div className="space-y-5 sm:space-y-6 max-md:-mx-4 max-md:-mt-5 max-md:rounded-b-[32px] max-md:bg-[#0B3D2E] max-md:px-5 max-md:pb-7 max-md:pt-5 max-md:text-white">
      {/* Top Breadcrumb & Back Link */}
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" asChild className="min-h-11 sm:min-h-8 gap-1 px-2 sm:px-3 text-[14px] sm:text-xs text-muted-foreground hover:text-foreground max-md:rounded-full max-md:bg-white/10 max-md:px-3.5 max-md:text-white max-md:hover:bg-white/20 max-md:hover:text-white">
          <Link href="/learn">
            <ChevronLeft className="h-4 w-4" />
            <span>All Topics</span>
          </Link>
        </Button>

        <Button size="sm" variant="outline" asChild className="min-h-11 sm:min-h-8 gap-1.5 px-3.5 sm:px-3 text-[14px] sm:text-xs font-bold max-md:rounded-full max-md:border-white/20 max-md:bg-white/10 max-md:text-white max-md:hover:bg-white/20 max-md:hover:text-white">
          <Link href={`/exams/mcq/create?topic=${encodeURIComponent(topic.title)}&count=${Math.min(10, topic.totalQuestions)}&autostart=1`}>
            <Dumbbell className="h-3.5 w-3.5" />
            <span>Practice Topic</span>
          </Link>
        </Button>
      </div>

      {/* Lesson Header (Section 9) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px] sm:text-xs font-bold text-muted-foreground max-md:text-white/70 uppercase tracking-wider">
          <span>{topic.title}</span>
          <span>Lesson {lesson.sequence} of {topic.lessonsCount}</span>
        </div>
        <h1 className="text-2xl sm:text-2xl max-md:text-[26px] font-extrabold tracking-tight text-foreground max-md:text-white leading-snug break-words">
          {lesson.title}
        </h1>
        {lesson.bengaliTitle && (
          <p className="text-base sm:text-sm max-md:text-[17px] leading-relaxed break-words text-primary max-md:text-[#B8E62E] font-serif">{lesson.bengaliTitle}</p>
        )}
        {!authoredLesson && template && !template.full && (
          <p role="status" className="rounded-lg max-md:rounded-2xl border border-amber-500/20 max-md:border-amber-300/30 bg-amber-500/10 max-md:bg-amber-400/15 p-3.5 sm:p-3 text-[14px] sm:text-xs leading-relaxed break-words font-medium text-amber-800 dark:text-amber-300 max-md:text-amber-100">
            A full lesson for this topic is being prepared. Start with this overview and the {Math.min(10, topic.totalQuestions)}-question quick check below.
          </p>
        )}
        {grouped && (
          <p className="rounded-lg max-md:rounded-2xl border border-border max-md:border-white/15 bg-card max-md:bg-white/10 p-3.5 sm:p-3 text-[14px] sm:text-xs leading-relaxed break-words font-medium text-muted-foreground max-md:text-white/85">
            Subject: {grouped.subject.title}
          </p>
        )}
        <p className="pt-2 text-[14px] sm:text-xs leading-relaxed text-muted-foreground max-md:text-white/75">
          {topicMastery === undefined
            ? 'Practice mastery is not measured yet. Try the topic practice after this lesson.'
            : `Current practice mastery: ${topicMastery}%`}
        </p>
      </div>
      </div>

      {/* Content Units: Atomic Rules & Interactive Checks (Section 9 & 10) */}
      <div className="space-y-4 sm:space-y-6 pt-2">
        {lesson.sections.map((section, idx) => {
          if (section.type === 'rule') {
            return (
              <Card key={section.id} className="p-4 sm:p-6 border-border space-y-4 bg-card max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
                <div className="flex items-center gap-2 text-primary max-md:text-[#0B7A55] font-bold text-[13px] sm:text-xs uppercase tracking-wider break-words">
                  <BookOpen className="h-4 w-4" />
                  <span>{section.title || `Rule ${idx + 1}`}</span>
                </div>

                <div className="p-4 rounded-xl max-md:rounded-2xl bg-secondary/70 max-md:bg-[#F7F5EF] border border-border max-md:border-0 min-w-0">
                  <p className="text-[15px] sm:text-base font-semibold text-foreground max-md:text-[#14201B] leading-relaxed break-words">
                    {section.content}
                  </p>
                </div>

                {section.bengaliContent && (
                  <div className="p-4 sm:p-3.5 rounded-xl max-md:rounded-2xl bg-accent/30 max-md:bg-[#EFF7E4] border border-border/80 max-md:border-0 min-w-0">
                    <p className="text-[15px] sm:text-sm max-md:text-[16px] text-foreground/90 max-md:text-[#14201B] font-serif leading-relaxed break-words">
                      {section.bengaliContent}
                    </p>
                  </div>
                )}

                {section.examples && section.examples.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <h4 className="text-[13px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Exam Examples:
                    </h4>
                    <div className="space-y-2">
                      {section.examples.map((ex, i) => (
                        <div key={i} className="p-3.5 sm:p-3 rounded-xl max-md:rounded-2xl bg-card max-md:bg-white border border-border/70 max-md:border-[#E7EFE9] text-[15px] sm:text-sm min-w-0">
                          <p className="font-semibold leading-relaxed sm:leading-normal break-words text-foreground">{ex.sentence}</p>
                          {ex.bengali && (
                            <p className="text-sm sm:text-xs max-md:text-[15px] leading-relaxed break-words text-muted-foreground max-md:text-[#5C6B63] font-serif mt-1">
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
                  <h3 className="text-[15px] sm:text-sm font-bold uppercase tracking-wider text-foreground">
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
      <Card className="p-4 sm:p-6 border-border space-y-3 bg-card max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <h3 className="text-[15px] sm:text-sm font-bold uppercase tracking-wider text-foreground">
          {Math.min(10, topic.totalQuestions)}-question quick check
        </h3>
        <p className="text-[15px] sm:text-sm leading-relaxed sm:leading-normal text-muted-foreground">
          {Math.min(10, topic.totalQuestions)} questions in Learn mode, untimed — or in Exam mode, timed. Answers are reviewed after you submit, never during the test.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="min-h-12 sm:min-h-10 w-full sm:w-auto gap-2 text-[15px] sm:text-sm font-bold max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:text-white max-md:hover:bg-[#0B3D2E]">
            <Link href={`/exams/mcq/create?topic=${encodeURIComponent(topic.title)}&count=${Math.min(10, topic.totalQuestions)}&autostart=1`}>
              <span>Start {Math.min(10, topic.totalQuestions)}-question check</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Card>

      {/* Completion CTA */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 pt-5 sm:pt-6 border-t border-border max-md:border-[#E7EFE9]">
        <Button variant="outline" asChild className="min-h-11 sm:min-h-10 w-full sm:w-auto text-[15px] sm:text-sm max-md:rounded-2xl max-md:border-0 max-md:bg-white max-md:text-[#14201B] max-md:shadow-[0_8px_20px_rgba(11,61,46,0.08)]">
          <Link href="/learn">Back to Topics</Link>
        </Button>

        <Button asChild className="min-h-12 sm:min-h-10 w-full sm:w-auto gap-2 text-[15px] sm:text-sm font-bold max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:text-white max-md:hover:bg-[#0B3D2E]">
          <Link href={`/exams/mcq/create?topic=${encodeURIComponent(topic.title)}&count=${Math.min(10, topic.totalQuestions)}&autostart=1`}>
            <span>Start Topic Practice</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
