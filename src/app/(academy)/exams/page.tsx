'use client';

import * as React from 'react';
import Link from 'next/link';
import { Clock, FileText, ArrowRight, ShieldAlert } from 'lucide-react';
import { MOCK_EXAMS } from '@/lib/mock-data';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function ExamsIndexPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Competitive Exam Center
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Prepare with competitive model tests and a separate topic-based MCQ bank. Model tests may use negative marking; MCQ-bank questions carry 1 mark per correct answer with no negative marking.
        </p>
      </div>

      <Card className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-primary/30 bg-primary/5">
        <div>
          <Badge variant="default" className="text-[10px] mb-2 font-bold">
            Master English MCQ Bank
          </Badge>
          <h2 className="text-lg font-bold text-foreground">Build a topic-based exam</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Practice from 11,211 questions across 59 topics, delivered one question at a time.
          </p>
          <p className="text-xs font-semibold text-primary mt-2">
            1 mark per correct answer · no negative marking
          </p>
        </div>
        <Button asChild className="font-bold shrink-0">
          <Link href="/exams/mcq">Browse topics</Link>
        </Button>
      </Card>

      {/* Goal Selector Cards (Section 19) */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
          Choose Your Goal
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 flex flex-col justify-between hover:border-primary/50 transition-colors bg-card">
            <div>
              <Badge variant="default" className="text-[10px] mb-2 font-bold">
                University
              </Badge>
              <h3 className="text-lg font-bold text-foreground">University Admission</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Dhaka University (Unit A/B/C), RU, CU, and GST entrance English syllabus.
              </p>
              <div className="flex gap-3 text-xs text-muted-foreground font-semibold mt-3">
                <span>12 Topics</span>
                <span>•</span>
                <span>850+ Questions</span>
              </div>
            </div>
            <Button asChild size="sm" className="mt-5 font-bold">
              <Link href="/exams/exam-admission-01">Start Admission Prep</Link>
            </Button>
          </Card>

          <Card className="p-5 flex flex-col justify-between hover:border-primary/50 transition-colors bg-card">
            <div>
              <Badge variant="secondary" className="text-[10px] mb-2 font-bold">
                Civil Service
              </Badge>
              <h3 className="text-lg font-bold text-foreground">BCS & Govt Jobs</h3>
              <p className="text-xs text-muted-foreground mt-1">
                46th/47th BCS Preliminary & non-cadre government competitive exams.
              </p>
              <div className="flex gap-3 text-xs text-muted-foreground font-semibold mt-3">
                <span>18 Topics</span>
                <span>•</span>
                <span>1,240+ Questions</span>
              </div>
            </div>
            <Button asChild size="sm" variant="outline" className="mt-5 font-bold">
              <Link href="/exams/exam-bcs-preli-01">Start BCS Prep</Link>
            </Button>
          </Card>

          <Card className="p-5 flex flex-col justify-between hover:border-primary/50 transition-colors bg-card">
            <div>
              <Badge variant="warning" className="text-[10px] mb-2 font-bold">
                Financial
              </Badge>
              <h3 className="text-lg font-bold text-foreground">Bank Recruitment</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Bangladesh Bank AD and Combined 8 Banks Officer recruitment exams.
              </p>
              <div className="flex gap-3 text-xs text-muted-foreground font-semibold mt-3">
                <span>15 Topics</span>
                <span>•</span>
                <span>980+ Questions</span>
              </div>
            </div>
            <Button asChild size="sm" variant="outline" className="mt-5 font-bold">
              <Link href="/exams/exam-bank-officer-01">Start Bank Prep</Link>
            </Button>
          </Card>
        </div>
      </div>

      {/* Live Available Mock Tests */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
          Available Full-Length Model Tests
        </h2>

        <div className="space-y-3">
          {MOCK_EXAMS.map((exam) => (
            <Card
              key={exam.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-primary/50 transition-colors"
            >
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px] uppercase font-mono">
                    {exam.category}
                  </Badge>
                  <span className="text-xs text-muted-foreground font-semibold">
                    {exam.subcategory}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-foreground">
                  {exam.title}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {exam.description}
                </p>
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-muted-foreground pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {exam.durationMinutes} Minutes
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" /> {exam.questionCount} Questions
                  </span>
                  <span className="flex items-center gap-1 text-rose-600">
                    <ShieldAlert className="h-3.5 w-3.5" /> -{exam.negativeMarkPerWrong} for wrong
                  </span>
                </div>
              </div>

              <Button asChild size="lg" className="font-bold gap-2 self-start sm:self-center">
                <Link href={`/exams/${exam.id}`}>
                  <span>Take Test Now</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
