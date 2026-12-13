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
      ? 'bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B]'
      : item.difficulty === 'medium'
      ? 'bg-[#F5F5F5] max-md:bg-[#F7F5EF] text-[#181818] max-md:text-[#14201B]'
      : 'bg-[#181818] max-md:bg-[#0B3D2E] text-white';

  return (
    <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-5 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1.5 sm:py-1 rounded-full bg-[#F5F5F5] max-md:bg-[#F7F5EF] text-[#181818] max-md:text-[#14201B] text-[12px] sm:text-[11px] font-mono capitalize">
            {item.partOfSpeech}
          </span>
          <span className="text-[13px] sm:text-[12px] font-mono text-[#8E8E8E] max-md:text-[#5C6B63] break-all sm:break-normal">{item.ipa}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className={cn('px-2.5 py-1.5 sm:py-1 rounded-full text-[12px] sm:text-[11px] font-semibold max-md:font-bold capitalize', diffStyle)}>
            {item.difficulty}
          </span>

          <button
            type="button"
            onClick={handleToggleSave}
            className={cn(
              'h-11 w-11 sm:h-9 sm:w-9 rounded-[11px] flex items-center justify-center transition-colors cursor-pointer shrink-0 max-md:rounded-[14px]',
              isSaved
                ? 'bg-[#181818] max-md:bg-[#0B3D2E] text-[#BBF451] max-md:text-[#B8E62E]'
                : 'bg-[#F5F5F5] max-md:bg-[#F7F5EF] text-[#8E8E8E] max-md:text-[#5C6B63] hover:text-[#181818]'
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
        <h3 className="text-[26px] sm:text-[24px] font-semibold max-md:font-bold tracking-[-0.025em] text-[#181818] max-md:text-[#14201B] leading-tight break-words">
          {item.word}
        </h3>
        <p className="text-[16px] sm:text-[15px] font-semibold max-md:font-bold leading-relaxed sm:leading-normal break-words text-[#007AFF] max-md:text-[#0B7A55]">
          বাংলা: {item.meaningBn}
        </p>
        <p className="text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed break-words">
          {item.meaningEn}
        </p>
      </div>

      {/* Synonyms & Antonyms */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4">
        <div className="space-y-1.5">
          <span className="font-mono text-[11px] sm:text-[10px] uppercase tracking-wider text-[#8E8E8E] max-md:text-[#5C6B63] block">
            Synonyms
          </span>
          <div className="flex flex-wrap gap-1.5">
            {item.synonyms.map((syn) => (
              <span
                key={syn}
                className="px-2.5 py-1.5 sm:py-1 rounded-[8px] bg-white max-md:rounded-full max-md:border max-md:border-[#E7EFE9] max-md:px-3 text-[13px] sm:text-[12px] font-medium leading-snug break-words text-[#181818] max-md:text-[#14201B]"
              >
                {syn}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="font-mono text-[11px] sm:text-[10px] uppercase tracking-wider text-[#8E8E8E] max-md:text-[#5C6B63] block">
            Antonyms
          </span>
          <div className="flex flex-wrap gap-1.5">
            {item.antonyms.map((ant) => (
              <span
                key={ant}
                className="px-2.5 py-1.5 sm:py-1 rounded-[8px] bg-white max-md:rounded-full max-md:border max-md:border-[#E7EFE9] max-md:px-3 text-[13px] sm:text-[12px] font-medium leading-snug break-words text-[#8E8E8E] max-md:text-[#5C6B63]"
              >
                {ant}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Example Sentence */}
      <div className="rounded-[14px] bg-[#F5F5F5] max-md:bg-[#EFF7E4] max-md:rounded-[20px] p-4 space-y-1">
        <p className="text-[15px] sm:text-[14px] font-medium text-[#181818] max-md:text-[#14201B] leading-relaxed break-words">
          &ldquo;{item.exampleSentence}&rdquo;
        </p>
        {item.exampleSentenceBn && (
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">
            {item.exampleSentenceBn}
          </p>
        )}
      </div>
    </div>
  );
}
