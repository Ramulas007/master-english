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
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[12px] font-semibold">
            Master English MCQ Bank
          </span>
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Practice </span>
            <span className="text-[#8E8E8E]">by topic</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            {total.toLocaleString()} available questions across {topics.length} topics.
          </p>
        </div>

        <Link
          href="/exams/mcq/create"
          className="inline-flex items-center justify-center gap-2 h-[44px] px-6 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[14px] font-semibold transition-colors w-fit"
        >
          <span>Create Custom Exam</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <div className="rounded-[18px] bg-white p-3">
        <label className="relative block">
          <span className="sr-only">Search topics</span>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E8E]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search among 59 topics..."
            className="w-full h-[42px] pl-10 pr-4 rounded-[12px] bg-[#F5F5F5] text-[14px] text-[#181818] placeholder:text-[#8E8E8E] outline-none focus:bg-white focus:ring-2 focus:ring-[#007AFF]/20"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTopics.map((item) => (
          <Link
            key={item.topic}
            href={`/exams/mcq/create?topic=${encodeURIComponent(item.topic)}`}
            className="group rounded-[18px] bg-white p-5 flex items-center justify-between gap-3 transition-transform duration-150 hover:-translate-y-0.5"
          >
            <div className="min-w-0">
              <h2 className="text-[16px] font-semibold text-[#181818] group-hover:text-[#007AFF] transition-colors truncate">
                {item.topic}
              </h2>
              <p className="mt-1 font-mono text-[12px] text-[#8E8E8E]">
                {item.count.toLocaleString()} questions
              </p>
            </div>
            <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] group-hover:bg-[#181818] group-hover:text-[#BBF451] text-[#8E8E8E] flex items-center justify-center shrink-0 transition-colors">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
        {filteredTopics.length === 0 && (
          <p className="text-[14px] text-[#8E8E8E]">No topics match your search.</p>
        )}
      </div>
    </div>
  );
}
