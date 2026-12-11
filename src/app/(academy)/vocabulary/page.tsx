'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, ArrowLeft, ArrowRight } from 'lucide-react';
import { VOCABULARY } from '@/lib/mock-data';
import { VocabularyCard } from '@/components/vocabulary/VocabularyCard';
import { VocabularyClusters } from '@/components/vocabulary/VocabularyClusters';
import { cn } from '@/lib/utils';
import { getSavedWordIds, setSavedWordIds, isDemoStudent } from '@/lib/store';
import {
  getVocabDeck,
  saveVocabCard,
  removeVocabCard,
  pruneVocabDeck,
  localDateKey,
  type VocabCardState,
} from '@/lib/practice-engine';
import { useHasHydrated } from '@/lib/use-hydrated';

/**
 * The spaced-repetition deck is the one saved-words store: the header
 * count, the cluster Save buttons, the Saved tab and the deck heading
 * all read it, so they can never disagree. Words saved through the old
 * saved-IDs list (word-list bookmarks from before the deck existed) are
 * migrated into the deck once here; the saved-IDs list is then kept as
 * a mirror of the deck's list words. The prune also runs here: cards
 * saved before the real-word filter existed are dropped before the
 * deck is shown or counted.
 */
function loadDeck(): VocabCardState[] {
  pruneVocabDeck();
  for (const wordId of getSavedWordIds()) {
    const item = VOCABULARY.find((entry) => entry.id === wordId);
    if (item) {
      saveVocabCard({ word: item.word, rung: 0, dueDate: localDateKey(new Date()), source: 'saved' });
    }
  }
  const deck = getVocabDeck();
  setSavedWordIds(
    VOCABULARY.filter((item) =>
      deck.some((card) => card.word.toLowerCase() === item.word.toLowerCase()),
    ).map((item) => item.id),
  );
  return deck;
}

