import { Topic, Question, VocabularyItem, Exam, Lesson } from './types';

export const TOPICS: Topic[] = [
  {
    id: 'subject-verb-agreement',
    slug: 'subject-verb-agreement',
    title: 'Subject-Verb Agreement',
    bengaliTitle: 'সাবজেক্ট-ভার্ব একর্ড ও চুক্তি',
    category: 'grammar',
    description: 'Rules governing singular/plural subjects and their agreeing verbs in competitive exams.',
    totalQuestions: 48,
    lessonsCount: 1,
    iconName: 'CheckCircle2'
  },
  {
    id: 'prepositions',
    slug: 'prepositions',
    title: 'Appropriate Prepositions',
    bengaliTitle: 'এপ্রোপ্রিয়েট ও ফিক্সড প্রিপজিশন',
    category: 'grammar',
    description: 'Fixed prepositions, idiom patterns, and deceptive spatial/temporal relations.',
    totalQuestions: 64,
    lessonsCount: 1,
    iconName: 'Compass'
  },
  {
    id: 'tense',
    slug: 'tense',
    title: 'Tense & Sequence of Tense',
    bengaliTitle: 'টেন্স ও টেন্সের ধারাবাহিকতা',
    category: 'grammar',
    description: 'Time markers, conditional sentences, subjunctive mood, and sequence rules.',
    totalQuestions: 35,
    lessonsCount: 1,
    iconName: 'Clock'
  },
  {
    id: 'voice-change',
    slug: 'voice-change',
    title: 'Active & Passive Voice',
    bengaliTitle: 'ভয়েস পরিবর্তন ও রূপান্তর',
    category: 'grammar',
    description: 'Imperatives, quasi-passive verbs, and complex object transformations.',
    totalQuestions: 28,
    lessonsCount: 1,
    iconName: 'Repeat'
  },
  {
    id: 'synonyms-antonyms',
    slug: 'synonyms-antonyms',
    title: 'Synonyms & Antonyms',
    bengaliTitle: 'সমার্থক ও বিপরীতার্থক শব্দভাণ্ডার',
    category: 'vocabulary',
    description: 'High-frequency exam vocabulary, contextual nuances, and root words.',
    totalQuestions: 92,
    lessonsCount: 1,
    iconName: 'BookOpen'
  },
  {
    id: 'sentence-correction',
    slug: 'sentence-correction',
    title: 'Sentence Correction & Errors',
    bengaliTitle: 'বাক্য সংশোধন ও ভুল শনাক্তকরণ',
    category: 'sentence',
    description: 'Dangling modifiers, parallel structure, redundancy, and faulty comparisons.',
    totalQuestions: 42,
    lessonsCount: 1,
    iconName: 'AlertCircle'
  }
];

