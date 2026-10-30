import { ExamCatalogItem } from './types';

export const EXAM_CATALOG: ExamCatalogItem[] = [
  {
    id: 'du_admission_kha',
    name: 'Dhaka University (KHA / Arts & Social Science)',
    shortName: 'DU KHA Unit',
    organization: 'University of Dhaka',
    category: 'admission',
    negativeMarking: 0.25,
    marksPerQuestion: 1.0,
    durationMinutes: 25,
    totalQuestions: 25,
    units: ['Unit B', 'Arts', 'Law', 'Social Science'],
    syllabusDescription: 'Grammar (Subject-Verb, Prepositions, Voice, Narration), Vocabulary (Synonyms, Antonyms, Idioms), and Reading Comprehension.',
    readinessWeights: {
      knowledge: 0.30,
      retention: 0.20,
      speed: 0.20,
      accuracy: 0.15,
      riskControl: 0.15,
    },
    isActive: true,
  },
  {
    id: 'du_admission_ka',
    name: 'Dhaka University (KA / Science Faculty)',
    shortName: 'DU KA Unit',
    organization: 'University of Dhaka',
    category: 'admission',
    negativeMarking: 0.25,
    marksPerQuestion: 1.0,
    durationMinutes: 15,
    totalQuestions: 15,
    units: ['Unit A', 'Science Faculty'],
    syllabusDescription: 'Structural English, Appropriate Prepositions, Error Identification, and Textual Vocabulary.',
    readinessWeights: {
      knowledge: 0.35,
      retention: 0.20,
      speed: 0.15,
      accuracy: 0.15,
      riskControl: 0.15,
    },
    isActive: true,
  },
  {
    id: 'bcs_preliminary',
    name: 'BCS Preliminary Examination (47th / 48th BCS)',
    shortName: 'BCS Preliminary',
    organization: 'Bangladesh Public Service Commission (BPSC)',
    category: 'bcs',
    negativeMarking: 0.50,
    marksPerQuestion: 1.0,
    durationMinutes: 35,
    totalQuestions: 35,
    units: ['Language (20)', 'Literature (15)'],
    syllabusDescription: 'Parts of Speech, Idioms & Phrases, Clauses, Corrections, Words/Synonyms, and English Literature Periods.',
    readinessWeights: {
      knowledge: 0.30,
      retention: 0.25,
      speed: 0.15,
      accuracy: 0.15,
      riskControl: 0.15,
    },
    isActive: true,
  },
  {
    id: 'bangladesh_bank_ad',
    name: 'Bangladesh Bank Assistant Director (AD) & Combined Bank',
    shortName: 'Bank Officer (AD)',
    organization: 'Bankers Selection Committee Secretariat (BSCS)',
    category: 'bank',
    negativeMarking: 0.50,
    marksPerQuestion: 1.0,
    durationMinutes: 20,
    totalQuestions: 25,
    units: ['General Banking', 'Cash Officer', 'AD'],
    syllabusDescription: 'Analogy, Sentence Completion, Double Blanks, High-Frequency GRE/SAT Vocabulary, and Reading Inference.',
    readinessWeights: {
      knowledge: 0.25,
      retention: 0.25,
      speed: 0.25,
      accuracy: 0.15,
      riskControl: 0.10,
    },
    isActive: true,
  },
  {
    id: 'gst_integrated',
    name: 'GST Cluster General & Science Universities Admission',
    shortName: 'GST Integrated',
    organization: 'GST Cluster Admission Committee',
    category: 'admission',
    negativeMarking: 0.25,
    marksPerQuestion: 1.0,
    durationMinutes: 20,
    totalQuestions: 20,
    units: ['Unit A', 'Unit B', 'Unit C'],
    syllabusDescription: 'Textual English, Contextual Vocabulary, Right Form of Verbs, and Correction.',
    readinessWeights: {
      knowledge: 0.30,
      retention: 0.20,
      speed: 0.20,
      accuracy: 0.15,
      riskControl: 0.15,
    },
    isActive: true,
  },
  {
    id: 'ru_admission',
    name: 'Rajshahi University Admission (Unit A / B)',
    shortName: 'RU Admission',
    organization: 'University of Rajshahi',
    category: 'admission',
    negativeMarking: 0.25,
    marksPerQuestion: 1.25,
    durationMinutes: 25,
    totalQuestions: 25,
    units: ['Unit A', 'Unit B'],
    syllabusDescription: 'Grammar Fundamentals, Vocabulary, Transformation of Sentences, and Voice.',
    readinessWeights: {
      knowledge: 0.30,
      retention: 0.20,
      speed: 0.20,
      accuracy: 0.15,
      riskControl: 0.15,
    },
    isActive: true,
  },
  {
    id: 'cu_admission',
    name: 'Chittagong University Admission (Unit A / B)',
    shortName: 'CU Admission',
    organization: 'University of Chittagong',
    category: 'admission',
    negativeMarking: 0.25,
    marksPerQuestion: 1.0,
    durationMinutes: 25,
    totalQuestions: 25,
    units: ['Unit A', 'Unit B'],
    syllabusDescription: 'Vocabulary, Clauses, Conditional Sentences, Inversion, and Reading.',
    readinessWeights: {
      knowledge: 0.30,
      retention: 0.20,
      speed: 0.20,
      accuracy: 0.15,
      riskControl: 0.15,
    },
    isActive: true,
  },
];

export function getExamCatalog(): ExamCatalogItem[] {
  return EXAM_CATALOG.filter((item) => item.isActive);
}

export function getExamConfig(examId: string): ExamCatalogItem {
  const found = EXAM_CATALOG.find((item) => item.id === examId);
  if (found) return found;
  // Fallback to DU KHA
  return EXAM_CATALOG[0];
}

export function getDefaultExam(): ExamCatalogItem {
  return EXAM_CATALOG[0];
}
