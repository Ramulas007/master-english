// Vocabulary clusters: words are taught in families, in context — never
// as an A–Z list. Each cluster groups words by meaning, with Bangla
// meaning, root, synonym and antonym together, and one real exam-style
// sentence. The four-way test (synonym, antonym, fill-in-the-blank,
// one-word substitution) is built from this data by the cluster quiz.
// Words here are high-frequency competitive-exam words; the 2,362
// vocabulary questions in the bank (Synonym 399, Antonym 207,
// Substitution 405, Idioms 686, Group Verbs 452, Vocabulary 213) are the
// practice source for the same words.

export interface ClusterWord {
  word: string;
  meaningBn: string;
  root: string;
  synonyms: string[];
  antonyms: string[];
  exampleSentence: string;
  /** Short definition used for the one-word substitution test. */
  definition: string;
}

export interface VocabularyCluster {
  id: string;
  title: string;
  bengaliTitle: string;
  description: string;
  words: ClusterWord[];
}

export const VOCABULARY_CLUSTERS: VocabularyCluster[] = [
  {
    id: 'praise-criticism',
    title: 'Praise & Criticism',
    bengaliTitle: 'প্রশংসা ও সমালোচনা',
    description: 'Words for saying something is good — and words for tearing it down.',
    words: [
      { word: 'BENEVOLENT', meaningBn: 'দয়ালু, পরোপকারী', root: 'bene = good', synonyms: ['Altruistic', 'Charitable', 'Magnanimous'], antonyms: ['Malevolent', 'Spiteful', 'Callous'], exampleSentence: 'A benevolent donor gave scholarships to five hundred students.', definition: 'Well-meaning and kindly' },
      { word: 'MALEVOLENT', meaningBn: 'অশুভ, ক্ষতিকর', root: 'mal = bad', synonyms: ['Spiteful', 'Hostile', 'Malicious'], antonyms: ['Benevolent', 'Kind', 'Altruistic'], exampleSentence: 'His malevolent remarks hurt everyone in the room.', definition: 'Wishing harm to others' },
      { word: 'CANDID', meaningBn: 'স্পষ্টবাদী, অকপট', root: 'cand = white, pure', synonyms: ['Frank', 'Sincere', 'Honest'], antonyms: ['Deceitful', 'Evasive', 'Insincere'], exampleSentence: 'She gave a candid opinion about the project.', definition: 'Open and honest in expression' },
      { word: 'ADMONISH', meaningBn: 'তিরস্কার করা, সতর্ক করা', root: 'ad + monere = to warn', synonyms: ['Reprimand', 'Rebuke', 'Chide'], antonyms: ['Praise', 'Commend', 'Applaud'], exampleSentence: 'The teacher admonished the late students.', definition: 'To scold or warn firmly' },
      { word: 'LAUD', meaningBn: 'প্রশংসা করা', root: 'laud = praise', synonyms: ['Praise', 'Acclaim', 'Extol'], antonyms: ['Criticise', 'Condemn', 'Blame'], exampleSentence: 'Critics lauded the young writer’s first novel.', definition: 'To praise highly' },
    ],
  },
  {
    id: 'fear-courage',
    title: 'Fear & Courage',
    bengaliTitle: 'ভয় ও সাহস',
    description: 'Words for being afraid, being brave, and everything between.',
    words: [
      { word: 'TIMID', meaningBn: 'ভীরু, লাজুক', root: 'timere = to fear', synonyms: ['Fearful', 'Shy', 'Cowardly'], antonyms: ['Brave', 'Bold', 'Confident'], exampleSentence: 'The timid boy hid behind his mother.', definition: 'Showing a lack of courage' },
      { word: 'AUDACIOUS', meaningBn: 'দুঃসাহসী, নির্ভীক', root: 'audax = bold', synonyms: ['Daring', 'Bold', 'Fearless'], antonyms: ['Timid', 'Cowardly', 'Cautious'], exampleSentence: 'It was an audacious plan to cross the river at night.', definition: 'Showing a willingness to take bold risks' },
      { word: 'DAUNT', meaningBn: 'ভয় দেখানো, নিরুৎসাহিত করা', root: 'domare = to tame', synonyms: ['Intimidate', 'Discourage', 'Frighten'], antonyms: ['Encourage', 'Embolden', 'Inspire'], exampleSentence: 'The long syllabus did not daunt her.', definition: 'To make someone feel intimidated' },
      { word: 'VALIANT', meaningBn: 'বীরত্বপূর্ণ, সাহসী', root: 'valere = to be strong', synonyms: ['Brave', 'Heroic', 'Gallant'], antonyms: ['Cowardly', 'Fearful', 'Timid'], exampleSentence: 'The valiant soldiers defended the border.', definition: 'Possessing or showing courage' },
      { word: 'APPREHENSIVE', meaningBn: 'উদ্বিগ্ন, শঙ্কিত', root: 'ad + prehendere = to grasp', synonyms: ['Anxious', 'Worried', 'Fearful'], antonyms: ['Confident', 'Calm', 'Assured'], exampleSentence: 'She felt apprehensive before the interview.', definition: 'Anxious that something bad will happen' },
    ],
  },
  {
    id: 'happiness-sadness',
    title: 'Happiness & Sadness',
    bengaliTitle: 'সুখ ও দুঃখ',
    description: 'From joy to grief — the feelings words examiners return to again and again.',
    words: [
      { word: 'ECSTATIC', meaningBn: 'অত্যন্ত আনন্দিত', root: 'ekstasis = standing outside oneself', synonyms: ['Overjoyed', 'Elated', 'Thrilled'], antonyms: ['Miserable', 'Depressed', 'Gloomy'], exampleSentence: 'She was ecstatic when she won the scholarship.', definition: 'Feeling overwhelming happiness' },
      { word: 'MELANCHOLY', meaningBn: 'বিষণ্ণ, মনমরা', root: 'melas + khole = black bile', synonyms: ['Sad', 'Gloomy', 'Sorrowful'], antonyms: ['Cheerful', 'Joyful', 'Happy'], exampleSentence: 'A melancholy song played in the empty hall.', definition: 'A feeling of deep sadness' },
      { word: 'JUBILANT', meaningBn: 'উল্লসিত, আনন্দে মাতোয়ারা', root: 'jubilare = to shout for joy', synonyms: ['Joyful', 'Triumphant', 'Exultant'], antonyms: ['Sorrowful', 'Downcast', 'Miserable'], exampleSentence: 'The jubilant crowd celebrated the victory.', definition: 'Feeling great happiness and triumph' },
      { word: 'DESPONDENT', meaningBn: 'হতাশ, নিরাশ', root: 'de + spondere = to promise away', synonyms: ['Hopeless', 'Dejected', 'Downcast'], antonyms: ['Hopeful', 'Optimistic', 'Cheerful'], exampleSentence: 'He became despondent after failing the test.', definition: 'In low spirits from loss of hope' },
      { word: 'SERENE', meaningBn: 'শান্ত, প্রশান্ত', root: 'serenus = clear, calm', synonyms: ['Peaceful', 'Calm', 'Tranquil'], antonyms: ['Agitated', 'Turbulent', 'Restless'], exampleSentence: 'Her serene face calmed the whole room.', definition: 'Calm, peaceful and untroubled' },
    ],
  },
  {
    id: 'honesty-deceit',
    title: 'Honesty & Deceit',
    bengaliTitle: 'সততা ও প্রতারণা',
    description: 'Truth-tellers and liars — a favourite exam pairing.',
    words: [
      { word: 'CANDOR', meaningBn: 'সরলতা, অকপটতা', root: 'cand = white, pure', synonyms: ['Frankness', 'Sincerity', 'Openness'], antonyms: ['Deceit', 'Duplicity', 'Evasiveness'], exampleSentence: 'The committee appreciated the candidate’s candor.', definition: 'The quality of being open and honest' },
      { word: 'DECEIT', meaningBn: 'প্রতারণা, ছলনা', root: 'de + capere = to take', synonyms: ['Fraud', 'Trickery', 'Duplicity'], antonyms: ['Honesty', 'Candor', 'Sincerity'], exampleSentence: 'His deceit was finally exposed.', definition: 'The action of deceiving someone' },
      { word: 'CREDULOUS', meaningBn: 'সহজে বিশ্বাসপ্রবণ', root: 'credere = to believe', synonyms: ['Gullible', 'Naive', 'Trusting'], antonyms: ['Sceptical', 'Suspicious', 'Cynical'], exampleSentence: 'Credulous people fall for every rumour.', definition: 'Too ready to believe things' },
      { word: 'MENDACIOUS', meaningBn: 'মিথ্যাবাদী', root: 'mendax = lying', synonyms: ['Dishonest', 'False', 'Deceitful'], antonyms: ['Truthful', 'Honest', 'Veracious'], exampleSentence: 'The mendacious witness was caught in court.', definition: 'Not telling the truth; lying' },
      { word: 'VERACIOUS', meaningBn: 'সত্যবাদী', root: 'verus = true', synonyms: ['Truthful', 'Honest', 'Accurate'], antonyms: ['Mendacious', 'False', 'Dishonest'], exampleSentence: 'A veracious account of the accident was published.', definition: 'Speaking or representing the truth' },
    ],
  },
  {
    id: 'hard-work-laziness',
    title: 'Hard Work & Laziness',
    bengaliTitle: 'পরিশ্রম ও অলসতা',
    description: 'Diligence, care, and its opposites.',
    words: [
      { word: 'METICULOUS', meaningBn: 'খুঁতখুঁতে, অতি সতর্ক', root: 'metus = fear', synonyms: ['Painstaking', 'Scrupulous', 'Careful'], antonyms: ['Careless', 'Sloppy', 'Negligent'], exampleSentence: 'She was meticulous about her research records.', definition: 'Showing great attention to detail' },
      { word: 'DILIGENT', meaningBn: 'পরিশ্রমী, অধ্যবসায়ী', root: 'diligere = to love, value', synonyms: ['Hardworking', 'Industrious', 'Assiduous'], antonyms: ['Lazy', 'Idle', 'Negligent'], exampleSentence: 'A diligent student never misses a class.', definition: 'Showing steady, careful effort' },
      { word: 'INDOLENT', meaningBn: 'অলস, কুঁড়ে', root: 'in + dolere = not feeling pain', synonyms: ['Lazy', 'Idle', 'Slothful'], antonyms: ['Diligent', 'Industrious', 'Energetic'], exampleSentence: 'The indolent clerk delayed every file.', definition: 'Avoiding work; lazy' },
      { word: 'PRAGMATIC', meaningBn: 'বাস্তবসম্মত, প্রায়োগিক', root: 'pragma = deed, affair', synonyms: ['Practical', 'Realistic', 'Sensible'], antonyms: ['Idealistic', 'Impractical', 'Theoretical'], exampleSentence: 'We need a pragmatic solution to the budget problem.', definition: 'Dealing with things sensibly and realistically' },
      { word: 'ASSIDUOUS', meaningBn: 'অধ্যবসায়ী, নিরলস', root: 'ad + sedere = to sit to', synonyms: ['Diligent', 'Industrious', 'Persevering'], antonyms: ['Lazy', 'Remiss', 'Negligent'], exampleSentence: 'Her assiduous practice brought her the top score.', definition: 'Showing constant, careful effort' },
    ],
  },
  {
    id: 'wealth-poverty',
    title: 'Wealth & Poverty',
    bengaliTitle: 'ধন ও দারিদ্র্য',
    description: 'Rich, poor, generous and miserly — words that travel together in exams.',
    words: [
      { word: 'AFFLUENT', meaningBn: 'ধনী, সমৃদ্ধ', root: 'ad + fluere = to flow', synonyms: ['Wealthy', 'Rich', 'Prosperous'], antonyms: ['Poor', 'Destitute', 'Impoverished'], exampleSentence: 'He grew up in an affluent neighbourhood.', definition: 'Having a great deal of money' },
      { word: 'DESTITUTE', meaningBn: 'নিঃস্ব, সর্বহারা', root: 'de + statuere = to set down', synonyms: ['Penniless', 'Impoverished', 'Needy'], antonyms: ['Affluent', 'Wealthy', 'Rich'], exampleSentence: 'The flood left thousands destitute.', definition: 'Without the basic necessities of life' },
      { word: 'FRUGAL', meaningBn: 'মিতব্যয়ী', root: 'frux = fruit, value', synonyms: ['Thrifty', 'Economical', 'Prudent'], antonyms: ['Extravagant', 'Wasteful', 'Lavish'], exampleSentence: 'Her frugal habits saved the family money.', definition: 'Careful with money; not wasteful' },
      { word: 'PRODIGAL', meaningBn: 'অপব্যয়ী', root: 'prodigere = to drive forth', synonyms: ['Wasteful', 'Extravagant', 'Spendthrift'], antonyms: ['Frugal', 'Thrifty', 'Economical'], exampleSentence: 'The prodigal son wasted his inheritance.', definition: 'Spending money recklessly' },
      { word: 'OPULENT', meaningBn: 'জাঁকজমকপূর্ণ, ঐশ্বর্যশালী', root: 'ops = wealth', synonyms: ['Luxurious', 'Lavish', 'Rich'], antonyms: ['Poor', 'Modest', 'Austere'], exampleSentence: 'The opulent palace amazed the visitors.', definition: 'Displaying great wealth and luxury' },
    ],
  },
  {
    id: 'wisdom-foolishness',
    title: 'Wisdom & Foolishness',
    bengaliTitle: 'জ্ঞান ও মূর্খতা',
    description: 'Wise, foolish, and the words examiners use to test both.',
    words: [
      { word: 'SAGACIOUS', meaningBn: 'বিচক্ষণ, প্রজ্ঞাবান', root: 'sagax = keen, wise', synonyms: ['Wise', 'Shrewd', 'Discerning'], antonyms: ['Foolish', 'Naive', 'Unwise'], exampleSentence: 'A sagacious judge settled the dispute.', definition: 'Having good judgement; wise' },
      { word: 'PRUDENT', meaningBn: 'বিচক্ষণ, সতর্ক', root: 'providere = to foresee', synonyms: ['Cautious', 'Wise', 'Discreet'], antonyms: ['Rash', 'Reckless', 'Imprudent'], exampleSentence: 'It is prudent to save for hard times.', definition: 'Acting with care and thought for the future' },
      { word: 'OBTUSE', meaningBn: 'ভোঁতা, নির্বোধ', root: 'obtusus = blunted', synonyms: ['Dull', 'Slow', 'Stupid'], antonyms: ['Sharp', 'Clever', 'Astute'], exampleSentence: 'He was too obtuse to understand the joke.', definition: 'Slow to understand; dull' },
      { word: 'ASTUTE', meaningBn: 'চতুর, ধূর্ত', root: 'astus = craft', synonyms: ['Shrewd', 'Clever', 'Cunning'], antonyms: ['Naive', 'Foolish', 'Obtuse'], exampleSentence: 'An astute businessman read the market early.', definition: 'Able to assess situations accurately' },
      { word: 'EPHEMERAL', meaningBn: 'ক্ষণস্থায়ী', root: 'epi + hemera = for a day', synonyms: ['Transient', 'Fleeting', 'Short-lived'], antonyms: ['Permanent', 'Eternal', 'Enduring'], exampleSentence: 'Fame in modern media is often ephemeral.', definition: 'Lasting for a very short time' },
    ],
  },
  {
    id: 'change-stability',
    title: 'Change & Stability',
    bengaliTitle: 'পরিবর্তন ও স্থিতি',
    description: 'Words for things that move, break, and endure.',
    words: [
      { word: 'ABANDON', meaningBn: 'পরিত্যাগ করা', root: 'a + bandon = under control', synonyms: ['Forsake', 'Relinquish', 'Desert'], antonyms: ['Retain', 'Maintain', 'Keep'], exampleSentence: 'He abandoned the failed enterprise.', definition: 'To leave completely and finally' },
      { word: 'FLEETING', meaningBn: 'ক্ষণস্থায়ী, দ্রুতগামী', root: 'fleotan = to float away', synonyms: ['Transient', 'Brief', 'Ephemeral'], antonyms: ['Lasting', 'Permanent', 'Enduring'], exampleSentence: 'We caught a fleeting glimpse of the tiger.', definition: 'Lasting for a very short time' },
      { word: 'RESILIENT', meaningBn: 'স্থিতিস্থাপক, দ্রুত সেরে ওঠা', root: 're + salire = to leap back', synonyms: ['Tough', 'Flexible', 'Hardy'], antonyms: ['Fragile', 'Brittle', 'Weak'], exampleSentence: 'Resilient students recover quickly from failure.', definition: 'Able to recover quickly from difficulties' },
      { word: 'STAGNANT', meaningBn: 'স্থির, অচল', root: 'stagnare = to stand still', synonyms: ['Still', 'Inactive', 'Sluggish'], antonyms: ['Flowing', 'Active', 'Dynamic'], exampleSentence: 'Stagnant water breeds disease.', definition: 'Showing no activity; not flowing' },
      { word: 'TRANSIENT', meaningBn: 'অস্থায়ী, ক্ষণিকের', root: 'trans + ire = to go across', synonyms: ['Temporary', 'Fleeting', 'Ephemeral'], antonyms: ['Permanent', 'Lasting', 'Enduring'], exampleSentence: 'His joy was transient.', definition: 'Lasting only for a short time' },
    ],
  },
];