function VocabularyContent() {
  const isHydrated = useHasHydrated();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [searchQuery, setSearchQuery] = React.useState(initialSearch);
  const [activeTab, setActiveTab] = React.useState<'all' | 'saved' | 'flashcards'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [flashcardIndex, setFlashcardIndex] = React.useState(0);
  const [isFlipped, setIsFlipped] = React.useState(false);

  const [deck, setDeck] = React.useState<VocabCardState[]>(loadDeck);
  // Saved list words are derived from the deck, never a second count.
  const savedIds = React.useMemo(
    () =>
      VOCABULARY.filter((item) =>
        deck.some((card) => card.word.toLowerCase() === item.word.toLowerCase()),
      ).map((item) => item.id),
    [deck],
  );

  const handleDeckChange = React.useCallback((nextDeck: VocabCardState[]) => {
    setDeck(nextDeck);
    setSavedWordIds(
      VOCABULARY.filter((item) =>
        nextDeck.some((card) => card.word.toLowerCase() === item.word.toLowerCase()),
      ).map((item) => item.id),
    );
  }, []);
  const demoAccount = isDemoStudent();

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

  if (!isHydrated) {
    return (
      <div className="max-w-[1160px] mx-auto px-6 py-12 text-center text-[14px] text-[#8E8E8E]">
        Loading your vocabulary list...
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Vocabulary </span>
            <span className="text-[#8E8E8E]">Hub</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            High-frequency competitive exam words with English definitions, বাংলা অর্থ, and antonym pairings.
          </p>
        </div>

        {/* Mode Switches */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Words' },
            { id: 'flashcards', label: 'Flashcards' },
            { id: 'saved', label: `Saved words (${deck.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id as 'all' | 'saved' | 'flashcards');
                setIsFlipped(false);
                setFlashcardIndex(0);
              }}
              aria-pressed={activeTab === tab.id}
              className={cn(
                'px-4 py-2 rounded-[12px] text-[13px] font-semibold transition-colors cursor-pointer select-none',
                activeTab === tab.id
                  ? 'bg-[#181818] text-white'
                  : 'bg-white text-[#181818]/75 hover:text-[#181818]'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {demoAccount && (
        <div className="rounded-[14px] bg-white px-4 py-3 text-[13px] text-[#8E8E8E] flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-[#BBF451] text-[#181818] text-[11px] font-semibold shrink-0">
            Demo
          </span>
          <span>Starting saved-word list is sample data; changes save locally.</span>
        </div>
      )}

      {/* Search + Difficulty Strip */}
      <div className="rounded-[18px] bg-white p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E8E]" />
          <input
            type="text"
            placeholder="Search by English word, বাংলা অর্থ, or synonym..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-[42px] pl-10 pr-4 rounded-[12px] bg-[#F5F5F5] text-[14px] text-[#181818] placeholder:text-[#8E8E8E] outline-none focus:bg-white focus:ring-2 focus:ring-[#007AFF]/20"
          />
        </div>

        <div role="group" aria-label="Filter by difficulty" className="flex items-center gap-1.5 px-1">
          {(['all', 'easy', 'medium', 'hard'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setSelectedDifficulty(diff)}
              aria-pressed={selectedDifficulty === diff}
              className={cn(
                'px-3 py-2 rounded-[10px] text-[12px] font-semibold capitalize transition-colors cursor-pointer',
                selectedDifficulty === diff
                  ? 'bg-[#BBF451] text-[#181818]'
                  : 'text-[#8E8E8E] hover:text-[#181818] hover:bg-[#F5F5F5]'
              )}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* FLASHCARD MODE */}
      {activeTab === 'flashcards' && currentFlashcard && (
        <div className="max-w-[580px] mx-auto space-y-4 pt-2">
          <div className="flex justify-between text-[12px] font-mono text-[#8E8E8E] uppercase px-1">
            <span>
              Card {flashcardIndex + 1} / {filteredWords.length}
            </span>
            <span>Tap card to flip</span>
          </div>

          <button
            type="button"
            onClick={() => setIsFlipped(!isFlipped)}
            aria-pressed={isFlipped}
            aria-label={
              isFlipped
                ? `Hide definition for ${currentFlashcard.word}`
                : `Reveal definition for ${currentFlashcard.word}`
            }
            className={cn(
              'w-full min-h-[280px] rounded-[24px] p-8 flex flex-col items-center justify-center text-center cursor-pointer select-none transition-colors',
              isFlipped ? 'bg-[#181818] text-white' : 'bg-white text-[#181818]'
            )}
          >
            {!isFlipped ? (
              <div className="space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-[#F5F5F5] font-mono text-[12px] text-[#8E8E8E]">
                  {currentFlashcard.partOfSpeech} · {currentFlashcard.ipa}
                </span>
                <h2 className="text-[36px] sm:text-[42px] font-semibold tracking-[-0.025em] text-[#181818]">
                  {currentFlashcard.word}
                </h2>
                <p className="text-[13px] text-[#8E8E8E] pt-2">
                  Tap to reveal definition, বাংলা অর্থ &amp; synonyms
                </p>
              </div>
            ) : (
              <div className="space-y-3 animate-in">
                <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[13px] font-semibold">
                  বাংলা: {currentFlashcard.meaningBn}
                </span>
                <p className="text-[16px] font-medium text-white leading-relaxed">
                  {currentFlashcard.meaningEn}
                </p>
                <div className="pt-2 text-[13px] text-white/75 space-y-1">
                  <p>
                    <strong className="text-[#BBF451]">Synonyms:</strong> {currentFlashcard.synonyms.join(', ')}
                  </p>
                  <p>
                    <strong className="text-white/90">Antonyms:</strong> {currentFlashcard.antonyms.join(', ')}
                  </p>
                </div>
              </div>
            )}
          </button>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsFlipped(false);
                setFlashcardIndex((prev) => Math.max(0, prev - 1));
              }}
              disabled={flashcardIndex === 0}
              className="inline-flex items-center gap-2 h-[44px] px-5 rounded-[14px] bg-white hover:bg-[#EAEAEA] disabled:opacity-40 text-[#181818] text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsFlipped(false);
                setFlashcardIndex((prev) => Math.min(filteredWords.length - 1, prev + 1));
              }}
              disabled={flashcardIndex === filteredWords.length - 1}
              className="inline-flex items-center gap-2 h-[44px] px-5 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] disabled:opacity-40 text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <span>Next Word</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Clusters first: words in meaning families, tested four ways,
          with the spaced-repetition deck. The A–Z list below stays. */}
      <VocabularyClusters deck={deck} onDeckChange={handleDeckChange} />

      {/* LIST VIEW */}
      {activeTab !== 'flashcards' && (
        <div>
          {filteredWords.length === 0 ? (
            <div className="rounded-[20px] bg-white p-6 sm:p-10 text-center space-y-3">
              <p className="text-[15px] text-[#8E8E8E]">No vocabulary items match your criteria.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDifficulty('all');
                }}
                className="px-4 py-2 rounded-[12px] bg-[#181818] text-white text-[13px] font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredWords.map((item) => (
                <VocabularyCard
                  key={item.id}
                  item={item}
                  isSavedInitial={savedIds.includes(item.id)}
                  onSavedChange={(wordId, saved) => {
                    const item = VOCABULARY.find((entry) => entry.id === wordId);
                    if (!item) return;
                    if (saved) {
                      saveVocabCard({
                        word: item.word,
                        rung: 0,
                        dueDate: localDateKey(new Date()),
                        source: 'saved',
                      });
                    } else {
                      removeVocabCard(item.word);
                    }
                    handleDeckChange(getVocabDeck());
                  }}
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
        <div className="max-w-[1160px] mx-auto p-6 sm:p-10 text-center text-[14px] text-[#8E8E8E]">
          Loading vocabulary hub...
        </div>
      }
    >
      <VocabularyContent />
    </React.Suspense>
  );
}
