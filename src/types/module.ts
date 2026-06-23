export type ModuleStatus = "free" | "premium" | "coming_soon";

export interface Module {
  id: string;
  title: string;
  slug: string;
  description: string;
  status: ModuleStatus;
  price: number | null; // null for free modules
  stripePriceId: string | null; // Stripe Price ID for checkout
  coverImage: string | null;
  totalTests: number;
  practiceTests: PracticeTestSummary[];
  domainTests: DomainTestSummary[];
}

export interface PracticeTestSummary {
  id: string;
  title: string;
  questionCount: number;
  durationMinutes: number;
  isPremium: boolean;
}

export interface DomainTestSummary {
  id: string;
  title: string;
  questionCount: number;
  durationMinutes: number;
  isPremium: boolean;
}