export interface ConfusingPair {
  a: string;
  b: string;
  differenceBn: string;
}

export const CONFUSING_PAIRS: ConfusingPair[] = [
  { a: 'Benevolent', b: 'Malevolent', differenceBn: 'Benevolent = দয়ালু (bene = ভালো), Malevolent = অশুভ (mal = খারাপ)।' },
  { a: 'Candid', b: 'Candor', differenceBn: 'Candid = বিশেষণ (স্পষ্টবাদী), Candor = বিশেষ্য (স্পষ্টবাদিতা)।' },
  { a: 'Frugal', b: 'Prodigal', differenceBn: 'Frugal = মিতব্যয়ী (ভালো), Prodigal = অপব্যয়ী (খারাপ)।' },
  { a: 'Credulous', b: 'Cynical', differenceBn: 'Credulous = সহজে বিশ্বাস করে, Cynical = সহজে অবিশ্বাস করে।' },
  { a: 'Ephemeral', b: 'Eternal', differenceBn: 'Ephemeral = ক্ষণস্থায়ী, Eternal = চিরস্থায়ী — সম্পূর্ণ বিপরীত।' },
  { a: 'Prudent', b: 'Rash', differenceBn: 'Prudent = ভেবেচিন্তে সিদ্ধান্ত নেয়, Rash = না ভেবেই ঝাঁপিয়ে পড়ে।' },
];

export const ALL_CLUSTER_WORDS: ClusterWord[] = VOCABULARY_CLUSTERS.flatMap((cluster) => cluster.words);
