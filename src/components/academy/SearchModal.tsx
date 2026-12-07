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
      <DialogContent className="sm:max-w-xl p-0 overflow-hidden rounded-2xl gap-0 border-border">
        <DialogHeader className="sr-only">
          <DialogTitle>Search Academy</DialogTitle>
        </DialogHeader>

        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-border bg-card">
          <Search className="h-5 w-5 text-muted-foreground mr-3 shrink-0" />
          <input
            type="text"
            aria-label="Search lessons, practice questions, vocabulary, and exams"
            placeholder="Search lessons, vocabulary, questions, or exams..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm focus:outline-none placeholder:text-muted-foreground text-foreground"
            autoFocus
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery('')}
              className="text-xs text-muted-foreground hover:text-foreground font-medium px-1.5 py-0.5 rounded bg-secondary cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Search Results Display */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5 bg-background">
          {!trimmed ? (
            <div className="py-8 text-center text-muted-foreground">
              <p className="text-sm font-medium">Type a grammar rule, vocabulary word, or concept</p>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                <span className="text-[11px] px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-semibold">
                  Prepositions
                </span>
                <span className="text-[11px] px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-semibold">
                  Subject-Verb
                </span>
                <span className="text-[11px] px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-semibold">
                  Conditionals
                </span>
                <span className="text-[11px] px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-semibold">
                  Ephemeral
                </span>
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <p className="text-sm font-semibold text-foreground">No matching items found</p>
              <p className="text-xs mt-1">Try a different grammatical term or vocabulary word</p>
            </div>
          ) : (
            <>
              {matchingTopics.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                    Topics & Lessons ({matchingTopics.length})
                  </span>
                  <div className="space-y-1">
                    {matchingTopics.map((topic) => (
                      <button
                        key={topic.id}
                        onClick={() => handleSelectTopic(topic.slug)}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-secondary/70 flex items-center justify-between group transition-colors cursor-pointer"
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
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                    Practice Questions ({matchingQuestions.length})
                  </span>
                  <div className="space-y-1">
                    {matchingQuestions.slice(0, 5).map((q) => (
                      <button
                        key={q.id}
                        onClick={() => handleSelectPractice(q.topicId)}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-secondary/70 flex items-center justify-between group transition-colors cursor-pointer"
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
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                    Vocabulary Items ({matchingVocab.length})
                  </span>
                  <div className="space-y-1">
                    {matchingVocab.slice(0, 4).map((v) => (
                      <button
                        key={v.id}
                        onClick={handleSelectVocab}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-secondary/70 flex items-center justify-between group transition-colors cursor-pointer"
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
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                    Exams
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      router.push('/exams');
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-secondary/70 flex items-center justify-between group transition-colors"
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
