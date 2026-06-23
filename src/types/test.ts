export type TestType = "practice" | "domain";
export type TestStatus = "not_started" | "in_progress" | "completed";

export interface Test {
  id: string;
  moduleId: string;
  title: string;
  slug: string;
  type: TestType;
  isPremium: boolean;
  durationMinutes: number;
  totalQuestions: number;
  instructions: string[];
  sections: TestSection[];
}

export interface TestSection {
  id: string;
  title: string;
  questionIds: string[];
}

export interface TestAttempt {
  testId: string;
  startedAt: string; // ISO timestamp
  answers: Record<string, string>; // questionId -> selectedOptionId
  status: TestStatus;
}