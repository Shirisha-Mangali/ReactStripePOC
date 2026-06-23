export interface SectionResult {
  sectionId: string;
  sectionTitle: string;
  totalQuestions: number;
  correct: number;
  wrong: number;
  unattempted: number;
  percentage: number;
}

export interface ScoreReport {
  testId: string;
  testTitle: string;
  totalQuestions: number;
  correct: number;
  wrong: number;
  unattempted: number;
  percentage: number;
  timeTakenSeconds: number;
  sections: SectionResult[];
  completedAt: string; // ISO timestamp
}