export interface TestSeries {
  id: string;
  title: string;
  subjectId: string;
  description: string;
  price: number;
  totalTests: number;
  totalQuestions: number;
  duration: number;
  isPremium: boolean;
}
