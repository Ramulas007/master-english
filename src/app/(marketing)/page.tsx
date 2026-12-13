import * as React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Briefcase,
  GraduationCap,
  Landmark,
  ShieldCheck,
  BrainCircuit,
  RotateCcw,
  Target,
  Check,
  Zap,
  Layers,
  BarChart3,
  Star,
  Crown,
  Sparkles,
  ArrowRight,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { EXAM_CATALOG } from '@/lib/exam-catalog';
import { LEARN_TOPICS, LEARN_SUBJECTS, LEARN_TOTAL_QUESTIONS } from '@/lib/learn-groups';

const EXAM_ICONS = [
  GraduationCap,
  BookOpen,
  Landmark,
  Briefcase,
  Target,
  ShieldCheck,
  Layers,
];

const COMPARISON_ROWS = [
  {
    capability: 'Error Feedback',
    traditional: 'Answer letter (A/B/C/D) or brief 1-line note',
    academy: 'Plain-language explanation for every question with a verified answer',
  },
  {
    capability: 'Mistake Treatment',
    traditional: 'None; student must remember to re-read books',
    academy: 'Mistake Notebook: every miss saved and re-tested until correct',
  },
  {
    capability: 'Curriculum Sequence',
    traditional: 'Linear chapter lists without dependency checks',
    academy: '59 topics organised into 7 subjects, in exam-weight order',
  },
  {
    capability: 'Negative Marking Prep',
    traditional: 'Ignored or manually calculated with a pen',
    academy: 'Automated deduction using each track\u2019s penalty (DU \u22120.25, BCS/Bank \u22120.50)',
  },
  {
    capability: 'Vocabulary System',
    traditional: 'Unfiltered alphabetical lists (A-Z) to memorize',
    academy: 'High-yield contextual clusters with spaced retrieval flashcards',
  },
];

