import { useMemo } from "react";
import { useParams, Navigate, Link, useNavigate } from "react-router-dom";
import { getTestById, getQuestionsByTestId } from "../services/mockDataService";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { resetAttempt } from "../store/attemptSlice";
import { calculateScore, formatTimeTaken } from "../utils/scoreCalculator";
import type { ScoreReport, SectionResult } from "../types/score";
import type { Question } from "../types/question";

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent: "indigo" | "emerald" | "red" | "slate";
}) {
  const colorMap = {
    indigo: "text-indigo-400",
    emerald: "text-emerald-400",
    red: "text-red-400",
    slate: "text-slate-300",
  };

  return (
    <div className="bg-white/5 border border-white/8 rounded-xl p-5 text-center">
      <p className={`text-3xl font-mono font-bold ${colorMap[accent]}`}>{value}</p>
      <p className="text-xs text-slate-500 mt-1">{label}</p>
    </div>
  );
}

// ─── Score Ring ───────────────────────────────────────────────────────────────

function ScoreRing({ percentage }: { percentage: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  const color =
    percentage >= 70
      ? "#10b981" // emerald
      : percentage >= 40
      ? "#6366f1" // indigo
      : "#f87171"; // red

  return (
    <div className="relative w-36 h-36 flex items-center justify-center">
      <svg
        width="144"
        height="144"
        viewBox="0 0 144 144"
        className="-rotate-90"
      >
        {/* Track */}
        <circle
          cx="72"
          cy="72"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="10"
        />
        {/* Progress */}
        <circle
          cx="72"
          cy="72"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-mono font-bold text-white">{percentage}%</span>
        <span className="text-xs text-slate-500 mt-0.5">Score</span>
      </div>
    </div>
  );
}

// ─── Section Breakdown ────────────────────────────────────────────────────────

function SectionBreakdown({ section }: { section: SectionResult }) {
  const barWidth = section.totalQuestions > 0
    ? (section.correct / section.totalQuestions) * 100
    : 0;

  return (
    <div className="bg-white/3 border border-white/8 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-white">{section.sectionTitle}</p>
        <span className="text-sm font-mono font-bold text-indigo-400">
          {section.percentage}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-white/8 rounded-full mb-4 overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-700"
          style={{ width: `${barWidth}%` }}
        />
      </div>

      <div className="flex gap-6 text-xs">
        <span className="text-emerald-400">
          ✓ {section.correct} correct
        </span>
        <span className="text-red-400">
          ✗ {section.wrong} wrong
        </span>
        <span className="text-slate-500">
          — {section.unattempted} skipped
        </span>
      </div>
    </div>
  );
}

// ─── Answer Review ────────────────────────────────────────────────────────────

function AnswerReview({
  questions,
  answers,
}: {
  questions: Question[];
  answers: Record<string, string>;
}) {
  return (
    <div className="flex flex-col gap-4">
      {questions.map((q, idx) => {
        const selected = answers[q.id];
        const isCorrect = selected === q.correctOptionId;
        const isSkipped = !selected;

        return (
          <div
            key={q.id}
            className={`border rounded-xl p-5 ${
              isSkipped
                ? "border-white/8 bg-white/2"
                : isCorrect
                ? "border-emerald-500/25 bg-emerald-500/5"
                : "border-red-500/25 bg-red-500/5"
            }`}
          >
            {/* Question */}
            <div className="flex items-start gap-3 mb-4">
              <span
                className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold mt-0.5 ${
                  isSkipped
                    ? "bg-white/8 text-slate-500"
                    : isCorrect
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-red-500/20 text-red-400"
                }`}
              >
                {isSkipped ? "—" : isCorrect ? "✓" : "✗"}
              </span>
              <p className="text-sm text-slate-200 leading-relaxed">
                <span className="text-slate-500 font-mono mr-2">Q{idx + 1}.</span>
                {q.text}
              </p>
            </div>

            {/* Options */}
            <div className="flex flex-col gap-1.5 ml-9">
              {q.options.map((opt) => {
                const isSelected = selected === opt.id;
                const isAnswerCorrect = opt.id === q.correctOptionId;

                let optStyle = "text-slate-500 border-transparent";
                if (isAnswerCorrect) optStyle = "text-emerald-400 border-emerald-500/30 bg-emerald-500/5";
                if (isSelected && !isAnswerCorrect) optStyle = "text-red-400 border-red-500/30 bg-red-500/5";

                return (
                  <div
                    key={opt.id}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs ${optStyle}`}
                  >
                    <span className="font-mono font-bold w-4 shrink-0">{opt.label}</span>
                    <span>{opt.text}</span>
                    {isAnswerCorrect && (
                      <span className="ml-auto text-emerald-500 text-xs">Correct</span>
                    )}
                    {isSelected && !isAnswerCorrect && (
                      <span className="ml-auto text-red-400 text-xs">Your answer</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Explanation */}
            <div className="mt-3 ml-9 text-xs text-slate-500 leading-relaxed border-t border-white/5 pt-3">
              <span className="text-slate-400 font-semibold">Explanation: </span>
              {q.explanation}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ScoreReportPage() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { answers, timeTakenSeconds, status, testId: attemptTestId } = useAppSelector(
    (s) => s.attempt
  );

  const test = getTestById(testId ?? "");
  const questions = test ? getQuestionsByTestId(test.id) : [];

  // Guard: must have a completed attempt for this test
  if (!test || status !== "completed" || attemptTestId !== testId) {
    return <Navigate to="/" replace />;
  }

  // Build ordered questions (same order as attempt screen)
  const orderedQuestions: Question[] = test.sections.flatMap((section) =>
    section.questionIds
      .map((qid) => questions.find((q) => q.id === qid))
      .filter((q): q is Question => !!q)
  );

  // useMemo: score calculation is pure — only recompute if inputs change
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const report: ScoreReport = useMemo(
    () => calculateScore({ test, questions, answers, timeTakenSeconds }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [test.id]
  );

  const handleRetry = () => {
    dispatch(resetAttempt());
    navigate(`/module/${test.moduleId}`);
  };

  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="mb-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 transition-colors mb-6"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          All Modules
        </Link>

        <div className="flex items-center gap-3 mb-1">
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            Completed
          </span>
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">{report.testTitle}</h1>
        <p className="text-slate-500 text-sm mt-1">Score Report</p>
      </div>

      {/* Score + Stats */}
      <div className="flex flex-col sm:flex-row items-center gap-8 mb-10 p-8 bg-white/3 border border-white/8 rounded-2xl">
        <ScoreRing percentage={report.percentage} />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1 w-full">
          <StatCard label="Correct" value={report.correct} accent="emerald" />
          <StatCard label="Wrong" value={report.wrong} accent="red" />
          <StatCard label="Skipped" value={report.unattempted} accent="slate" />
          <StatCard label="Time taken" value={formatTimeTaken(report.timeTakenSeconds)} accent="indigo" />
        </div>
      </div>

      {/* Section Breakdown */}
      <section className="mb-10">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">
          Section Analysis
        </h2>
        <div className="flex flex-col gap-3">
          {report.sections.map((section) => (
            <SectionBreakdown key={section.sectionId} section={section} />
          ))}
        </div>
      </section>

      {/* Answer Review */}
      <section className="mb-10">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">
          Answer Review
        </h2>
        <AnswerReview questions={orderedQuestions} answers={answers} />
      </section>

      {/* Actions */}
      <div className="flex items-center justify-between pt-6 border-t border-white/8">
        <button
          onClick={handleRetry}
          className="px-6 py-2.5 rounded-xl border border-white/15 text-slate-300 text-sm hover:bg-white/5 transition-colors"
        >
          Back to Module
        </button>
        <Link
          to="/"
          className="px-6 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-colors"
        >
          All Modules
        </Link>
      </div>
    </main>
  );
}
