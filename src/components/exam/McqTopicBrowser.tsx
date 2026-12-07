'use client';

import * as React from 'react';
import Link from 'next/link';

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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Master English question bank</p>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1">Practice by topic</h1>
          <p className="text-sm text-muted-foreground mt-2">
            {total.toLocaleString()} available questions across {topics.length} topics.
          </p>
        </div>
        <Link
          href="/exams/mcq/create"
          className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:opacity-90"
        >
          Create an exam
        </Link>
      </header>

      <label className="block max-w-md">
        <span className="sr-only">Search topics</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search topics"
          className="w-full rounded-xl border border-input bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTopics.map((item) => (
          <Link
            key={item.topic}
            href={`/exams/mcq/create?topic=${encodeURIComponent(item.topic)}`}
            className="rounded-2xl border border-border bg-card p-5 transition hover:border-primary/50 hover:shadow-sm"
          >
            <h2 className="font-bold">{item.topic}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {item.count.toLocaleString()} questions
            </p>
          </Link>
        ))}
        {filteredTopics.length === 0 && (
          <p className="text-sm text-muted-foreground">No topics match your search.</p>
        )}
      </div>
    </div>
  );
}