export const QUESTIONS: Question[] = [
  {
    id: 'q-101',
    stem: 'Neither of the boys ___ present at the seminar yesterday.',
    bengaliStem: 'গতকাল সেমিনারে কোনো ছেলেই উপস্থিত ছিল না।',
    options: [
      { id: 'opt-1', label: 'A', text: 'are', isCorrect: false, explanation: '"Are" is plural present tense, which disagrees in number and tense.' },
      { id: 'opt-2', label: 'B', text: 'were', isCorrect: false, explanation: '"Were" is plural past tense. "Neither" as a pronoun takes a singular verb.' },
      { id: 'opt-3', label: 'C', text: 'was', isCorrect: true, explanation: '"Neither of + plural noun" takes a singular verb, and "yesterday" demands past tense (was).' },
      { id: 'opt-4', label: 'D', text: 'have been', isCorrect: false, explanation: '"Have been" is plural present perfect.' }
    ],
    correctOptionId: 'opt-3',
    explanation: '"Neither" refers to one of two entities considered individually. Therefore, the construction "Neither of + plural noun/pronoun" strictly takes a singular verb. The past time marker "yesterday" dictates "was" rather than "is".',
    bengaliExplanation: '"Neither of"-এর পর Plural Noun বা Pronoun বসলেও Verb সর্বদা Singular হয়। বাক্যটিতে "yesterday" থাকায় Past Tense-এর Singular রূপ হিসেবে "was" সঠিক।',
    tieredExplanation: {
      simpleBn: '"Neither of"-এর পর Plural Noun (the boys) থাকলেও মূল অর্থ "দুজনের একজনও না" (Singular)। গতকালের ঘটনা বোঝাতে Past Tense হিসেবে "was" সঠিক।',
      examTipBn: 'পরীক্ষার ট্র্যাপ: পরীক্ষার্থীরা "boys" দেখে তাড়াহুড়ো করে "were" দাগিয়ে ফেলে। মনে রাখবেন, "of"-এর পরের Plural Noun কখনোই Subject নয়। আসল Subject হলো "Neither"!',
      advancedEn: 'Distributive pronouns (each, either, neither) grammatically take singular verb agreement in standard prescriptive English. The prepositional phrase "of the boys" functions as an adjectival post-modifier, not the head noun of the subject NP.',
      commonMisconception: 'শিক্ষার্থীরা "boys" শব্দটির সাথে ভার্বের সংগতি ভেবে "were" নির্বাচন করে (Proximity Trap)।',
    },
    topicId: 'subject-verb-agreement',
    subtopic: 'Distributive Pronouns',
    conceptId: 'concept-sva-distributive',
    isomorphicGroupId: 'iso-sva-neither',
    difficulty: 'medium',
    examTypes: ['admission', 'job'],
    tags: ['subject-verb-agreement', 'pronoun', 'du-unit-a', 'bcs-preli'],
    ruleReferenceId: 'rule-sva-neither',
    ruleSummary: 'Neither of + Plural Noun → Singular Verb',
    provenance: { source: 'Dhaka University Unit A', year: '2021-22', status: 'published' },
    provenanceDetails: {
      exam: 'Dhaka University Unit A',
      year: '2021-22',
      unit: 'A Unit (Science)',
      questionNumber: 14,
      bookSource: 'Master English',
      chapter: 'Chapter 4: Subject-Verb Agreement',
      pageNumber: 142,
      sourceConfidence: 99,
    },
    psychometrics: {
      difficultyB: 0.42,
      discriminationA: 1.68,
      cohortAccuracy: 64,
      totalAttempts: 4218,
      medianTimeSeconds: 34,
    }
  },
  {
    id: 'q-101-iso',
    stem: 'Neither of the two candidates ___ suitable for the research fellowship.',
    bengaliStem: 'দুজন প্রার্থীর কেউই গবেষণা ফেলোশিপের জন্য উপযুক্ত নয়।',
    options: [
      { id: 'opt-1', label: 'A', text: 'are', isCorrect: false, explanation: 'Incorrect plural agreement.' },
      { id: 'opt-2', label: 'B', text: 'is', isCorrect: true, explanation: '"Neither of + plural noun" takes a singular verb.' },
      { id: 'opt-3', label: 'C', text: 'were', isCorrect: false },
      { id: 'opt-4', label: 'D', text: 'have been', isCorrect: false }
    ],
    correctOptionId: 'opt-2',
    explanation: '"Neither of" refers to not one and not the other of two people or things. It requires a singular verb: "is suitable".',
    bengaliExplanation: '"Neither of"-এর পর Plural Noun থাকলেও Verb সর্বদা Singular (is) হয়।',
    tieredExplanation: {
      simpleBn: 'দুজন প্রার্থীর কেউই যোগ্য নয়—এখানে "Neither" একবচন হিসেবে ব্যবহৃত হয়েছে, তাই Verb "is" হবে।',
      examTipBn: '"candidates" দেখে "are" ভুল করবেন না। "Neither of" মানেই Verb Singular!',
      advancedEn: 'Subject-verb agreement strictly demands singular agreement for distributive subjects irrespective of post-head plural modifiers.',
      commonMisconception: 'Plural modifier "candidates" triggers careless selection of "are".'
    },
    topicId: 'subject-verb-agreement',
    subtopic: 'Distributive Pronouns (Isomorphic Check)',
    conceptId: 'concept-sva-distributive',
    isomorphicGroupId: 'iso-sva-neither',
    difficulty: 'medium',
    examTypes: ['admission', 'job'],
    tags: ['subject-verb-agreement', 'distributive', 'isomorphic', 'cu-admission'],
    ruleReferenceId: 'rule-sva-neither',
    ruleSummary: 'Neither of + Plural Noun → Singular Verb',
    provenance: { source: 'Chittagong University Unit A', year: '2022-23', status: 'published' },
    provenanceDetails: {
      exam: 'Chittagong University Unit A',
      year: '2022-23',
      unit: 'A Unit',
      questionNumber: 8,
      bookSource: 'Master English',
      chapter: 'Chapter 4: Subject-Verb Agreement',
      pageNumber: 144,
      sourceConfidence: 98,
    },
    psychometrics: {
      difficultyB: 0.38,
      discriminationA: 1.55,
      cohortAccuracy: 67,
      totalAttempts: 2840,
      medianTimeSeconds: 31,
    }
  },
  {
    id: 'q-102',
    stem: 'The committee ___ divided in their opinions regarding the new proposal.',
    bengaliStem: 'নতুন প্রস্তাবটি নিয়ে কমিটির সদস্যরা তাদের মতামতে বিভক্ত ছিল।',
    options: [
      { id: 'opt-1', label: 'A', text: 'was', isCorrect: false, explanation: 'When collective nouns act separately or in disagreement, they take plural verbs.' },
      { id: 'opt-2', label: 'B', text: 'were', isCorrect: true, explanation: 'The pronoun "their" and the word "divided" indicate members acting individually (Noun of Multitude).' },
      { id: 'opt-3', label: 'C', text: 'is', isCorrect: false, explanation: 'Singular present does not match plural sense denoted by "their".' },
      { id: 'opt-4', label: 'D', text: 'has been', isCorrect: false, explanation: 'Singular form.' }
    ],
    correctOptionId: 'opt-2',
    explanation: 'When a collective noun (like committee, jury, audience) acts as a single unified body, it takes a singular verb. However, when members are divided or act individually (signaled here by "divided" and "their"), it functions as a Noun of Multitude and takes a plural verb.',
    bengaliExplanation: 'Collective Noun (যেমন: committee) যদি একমত না হয়ে বিভক্ত মতামত প্রকাশ করে (Noun of Multitude), তবে Verb এবং Pronoun উভয়ই Plural হয়। এখানে "divided" এবং "their" থাকায় "were" সঠিক।',
    tieredExplanation: {
      simpleBn: 'কমিটি যখন সবাই মিলে একক সিদ্ধান্ত নেয় তখন Singular, কিন্তু যখন সদস্যরা ভিন্ন ভিন্ন মত দেয় (divided) তখন Plural Verb "were" হয়।',
      examTipBn: 'শর্টকাট ট্র্যাপ: বাক্যে "their opinions" এবং "divided" শব্দ দুটি খেয়াল করুন। এই দুটি ক্লু বলে দিচ্ছে এটি Noun of Multitude, তাই Plural Verb হবে!',
      advancedEn: 'Collective nouns function under synesis (notional agreement). When internal discordance is denoted, the noun operates as a Noun of Multitude taking plural concord with plural pronominal co-reference ("their").',
      commonMisconception: 'শিক্ষার্থীরা "committee" কে কেবল একবচন ভেবে অন্ধভাবে "was" বেছে নেয়।',
    },
    topicId: 'subject-verb-agreement',
    subtopic: 'Collective Nouns',
    conceptId: 'concept-sva-collective',
    difficulty: 'hard',
    examTypes: ['admission', 'job', 'bank'],
    tags: ['collective-noun', 'bcs-43rd', 'admission'],
    ruleReferenceId: 'rule-sva-collective',
    ruleSummary: 'Collective Noun in division (Noun of Multitude) → Plural Verb',
    provenance: { source: '43rd BCS Preliminary', year: '2021', status: 'published' },
    provenanceDetails: {
      exam: '43rd BCS Preliminary',
      year: '2021',
      shift: 'Morning',
      questionNumber: 27,
      bookSource: 'Master English',
      chapter: 'Chapter 4: Subject-Verb Agreement',
      pageNumber: 156,
      sourceConfidence: 100,
    },
    psychometrics: {
      difficultyB: 1.15,
      discriminationA: 1.92,
      cohortAccuracy: 41,
      totalAttempts: 8930,
      medianTimeSeconds: 48,
    }
  },
  {
    id: 'q-103',
    stem: 'He is proficient ___ Mathematics, but weak ___ English grammar.',
    bengaliStem: 'তিনি গণিতে দক্ষ, কিন্তু ইংরেজি ব্যাকরণে দুর্বল।',
    options: [
      { id: 'opt-1', label: 'A', text: 'in, at', isCorrect: false },
      { id: 'opt-2', label: 'B', text: 'in, in', isCorrect: true, explanation: 'Proficient takes "in", and weak takes "in" when referring to subjects/disciplines.' },
      { id: 'opt-3', label: 'C', text: 'at, with', isCorrect: false },
      { id: 'opt-4', label: 'D', text: 'for, in', isCorrect: false }
    ],
    correctOptionId: 'opt-2',
    explanation: 'The adjective "proficient" is followed by the fixed preposition "in" (proficient in something). Similarly, "weak in" is used when describing deficiency in an academic subject or field.',
    bengaliExplanation: 'কোনো বিষয়ে দক্ষতা বোঝাতে "proficient in" এবং কোনো বিষয়ে দুর্বলতা বোঝাতে "weak in" ব্যবহৃত হয়।',
    tieredExplanation: {
      simpleBn: 'কোনো নির্দিষ্ট বিষয়ে পারদর্শিতা বোঝাতে "proficient in" এবং দুর্বলতা বোঝাতে "weak in" ব্যবহৃত হয়।',
      examTipBn: 'কমন ট্র্যাপ: "good at" এর সাথে গুলিয়ে ফেলে অনেকেই "proficient at" ভাবে। মনে রাখবেন: Good at, কিন্তু Proficient in ও Weak in!',
      advancedEn: 'Collocational prepositional complementation: Adjectives denoting competence/incompetence take selective prepositions ("adept at/in", "proficient in", "weak in", "skilled in/at").',
    },
    topicId: 'prepositions',
    subtopic: 'Adjective + Preposition',
    conceptId: 'concept-prep-competence',
    difficulty: 'easy',
    examTypes: ['admission', 'job', 'govt'],
    tags: ['fixed-preposition', 'bank-job', 'adjective-prep'],
    ruleSummary: 'Proficient in / Weak in (a subject)',
    provenance: { source: 'Bangladesh Bank AD', year: '2020', status: 'published' },
    provenanceDetails: {
      exam: 'Bangladesh Bank Assistant Director',
      year: '2020',
      questionNumber: 42,
      bookSource: 'Master English',
      chapter: 'Chapter 7: Appropriate Prepositions',
      pageNumber: 218,
      sourceConfidence: 99,
    },
    psychometrics: {
      difficultyB: -0.25,
      discriminationA: 1.25,
      cohortAccuracy: 78,
      totalAttempts: 5612,
      medianTimeSeconds: 24,
    }
  },
  {
    id: 'q-104',
    stem: 'The synonym of the word "BENEVOLENT" is ___',
    bengaliStem: '"BENEVOLENT" শব্দের সমার্থক শব্দ কোনটি?',
    options: [
      { id: 'opt-1', label: 'A', text: 'Malevolent', isCorrect: false, explanation: 'Malevolent is the exact antonym (wishing harm).' },
      { id: 'opt-2', label: 'B', text: 'Altruistic', isCorrect: true, explanation: 'Both benevolent and altruistic mean showing generous, unselfish concern for others.' },
      { id: 'opt-3', label: 'C', text: 'Miserly', isCorrect: false, explanation: 'Miserly means stingy/ungenerous.' },
      { id: 'opt-4', label: 'D', text: 'Hostile', isCorrect: false, explanation: 'Hostile means unfriendly or aggressive.' }
    ],
    correctOptionId: 'opt-2',
    explanation: '"Benevolent" stems from Latin bene (well) + volens (wishing), meaning well-meaning, generous, and charitable. "Altruistic" directly matches this definition.',
    bengaliExplanation: '"Benevolent" অর্থ পরোপকারী, দয়ালু বা হিতৈষী। "Altruistic" অর্থ পরার্থপর বা নিঃস্বার্থ দয়ালু। সুতরাং এটি সঠিক সমার্থক শব্দ।',
    tieredExplanation: {
      simpleBn: 'Benevolent মানে পরোপকারী বা দয়ালু। অপশনগুলোর মধ্যে Altruistic মানেও নিঃস্বার্থ দয়ালু।',
      examTipBn: 'রুট ওয়ার্ড টেকনিক: Latin "bene" মানে ভালো বা মঙ্গল (e.g., Benefit, Beneficial, Benevolent)। আর "male" মানে ক্ষতিকর (Malevolent)। তাই Malevolent হলো অ্যান্টনিম!',
      advancedEn: 'Etymological decomposition: bene (adv. well) + velle (v. to wish). Matches the semantic domain of altruism: selfless concern for the welfare of others.',
    },
    topicId: 'synonyms-antonyms',
    subtopic: 'High-Frequency Adjectives',
    conceptId: 'concept-vocab-benevolent',
    difficulty: 'medium',
    examTypes: ['admission', 'job', 'bank'],
    tags: ['synonym', 'vocabulary', 'du-unit-b', 'bcs-40th'],
    ruleSummary: 'Benevolent = Altruistic, Charitable, Philanthropic',
    provenance: { source: 'Dhaka University Unit B', year: '2019-20', status: 'published' },
    provenanceDetails: {
      exam: 'Dhaka University Unit B',
      year: '2019-20',
      questionNumber: 6,
      bookSource: 'Master English',
      chapter: 'Chapter 12: High-Yield Vocabulary',
      pageNumber: 384,
      sourceConfidence: 100,
    },
    psychometrics: {
      difficultyB: 0.12,
      discriminationA: 1.44,
      cohortAccuracy: 71,
      totalAttempts: 6420,
      medianTimeSeconds: 26,
    }
  },
  {
    id: 'q-105',
    stem: 'I had scarcely finished reading the book ___ the electricity went out.',
    bengaliStem: 'বইটি পড়া শেষ করতে না করতেই বিদ্যুৎ চলে গেল।',
    options: [
      { id: 'opt-1', label: 'A', text: 'than', isCorrect: false, explanation: '"Than" pairs with "No sooner", not "Scarcely".' },
      { id: 'opt-2', label: 'B', text: 'when', isCorrect: true, explanation: '"Scarcely / Hardly" takes the correlative conjunction "when" or "before".' },
      { id: 'opt-3', label: 'C', text: 'then', isCorrect: false },
      { id: 'opt-4', label: 'D', text: 'that', isCorrect: false }
    ],
    correctOptionId: 'opt-2',
    explanation: 'Correlative conjunction rules: "No sooner ... than", whereas "Scarcely ... when / before" and "Hardly ... when / before". Mixing "scarcely" with "than" is a common pin-point trap in admission and job exams.',
    bengaliExplanation: '"Scarcely had ... when" অথবা "Hardly had ... when" নিয়ম অনুযায়ী Scarcely-এর সাথে সর্বদা "when" ব্যবহৃত হয় ("than" শুধু "No sooner"-এর সাথে বসে)।',
    tieredExplanation: {
      simpleBn: 'Scarcely had দিয়ে বাক্য শুরু হলে সংযোগকারী শব্দ হিসেবে সর্বদা "when" বসে।',
      examTipBn: 'বিসিএস ও ভর্তি পরীক্ষার মেগা ট্র্যাপ: "No sooner had ... than" কিন্তু "Scarcely had ... when" এবং "Hardly had ... when"। এই তিনটির জোড়া কখনোই এলোমেলো করা যাবে না!',
      advancedEn: 'Correlative negative adverbial inversion: Scarcely/hardly take temporal correlative clauses headed by "when/before", whereas "No sooner" operates with the comparative particle "than".',
      commonMisconception: '"No sooner had... than"-এর প্রভাবে Scarcely-এর সাথেও "than" দাগিয়ে ফেলা।',
    },
    topicId: 'sentence-correction',
    subtopic: 'Correlative Conjunctions',
    conceptId: 'concept-sentence-correlative',
    difficulty: 'medium',
    examTypes: ['admission', 'job', 'bcs'],
    tags: ['correlative-conjunction', 'conjunctions', 'bcs-41st'],
    ruleSummary: 'Scarcely ... when | Hardly ... when | No sooner ... than',
    provenance: { source: '41st BCS Preliminary', year: '2021', status: 'published' },
    provenanceDetails: {
      exam: '41st BCS Preliminary',
      year: '2021',
      questionNumber: 33,
      bookSource: 'Master English',
      chapter: 'Chapter 9: Conjunctions & Modifiers',
      pageNumber: 295,
      sourceConfidence: 100,
    },
    psychometrics: {
      difficultyB: 0.58,
      discriminationA: 1.82,
      cohortAccuracy: 58,
      totalAttempts: 9812,
      medianTimeSeconds: 36,
    }
  },
  {
    id: 'q-106',
    stem: 'Choose the correct passive voice: "Who has broken the glass?"',
    bengaliStem: '"Who has broken the glass?" এর সঠিক প্যাসিভ রূপ নির্বাচন করুন।',
    options: [
      { id: 'opt-1', label: 'A', text: 'By whom has the glass broken?', isCorrect: false, explanation: 'Missing passive auxiliary "been".' },
      { id: 'opt-2', label: 'B', text: 'By whom has the glass been broken?', isCorrect: true, explanation: 'Who -> By whom + auxiliary (has) + subject (the glass) + been + V3 (broken)?' },
      { id: 'opt-3', label: 'C', text: 'By whom was the glass broken?', isCorrect: false, explanation: 'Changes the original present perfect tense to simple past.' },
      { id: 'opt-4', label: 'D', text: 'Whom was the glass been broken by?', isCorrect: false }
    ],
    correctOptionId: 'opt-2',
    explanation: 'In interrogative sentences starting with "Who": "Who" transforms into "By whom", followed by the helping verb matching the tense and new subject ("has the glass"), then "been", and finally the past participle (V3) "broken".',
    bengaliExplanation: 'Who যুক্ত Interrogative বাক্যের Passive গঠনের নিয়ম: By whom + has + object-টি subject (the glass) + been + verb-এর past participle (broken)?',
    tieredExplanation: {
      simpleBn: 'Who এর পরিবর্তে By whom বসবে, এরপর Present Perfect অনুযায়ী has + the glass + been + broken বসবে।',
      examTipBn: 'প্যাসিভে Present Perfect এ অবশ্যই "been" থাকতে হবে। অপশন A-তে been বাদ পড়েছে, C-তে টেন্স বদলে "was" করা হয়েছে। তাই B একমাত্র সঠিক!',
      advancedEn: 'Wh-interrogative passive inversion: [By whom + Aux(has) + NP(the glass) + Aspectual aux(been) + V_ptcp(broken)]. Retains perfective aspect without tense drift.',
    },
    topicId: 'voice-change',
    subtopic: 'Interrogative Passive',
    conceptId: 'concept-voice-interrogative',
    difficulty: 'easy',
    examTypes: ['admission', 'job', 'govt'],
    tags: ['voice-change', 'interrogative', 'chittagong-university'],
    ruleSummary: 'Who + has + V3 -> By whom + has + Sub + been + V3?',
    provenance: { source: 'Chittagong University Unit B', year: '2022', status: 'published' },
    provenanceDetails: {
      exam: 'Chittagong University Unit B',
      year: '2022',
      questionNumber: 19,
      bookSource: 'Master English',
      chapter: 'Chapter 6: Voice Transformation',
      pageNumber: 189,
      sourceConfidence: 99,
    },
    psychometrics: {
      difficultyB: -0.15,
      discriminationA: 1.30,
      cohortAccuracy: 82,
      totalAttempts: 5120,
      medianTimeSeconds: 29,
    }
  },
  {
    id: 'q-107',
    stem: 'Had I known her phone number, I ___ her immediately.',
    bengaliStem: 'যদি আমি তার ফোন নম্বর জানতাম, আমি তৎক্ষণাৎ তাকে ফোন দিতাম।',
    options: [
      { id: 'opt-1', label: 'A', text: 'will call', isCorrect: false },
      { id: 'opt-2', label: 'B', text: 'would call', isCorrect: false, explanation: 'Would + V1 is used for 2nd conditional.' },
      { id: 'opt-3', label: 'C', text: 'would have called', isCorrect: true, explanation: 'Inversion of 3rd conditional (Had + Sub + V3) requires "would have + V3" in the result clause.' },
      { id: 'opt-4', label: 'D', text: 'had called', isCorrect: false }
    ],
    correctOptionId: 'opt-3',
    explanation: '"Had I known" is the inverted form of the 3rd Conditional ("If I had known"). The principal clause must take "would have / could have / might have + Past Participle (V3)".',
    bengaliExplanation: 'Third Conditional-এ "If" উঠে গিয়ে বাক্য "Had + Subject + V3" দিয়ে শুরু হলে পরবর্তী অংশে "would have / could have + V3" বসে।',
    tieredExplanation: {
      simpleBn: '"Had I known" মানে "If I had known"। এটি ৩য় শর্তযুক্ত বাক্য (Third Conditional), তাই পরের অংশে "would have called" হবে।',
      examTipBn: 'ইনভার্সন টেকনিক: "Had + Sub + V3" দেখলে অপর ক্লজে চোখ বন্ধ করে "would have / could have / might have + V3" খুঁজবেন!',
      advancedEn: 'Subject-auxiliary inversion in unreal past conditionals: The protasis [Had I known] conditions an epistemic modal perfect apodosis [would have called].',
    },
    topicId: 'tense',
    subtopic: 'Conditionals & Inversion',
    conceptId: 'concept-tense-third-conditional',
    difficulty: 'medium',
    examTypes: ['admission', 'job', 'bank'],
    tags: ['conditionals', 'inversion', 'du-unit-c'],
    ruleSummary: 'Had + Sub + V3 ... Sub + would have + V3',
    provenance: { source: 'Rajshahi University Unit A', year: '2023', status: 'published' },
    provenanceDetails: {
      exam: 'Rajshahi University Unit A',
      year: '2023',
      questionNumber: 21,
      bookSource: 'Master English',
      chapter: 'Chapter 5: Tense, Conditionals & Inversion',
      pageNumber: 172,
      sourceConfidence: 99,
    },
    psychometrics: {
      difficultyB: 0.35,
      discriminationA: 1.62,
      cohortAccuracy: 66,
      totalAttempts: 4790,
      medianTimeSeconds: 32,
    }
  },
  {
    id: 'q-108',
    stem: 'Bread and butter ___ his favorite breakfast.',
    bengaliStem: 'রুটি ও মাখন তার প্রিয় নাস্তা।',
    options: [
      { id: 'opt-1', label: 'A', text: 'are', isCorrect: false, explanation: 'Bread and butter expresses a singular combined dish/idea here.' },
      { id: 'opt-2', label: 'B', text: 'is', isCorrect: true, explanation: 'When two nouns joined by "and" express a single idea, meal, or unit, the verb is singular.' },
      { id: 'opt-3', label: 'C', text: 'were', isCorrect: false },
      { id: 'opt-4', label: 'D', text: 'have been', isCorrect: false }
    ],
    correctOptionId: 'opt-2',
    explanation: 'When two singular nouns are joined by "and" to form a combined compound entity expressing one single concept or dish (e.g., bread and butter, slow and steady, horse and carriage), the verb is singular.',
    bengaliExplanation: 'দুটি Noun "and" দ্বারা যুক্ত হলেও যদি তারা একটি একক ভাব বা খাবার প্রকাশ করে, তবে Verb সর্বদা Singular হয়। সুতরাং "is" সঠিক।',
    tieredExplanation: {
      simpleBn: 'রুটি ও মাখন মিলে এখানে একটি একক খাবার (নাস্তা) নির্দেশ করছে। তাই দুটি জিনিস হলেও Verb হবে একবচন (is)।',
      examTipBn: 'একক ভাব বনাম পৃথক ভাব: যদি বলা হতো "Bread and butter are sold here" (দোকানে আলাদা বিক্রি হয়), তবে "are" হতো। কিন্তু "favorite breakfast" একটি একক নাস্তা, তাই "is" হবে!',
      advancedEn: 'Compound noun phrases coordinated by "and" take singular verbal agreement when conceptualized as a single semantic entity (unit conception).',
      commonMisconception: 'And দ্বারা দুটি নাউন যুক্ত দেখে সরাসরি বহুবচন ভাবা।',
    },
    topicId: 'subject-verb-agreement',
    subtopic: 'Compound Subjects as Single Idea',
    conceptId: 'concept-sva-single-idea',
    difficulty: 'easy',
    examTypes: ['admission', 'job', 'govt'],
    tags: ['compound-subject', 'du-unit-a', 'basic-grammar'],
    ruleSummary: 'Compound nouns expressing a single idea/meal → Singular Verb',
    provenance: { source: 'Primary Assistant Teacher Exam', year: '2022', status: 'published' },
    provenanceDetails: {
      exam: 'Primary Assistant Teacher Exam',
      year: '2022',
      questionNumber: 7,
      bookSource: 'Master English',
      chapter: 'Chapter 4: Subject-Verb Agreement',
      pageNumber: 147,
      sourceConfidence: 97,
    },
    psychometrics: {
      difficultyB: -0.32,
      discriminationA: 1.20,
      cohortAccuracy: 84,
      totalAttempts: 7120,
      medianTimeSeconds: 21,
    }
  }
];

