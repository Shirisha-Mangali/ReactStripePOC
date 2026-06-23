export type QuestionType = "mcq" | "multi_select";

export interface Option {
  id: string;
  label: string; // "A", "B", "C", "D"
  text: string;
}

export interface Question {
  id: string;
  testId: string;
  sectionId: string;
  type: QuestionType;
  text: string;
  options: Option[];
  correctOptionId: string; // for mcq
  correctOptionIds?: string[]; // for multi_select
  explanation: string;
}