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
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12 text-center text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] app-state-loading">
        Loading your vocabulary list...
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-md:bg-[#0B3D2E] max-md:rounded-[28px] max-md:p-5 max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)] max-md:gap-5">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold max-md:font-extrabold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818] max-md:text-white">Vocabulary </span>
            <span className="text-[#8E8E8E] max-md:text-[#B8E62E]">Hub</span>
          </h1>
          <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-white/75">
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
                'inline-flex flex-1 sm:flex-none min-h-11 sm:min-h-0 items-center justify-center px-4 py-2 rounded-[12px] text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors cursor-pointer select-none whitespace-nowrap max-md:min-h-[48px] max-md:rounded-full max-md:border max-md:border-white/20',
                activeTab === tab.id
                  ? 'bg-[#181818] max-md:bg-[#B8E62E] text-white max-md:text-[#0B3D2E] max-md:border-[#B8E62E]'
                  : 'bg-white text-[#181818]/75 hover:text-[#181818] max-md:bg-white/15 max-md:text-white max-md:hover:text-white'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {demoAccount && (
        <div className="rounded-[14px] bg-white max-md:rounded-[20px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] max-md:border max-md:border-[#E7EFE9] px-4 py-3.5 sm:py-3 text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63] flex items-center gap-2">
          <span className="px-2.5 sm:px-2 py-1 sm:py-0.5 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[12px] sm:text-[11px] font-semibold max-md:font-bold shrink-0">
            Demo
          </span>
          <span>Starting saved-word list is sample data; changes save locally.</span>
        </div>
      )}

      {/* Search + Difficulty Strip */}
      <div className="rounded-[18px] bg-white max-md:bg-transparent max-md:shadow-none max-md:border-0 max-md:p-0 p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E8E] max-md:text-[#5C6B63]" />
          <input
            type="text"
            placeholder="Search by English word, বাংলা অর্থ, or synonym..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 sm:h-[42px] pl-10 pr-4 rounded-[12px] bg-[#F5F5F5] max-md:bg-white text-[15px] sm:text-[14px] text-[#181818] max-md:text-[#14201B] placeholder:text-[#8E8E8E] max-md:placeholder:text-[#5C6B63] outline-none focus:bg-white focus:ring-2 focus:ring-[#007AFF]/20 max-md:focus:ring-[#0B7A55]/25 max-md:h-[54px] max-md:rounded-full max-md:shadow-[0_8px_22px_rgba(11,61,46,0.07)] max-md:border max-md:border-[#E7EFE9] max-md:pl-11"
          />
        </div>

        <div role="group" aria-label="Filter by difficulty" className="flex items-center gap-1.5 px-0 sm:px-1">
          {(['all', 'easy', 'medium', 'hard'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setSelectedDifficulty(diff)}
              aria-pressed={selectedDifficulty === diff}
              className={cn(
                'inline-flex flex-1 sm:flex-none min-h-11 sm:min-h-0 items-center justify-center px-3 py-2 rounded-[10px] text-[13px] sm:text-[12px] font-semibold max-md:font-bold capitalize transition-colors cursor-pointer max-md:min-h-[46px] max-md:rounded-full max-md:border',
                selectedDifficulty === diff
                  ? 'bg-[#BBF451] max-md:bg-[#0B3D2E] text-[#181818] max-md:text-white max-md:border-[#0B3D2E]'
                  : 'text-[#8E8E8E] max-md:text-[#14201B] hover:text-[#181818] hover:bg-[#F5F5F5] max-md:bg-white max-md:border-[#E1E8E0]'
              )}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Flashcards with no matching word used to render blank space
          on phone; presentational empty state only (md:hidden). */}
      {activeTab === 'flashcards' && !currentFlashcard && (
        <div className="app-state-empty text-center text-[15px] leading-relaxed md:hidden">
          No flashcards match your search and filters. Clear the search or pick another difficulty.
        </div>
      )}

      {/* FLASHCARD MODE */}
      {activeTab === 'flashcards' && currentFlashcard && (
        <div className="max-w-[580px] mx-auto space-y-4 pt-2">
          <div className="flex justify-between gap-3 text-[13px] sm:text-[12px] font-mono text-[#8E8E8E] max-md:text-[#5C6B63] uppercase px-1">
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
              'w-full min-h-[300px] sm:min-h-[280px] rounded-[24px] p-5 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer select-none transition-colors max-md:rounded-[28px] max-md:shadow-[0_10px_28px_rgba(11,61,46,0.10)] max-md:border max-md:border-[#E7EFE9]',
              isFlipped ? 'bg-[#181818] max-md:bg-[#0B3D2E] text-white' : 'bg-white text-[#181818] max-md:text-[#14201B]'
            )}
          >
            {!isFlipped ? (
              <div className="space-y-3">
                <span className="inline-block px-3 py-1.5 sm:py-1 rounded-full bg-[#F5F5F5] max-md:bg-[#F7F5EF] font-mono text-[13px] sm:text-[12px] text-[#8E8E8E] max-md:text-[#5C6B63]">
                  {currentFlashcard.partOfSpeech} · {currentFlashcard.ipa}
                </span>
                <h2 className="text-[36px] sm:text-[42px] font-semibold max-md:font-bold tracking-[-0.025em] leading-tight break-words text-[#181818] max-md:text-[#14201B]">
                  {currentFlashcard.word}
                </h2>
                <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63] pt-2">
                  Tap to reveal definition, বাংলা অর্থ &amp; synonyms
                </p>
              </div>
            ) : (
              <div className="space-y-3 animate-in">
                <span className="inline-block px-3.5 sm:px-3 py-1.5 sm:py-1 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[15px] sm:text-[13px] leading-relaxed sm:leading-normal break-words font-semibold max-md:font-bold">
                  বাংলা: {currentFlashcard.meaningBn}
                </span>
                <p className="text-[17px] sm:text-[16px] font-medium text-white leading-relaxed break-words">
                  {currentFlashcard.meaningEn}
                </p>
                <div className="pt-2 text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-white/75 space-y-1.5 sm:space-y-1">
                  <p>
                    <strong className="text-[#BBF451] max-md:text-[#B8E62E]">Synonyms:</strong> {currentFlashcard.synonyms.join(', ')}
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
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 h-12 sm:h-[44px] px-5 rounded-[14px] bg-white hover:bg-[#EAEAEA] max-md:hover:bg-[#EFF7E4] disabled:opacity-40 text-[#181818] max-md:text-[#14201B] max-md:h-[54px] max-md:rounded-[19px] max-md:border max-md:border-[#E7EFE9] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] text-[15px] sm:text-[14px] font-semibold max-md:font-bold transition-colors cursor-pointer"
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
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 h-12 sm:h-[44px] px-5 rounded-[14px] bg-[#007AFF] max-md:bg-[#0B3D2E] hover:bg-[#0061D6] max-md:hover:bg-[#0B7A55] disabled:opacity-40 text-white max-md:h-[54px] max-md:rounded-[19px] max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)] text-[15px] sm:text-[14px] font-semibold max-md:font-bold transition-colors cursor-pointer"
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
            <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-5 sm:p-10 text-center space-y-3">
              <p className="text-[15px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">No vocabulary items match your criteria.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDifficulty('all');
                }}
                className="inline-flex min-h-11 sm:min-h-0 items-center justify-center px-5 sm:px-4 py-2 rounded-[12px] bg-[#181818] max-md:bg-[#0B3D2E] max-md:min-h-12 max-md:rounded-[14px] text-white text-[14px] sm:text-[13px] font-semibold max-md:font-bold cursor-pointer"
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
        <div className="max-w-[1160px] mx-auto p-5 sm:p-10 text-center text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] app-state-loading">
          Loading vocabulary hub...
        </div>
      }
    >
      <VocabularyContent />
    </React.Suspense>
  );
}
