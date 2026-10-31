export type ReviewStatus = 'needs-review' | 'approved' | 'rejected';

export interface ReviewRecord {
  id: string;
  subject: string;
  subtopic: string;
  question: string;
  options: Record<'A' | 'B' | 'C' | 'D', string>;
  answer: 'A' | 'B' | 'C' | 'D' | null;
  explanation: string;
  status: ReviewStatus;
  confidence: number;
  source: {
    file: string;
    page: number;
    chapter: string;
  };
}
