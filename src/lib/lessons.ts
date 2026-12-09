// Lesson content for Learn: one template per topic.
//
// Full lessons (rule in Bangla, 3 examples, 3 traps) are written for the
// top 12 topics. Every other topic gets the same template with a generic
// rule and traps, so all 59 topics have a usable lesson page today and
// full lessons can be added topic by topic. Examples are teaching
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
      'Translation needs the sense and natural English structure, not word-for-word order. Copying Bangla word order into English is usually wrong.',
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