export default function MarketingHomePage() {
  return (
    <div className="flex flex-col bg-white text-[#181818]">
      {/* 1. HERO SECTION (Exact Talkee Centered Layout + Ambient Lime Glow + Frosted App Preview) */}
      <section className="relative overflow-hidden bg-white pt-10 sm:pt-20 pb-0 px-5 sm:px-6">
        <div className="max-w-[1000px] mx-auto text-center">
          {/* Two-Tone Display H1 */}
          <h1 className="text-[37px] sm:text-[64px] lg:text-[80px] font-normal leading-[1.08] sm:leading-[1.02] tracking-[-0.03em]">
            <span className="block text-[#181818]">Master English</span>
            <span className="block text-[#8E8E8E]">with exam precision</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-5 sm:mt-6 text-[17px] sm:text-[22px] leading-[1.5] sm:leading-[1.4] tracking-[-0.01em] text-[#181818]/80 max-w-[660px] mx-auto font-normal">
            59 topics, a mistake notebook that tracks what you actually got wrong, and negative-marked mocks for Dhaka University, BCS, and Bank exams.
          </p>

          {/* 2-Button CTA Row */}
          <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center h-[56px] px-8 rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[16px] font-semibold tracking-[-0.01em] transition-colors w-full sm:w-auto"
            >
              Start Learning Free
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center h-[56px] px-8 rounded-[16px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[16px] font-semibold tracking-[-0.01em] transition-colors w-full sm:w-auto"
            >
              View Plans &amp; Syllabus
            </Link>
          </div>

          {/* Talkee Social Proof Stars + Overlapping Lime-Ringed Exam Badges */}
          <div className="mt-8 sm:mt-10 flex flex-col items-center gap-3">
            <div className="flex items-center gap-1" aria-hidden="true">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="h-5 w-5 fill-[#BBF451] text-[#BBF451]"
                />
              ))}
            </div>
            <p className="text-[15px] sm:text-[14px] text-[#8E8E8E] leading-[1.45] sm:leading-[1.4] max-w-[320px] sm:max-w-[280px]">
              Built for Bangladesh&apos;s toughest competitive exams
            </p>
            <div className="flex items-center justify-center pt-1">
              {[
                { name: 'University of Dhaka (DU)', src: '/logos/du.png' },
                { name: 'BCS (Government of Bangladesh)', src: '/logos/bcs.png' },
                { name: 'Bangladesh Bank', src: '/logos/bank.png' },
                { name: 'University of Chittagong (CU)', src: '/logos/cu.png' },
                { name: 'University of Rajshahi (RU)', src: '/logos/ru.png' },
              ].map((inst, idx) => (
                <div
                  key={inst.name}
                  title={inst.name}
                  className={`h-13 w-13 rounded-full border-2 border-[#BBF451] bg-white p-1.5 shadow-xs flex items-center justify-center overflow-hidden ${
                    idx > 0 ? '-ml-2.5' : ''
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={inst.src}
                    alt={inst.name}
                    className="h-full w-full object-contain select-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Ambient Lime Glow + Frosted-Bezel 2-Pane Platform Preview */}
          <div className="relative mt-10 sm:mt-14">
            {/* Ambient blurred lime glow */}
            <div
              className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 h-[320px] w-[85%] rounded-full bg-[#BBF451]/45 blur-[90px]"
              aria-hidden="true"
            />

            <div className="relative rounded-t-[24px] border border-b-0 border-white bg-[#181818]/[0.07] p-2 sm:p-3 pb-0 backdrop-blur-[10px]">
              <div className="relative rounded-t-[16px] overflow-hidden bg-white shadow-sm text-left">
                {/* Live bank-data widget: real counts + one real bank question.
                    No screenshot exists of a real student's dashboard, so the
                    hero shows live data from the question bank instead of a
                    faked dashboard image. */}
                <div className="p-4 sm:p-7 space-y-4 sm:space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[12px] sm:text-[11px] font-semibold">
                      Live bank data
                    </span>
                    <span className="min-w-0 break-words text-right font-mono text-[12px] sm:text-[11px] text-[#8E8E8E] sm:text-left">
                      Real counts — not a student&apos;s dashboard
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="min-w-0 rounded-[12px] bg-[#F5F5F5] px-2 py-3.5 sm:py-3">
                      <p className="break-words text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#181818]">
                        {LEARN_TOTAL_QUESTIONS.toLocaleString()}
                      </p>
                      <p className="text-[12px] sm:text-[11px] text-[#8E8E8E]">questions</p>
                    </div>
                    <div className="min-w-0 rounded-[12px] bg-[#F5F5F5] px-2 py-3.5 sm:py-3">
                      <p className="break-words text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#181818]">
                        {LEARN_TOPICS.length}
                      </p>
                      <p className="text-[12px] sm:text-[11px] text-[#8E8E8E]">topics</p>
                    </div>
                    <div className="min-w-0 rounded-[12px] bg-[#F5F5F5] px-2 py-3.5 sm:py-3">
                      <p className="break-words text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#181818]">
                        {LEARN_SUBJECTS.length}
                      </p>
                      <p className="text-[12px] sm:text-[11px] text-[#8E8E8E]">subjects</p>
                    </div>
                  </div>

                  <div className="rounded-[16px] border border-[#E0E0E0] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 break-words font-mono text-[12px] sm:text-[11px] text-[#8E8E8E]">SYN-0218 · Synonym</span>
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[12px] sm:text-[11px] font-semibold text-[#181818]">
                        Real question
                      </span>
                    </div>
                    <p className="break-words text-[16px] font-semibold leading-snug text-[#181818]">
                      What is the synonym of the word &lsquo;defraud&rsquo;?
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[14px] sm:text-[13px]">
                      <div className="min-w-0 break-words px-3 py-2.5 sm:py-2 rounded-[10px] bg-[#F5F5F5] text-[#8E8E8E]">A. Defray</div>
                      <div className="min-w-0 px-3 py-2.5 sm:py-2 rounded-[10px] bg-[#181818] text-white font-semibold flex items-center justify-between gap-2">
                        <span>B. Cheat</span>
                        <Check className="h-3.5 w-3.5 text-[#BBF451]" />
                      </div>
                      <div className="min-w-0 break-words px-3 py-2.5 sm:py-2 rounded-[10px] bg-[#F5F5F5] text-[#8E8E8E]">C. Debunk</div>
                      <div className="min-w-0 break-words px-3 py-2.5 sm:py-2 rounded-[10px] bg-[#F5F5F5] text-[#8E8E8E]">D. Fraudulently</div>
                    </div>
                    <p className="break-words text-[14px] sm:text-[13px] leading-[1.6] sm:leading-relaxed text-[#181818]/80">
                      <span className="font-semibold text-[#181818]">Why: </span>
                      &lsquo;Cheat&rsquo;. To defraud someone is to trick them to get money — to cheat them. &lsquo;Defray&rsquo; means to pay costs, and &lsquo;Debunk&rsquo; means to show something is false.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <p className="relative z-10 px-2 sm:px-0 pt-3 text-center text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E]">
              Live data from the question bank — a real question (SYN-0218) with its explanation. Nothing here is a student&apos;s result.
            </p>
          </div>
        </div>
      </section>

      {/* 2. TARGET EXAM HUBS — EXACT TALKEE COURSES BENTO GRID */}
      <section id="courses" className="bg-white pt-16 sm:pt-28 pb-14 sm:pb-20 px-5 sm:px-6">
        <div className="max-w-[1000px] mx-auto">
          {/* Centered Header */}
          <div className="text-center space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[14px] font-normal">
              Curriculum Alignment
            </span>
            <h2 className="break-words text-[32px] sm:text-[52px] lg:text-[60px] font-semibold leading-[1.15] sm:leading-[1.12] tracking-[-0.02em]">
              <span className="block text-[#181818]">Choose the right</span>
              <span className="block text-[#8E8E8E]">exam track for your goals</span>
            </h2>
            <p className="text-[17px] sm:text-[20px] text-[#8E8E8E] max-w-[600px] mx-auto leading-[1.5] sm:leading-[1.4] tracking-[-0.01em]">
              Each exam track uses that exam&apos;s time limit, question count, and negative-marking rule.
            </p>
          </div>

          {/* Compact 2x2 Talkee Bento Frame (4 Core Exam Tracks) */}
          <div className="mt-8 sm:mt-12 rounded-[24px] bg-[#F5F5F5] p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {[
                {
                  id: 'du_admission_kha',
                  logo: '/logos/du.png',
                  badge: 'ADMISSION',
                  title: 'DU KHA Unit',
                  desc: 'Grammar (Subject-Verb, Prepositions, Voice, Narration), Textual Vocabulary, and Reading Comprehension.',
                  meta: '25 mins · 25 Qs · -0.25 penalty',
                  cta: 'Prepare for DU',
                },
                {
                  id: 'bcs_preliminary',
                  logo: '/logos/bcs.png',
                  badge: 'BCS',
                  title: 'BCS Preliminary (47th / 48th)',
                  desc: 'Parts of Speech, Idioms & Phrases, Clauses, Corrections, Synonyms, and English Literature Periods.',
                  meta: '35 mins · 35 Qs · -0.5 penalty',
                  cta: 'Prepare for BCS',
                },
                {
                  id: 'bangladesh_bank_ad',
                  logo: '/logos/bank.png',
                  badge: 'BANK',
                  title: 'Bangladesh Bank & Combined Bank',
                  desc: 'Analogy, Sentence Completion, Double Blanks, High-Frequency GRE/SAT Vocabulary, and Inference.',
                  meta: '20 mins · 25 Qs · -0.5 penalty',
                  cta: 'Prepare for Bank',
                },
                {
                  id: 'gst_integrated',
                  logo: '/logos/ru.png',
                  badge: 'GST · RU · CU',
                  title: 'GST, Rajshahi & Chittagong Univ.',
                  desc: 'Unified admission syllabus covering Contextual Vocabulary, Right Form of Verbs, Clauses & Correction.',
                  meta: '25 mins · 25 Qs · -0.25 penalty',
                  cta: 'Prepare for GST / RU / CU',
                },
              ].map((track) => (
                <div
                  key={track.id}
                  className="min-w-0 rounded-[16px] bg-white p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors hover:bg-[#FCFCFC]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-10 w-10 rounded-[12px] bg-[#F5F5F5] p-1.5 flex items-center justify-center shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={track.logo} alt={track.title} className="h-full w-full object-contain" />
                        </div>
                        <h3 className="min-w-0 break-words text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] text-[#181818] leading-snug">
                          {track.title}
                        </h3>
                      </div>
                      <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#F5F5F5] text-[#181818] text-[12px] sm:text-[11px] font-semibold">
                        {track.badge}
                      </span>
                    </div>

                    <p className="break-words text-[16px] sm:text-[15px] leading-[1.55] sm:leading-[1.5] text-[#8E8E8E]">
                      {track.desc}
                    </p>

                    <p className="break-words font-mono text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E]">
                      {track.meta}
                    </p>
                  </div>

                  <div>
                    <Link
                      href={`/signup?targetExam=${track.id}`}
                      className="inline-flex min-h-[48px] sm:min-h-0 w-full sm:w-auto items-center justify-center px-5 py-3 sm:py-2.5 rounded-[14px] bg-[#F5F5F5] hover:bg-[#BBF451] text-[#181818] text-[15px] sm:text-[14px] font-semibold transition-colors"
                    >
                      {track.cta}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS — EXACT TALKEE 01-06 VERTICAL TIMELINE + 4 STAGGERED COLOR CARDS */}
      <section id="how-it-works" className="bg-white py-14 sm:py-20 px-5 sm:px-6">
        <div className="max-w-[1200px] mx-auto">
          <div className="text-center space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#007AFF] text-white text-[14px] font-normal">
              Simple process
            </span>
            <h2 className="break-words text-[32px] sm:text-[52px] lg:text-[60px] font-semibold leading-[1.15] sm:leading-[1.12] tracking-[-0.02em]">
              <span className="text-[#181818]">How the engine</span>{' '}<span className="text-[#8E8E8E]">works</span>
            </h2>
            <p className="text-[17px] sm:text-[20px] text-[#8E8E8E] max-w-[580px] mx-auto leading-[1.5] sm:leading-[1.4] tracking-[-0.01em]">
              Competitive English exams reward deep grammatical intuition and high-speed retrieval, not superficial memorization.
            </p>
          </div>

          {/* Timeline Grid with 01-06 Vertical Guides */}
          <div className="relative mt-10 sm:mt-16 pt-2 sm:pt-10 pb-2 sm:pb-6">
            {/* Background 6-Column Monospace Guides */}
            <div
              className="pointer-events-none absolute inset-0 hidden md:grid grid-cols-6"
              aria-hidden="true"
            >
              {['01', '02', '03', '04', '05', '06'].map((num) => (
                <div
                  key={num}
                  className="border-l border-[#E0E0E0]/70 pl-3 pt-1 font-mono text-[13px] text-[#8E8E8E]"
                >
                  {num}
                </div>
              ))}
            </div>

            {/* 4 Staggered Horizontal Cards in Talkee's Exact 4 Colors */}
            <div className="relative z-10 space-y-4 sm:space-y-5">
              {/* Step 1: Soft Gray */}
              <div className="max-w-[560px] rounded-[16px] bg-[#F5F5F5] p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center gap-2.5 text-[#181818]">
                  <Layers className="h-5 w-5" />
                  <h3 className="min-w-0 break-words text-[21px] sm:text-[24px] font-semibold leading-snug sm:leading-normal tracking-[-0.02em]">
                    Work through 59 topics in order
                  </h3>
                </div>
                <p className="break-words text-[16px] leading-[1.55] sm:leading-[1.5] text-[#181818]/80">
                  Start with 59 topics organised into 7 subjects — grammar, vocabulary, prepositions, literature and more — in exam-weight order, with nothing fragmented or out of context.
                </p>
              </div>

              {/* Step 2: Vibrant Lime */}
              <div className="max-w-[560px] md:ml-[16%] rounded-[16px] bg-[#BBF451] p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center gap-2.5 text-[#181818]">
                  <RotateCcw className="h-5 w-5" />
                  <h3 className="min-w-0 break-words text-[21px] sm:text-[24px] font-semibold leading-snug sm:leading-normal tracking-[-0.02em]">
                    Quarantine every mistake
                  </h3>
                </div>
                <p className="break-words text-[16px] leading-[1.55] sm:leading-[1.5] text-[#181818]/85">
                  Every question you miss in a submitted attempt is saved to your Mistake Notebook — review the rule, answer it correctly, and it leaves your list.
                </p>
              </div>

              {/* Step 3: Vibrant Blue */}
              <div className="max-w-[560px] md:ml-[32%] rounded-[16px] bg-[#007AFF] text-white p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <Zap className="h-5 w-5" />
                  <h3 className="min-w-0 break-words text-[21px] sm:text-[24px] font-semibold leading-snug sm:leading-normal tracking-[-0.02em]">
                    Decode bilingual syntax traps
                  </h3>
                </div>
                <p className="break-words text-[16px] leading-[1.55] sm:leading-[1.5] text-white/90">
                  Clear English rules paired with precise Bengali contextual clarifications targeting subjunctive mood, inversions, and idiom pairings.
                </p>
              </div>

              {/* Step 4: Obsidian Dark */}
              <div className="max-w-[560px] md:ml-auto rounded-[16px] bg-[#181818] text-white p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-5 w-5 text-[#BBF451]" />
                  <h3 className="min-w-0 break-words text-[21px] sm:text-[24px] font-semibold leading-snug sm:leading-normal tracking-[-0.02em]">
                    Calibrate exam readiness
                  </h3>
                </div>
                <p className="break-words text-[16px] leading-[1.55] sm:leading-[1.5] text-white/80">
                  Your readiness is 70% accuracy plus 30% topic coverage across the 59 topics — shown once you have answered at least 10 questions. Nothing is invented before that.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHY MASTER ENGLISH STANDS OUT — EXACT TALKEE 2-COLUMN SPLIT FEATURE CARDS */}
      <section id="features" className="bg-[#F5F5F5] py-16 sm:py-24 px-5 sm:px-6">
        <div className="max-w-[1360px] mx-auto">
          <div className="text-center space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[14px] font-normal">
              The Learning Engine
            </span>
            <h2 className="break-words text-[32px] sm:text-[52px] lg:text-[60px] font-semibold leading-[1.15] sm:leading-[1.12] tracking-[-0.02em]">
              <span className="text-[#181818]">Why Master English</span>{' '}<span className="text-[#8E8E8E]">stands out</span>
            </h2>
            <p className="text-[17px] sm:text-[20px] text-[#8E8E8E] max-w-[620px] mx-auto leading-[1.5] sm:leading-[1.4] tracking-[-0.01em]">
              Built around real exam practice: 59 topics, timed mocks with negative marking, and a mistake notebook that tracks what you actually got wrong.
            </p>
          </div>

          <div className="mt-10 sm:mt-16 space-y-4 sm:space-y-8 lg:space-y-14 relative">
            {/* Feature Row 1: Watermark 1 + Blue DAG Card */}
            <div className="lg:sticky lg:top-[96px] z-10 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="relative overflow-hidden rounded-[16px] bg-white px-6 py-10 sm:p-14 sm:min-h-[380px] lg:min-h-[520px] flex flex-col items-center justify-center text-center">
                <span
                  className="pointer-events-none select-none absolute text-[180px] sm:text-[320px] font-semibold text-[#F5F5F5] leading-none"
                  aria-hidden="true"
                >
                  1
                </span>
                <div className="relative z-10 max-w-[440px] space-y-3">
                  <h3 className="break-words text-[24px] sm:text-[32px] font-semibold tracking-[-0.02em] leading-[1.25] sm:leading-[1.2] text-[#181818]">
                    59 topics, organised by subject
                  </h3>
                  <p className="break-words text-[16px] sm:text-[17px] leading-[1.55] sm:leading-[1.5] text-[#8E8E8E]">
                    Our curriculum organises 59 topics into 7 subjects, so you can work through them in exam-weight order — or jump straight to your weakest topic.
                  </p>
                </div>
              </div>

              <div className="rounded-[16px] bg-[#007AFF] p-5 sm:p-12 sm:min-h-[400px] lg:min-h-[520px] flex items-center justify-center overflow-hidden">
                {/* Graphic 1: Topic map illustration (sample numbers) */}
                <div className="w-full max-w-[440px] flex flex-col items-center">
                  <span className="mb-3 self-start px-2.5 py-1 rounded-full bg-white/15 text-white text-[12px] sm:text-[11px] font-semibold">
                    Sample illustration
                  </span>
                  <div className="grid grid-cols-2 gap-3 w-full">
                    <div className="min-w-0 rounded-[16px] bg-white p-4 space-y-2 shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-[#8E8E8E]">NODE 01</span>
                        <span className="h-5 w-5 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center">
                          <Check className="h-3 w-3 stroke-[2.5]" />
                        </span>
                      </div>
                      <p className="break-words text-[15px] sm:text-[14px] font-semibold text-[#181818] leading-snug">
                        Prepositional Phrases
                      </p>
                      <div className="h-1.5 w-full rounded-full bg-[#F5F5F5] overflow-hidden">
                        <div className="h-full w-[88%] rounded-full bg-[#BBF451]" />
                      </div>
                    </div>

                    <div className="min-w-0 rounded-[16px] bg-white p-4 space-y-2 shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-[#8E8E8E]">NODE 02</span>
                        <span className="h-5 w-5 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center">
                          <Check className="h-3 w-3 stroke-[2.5]" />
                        </span>
                      </div>
                      <p className="break-words text-[15px] sm:text-[14px] font-semibold text-[#181818] leading-snug">
                        Gerund &amp; Clauses
                      </p>
                      <div className="h-1.5 w-full rounded-full bg-[#F5F5F5] overflow-hidden">
                        <div className="h-full w-[82%] rounded-full bg-[#BBF451]" />
                      </div>
                    </div>
                  </div>

                  {/* Clean SVG Dependency Connectors */}
                  <svg className="w-full h-12 text-white/75" viewBox="0 0 360 48" fill="none" aria-hidden="true">
                    <path d="M90 0 C90 26, 180 18, 180 44" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
                    <path d="M270 0 C270 26, 180 18, 180 44" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
                    <circle cx="180" cy="43" r="4" fill="#BBF451" />
                  </svg>

                  <div className="w-full rounded-[18px] bg-[#181818] text-white p-5 space-y-3 shadow-xl">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#BBF451] text-[#181818] text-[12px] sm:text-[11px] font-semibold">
                        Unlocked Target
                     </span>{' '}<span className="font-mono text-[12px] text-[#BBF451]">78% Mastery</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="break-words text-[17px] font-semibold text-white">Subject-Verb Agreement</p>
                        <p className="break-words text-[13px] sm:text-[12px] text-[#8E8E8E]">সাবজেক্ট-ভার্ব একর্ড ও চুক্তি</p>
                      </div>
                      <span className="h-9 w-9 rounded-[11px] bg-white/10 text-[#BBF451] flex items-center justify-center shrink-0">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Row 2: Watermark 2 + Lime Floating Recovery & Mock Graphic */}
            <div className="lg:sticky lg:top-[96px] z-20 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="relative overflow-hidden rounded-[16px] bg-white px-6 py-10 sm:p-14 sm:min-h-[380px] lg:min-h-[520px] flex flex-col items-center justify-center text-center">
                <span
                  className="pointer-events-none select-none absolute text-[180px] sm:text-[320px] font-semibold text-[#F5F5F5] leading-none"
                  aria-hidden="true"
                >
                  2
                </span>
                <div className="relative z-10 max-w-[440px] space-y-3">
                  <h3 className="break-words text-[24px] sm:text-[32px] font-semibold tracking-[-0.02em] leading-[1.25] sm:leading-[1.2] text-[#181818]">
                    Mistake Recovery &amp; Mocks
                  </h3>
                  <p className="break-words text-[16px] sm:text-[17px] leading-[1.55] sm:leading-[1.5] text-[#8E8E8E]">
                    Reading an explanation is never enough. Every question you miss in a timed mock is saved to your Mistake Notebook — review the rule, answer it correctly, and it leaves your list.
                  </p>
                </div>
              </div>

              <div className="rounded-[16px] bg-[#BBF451] p-5 sm:p-12 sm:min-h-[400px] lg:min-h-[520px] flex items-center justify-center overflow-hidden">
                {/* Graphic 2: Layered Talkee-Style Floating Cards */}
                <div className="w-full max-w-[420px] space-y-3">
                  {/* Top Card: Timed Negative-Marked Mock Mini-Widget */}
                  <div className="rounded-[18px] bg-white p-5 space-y-3 shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full bg-[#F5F5F5] text-[#181818] text-[12px] sm:text-[11px] font-semibold">
                        DU KHA · -0.25 Penalty
                     </span>{' '}<span className="px-2.5 py-1 rounded-[8px] bg-[#181818] text-[#BBF451] font-mono text-[11px] font-semibold">
                        14:32
                      </span>
                    </div>
                    <p className="break-words text-[15px] sm:text-[14px] font-semibold text-[#181818] leading-snug">
                      Neither of the boys ____ present at the seminar yesterday.
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[13px] sm:text-[12px]">
                      <div className="min-w-0 break-words px-3 py-2.5 sm:py-2 rounded-[10px] bg-[#F5F5F5] text-[#8E8E8E]">A. were</div>
                      <div className="min-w-0 px-3 py-2.5 sm:py-2 rounded-[10px] bg-[#181818] text-white font-semibold flex items-center justify-between gap-2">
                        <span>B. was</span>
                        <Check className="h-3.5 w-3.5 text-[#BBF451]" />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Card: 3-Step Mistake Recovery */}
                  <div className="rounded-[18px] bg-[#181818] text-white p-5 space-y-3 shadow-xl ml-2 sm:ml-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-white">Mistake Recovery</span>
                      <span className="font-mono text-[11px] text-[#BBF451]">STEP 2 / 3</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { label: 'Review', state: 'done' },
                        { label: 'Re-test', state: 'active' },
                        { label: 'Clear', state: 'idle' },
                      ].map((s) => (
                        <div
                          key={s.label}
                          className={`rounded-[10px] py-2.5 sm:py-2 text-center text-[11px] sm:text-[10px] font-semibold ${
                            s.state === 'done'
                              ? 'bg-[#BBF451] text-[#181818]'
                              : s.state === 'active'
                              ? 'bg-[#007AFF] text-white'
                              : 'bg-white/10 text-white/45'
                          }`}
                        >
                          {s.label}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Row 3: Watermark 3 + Dark Floating Bilingual Card Graphic */}
            <div className="lg:sticky lg:top-[96px] z-30 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="relative overflow-hidden rounded-[16px] bg-white px-6 py-10 sm:p-14 sm:min-h-[380px] lg:min-h-[520px] flex flex-col items-center justify-center text-center">
                <span
                  className="pointer-events-none select-none absolute text-[180px] sm:text-[320px] font-semibold text-[#F5F5F5] leading-none"
                  aria-hidden="true"
                >
                  3
                </span>
                <div className="relative z-10 max-w-[440px] space-y-3">
                  <h3 className="break-words text-[24px] sm:text-[32px] font-semibold tracking-[-0.02em] leading-[1.25] sm:leading-[1.2] text-[#181818]">
                    Bilingual Diagnostics &amp; Vocabulary Hub
                  </h3>
                  <p className="break-words text-[16px] sm:text-[17px] leading-[1.55] sm:leading-[1.5] text-[#8E8E8E]">
                    Rules and high-frequency words are distilled in clear English alongside precise বাংলা অর্থ, synonyms, antonyms, and contextual exam examples.
                  </p>
                </div>
              </div>

              <div className="rounded-[16px] bg-[#181818] p-5 sm:p-12 sm:min-h-[400px] lg:min-h-[520px] flex items-center justify-center overflow-hidden">
                {/* Graphic 3: Sleek Floating Bilingual Vocabulary & Grammar Graphic */}
                <div className="w-full min-w-0 max-w-[390px] rounded-[24px] bg-white p-5 sm:p-6 space-y-4 shadow-2xl -rotate-1 hover:rotate-0 transition-transform duration-300">
                  <div className="flex items-center justify-between">
                    <span className="min-w-0 break-words px-3 py-1 rounded-full bg-[#F5F5F5] font-mono text-[12px] sm:text-[11px] text-[#8E8E8E]">
                      Adjective · /ɪˈfem.ər.əl/
                   </span>{' '}<span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#181818] text-[#BBF451] text-[12px] sm:text-[11px] font-semibold">
                      High-Yield
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="break-words text-[24px] sm:text-[26px] font-semibold tracking-[-0.025em] text-[#181818]">
                      EPHEMERAL
                    </p>
                    <p className="break-words text-[15px] font-semibold leading-relaxed sm:leading-normal text-[#007AFF]">
                      বাংলা: ক্ষণস্থায়ী, স্বল্পজীবী, অনিত্য
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-[#F5F5F5] p-3.5 space-y-2">
                    <span className="font-mono text-[10px] uppercase text-[#8E8E8E] block">
                      Synonyms &amp; Antonyms
                    </span>
                    <div className="flex flex-wrap gap-1.5 text-[13px] sm:text-[12px]">
                      <span className="break-words px-2.5 py-1.5 sm:py-1 rounded-[8px] bg-white font-medium text-[#181818]">Transient</span>
                      <span className="break-words px-2.5 py-1.5 sm:py-1 rounded-[8px] bg-white font-medium text-[#181818]">Fleeting</span>
                      <span className="break-words px-2.5 py-1.5 sm:py-1 rounded-[8px] bg-[#BBF451] font-semibold text-[#181818]">≠ Permanent</span>
                    </div>
                  </div>

                  <div className="break-words rounded-[14px] bg-[#181818] text-white p-3.5 text-[13px] sm:text-[12px] leading-relaxed">
                    <span className="text-[#BBF451] font-semibold">Exam Tip: </span>
                    DU KHA ও BCS-এ &ldquo;lasting for a very short time&rdquo; এর one-word substitution হিসেবে বারবার আসে।
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Row 4: Watermark 4 + Blue Radial & Readiness Graphic */}
            <div className="lg:sticky lg:top-[96px] z-40 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="relative overflow-hidden rounded-[16px] bg-white px-6 py-10 sm:p-14 sm:min-h-[380px] lg:min-h-[520px] flex flex-col items-center justify-center text-center">
                <span
                  className="pointer-events-none select-none absolute text-[180px] sm:text-[320px] font-semibold text-[#F5F5F5] leading-none"
                  aria-hidden="true"
                >
                  4
                </span>
                <div className="relative z-10 max-w-[440px] space-y-3">
                  <h3 className="break-words text-[24px] sm:text-[32px] font-semibold tracking-[-0.02em] leading-[1.25] sm:leading-[1.2] text-[#181818]">
                    Exam readiness from your real results
                  </h3>
                  <p className="break-words text-[16px] sm:text-[17px] leading-[1.55] sm:leading-[1.5] text-[#8E8E8E]">
                    Your readiness is 70% accuracy plus 30% topic coverage across the 59 topics — shown once you have answered at least 10 questions. No score is invented before that.
                  </p>
                </div>
              </div>

              <div className="rounded-[16px] bg-[#007AFF] p-5 sm:p-12 sm:min-h-[400px] lg:min-h-[520px] flex items-center justify-center overflow-hidden">
                {/* Graphic 4: How readiness is calculated — no invented student stats.
                    The gauge shows "no score yet" because readiness only appears
                    after 10 answered questions; the bars are the real 70/30 weights. */}
                <div className="w-full max-w-[420px] space-y-3">
                  {/* Top Widget: Readiness gauge, empty state */}
                  <div className="rounded-[18px] bg-white p-5 flex items-center justify-between gap-4 shadow-lg">
                    <div className="space-y-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#BBF451] text-[#181818] text-[12px] sm:text-[11px] font-semibold">
                        DU KHA Unit
                      </span>
                      <p className="text-[17px] font-semibold text-[#181818]">Cutoff Readiness</p>
                      <p className="break-words text-[13px] sm:text-[12px] text-[#8E8E8E]">Appears after 10 answered questions</p>
                    </div>
                    <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
                      <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                        <circle cx="32" cy="32" r="26" fill="none" stroke="#F5F5F5" strokeWidth="6" />
                      </svg>
                      <span className="absolute text-[15px] font-semibold text-[#181818]">—</span>
                    </div>
                  </div>

                  {/* Middle Widget: The readiness formula */}
                  <div className="rounded-[18px] bg-white p-5 space-y-3 shadow-lg">
                    <div className="flex items-center justify-between gap-2 text-[13px] sm:text-[12px]">
                      <span className="font-semibold text-[#181818]">How it is calculated</span>
                      <span className="font-mono text-[#8E8E8E]">70 / 30</span>
                    </div>
                    <div className="space-y-2.5">
                      <div>
                        <div className="flex justify-between gap-2 text-[13px] sm:text-[12px]">
                          <span className="font-semibold text-[#181818]">Accuracy</span>
                          <span className="font-mono text-[#8E8E8E]">70%</span>
                        </div>
                        <div className="mt-1 h-2 w-full rounded-full bg-[#F5F5F5] overflow-hidden">
                          <div className="h-full w-[70%] rounded-full bg-[#007AFF]" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between gap-2 text-[13px] sm:text-[12px]">
                          <span className="font-semibold text-[#181818]">Topic coverage</span>
                          <span className="font-mono text-[#8E8E8E]">30%</span>
                        </div>
                        <div className="mt-1 h-2 w-full rounded-full bg-[#F5F5F5] overflow-hidden">
                          <div className="h-full w-[30%] rounded-full bg-[#BBF451]" />
                        </div>
                      </div>
                    </div>
                    <p className="break-words text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E]">
                      Weights, not a student&apos;s score — your numbers fill in once you start.
                    </p>
                  </div>

                  {/* Bottom Pill Widget */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="min-w-0 rounded-[14px] bg-[#181818] text-white px-3 sm:px-4 py-3.5 sm:py-3 flex items-center justify-between gap-2">
                      <span className="text-[13px] sm:text-[12px] text-[#8E8E8E]">First score</span>
                      <span className="break-words text-right text-[15px] sm:text-[14px] font-semibold text-[#BBF451]">10 questions</span>
                    </div>
                    <div className="min-w-0 rounded-[14px] bg-[#BBF451] text-[#181818] px-3 sm:px-4 py-3.5 sm:py-3 flex items-center justify-between gap-2">
                      <span className="text-[13px] sm:text-[12px] text-[#181818]/75">In the bank</span>
                      <span className="break-words text-right text-[15px] sm:text-[14px] font-semibold">59 topics</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DARK EDITORIAL COMPARISON BLOCK (Talkee Dark Rounded-3xl Showcase Style) */}
      <section className="bg-[#F5F5F5] pb-14 sm:pb-20 px-5 sm:px-6">
        <div className="max-w-[1360px] mx-auto rounded-[24px] bg-[#181818] text-white p-5 sm:p-14 lg:p-16">
          <div className="text-center space-y-4 max-w-[700px] mx-auto">
            <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[14px] font-normal">
              Clear Differentiation
            </span>
            <h2 className="break-words text-[30px] sm:text-[48px] lg:text-[54px] font-semibold leading-[1.15] sm:leading-[1.12] tracking-[-0.02em]">
              <span className="text-white">Why students choose</span>{' '}<span className="text-[#8E8E8E]">Master English</span>
            </h2>
            <p className="text-[16px] sm:text-[18px] text-[#8E8E8E]">
              A methodical comparison against traditional guidebooks and static PDF question banks.
            </p>
          </div>

          {/* Phone: the same comparison as stacked cards — a 560px-wide
              three-column prose table cannot be read at 390px without
              sideways scrolling. Same rows, same words as the table. */}
          <div className="mt-8 space-y-3 sm:hidden">
            {COMPARISON_ROWS.map((row) => (
              <div
                key={row.capability}
                className="rounded-[16px] border border-white/10 p-5 space-y-4"
              >
                <h3 className="break-words text-[17px] font-semibold text-white">
                  {row.capability}
                </h3>
                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E]">
                    Standard Question Books
                  </p>
                  <p className="break-words text-[15px] leading-relaxed text-[#8E8E8E]">
                    {row.traditional}
                  </p>
                </div>
                <div className="space-y-1 rounded-[12px] bg-[#BBF451]/[0.07] p-3.5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#BBF451]">
                    Master English Academy
                  </p>
                  <p className="flex items-start gap-2 break-words text-[15px] font-medium leading-relaxed text-white">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#BBF451]" />
                    <span className="min-w-0 break-words">{row.academy}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 sm:mt-12 hidden overflow-x-auto rounded-[16px] border border-white/10 sm:block">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead className="bg-white/5 text-[12px] font-mono uppercase tracking-wider text-[#8E8E8E] border-b border-white/10">
                <tr>
                  <th className="p-4 sm:p-5">Preparation Capability</th>
                  <th className="p-4 sm:p-5">Standard Question Books</th>
                  <th className="p-4 sm:p-5 text-[#BBF451]">Master English Academy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.capability} className="hover:bg-white/[0.03] transition-colors">
                    <td className="p-4 sm:p-5 font-semibold text-white">
                      {row.capability}
                    </td>
                    <td className="p-4 sm:p-5 text-[#8E8E8E]">
                      {row.traditional}
                    </td>
                    <td className="p-4 sm:p-5 font-medium text-white bg-[#BBF451]/[0.07]">
                      <span className="inline-flex items-start gap-2">
                        <Check className="h-4 w-4 text-[#BBF451] shrink-0 mt-1" />
                        <span>{row.academy}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. TRANSPARENT PRICING PREVIEW — EXACT TALKEE 2-CARD WHITE + LIME PRICING */}
      <section id="pricing" className="bg-[#F5F5F5] pb-16 sm:pb-28 px-5 sm:px-6">
        <div className="max-w-[1000px] mx-auto">
          <div className="text-center space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#007AFF] text-white text-[14px] font-normal">
              Simple, Honest Access
            </span>
            <h2 className="break-words text-[32px] sm:text-[52px] lg:text-[60px] font-semibold leading-[1.15] sm:leading-[1.12] tracking-[-0.02em]">
              <span className="text-[#181818]">Transparent</span>{' '}<span className="text-[#8E8E8E]">learning passes</span>
            </h2>
            <p className="text-[17px] sm:text-[20px] text-[#8E8E8E] max-w-[560px] mx-auto leading-[1.5] sm:leading-[1.4] tracking-[-0.01em]">
              Start practicing free. Upgrade to Full Academy Access for complete question banks, unlimited mock exams, and readiness analytics.
            </p>
            <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-w-[560px] mx-auto">
              Demo period — no payments are taken yet and no plan limits are
              enforced, so everything here is free to try. See Pricing for the
              full picture.
            </p>
          </div>

          <div className="mt-10 sm:mt-14 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Free Tier (Talkee Basic White Card + Blue CTA) */}
            <div className="min-w-0 rounded-[16px] bg-white p-6 sm:p-8 flex flex-col justify-between gap-7 sm:gap-8">
              <div className="space-y-6">
                <BookOpen className="h-7 w-7 text-[#181818] stroke-[1.75]" />
                <div className="space-y-1.5">
                  <h3 className="break-words text-[32px] sm:text-[42px] font-semibold tracking-[-0.02em] leading-[1.1] text-[#181818]">
                    Free Tier
                  </h3>
                  <p className="text-[16px] text-[#181818]/80">
                    Essential diagnostic tools and fundamental grammar topics.
                  </p>
                </div>

                <div className="text-[28px] font-semibold tracking-[-0.02em] text-[#181818]">
                  ৳0 <span className="text-[16px] font-normal text-[#8E8E8E]">/ forever</span>
                </div>

                <div className="space-y-3 pt-2">
                  <p className="text-[14px] font-medium text-[#181818]">Includes:</p>
                  <ul className="space-y-3 sm:space-y-2.5 text-[15px] leading-snug sm:leading-normal text-[#181818]/85">
                    <li className="flex items-start sm:items-center gap-2.5">
                      <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#8E8E8E] shrink-0" />
                      <span className="min-w-0 break-words">Access to Foundational Concept Topics</span>
                    </li>
                    <li className="flex items-start sm:items-center gap-2.5">
                      <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#8E8E8E] shrink-0" />
                      <span className="min-w-0 break-words">10 Practice Questions per day</span>
                    </li>
                    <li className="flex items-start sm:items-center gap-2.5">
                      <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#8E8E8E] shrink-0" />
                      <span className="min-w-0 break-words">1 Full Mock Exam per track</span>
                    </li>
                    <li className="flex items-start sm:items-center gap-2.5">
                      <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#8E8E8E] shrink-0" />
                      <span className="min-w-0 break-words">Active Mistake Notebook (up to 15 items)</span>
                    </li>
                  </ul>
                </div>
              </div>

              <Link
                href="/signup"
                className="inline-flex items-center justify-center h-[56px] w-full rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[16px] font-semibold tracking-[-0.01em] transition-colors"
              >
                Get Started Free
              </Link>
            </div>

            {/* Academy Full Season Pass (Talkee Pro Lime Card + Dark CTA) */}
            <div className="min-w-0 rounded-[16px] bg-[#BBF451] p-6 sm:p-8 flex flex-col justify-between gap-7 sm:gap-8">
              <div className="space-y-6">
                <Crown className="h-7 w-7 text-[#181818] stroke-[1.75]" />
                <div className="space-y-1.5">
                  <h3 className="break-words text-[32px] sm:text-[42px] font-semibold tracking-[-0.02em] leading-[1.1] text-[#181818]">
                    Full Season Pass
                  </h3>
                  <p className="text-[16px] text-[#181818]/85">
                    Complete unrestricted access until your target exam date.
                  </p>
                </div>

                <div className="text-[28px] font-semibold tracking-[-0.02em] text-[#181818]">
                  ৳1,490 <span className="text-[16px] font-normal text-[#181818]/75">/ one-time season</span>
                </div>

                <div className="space-y-3 pt-2">
                  <p className="text-[14px] font-medium text-[#181818]">Includes:</p>
                  <ul className="space-y-3 sm:space-y-2.5 text-[15px] leading-snug sm:leading-normal text-[#181818]">
                    <li className="flex items-start sm:items-center gap-2.5">
                      <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#181818] shrink-0" />
                      <span className="min-w-0 break-words">All 59 topics &amp; full question bank</span>
                    </li>
                    <li className="flex items-start sm:items-center gap-2.5">
                      <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#181818] shrink-0" />
                      <span className="min-w-0 break-words">Unlimited Timed Mock Exams with Negative Marking</span>
                    </li>
                    <li className="flex items-start sm:items-center gap-2.5">
                      <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#181818] shrink-0" />
                      <span className="min-w-0 break-words">Mistake Notebook with re-tests</span>
                    </li>
                    <li className="flex items-start sm:items-center gap-2.5">
                      <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#181818] shrink-0" />
                      <span className="min-w-0 break-words">Readiness from your real results</span>
                    </li>
                  </ul>
                </div>
              </div>

              <Link
                href="/pricing"
                className="inline-flex items-center justify-center h-[56px] w-full rounded-[16px] bg-[#181818] hover:bg-[#2A2A2A] text-white text-[16px] font-semibold tracking-[-0.01em] transition-colors"
              >
                View All Plans &amp; Features
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
