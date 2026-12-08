'use client';

import * as React from 'react';
import Link from 'next/link';
import { Check, Save, ArrowLeft, Plus } from 'lucide-react';
import { TOPICS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

export default function QuestionEditorPage() {
  const [stem, setStem] = React.useState(
    'Neither of the players ___ selected for the national team.'
  );
  const [bengaliStem, setBengaliStem] = React.useState(
    'খেলোয়াড়দের কাউকেই জাতীয় দলের জন্য নির্বাচন করা হয়নি।'
  );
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
    <div className="w-full space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#8E8E8E] hover:text-[#181818] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to CMS Dashboard</span>
          </Link>
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Question </span>
            <span className="text-[#8E8E8E]">Authoring CMS</span>
          </h1>
        </div>

        <span className="px-3 py-1 rounded-full bg-white text-[#181818] font-mono text-[11px] font-semibold w-fit">
          Internal Content Engine
        </span>
      </div>

      {savedSuccess && (
        <div className="rounded-[14px] bg-[#BBF451] text-[#181818] px-5 py-3.5 flex items-center gap-2.5 text-[14px] font-semibold animate-in">
          <span className="h-6 w-6 rounded-full bg-[#181818] text-[#BBF451] flex items-center justify-center shrink-0">
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
          </span>
          <span>Question successfully validated, formatted, and staged for publishing.</span>
        </div>
      )}

      {/* 2-Column Bento Form */}
      <form onSubmit={handlePublish} className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Core Question & Options */}
        <div className="xl:col-span-8 rounded-[20px] bg-white p-6 sm:p-7 space-y-5">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[#181818]">
              Question Stem (English)
            </label>
            <input
              value={stem}
              onChange={(e) => setStem(e.target.value)}
              placeholder="e.g. Neither of the boys ___ present."
              required
              className="w-full h-[48px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] font-medium text-[#181818] outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[#181818]">
              বাংলা অনুবাদ (ঐচ্ছিক)
            </label>
            <input
              value={bengaliStem}
              onChange={(e) => setBengaliStem(e.target.value)}
              placeholder="প্রশ্নটির বাংলা অনুবাদ"
              className="w-full h-[46px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[14px] text-[#181818] outline-none transition-colors"
            />
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <label className="block text-[13px] font-semibold text-[#181818]">
                Multiple Choice Options
              </label>
              <span className="text-[12px] text-[#8E8E8E]">Click letter to mark correct</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'A', value: optionA, setter: setOptionA },
                { label: 'B', value: optionB, setter: setOptionB },
                { label: 'C', value: optionC, setter: setOptionC },
                { label: 'D', value: optionD, setter: setOptionD },
              ].map((opt) => {
                const isCorrect = correctAnswer === opt.label;
                return (
                  <div
                    key={opt.label}
                    className={cn(
                      'flex items-center gap-2.5 p-2.5 rounded-[14px] transition-colors',
                      isCorrect ? 'bg-[#BBF451]' : 'bg-[#F5F5F5]'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setCorrectAnswer(opt.label as 'A' | 'B' | 'C' | 'D')}
                      className={cn(
                        'h-9 w-9 rounded-[10px] flex items-center justify-center text-[13px] font-semibold shrink-0 transition-colors cursor-pointer',
                        isCorrect
                          ? 'bg-[#181818] text-[#BBF451]'
                          : 'bg-white text-[#181818] hover:bg-[#181818] hover:text-white'
                      )}
                    >
                      {opt.label}
                    </button>
                    <input
                      value={opt.value}
                      onChange={(e) => opt.setter(e.target.value)}
                      placeholder={`Option ${opt.label}`}
                      required
                      className="w-full h-9 px-3 rounded-[10px] bg-white text-[14px] text-[#181818] outline-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <label className="block text-[13px] font-semibold text-[#181818]">
              Pedagogical Explanation &amp; Rule Reference
            </label>
            <textarea
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Explain the underlying rule and why distractors are tempting."
              rows={4}
              required
              className="w-full p-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[14px] text-[#181818] outline-none transition-colors resize-none"
            />
          </div>
        </div>

        {/* Right: Metadata, Tags & Publish */}
        <div className="xl:col-span-4 rounded-[20px] bg-white p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[#181818]">
              Topic Classification
            </label>
            <select
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
              className="w-full h-[46px] px-3.5 rounded-[12px] bg-[#F5F5F5] text-[14px] font-medium text-[#181818] outline-none"
            >
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[#181818]">
              Difficulty Rating
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['easy', 'medium', 'hard'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={cn(
                    'py-2.5 rounded-[10px] text-[13px] font-semibold capitalize transition-colors cursor-pointer',
                    difficulty === level
                      ? 'bg-[#181818] text-white'
                      : 'bg-[#F5F5F5] text-[#181818] hover:bg-[#EAEAEA]'
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[13px] font-semibold text-[#181818]">
              Target Exam Categories
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'admission', label: 'Admission' },
                { id: 'job', label: 'BCS Preli' },
                { id: 'bank', label: 'Bank' },
                { id: 'govt', label: 'Govt. Job' },
              ].map((exam) => {
                const isSelected = examTypes.includes(exam.id);
                return (
                  <button
                    key={exam.id}
                    type="button"
                    onClick={() => toggleExamType(exam.id)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer',
                      isSelected
                        ? 'bg-[#BBF451] text-[#181818]'
                        : 'bg-[#F5F5F5] text-[#8E8E8E] hover:text-[#181818]'
                    )}
                  >
                    {exam.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[13px] font-semibold text-[#181818]">
              Search Tags
            </label>
            <div className="flex gap-2">
              <input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add tag..."
                className="flex-1 h-[40px] px-3 rounded-[10px] bg-[#F5F5F5] text-[13px] text-[#181818] outline-none"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="h-[40px] w-[40px] rounded-[10px] bg-[#181818] text-[#BBF451] flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Add tag"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F5F5] text-[12px] font-medium text-[#181818]"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-[#8E8E8E] hover:text-rose-600 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E0E0E0]/70 space-y-2.5">
            <button
              type="submit"
              className="w-full h-[48px] rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Publish Question</span>
            </button>
            <button
              type="button"
              onClick={() => setSavedSuccess(true)}
              className="w-full h-[42px] rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[13px] font-semibold transition-colors cursor-pointer"
            >
              Save Draft
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
