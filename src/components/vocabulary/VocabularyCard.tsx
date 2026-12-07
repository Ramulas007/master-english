'use client';

import * as React from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { VocabularyItem } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { toggleSaveWord } from '@/lib/store';

interface VocabularyCardProps {
  item: VocabularyItem;
  isSavedInitial?: boolean;
  onSavedChange?: (wordId: string, isSaved: boolean) => void;
}

export function VocabularyCard({ item, isSavedInitial = false, onSavedChange }: VocabularyCardProps) {
  const [isSaved, setIsSaved] = React.useState(isSavedInitial);

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const saved = toggleSaveWord(item.id);
    setIsSaved(saved);
    onSavedChange?.(item.id, saved);
  };

  return (
    <Card className="rounded-2xl border border-border p-5 sm:p-6 shadow-xs bg-card interactive-lift">
      {/* Header with Part of speech, IPA and Bookmark */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-border/70">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[11px] font-mono capitalize">
            {item.partOfSpeech}
          </Badge>
          <span className="text-xs font-mono text-muted-foreground">{item.ipa}</span>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant={
              item.difficulty === 'easy'
                ? 'success'
                : item.difficulty === 'medium'
                ? 'warning'
                : 'destructive'
            }
            className="text-[10px] capitalize"
          >
            {item.difficulty}
          </Badge>

          <button
            type="button"
            onClick={handleToggleSave}
            className="h-10 w-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
            aria-label={isSaved ? `Remove ${item.word} from saved words` : `Save ${item.word}`}
            title={isSaved ? 'Remove from Saved Words' : 'Save Word'}
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4 text-primary fill-primary" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Word */}
      <div className="mb-4">
        <h3 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
          {item.word}
        </h3>
        <p className="text-sm font-semibold text-primary mt-1 font-serif">
          বাংলা: {item.meaningBn}
        </p>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          {item.meaningEn}
        </p>
      </div>

      {/* Synonyms & Antonyms Grid (Section 18) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-secondary/50 border border-border/60 text-xs mb-4">
        <div>
          <span className="font-bold text-emerald-700 dark:text-emerald-400 block mb-1">
            Synonyms:
          </span>
          <div className="flex flex-wrap gap-1">
            {item.synonyms.map((syn) => (
              <span key={syn} className="px-2 py-0.5 rounded-md bg-card border border-border/70 text-foreground font-medium">
                {syn}
              </span>
            ))}
          </div>
        </div>

        <div>
          <span className="font-bold text-rose-700 dark:text-rose-400 block mb-1">
            Antonyms:
          </span>
          <div className="flex flex-wrap gap-1">
            {item.antonyms.map((ant) => (
              <span key={ant} className="px-2 py-0.5 rounded-md bg-card border border-border/70 text-foreground font-medium">
                {ant}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Example Sentence */}
      <div className="text-xs sm:text-sm text-foreground/90 space-y-1 bg-accent/20 p-3 rounded-xl border border-border/50">
        <p className="italic font-medium">&ldquo;{item.exampleSentence}&rdquo;</p>
        {item.exampleSentenceBn && (
          <p className="text-xs text-muted-foreground font-serif">
            {item.exampleSentenceBn}
          </p>
        )}
      </div>
    </Card>
  );
}
