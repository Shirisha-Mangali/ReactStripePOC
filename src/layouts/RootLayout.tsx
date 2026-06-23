import { Outlet, Link, useLocation } from "react-router-dom";

export default function RootLayout() {
  const location = useLocation();
  const isTestRoute = location.pathname.includes("/test/");

  return (
    <div className="min-h-screen bg-[#0F1B2D] text-white">
      {!isTestRoute && (
        <nav className="border-b border-white/10 bg-[#0F1B2D]/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-sm font-bold">
                A
              </div>
              <span className="font-semibold text-white tracking-tight">Ascent Prep</span>
            </Link>
            <div className="flex items-center gap-6 text-sm text-slate-400">
              <Link to="/" className="hover:text-white transition-colors">Modules</Link>
              <button className="px-4 py-1.5 rounded-full border border-indigo-500/50 text-indigo-400 hover:bg-indigo-500/10 transition-colors">
                Sign In
              </button>
            </div>
          </div>
        </nav>
      )}
      <Outlet />
    </div>
  );
}
