import { useParams, Link, useNavigate, Navigate } from "react-router-dom";
import { getTestById } from "../services/mockDataService";
import { useTestAccess } from "../hooks/useModuleAccess";

export default function TestDetailPage() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const test = getTestById(testId ?? "");

  if (!test) return <Navigate to="/" replace />;

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { isUnlocked } = useTestAccess({
    isPremium: test.isPremium,
    moduleId: test.moduleId,
  });

  // Premium test not purchased — redirect to module page (purchase CTA is there)
  if (!isUnlocked) return <Navigate to={`/module/${test.moduleId}`} replace />;

  const handleStart = () => {
    navigate(`/test/${test.id}/attempt`);
  };

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <Link
        to={-1 as never}
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 transition-colors mb-8"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Module
      </Link>

      <div className="mb-8">
        <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium mb-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 capitalize">
          {test.type === "practice" ? "Practice Test" : "Domain Test"}
        </span>
        <h1 className="text-3xl font-bold text-white tracking-tight mb-2">{test.title}</h1>
        <div className="flex items-center gap-6 mt-4">
          <div className="text-center">
            <p className="text-2xl font-mono font-bold text-indigo-400">{test.totalQuestions}</p>
            <p className="text-xs text-slate-500 mt-0.5">Questions</p>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="text-center">
            <p className="text-2xl font-mono font-bold text-indigo-400">{test.durationMinutes}</p>
            <p className="text-xs text-slate-500 mt-0.5">Minutes</p>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="text-center">
            <p className="text-2xl font-mono font-bold text-indigo-400">{test.sections.length}</p>
            <p className="text-xs text-slate-500 mt-0.5">Sections</p>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Sections</h2>
        <div className="flex flex-col gap-2">
          {test.sections.map((section, idx) => (
            <div key={section.id} className="flex items-center justify-between px-4 py-3 rounded-lg bg-white/5 border border-white/8">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-600 w-5">{idx + 1}</span>
                <span className="text-sm text-slate-300">{section.title}</span>
              </div>
              <span className="text-xs text-slate-500">{section.questionIds.length} Qs</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-10">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Instructions</h2>
        <div className="bg-white/3 border border-white/8 rounded-xl p-5">
          <ul className="flex flex-col gap-3">
            {test.instructions.map((instruction, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-slate-400 leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500/60 shrink-0" />
                {instruction}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-600">Timer starts when you click Start Test</p>
        <button
          onClick={handleStart}
          className="px-8 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 active:scale-95 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-500/25"
        >
          Start Test →
        </button>
      </div>
    </main>
  );
}