export const VOCABULARY: VocabularyItem[] = [
  {
    id: 'vocab-1',
    word: 'ABANDON',
    ipa: '/əˈbæn.dən/',
    partOfSpeech: 'verb / noun',
    meaningEn: 'To leave completely and finally; to cease supporting or looking after.',
    meaningBn: 'পরিত্যাগ করা, বর্জন করা, সম্পূর্ণ ছেড়ে দেওয়া',
    synonyms: ['Forsake', 'Relinquish', 'Desert', 'Renounce'],
    antonyms: ['Retain', 'Maintain', 'Claim', 'Uphold'],
    exampleSentence: 'He abandoned the failed enterprise to pursue his medical studies.',
    exampleSentenceBn: 'তিনি তার চিকিৎসা বিদ্যা চালিয়ে যেতে ব্যর্থ উদ্যোগটি পরিত্যাগ করেছিলেন।',
    difficulty: 'easy',
    examTypes: ['admission', 'job']
  },
  {
    id: 'vocab-2',
    word: 'BENEVOLENT',
    ipa: '/bəˈnev.əl.ənt/',
    partOfSpeech: 'adjective',
    meaningEn: 'Well-meaning and kindly; serving a charitable rather than a profit-making purpose.',
    meaningBn: 'দয়ালু, পরোপকারী, হিতৈষী, দানশীল',
    synonyms: ['Altruistic', 'Magnanimous', 'Philanthropic', 'Charitable'],
    antonyms: ['Malevolent', 'Spiteful', 'Miserly', 'Callous'],
    exampleSentence: 'A benevolent donor provided scholarships for five hundred deserving students.',
    exampleSentenceBn: 'একজন পরোপকারী দাতা পাঁচশত যোগ্য শিক্ষার্থীর জন্য বৃত্তির ব্যবস্থা করেছিলেন।',
    difficulty: 'medium',
    examTypes: ['admission', 'job', 'bank']
  },
  {
    id: 'vocab-3',
    word: 'CANDOR',
    ipa: '/ˈkæn.dər/',
    partOfSpeech: 'noun',
    meaningEn: 'The quality of being open and honest in expression; frankness.',
    meaningBn: 'সরলতা, অকপটতা, স্পষ্টবাদিতা',
    synonyms: ['Frankness', 'Sincerity', 'Openness', 'Directness'],
    antonyms: ['Deceit', 'Duplicity', 'Insincerity', 'Evasiveness'],
    exampleSentence: 'The committee appreciated the candidate’s candor during the interview.',
    exampleSentenceBn: 'সাক্ষাৎকারের সময় প্রার্থীটির স্পষ্টবাদিতার প্রশংসা করেছিল কমিটি।',
    difficulty: 'hard',
    examTypes: ['job', 'bank']
  },
  {
    id: 'vocab-4',
    word: 'EPHEMERAL',
    ipa: '/ɪˈfem.ər.əl/',
    partOfSpeech: 'adjective',
    meaningEn: 'Lasting for a very short time; transient.',
    meaningBn: 'ক্ষণস্থায়ী, স্বল্পজীবী, অনিত্য',
    synonyms: ['Transient', 'Fleeting', 'Momentary', 'Evanescent'],
    antonyms: ['Permanent', 'Eternal', 'Perpetual', 'Enduring'],
    exampleSentence: 'Fame in modern media is often ephemeral and fades within months.',
    exampleSentenceBn: 'আধুনিক গণমাধ্যমে খ্যাতি প্রায়শই ক্ষণস্থায়ী এবং কয়েক মাসের মধ্যে মলিন হয়ে যায়।',
    difficulty: 'hard',
    examTypes: ['admission', 'job', 'bank']
  },
  {
    id: 'vocab-5',
    word: 'METICULOUS',
    ipa: '/məˈtɪk.jə.ləs/',
    partOfSpeech: 'adjective',
    meaningEn: 'Showing great attention to detail; very careful and precise.',
    meaningBn: 'খুঁতখুঁতে, অতি সতর্ক, সূক্ষ্মদর্শী',
    synonyms: ['Painstaking', 'Scrupulous', 'Fastidious', 'Diligent'],
    antonyms: ['Careless', 'Sloppy', 'Negligent', 'Reckless'],
    exampleSentence: 'She was meticulous about keeping her research records updated.',
    exampleSentenceBn: 'তিনি তার গবেষণার রেকর্ডগুলো হালনাগাদ রাখার ব্যাপারে অত্যন্ত সতর্ক ও যত্নবান ছিলেন।',
    difficulty: 'medium',
    examTypes: ['admission', 'job', 'bank']
  },
  {
    id: 'vocab-6',
    word: 'PRAGMATIC',
    ipa: '/præɡˈmæt.ɪk/',
    partOfSpeech: 'adjective',
    meaningEn: 'Dealing with things sensibly and realistically based on practical rather than theoretical considerations.',
    meaningBn: 'বাস্তবসম্মত, প্রায়োগিক, বাস্তবধর্মী',
    synonyms: ['Practical', 'Realistic', 'Sensible', 'Hard-headed'],
    antonyms: ['Idealistic', 'Impractical', 'Theoretical', 'Utopian'],
    exampleSentence: 'We need a pragmatic solution to manage the university transportation budget.',
    exampleSentenceBn: 'বিশ্ববিদ্যালয়ের পরিবহন বাজেট পরিচালনার জন্য আমাদের একটি বাস্তবসম্মত সমাধান প্রয়োজন।',
    difficulty: 'medium',
    examTypes: ['admission', 'job']
  }
];

