export type Difficulty = 'easy' | 'medium' | 'hard';

export type ExamCategory = 'admission' | 'job' | 'bank' | 'govt' | 'mock' | 'bcs';

export type ConfidenceLevel = 'sure' | 'fifty_fifty' | 'guess';

export type ErrorType = 'careless' | 'conceptual' | 'vocabulary' | 'time_pressure' | 'guessed';

export type RecoveryStage =
  | 'healthy'               // State 0: Quiescent baseline (no active recovery)
  | 'remediation_needed'   // State 1 / Stage 1: Trap identified, 3-tier review needed
  | 'isomorphic_pending'   // State 2 / Stage 2: Isomorphic question verification
  | 'spaced_gate_1'        // State 3 / Stage 3: Day +1 delayed retention check
  | 'spaced_gate_2'        // State 4 / Stage 4: Day +3..7 interleaved retention check
  | 'stage1_triggered'     // Alias for backwards compatibility
  | 'stage2_reviewed'      // Alias for backwards compatibility
  | 'stage3_isomorphic'    // Alias for backwards compatibility
  | 'stage4_spaced';       // Alias for backwards compatibility

export type ItemRiskTier = 'normal' | 'flagged_review' | 'quarantined' | 'deprecated';

export interface TieredExplanation {
  simpleBn: string;             // Tier 1: সহজ বাংলা ব্যাখ্যা
  examTipBn?: string;           // Tier 2: পরীক্ষার শর্টকাট ও ট্র্যাপ
  advancedEn?: string;          // Tier 3: বিস্তারিত ব্যাকরণ নিয়ম (Academic English)
  commonMisconception?: string; // কেন এই অপশনটি শিক্ষার্থী ভুল করে
}

export interface StructuredProvenance {
  exam: string;                 // e.g. "Dhaka University Unit A"
  year: string;                 // e.g. "2021-22"
  shift?: string;
  unit?: string;
  questionNumber?: number;
  bookSource?: string;          // "Master English"
  chapter?: string;             // "Chapter 4: Subject-Verb Agreement"
  pageNumber?: number;          // 142
  sourceConfidence?: number;    // 0-100%
  isDisputed?: boolean;
  disputeNote?: string;
}

export interface ItemMetrics {
  difficultyB: number;          // IRT b-parameter (-3.0 to +3.0)
  discriminationA: number;      // IRT a-parameter (0.5 to 2.5)
  cohortAccuracy: number;       // e.g. 64%
  totalAttempts: number;        // e.g. 4218
  medianTimeSeconds: number;    // e.g. 38s
}

