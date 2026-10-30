'use client';

import * as React from 'react';
import { CheckCircle2, Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { TOPICS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

export default function QuestionEditorPage() {

  // Form states
  const [stem, setStem] = React.useState('Neither of the players ___ selected for the national team.');
  const [bengaliStem, setBengaliStem] = React.useState('খেলোয়াড়দের কাউকেই জাতীয় দলের জন্য নির্বাচন করা হয়নি।');
  const [optionA, setOptionA] = React.useState('were');
  const [optionB, setOptionB] = React.useState('was');
  const [optionC, setOptionC] = React.useState('are');
  const [optionD, setOptionD] = React.useState('have been');
  const [correctAnswer, setCorrectAnswer] = React.useState<'A' | 'B' | 'C' | 'D'>('B');
  const [topicId, setTopicId] = React.useState('subject-verb-agreement');
  const [difficulty, setDifficulty] = React.useState<'easy' | 'medium' | 'hard'>('medium');
  const [examTypes, setExamTypes] = React.useState<string[]>(['admission', 'job']);
  const [explanation, setExplanation] = React.useState(
    '"Neither of" is followed by a plural noun ("players"), but takes a singular verb ("was").'
  );
  const [tags, setTags] = React.useState<string[]>(['grammar', 'agreement', 'pronoun']);
  const [newTag, setNewTag] = React.useState('');
  const [savedSuccess, setSavedSuccess] = React.useState(false);

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim().toLowerCase())) {
      setTags([...tags, newTag.trim().toLowerCase()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const toggleExamType = (type: string) => {
    setExamTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 4000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild className="gap-1 text-muted-foreground">
            <Link href="/admin">
              <ArrowLeft className="h-4 w-4" />
              <span>Dashboard</span>
            </Link>
          </Button>
          <span className="text-muted-foreground">•</span>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">
            Question Authoring CMS
          </h1>
        </div>

        <Badge variant="outline" className="text-xs font-mono">
          Internal Content Engine
        </Badge>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 flex items-center gap-2 font-bold animate-in fade-in-50">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>Question successfully validated, formatted, and staged for publishing!</span>
        </div>
      )}

      {/* Main Question Editor Form (Section 25) */}
      <form onSubmit={handlePublish} className="space-y-6">
        <Card className="p-5 sm:p-7 space-y-5 bg-card border-border">
          {/* Question Stem */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Question Stem (English) *
            </label>
            <Input
              value={stem}
              onChange={(e) => setStem(e.target.value)}
              placeholder="e.g. Neither of the boys ___ present."
              required
              className="font-medium text-base h-12"
            />
          </div>

          {/* Bengali Translation */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              বাংলা অনুবাদ (ঐচ্ছিক)
            </label>
            <Input
              value={bengaliStem}
              onChange={(e) => setBengaliStem(e.target.value)}
              placeholder="প্রশ্নটির বাংলা অনুবাদ"
              className="font-serif"
            />
          </div>

          {/* Options A, B, C, D */}
          <div className="space-y-3 pt-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Multiple Choice Options (Select the correct radio button) *
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'A', value: optionA, setter: setOptionA },
                { label: 'B', value: optionB, setter: setOptionB },
                { label: 'C', value: optionC, setter: setOptionC },
                { label: 'D', value: optionD, setter: setOptionD },
              ].map((opt) => (
                <div
                  key={opt.label}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl border transition-all',
                    correctAnswer === opt.label
                      ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'border-border bg-secondary/30'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setCorrectAnswer(opt.label as 'A' | 'B' | 'C' | 'D')}
                    className={cn(
                      'h-7 w-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 transition-colors cursor-pointer',
                      correctAnswer === opt.label
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-border text-muted-foreground bg-card'
                    )}
                  >
                    {opt.label}
                  </button>
                  <Input
                    value={opt.value}
                    onChange={(e) => opt.setter(e.target.value)}
                    placeholder={`Option ${opt.label}`}
                    required
                    className="h-9 bg-card"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Metadata Grid: Topic, Difficulty, Exam Types */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Topic Classification
              </label>
              <select
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="w-full h-11 rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Difficulty Rating
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                className="w-full h-11 rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring capitalize"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Applicable Exam Categories */}
          <div className="space-y-2 pt-1">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Target Exam Categories (Multi-select)
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'admission', label: 'University Admission' },
                { id: 'job', label: 'BCS Preliminary' },
                { id: 'bank', label: 'Bank Recruitment' },
                { id: 'govt', label: 'Govt. Service' },
              ].map((exam) => {
                const isSelected = examTypes.includes(exam.id);
                return (
                  <button
                    key={exam.id}
                    type="button"
                    onClick={() => toggleExamType(exam.id)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer',
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:bg-secondary'
                    )}
                  >
                    {exam.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Explanation Textarea */}
          <div className="space-y-2 pt-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Pedagogical Explanation & Rule Reference *
            </label>
            <Textarea
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Why is this answer correct? Provide the underlying rule and context."
              rows={3}
              required
            />
          </div>

          {/* Tag Manager */}
          <div className="space-y-2 pt-1">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Tags (for Search & Recommendation)
            </label>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Type tag and press Add"
                className="h-9"
              />
              <Button type="button" onClick={handleAddTag} size="sm" variant="secondary" className="h-9">
                Add Tag
              </Button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-secondary text-secondary-foreground border border-border"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="outline" className="font-bold">
              Save Draft
            </Button>
            <Button type="submit" className="font-bold gap-1.5 bg-primary hover:bg-primary/90">
              <Save className="h-4 w-4" />
              <span>Publish Question</span>
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
