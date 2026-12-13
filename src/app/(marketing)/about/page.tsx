import * as React from 'react';
import Link from 'next/link';
import {
  BrainCircuit,
  RotateCcw,
  ShieldCheck,
  Target,
  ArrowRight,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="flex flex-col bg-white text-[#181818] max-md:bg-[#F7F5EF] max-md:text-[#14201B]">
      {/* 1. Centered Two-Tone Hero */}
      <section className="bg-white pt-16 sm:pt-24 pb-16 px-6 max-md:rounded-b-[32px] max-md:bg-[#0B3D2E] max-md:px-5 max-md:pt-10 max-md:pb-10">
        <div className="max-w-[920px] mx-auto text-center space-y-5">
          <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[14px]">
            Our Heritage &amp; Mission
          </span>
          <h1 className="text-[40px] sm:text-[56px] lg:text-[68px] font-normal leading-[1.06] tracking-[-0.03em] max-md:text-[34px]">
            <span className="text-[#181818] max-md:text-white">Bridging textbook rigor </span>
            <span className="text-[#8E8E8E] max-md:text-[#B8E62E]">with learning science</span>
          </h1>
          <p className="text-[18px] sm:text-[20px] text-[#8E8E8E] leading-[1.5] max-w-[660px] mx-auto max-md:text-[17px] max-md:text-white/80">
            Master English Academy transforms Bangladesh&apos;s most respected competitive English preparation into an active, adaptive, and personalized mastery engine.
          </p>
        </div>
      </section>

      {/* 2. The Problem with Traditional Prep — Talkee 2x2 Bento Grid */}
      <section className="bg-white pb-24 px-6 max-md:bg-[#F7F5EF] max-md:px-4 max-md:pt-12 max-md:pb-12">
        <div className="max-w-[1000px] mx-auto space-y-10">
          <div className="text-center space-y-3">
            <h2 className="text-[32px] sm:text-[42px] font-semibold tracking-[-0.02em] leading-[1.15]">
              <span className="text-[#181818] max-md:text-[#14201B]">The problem with </span>
              <span className="text-[#8E8E8E] max-md:text-[#5C6B63]">traditional prep</span>
            </h2>
            <p className="text-[16px] text-[#8E8E8E] max-md:text-[#5C6B63] max-w-[640px] mx-auto leading-relaxed">
              For over two decades, candidates for Dhaka University, BCS Preliminary, and Bangladesh Bank have relied on static guidebooks. Printed books have four structural limits:
            </p>
          </div>

          <div className="rounded-[24px] bg-[#F5F5F5] p-2 max-md:bg-transparent max-md:p-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {[
                {
                  num: '01',
                  title: 'Passive Consumption',
                  desc: 'Reading rules creates the illusion of competence. Under 60-second exam pressure, students revert to instinctual guessing rather than systematic deduction.',
                },
                {
                  num: '02',
                  title: 'The Mistake Blindspot',
                  desc: 'Students check answers at the back of a book and move on. Without re-testing the questions they missed, the same misconception repeats in the exam hall.',
                },
                {
                  num: '03',
                  title: 'Linear vs Hierarchical',
                  desc: 'Books are arranged sequentially by chapters, but English syntax is a web of dependencies — you cannot master Inversion without mastering Clause Structure first.',
                },
                {
                  num: '04',
                  title: 'Uncalibrated Risk',
                  desc: 'Scoring 70% in untimed practice can still fail in the exam hall because of -0.25 or -0.50 negative marking penalties and poor pacing.',
                },
              ].map((item) => (
                <div
                  key={item.num}
                  className="rounded-[16px] max-md:rounded-3xl bg-white p-7 space-y-3 max-md:p-6 app-card-shadow"
                >
                  <span className="font-mono text-[12px] text-[#8E8E8E] max-md:text-[#0B7A55]">{item.num}</span>
                  <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B]">
                    {item.title}
                  </h3>
                  <p className="text-[15px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Four Pedagogical Pillars — Talkee 4-Color Cards */}
      <section className="bg-[#F5F5F5] max-md:bg-[#F7F5EF] py-24 px-6 max-md:px-4 max-md:py-12">
        <div className="max-w-[1000px] mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-[#007AFF] max-md:bg-[#0B3D2E] text-white text-[14px]">
              Pedagogy
            </span>
            <h2 className="text-[36px] sm:text-[48px] font-semibold tracking-[-0.02em] leading-[1.12]">
              <span className="text-[#181818] max-md:text-[#14201B]">Our four </span>
              <span className="text-[#8E8E8E] max-md:text-[#5C6B63]">pedagogical pillars</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-[20px] max-md:rounded-3xl bg-white p-7 space-y-4 max-md:p-6 app-card-shadow">
              <div className="h-11 w-11 rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] text-[#007AFF] max-md:text-[#0B7A55] flex items-center justify-center max-md:rounded-2xl">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B]">
                1. Topics Organised by Subject
              </h3>
              <p className="text-[15px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed">
                Every grammar rule and vocabulary cluster is organised into 7 subjects across 59 topics, so you can work in exam-weight order or jump straight to your weakest topic.
              </p>
            </div>

            <div className="rounded-[20px] max-md:rounded-3xl bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] p-7 space-y-4 max-md:p-6 app-card-shadow">
              <div className="h-11 w-11 rounded-[14px] bg-[#181818] max-md:bg-[#0B3D2E] text-[#BBF451] max-md:text-[#B8E62E] flex items-center justify-center">
                <RotateCcw className="h-5 w-5" />
              </div>
              <h3 className="text-[22px] font-semibold tracking-[-0.02em]">
                2. Mistake Notebook with Re-tests
              </h3>
              <p className="text-[15px] text-[#181818]/80 leading-relaxed">
                Every error you make in a submitted attempt is saved to your Mistake Notebook. Review the rule, answer it correctly, and it leaves your list.
              </p>
            </div>

            <div className="rounded-[20px] max-md:rounded-3xl bg-[#007AFF] text-white p-7 space-y-4 max-md:bg-white max-md:p-6 app-card-shadow">
              <div className="h-11 w-11 rounded-[14px] bg-white text-[#007AFF] max-md:text-[#0B7A55] flex items-center justify-center max-md:rounded-2xl max-md:bg-[#F7F5EF]">
                <Target className="h-5 w-5" />
              </div>
              <h3 className="text-[22px] font-semibold tracking-[-0.02em] max-md:text-[#14201B]">
                3. Bilingual Rule Explanations
              </h3>
              <p className="text-[15px] text-white/85 leading-relaxed max-md:text-[#5C6B63]">
                Rules are explained in English and Bengali with exam examples, so the reason behind the right answer is clear.
              </p>
            </div>

            <div className="rounded-[20px] max-md:rounded-3xl bg-[#181818] max-md:bg-[#0B3D2E] text-white p-7 space-y-4 max-md:p-6 app-card-shadow">
              <div className="h-11 w-11 rounded-[14px] bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-[22px] font-semibold tracking-[-0.02em]">
                4. Exact Negative Penalty Simulation
              </h3>
              <p className="text-[15px] text-white/75 leading-relaxed">
                One-tap mocks and model tests apply the track&apos;s penalty — DU (-0.25), BCS (-0.50), Bank (-0.50). Custom topic exams carry no negative marking.
              </p>
            </div>
          </div>

          {/* Academic Integrity Dark Editorial Card */}
          <div className="rounded-[24px] bg-[#181818] max-md:bg-[#0B3D2E] text-white p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8 max-md:rounded-[32px] max-md:p-6">
            <div className="space-y-3 max-w-xl">
              <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[12px] font-semibold">
                Academic Integrity
              </span>
              <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] leading-tight">
                Built from 11,053 exam questions
              </h2>
              <p className="text-[15px] text-white/75 leading-relaxed">
                Our bank holds 11,053 exam questions across 59 topics. Most are drawn from the MASTER English book. Where the printed pages were unreadable, items were rebuilt from the surviving text or written new to match the exam pattern — including the Translation section, rebuilt and completed to 500 questions after the book&apos;s pages proved unusable. Answers are checked server-side, and every mistake you make is saved to your notebook.
              </p>
            </div>

            <div className="flex flex-col gap-3 shrink-0">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 h-[52px] px-7 rounded-[16px] bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] text-[15px] font-semibold transition-colors max-md:h-[56px] max-md:rounded-full max-md:bg-[#B8E62E] max-md:text-[#0B3D2E]"
              >
                <span>Start Practicing Free</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact?subject=institutional"
                className="inline-flex items-center justify-center h-[48px] px-7 rounded-[16px] bg-white/10 hover:bg-white/15 text-white text-[14px] font-semibold transition-colors max-md:h-[52px] max-md:rounded-full"
              >
                Institutional Licensing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
