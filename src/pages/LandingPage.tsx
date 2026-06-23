import { Link } from "react-router-dom";
import { getAllModules } from "../services/mockDataService";
import type { Module } from "../types/module";

function ModuleCard({ module }: { module: Module }) {
  const isPremium = module.status === "premium";
  const totalFreeTests = [
    ...module.practiceTests.filter((t) => !t.isPremium),
    ...module.domainTests.filter((t) => !t.isPremium),
  ].length;

  return (
    <Link
      to={`/module/${module.slug}`}
      className="group relative bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-indigo-500/50 hover:bg-white/8 transition-all duration-200"
    >
      {/* Premium badge */}
      {isPremium && (
        <div className="absolute top-4 right-4 flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-medium">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
              clipRule="evenodd"
            />
          </svg>
          Premium
        </div>
      )}

      {/* Module icon */}
      <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center mb-4">
        <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>

      <h2 className="text-lg font-semibold text-white mb-1 group-hover:text-indigo-300 transition-colors">
        {module.title}
      </h2>
      <p className="text-sm text-slate-400 mb-4 leading-relaxed">{module.description}</p>

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          {totalFreeTests} free tests
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
          {module.totalTests} total
        </span>
      </div>

      {/* Price footer */}
      {isPremium && module.price && (
        <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
          <span className="text-sm text-slate-400">Full access</span>
          <span className="text-base font-bold text-white">
            ₹{(module.price / 100).toFixed(0)}
          </span>
        </div>
      )}
    </Link>
  );
}

export default function LandingPage() {
  const modules = getAllModules();

  return (
    <main className="max-w-6xl mx-auto px-6 py-16">
      {/* Hero */}
      <div className="mb-16 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
          Exam Preparation Platform
        </div>
        <h1 className="text-5xl font-bold text-white mb-4 leading-tight tracking-tight">
          Practice with purpose.<br />
          <span className="text-indigo-400">Score with confidence.</span>
        </h1>
        <p className="text-slate-400 text-lg leading-relaxed">
          Structured modules, timed assessments, and detailed score reports — everything you need to perform on test day.
        </p>
      </div>

      {/* Modules grid */}
      <div>
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-6">
          Available Modules
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((m) => (
            <ModuleCard key={m.id} module={m} />
          ))}
        </div>
      </div>
    </main>
  );
}
