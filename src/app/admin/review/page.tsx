'use client';

import * as React from 'react';
import { CheckCircle2, ChevronLeft, FileText, Loader2, RotateCcw, Save, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ReviewRecord, ReviewStatus } from '@/lib/content-review';
import Link from 'next/link';

const SUBJECTS = ['tenses', 'voice', 'narration', 'prepositions', 'parts-of-speech', 'vocabulary', 'correction'];
const OPTIONS = ['A', 'B', 'C', 'D'] as const;

export default function ContentReviewPage() {
  const [records, setRecords] = React.useState<ReviewRecord[]>([]);
  const [selectedId, setSelectedId] = React.useState('');
  const [filter, setFilter] = React.useState<ReviewStatus | 'all'>('needs-review');
  const [saved, setSaved] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const loadRecords = React.useCallback(async (nextPage: number, status: ReviewStatus | 'all') => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/review?page=${nextPage}&pageSize=25&status=${status}`);
      if (!response.ok) throw new Error('Unable to load the review queue.');
      const payload = (await response.json()) as {
        records: ReviewRecord[];
        total: number;
        totalPages: number;
      };
      setRecords(payload.records);
      setTotal(payload.total);
      setTotalPages(payload.totalPages);
      setSelectedId(payload.records[0]?.id || '');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load the review queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRecords(page, filter);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [filter, loadRecords, page]);

  const selected = records.find((record) => record.id === selectedId) || records[0];

  const updateSelected = (updates: Partial<ReviewRecord>) => {
    if (!selected) return;
    setRecords((current) =>
      current.map((record) =>
        record.id === selected.id
          ? { ...record, ...updates, source: { ...record.source, ...(updates.source || {}) } }
          : record
      )
    );
    setSaved(false);
  };

  const updateOption = (label: (typeof OPTIONS)[number], value: string) => {
    if (!selected) return;
    updateSelected({ options: { ...selected.options, [label]: value } });
  };

  const setStatus = (status: ReviewStatus) => updateSelected({ status });

  const handleSave = () => {
    if (!selected) return;
    void (async () => {
      const response = await fetch('/api/admin/review', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selected),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error || 'Unable to save this review record.');
        return;
      }
      const payload = (await response.json()) as { record: ReviewRecord };
      setRecords((current) => current.map((record) => record.id === payload.record.id ? payload.record : record));
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    })();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5 pb-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/admin" className="hover:text-foreground">Dashboard</Link>
            <span>/</span>
            <span>Review Queue</span>
          </div>
          <h1 className="mt-1 text-2xl font-black tracking-tight">OCR Content Review</h1>
          <p className="mt-1 text-sm text-muted-foreground">Verify the question before it becomes available to students.</p>
        </div>
        <Button onClick={handleSave} disabled={!selected || loading} className="gap-2 font-bold">
          <Save className="h-4 w-4" />
          Save Review State
        </Button>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4" /> Review state saved to the content repository.
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm font-semibold text-rose-800 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card className="h-fit overflow-hidden">
          <div className="border-b border-border p-3">
            <label htmlFor="review-filter" className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Queue filter</label>
            <select
              id="review-filter"
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value as ReviewStatus | 'all');
                setPage(1);
              }}
              className="mt-2 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground"
            >
              <option value="needs-review">Needs review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="all">All records</option>
            </select>
          </div>
          <div className="max-h-[65vh] overflow-y-auto p-2">
            {loading ? (
              <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading queue...</div>
            ) : records.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">No records in this queue.</p>
            ) : records.map((record) => (
              <button
                key={record.id}
                type="button"
                onClick={() => setSelectedId(record.id)}
                className={`mb-1 w-full rounded-xl p-3 text-left transition-colors ${record.id === selected?.id ? 'bg-primary/10 text-primary' : 'hover:bg-secondary'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase">{record.subject}</span>
                  <Badge variant={record.status === 'approved' ? 'success' : record.status === 'rejected' ? 'destructive' : 'warning'} className="text-[9px]">
                    {record.status}
                  </Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-foreground">{record.question}</p>
                <span className="mt-1 block text-[10px] text-muted-foreground">Page {record.source.page}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-border p-3 text-xs text-muted-foreground">
            <span>{total.toLocaleString()} records</span>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)}>Prev</Button>
              <span>{page}/{totalPages}</span>
              <Button size="sm" variant="outline" disabled={page >= totalPages || loading} onClick={() => setPage((current) => current + 1)}>Next</Button>
            </div>
          </div>
        </Card>

        {selected ? (
          <Card className="p-4 sm:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{selected.status}</Badge>
                  <span className="text-xs text-muted-foreground">Confidence {Math.round(selected.confidence * 100)}%</span>
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <FileText className="h-3.5 w-3.5" /> {selected.source.file} · page {selected.source.page} · {selected.source.chapter}
                </p>
              </div>
              <a href={`file://${selected.source.file}`} className="text-xs font-semibold text-primary hover:underline" title="Source path is retained in the record">
                Source reference
              </a>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="review-question" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Question</label>
                <Textarea id="review-question" value={selected.question} onChange={(event) => updateSelected({ question: event.target.value })} className="min-h-24" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {OPTIONS.map((label) => (
                  <div key={label} className="space-y-2">
                    <label htmlFor={`review-option-${label}`} className="text-xs font-bold text-muted-foreground">Option {label}</label>
                    <Input id={`review-option-${label}`} value={selected.options[label]} onChange={(event) => updateOption(label, event.target.value)} />
                  </div>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-2">
                  <label htmlFor="review-subject" className="text-xs font-bold text-muted-foreground">Subject</label>
                  <select id="review-subject" value={selected.subject} onChange={(event) => updateSelected({ subject: event.target.value })} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground">
                    {SUBJECTS.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="review-subtopic" className="text-xs font-bold text-muted-foreground">Subtopic</label>
                  <Input id="review-subtopic" value={selected.subtopic} onChange={(event) => updateSelected({ subtopic: event.target.value })} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="review-answer" className="text-xs font-bold text-muted-foreground">Answer</label>
                  <select id="review-answer" value={selected.answer || ''} onChange={(event) => updateSelected({ answer: (event.target.value || null) as ReviewRecord['answer'] })} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground">
                    <option value="">Not verified</option>
                    {OPTIONS.map((label) => <option key={label} value={label}>{label}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="review-explanation" className="text-xs font-bold text-muted-foreground">Explanation</label>
                <Textarea id="review-explanation" value={selected.explanation} onChange={(event) => updateSelected({ explanation: event.target.value })} placeholder="Add the verified rule or explanation before approval." />
              </div>

              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                <Button variant="success" onClick={() => setStatus('approved')} className="gap-2">
                  <CheckCircle2 className="h-4 w-4" /> Approve
                </Button>
                <Button variant="destructive" onClick={() => setStatus('rejected')} className="gap-2">
                  <XCircle className="h-4 w-4" /> Reject
                </Button>
                <Button variant="outline" onClick={() => setStatus('needs-review')} className="gap-2">
                  <RotateCcw className="h-4 w-4" /> Return to review
                </Button>
                <Button variant="ghost" asChild className="ml-auto gap-2">
                  <Link href="/admin"><ChevronLeft className="h-4 w-4" /> Admin dashboard</Link>
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="flex min-h-64 items-center justify-center p-6 text-sm text-muted-foreground">Select a record to review.</Card>
        )}
      </div>
    </div>
  );
}
