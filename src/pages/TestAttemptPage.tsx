import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { getTestById, getQuestionsByTestId } from "../services/mockDataService";
import { useTimer } from "../hooks/useTimer";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  startAttempt,
  saveAnswer,
  clearAnswer,
  navigateTo,
  submitAttempt,
} from "../store/attemptSlice";
import type { Question } from "../types/question";

// ─── Question Status ──────────────────────────────────────────────────────────

type QuestionStatus = "unanswered" | "answered" | "current";

function getQuestionStatus(
  index: number,
  currentIndex: number,
  answers: Record<string, string>,
  questionId: string
): QuestionStatus {
  if (index === currentIndex) return "current";
  if (answers[questionId]) return "answered";
  return "unanswered";
}

// ─── Navigator Grid ───────────────────────────────────────────────────────────

function QuestionNavigator({
  questions,
  currentIndex,
  answers,
  onNavigate,
}: {
  questions: Question[];
  currentIndex: number;
  answers: Record<string, string>;
  onNavigate: (index: number) => void;
}) {
  return (
    <div className="w-64 shrink-0 bg-white/3 border-r border-white/8 p-4 overflow-y-auto">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">
        Questions
      </p>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-4">
        <span className="flex items-center gap-1.5 text-xs text-slate-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" /> Answered
        </span>
        <span className="flex items-center gap-1.5 text-xs text-slate-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-white/10" /> Not answered
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {questions.map((q, idx) => {
          const status = getQuestionStatus(idx, currentIndex, answers, q.id);
          return (
            <button
              key={q.id}
              onClick={() => onNavigate(idx)}
              className={`
                h-9 w-full rounded-md text-xs font-mono font-semibold transition-all duration-100
                ${status === "current"
                  ? "bg-indigo-500 text-white ring-2 ring-indigo-400 ring-offset-1 ring-offset-[#0F1B2D]"
                  : status === "answered"
                  ? "bg-indigo-500/25 text-indigo-300 border border-indigo-500/40"
                  : "bg-white/5 text-slate-500 border border-white/8 hover:bg-white/10 hover:text-slate-300"
                }
              `}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Summary counts */}
      <div className="mt-6 pt-4 border-t border-white/8 flex flex-col gap-2">
        <div className="flex justify-between text-xs">
          <span className="text-slate-500">Answered</span>
          <span className="text-indigo-400 font-mono font-semibold">
            {Object.keys(answers).length}
          </span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-slate-500">Not answered</span>
          <span className="text-slate-400 font-mono font-semibold">
            {questions.length - Object.keys(answers).length}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Option Button ────────────────────────────────────────────────────────────

function OptionButton({
  option,
  isSelected,
  onSelect,
}: {
  option: { id: string; label: string; text: string };
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`
        w-full text-left flex items-start gap-4 px-5 py-4 rounded-xl border transition-all duration-150
        ${isSelected
          ? "border-indigo-500 bg-indigo-500/15 text-white"
          : "border-white/10 bg-white/3 text-slate-300 hover:border-white/25 hover:bg-white/6"
        }
      `}
    >
      <span
        className={`
          shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono mt-0.5
          ${isSelected
            ? "bg-indigo-500 text-white"
            : "bg-white/8 text-slate-400"
          }
        `}
      >
        {option.label}
      </span>
      <span className="text-sm leading-relaxed">{option.text}</span>
    </button>
  );
}

// ─── Confirm Submit Modal ─────────────────────────────────────────────────────

function ConfirmSubmitModal({
  answeredCount,
  totalCount,
  onConfirm,
  onCancel,
}: {
  answeredCount: number;
  totalCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const unanswered = totalCount - answeredCount;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="bg-[#151F2E] border border-white/15 rounded-2xl p-8 max-w-sm w-full shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-2">Submit test?</h2>
        <p className="text-sm text-slate-400 mb-6">
          You have answered{" "}
          <span className="text-indigo-400 font-semibold">{answeredCount}</span>{" "}
          of{" "}
          <span className="text-white font-semibold">{totalCount}</span>{" "}
          questions.
          {unanswered > 0 && (
            <span className="text-amber-400">
              {" "}
              {unanswered} question{unanswered > 1 ? "s" : ""} left unanswered.
            </span>
          )}
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-lg border border-white/15 text-slate-300 text-sm hover:bg-white/5 transition-colors"
          >
            Continue test
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-colors"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function TestAttemptPage() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { answers, currentQuestionIndex, status, startedAt } = useAppSelector(
    (s) => s.attempt
  );

  const [showConfirm, setShowConfirm] = useState(false);

  const test = getTestById(testId ?? "");
  const questions = test ? getQuestionsByTestId(test.id) : [];

  // Build flat ordered question list from sections
  const orderedQuestions: Question[] = test
    ? test.sections.flatMap((section) =>
        section.questionIds
          .map((qid) => questions.find((q) => q.id === qid))
          .filter((q): q is Question => !!q)
      )
    : [];

  // Initialize attempt on mount (only if not already started for this test)
  useEffect(() => {
    if (!test) return;
    if (startedAt === null || status !== "in_progress") {
      dispatch(startAttempt({ testId: test.id }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test?.id]);

  const handleExpire = useCallback(() => {
    handleSubmit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]);

  const { formattedTime, secondsRemaining, percentRemaining } = useTimer({
    durationSeconds: (test?.durationMinutes ?? 0) * 60,
    onExpire: handleExpire,
  });

  if (!test) return <Navigate to="/" replace />;
  if (test.isPremium) return <Navigate to="/" replace />;
  if (orderedQuestions.length === 0) return <Navigate to="/" replace />;

  const currentQuestion = orderedQuestions[currentQuestionIndex];
  const selectedOptionId = answers[currentQuestion.id] ?? null;

  function handleSubmit(isAutoSubmit = false) {
    const timeTaken = (test!.durationMinutes * 60) - secondsRemaining;
    dispatch(submitAttempt({ timeTakenSeconds: timeTaken }));
    navigate(`/test/${test!.id}/result`);
  }

  const isTimeLow = secondsRemaining <= 300; // under 5 minutes

  return (
    <div className="h-screen flex flex-col bg-[#0F1B2D] overflow-hidden">
      {/* ── Top Bar ── */}
      <header className="h-14 shrink-0 flex items-center justify-between px-6 border-b border-white/8 bg-[#0A1420]">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-white">{test.title}</span>
          <span className="text-xs text-slate-500">
            Q {currentQuestionIndex + 1} / {orderedQuestions.length}
          </span>
        </div>

        {/* Timer */}
        <div className={`flex items-center gap-2 ${isTimeLow ? "text-red-400" : "text-indigo-300"}`}>
          {isTimeLow && (
            <svg className="w-4 h-4 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          )}
          <span className="font-mono text-lg font-bold tabular-nums tracking-widest">
            {formattedTime}
          </span>
        </div>

        {/* Timer progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/5">
          <div
            className={`h-full transition-all duration-1000 ${isTimeLow ? "bg-red-500" : "bg-indigo-500"}`}
            style={{ width: `${percentRemaining}%` }}
          />
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Question Navigator */}
        <QuestionNavigator
          questions={orderedQuestions}
          currentIndex={currentQuestionIndex}
          answers={answers}
          onNavigate={(idx) => dispatch(navigateTo(idx))}
        />

        {/* Question Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-10 py-8">
            {/* Section label */}
            {(() => {
              const section = test.sections.find((s) =>
                s.questionIds.includes(currentQuestion.id)
              );
              return section ? (
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-6">
                  {section.title}
                </p>
              ) : null;
            })()}

            {/* Question text */}
            <div className="mb-8">
              <span className="text-xs font-mono text-slate-600 mr-3">
                Q{currentQuestionIndex + 1}.
              </span>
              <span className="text-lg text-white leading-relaxed">
                {currentQuestion.text}
              </span>
            </div>

            {/* Options */}
            <div className="flex flex-col gap-3 max-w-2xl">
              {currentQuestion.options.map((option) => (
                <OptionButton
                  key={option.id}
                  option={option}
                  isSelected={selectedOptionId === option.id}
                  onSelect={() =>
                    dispatch(
                      saveAnswer({
                        questionId: currentQuestion.id,
                        optionId: option.id,
                      })
                    )
                  }
                />
              ))}
            </div>

            {/* Clear answer */}
            {selectedOptionId && (
              <button
                onClick={() =>
                  dispatch(clearAnswer({ questionId: currentQuestion.id }))
                }
                className="mt-4 text-xs text-slate-500 hover:text-slate-300 transition-colors underline underline-offset-2"
              >
                Clear answer
              </button>
            )}
          </div>

          {/* ── Bottom Bar ── */}
          <div className="h-16 shrink-0 border-t border-white/8 bg-[#0A1420] flex items-center justify-between px-10">
            <button
              onClick={() => dispatch(navigateTo(currentQuestionIndex - 1))}
              disabled={currentQuestionIndex === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Previous
            </button>

            <button
              onClick={() => setShowConfirm(true)}
              className="px-6 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 text-sm font-semibold transition-all"
            >
              Submit Test
            </button>

            <button
              onClick={() => dispatch(navigateTo(currentQuestionIndex + 1))}
              disabled={currentQuestionIndex === orderedQuestions.length - 1}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Next
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Confirm Submit Modal */}
      {showConfirm && (
        <ConfirmSubmitModal
          answeredCount={Object.keys(answers).length}
          totalCount={orderedQuestions.length}
          onConfirm={() => handleSubmit()}
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </div>
  );
}
