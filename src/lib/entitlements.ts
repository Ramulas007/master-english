import { Entitlement, SubscriptionPlan, UserAccount } from './types';

export const PLAN_ENTITLEMENTS: Record<string, Entitlement[]> = {
  free: [
    'basic_lessons',
  ],
  academy: [
    'basic_lessons',
    'full_curriculum',
    'adaptive_practice',
    'mistake_recovery',
    'spaced_retrieval',
    'mock_exams',
  ],
  pro: [
    'basic_lessons',
    'full_curriculum',
    'adaptive_practice',
    'mistake_recovery',
    'spaced_retrieval',
    'mock_exams',
    'advanced_analytics',
    'priority_study_queue',
  ],
};

export const HUMAN_PLAN_FEATURES: Record<string, { title: string; features: string[] }> = {
  free: {
    title: 'Free Starter',
    // These numbers must match the pricing page exactly (Free Tier card
    // and feature matrix): the old copy said "5 Foundational Concept
    // Lessons" and "50 Adaptive Practice Questions" while Pricing said
    // 10 topics / 10 questions a day / 1 mock per track / 15-item
    // mistake notebook. Nothing is enforced during the demo period
    // (see the pricing page notice), but the two places must at least
    // promise the same numbers.
    features: [
      '10 Foundational Grammar Topics',
      '10 Practice Questions per day',
      '1 Full Timed Mock Exam per track',
      'Mistake Notebook (15 items)',
      'Basic Bilingual Vocabulary Cards',
      'Standard Practice Progress Ledger',
    ],
  },
  academy: {
    title: 'Master Academy Tier',
    features: [
      'Complete Grammar & Textual Syllabus',
      'Unlimited Adaptive Practice Library',
      'Mistake Notebook with re-tests',
      'Spaced Vocabulary Review Deck',
      'Timed model tests with negative marking',
      'Bilingual rule explanations',
    ],
  },
  pro: {
    title: 'Pro / Exam Ranker Tier',
    features: [
      'Everything in Academy Tier',
      'Unlimited Full-Length Mock Exams with Negative Marking',
      'Readiness from your real results',
      'Priority study queue from your real mistakes',
      'Per-topic accuracy breakdown',
      'Per-question time tracking',
    ],
  },
};

export function isSubscriptionActive(user: UserAccount | null): boolean {
  if (!user) return false;
  const status = user.subscriptionStatus;

  if (status === 'active' || status === 'demo_active' || status === 'trial') {
    return true;
  }

  // If user cancelled, they retain access until the billing period concludes
  if (status === 'cancelled' && user.currentPeriodEnd) {
    const expires = new Date(user.currentPeriodEnd).getTime();
    return expires > Date.now();
  }

  return false;
}

export function getEffectivePlan(user: UserAccount | null): SubscriptionPlan {
  if (!user) return 'free';
  if (!isSubscriptionActive(user)) return 'free';
  return user.subscriptionPlan || 'free';
}

export function getPlanEntitlements(plan: SubscriptionPlan): Entitlement[] {
  return PLAN_ENTITLEMENTS[plan] || PLAN_ENTITLEMENTS.free;
}

export function canAccess(user: UserAccount | null, entitlement: Entitlement): boolean {
  if (!user) {
    // Unauthenticated guest only has public access
    return false;
  }

  // Super admins and admins have universal access
  if (user.role === 'admin' || user.role === 'super_admin') {
    return true;
  }

  // Editors/Reviewers have content management entitlements
  if (entitlement === 'content_management') {
    return user.role === 'editor' || user.role === 'reviewer';
  }

  // Resolve effective active plan
  const effectivePlan = getEffectivePlan(user);
  const entitlements = getPlanEntitlements(effectivePlan);

  return entitlements.includes(entitlement);
}

export function getHumanPlanFeatures(plan: SubscriptionPlan) {
  return HUMAN_PLAN_FEATURES[plan] || HUMAN_PLAN_FEATURES.free;
}