export interface QuestionOption {
  id: string;
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface Question {
  id: string;
  stem: string;
  bengaliStem?: string;
  options: QuestionOption[];
  correctOptionId: string;
  explanation: string;
  bengaliExplanation?: string;
  tieredExplanation?: TieredExplanation;
  topicId: string;
  subtopic?: string;
  conceptId?: string;
  isomorphicGroupId?: string;
  difficulty: Difficulty;
  examTypes: ExamCategory[];
  tags: string[];
  ruleReferenceId?: string;
  ruleSummary?: string;
  provenance?: {
    source: string;
    year?: string;
    unit?: string;
    status?: 'draft' | 'approved' | 'published';
  };
  provenanceDetails?: StructuredProvenance;
  psychometrics?: ItemMetrics;
}

export interface ConceptExample {
  sentence: string;
  bengali?: string;
  note?: string;
}

export interface CommonMistake {
  incorrect: string;
  correct: string;
  reason: string;
}

export interface Concept {
  id: string;
  topicId: string;
  title: string;
  bengaliTitle?: string;
  rule: string;
  bengaliRule?: string;
  examples: ConceptExample[];
  commonMistakes: CommonMistake[];
}

export interface LessonSection {
  id: string;
  type: 'concept' | 'rule' | 'example' | 'quick-check' | 'summary';
  title?: string;
  content?: string;
  bengaliContent?: string;
  examples?: ConceptExample[];
  checkQuestion?: Question;
}

export interface Lesson {
  id: string;
  topicId: string;
  title: string;
  bengaliTitle?: string;
  sequence: number;
  estMinutes: number;
  sections: LessonSection[];
}

export interface Topic {
  id: string;
  slug: string;
  title: string;
  bengaliTitle: string;
  category: 'grammar' | 'vocabulary' | 'sentence' | 'reading';
  description: string;
  totalQuestions: number;
  lessonsCount: number;
  iconName?: string;
}

export interface VocabularyItem {
  id: string;
  word: string;
  ipa: string;
  partOfSpeech: string;
  meaningEn: string;
  meaningBn: string;
  synonyms: string[];
  antonyms: string[];
  exampleSentence: string;
  exampleSentenceBn?: string;
  difficulty: Difficulty;
  examTypes: ExamCategory[];
}

export interface Exam {
  id: string;
  title: string;
  category: ExamCategory;
  subcategory?: string;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  negativeMarkPerWrong: number;
  description: string;
  questionCount: number;
  questions: Question[];
}

export interface MultidimensionalReadiness {
  syllabusCoverage: number;   // 0-100% ("What fraction of the target syllabus has been attempted?")
  knowledgeDepth: number;     // 0-100% ("Latent ability θ across attempted concepts")
  knowledgeCoverage: number;  // 0-100% (Legacy alias for backwards compatibility)
  memoryRetention: number;    // 0-100% ("Will they retain attempted concepts until exam day?")
  speedPacing: number;        // 0-100% ("Can they finish within the timed budget?")
  accuracyRate: number;       // 0-100% ("Observed correct response ratio")
  riskControl: number;        // 0-100% ("Negative marking avoidance discipline")
  overallReadiness: number;   // Composite: Coverage × (w_k*Knowledge + w_r*Retention + w_s*Speed + w_a*Accuracy + w_x*Risk)
}

export interface ClientEventEnvelope {
  clientEventId: string;      // Client WebCrypto UUIDv4 for idempotency
  clientId: string;           // Device/browser fingerprint
  sessionId: string;          // Active exam/practice session ID
  sequenceNumber: number;     // Monotonic counter per session (1, 2, 3...)
  userId: string;
  eventType: string;
  questionId: string;
  selectedOptionId: string;
  confidenceLevel: ConfidenceLevel;
  responseTimeMs: number;
  studentConfirmedReason?: StudentConfirmedReason;
  clientCreatedAt: string;    // Client ISO timestamp
  serverReceivedAt?: string;  // Server monotonic reception timestamp
  signature?: string;         // ECDSA signature using client non-exportable key
}

export type StudentConfirmedReason =
  | 'careless_click'
  | 'misread_stem'
  | 'unknown_rule'
  | 'confusing_distractor'
  | 'time_panic';

export interface ContentLicense {
  licenseId: string;
  licenseHolder: string;
  licenseStartDate: string;
  licenseExpiryDate?: string;
  permittedUsage: 'commercial_education' | 'past_paper_fair_use' | 'editorial_exclusive';
  attributionRequired: boolean;
  attributionText?: string;
  sourceDocumentHash: string;
  verifiedByLegal: boolean;
}

export interface RecommendationAuditRecord {
  id: string;
  recommendedAction: string;
  modelVersion: string;
  triggerInputs: {
    conceptId?: string;
    recentMistakesCount?: number;
    accuracyDrop?: string;
    memoryStabilityDays?: number;
    examSyllabusWeight?: string;
    daysUntilExam?: number;
  };
  explanationText: string; // The "Why am I seeing this?" plain English explanation
  timestamp: string;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  completedAt: string;
  timeSpentSeconds: number;
  totalQuestions: number;
  answers: Record<string, string>; // questionId -> selectedOptionId
  score: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracyPercentage: number;
  /** No percentile is computed: there is no cohort to rank against yet. */
  percentileRank?: number;
  topicBreakdown: Record<string, { total: number; correct: number; percentage: number }>;
  cohortTotalAttempts?: number;
  avgResponseTimeSeconds?: number;
  carelessErrorCount?: number;
  conceptualErrorCount?: number;
}

export interface ConceptMastery {
  conceptId: string;
  topicId: string;
  latentAbilityTheta: number; // 0.0 - 1.0
  retrievability: number;     // 0.0 - 1.0 (Ebbinghaus decay)
  stabilityDays: number;      // e.g. 1.5, 4.0, 12.0
  lastRetrievedAt: string;
  recoveryStage: RecoveryStage;
  totalAttempts: number;
  correctAttempts: number;
}

export interface MistakeRecord {
  questionId: string;
  conceptId?: string;
  topicId: string;
  count: number;
  lastFailedAt: string;
  resolved: boolean;
  confidence?: ConfidenceLevel;
  errorType?: ErrorType;
  studentConfirmedReason?: StudentConfirmedReason;
  stage: RecoveryStage;
  nextReviewDate?: string;
}

export interface StudentExamGoal {
  targetExam: string;
  examDate: string;
  daysRemaining: number;
  targetScore: number;
  dreamInstitution: string;
  readinessPercentage: number; // Composite scalar
  readiness: MultidimensionalReadiness;
}

export interface StudentProfile {
  name: string;
  targetExam: string;
  dreamInstitution?: string;
  streakDays: number;
  xp: number;
  level: number;
  overallMastery: number;
  totalQuestionsPracticed: number;
  totalExamsTaken: number;
  goal?: StudentExamGoal;
}

// ============================================================================
// ACADEMY AUTHENTICATION, SUBSCRIPTION & ENTITLEMENT TYPES
// ============================================================================

export type UserRole =
  | 'student'
  | 'editor'
  | 'reviewer'
  | 'teacher'
  | 'admin'
  | 'super_admin';

export type AccountStatus = 'pending' | 'active' | 'suspended' | 'deleted';

export type SubscriptionPlan = 'free' | 'academy' | 'pro' | string;

export type SubscriptionStatus =
  | 'none'
  | 'trial'
  | 'demo_active'
  | 'active'
  | 'past_due'
  | 'cancelled'
  | 'expired';

export type OnboardingStatus = 'not_started' | 'in_progress' | 'completed';

export type Entitlement =
  | 'basic_lessons'
  | 'full_curriculum'
  | 'adaptive_practice'
  | 'mistake_recovery'
  | 'spaced_retrieval'
  | 'mock_exams'
  | 'advanced_analytics'
  | 'priority_study_queue'
  | 'content_management'
  | 'admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  subscriptionPlan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  onboardingStatus: OnboardingStatus;
  onboardingVersion: number;
  primaryExamGoalId?: string;
  targetExamDate?: string;
  dailyStudyMinutes?: number;
  selfReportedLevel?: 'beginner' | 'intermediate' | 'advanced';
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransaction {
  id: string;
  userId: string;
  subscriptionPlan: SubscriptionPlan;
  provider: 'bKash' | 'Nagad' | 'SSLCommerz' | 'manual_demo';
  providerTransactionId?: string;
  amount: number;
  currency: 'BDT';
  status: 'simulated' | 'pending' | 'completed' | 'failed';
  paymentMode: 'demo' | 'test' | 'production';
  createdAt: string;
  paidAt?: string;
}

export interface ExamCatalogItem {
  id: string;
  name: string;
  shortName: string;
  organization: string;
  category: ExamCategory;
  negativeMarking: number;      // e.g. 0.25 for DU/BCS, 0.50 for Bank
  marksPerQuestion: number;     // e.g. 1.0 or 1.25
  durationMinutes: number;
  totalQuestions: number;
  units?: string[];
  syllabusDescription: string;
  readinessWeights: {
    knowledge: number;
    retention: number;
    speed: number;
    accuracy: number;
    riskControl: number;
  };
  isActive: boolean;
}