export const SAMPLE_LESSONS: Record<string, Lesson> = {
  'subject-verb-agreement': {
    id: 'lesson-sva-1',
    topicId: 'subject-verb-agreement',
    title: 'Core Rules of Subject-Verb Agreement',
    bengaliTitle: 'সাবজেক্ট-ভার্ব এগ্রিমেন্টের প্রধান মৌলিক নিয়মাবলি',
    sequence: 1,
    estMinutes: 8,
    sections: [
      {
        id: 'sec-1',
        type: 'rule',
        title: 'Rule 1: Singular Subject takes Singular Verb',
        content: 'A singular subject requires a singular verb, whereas a plural subject requires a plural verb. Do not get confused by intervening prepositional phrases.',
        bengaliContent: 'Singular Subject-এর সাথে Singular Verb এবং Plural Subject-এর সাথে Plural Verb ব্যবহৃত হয়। Subject এবং Verb-এর মাঝে কোনো Prepositional Phrase থাকলে তা মূল Subject-কে পরিবর্তন করে না।',
        examples: [
          { sentence: 'The quality of these mangoes is exceptional.', bengali: 'এই আমগুলোর মান চমৎকার। (এখানে Subject হলো mangoes নয়, বরং Singular "quality")' },
          { sentence: 'He goes to university every morning.', bengali: 'সে প্রতিদিন সকালে বিশ্ববিদ্যালয়ে যায়।' }
        ]
      },
      {
        id: 'sec-2',
        type: 'rule',
        title: 'Rule 2: Distributive Pronouns (Neither, Either, Each, One of)',
        content: '"Neither of", "Either of", "Each of", and "One of" are followed by a plural noun or pronoun, but the following verb is ALWAYS singular.',
        bengaliContent: '"Neither of", "Either of", "Each of", "One of"-এর পরে Plural Noun/Pronoun বসলেও এদের পরের Verb-টি অবশ্যই Singular হবে।',
        examples: [
          { sentence: 'Neither of the candidates was selected.', bengali: 'প্রার্থীদের কেউই নির্বাচিত হননি।' },
          { sentence: 'One of my friends is studying at Dhaka University.', bengali: 'আমার বন্ধুদের মধ্যে একজন ঢাকা বিশ্ববিদ্যালয়ে পড়ছে।' }
        ]
      },
      {
        id: 'sec-3',
        type: 'quick-check',
        title: 'Quick Check Challenge',
        checkQuestion: QUESTIONS[0]
      }
    ]
  }
};

