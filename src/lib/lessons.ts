// Lesson content for Learn: one template per topic.
//
// Full lessons (rule in Bangla, 3 examples, 3 traps) are written for all
// 59 topics. Every topic has a full lesson, so no topic falls back to the
// generic template. Examples are teaching
// examples written for the lesson; they are not claimed to be verbatim
// bank questions.

import { getLearnTopicByName, LEARN_TOPICS, type LearnTopic } from './learn-groups';

export interface LessonTemplate {
  topic: string;
  slug: string;
  ruleBn: string;
  ruleEn: string;
  examples: Array<{ sentence: string; bengali: string }>;
  traps: string[];
  full: boolean;
}

const FULL_LESSONS: Record<string, Omit<LessonTemplate, 'topic' | 'slug' | 'full'>> = {
  'Right Form of Verb': {
    ruleBn:
      'ক্রিয়ার রূপ নির্ভর করে টেন্স, সাবজেক্ট এবং বাক্যের সময়ের উপর। Present simple-এ third person singular-এর সঙ্গে verb-এর শেষে -s/-es যোগ হয়; past-এ verb-এর past form; আর modal (can, will, should) -এর পর verb-এর base form বসে।',
    ruleEn:
      'The verb form follows tense, subject and time markers. Third-person singular in present simple takes -s/-es; past time takes the past form; after a modal the base form is used.',
    examples: [
      { sentence: 'She goes to college every day.', bengali: 'সে প্রতিদিন কলেজে যায়।' },
      { sentence: 'They went to Dhaka yesterday.', bengali: 'তারা গতকাল ঢাকা গিয়েছিল।' },
      { sentence: 'He will finish the work tomorrow.', bengali: 'সে আগামীকাল কাজটি শেষ করবে।' },
    ],
    traps: [
      'Every day / always / usually দেখলেই present simple — past form বসিও না।',
      'Yesterday / ago / last night দেখলেই past form — present form বসিও না।',
      'Modal (can, could, will, should, must) -এর পর কখনও -s, -ed বা -ing যোগ হয় না।',
    ],
  },
  'Appropriate Prepositions': {
    ruleBn:
      'কিছু verb, adjective ও noun-এর পর নির্দিষ্ট একটি preposition-ই বসে — এটা নিয়ম দিয়ে নয়, মুখস্থ ও অভ্যাস দিয়ে শিখতে হয়। যেমন: good at, fond of, aware of, afraid of।',
    ruleEn:
      'Some verbs, adjectives and nouns take one fixed preposition. This is learned by habit, not by a general rule: good at, fond of, aware of, afraid of.',
    examples: [
      { sentence: 'She is good at English.', bengali: 'সে ইংরেজিতে ভালো।' },
      { sentence: 'He is fond of reading.', bengali: 'সে পড়তে ভালোবাসে।' },
      { sentence: 'Are you aware of the rules?', bengali: 'তুমি কি নিয়মগুলো সম্পর্কে জানো?' },
    ],
    traps: [
      'Good at — in নয়; fond of — for নয়।',
      'Afraid of — from নয়; aware of — about নয়।',
      'বাংলা অর্থ দিয়ে preposition অনুমান কোরো না — fixed combination মুখস্থ রাখো।',
    ],
  },
  'Idioms & Phrases': {
    ruleBn:
      'Idiom-এর অর্থ তার শব্দগুলোর আক্ষরিক অর্থ দিয়ে বোঝা যায় না। পুরো idiom-টাকে একটা একক অর্থ হিসেবে শিখতে হয়, এবং পরীক্ষায় idiom-টি বাক্যে ব্যবহার করে অর্থ জিজ্ঞেস করা হয়।',
    ruleEn:
      'An idiom means something its words do not literally say. Learn each idiom as one unit of meaning; exams test it inside a sentence.',
    examples: [
      { sentence: 'He kicked the bucket.', bengali: 'সে মারা গেল। (আক্ষরিক অর্থ নয়)' },
      { sentence: 'Don’t beat around the bush.', bengali: 'ঘুরিয়ে-পেঁচিয়ে কথা বলো না।' },
      { sentence: 'She is in hot water.', bengali: 'সে বিপদে আছে।' },
    ],
    traps: [
      'আক্ষরিক অর্থ দিয়ে উত্তর বেছে নিও না — idiom-এর প্রচলিত অর্থই সঠিক।',
      'একই ধরনের দুটি idiom-এর অর্থ গুলিয়ে ফেলো না; প্রতিটির নিজস্ব অর্থ আছে।',
      'বাক্যের প্রসঙ্গ (context) দেখো — সেটাই সঠিক অর্থ বেছে নিতে সাহায্য করে।',
    ],
  },
  'Literature, Literary terms, Titles, Authors & their works': {
    ruleBn:
      'সাহিত্য অংশে লেখক, তাঁর বিখ্যাত রচনা, সাহিত্য যুগ (Period) এবং literary term — এই চারটি জিনিসই আসে। লেখক ও রচনা একসঙ্গে জোড়া হিসেবে শিখলে মনে থাকে বেশি।',
    ruleEn:
      'Literature questions ask about authors, their famous works, literary periods and literary terms. Learn author and work as a pair — it sticks far better.',
    examples: [
      { sentence: 'Shakespeare wrote Hamlet.', bengali: 'শেকসপিয়র Hamlet লিখেছেন।' },
      { sentence: 'Wordsworth is a Romantic poet.', bengali: 'ওয়ার্ডসওয়ার্থ একজন Romantic কবি।' },
      { sentence: 'A simile compares two things using like or as.', bengali: 'Simile-তে like বা as দিয়ে দুটি জিনিসের তুলনা করা হয়।' },
    ],
    traps: [
      'লেখকের নাম ও রচনার নাম গুলিয়ে ফেলো না — জোড়া হিসেবে মুখস্থ করো।',
      'Period মনে রাখো: Shakespeare — Elizabethan; Wordsworth — Romantic।',
      'Literary term-এর সংজ্ঞা উদাহরণসহ শিখো, শুধু নাম নয়।',
    ],
  },
  'Group Verbs/Phrasal verbs/Verbal Idioms': {
    ruleBn:
      'Group verb-এ verb-এর সঙ্গে preposition/adverb যোগ হয়ে সম্পূর্ণ নতুন অর্থ তৈরি হয়। Look up (খোঁজা) আর look after (দেখাশোনা করা) এক নয় — preposition-টাই অর্থ বদলে দেয়।',
    ruleEn:
      'In a group verb, the preposition or adverb changes the verb’s meaning completely. Look up and look after are different words in practice.',
    examples: [
      { sentence: 'Look up the word in the dictionary.', bengali: 'শব্দটি অভিধানে খুঁজে দেখো।' },
      { sentence: 'She looks after her mother.', bengali: 'সে তার মায়ের দেখাশোনা করে।' },
      { sentence: 'Don’t give up.', bengali: 'হাল ছেড়ো না।' },
    ],
    traps: [
      'শুধু verb দেখে অর্থ ধোরো না — preposition-সহ পুরো group verb-এর অর্থ শিখো।',
      'একই verb-এর বিভিন্ন preposition-এর অর্থ আলাদা করে মনে রাখো।',
      'Group verb-এর পর object-এর অবস্থান (মাঝে না শেষে) খেয়াল করো।',
    ],
  },
  'Substitution/Single Word': {
    ruleBn:
      'একটি বাক্যাংশের বদলে একটি শব্দ বসাতে হয়। যেমন: one who can use both hands — ambidextrous। শব্দটির অর্থের সঙ্গে বাক্যাংশের অর্থ হুবহু মিলতে হবে।',
    ruleEn:
      'Replace a phrase with a single word. The word’s meaning must match the phrase exactly — one who can use both hands is ambidextrous.',
    examples: [
      { sentence: 'A person who can use both hands equally well is ambidextrous.', bengali: 'যে ব্যক্তি দুই হাত সমানভাবে ব্যবহার করতে পারে, সে ambidextrous।' },
      { sentence: 'One who hates mankind is a misanthrope.', bengali: 'যে মানুষকে ঘৃণা করে, সে misanthrope।' },
      { sentence: 'A place where birds are kept is an aviary.', bengali: 'যেখানে পাখি রাখা হয়, তাকে aviary বলে।' },
    ],
    traps: [
      'প্রায়-সঠিক শব্দে ভুলো না — অর্থ হুবহু মিলতে হবে।',
      'শব্দের root চিনলে অর্থ অনুমান করা সহজ হয় (mis- = ঘৃণা, phile = ভালোবাসা)।',
      'অপশনগুলোর মধ্যে সবচেয়ে নির্দিষ্ট অর্থের শব্দটিই উত্তর।',
    ],
  },
  Synonym: {
    ruleBn:
      'Synonym মানে সবচেয়ে কাছের অর্থের শব্দ। দুটি শব্দের অর্থ কাছাকাছি হলেও প্রসঙ্গ (context) অনুযায়ী সবচেয়ে সঠিকটি বেছে নিতে হয়।',
    ruleEn:
      'A synonym is the closest-meaning word. Two words can be near in meaning, but the context decides which one fits best.',
    examples: [
      { sentence: 'Benevolent means kind and generous.', bengali: 'Benevolent মানে দয়ালু ও উদার।' },
      { sentence: 'Abandon means to leave completely.', bengali: 'Abandon মানে সম্পূর্ণ ছেড়ে দেওয়া।' },
      { sentence: 'Candid means frank and honest.', bengali: 'Candid মানে স্পষ্টবাদী ও সৎ।' },
    ],
    traps: [
      'বিপরীত অর্থের শব্দ (antonym) ভুলে বেছে নিও না — প্রশ্নটি synonym চায় না antonym চায়, তা আগে দেখো।',
      'প্রায়-সমার্থক দুটি শব্দের মধ্যে প্রসঙ্গে যেটি বসে, সেটিই উত্তর।',
      'অজানা শব্দের root বা prefix দেখে অর্থ অনুমান করার চেষ্টা করো।',
    ],
  },
  Translation: {
    ruleBn:
      'অনুবাদে শুধু শব্দের অর্থ নয়, বাক্যের ভাব ও স্বাভাবিক ইংরেজি গঠন ঠিক রাখতে হয়। বাংলা বাক্যের শব্দ-ক্রম হুবহু ইংরেজিতে বসালে ভুল হয়।',
    ruleEn:
      'Translation needs the sense and natural English structure, not word-for-word order. Copying Bangla word order into English is usually wrong. Note: the Bengali source sentences in this topic were reconstructed from the surviving English after the originals were lost in extraction, and 199 new exam-style items were added — so these questions are not all verbatim from the printed book.',
    examples: [
      { sentence: 'সে প্রতিদিন স্কুলে যায়। — He goes to school every day.', bengali: 'Subject + verb + object — স্বাভাবিক ইংরেজি ক্রম।' },
      { sentence: 'আমার একটি কলম আছে। — I have a pen.', bengali: 'বাংলার “আছে” ইংরেজিতে have দিয়ে প্রকাশ হয়।' },
      { sentence: 'সে একজন ভালো ছাত্র। — He is a good student.', bengali: 'Be-verb (is) দিয়ে পরিচয় প্রকাশ করা হয়।' },
    ],
    traps: [
      'শব্দ-শব্দ অনুবাদ কোরো না — ভাব অনুবাদ করো।',
      'Tense ঠিক রাখো: বাংলা বর্তমান মানেই present simple নয়।',
      'Idiom ও প্রবাদ অনুবাদে আক্ষরিক অর্থ নয়, সমতুল্য প্রকাশ খুঁজো।',
    ],
  },
  Preposition: {
    ruleBn:
      'Preposition সময়, স্থান, দিক ও সম্পর্ক বোঝায়। In, on, at-এর ব্যবহার নিয়ম দিয়ে শেখা যায়: at — নির্দিষ্ট সময়/স্থান, on — দিন/তারিখ ও পৃষ্ঠ, in — মাস/বছর ও ভেতর।',
    ruleEn:
      'Prepositions show time, place, direction and relation. At is for a point in time or place, on for days, dates and surfaces, in for months, years and interiors.',
    examples: [
      { sentence: 'The exam starts at 10 o’clock.', bengali: 'পরীক্ষা ১০টায় শুরু হবে।' },
      { sentence: 'He was born on 5 May.', bengali: 'সে ৫ মে জন্মেছিল।' },
      { sentence: 'She lives in Dhaka.', bengali: 'সে ঢাকায় থাকে।' },
    ],
    traps: [
      'At night কিন্তু in the morning — ব্যতিক্রমগুলো আলাদা করে মনে রাখো।',
      'On Monday, in May, at noon — দিন/মাস/সময়ের নিয়ম গুলিয়ে ফেলো না।',
      'Fixed preposition (appropriate preposition) আর সাধারণ preposition-এর নিয়ম এক নয়।',
    ],
  },
  'Subject-Verb Agreement': {
    ruleBn:
      'Verb বসে আসল subject অনুযায়ী, তার কাছের noun অনুযায়ী নয়। Neither, either, each, one of — এগুলোর পর singular verb বসে।',
    ruleEn:
      'The verb agrees with the real subject, not the nearest noun. Neither, either, each and one of take a singular verb.',
    examples: [
      { sentence: 'Neither of the boys was present.', bengali: 'কোনো ছেলেই উপস্থিত ছিল না।' },
      { sentence: 'One of the students is absent.', bengali: 'ছাত্রদের একজন অনুপস্থিত।' },
      { sentence: 'The committee has decided.', bengali: 'কমিটি সিদ্ধান্ত নিয়েছে।' },
    ],
    traps: [
      'Of-এর পরের plural noun দেখে plural verb বসিও না — subject-টি দেখো।',
      'Neither of + plural noun → singular verb (was, is, has)।',
      'Collective noun একক হিসেবে কাজ করলে singular, সদস্য আলাদা হলে plural।',
    ],
  },
  Noun: {
    ruleBn:
      'Noun-এর kind, number ও countability জানা জরুরি। Uncountable noun (water, information, furniture) -এর plural হয় না এবং এর সঙ্গে singular verb বসে।',
    ruleEn:
      'Know a noun’s kind, number and countability. Uncountable nouns (water, information, furniture) have no plural and take a singular verb.',
    examples: [
      { sentence: 'Information is power.', bengali: 'তথ্যই শক্তি।' },
      { sentence: 'The furniture in the room is new.', bengali: 'ঘরের আসবাব নতুন।' },
      { sentence: 'Children are playing.', bengali: 'শিশুরা খেলছে।' },
    ],
    traps: [
      'Informations / furnitures — এমন plural কখনও হয় না।',
      'Uncountable noun-এর সঙ্গে many নয়, much বসে।',
      'Collective noun-এর পর verb singular না plural — অর্থ দেখে সিদ্ধান্ত নাও।',
    ],
  },
  'Correct Spelling': {
    ruleBn:
      'বানান মুখস্থের বিষয়, তবে নিয়মও আছে: -ie/-ei, double consonant, -able/-ible। পরীক্ষায় আসা ৩০০টি শব্দের তালিকা বারবার লিখে ও পড়ে শিখতে হয়।',
    ruleEn:
      'Spelling is mostly learned by habit, but patterns help: -ie/-ei, doubling consonants, -able/-ible. Learn the exam’s 300 words by writing and re-reading them.',
    examples: [
      { sentence: 'Separate — not “seperate”.', bengali: 'Separate বানানে a আছে, e নয়।' },
      { sentence: 'Occurrence — double c, double r.', bengali: 'Occurrence-এ c ও r দুবার করে।' },
      { sentence: 'Accommodation — double c, double m.', bengali: 'Accommodation-এ c ও m দুবার করে।' },
    ],
    traps: [
      'যে অক্ষরে ভুল হয়, সেটিকে দাগ দিয়ে মনে রাখো (sep-A-rate)।',
      'শব্দটি উচ্চারণ করে বানান অনুমান কোরো না — ইংরেজি বানান উচ্চারণের সঙ্গে সবসময় মেলে না।',
      'অপশনগুলো পাশাপাশি রেখে পার্থক্য খুঁজো — প্রায়শই একটি অক্ষরই আলাদা।',
    ],
  },
  Voice: {
    ruleBn:
      'Active-এ subject কাজ করে, passive-এ subject কাজের ফল ভোগ করে। Passive গঠন: be-verb (tense অনুযায়ী) + past participle; doer থাকলে by দিয়ে আসে। Tense বদলায় না — শুধু গঠন বদলায়।',
    ruleEn:
      'In active voice the subject does the action; in passive the subject receives it. Passive = be-verb (in the same tense) + past participle; the doer, if shown, comes after by. The tense never changes — only the structure does.',
    examples: [
      { sentence: 'She wrote a letter. → A letter was written by her.', bengali: 'সে চিঠি লিখেছিল → তার দ্বারা চিঠি লেখা হয়েছিল।' },
      { sentence: 'They are building a bridge. → A bridge is being built by them.', bengali: 'তারা সেতু বানাচ্ছে → তাদের দ্বারা সেতু বানানো হচ্ছে।' },
      { sentence: 'I will finish the work. → The work will be finished by me.', bengali: 'আমি কাজটি শেষ করব → আমার দ্বারা কাজটি শেষ করা হবে।' },
    ],
    traps: [
      'Continuous-এ being ভুলো না: is being built, was being done।',
      'Perfect-এ been ভুলো না: has been done, had been written।',
      'যে tense-এ active, সেই tense-এই passive — present-কে past বানিও না।',
    ],
  },




  Verb: {
    ruleBn:
      'Verb বাক্যের প্রাণ। Main verb, auxiliary (be/have/do), modal (can, will, should) আলাদা করে চিনতে হয়। Modal-এর পর সবসময় base form বসে — কখনও -s, -ed বা -ing নয়।',
    ruleEn:
      'The verb is the heart of the sentence. Know main verbs, auxiliaries (be/have/do) and modals (can, will, should) apart. After a modal always comes the base form — never -s, -ed or -ing.',
    examples: [
      { sentence: 'She can swim. (not “cans” or “swimming”)', bengali: 'Modal-এর পর base form।' },
      { sentence: 'He has finished the work.', bengali: 'Have + past participle = perfect।' },
      { sentence: 'They are playing football.', bengali: 'Be + -ing = continuous।' },
    ],
    traps: [
      'Modal + base form — can went নয়, can go।',
      'Have/has/had-এর পর past participle — has went নয়, has gone।',
      'Subject singular হলে verb-এ -s যোগ হয় — he go নয়, he goes।',
    ],
  },
  Pronoun: {
    ruleBn:
      'Pronoun noun-এর বদলে বসে এবং noun-এর number, person ও gender মেনে চলে। Relative pronoun (who/which/that) — মানুষের জন্য who, জিনিসের জন্য which, দুটোর জন্য that।',
    ruleEn:
      'A pronoun stands in for a noun and must agree with it in number, person and gender. Relative pronouns: who for people, which for things, that for both.',
    examples: [
      { sentence: 'The boy who came here is my friend.', bengali: 'মানুষের জন্য who।' },
      { sentence: 'This is the book which I bought.', bengali: 'জিনিসের জন্য which।' },
      { sentence: 'Each of the students has done his work.', bengali: 'Each-এর পর singular pronoun।' },
    ],
    traps: [
      'Who (মানুষ) বনাম which (জিনিস) গুলিও না।',
      'Each, every, either, neither-এর পর singular pronoun বসে।',
      'Pronoun-এর antecedent স্পষ্ট হতে হবে — অস্পষ্ট it/they বসিও না।',
    ],
  },
  Articles: {
    ruleBn:
      'A/an — অনির্দিষ্ট, the — নির্দিষ্ট। Vowel sound-এর আগে an (an hour, an honest man), consonant sound-এর আগে a (a university, a one-eyed man)। নাম, ভাষা ও খেলার আগে article বসে না।',
    ruleEn:
      'A/an is indefinite, the is definite. an comes before a vowel sound (an hour, an honest man), a before a consonant sound (a university, a one-eyed man). No article before names, languages or games.',
    examples: [
      { sentence: 'He is an honest man.', bengali: 'h উচ্চারিত হয় না — তাই an।' },
      { sentence: 'Dhaka is the capital of Bangladesh.', bengali: 'নির্দিষ্ট স্থান — the।' },
      { sentence: 'She speaks English fluently.', bengali: 'ভাষার আগে article নেই।' },
    ],
    traps: [
      'উচ্চারণ দেখো, বানান নয়: an hour, a university, an MBA।',
      'Superlative-এর আগে the বসে: the best, the tallest।',
      'স্কুল/হাসপাতাল — উদ্দেশ্য বুঝে the: go to school (পড়তে) বনাম go to the school (দেখতে)।',
    ],
  },
  'Position of Parts of Speech': {
    ruleBn:
      'প্রতিটি part of speech-এর নির্দিষ্ট জায়গা আছে: adjective বসে noun-এর আগে, adverb বসে verb/adjective-এর আগে বা পরে, preposition বসে noun/pronoun-এর আগে। underlined শব্দটি কোথায় বসেছে, সেটাই তার পরিচয়।',
    ruleEn:
      'Every part of speech has its place: adjectives before nouns, adverbs before or after verbs and adjectives, prepositions before nouns or pronouns. Where the underlined word sits tells you what it is.',
    examples: [
      { sentence: 'She is a beautiful girl. (beautiful — adjective, before noun)', bengali: 'Adjective noun-এর আগে।' },
      { sentence: 'He runs quickly. (quickly — adverb, after verb)', bengali: 'Adverb verb-এর পরে।' },
      { sentence: 'The book is on the table. (on — preposition, before noun)', bengali: 'Preposition noun-এর আগে।' },
    ],
    traps: [
      'একই শব্দ জায়গা বদলে ভিন্ন part of speech হয় — round (adjective/adverb/preposition)।',
      'Ly থাকলেই adverb নয়: friendly, lovely হলো adjective।',
      'Underlined শব্দের আগের ও পরের শব্দ দেখো — সেটাই পরিচয় বলে দেয়।',
    ],
  },
  'Conjunction & Linkers': {
    ruleBn:
      'Conjunction দুটি clause বা শব্দ জোড়ে: and, but, or (coordinating); because, although, if, when (subordinating); either–or, neither–nor (correlative)। ভুল জোড়া মানেই ভুল বাক্য।',
    ruleEn:
      'Conjunctions join clauses or words: and, but, or (coordinating); because, although, if, when (subordinating); either–or, neither–nor (correlative). A wrong pair means a wrong sentence.',
    examples: [
      { sentence: 'Either he or his friends are coming.', bengali: 'Either–or জোড়া — কাছের subject অনুযায়ী verb।' },
      { sentence: 'Although he was tired, he finished the work.', bengali: 'Although-এর পরও মূল clause পূর্ণ থাকে।' },
      { sentence: 'He is rich but unhappy.', bengali: 'But বিপরীত ভাব জোড়ে।' },
    ],
    traps: [
      'Either–or / neither–nor-এ verb বসে কাছের subject অনুযায়ী।',
      'Although থাকলে but বসে না — দুটি একসঙ্গে নয়।',
      'Because দিয়ে বাক্য শুরু করলে মূল clause-টি পূর্ণ হতে হবে।',
    ],
  },
  'Interchange of Parts of Speech': {
    ruleBn:
      'একই শব্দ ভিন্ন ভিন্ন part of speech হতে পারে — গঠন বদলে অর্থ একই থাকে। Noun থেকে verb (beauty → beautify), adjective থেকে adverb (quick → quickly), verb থেকে noun (decide → decision)। Suffix-ই পরিচয় বদলায়।',
    ruleEn:
      'One word can be different parts of speech — the meaning stays while the form changes. Noun to verb (beauty → beautify), adjective to adverb (quick → quickly), verb to noun (decide → decision). The suffix does the changing.',
    examples: [
      { sentence: 'Beauty (noun) → beautify (verb) → beautiful (adjective) → beautifully (adverb).', bengali: 'একই মূল শব্দ, চারটি রূপ।' },
      { sentence: 'He decided (verb) to take the decision (noun).', bengali: 'Decide → decision।' },
      { sentence: 'She is a quick (adjective) learner; she learns quickly (adverb).', bengali: 'Quick → quickly।' },
    ],
    traps: [
      'Suffix দেখে part of speech চিনতে শেখো: -tion/-ment = noun, -ly = adverb (বেশিরভাগ)।',
      '-ly থাকলেই adverb নয় — friendly, lovely হলো adjective।',
      'পরীক্ষায় প্রায়শই ভুল রূপটি অপশনে থাকে — বাক্যে কী দরকার, সেটা আগে ঠিক করো।',
    ],
  },
  Vocabulary: {
    ruleBn:
      'Vocabulary মানে শুধু অর্থ মুখস্থ নয় — শব্দের পরিবার (root, prefix, suffix) আর ব্যবহার শিখতে হয়। Un- (না), re- (আবার), -less (ছাড়া) জানলে অচেনা শব্দের অর্থও আন্দাজ করা যায়।',
    ruleEn:
      'Vocabulary is not just memorised meanings — learn word families (roots, prefixes, suffixes) and usage. Knowing un- (not), re- (again) and -less (without) lets you guess unfamiliar words.',
    examples: [
      { sentence: 'Unhappy = un (not) + happy.', bengali: 'Prefix-ই অর্থ বদলে দেয়।' },
      { sentence: 'Careless = care + less (without care).', bengali: 'Suffix-ই অর্থ বদলে দেয়।' },
      { sentence: 'Rewrite = re (again) + write.', bengali: 'Re- মানে আবার।' },
    ],
    traps: [
      'এক শব্দের অনেক অর্থ হয় — বাক্যের প্রসঙ্গ দেখে অর্থ বেছে নাও।',
      'Synonym আর antonym গুলিও না — প্রশ্নটি কী চায়, সেটা আগে পড়ো।',
      'প্রতিদিন ১০টি নতুন শব্দ বাক্যে ব্যবহার করে শেখো — শুধু তালিকা পড়লে মনে থাকে না।',
    ],
  },
  Antonym: {
    ruleBn:
      'Antonym মানে বিপরীত অর্থের শব্দ। প্রশ্নে শব্দটির ঠিক বিপরীতটি চাওয়া হয় — প্রায়-বিপরীত নয়। Prefix (un-, dis-, in-) দিয়ে অনেক antonym তৈরি হয়, তবে সব নয়।',
    ruleEn:
      'An antonym is the opposite meaning of a word. Exams want the exact opposite — not a near-opposite. Many antonyms come from prefixes (un-, dis-, in-), but not all.',
    examples: [
      { sentence: 'Happy ↔ sad; brave ↔ cowardly; victory ↔ defeat.', bengali: 'ঠিক বিপরীতটি বেছে নাও।' },
      { sentence: 'Honest ↔ dishonest; possible ↔ impossible.', bengali: 'Prefix দিয়ে বিপরীত।' },
      { sentence: 'Ancient ↔ modern; generous ↔ miserly.', bengali: 'অর্থের দিক থেকে বিপরীত।' },
    ],
    traps: [
      'প্রায়-বিপরীত আর ঠিক-বিপরীত আলাদা — সবচেয়ে বিপরীতটি বেছে নাও।',
      'শব্দটির কোন অর্থে ব্যবহৃত হয়েছে, সেটা দেখো — এক শব্দের বিপরীতও একাধিক হয়।',
      'Negative prefix থাকলেই antonym হয় না — inflammable আর flammable একই অর্থ!',
    ],
  },
  'Degree of Comparison': {
    ruleBn:
      'Adjective/adverb-এর তিনটি degree: positive (good), comparative (better), superlative (best)। দুটির মধ্যে তুলনা হলে comparative + than; তিন বা তার বেশি হলে superlative + the।',
    ruleEn:
      'Adjectives and adverbs have three degrees: positive (good), comparative (better), superlative (best). Comparing two things takes the comparative + than; three or more take the superlative + the.',
    examples: [
      { sentence: 'Rahim is taller than Karim.', bengali: 'দুজনের তুলনা — comparative + than।' },
      { sentence: 'She is the tallest girl in the class.', bengali: 'সবার মধ্যে — superlative + the।' },
      { sentence: 'This book is more interesting than that one.', bengali: 'লম্বা adjective-এ more + adjective।' },
    ],
    traps: [
      'দুজনের তুলনায় superlative নয় — comparative ব্যবহার করো।',
      'Double comparative নয়: more better ভুল — better-ই যথেষ্ট।',
      'Irregular form মুখস্থ রাখো: good–better–best, bad–worse–worst, little–less–least।',
    ],
  },
  'Narration/Speech': {
    ruleBn:
      'Direct থেকে indirect-এ নিতে হলে: reporting verb past হলে tense এক ধাপ পেছনে যায় (present → past), pronoun বদলায়, here/now/today বদলে যায় (there/then/that day)। Universal truth-এর tense বদলায় না।',
    ruleEn:
      'To change direct into indirect speech: if the reporting verb is past, the tense shifts one step back (present → past), pronouns change, and here/now/today become there/then/that day. Universal truths never shift.',
    examples: [
      { sentence: 'He said, “I am busy.” → He said that he was busy.', bengali: 'Present → past।' },
      { sentence: 'She said, “I will come tomorrow.” → She said that she would come the next day.', bengali: 'Will → would, tomorrow → the next day।' },
      { sentence: 'The teacher said, “The earth moves round the sun.” → The teacher said that the earth moves round the sun.', bengali: 'Universal truth — tense বদলায় না।' },
    ],
    traps: [
      'Reporting verb present হলে (says) tense বদলায় না।',
      'Said to বদলে told হয় — said him নয়, told him।',
      'Question-এ if/whether আসে আর উল্টো প্রশ্নচিহ্ন থাকে না।',
    ],
  },
  Number: {
    ruleBn:
      'Number মানে বচন: singular (একটি) বনাম plural (একাধিক)। নিয়মিত plural-এ -s/-es যোগ হয়; -y থাকলে -ies (city → cities); f/fe থাকলে -ves (knife → knives); কিছু শব্দ অনিয়মিত (child → children, foot → feet)।',
    ruleEn:
      'Number means singular vs plural. Regular plurals add -s/-es; -y becomes -ies (city → cities); f/fe becomes -ves (knife → knives); some are irregular (child → children, foot → feet).',
    examples: [
      { sentence: 'One box, two boxes; one city, two cities.', bengali: '-es আর -ies-এর নিয়ম।' },
      { sentence: 'One child, two children; one foot, two feet.', bengali: 'অনিয়মিত plural।' },
      { sentence: 'The data are correct. (data — plural of datum)', bengali: 'কিছু শব্দ সবসময় plural verb নেয়।' },
    ],
    traps: [
      'Uncountable noun-এর plural হয় না: information, furniture, advice।',
      'Singular subject + singular verb — বচন মিলিয়ে নাও।',
      'ভুল plural-এ ধরা পড়ো না: phenomenon → phenomena, criterion → criteria।',
    ],
  },
  'Conditional Sentence': {
    ruleBn:
      'Conditional-এর তিনটি ধরন: 1st — If + present, will + verb (সম্ভাবনা); 2nd — If + past, would + verb (কল্পনা); 3rd — If + had + past participle, would have + past participle (অতীতের অসম্ভব)।',
    ruleEn:
      'Three conditionals: 1st — If + present, will + verb (likely); 2nd — If + past, would + verb (imagined); 3rd — If + had + past participle, would have + past participle (past impossible).',
    examples: [
      { sentence: 'If it rains, I will stay home. (1st conditional)', bengali: 'সম্ভাব্য ঘটনা।' },
      { sentence: 'If I were rich, I would travel the world. (2nd conditional)', bengali: 'কল্পনা — were, was নয়।' },
      { sentence: 'If he had studied, he would have passed. (3rd conditional)', bengali: 'অতীতের আফসোস।' },
    ],
    traps: [
      '2nd conditional-এ I/he/she-এর পরও were বসে — was নয়।',
      'If-এর clause-এ will/would বসে না — মূল clause-এ বসে।',
      'Unless মানে if not — unless-এর পর not বসিও না।',
    ],
  },
  Proverbs: {
    ruleBn:
      'Proverb হলো সংক্ষিপ্ত, প্রচলিত জ্ঞানের কথা — এর অর্থ আক্ষরিক নয়, ভাবার্থে বুঝতে হয়। পরীক্ষায় প্রবাদটির অর্থ বা বাক্যে সঠিক ব্যবহার জিজ্ঞেস করা হয়।',
    ruleEn:
      'A proverb is a short, traditional saying — understand its sense, not its literal words. Exams ask for its meaning or its correct use in a sentence.',
    examples: [
      { sentence: '“A stitch in time saves nine.” — সময়মতো কাজ করলে বড় ক্ষতি এড়ানো যায়।', bengali: 'সময়মতো সেলাই করলে নয়টি সেলাই বাঁচে।' },
      { sentence: '“Slow and steady wins the race.” — ধীর ও স্থিরই জেতে।', bengali: 'ধৈর্য আর ধারাবাহিকতাই জয় আনে।' },
      { sentence: '“Honesty is the best policy.” — সততাই সেরা নীতি।', bengali: 'সৎ থাকাই সবচেয়ে ভালো।' },
    ],
    traps: [
      'আক্ষরিক অর্থ দিয়ে উত্তর বেছে নিও না — প্রবাদটির ভাবার্থ দেখো।',
      'একই ভাবের দুটি প্রবাদ গুলিয়ে ফেলো না।',
      'প্রবাদটির মূল শব্দগুলো ঠিক রাখো — একটি শব্দ বদলালেই প্রবাদ বদলে যায়।',
    ],
  },
  Miscellaneous: {
    ruleBn:
      'Miscellaneous মানে বিবিধ — এখানে বিভিন্ন ধরনের প্রশ্ন একসঙ্গে আসে। কোনো একটি নিয়ম নয়, বরং আগের সব টপিকের নিয়ম একসঙ্গে কাজে লাগাতে হয়। প্রশ্নটি কোন টপিকের, সেটা আগে চিনতে হয়।',
    ruleEn:
      'Miscellaneous means mixed — many question types appear together. No single rule applies; you use the rules from all earlier topics. First identify which topic the question belongs to.',
    examples: [
      { sentence: 'Choose the correct sentence: “He goes to school every day.”', bengali: 'প্রথমে ভুলটি খুঁজো, তারপর নিয়ম মেলাও।' },
      { sentence: 'Find the synonym of “Abandon”. → Leave.', bengali: 'প্রশ্নের ধরন চিনে উত্তর দাও।' },
      { sentence: 'Fill in the blank: “She is good ___ English.” → at.', bengali: 'Appropriate preposition চিনতে পারলে উত্তর সহজ।' },
    ],
    traps: [
      'তাড়াহুড়ো কোরো না — প্রশ্নটি কোন টপিকের, সেটা আগে ঠিক করো।',
      'অপশনগুলো একে একে বাদ দাও — দুটি ভুল বাদ দিলেই উত্তর প্রায় পেয়ে যাবে।',
      'দুর্বল টপিকটি চিহ্নিত করে সেটা আলাদা করে পড়ো।',
    ],
  },
  'Identification of Parts of Speech': {
    ruleBn:
      'Underlined শব্দটির part of speech চিনতে হলে দেখো: শব্দটি বাক্যে কী কাজ করছে। Noun — নাম বোঝায়; verb — কাজ; adjective — noun-এর দোষ-গুণ; adverb — verb/adjective-এর অবস্থা; preposition — সম্পর্ক; conjunction — জোড়া।',
    ruleEn:
      'To identify the underlined word’s part of speech, look at what it does in the sentence. Noun names, verb acts, adjective describes a noun, adverb describes a verb or adjective, preposition shows relation, conjunction joins.',
    examples: [
      { sentence: '“Water” the plants. (water — verb, কাজ বোঝাচ্ছে)', bengali: 'একই শব্দ কাজ করলে verb।' },
      { sentence: 'Drink “water”. (water — noun, নাম বোঝাচ্ছে)', bengali: 'নাম বোঝালে noun।' },
      { sentence: 'She is a “fast” runner. (fast — adjective, noun-এর আগে)', bengali: 'Noun-এর আগে থাকলে adjective।' },
    ],
    traps: [
      'শব্দের অর্থ নয়, বাক্যে তার কাজ দেখো — একই শব্দ ভিন্ন ভিন্ন part of speech হয়।',
      'Ly থাকলেই adverb নয় — friendly, lovely হলো adjective।',
      'Underlined শব্দের আগের ও পরের শব্দ দেখো — সেটাই পরিচয় বলে দেয়।',
    ],
  },
  Sentence: {
    ruleBn:
      'পূর্ণ বাক্যে একটি subject আর একটি finite verb থাকতেই হয়, এবং বাক্যটি একটি সম্পূর্ণ ভাব প্রকাশ করে। অর্থ অনুযায়ী বাক্য পাঁচ রকম: assertive (বিবৃতি), interrogative (প্রশ্ন), imperative (আদেশ/অনুরোধ), optative (ইচ্ছা/প্রার্থনা) ও exclamatory (বিস্ময়)। Fragment (অসম্পূর্ণ বাক্য) আর run-on (দুটি বাক্য জোড়া ছাড়া লেখা) — দুটোই ভুল।',
    ruleEn:
      'A complete sentence needs a subject and a finite verb and must express a complete thought. By meaning there are five kinds: assertive, interrogative, imperative, optative and exclamatory. A fragment (incomplete sentence) and a run-on (two sentences joined with nothing) are both wrong.',
    examples: [
      { sentence: 'Rahim reads a book every day.', bengali: 'রহিম প্রতিদিন একটি বই পড়ে।' },
      { sentence: 'Did you finish your homework?', bengali: 'তুমি কি তোমার বাড়ির কাজ শেষ করেছ?' },
      { sentence: 'Please open the door.', bengali: 'দয়া করে দরজাটি খোলো।' },
    ],
    traps: [
      '“Because he was tired.” — এটি fragment; মূল clause ছাড়া because-এর অংশ পূর্ণ বাক্য হয় না।',
      'Run-on দেখো: “He came home he slept.” — দুটি বাক্যের মাঝে full stop বা conjunction দরকার।',
      'Imperative-এ subject you লুকানো থাকে — “Open the door.”-এও subject আছে, শুধু লেখা হয় না।',
    ],
  },
  Quotations: {
    ruleBn:
      'Quotation-এর প্রশ্নে উক্তি আর তার লেখক — দুটোকে জোড়া হিসেবে মুখস্থ রাখতে হয়। শুধু উক্তি মুখস্থ করলে হবে না, কে বলেছেন সেটাও জানতে হবে। পরীক্ষায় সবচেয়ে বেশি আসে Shakespeare, Bacon, Franklin, Wordsworth ও Tagore-এর উক্তি।',
    ruleEn:
      'Quotation questions test the quote and its author as a pair — memorise both together. The most-asked authors are Shakespeare, Bacon, Franklin, Wordsworth and Tagore.',
    examples: [
      { sentence: '“To be, or not to be.” — William Shakespeare, Hamlet.', bengali: 'হ্যামলেটের বিখ্যাত উক্তি — শেকসপিয়র।' },
      { sentence: '“Knowledge is power.” — Francis Bacon.', bengali: 'জ্ঞানই শক্তি — ফ্রান্সিস বেকন।' },
      { sentence: '“Honesty is the best policy.” — Benjamin Franklin.', bengali: 'সততাই সেরা নীতি — বেঞ্জামিন ফ্র্যাঙ্কলিন।' },
    ],
    traps: [
      'উক্তির ভাব দেখে লেখক অনুমান কোরো না — একই ভাবের উক্তি অনেক লেখকের আছে।',
      'উক্তির মূল শব্দগুলো ঠিক রাখো — একটি শব্দ বদলালেই সেটি ভুল উক্তি হয়।',
      'নাটকের নামও জানো: “To be, or not to be” — Hamlet, “All the world is a stage” — As You Like It।',
    ],
  },
  Correction: {
    ruleBn:
      'Correction-এ চারটি প্রায়-একরকম বাক্যের মধ্যে শুধু একটিই পুরোপুরি শুদ্ধ। ভুল খুঁজতে ধাপে ধাপে দেখো: subject-verb agreement, tense, article, preposition, word order। যে বাক্যে একটিও ভুল নেই, সেটিই উত্তর।',
    ruleEn:
      'In Correction, only one of four near-identical sentences is fully correct. Check step by step: subject-verb agreement, tense, article, preposition and word order. The sentence with no error at all is the answer.',
    examples: [
      { sentence: 'Neither of the boys was present. (not “were present”)', bengali: 'Neither of + plural noun → singular verb।' },
      { sentence: 'She is good at English. (not “good in English”)', bengali: 'Fixed preposition — good at।' },
      { sentence: 'He has been living here since 2015. (not “from 2015”)', bengali: 'সময়ের শুরু বোঝাতে since, from নয়।' },
    ],
    traps: [
      'প্রথমে verb-টি দেখো — subject-verb agreement-এই সবচেয়ে বেশি ভুল থাকে।',
      'দেখতে শুদ্ধ মনে হলেও article বা preposition-এ ভুল থাকতে পারে — প্রতিটি শব্দ যাচাই করো।',
      'দুটি বাক্য কাছাকাছি মনে হলে শব্দ-শব্দ মিলিয়ে পার্থক্যটি খুঁজো।',
    ],
  },
  Analogy: {
    ruleBn:
      'Analogy-তে প্রথম জোড়ার সম্পর্ক দ্বিতীয় জোড়াতেও একই হতে হয় (A : B :: C : D)। আগে সম্পর্কটি চিনে নাও: synonym, antonym, part-whole, cause-effect, worker-tool, object-function। সম্পর্ক না মিললে উত্তর ভুল।',
    ruleEn:
      'In an analogy the first pair’s relationship must be the same in the second pair (A : B :: C : D). Identify the relationship first: synonym, antonym, part-whole, cause-effect, worker-tool or object-function.',
    examples: [
      { sentence: 'Book : Read :: Pen : Write', bengali: 'বই পড়া হয়, কলম দিয়ে লেখা হয় — বস্তু ও তার কাজ।' },
      { sentence: 'Hot : Cold :: Happy : Sad', bengali: 'দুটোই বিপরীত অর্থের জোড়া — antonym।' },
      { sentence: 'Doctor : Hospital :: Teacher : School', bengali: 'পেশা ও তার কাজের জায়গা — worker-place।' },
    ],
    traps: [
      'শুধু A-এর সঙ্গে সম্পর্কিত শব্দ বেছে নিও না — B-এর সঙ্গে C : D-এর সম্পর্কও মিলতে হবে।',
      'সম্পর্কের দিক খেয়াল করো: cause : effect-এ উল্টো জোড়া ভুল হয়।',
      'দুটি অপশন কাছাকাছি মনে হলে সম্পর্কটি শব্দে শব্দে মিলিয়ে দেখো।',
    ],
  },
  'Simple, Complex, Compound Sentence': {
    ruleBn:
      'Simple sentence-এ একটি মাত্র independent clause থাকে। Compound-এ দুটি independent clause থাকে, and/but/or বা semicolon দিয়ে জোড়া। Complex-এ একটি independent clause আর একটি dependent clause থাকে (because, although, if, when, who, which দিয়ে শুরু)।',
    ruleEn:
      'A simple sentence has one independent clause. A compound sentence has two independent clauses joined by and, but, or or a semicolon. A complex sentence has one independent clause plus a dependent clause (starting with because, although, if, when, who or which).',
    examples: [
      { sentence: 'He reads books. (simple — one clause)', bengali: 'একটি clause — simple।' },
      { sentence: 'He reads books, and he writes poems. (compound — two clauses)', bengali: 'দুটি clause, and দিয়ে জোড়া — compound।' },
      { sentence: 'He reads books because he loves knowledge. (complex — dependent clause)', bengali: 'Because দিয়ে dependent clause — complex।' },
    ],
    traps: [
      'Although থাকলে but বসে না — দুটি একসঙ্গে নয়।',
      'Because দিয়ে শুরু করা অংশ একা বাক্য নয় — মূল clause ছাড়া সেটি fragment।',
      'Compound-এ and/but/or-এর আগে কমা বসে; semicolon দিয়েও দুটি clause জোড়া যায়।',
    ],
  },
  'Difference Between Words': {
    ruleBn:
      'একই রকম দেখতে বা শুনতে দুটি শব্দের অর্থ আলাদা — এটাই এই টপিকের পরীক্ষা। Accept (গ্রহণ করা) বনাম except (ছাড়া), advice (noun) বনাম advise (verb), affect (verb) বনাম effect (noun) — এমন জোড়াগুলো আলাদা করে শিখতে হয়।',
    ruleEn:
      'Two words that look or sound alike can mean different things. Learn the pairs apart: accept vs except, advice (noun) vs advise (verb), affect (verb) vs effect (noun).',
    examples: [
      { sentence: 'Please accept my gift. / Everyone came except Rahim.', bengali: 'Accept — গ্রহণ করা; except — ছাড়া।' },
      { sentence: 'He gave me good advice. / Please advise me.', bengali: 'Advice — noun; advise — verb।' },
      { sentence: 'The rain will affect the match. / The effect was clear.', bengali: 'Affect — verb; effect — noun।' },
    ],
    traps: [
      'একটি অক্ষরের পার্থক্যেই অর্থ বদলে যায় — বানান মনোযোগ দিয়ে দেখো।',
      'Noun বনাম verb জোড়া গুলিও না: practice (noun) / practise (verb), advice / advise।',
      'Beside (পাশে) বনাম besides (এছাড়া) — অর্থ সম্পূর্ণ আলাদা।',
    ],
  },
  'Figures of Speech': {
    ruleBn:
      'Figure of speech হলো অলঙ্কার — শব্দের আক্ষরিক অর্থের বাইরে বিশেষ প্রকাশ। Simile-তে like/as থাকে, metaphor-এ সরাসরি তুলনা হয়, personification-এ জড় বস্তুকে মানবীয় গুণ দেওয়া হয়, hyperbole-তে অতিরঞ্জন হয়, irony-তে উল্টো অর্থ বোঝায়।',
    ruleEn:
      'Figures of speech are ornaments of language beyond literal meaning. A simile uses like or as, a metaphor compares directly, personification gives human qualities to things, hyperbole exaggerates, irony means the opposite.',
    examples: [
      { sentence: 'She is as brave as a lion. (simile)', bengali: 'As দিয়ে তুলনা — simile।' },
      { sentence: 'Time is money. (metaphor)', bengali: 'সরাসরি তুলনা, like/as নেই — metaphor।' },
      { sentence: 'The wind whispered through the trees. (personification)', bengali: 'বাতাসকে মানবীয় গুণ দেওয়া হয়েছে — personification।' },
    ],
    traps: [
      'Like/as থাকলেই simile, না থাকলে metaphor — এই পার্থক্যটিই সবচেয়ে বেশি আসে।',
      'Hyperbole আক্ষরিক নয়: “I have told you a million times” — আসলে দশ লাখ বার নয়।',
      'Personification-এ জড় বস্তু মানুষের মতো কাজ করে — metaphor-এর সঙ্গে গুলিও না।',
    ],
  },
  Gender: {
    ruleBn:
      'Gender মানে লিঙ্গ: masculine (পুংলিঙ্গ), feminine (স্ত্রীলিঙ্গ), common (উভয়) ও neuter (ক্লীব)। অনেক feminine হয় -ess, -ine বা -trix যোগে (lion → lioness, hero → heroine); কিছু জোড়া সম্পূর্ণ আলাদা শব্দ (king → queen, husband → wife)।',
    ruleEn:
      'Gender means masculine, feminine, common or neuter. Many feminines add -ess, -ine or -trix (lion → lioness, hero → heroine); some pairs are completely different words (king → queen, husband → wife).',
    examples: [
      { sentence: 'King → queen; hero → heroine; lion → lioness.', bengali: 'Masculine থেকে feminine — নিয়মিত ও অনিয়মিত দুই রকমই হয়।' },
      { sentence: 'Actor → actress; host → hostess; poet → poetess.', bengali: '-ess যোগে feminine।' },
      { sentence: 'Child, student, teacher — common gender; table, book — neuter gender.', bengali: 'উভয় লিঙ্গে ব্যবহার হলে common, জড় বস্তু হলে neuter।' },
    ],
    traps: [
      'সব শব্দে -ess বসে না — কিছু জোড়া সম্পূর্ণ আলাদা শব্দে হয়।',
      'Common gender-এর শব্দে he/she প্রসঙ্গ অনুযায়ী বসে — শব্দটি নিজে masculine বা feminine নয়।',
      'Neuter gender-এর সঙ্গে it বসে — he/she নয়।',
    ],
  },
  'Same Word used as Different Parts of Speech': {
    ruleBn:
      'একই শব্দ বাক্যে ভিন্ন ভিন্ন কাজ করলে ভিন্ন part of speech হয়। শব্দের অর্থ নয়, বাক্যে তার অবস্থান ও কাজই পরিচয় ঠিক করে: water — noun হলে নাম, verb হলে কাজ; fast — noun-এর আগে adjective, verb-এর পরে adverb।',
    ruleEn:
      'One word can be different parts of speech — what it does in the sentence decides, not its meaning. Water is a noun when it names and a verb when it acts; fast is an adjective before a noun and an adverb after a verb.',
    examples: [
      { sentence: 'Drink water. (noun) / Water the plants. (verb)', bengali: 'নাম বোঝালে noun, কাজ বোঝালে verb।' },
      { sentence: 'She is a fast runner. (adjective) / She runs fast. (adverb)', bengali: 'Noun-এর আগে adjective, verb-এর পরে adverb।' },
      { sentence: 'He sat round the table. (preposition) / The earth is round. (adjective)', bengali: 'অবস্থান বদলে part of speech বদলায়।' },
    ],
    traps: [
      'শব্দের অর্থ দেখে part of speech ঠিক কোরো না — বাক্যে তার কাজ দেখো।',
      '-ly থাকলেই adverb নয় — friendly, lovely হলো adjective।',
      'Underlined শব্দের আগের ও পরের শব্দ দেখো — সেটাই পরিচয় বলে দেয়।',
    ],
  },
  Derivatives: {
    ruleBn:
      'Derivative মানে মূল শব্দ (root) থেকে prefix বা suffix যোগে নতুন শব্দ তৈরি। Suffix-ই part of speech বদলায়: beauty (noun) → beautify (verb) → beautiful (adjective) → beautifully (adverb)। Prefix অর্থ বদলায়: happy → unhappy, possible → impossible।',
    ruleEn:
      'A derivative is a new word made from a root by adding a prefix or suffix. The suffix changes the part of speech: beauty (noun) → beautify (verb) → beautiful (adjective) → beautifully (adverb). The prefix changes the meaning: happy → unhappy.',
    examples: [
      { sentence: 'Beauty (noun) → beautify (verb) → beautiful (adjective) → beautifully (adverb).', bengali: 'একই মূল শব্দ, চারটি রূপ।' },
      { sentence: 'Decide (verb) → decision (noun) → decisive (adjective).', bengali: 'Suffix-ই part of speech বদলায়।' },
      { sentence: 'Happy (adjective) → happiness (noun) → unhappy (adjective) → happily (adverb).', bengali: 'Prefix অর্থ বদলায়, suffix রূপ বদলায়।' },
    ],
    traps: [
      'Suffix দেখে part of speech চিনতে শেখো: -tion/-ment = noun, -ly = adverb (বেশিরভাগ)।',
      'বানান বদলায়: happy → happiness-এ y বদলে i হয়; decide → decision-এ de বদলে si হয়।',
      'Root চিনলে অচেনা শব্দের অর্থও আন্দাজ করা যায় — dict (বলা), port (বহন করা)।',
    ],
  },
  'WH Question & Embedded Question': {
    ruleBn:
      'সরাসরি WH প্রশ্নে WH শব্দটি আগে বসে আর auxiliary verb subject-এর আগে আসে: What do you want? Embedded প্রশ্নে (I wonder / Do you know…) আর inversion হয় না — WH শব্দের পর সরাসরি subject + verb বসে: I wonder what you want।',
    ruleEn:
      'In a direct WH question the WH word comes first and the auxiliary comes before the subject: What do you want? In an embedded question (after I wonder, Do you know…) there is no inversion — subject + verb follow the WH word: I wonder what you want.',
    examples: [
      { sentence: 'Where does he live?', bengali: 'সরাসরি প্রশ্ন — auxiliary (does) subject-এর আগে।' },
      { sentence: 'Do you know where he lives?', bengali: 'Embedded প্রশ্ন — inversion নেই, lives বসেছে।' },
      { sentence: 'I wonder what time the exam starts.', bengali: 'What time-এর পর subject + verb, do/does নেই।' },
    ],
    traps: [
      'Embedded প্রশ্নে do/does/did বসিও না — “Do you know where does he live?” ভুল।',
      'WH শব্দটি subject হলে inversion হয় না: “Who came here?” — এখানে do লাগে না।',
      'Embedded প্রশ্নে শেষে প্রশ্নচিহ্ন নয়, full stop বসে — কারণ বাক্যটি statement।',
    ],
  },
  'Foreign Phrases': {
    ruleBn:
      'বিদেশি phrase (বেশিরভাগ Latin ও French) ইংরেজিতে হুবহু ব্যবহৃত হয় — অর্থ মুখস্থ রাখতে হয়, অনুবাদ করে বোঝা যায় না। যেমন: bona fide (আসল, খাঁটি), vice versa (বিপরীতক্রমে), in toto (সম্পূর্ণভাবে)।',
    ruleEn:
      'Foreign phrases, mostly Latin and French, are used in English exactly as they are — learn their meaning by heart. Bona fide means genuine, vice versa means the other way round, in toto means entirely.',
    examples: [
      { sentence: 'He is a bona fide student of this college.', bengali: 'Bona fide — আসল, খাঁটি।' },
      { sentence: 'He helped me, and vice versa.', bengali: 'Vice versa — বিপরীতক্রমেও তাই।' },
      { sentence: 'The committee accepted the report in toto.', bengali: 'In toto — সম্পূর্ণভাবে।' },
    ],
    traps: [
      'Phrase-টির বানান ঠিক রাখো — bona fide, ad hoc, prima facie, status quo।',
      'অর্থ না জানলে আক্ষরিক অনুবাদে ভুল হবে — phrase-টাকে একক অর্থ হিসেবে শেখো।',
      'একই অর্থের দুটি phrase গুলিও না: in toto (সম্পূর্ণ) বনাম in lieu (বদলে)।',
    ],
  },
  'Identification of Clause': {
    ruleBn:
      'Clause চিনতে হলে দেখো: এতে subject আর finite verb আছে কি না, আর বাক্যে এর কাজ কী। Principal clause একা দাঁড়াতে পারে; subordinate clause পারে না — noun clause (that/what), adjective clause (who/which/that) ও adverb clause (when/because/if) — কাজ দেখে নাম দাও।',
    ruleEn:
      'To identify a clause, check for a subject and a finite verb, then its job in the sentence. A principal clause stands alone; a subordinate clause cannot. Name it by its job: noun clause (that, what), adjective clause (who, which, that) or adverb clause (when, because, if).',
    examples: [
      { sentence: 'I know that he is honest. (that he is honest — noun clause, object)', bengali: 'Verb-এর object হলে noun clause।' },
      { sentence: 'This is the boy who won the prize. (who won the prize — adjective clause)', bengali: 'Noun-কে বর্ণনা করলে adjective clause।' },
      { sentence: 'He came when I called him. (when I called him — adverb clause of time)', bengali: 'সময় বোঝালে adverb clause।' },
    ],
    traps: [
      'That-যুক্ত অংশ সবসময় noun clause নয় — noun-কে বর্ণনা করলে adjective clause।',
      'Clause-এ finite verb থাকতেই হবে — শুধু phrase থাকলে clause নয়।',
      'Adverb clause-এর ধরন দেখো: when (সময়), because (কারণ), if (শর্ত) — আলাদা নাম।',
    ],
  },
  'Suffix & Prefix, Affix': {
    ruleBn:
      'Affix মানে শব্দের আগে (prefix) বা পরে (suffix) যোগ হওয়া অংশ। Prefix অর্থ বদলায়: un- (না), re- (আবার), dis- (বিপরীত), pre- (আগে)। Suffix part of speech বদলায়: -ness/-tion (noun), -ful/-ous (adjective), -ly (adverb), -ify/-ize (verb)।',
    ruleEn:
      'An affix is added before (prefix) or after (suffix) a word. Prefixes change meaning: un- (not), re- (again), dis- (opposite), pre- (before). Suffixes change the part of speech: -ness/-tion (noun), -ful/-ous (adjective), -ly (adverb), -ify/-ize (verb).',
    examples: [
      { sentence: 'Un- + happy = unhappy; re- + write = rewrite.', bengali: 'Prefix অর্থ বদলায়।' },
      { sentence: 'Kind + -ness = kindness (noun); care + -ful = careful (adjective).', bengali: 'Suffix part of speech বদলায়।' },
      { sentence: 'Beauty → beautify (-ify = verb); active → actively (-ly = adverb).', bengali: 'Suffix দেখে part of speech চেনা যায়।' },
    ],
    traps: [
      'Prefix আর suffix গুলিও না — prefix আগে, suffix পরে।',
      'সব -ly শব্দই adverb নয় — friendly, lovely হলো adjective।',
      'বানান বদলায়: happy → happiness-এ y বদলে i হয়; create → creation-এ e বাদ যায়।',
    ],
  },
  'Affirmative & Negative Agreement': {
    ruleBn:
      'কারও কথায় সায় দিতে হলে so/neither দিয়ে agreement বোঝানো হয়। Affirmative: So do I / So am I (আমিও তাই)। Negative: Neither do I / Nor am I (আমিও না)। Auxiliary verb আগের বাক্যের tense অনুযায়ী বসে — do, does, did, am, is, are, was, can, will।',
    ruleEn:
      'To agree with what someone said, use so/neither. Affirmative: So do I / So am I (I too). Negative: Neither do I / Nor am I (I do not either). The auxiliary follows the tense of the first sentence — do, does, did, am, is, are, was, can, will.',
    examples: [
      { sentence: '“I like tea.” — “So do I.”', bengali: 'Affirmative agreement — so + auxiliary + subject।' },
      { sentence: '“I don’t like coffee.” — “Neither do I.”', bengali: 'Negative agreement — neither + auxiliary + subject।' },
      { sentence: '“He is happy.” — “So am I.”', bengali: 'Be-verb থাকলে am/is/are দিয়েই agreement।' },
    ],
    traps: [
      'Negative-এ neither/nor বসে, so নয় — “Neither do I”, “So do I” নয়।',
      'Auxiliary ভুল হলে পুরো উত্তর ভুল: does-এর উত্তরে do নয়, does।',
      'Too/either দিয়ে agreement হয় না এখানে — so/neither-ই পরীক্ষার ধরন।',
    ],
  },
  Adjective: {
    ruleBn:
      'Adjective noun বা pronoun-এর দোষ, গুণ, সংখ্যা ও পরিমাণ বোঝায় এবং সাধারণত noun-এর আগে বসে: a good boy, three books, much water। Adjective-এর তিনটি degree আছে: positive (good), comparative (better), superlative (best)। Attributive (noun-এর আগে) ও predicative (be-verb-এর পর) — দুই জায়গাতেই বসে।',
    ruleEn:
      'An adjective describes a noun or pronoun — its quality, number or quantity — and usually sits before the noun: a good boy, three books, much water. Adjectives have three degrees: positive (good), comparative (better), superlative (best), and sit both before the noun and after a be-verb.',
    examples: [
      { sentence: 'She is a brilliant student.', bengali: 'Brilliant — noun-এর আগে, attributive।' },
      { sentence: 'The weather is pleasant today.', bengali: 'Pleasant — be-verb-এর পর, predicative।' },
      { sentence: 'This is the most interesting book I have read.', bengali: 'Superlative — the + most interesting।' },
    ],
    traps: [
      'Adjective-এর পর noun না থাকলে সেটা predicative — “The boy is good” এ good adjective-ই, adverb নয়।',
      'Comparative-এ than, superlative-এ the বসে — “more better” ভুল।',
      'কিছু adjective শুধু predicative: afraid, asleep, awake — “an afraid boy” হয় না।',
    ],
  },
  'Identification of Phrase': {
    ruleBn:
      'Phrase হলো শব্দগুচ্ছ — এতে subject আর finite verb থাকে না, তাই একা বাক্য হতে পারে না। কাজ দেখে নাম দাও: noun phrase (the tall boy), adjective phrase (full of hope), adverb phrase (in a hurry), prepositional phrase (on the table), participial phrase (walking in the garden)।',
    ruleEn:
      'A phrase is a group of words with no subject and finite verb, so it cannot stand alone as a sentence. Name it by its job: noun phrase (the tall boy), adjective phrase (full of hope), adverb phrase (in a hurry), prepositional phrase (on the table), participial phrase (walking in the garden).',
    examples: [
      { sentence: 'The man in black is my uncle. (in black — prepositional phrase)', bengali: 'Preposition দিয়ে শুরু হলে prepositional phrase।' },
      { sentence: 'To swim is a good exercise. (to swim — noun phrase, subject)', bengali: 'Subject-এর কাজ করলে noun phrase।' },
      { sentence: 'He ran in a hurry. (in a hurry — adverb phrase)', bengali: 'Verb-কে বর্ণনা করলে adverb phrase।' },
    ],
    traps: [
      'Phrase-এ finite verb থাকে না — verb থাকলেই clause হয়ে যায়।',
      'শুধু preposition দেখে prepositional phrase বলো না — কাজ দেখো, সেটা adjective-এর কাজও করতে পারে।',
      'Infinitive (to + verb) আর gerund (verb + -ing) — দুটোই phrase হতে পারে, নাম আলাদা।',
    ],
  },
  Adverb: {
    ruleBn:
      'Adverb verb, adjective বা অন্য adverb-কে বর্ণনা করে — কীভাবে, কখন, কোথায়, কতটা। বেশিরভাগ adverb adjective + -ly দিয়ে তৈরি (quick → quickly), তবে fast, well, hard, late-এর মতো ব্যতিক্রম আছে। Adverb বাক্যে verb-এর আগে, পরে বা বাক্যের শুরুতে বসতে পারে।',
    ruleEn:
      'An adverb describes a verb, an adjective or another adverb — how, when, where, how much. Most adverbs are adjective + -ly (quick → quickly), with exceptions like fast, well, hard and late. An adverb can sit before or after the verb, or at the start of the sentence.',
    examples: [
      { sentence: 'She sings beautifully.', bengali: 'Beautifully — কীভাবে গায়, verb-কে বর্ণনা করে।' },
      { sentence: 'He arrived yesterday.', bengali: 'Yesterday — কখন, adverb of time।' },
      { sentence: 'This is very good.', bengali: 'Very — good (adjective)-কে বর্ণনা করে।' },
    ],
    traps: [
      'Ly থাকলেই adverb নয় — friendly, lovely, lonely হলো adjective।',
      'Good (adjective) বনাম well (adverb): “He speaks well”, “He is good” — গুলিও না।',
      'Hard (adverb) বনাম hardly (প্রায় না): “He works hard” আর “He hardly works” — অর্থ সম্পূর্ণ উল্টো।',
    ],
  },
  'Parallelism & Structure Agreement': {
    ruleBn:
      'Parallelism মানে একই ধরনের শব্দ বা গঠন একইভাবে লেখা: and/or/but-এর দুই পাশে একই রূপ থাকতে হয়। “I like reading, swimming and jogging” ঠিক; “reading, swimming and to jog” ভুল — কারণ to jog বাকি দুটোর সঙ্গে মেলে না। Correlative pair (either–or, neither–nor, not only–but also)-এও parallelism লাগে।',
    ruleEn:
      'Parallelism means matching forms on both sides of and, or or but. “I like reading, swimming and jogging” is right; “reading, swimming and to jog” is wrong, because to jog does not match the other two. Correlative pairs (either–or, neither–nor, not only–but also) need parallelism too.',
    examples: [
      { sentence: 'She is smart, honest and hardworking.', bengali: 'তিনটি adjective — একই রূপ।' },
      { sentence: 'He likes to read, to write and to speak English.', bengali: 'তিনটি infinitive — একই রূপ।' },
      { sentence: 'Not only did he come, but he also brought gifts.', bengali: 'Not only–but also-তে দুই পাশে একই গঠন।' },
    ],
    traps: [
      'And-এর দুই পাশে রূপ মিলিয়ে দেখো — noun + noun, verb + verb, -ing + -ing।',
      'Not only–but also-তে but also-এর পরের অংশও প্রথম অংশের মতো হতে হয়।',
      'তুলনায় (than) দুই পাশের গঠনও সমান রাখো — “reading is better than to play” ভুল।',
    ],
  },
  'Present Subjunctive': {
    ruleBn:
      'Subjunctive-এ ইচ্ছা, প্রস্তাব, দাবি বা সুপারিশ বোঝাতে verb-এর base form বসে — subject যাই হোক, verb-এ -s যোগ হয় না। It is essential that he go (not goes), I suggest that she study (not studies)। that-এর পরের clause-এই নিয়মটি চলে।',
    ruleEn:
      'The present subjunctive expresses a wish, proposal, demand or recommendation with the base form of the verb — no -s, whatever the subject. It is essential that he go (not goes); I suggest that she study (not studies). The rule applies in the that-clause.',
    examples: [
      { sentence: 'It is important that he attend the meeting.', bengali: 'Attend — base form, attends নয়।' },
      { sentence: 'The teacher demanded that the students be quiet.', bengali: 'Be — base form, are নয়।' },
      { sentence: 'I propose that we leave early.', bengali: 'Leave — base form, subject we হলেও।' },
    ],
    traps: [
      'Third person singular-এও -s বসে না — “that he goes” ভুল, “that he go” ঠিক।',
      'Subjunctive শুধু that-clause-এ চলে — মূল বাক্যের verb-এ নয়।',
      'Demand, suggest, propose, insist, essential, important — এই শব্দগুলো দেখলেই subjunctive ভাবো।',
    ],
  },
  'Identifying the missing word in a sentence': {
    ruleBn:
      'এখানে বাক্যে একটি শব্দ বাদ পড়েছে — কোন শব্দটি বসালে বাক্যটি সম্পূর্ণ ও শুদ্ধ হয়, সেটা খুঁজতে হয়। বাক্যের গঠন দেখো: subject, verb, object, article, preposition — কোন জায়গাটি ফাঁকা, সেটাই বলে দেয় কোন ধরনের শব্দ দরকার।',
    ruleEn:
      'A word is missing from the sentence — find the word that makes it complete and correct. Look at the structure: subject, verb, object, article, preposition. The empty slot tells you what kind of word is needed.',
    examples: [
      { sentence: 'He is ___ honest man. → an', bengali: 'Honest-এর আগে an দরকার — vowel sound।' },
      { sentence: 'She goes to school ___ bus. → by', bengali: 'যানবাহনে by বসে — by bus।' },
      { sentence: 'The book is ___ the table. → on', bengali: 'উপরে থাকলে on — স্থান বোঝায়।' },
    ],
    traps: [
      'শুধু অর্থ দেখো না — গঠনও দেখো: article, preposition না auxiliary — কোনটি ফাঁকা?',
      'দুটি অপশনই অর্থে বসতে পারে — বাক্যের বাকি অংশ (যেমন bus-এর আগে by) সিদ্ধান্ত দেয়।',
      'বাক্যটি জোরে পড়ে দেখো — কানেই ধরা পড়ে কোথায় শব্দটি নেই।',
    ],
  },
  'Inversion of Verb': {
    ruleBn:
      'Inversion মানে স্বাভাবিক word order (subject + verb) উল্টে যাওয়া: auxiliary verb subject-এর আগে বসে। Negative adverb দিয়ে বাক্য শুরু হলে (Never, Hardly, Seldom, Not only, No sooner) inversion হয়: Never have I seen such a sight। প্রশ্নেও inversion হয়, তবে সেটা আলাদা নিয়ম।',
    ruleEn:
      'Inversion means reversing the normal order (subject + verb) so the auxiliary comes before the subject. It happens when a sentence starts with a negative adverb (Never, Hardly, Seldom, Not only, No sooner): Never have I seen such a sight. Questions invert too, but that is a separate rule.',
    examples: [
      { sentence: 'Never have I seen such a beautiful place.', bengali: 'Never দিয়ে শুরু — have subject-এর আগে।' },
      { sentence: 'Hardly had he left when it started raining.', bengali: 'Hardly দিয়ে শুরু — had আগে, had-এর পর past participle।' },
      { sentence: 'Not only did he come, but he also stayed.', bengali: 'Not only দিয়ে শুরু — did আগে।' },
    ],
    traps: [
      'Negative adverb বাক্যের মাঝে থাকলে inversion হয় না — শুরুতে থাকলেই হয়।',
      'No sooner-এর পর had + past participle, আর than দিয়ে দ্বিতীয় অংশ: No sooner had he left than it rained।',
      'Seldom, rarely, scarcely, barely — এগুলো দিয়েও inversion হয়, শুধু never দিয়ে নয়।',
    ],
  },
  'Latin Adjectives': {
    ruleBn:
      'Latin adjective হলো Latin থেকে আসা বিশেষণ, যেগুলোর comparative ও superlative ইংরেজি নিয়মে (-er/-est) হয় না। যেমন: senior, junior, superior, inferior, prior, anterior — এদের পর than নয়, to বসে: senior to me (not senior than me)।',
    ruleEn:
      'Latin adjectives come from Latin and do not take English comparatives (-er/-est). Senior, junior, superior, inferior, prior and anterior take to, not than: senior to me, not senior than me.',
    examples: [
      { sentence: 'He is senior to me.', bengali: 'Senior-এর পর to — than নয়।' },
      { sentence: 'This is superior to that one.', bengali: 'Superior-এর পরও to।' },
      { sentence: 'He joined the office prior to me.', bengali: 'Prior-এর পরও to।' },
    ],
    traps: [
      'Latin adjective-এর পর than বসিও না — to-ই সঠিক।',
      'More superior / most senior — এমন double comparative ভুল, শব্দটিতেই comparative অর্থ আছে।',
      'তালিকাটি মুখস্থ রাখো: senior, junior, superior, inferior, prior, anterior, posterior।',
    ],
  },
  'Identification of Tense': {
    ruleBn:
      'Tense চিনতে হলে verb-এর রূপ আর সময়সূচক শব্দ (yesterday, now, every day, since, already) দেখো। Present simple: go/goes; present continuous: is going; present perfect: has gone; past simple: went; past perfect: had gone; future: will go। সময়ের শব্দটিই tense বলে দেয়।',
    ruleEn:
      'To identify the tense, look at the verb form and the time words (yesterday, now, every day, since, already). Present simple: go/goes; present continuous: is going; present perfect: has gone; past simple: went; past perfect: had gone; future: will go. The time word gives the tense away.',
    examples: [
      { sentence: 'She has finished the work. (present perfect — has + past participle)', bengali: 'Has + past participle — present perfect।' },
      { sentence: 'They were playing when I arrived. (past continuous)', bengali: 'Was/were + -ing — past continuous।' },
      { sentence: 'He will come tomorrow. (future simple)', bengali: 'Will + verb — future।' },
    ],
    traps: [
      'Have/has + past participle মানেই present perfect — had + past participle হলে past perfect।',
      'সময়ের শব্দ দেখো: yesterday/ago মানেই past, since/for মানেই perfect।',
      'Be + -ing মানেই continuous — tense ঠিক করতে be-verb-এর রূপ দেখো (is/was/will be)।',
    ],
  },
  'Sequence of Tense': {
    ruleBn:
      'Sequence of tense মানে principal clause-এর tense অনুযায়ী subordinate clause-এর tense ঠিক রাখা। Principal clause past হলে subordinate clause-ও past-এ যায়: He said that he was ill (not is ill)। Principal clause present/future হলে subordinate clause যেকোনো tense-এ থাকতে পারে।',
    ruleEn:
      'Sequence of tense means matching the subordinate clause to the principal clause. If the principal clause is past, the subordinate clause shifts to past: He said that he was ill (not is ill). If the principal clause is present or future, the subordinate clause may be in any tense.',
    examples: [
      { sentence: 'He said that he was busy.', bengali: 'Said (past) — তাই was, is নয়।' },
      { sentence: 'I know that he is honest.', bengali: 'Know (present) — তাই is থাকতে পারে।' },
      { sentence: 'She will tell you that she has finished.', bengali: 'Will tell (future) — তাই has finished থাকতে পারে।' },
    ],
    traps: [
      'Principal clause past হলে subordinate-এ present বসিও না — was/were/had-এ নাও।',
      'Universal truth-এর tense বদলায় না: He said that the sun rises in the east।',
      'Reported speech-এর নিয়ম আর sequence of tense — একই নীতি, আলাদা নাম নয়।',
    ],
  },
  'Dangling Modifier': {
    ruleBn:
      'Dangling modifier মানে বাক্যের শুরুর -ing/-ed অংশটির সঙ্গে বাক্যের subject-এর মিল নেই — modifier-টি যাকে বোঝাচ্ছে, সে subject-এ নেই। “Walking in the garden, a snake bit me” ভুল — কারণ সাপটি হাঁটছিল না, আমিই হাঁটছিলাম। সঠিক: “Walking in the garden, I saw a snake.”',
    ruleEn:
      'A dangling modifier is an opening -ing/-ed phrase whose subject does not match the sentence subject. “Walking in the garden, a snake bit me” is wrong — the snake was not walking, I was. Correct: “Walking in the garden, I saw a snake.”',
    examples: [
      { sentence: 'Walking in the garden, I saw a snake.', bengali: 'Walking-এর subject I — বাক্যের subject-ও I, মিল আছে।' },
      { sentence: 'Being tired, he went to bed early.', bengali: 'Being tired-এর subject he — মিল আছে।' },
      { sentence: 'To pass the exam, you must study hard.', bengali: 'To pass-এর subject you — মিল আছে।' },
    ],
    traps: [
      'শুরুর -ing অংশটির subject খুঁজো — সেটাই বাক্যের subject হতে হবে।',
      '“Walking in the garden, a snake bit me” — এখানে subject বদলে গেছে, তাই ভুল।',
      'Modifier-টি বাক্যের শেষে বসালেও একই নিয়ম — subject-এর সঙ্গে মিল থাকতে হবে।',
    ],
  },
  Redundancy: {
    ruleBn:
      'Redundancy মানে একই অর্থ দুবার বলা — অপ্রয়োজনীয় শব্দ বাদ দিতে হয়। যেমন: return back (return-এই ফেরা বোঝায়), repeat again (repeat-এই আবার বোঝায়), free gift (gift মানেই বিনামূল্যে)। পরীক্ষায় অপ্রয়োজনীয় শব্দটিকে চিহ্নিত করতে হয়।',
    ruleEn:
      'Redundancy means saying the same meaning twice — drop the unnecessary word. Return back (return already means go back), repeat again (repeat already means again), free gift (a gift is already free). Exams ask you to spot the unnecessary word.',
    examples: [
      { sentence: 'Please return the book. (not “return back”)', bengali: 'Return-এই ফেরা বোঝায় — back অপ্রয়োজনীয়।' },
      { sentence: 'He repeated the question. (not “repeated again”)', bengali: 'Repeat-এই আবার বোঝায়।' },
      { sentence: 'This is a gift for you. (not “a free gift”)', bengali: 'Gift মানেই বিনামূল্যে।' },
    ],
    traps: [
      'দুটি শব্দের অর্থ এক হলে একটিই রাখো — দুটোই রাখলে redundancy।',
      'সাধারণ ভুলগুলো মুখস্থ রাখো: return back, repeat again, free gift, advance planning, past history।',
      'Emphasis-এর জন্য পুনরাবৃত্তি আর redundancy এক নয় — পরীক্ষায় অপ্রয়োজনীয় শব্দটিই ভুল।',
    ],
  },
  'Tag Question': {
    ruleBn:
      'Tag question মানে বাক্যের শেষে ছোট প্রশ্ন: isn’t it?, don’t you?, will he? নিয়ম: মূল বাক্য affirmative হলে tag negative, মূল বাক্য negative হলে tag affirmative। Tag-এ মূল বাক্যের auxiliary verb আর subject-এর pronoun বসে: “He is a student, isn’t he?”',
    ruleEn:
      'A tag question is the short question at the end of a sentence: isn’t it?, don’t you?, will he? If the main sentence is affirmative, the tag is negative; if the main sentence is negative, the tag is affirmative. The tag uses the main sentence’s auxiliary verb and the subject’s pronoun: “He is a student, isn’t he?”',
    examples: [
      { sentence: 'You like tea, don’t you?', bengali: 'Affirmative বাক্য — tag negative।' },
      { sentence: 'She doesn’t know him, does she?', bengali: 'Negative বাক্য — tag affirmative।' },
      { sentence: 'Let’s go out, shall we?', bengali: 'Let’s-এর tag সবসময় shall we।' },
    ],
    traps: [
      'Tag-এ auxiliary ভুল হলে উত্তর ভুল — is-এর tag isn’t, does-এর tag doesn’t।',
      'Imperative-এর tag will you: “Open the door, will you?”',
      'I am-এর tag aren’t I — “I am right, aren’t I?” — amn’t I হয় না।',
    ],
  },
  'Pinpoint error': {
    ruleBn:
      'Pinpoint error-এ বাক্যের একটি অংশে ভুল আছে — কোন অংশটি ভুল, সেটা খুঁজে বের করতে হয়। ভুলটি হতে পারে subject-verb agreement, tense, article, preposition, spelling বা word order-এ। বাক্যটি অংশে অংশে ভাগ করে প্রতিটি অংশের নিয়ম মিলিয়ে দেখো।',
    ruleEn:
      'In a pinpoint-error question, one part of the sentence is wrong — find which part. The error may be in subject-verb agreement, tense, article, preposition, spelling or word order. Split the sentence into parts and check each part against its rule.',
    examples: [
      { sentence: 'Neither of the boys have come. → has (neither-এর পর singular verb)', bengali: 'ভুলটি verb-এ — has হবে।' },
      { sentence: 'He is good in English. → at (good at, in নয়)', bengali: 'ভুলটি preposition-এ — at হবে।' },
      { sentence: 'The informations are wrong. → information (uncountable, plural নয়)', bengali: 'ভুলটি noun-এ — information-এর plural হয় না।' },
    ],
    traps: [
      'প্রথমে subject-verb agreement আর tense দেখো — বেশিরভাগ ভুল এখানেই।',
      'Underlined অংশটিই ভুল নয় — ভুলটি অন্য অংশেও থাকতে পারে, পুরো বাক্য পড়ো।',
      'যে অংশটি অদ্ভুত লাগে, সেটাই ভুল — কানকে বিশ্বাস করো, তারপর নিয়ম মেলাও।',
    ],
  },
  Interjection: {
    ruleBn:
      'Interjection হলো হঠাৎ অনুভূতি প্রকাশের শব্দ: Alas! (দুঃখ), Hurrah! (আনন্দ), Oh! (বিস্ময়), Bravo! (প্রশংসা), Hush! (চুপ)। Interjection-এর পর exclamation mark (!) বসে এবং বাক্যের বাকি অংশের সঙ্গে এর কোনো grammatical সম্পর্ক থাকে না।',
    ruleEn:
      'An interjection is a word that expresses a sudden feeling: Alas! (sorrow), Hurrah! (joy), Oh! (surprise), Bravo! (praise), Hush! (silence). It takes an exclamation mark (!) and has no grammatical link to the rest of the sentence.',
    examples: [
      { sentence: 'Alas! He is dead.', bengali: 'Alas — দুঃখ প্রকাশ করে।' },
      { sentence: 'Hurrah! We have won the match.', bengali: 'Hurrah — আনন্দ প্রকাশ করে।' },
      { sentence: 'Bravo! You have done well.', bengali: 'Bravo — প্রশংসা প্রকাশ করে।' },
    ],
    traps: [
      'অনুভূতি দেখে interjection চেনো — Alas (দুঃখ) বনাম Hurrah (আনন্দ) গুলিও না।',
      'Interjection-এর পর ! বসে — full stop নয়।',
      'Interjection বাক্যের subject, verb কিছুই নয় — এটি আলাদা part of speech।',
    ],
  },
  'Parts of Speech': {
    ruleBn:
      'Parts of speech মানে শব্দের আটটি শ্রেণি: noun, pronoun, adjective, verb, adverb, preposition, conjunction, interjection। প্রতিটি শব্দের কাজ দেখে তার শ্রেণি ঠিক হয় — নাম, কাজ, বর্ণনা, সম্পর্ক না জোড়া — এটাই পরিচয়। একই শব্দ জায়গা বদলে ভিন্ন part of speech হতে পারে।',
    ruleEn:
      'The parts of speech are the eight word classes: noun, pronoun, adjective, verb, adverb, preposition, conjunction, interjection. A word’s class is decided by its job — naming, acting, describing, relating or joining. The same word can be a different part of speech in a different place.',
    examples: [
      { sentence: 'Water (noun) is essential. / Water (verb) the plants.', bengali: 'একই শব্দ — কাজ বদলে শ্রেণি বদলায়।' },
      { sentence: 'He runs fast. (fast — adverb) / He is a fast runner. (fast — adjective)', bengali: 'জায়গা দেখে শ্রেণি চেনো।' },
      { sentence: 'And, but, or — conjunction; on, in, at — preposition.', bengali: 'শ্রেণির তালিকাটি মুখস্থ রাখো।' },
    ],
    traps: [
      'শব্দের অর্থ নয়, বাক্যে তার কাজ দেখো — এটাই part of speech চেনার নিয়ম।',
      'আটটি শ্রেণির নাম ও কাজ মুখস্থ রাখো — পরীক্ষায় যেকোনো একটি আসতে পারে।',
      'Ly থাকলেই adverb নয়, আর -ing থাকলেই verb নয় — জায়গা দেখো।',
    ],
  },
};

