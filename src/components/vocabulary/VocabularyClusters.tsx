'use client';

import * as React from 'react';
import {
  VOCABULARY_CLUSTERS,
  CONFUSING_PAIRS,
  ALL_CLUSTER_WORDS,
  type ClusterWord,
} from '@/lib/vocabulary-clusters';
import {
  getVocabDeck,
  saveVocabCard,
  advanceVocabCard,
  isValidVocabWord,
  isValidMockMistakeWord,
  localDateKey,
  SRS_LADDER_DAYS,
  type VocabCardState,
} from '@/lib/practice-engine';

type TestKind = 'synonym' | 'antonym' | 'fill-blank' | 'substitution';

const TEST_LABELS: Record<TestKind, string> = {
  synonym: 'Synonym — closest meaning',
  antonym: 'Antonym — opposite meaning',
  'fill-blank': 'Fill in the blank',
  substitution: 'One-word substitution',
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface QuizQuestion {
  kind: TestKind;
  prompt: string;
  options: string[];
  correct: string;
  word: ClusterWord;
}

function buildQuiz(word: ClusterWord, kind: TestKind, pool: ClusterWord[]): QuizQuestion {
  if (kind === 'synonym') {
    const distractors = shuffle(pool.filter((w) => w.word !== word.word).flatMap((w) => w.antonyms)).slice(0, 3);
    return { kind, prompt: `Closest in meaning to ${word.word}`, options: shuffle([word.synonyms[0], ...distractors]), correct: word.synonyms[0], word };
  }
  if (kind === 'antonym') {
    const distractors = shuffle(pool.filter((w) => w.word !== word.word).flatMap((w) => w.synonyms)).slice(0, 3);
    return { kind, prompt: `Opposite in meaning to ${word.word}`, options: shuffle([word.antonyms[0], ...distractors]), correct: word.antonyms[0], word };
  }
  if (kind === 'fill-blank') {
    const blanked = word.exampleSentence.replace(new RegExp(word.word, 'i'), '______');
    const distractors = shuffle(pool.filter((w) => w.word !== word.word).map((w) => w.word)).slice(0, 3);
    return { kind, prompt: blanked, options: shuffle([word.word, ...distractors]), correct: word.word, word };
  }
  const distractors = shuffle(pool.filter((w) => w.word !== word.word).map((w) => w.word)).slice(0, 3);
  return { kind, prompt: word.definition, options: shuffle([word.word, ...distractors]), correct: word.word, word };
}

/**
 * Vocabulary clusters: words taught in meaning families, tested four
 * ways (synonym, antonym, fill-in-the-blank, one-word substitution),
 * with a 1/3/7/14-day spaced-repetition deck. Words missed in a mock
 * are auto-saved into the deck by the exam results view.
 */
export function VocabularyClusters({
  deck,
  onDeckChange,
}: {
  deck: VocabCardState[];
  onDeckChange: (deck: VocabCardState[]) => void;
}) {
  const [clusterId, setClusterId] = React.useState(VOCABULARY_CLUSTERS[0].id);
  const [quiz, setQuiz] = React.useState<QuizQuestion | null>(null);
  const [picked, setPicked] = React.useState<string | null>(null);
  const [score, setScore] = React.useState({ correct: 0, total: 0 });
  // Deck state is owned by the vocabulary page (the one store behind the
  // Saved-words count, the cluster Save buttons and this deck), so all
  // three always agree. Every mutation here re-reads storage and hands
  // the fresh deck up.
  const [savedNote, setSavedNote] = React.useState('');

  const cluster = VOCABULARY_CLUSTERS.find((c) => c.id === clusterId) ?? VOCABULARY_CLUSTERS[0];
  // The deck can only hold real words now, but filter at display too so a
  // card saved by an older build can never render as a flashcard.
  // Mock-mistake cards must be single words: multi-word answer phrases
  // saved under the old 1–3-word rule are not headwords.
  const dueCards = deck.filter(
    (card) =>
      (card.source === 'mock-mistake' ? isValidMockMistakeWord(card.word) : isValidVocabWord(card.word)) &&
      card.dueDate <= localDateKey(new Date()),
  );
  const newWords = ALL_CLUSTER_WORDS.filter(
    (w) => !deck.some((card) => card.word.toLowerCase() === w.word.toLowerCase()),
  ).slice(0, 5);

  function startQuiz(word: ClusterWord, kind: TestKind) {
    setQuiz(buildQuiz(word, kind, ALL_CLUSTER_WORDS));
    setPicked(null);
  }

  function answer(option: string) {
    if (!quiz || picked) return;
    setPicked(option);
    setScore((s) => ({ correct: s.correct + (option === quiz.correct ? 1 : 0), total: s.total + 1 }));
    if (option !== quiz.correct) {
      saveVocabCard({ word: quiz.word.word, rung: 0, dueDate: localDateKey(new Date()), source: 'cluster' });
      onDeckChange(getVocabDeck());
    }
  }

  function saveWord(word: string) {
    saveVocabCard({ word, rung: 0, dueDate: localDateKey(new Date()), source: 'cluster' });
    onDeckChange(getVocabDeck());
    setSavedNote(`${word} saved to your deck.`);
  }

  function reviewCard(word: string, remembered: boolean) {
    advanceVocabCard(word, remembered);
    onDeckChange(getVocabDeck());
  }

  const kinds: TestKind[] = ['synonym', 'antonym', 'fill-blank', 'substitution'];

  return (
    <div className="space-y-5">
      {/* Clusters */}
      <section className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-4">
        <div className="space-y-0.5">
          <h2 className="text-[19px] sm:text-[18px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B]">Word clusters — learn in families</h2>
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">
            8 clusters, 40 high-frequency words. Each word comes with Bangla meaning, root, synonym and antonym together,
            and one exam-style sentence. Test each word four ways.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {VOCABULARY_CLUSTERS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => { setClusterId(c.id); setQuiz(null); setPicked(null); }}
              aria-pressed={clusterId === c.id}
              className={`inline-flex flex-1 sm:flex-none min-h-11 sm:min-h-0 items-center justify-center px-4 py-2 rounded-[12px] text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors max-md:min-h-[48px] max-md:rounded-full max-md:border ${clusterId === c.id ? 'bg-[#181818] max-md:bg-[#0B3D2E] text-white max-md:border-[#0B3D2E]' : 'bg-[#F5F5F5] max-md:bg-white text-[#181818]/75 hover:text-[#181818] max-md:text-[#14201B] max-md:border-[#E1E8E0]'}`}
            >
              {c.title}
            </button>
          ))}
        </div>
        <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">{cluster.description} · {cluster.bengaliTitle}</p>
        <div className="grid gap-3 md:grid-cols-2">
          {cluster.words.map((word) => (
            <article key={word.word} className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-5 space-y-2.5 sm:space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-[18px] sm:text-[17px] leading-snug break-words font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">{word.word}</h3>
                  <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">বাংলা: {word.meaningBn} · Root: {word.root}</p>
                </div>
                {(() => {
                  const inDeck = deck.some(
                    (card) => card.word.toLowerCase() === word.word.toLowerCase(),
                  );
                  return (
                    <button
                      type="button"
                      onClick={() => saveWord(word.word)}
                      disabled={inDeck}
                      aria-pressed={inDeck}
                      aria-label={inDeck ? `${word.word} saved to your deck` : `Save ${word.word}`}
                      className={`inline-flex min-h-11 sm:min-h-0 items-center justify-center px-4 sm:px-3 py-1.5 rounded-[10px] text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B] shrink-0 max-md:rounded-full max-md:px-5 ${
                        inDeck ? 'bg-[#BBF451] max-md:bg-[#B8E62E] cursor-default' : 'bg-white hover:bg-[#BBF451] max-md:hover:bg-[#B8E62E]'
                      }`}
                    >
                      {inDeck ? 'Saved' : 'Save'}
                    </button>
                  );
                })()}
              </div>
              <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#181818]/85 italic">&ldquo;{word.exampleSentence}&rdquo;</p>
              <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">
                <strong className="text-[#181818] max-md:text-[#14201B]">Syn:</strong> {word.synonyms.join(', ')} ·{' '}
                <strong className="text-[#181818] max-md:text-[#14201B]">Ant:</strong> {word.antonyms.join(', ')}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {kinds.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => startQuiz(word, kind)}
                    className="inline-flex flex-1 sm:flex-none min-h-11 sm:min-h-0 items-center justify-center px-3 py-1.5 rounded-[10px] bg-white text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-[#007AFF] max-md:text-[#0B7A55] hover:bg-[#007AFF] max-md:hover:bg-[#0B7A55] hover:text-white transition-colors max-md:rounded-full max-md:border max-md:border-[#E7EFE9]"
                  >
                    {TEST_LABELS[kind].split(' — ')[0]}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
        {savedNote && <p role="status" className="app-state-success text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal font-semibold max-md:font-bold text-emerald-700">{savedNote}</p>}

        {quiz && (
          <div className="rounded-[16px] border border-[#007AFF]/30 bg-[#007AFF]/5 p-4 sm:p-5 space-y-3 max-md:rounded-[24px] max-md:border-2 max-md:border-[#B8E62E] max-md:bg-[#F2FAE9]" aria-live="polite">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] sm:text-[12px] font-bold uppercase tracking-wider text-[#007AFF] max-md:text-[#0B7A55]">{TEST_LABELS[quiz.kind]}</p>
              <p className="text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-[#8E8E8E] max-md:text-[#5C6B63] shrink-0">Score {score.correct}/{score.total}</p>
            </div>
            <p className="text-[17px] sm:text-[16px] font-semibold max-md:font-bold leading-relaxed sm:leading-normal break-words text-[#181818] max-md:text-[#14201B]">{quiz.prompt}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {quiz.options.map((option, optionIndex) => {
                const isCorrect = option === quiz.correct;
                const isPicked = picked === option;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={!!picked}
                    onClick={() => answer(option)}
                    className={`min-h-12 sm:min-h-0 rounded-[12px] border px-4 py-3 text-left text-[15px] sm:text-[14px] leading-snug break-words font-semibold max-md:font-bold transition-colors disabled:cursor-default max-md:min-h-[60px] max-md:rounded-[19px] max-md:border-2 max-md:flex max-md:items-center max-md:gap-3 ${
                      picked && isCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                        : picked && isPicked ? 'border-rose-500 bg-rose-50 text-rose-800'
                        : 'border-[#E0E0E0] max-md:border-[#E7EFE9] bg-white hover:border-[#007AFF] max-md:hover:border-[#0B7A55]'
                    }`}
                  >
                    <span aria-hidden="true" className="hidden max-md:flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#EFF7E4] text-[15px] font-extrabold text-[#0B7A55]">{String.fromCharCode(65 + optionIndex)}</span>
                    <span className="min-w-0 break-words">{option}</span>
                  </button>
                );
              })}
            </div>
            {picked && (
              <p className={`text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#181818]/85 max-md:rounded-2xl max-md:p-3.5 max-md:font-semibold ${picked === quiz.correct ? 'max-md:bg-[#EFF7E4] max-md:text-[#0B3D2E]' : 'max-md:bg-rose-50 max-md:text-rose-800'}`}>
                {picked === quiz.correct
                  ? `Correct — ${quiz.word.word}: ${quiz.word.meaningBn}.`
                  : `Not quite — the answer is ${quiz.correct}. ${quiz.word.word}: ${quiz.word.meaningBn}. It has been saved to your deck for review.`}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Confusing pairs */}
      <section className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-3">
        <h2 className="text-[19px] sm:text-[18px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B]">Confusing pairs</h2>
        <div className="grid gap-2 md:grid-cols-2">
          {CONFUSING_PAIRS.map((pair) => (
            <p key={`${pair.a}-${pair.b}`} className="rounded-[12px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4 text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#181818]/85">
              <strong className="text-[#181818] max-md:text-[#14201B]">{pair.a} vs {pair.b}</strong> — {pair.differenceBn}
            </p>
          ))}
        </div>
      </section>

      {/* SRS deck: 5 new + 5 review */}
      <section className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-4">
        <div className="space-y-0.5">
          <h2 className="text-[19px] sm:text-[18px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B]">Your spaced-repetition deck ({deck.length} {deck.length === 1 ? 'card' : 'cards'})</h2>
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">
            5 new words + 5 reviews a day, on a 1 / 3 / 7 / 14-day ladder. Single-word answers you miss in a mock are saved here automatically.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-5 space-y-2.5 sm:space-y-2">
            <h3 className="text-[15px] sm:text-[14px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">5 new today</h3>
            {newWords.length === 0 ? (
              <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">All cluster words are already in your deck.</p>
            ) : (
              newWords.map((word) => (
                <div key={word.word} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-[10px] bg-white max-md:rounded-[14px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] max-md:border max-md:border-[#E7EFE9] max-md:px-3.5 max-md:py-3 px-3 py-2.5 sm:py-2">
                  <span className="text-[14px] sm:text-[13px] font-semibold max-md:font-bold leading-relaxed sm:leading-normal break-words min-w-0">{word.word} <span className="font-normal text-[#8E8E8E] max-md:text-[#5C6B63]">— {word.meaningBn}</span></span>
                  <button type="button" onClick={() => saveWord(word.word)} className="inline-flex min-h-11 sm:min-h-0 items-center justify-center px-4 sm:px-3 py-1 rounded-[8px] bg-[#BBF451] max-md:bg-[#B8E62E] text-[13px] sm:text-[12px] font-semibold max-md:font-bold shrink-0 max-md:rounded-full max-md:px-5 max-md:text-[#0B3D2E] self-stretch sm:self-auto">Add</button>
                </div>
              ))
            )}
          </div>
          <div className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-5 space-y-2.5 sm:space-y-2">
            <h3 className="text-[15px] sm:text-[14px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">Due for review ({dueCards.length})</h3>
            {dueCards.length === 0 ? (
              <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">Nothing due today. New words appear here tomorrow.</p>
            ) : (
              dueCards.slice(0, 5).map((card) => (
                <div key={card.word} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-[10px] bg-white max-md:rounded-[14px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] max-md:border max-md:border-[#E7EFE9] max-md:px-3.5 max-md:py-3 px-3 py-2.5 sm:py-2">
                  <span className="text-[14px] sm:text-[13px] font-semibold max-md:font-bold leading-relaxed sm:leading-normal break-words min-w-0">
                    {card.word}{' '}
                    <span className="font-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                      · rung {card.rung}/{SRS_LADDER_DAYS.length}{card.source === 'mock-mistake' ? ' · saved from a mock mistake' : ''}
                    </span>
                  </span>
                  <span className="flex gap-1.5 shrink-0 w-full sm:w-auto">
                    <button type="button" onClick={() => reviewCard(card.word, false)} className="inline-flex flex-1 sm:flex-none min-h-11 sm:min-h-0 items-center justify-center px-3 py-1 rounded-[8px] max-md:rounded-full bg-rose-100 text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-rose-700">Forgot</button>
                    <button type="button" onClick={() => reviewCard(card.word, true)} className="inline-flex flex-1 sm:flex-none min-h-11 sm:min-h-0 items-center justify-center px-3 py-1 rounded-[8px] max-md:rounded-full bg-emerald-100 text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-emerald-700">Remembered</button>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
