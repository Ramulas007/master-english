'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { VOCABULARY } from '@/lib/mock-data';
import { VocabularyCard } from '@/components/vocabulary/VocabularyCard';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getSavedWordIds } from '@/lib/store';

function VocabularyContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [searchQuery, setSearchQuery] = React.useState(initialSearch);
  const [activeTab, setActiveTab] = React.useState<'all' | 'saved' | 'flashcards'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [flashcardIndex, setFlashcardIndex] = React.useState(0);
  const [isFlipped, setIsFlipped] = React.useState(false);

  const [savedIds] = React.useState<string[]>(getSavedWordIds);

  const filteredWords = React.useMemo(() => {
    let result = [...VOCABULARY];

    if (activeTab === 'saved') {
      result = result.filter((item) => savedIds.includes(item.id));
    }

    if (selectedDifficulty !== 'all') {
      result = result.filter((item) => item.difficulty === selectedDifficulty);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.word.toLowerCase().includes(q) ||
          item.meaningEn.toLowerCase().includes(q) ||
          item.meaningBn.includes(q) ||
          item.synonyms.some((s) => s.toLowerCase().includes(q)) ||
          item.antonyms.some((a) => a.toLowerCase().includes(q))
      );
    }

    return result;
  }, [activeTab, selectedDifficulty, searchQuery, savedIds]);

  const currentFlashcard = filteredWords[flashcardIndex] || filteredWords[0];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Vocabulary Mastery Hub
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          High-frequency competitive exam words with English definitions, বাংলা অর্থ, and antonym pairings.
        </p>
      </div>

      {/* Mode Switches: All Words, Flashcards, Saved */}
      <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'All Words' },
            { id: 'flashcards', label: 'Flashcards Mode' },
            { id: 'saved', label: `Saved (${savedIds.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as 'all' | 'saved' | 'flashcards');
                setIsFlipped(false);
                setFlashcardIndex(0);
              }}
              className={cn(
                'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer select-none',
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Difficulty Filter */}
        <div className="hidden sm:flex items-center gap-1.5">
          {(['all', 'easy', 'medium', 'hard'] as const).map((diff) => (
            <button
              key={diff}
              onClick={() => setSelectedDifficulty(diff)}
              className={cn(
                'px-2.5 py-1 rounded-md text-xs font-bold capitalize transition-colors cursor-pointer',
                selectedDifficulty === diff
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search vocabulary by English word, বাংলা অর্থ, or synonym..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-11"
        />
      </div>

      {/* FLASHCARD MODE (Section 18) */}
      {activeTab === 'flashcards' && currentFlashcard && (
        <div className="max-w-lg mx-auto space-y-4 pt-4">
          <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase">
            <span>Card {flashcardIndex + 1} of {filteredWords.length}</span>
            <span>Tap card to flip</span>
          </div>

          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="min-h-[260px] rounded-2xl border-2 border-primary/40 bg-gradient-to-b from-card to-secondary/30 p-8 flex flex-col items-center justify-center text-center cursor-pointer select-none shadow-sm hover:border-primary transition-all"
          >
            {!isFlipped ? (
              <div className="space-y-2">
                <Badge variant="outline" className="font-mono text-xs mb-2">
                  {currentFlashcard.partOfSpeech} • {currentFlashcard.ipa}
                </Badge>
                <h2 className="text-3xl font-black text-foreground tracking-tight">
                  {currentFlashcard.word}
                </h2>
                <p className="text-xs text-muted-foreground pt-4">
                  (Tap to reveal definition, বাংলা অর্থ & synonyms)
                </p>
              </div>
            ) : (
              <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
                <h3 className="text-xl font-bold text-primary font-serif">
                  বাংলা: {currentFlashcard.meaningBn}
                </h3>
                <p className="text-sm font-medium text-foreground">
                  {currentFlashcard.meaningEn}
                </p>
                <div className="pt-2 text-xs text-muted-foreground">
                  <p><strong>Synonyms:</strong> {currentFlashcard.synonyms.join(', ')}</p>
                  <p className="mt-0.5"><strong>Antonyms:</strong> {currentFlashcard.antonyms.join(', ')}</p>
                </div>
              </div>
            )}
          </div>

          {/* Flashcard Next/Prev Controls */}
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsFlipped(false);
                setFlashcardIndex((prev) => Math.max(0, prev - 1));
              }}
              disabled={flashcardIndex === 0}
            >
              Previous Word
            </Button>

            <Button
              variant="default"
              onClick={() => {
                setIsFlipped(false);
                setFlashcardIndex((prev) => Math.min(filteredWords.length - 1, prev + 1));
              }}
              disabled={flashcardIndex === filteredWords.length - 1}
            >
              Next Word
            </Button>
          </div>
        </div>
      )}

      {/* LIST VIEW (Section 18) */}
      {activeTab !== 'flashcards' && (
        <div className="space-y-4">
          {filteredWords.length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground">
              <p className="text-sm">No vocabulary items match your criteria.</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDifficulty('all');
                }}
                className="mt-2 text-primary"
              >
                Reset Filters
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredWords.map((item) => (
                <VocabularyCard
                  key={item.id}
                  item={item}
                  isSavedInitial={savedIds.includes(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function VocabularyPage() {
  return (
    <React.Suspense
      fallback={
        <div className="max-w-4xl mx-auto p-8 text-center text-muted-foreground">
          Loading vocabulary hub...
        </div>
      }
    >
      <VocabularyContent />
    </React.Suspense>
  );
}
