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
      <section className="rounded-[20px] bg-white p-6 space-y-4">
        <div className="space-y-0.5">
          <h2 className="text-[18px] font-semibold text-[#181818]">Word clusters — learn in families</h2>
          <p className="text-[13px] text-[#8E8E8E]">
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
              className={`px-4 py-2 rounded-[12px] text-[13px] font-semibold transition-colors ${clusterId === c.id ? 'bg-[#181818] text-white' : 'bg-[#F5F5F5] text-[#181818]/75 hover:text-[#181818]'}`}
            >
              {c.title}
            </button>
          ))}
        </div>
        <p className="text-[13px] text-[#8E8E8E]">{cluster.description} · {cluster.bengaliTitle}</p>
        <div className="grid gap-3 md:grid-cols-2">
          {cluster.words.map((word) => (
            <article key={word.word} className="rounded-[16px] bg-[#F5F5F5] p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-[17px] font-semibold text-[#181818]">{word.word}</h3>
                  <p className="text-[13px] text-[#8E8E8E]">বাংলা: {word.meaningBn} · Root: {word.root}</p>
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
                      className={`px-3 py-1.5 rounded-[10px] text-[12px] font-semibold text-[#181818] shrink-0 ${
                        inDeck ? 'bg-[#BBF451] cursor-default' : 'bg-white hover:bg-[#BBF451]'
                      }`}
                    >
                      {inDeck ? 'Saved' : 'Save'}
                    </button>
                  );
                })()}
              </div>
              <p className="text-[13px] text-[#181818]/85 italic">&ldquo;{word.exampleSentence}&rdquo;</p>
              <p className="text-[13px] text-[#8E8E8E]">
                <strong className="text-[#181818]">Syn:</strong> {word.synonyms.join(', ')} ·{' '}
                <strong className="text-[#181818]">Ant:</strong> {word.antonyms.join(', ')}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {kinds.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => startQuiz(word, kind)}
                    className="px-3 py-1.5 rounded-[10px] bg-white text-[12px] font-semibold text-[#007AFF] hover:bg-[#007AFF] hover:text-white transition-colors"
                  >
                    {TEST_LABELS[kind].split(' — ')[0]}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
        {savedNote && <p role="status" className="text-[13px] font-semibold text-emerald-700">{savedNote}</p>}

        {quiz && (
          <div className="rounded-[16px] border border-[#007AFF]/30 bg-[#007AFF]/5 p-5 space-y-3" aria-live="polite">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#007AFF]">{TEST_LABELS[quiz.kind]}</p>
              <p className="text-[12px] font-semibold text-[#8E8E8E]">Score {score.correct}/{score.total}</p>
            </div>
            <p className="text-[16px] font-semibold text-[#181818]">{quiz.prompt}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {quiz.options.map((option) => {
                const isCorrect = option === quiz.correct;
                const isPicked = picked === option;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={!!picked}
                    onClick={() => answer(option)}
                    className={`rounded-[12px] border px-4 py-3 text-left text-[14px] font-semibold transition-colors disabled:cursor-default ${
                      picked && isCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                        : picked && isPicked ? 'border-rose-500 bg-rose-50 text-rose-800'
                        : 'border-[#E0E0E0] bg-white hover:border-[#007AFF]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {picked && (
              <p className="text-[13px] text-[#181818]/85">
                {picked === quiz.correct
                  ? `Correct — ${quiz.word.word}: ${quiz.word.meaningBn}.`
                  : `Not quite — the answer is ${quiz.correct}. ${quiz.word.word}: ${quiz.word.meaningBn}. It has been saved to your deck for review.`}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Confusing pairs */}
      <section className="rounded-[20px] bg-white p-6 space-y-3">
        <h2 className="text-[18px] font-semibold text-[#181818]">Confusing pairs</h2>
        <div className="grid gap-2 md:grid-cols-2">
          {CONFUSING_PAIRS.map((pair) => (
            <p key={`${pair.a}-${pair.b}`} className="rounded-[12px] bg-[#F5F5F5] p-4 text-[13px] text-[#181818]/85">
              <strong className="text-[#181818]">{pair.a} vs {pair.b}</strong> — {pair.differenceBn}
            </p>
          ))}
        </div>
      </section>

      {/* SRS deck: 5 new + 5 review */}
      <section className="rounded-[20px] bg-white p-6 space-y-4">
        <div className="space-y-0.5">
          <h2 className="text-[18px] font-semibold text-[#181818]">Your spaced-repetition deck ({deck.length} {deck.length === 1 ? 'card' : 'cards'})</h2>
          <p className="text-[13px] text-[#8E8E8E]">
            5 new words + 5 reviews a day, on a 1 / 3 / 7 / 14-day ladder. Single-word answers you miss in a mock are saved here automatically.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-[16px] bg-[#F5F5F5] p-5 space-y-2">
            <h3 className="text-[14px] font-semibold text-[#181818]">5 new today</h3>
            {newWords.length === 0 ? (
              <p className="text-[13px] text-[#8E8E8E]">All cluster words are already in your deck.</p>
            ) : (
              newWords.map((word) => (
                <div key={word.word} className="flex items-center justify-between gap-2 rounded-[10px] bg-white px-3 py-2">
                  <span className="text-[13px] font-semibold">{word.word} <span className="font-normal text-[#8E8E8E]">— {word.meaningBn}</span></span>
                  <button type="button" onClick={() => saveWord(word.word)} className="px-3 py-1 rounded-[8px] bg-[#BBF451] text-[12px] font-semibold shrink-0">Add</button>
                </div>
              ))
            )}
          </div>
          <div className="rounded-[16px] bg-[#F5F5F5] p-5 space-y-2">
            <h3 className="text-[14px] font-semibold text-[#181818]">Due for review ({dueCards.length})</h3>
            {dueCards.length === 0 ? (
              <p className="text-[13px] text-[#8E8E8E]">Nothing due today. New words appear here tomorrow.</p>
            ) : (
              dueCards.slice(0, 5).map((card) => (
                <div key={card.word} className="flex items-center justify-between gap-2 rounded-[10px] bg-white px-3 py-2">
                  <span className="text-[13px] font-semibold">
                    {card.word}{' '}
                    <span className="font-normal text-[#8E8E8E]">
                      · rung {card.rung}/{SRS_LADDER_DAYS.length}{card.source === 'mock-mistake' ? ' · saved from a mock mistake' : ''}
                    </span>
                  </span>
                  <span className="flex gap-1.5 shrink-0">
                    <button type="button" onClick={() => reviewCard(card.word, false)} className="px-3 py-1 rounded-[8px] bg-rose-100 text-[12px] font-semibold text-rose-700">Forgot</button>
                    <button type="button" onClick={() => reviewCard(card.word, true)} className="px-3 py-1 rounded-[8px] bg-emerald-100 text-[12px] font-semibold text-emerald-700">Remembered</button>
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
