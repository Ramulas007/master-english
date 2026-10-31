'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Users,
  HelpCircle,
  Award,
  Plus,
  CheckSquare,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboardPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Content Pipeline & CMS
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Internal content engine separating raw book material from published student items.
          </p>
        </div>

        <Button asChild className="font-bold gap-2 bg-primary">
          <Link href="/admin/questions">
            <Plus className="h-4 w-4" />
            <span>Create New Question</span>
          </Link>
        </Button>
      </div>

      {/* Metrics Row (Section 24) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center gap-2 text-muted-foreground mb-1 text-xs font-bold uppercase">
            <Users className="h-4 w-4 text-primary" />
            <span>Active Students</span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-foreground">24,821</p>
          <span className="text-[11px] text-emerald-600 font-semibold">+1,240 this month</span>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center gap-2 text-muted-foreground mb-1 text-xs font-bold uppercase">
            <HelpCircle className="h-4 w-4 text-emerald-600" />
            <span>Question Bank</span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-foreground">8,492</p>
          <span className="text-[11px] text-muted-foreground">Across 28 topics</span>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center gap-2 text-muted-foreground mb-1 text-xs font-bold uppercase">
            <Award className="h-4 w-4 text-amber-500" />
            <span>Mock Tests</span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-foreground">127</p>
          <span className="text-[11px] text-muted-foreground">Admission & BCS</span>
        </Card>

        <Card className="p-4 sm:p-5 border-amber-300 dark:border-amber-800 bg-amber-50/20">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 mb-1 text-xs font-bold uppercase">
            <CheckSquare className="h-4 w-4" />
            <span>Review Queue</span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-amber-700 dark:text-amber-400">24</p>
          <span className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold">Awaiting human review</span>
        </Card>
      </div>

      {/* Content Review Queue (Section 24) */}
      <Card id="review">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-amber-500" />
              <span>Pending Content Review Queue</span>
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              OCR-extracted questions verified against syllabus before publishing to CDN.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild className="text-xs font-bold">
            <Link href="/admin/review">Open review workspace</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            {
              id: 'rev-01',
              stem: 'One of the following sentences is correct:',
              source: 'Master English Ch. 4 (OCR Raw)',
              difficulty: 'Medium',
              topic: 'Subject-Verb Agreement',
              date: '2 hours ago',
            },
            {
              id: 'rev-02',
              stem: 'He has no control ___ his sons.',
              source: '44th BCS Question Bank',
              difficulty: 'Easy',
              topic: 'Appropriate Prepositions',
              date: '5 hours ago',
            },
            {
              id: 'rev-03',
              stem: 'The word "LUCID" is most similar in meaning to:',
              source: 'Dhaka University Unit B 2023',
              difficulty: 'Hard',
              topic: 'Synonyms & Antonyms',
              date: 'Yesterday',
            },
          ].map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">{item.stem}</p>
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="text-[10px]">
                    {item.topic}
                  </Badge>
                  <span>{item.source}</span>
                  <span>•</span>
                  <span>{item.date}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <Button size="sm" variant="outline" className="text-xs h-8">
                  Edit
                </Button>
                <Button size="sm" variant="default" className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700">
                  Approve & Publish
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