export const MOCK_EXAMS: Exam[] = [
  {
    id: 'exam-admission-01',
    title: 'University Admission English Model Test',
    category: 'admission',
    subcategory: 'Dhaka University Unit A/B Standard',
    durationMinutes: 15,
    totalMarks: 20,
    passMarks: 12,
    negativeMarkPerWrong: 0.25,
    description: 'Comprehensive 20-question diagnostic exam calibrated for DU, RU, and GST competitive entrance standards.',
    questionCount: 8,
    questions: QUESTIONS
  },
  {
    id: 'exam-bcs-preli-01',
    title: 'BCS Preliminary English Speed Challenge',
    category: 'job',
    subcategory: '46th & 47th BCS Preliminary',
    durationMinutes: 12,
    totalMarks: 20,
    passMarks: 11,
    negativeMarkPerWrong: 0.5,
    description: 'Focuses on grammatical precision, identification of errors, appropriate prepositions, and high-frequency idioms.',
    questionCount: 8,
    questions: QUESTIONS
  },
  {
    id: 'exam-bank-officer-01',
    title: 'Combined Bank Officer English Simulation',
    category: 'bank',
    subcategory: 'Senior Officer & Assistant Director',
    durationMinutes: 10,
    totalMarks: 20,
    passMarks: 13,
    negativeMarkPerWrong: 0.25,
    description: 'High difficulty speed test featuring advanced sentence structure, vocabulary nuances, and pinpointing grammatical errors.',
    questionCount: 8,
    questions: QUESTIONS
  }
];
