'use client';

import * as React from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { VocabularyItem } from '@/lib/types';
import { toggleSaveWord } from '@/lib/store';
import { cn } from '@/lib/utils';

interface VocabularyCardProps {
  item: VocabularyItem;
  isSavedInitial?: boolean;
  onSavedChange?: (wordId: string, isSaved: boolean) => void;
}

export function VocabularyCard({
  item,
  isSavedInitial = false,
  onSavedChange,
}: VocabularyCardProps) {
  const [isSaved, setIsSaved] = React.useState(isSavedInitial);

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const saved = toggleSaveWord(item.id);
    setIsSaved(saved);
    onSavedChange?.(item.id, saved);
  };

  const diffStyle =
    item.difficulty === 'easy'
      ? 'bg-[#BBF451] text-[#181818]'
      : item.difficulty === 'medium'
      ? 'bg-[#F5F5F5] text-[#181818]'
      : 'bg-[#181818] text-white';

  return (
    <div className="rounded-[20px] bg-white p-6 flex flex-col justify-between gap-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-[#F5F5F5] text-[#181818] text-[11px] font-mono capitalize">
            {item.partOfSpeech}
          </span>
          <span className="text-[12px] font-mono text-[#8E8E8E]">{item.ipa}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className={cn('px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize', diffStyle)}>
            {item.difficulty}
          </span>

          <button
            type="button"
            onClick={handleToggleSave}
            className={cn(
              'h-9 w-9 rounded-[11px] flex items-center justify-center transition-colors cursor-pointer',
              isSaved
                ? 'bg-[#181818] text-[#BBF451]'
                : 'bg-[#F5F5F5] text-[#8E8E8E] hover:text-[#181818]'
            )}
            aria-label={isSaved ? `Remove ${item.word} from saved words` : `Save ${item.word}`}
            title={isSaved ? 'Remove from Saved Words' : 'Save Word'}
          >
            {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Word & Meanings */}
      <div className="space-y-1.5">
        <h3 className="text-[24px] font-semibold tracking-[-0.025em] text-[#181818] leading-tight">
          {item.word}
        </h3>
        <p className="text-[15px] font-semibold text-[#007AFF]">
          বাংলা: {item.meaningBn}
        </p>
        <p className="text-[14px] text-[#8E8E8E] leading-relaxed">
          {item.meaningEn}
        </p>
      </div>

      {/* Synonyms & Antonyms */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[14px] bg-[#F5F5F5] p-4">
        <div className="space-y-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E8E] block">
            Synonyms
          </span>
          <div className="flex flex-wrap gap-1.5">
            {item.synonyms.map((syn) => (
              <span
                key={syn}
                className="px-2.5 py-1 rounded-[8px] bg-white text-[12px] font-medium text-[#181818]"
              >
                {syn}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E8E] block">
            Antonyms
          </span>
          <div className="flex flex-wrap gap-1.5">
            {item.antonyms.map((ant) => (
              <span
                key={ant}
                className="px-2.5 py-1 rounded-[8px] bg-white text-[12px] font-medium text-[#8E8E8E]"
              >
                {ant}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Example Sentence */}
      <div className="rounded-[14px] bg-[#F5F5F5] p-4 space-y-1">
        <p className="text-[14px] font-medium text-[#181818] leading-relaxed">
          &ldquo;{item.exampleSentence}&rdquo;
        </p>
        {item.exampleSentenceBn && (
          <p className="text-[13px] text-[#8E8E8E]">
            {item.exampleSentenceBn}
          </p>
        )}
      </div>
    </div>
  );
}
