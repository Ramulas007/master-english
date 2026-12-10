// Learn grouping for the Master English question bank.
//
// The bank holds 59 topics and 11,055 exam-ready questions (cleaned set;
// see data/questions/topics.json). Learn previously showed only the 6
// hand-written topics in mock-data. These groups are the single source of
// truth for the Learn index: 7 subjects, topics inside, sorted by exam
// weight (question count) rather than alphabetically. Counts below are the
// cleaned counts from topics.json and sum to exactly 11,055. No answer
// keys live in this file or anywhere client-side.

export type ExamTrack = 'du' | 'bcs' | 'bank';

export interface LearnTopic {
  /** Display name, exactly as in data/questions/topics.json. */
  topic: string;
  /** URL slug for /learn/<slug>. */
  slug: string;
  /** Questions in the cleaned bank for this topic. */
  count: number;
  bengaliTitle: string;
  description: string;
  /** Which exam tracks this topic matters most for. */
  tracks: ExamTrack[];
  /** True for the 12 highest-weight topics (6,170 questions, 56% of the bank). */
  top12: boolean;
}

export interface LearnSubject {
  id: string;
  title: string;
  bengaliTitle: string;
  description: string;
  topics: LearnTopic[];
}

export function slugifyTopic(topic: string): string {
  return topic
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function topic(
  name: string,
  count: number,
  bengaliTitle: string,
  description: string,
  tracks: ExamTrack[],
  top12 = false,
): LearnTopic {
  return { topic: name, slug: slugifyTopic(name), count, bengaliTitle, description, tracks, top12 };
}

export const LEARN_SUBJECTS: LearnSubject[] = [
  {
    id: 'grammar-parts-of-speech',
    title: 'Grammar: Parts of Speech',
    bengaliTitle: 'ব্যাকরণ: Parts of Speech',
    description: 'Nouns, pronouns, verbs, articles, prepositions and how words change their job in a sentence.',
    topics: [
      topic('Noun', 310, 'বিশেষ্য', 'Kinds of nouns, number, gender, case and noun functions.', ['du', 'bcs', 'bank'], true),
      topic('Pronoun', 242, 'সর্বনাম', 'Personal, relative, reflexive and distributive pronouns.', ['du', 'bcs', 'bank']),
      topic('Verb', 285, 'ক্রিয়া', 'Main verbs, auxiliaries, modals and verb forms.', ['du', 'bcs', 'bank']),
      topic('Adjective', 41, 'বিশেষণ', 'Adjective order, comparison and adjective vs adverb traps.', ['du', 'bcs']),
      topic('Adverb', 41, 'ক্রিয়া বিশেষণ', 'Adverb position, manner, frequency and degree.', ['du', 'bcs']),
      topic('Articles', 231, 'আর্টিকেল', 'A, an and the — definite, indefinite and zero article rules.', ['du', 'bcs', 'bank']),
      topic('Preposition', 333, 'প্রিপজিশন', 'Prepositions of time, place and direction, and prepositional phrases.', ['du', 'bcs', 'bank'], true),
      topic('Conjunction & Linkers', 226, 'সংযোজক', 'Coordinating, subordinating and correlative conjunctions.', ['du', 'bcs']),
      topic('Interchange of Parts of Speech', 222, 'Parts of Speech পরিবর্তন', 'Turning nouns into verbs, adjectives into adverbs, and back.', ['du', 'bcs']),
      topic('Identification of Parts of Speech', 128, 'Parts of Speech শনাক্তকরণ', 'Spot the part of speech of an underlined word in context.', ['du', 'bcs']),
      topic('Position of Parts of Speech', 163, 'Parts of Speech-এর অবস্থান', 'Where adjectives, adverbs and determiners sit in a sentence.', ['du', 'bcs']),
      topic('Same Word used as Different Parts of Speech', 51, 'একই শব্দ, ভিন্ন Parts of Speech', 'One word doing two or three jobs — fast, round, light, well.', ['du', 'bcs']),
      topic('Number', 182, 'বচন', 'Singular and plural forms, irregular plurals, uncountable nouns.', ['du', 'bcs']),
      topic('Gender', 101, 'লিঙ্গ', 'Masculine, feminine, common and neuter gender forms.', ['du', 'bcs']),
      topic('Degree of Comparison', 203, 'তুলনার মাত্রা', 'Positive, comparative and superlative degrees and their traps.', ['du', 'bcs']),
      topic('Derivatives', 75, 'ব্যুৎপত্তি', 'Word formation from roots, prefixes and suffixes.', ['bcs', 'bank']),
      topic('Suffix & Prefix, Affix', 57, 'উপসর্গ ও প্রত্যয়', 'How affixes change meaning and part of speech.', ['bcs', 'bank']),
    ],
  },
  {
    id: 'grammar-verb-sentence',
    title: 'Grammar: Verb, Tense & Sentence',
    bengaliTitle: 'ব্যাকরণ: Verb, Tense ও বাক্য',
    description: 'Verb forms, tense sequence, voice, narration and sentence structure — the highest-weight grammar block.',
    topics: [
      topic('Right Form of Verb', 1093, 'ক্রিয়ার সঠিক রূপ', 'The single biggest topic in the book: tense, subject agreement and verb form in context.', ['du', 'bcs', 'bank'], true),
      topic('Subject-Verb Agreement', 314, 'সাবজেক্ট-ভার্ব একর্ড', 'Neither, either, each, one of, collective nouns and agreement traps.', ['du', 'bcs', 'bank'], true),
      topic('Voice', 286, 'ভয়েস', 'Active to passive and back, across every tense.', ['du', 'bcs', 'bank']),
      topic('Narration/Speech', 200, 'উক্তি পরিবর্তন', 'Direct to indirect speech: tense shift, pronouns and time words.', ['du', 'bcs']),
      topic('Conditional Sentence', 170, 'শর্তসূচক বাক্য', 'Zero, first, second and third conditionals, plus inversions.', ['du', 'bcs', 'bank']),
      topic('Sequence of Tense', 28, 'টেন্সের ধারাবাহিকতা', 'Keeping tenses consistent in complex and reported sentences.', ['du', 'bcs']),
      topic('Inversion of Verb', 35, 'ভার্বের উল্টো অবস্থান', 'Negative inversions: hardly, scarcely, never, seldom.', ['du', 'bcs']),
      topic('Parallelism & Structure Agreement', 38, 'সমান্তরাল গঠন', 'Parallel lists, correlatives and balanced structure.', ['du', 'bcs', 'bank']),
      topic('Present Subjunctive', 37, 'সাবজাংকটিভ', 'Demand, suggest, insist — the base form after subjunctive triggers.', ['du', 'bcs']),
      topic('Dangling Modifier', 26, 'ঝুলন্ত Modifier', 'Modifiers that point at the wrong subject.', ['du', 'bcs', 'bank']),
      topic('Affirmative & Negative Agreement', 51, 'হ্যাঁ / না সম্মতি', 'So do I, neither do I, and agreement with also, too, either.', ['du', 'bcs']),
      topic('Tag Question', 17, 'ট্যাগ প্রশ্ন', 'Question tags: positive, negative and imperative statements.', ['du', 'bcs']),
      topic('WH Question & Embedded Question', 75, 'WH প্রশ্ন ও Embedded প্রশ্ন', 'Direct WH questions and embedded question word order.', ['du', 'bcs']),
      topic('Simple, Complex, Compound Sentence', 102, 'সরল, জটিল ও যৌগিক বাক্য', 'Sentence types, clauses and connectors.', ['du', 'bcs']),
      topic('Sentence', 120, 'বাক্য', 'Sentence structure, fragments and run-ons.', ['du', 'bcs']),
      topic('Identification of Clause', 57, 'Clause শনাক্তকরণ', 'Noun, adjective and adverb clauses in context.', ['du', 'bcs']),
      topic('Identification of Phrase', 42, 'Phrase শনাক্তকরণ', 'Noun, verb, adjective and prepositional phrases.', ['du', 'bcs']),
      topic('Identification of Tense', 32, 'টেন্স শনাক্তকরণ', 'Name the tense of an underlined verb.', ['du', 'bcs']),
      topic('Redundancy', 22, 'অপ্রয়োজনীয় পুনরাবৃত্তি', 'Wordy, repetitive phrasing to cut.', ['bcs', 'bank']),
    ],
  },
  {
    id: 'vocabulary',
    title: 'Vocabulary',
    bengaliTitle: 'শব্দভাণ্ডার',
    description: 'Synonyms, antonyms, idioms, group verbs and one-word substitutions — tested in context, not as lists.',
    topics: [
      topic('Idioms & Phrases', 685, 'বাগধারা', 'High-frequency idioms and their meanings, as they appear in exams.', ['du', 'bcs', 'bank'], true),
      topic('Group Verbs/Phrasal verbs/Verbal Idioms', 452, 'Group Verb', 'Look up, give in, put off — phrasal verbs with their real meanings.', ['du', 'bcs', 'bank'], true),
      topic('Substitution/Single Word', 405, 'এক শব্দে প্রকাশ', 'One word for a phrase: the fastest marks in vocabulary.', ['du', 'bcs', 'bank'], true),
      topic('Synonym', 398, 'সমার্থক শব্দ', 'Closest-meaning words, with the near-miss distractors explained.', ['du', 'bcs', 'bank'], true),
      topic('Vocabulary', 213, 'শব্দার্থ', 'High-frequency exam words and their meanings.', ['du', 'bcs', 'bank']),
      topic('Antonym', 207, 'বিপরীতার্থক শব্দ', 'Opposite-meaning words — the mirror of the synonym set.', ['du', 'bcs', 'bank']),
      topic('Proverbs', 92, 'প্রবাদ', 'Proverbs and their meanings, in exam form.', ['bcs']),
      topic('Analogy', 78, 'সাদৃশ্য', 'Word-pair relationships: part to whole, cause to effect.', ['bank', 'bcs']),
      topic('Difference Between Words', 100, 'শব্দের পার্থক্য', 'Confusing pairs: similar words, different meanings.', ['du', 'bcs', 'bank']),
      topic('Foreign Phrases', 68, 'বিদেশি শব্দগুচ্ছ', 'Latin and French phrases used in English.', ['bcs']),
      topic('Latin Adjectives', 34, 'ল্যাটিন বিশেষণ', 'Latin-derived adjectives and their meanings.', ['bcs']),
    ],
  },
  {
    id: 'appropriate-prepositions',
    title: 'Appropriate Prepositions',
    bengaliTitle: 'এপ্রোপ্রিয়েট প্রিপজিশন',
    description: 'Fixed prepositions after verbs, adjectives and nouns — 937 questions, a subject on its own.',
    topics: [
      topic('Appropriate Prepositions', 937, 'এপ্রোপ্রিয়েট প্রিপজিশন', 'The fixed combinations examiners love: good at, fond of, aware of, and hundreds more.', ['du', 'bcs', 'bank'], true),
    ],
  },
  {
    id: 'literature-translation',
    title: 'Literature & Translation',
    bengaliTitle: 'সাহিত্য ও অনুবাদ',
    description: 'English literature, quotations, figures of speech and Bangla–English translation.',
    topics: [
      topic('Literature, Literary terms, Titles, Authors & their works', 444, 'সাহিত্য', 'Periods, authors, titles and literary terms — the BCS literature block.', ['bcs', 'du'], true),
      topic('Translation', 500, 'অনুবাদ', 'Bangla to English and English to Bangla translation.', ['du', 'bcs'], true),
      topic('Quotations', 118, 'উক্তি', 'Famous quotations and who said them.', ['bcs']),
      topic('Figures of Speech', 99, 'অলঙ্কার', 'Simile, metaphor, personification, irony and more.', ['bcs', 'du']),
    ],
  },
  {
    id: 'spelling-correction-error',
    title: 'Spelling, Correction & Error',
    bengaliTitle: 'বানান, সংশোধন ও ভুল',
    description: 'Correct spelling, sentence correction and pinpointing the error.',
    topics: [
      topic('Correct Spelling', 299, 'সঠিক বানান', 'The most commonly misspelled exam words.', ['du', 'bcs', 'bank'], true),
      topic('Correction', 111, 'সংশোধন', 'Choose the correct sentence from four near-identical ones.', ['du', 'bcs', 'bank']),
      topic('Identifying the missing word in a sentence', 31, 'অনুপস্থিত শব্দ', 'Find the missing word that completes the sentence.', ['du', 'bcs']),
      topic('Pinpoint error', 9, 'ভুল শনাক্তকরণ', 'Spot the underlined part that is wrong.', ['du', 'bcs']),
    ],
  },
  {
    id: 'small-but-scoring',
    title: 'Small but Scoring',
    bengaliTitle: 'ছোট কিন্তু নম্বরদায়ী',
    description: 'Small topics that still appear every year — quick wins, bundled together.',
    topics: [
      topic('Miscellaneous', 125, 'বিবিধ', 'Mixed high-frequency questions that fit no single chapter.', ['du', 'bcs', 'bank']),
      topic('Interjection', 9, 'আবেগসূচক শব্দ', 'Alas, hurrah, bravo — interjections and their uses.', ['du', 'bcs']),
      topic('Parts of Speech', 5, 'Parts of Speech', 'General parts-of-speech questions.', ['du', 'bcs']),
    ],
  },
];

export const LEARN_TOPICS: LearnTopic[] = LEARN_SUBJECTS.flatMap((subject) => subject.topics);

export const LEARN_TOTAL_QUESTIONS = LEARN_TOPICS.reduce((sum, item) => sum + item.count, 0);

export const TOP_12_TOPICS: LearnTopic[] = LEARN_TOPICS.filter((item) => item.top12);

export function getLearnTopic(slug: string): { subject: LearnSubject; topic: LearnTopic } | null {
  for (const subject of LEARN_SUBJECTS) {
    const found = subject.topics.find((item) => item.slug === slug);
    if (found) return { subject, topic: found };
  }
  return null;
}

export function getLearnTopicByName(name: string): LearnTopic | null {
  return LEARN_TOPICS.find((item) => item.topic === name) ?? null;
}

/**
 * Model-test question topic ids (src/lib/mock-data.ts) are short slugs,
 * not bank topic names: 'prepositions', 'synonyms-antonyms', 'tense',
 * 'voice-change', 'sentence-correction'. Left as-is they become orphan
 * keys in stats.perTopic — they never match a LEARN_TOPICS entry, so the
 * dashboard's Focus Areas and the Study Plan never show them, while
 * topicsAttempted still counts them. Map each one to the bank topic its
 * questions actually test (judged from the question stems):
 * 'prepositions' is "proficient ___ Mathematics" (a fixed combination) →
 * Appropriate Prepositions; 'synonyms-antonyms' is "synonym of
 * BENEVOLENT" → Synonym; 'tense' is "Had I known … I ___ her" (a
 * type-3 conditional) → Conditional Sentence; 'voice-change' is a
 * passive-voice question → Voice; 'sentence-correction' is a
 * scarcely/when correction → Correction. 'subject-verb-agreement'
 * already matches a bank slug. Anything not in this map is returned
 * unchanged, so unknown future ids stay visible instead of vanishing.
 */
export const MODEL_TEST_TOPIC_MAP: Record<string, string> = {
  'subject-verb-agreement': 'Subject-Verb Agreement',
  prepositions: 'Appropriate Prepositions',
  'synonyms-antonyms': 'Synonym',
  tense: 'Conditional Sentence',
  'voice-change': 'Voice',
  'sentence-correction': 'Correction',
};

/** A perTopic key (bank topic name or model-test slug) → bank topic name. */
export function normalizeBankTopic(key: string): string {
  if (LEARN_TOPICS.some((item) => item.topic === key)) return key;
  return MODEL_TEST_TOPIC_MAP[key] ?? key;
}

/**
 * Display name for a topic key that may be a bank topic name, a bank
 * slug, or a model-test slug. Bank names pass through; slugs resolve
 * through the topic list or the model-test map; anything else is
 * title-cased ("subject-verb-agreement" → "Subject Verb Agreement")
 * instead of being shown lowercase with hyphens.
 */
export function displayTopicName(key: string): string {
  if (LEARN_TOPICS.some((item) => item.topic === key)) return key;
  const bySlug = getLearnTopic(key);
  if (bySlug) return bySlug.topic.topic;
  const mapped = normalizeBankTopic(key);
  if (mapped !== key) return mapped;
  return key
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
