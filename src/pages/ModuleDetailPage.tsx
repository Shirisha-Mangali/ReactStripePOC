import { useParams, Link, Navigate } from "react-router-dom";
import { getModuleBySlug } from "../services/mockDataService";
import type { PracticeTestSummary, DomainTestSummary } from "../types/module";

function TestRow({
  test,
  moduleSlug,
  type,
}: {
  test: PracticeTestSummary | DomainTestSummary;
  moduleSlug: string;
  type: "practice" | "domain";
}) {
  const isLocked = test.isPremium;

  return (
    <div
      className={`relative flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
        isLocked
          ? "border-white/5 bg-white/2 opacity-70"
          : "border-white/10 bg-white/5 hover:border-indigo-500/40 hover:bg-white/8 cursor-pointer"
      }`}
    >
      {/* Left */}
      <div className="flex items-center gap-4">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-mono font-semibold ${
            isLocked
              ? "bg-slate-700/50 text-slate-500"
              : type === "practice"
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
              : "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20"
          }`}
        >
          {isLocked ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          )}
        </div>
        <div>
          <p className={`text-sm font-medium ${isLocked ? "text-slate-500" : "text-white"}`}>
            {test.title}
          </p>
          <p className="text-xs text-slate-600 mt-0.5">
            {test.questionCount} questions · {test.durationMinutes} min
          </p>
        </div>
      </div>

      {/* Right */}
      {isLocked ? (
        <span className="text-xs text-amber-500/70 font-medium px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
          Locked
        </span>
      ) : (
        <Link
          to={`/module/${moduleSlug}/test/${test.id}`}
          className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20"
        >
          Start →
        </Link>
      )}
    </div>
  );
}

export default function ModuleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const module = getModuleBySlug(slug ?? "");

  if (!module) return <Navigate to="/" replace />;

  const lockedCount = [
    ...module.practiceTests.filter((t) => t.isPremium),
    ...module.domainTests.filter((t) => t.isPremium),
  ].length;

  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      {/* Back */}
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 transition-colors mb-8">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        All Modules
      </Link>

      {/* Header */}
      <div className="mb-10">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h1 className="text-3xl font-bold text-white tracking-tight">{module.title}</h1>
          {module.status === "premium" && (
            <span className="shrink-0 mt-1 flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-medium">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              Premium Module
            </span>
          )}
        </div>
        <p className="text-slate-400 leading-relaxed">{module.description}</p>
      </div>

      {/* Practice Tests */}
      {module.practiceTests.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
            Practice Tests
          </h2>
          <div className="flex flex-col gap-2">
            {module.practiceTests.map((t) => (
              <TestRow key={t.id} test={t} moduleSlug={module.slug} type="practice" />
            ))}
          </div>
        </section>
      )}

      {/* Domain Tests */}
      {module.domainTests.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
            Domain Tests
          </h2>
          <div className="flex flex-col gap-2">
            {module.domainTests.map((t) => (
              <TestRow key={t.id} test={t} moduleSlug={module.slug} type="domain" />
            ))}
          </div>
        </section>
      )}

      {/* Purchase CTA — only show if there are locked tests */}
      {lockedCount > 0 && module.price && (
        <div className="relative rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/10 to-indigo-900/20 p-6 overflow-hidden">
          {/* Background glow */}
          <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

          <div className="relative">
            <p className="text-xs text-indigo-400 font-semibold uppercase tracking-widest mb-2">
              Unlock Full Access
            </p>
            <h3 className="text-xl font-bold text-white mb-1">
              {lockedCount} test{lockedCount > 1 ? "s" : ""} locked
            </h3>
            <p className="text-sm text-slate-400 mb-6">
              Purchase this module to unlock all domain tests and track your full performance.
            </p>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 mb-0.5">One-time payment</p>
                <p className="text-3xl font-bold text-white">
                  ₹{(module.price / 100).toFixed(0)}
                </p>
              </div>
              <Link
                to={`/module/${module.slug}/purchase`}
                className="px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-sm transition-colors shadow-lg shadow-indigo-500/25"
              >
                Purchase Module →
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