export function getLessonTemplate(topicName: string): LessonTemplate | null {
  const topic = getLearnTopicByName(topicName);
  if (!topic) return null;
  const full = FULL_LESSONS[topicName];
  if (full) {
    return { topic: topic.topic, slug: topic.slug, ...full, full: true };
  }
  return {
    topic: topic.topic,
    slug: topic.slug,
    ruleBn: `এই টপিকের প্রশ্নগুলো ${topic.count}টি — নিয়মটি ভালোভাবে পড়ে নিচের ১০টি প্রশ্নের কুইক চেক দাও। পূর্ণাঙ্গ লেসনটি শীঘ্রই আসছে।`,
    ruleEn: `This topic has ${topic.count} questions in the bank. Read the rule, then take the 10-question quick check below. A full lesson for this topic is being prepared.`,
    examples: [],
    traps: [
      'প্রতিটি প্রশ্নের অপশনগুলো মনোযোগ দিয়ে পড়ো — পরীক্ষায় প্রায়-সঠিক অপশনই সবচেয়ে বড় ফাঁদ।',
      'ভুল উত্তরগুলো ভুল কেন, সেটা বুঝে নিলে একই ভুল আর হবে না।',
      'এই টপিকের দুর্বলতা থাকলে Practice থেকে ১০টি প্রশ্নের ড্রিল নাও।',
    ],
    full: false,
  };
}

export function getAllLessonTopics(): LearnTopic[] {
  return LEARN_TOPICS;
}
