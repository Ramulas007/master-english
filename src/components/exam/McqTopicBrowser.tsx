'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search, ArrowRight } from 'lucide-react';

interface TopicSummary {
  topic: string;
  count: number;
}

export function McqTopicBrowser({
  topics,
  total,
}: {
  topics: TopicSummary[];
  total: number;
}) {
  const [query, setQuery] = React.useState('');
  const filteredTopics = topics.filter((item) =>
    item.topic.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="w-full px-4 sm:px-6 pt-5 pb-28 sm:py-6 space-y-4 sm:space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-md:-mx-4 max-md:-mt-5 max-md:rounded-b-[32px] max-md:bg-[#0B3D2E] max-md:px-[22px] max-md:pt-6 max-md:pb-7 max-md:shadow-[0_12px_28px_rgba(11,61,46,0.22)]">
        <div className="space-y-1">
          <span className="inline-block px-3.5 sm:px-3 py-1.5 sm:py-1 rounded-full bg-[#BBF451] text-[#181818] max-md:bg-[#B8E62E] max-md:text-[#0B3D2E] max-md:font-bold text-[13px] sm:text-[12px] font-semibold">
            Master English MCQ Bank
          </span>
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818] max-md:text-white">Practice </span>
            <span className="text-[#8E8E8E] max-md:text-[#B8E62E]">by topic</span>
          </h1>
          <p className="text-[15px] sm:text-[14px] leading-relaxed text-[#8E8E8E] max-md:text-white/75">
            {total.toLocaleString()} available questions across {topics.length} topics.
          </p>
        </div>

        <Link
          href="/exams/mcq/create"
          className="inline-flex items-center justify-center gap-2 h-[52px] sm:h-[44px] px-6 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] text-white max-md:rounded-full max-md:bg-[#B8E62E] max-md:text-[#0B3D2E] max-md:font-bold text-[15px] sm:text-[14px] font-semibold transition-colors w-full sm:w-fit"
        >
          <span>Create Custom Exam</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <div className="rounded-[18px] bg-white p-2.5 sm:p-3 max-md:rounded-full max-md:p-1.5 max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <label className="relative block">
          <span className="sr-only">Search topics</span>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E8E] max-md:text-[#0B7A55]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search among 59 topics..."
            className="w-full h-[52px] sm:h-[42px] pl-10 pr-4 rounded-[12px] bg-[#F5F5F5] text-base sm:text-[14px] text-[#181818] max-md:text-[#14201B] placeholder:text-[#8E8E8E] outline-none focus:bg-white focus:ring-2 focus:ring-[#007AFF]/20 max-md:rounded-full max-md:bg-white max-md:placeholder:text-[#8A978E] max-md:focus:ring-[#0B7A55]/25"
          />
        </label>
      </div>

      <div className="grid gap-2.5 sm:gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTopics.map((item) => (
          <Link
            key={item.topic}
            href={`/exams/mcq/create?topic=${encodeURIComponent(item.topic)}`}
            className="group min-h-[64px] sm:min-h-0 rounded-[18px] bg-white p-4 sm:p-5 flex items-center justify-between gap-3 transition-transform max-md:rounded-[20px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] duration-150 hover:-translate-y-0.5"
          >
            <div className="min-w-0">
              <h2 className="text-[17px] sm:text-[16px] font-semibold leading-snug text-[#181818] max-md:text-[#14201B] group-hover:text-[#007AFF] transition-colors max-md:font-bold break-words sm:truncate">
                {item.topic}
              </h2>
            </div>
            <span className="h-9 w-9 sm:h-8 sm:w-8 rounded-[10px] bg-[#F5F5F5] group-hover:bg-[#181818] group-hover:text-[#BBF451] text-[#8E8E8E] max-md:rounded-[14px] max-md:bg-[#EFF7E4] max-md:text-[#0B7A55] flex items-center justify-center shrink-0 transition-colors">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
        {filteredTopics.length === 0 && (
          <p className="app-state-empty text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63]">No topics match your search.</p>
        )}
      </div>
    </div>
  );
}
