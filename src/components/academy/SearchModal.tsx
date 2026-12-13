'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Search, BookOpen, HelpCircle, FileText, ArrowRight, Award } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TOPICS, QUESTIONS, VOCABULARY } from '@/lib/mock-data';

interface SearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchModal({ open, onOpenChange }: SearchModalProps) {
  const [query, setQuery] = React.useState('');
  const router = useRouter();

  const trimmed = query.trim().toLowerCase();

  const matchingTopics = React.useMemo(() => {
    if (!trimmed) return [];
    return TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(trimmed) ||
        t.bengaliTitle.toLowerCase().includes(trimmed) ||
        t.description.toLowerCase().includes(trimmed)
    );
  }, [trimmed]);

  const matchingQuestions = React.useMemo(() => {
    if (!trimmed) return [];
    return QUESTIONS.filter(
      (q) =>
        q.stem.toLowerCase().includes(trimmed) ||
        q.explanation.toLowerCase().includes(trimmed) ||
        q.tags.some((tag) => tag.toLowerCase().includes(trimmed))
    );
  }, [trimmed]);

  const matchingVocab = React.useMemo(() => {
    if (!trimmed) return [];
    return VOCABULARY.filter(
      (v) =>
        v.word.toLowerCase().includes(trimmed) ||
        v.meaningEn.toLowerCase().includes(trimmed) ||
        v.meaningBn.includes(trimmed) ||
        v.synonyms.some((s) => s.toLowerCase().includes(trimmed))
    );
  }, [trimmed]);

  const showExamResult = ['exam', 'mcq', 'question bank', 'mock test'].some((term) => trimmed.includes(term));
  const totalResults = matchingTopics.length + matchingQuestions.length + matchingVocab.length + (showExamResult ? 1 : 0);

  const handleSelectTopic = (slug: string) => {
    onOpenChange(false);
    router.push(`/learn/${slug}`);
  };

  const handleSelectPractice = (topicId: string) => {
    onOpenChange(false);
    router.push(`/practice?topic=${topicId}`);
  };

  const handleSelectVocab = () => {
    onOpenChange(false);
    router.push(`/vocabulary?search=${encodeURIComponent(query)}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-[28px] gap-0 border-border p-0 max-md:border-0 max-md:bg-[#F7F5EF] sm:max-w-xl sm:rounded-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Search Academy</DialogTitle>
        </DialogHeader>

        {/* Search Input Bar */}
        <div className="flex min-h-16 items-center px-4 py-3 border-b border-border bg-card max-md:border-[#E7EFE9] max-md:bg-white max-md:gap-2 max-md:pr-14 sm:min-h-0 sm:py-3.5">
          <Search className="h-5 w-5 text-muted-foreground mr-3 shrink-0" />
          <input
            type="text"
            aria-label="Search lessons, practice questions, vocabulary, and exams"
            placeholder="Search lessons, vocabulary, questions, or exams..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-11 w-full min-w-0 bg-transparent text-base focus:outline-none placeholder:text-muted-foreground text-foreground sm:min-h-0 sm:text-sm"
            autoFocus
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery('')}
              className="min-h-11 shrink-0 text-[13px] text-muted-foreground hover:text-foreground font-semibold px-3 py-2 rounded-xl bg-secondary cursor-pointer sm:min-h-0 sm:text-xs sm:font-medium sm:px-1.5 sm:py-0.5 sm:rounded max-md:rounded-full max-md:bg-[#F7F5EF] max-md:font-bold max-md:text-[#14201B]"
            >
              Clear
            </button>
          )}
        </div>

        {/* Search Results Display */}
        <div className="max-h-[calc(92dvh-4.5rem)] overflow-y-auto p-4 space-y-5 bg-background max-md:bg-[#F7F5EF] sm:max-h-[60vh]">
          {!trimmed ? (
            <div className="py-8 text-center text-muted-foreground max-md:rounded-3xl max-md:bg-white max-md:px-5 max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
              <p className="text-sm font-medium max-md:text-[15px] max-md:font-bold max-md:text-[#14201B]">Type a grammar rule, vocabulary word, or concept</p>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                <span className="text-[11px] px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-semibold max-md:rounded-full max-md:bg-[#EFF7E4] max-md:px-3 max-md:py-1.5 max-md:text-[12px] max-md:font-bold max-md:text-[#0B3D2E]">
                  Prepositions
                </span>
                <span className="text-[11px] px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-semibold max-md:rounded-full max-md:bg-[#EFF7E4] max-md:px-3 max-md:py-1.5 max-md:text-[12px] max-md:font-bold max-md:text-[#0B3D2E]">
                  Subject-Verb
                </span>
                <span className="text-[11px] px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-semibold max-md:rounded-full max-md:bg-[#EFF7E4] max-md:px-3 max-md:py-1.5 max-md:text-[12px] max-md:font-bold max-md:text-[#0B3D2E]">
                  Conditionals
                </span>
                <span className="text-[11px] px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-semibold max-md:rounded-full max-md:bg-[#EFF7E4] max-md:px-3 max-md:py-1.5 max-md:text-[12px] max-md:font-bold max-md:text-[#0B3D2E]">
                  Ephemeral
                </span>
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-8 text-center text-muted-foreground max-md:rounded-3xl max-md:bg-white max-md:px-5 max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
              <p className="text-sm font-semibold text-foreground max-md:text-[16px] max-md:font-extrabold max-md:text-[#14201B]">No matching items found</p>
              <p className="text-xs mt-1 max-md:text-[14px] max-md:leading-relaxed max-md:text-[#5C6B63]">Try a different grammatical term or vocabulary word</p>
            </div>
          ) : (
            <>
              {matchingTopics.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block max-md:text-[#0B7A55] max-md:tracking-[0.08em]">
                    Topics & Lessons ({matchingTopics.length})
                  </span>
                  <div className="space-y-1">
                    {matchingTopics.map((topic) => (
                      <button
                        key={topic.id}
                        onClick={() => handleSelectTopic(topic.slug)}
                        className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-white p-3 text-left shadow-[0_6px_18px_rgba(11,61,46,0.06)] transition-colors hover:bg-secondary/70 md:bg-transparent md:shadow-none group cursor-pointer sm:min-h-0 sm:rounded-xl sm:p-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <BookOpen className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                              {topic.title}
                            </p>
                            <p className="text-xs text-muted-foreground">{topic.bengaliTitle}</p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchingQuestions.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block max-md:text-[#0B7A55] max-md:tracking-[0.08em]">
                    Practice Questions ({matchingQuestions.length})
                  </span>
                  <div className="space-y-1">
                    {matchingQuestions.slice(0, 5).map((q) => (
                      <button
                        key={q.id}
                        onClick={() => handleSelectPractice(q.topicId)}
                        className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-white p-3 text-left shadow-[0_6px_18px_rgba(11,61,46,0.06)] transition-colors hover:bg-secondary/70 md:bg-transparent md:shadow-none group cursor-pointer sm:min-h-0 sm:rounded-xl sm:p-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                            <HelpCircle className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                              {q.stem}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">{q.explanation}</p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchingVocab.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block max-md:text-[#0B7A55] max-md:tracking-[0.08em]">
                    Vocabulary Items ({matchingVocab.length})
                  </span>
                  <div className="space-y-1">
                    {matchingVocab.slice(0, 4).map((v) => (
                      <button
                        key={v.id}
                        onClick={handleSelectVocab}
                        className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-white p-3 text-left shadow-[0_6px_18px_rgba(11,61,46,0.06)] transition-colors hover:bg-secondary/70 md:bg-transparent md:shadow-none group cursor-pointer sm:min-h-0 sm:rounded-xl sm:p-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-foreground">
                              {v.word} <span className="text-xs font-normal text-muted-foreground">({v.partOfSpeech})</span>
                            </p>
                            <p className="text-xs text-muted-foreground">{v.meaningBn} — {v.meaningEn}</p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showExamResult && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block max-md:text-[#0B7A55] max-md:tracking-[0.08em]">
                    Exams
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      router.push('/exams');
                    }}
                    className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-white p-3 text-left shadow-[0_6px_18px_rgba(11,61,46,0.06)] transition-colors hover:bg-secondary/70 md:bg-transparent md:shadow-none group sm:min-h-0 sm:rounded-xl sm:p-2.5"
                  >
                    <span className="flex items-center gap-3">
                      <span className="h-8 w-8 rounded-lg bg-violet-500/10 text-violet-600 flex items-center justify-center">
                        <Award className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-sm font-bold text-foreground">Exam center and MCQ question bank</span>
                        <span className="block text-xs text-muted-foreground">Choose a timed model test or build an MCQ mock test</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
