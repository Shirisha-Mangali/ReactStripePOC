import type { Question } from "../types/question";
import type { Test } from "../types/test";
import type { ScoreReport, SectionResult } from "../types/score";

interface CalculateScoreInput {
  test: Test;
  questions: Question[];
  answers: Record<string, string>; // questionId → selectedOptionId
  timeTakenSeconds: number;
}

export function calculateScore({
  test,
  questions,
  answers,
  timeTakenSeconds,
}: CalculateScoreInput): ScoreReport {
  const questionMap = new Map(questions.map((q) => [q.id, q]));

  const sections: SectionResult[] = test.sections.map((section) => {
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;

    for (const qid of section.questionIds) {
      const question = questionMap.get(qid);
      if (!question) continue;

      const selected = answers[qid];

      if (!selected) {
        unattempted++;
      } else if (selected === question.correctOptionId) {
        correct++;
      } else {
        wrong++;
      }
    }

    const total = section.questionIds.length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    return {
      sectionId: section.id,
      sectionTitle: section.title,
      totalQuestions: total,
      correct,
      wrong,
      unattempted,
      percentage,
    };
  });

  const totalCorrect = sections.reduce((sum, s) => sum + s.correct, 0);
  const totalWrong = sections.reduce((sum, s) => sum + s.wrong, 0);
  const totalUnattempted = sections.reduce((sum, s) => sum + s.unattempted, 0);
  const totalQuestions = sections.reduce((sum, s) => sum + s.totalQuestions, 0);
  const percentage =
    totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  return {
    testId: test.id,
    testTitle: test.title,
    totalQuestions,
    correct: totalCorrect,
    wrong: totalWrong,
    unattempted: totalUnattempted,
    percentage,
    timeTakenSeconds,
    sections,
    completedAt: new Date().toISOString(),
  };
}

// Format seconds → "Xm Ys" display string
export function formatTimeTaken(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}