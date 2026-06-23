import { useSearchParams, Link } from "react-router-dom";
import { useAppDispatch } from "../store/hooks";
import { clearCheckoutError } from "../store/paymentSlice";
import { useEffect } from "react";

/**
 * Stripe redirects here when user clicks "Back" on the Checkout page.
 * No payment was taken. The Checkout Session is still open for ~24h —
 * Stripe does NOT charge cancelled sessions.
 *
 * Best practice: send user back to the purchase page so they can retry.
 * Do not show a generic error — cancellation is a user action, not a failure.
 */
export default function PaymentCancelPage() {
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const moduleSlug = searchParams.get("moduleSlug") ?? "";

  useEffect(() => {
    // Clear any stale checkout error so the purchase page starts fresh
    dispatch(clearCheckoutError());
  }, [dispatch]);

  return (
    <main className="max-w-md mx-auto px-6 py-24 text-center">
      {/* Cancel icon */}
      <div className="w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>

      <h1 className="text-3xl font-bold text-white mb-2">Payment Cancelled</h1>
      <p className="text-slate-400 text-sm mb-8">
        No charge was made. You can try again whenever you're ready.
      </p>

      <div className="flex flex-col gap-3">
        {moduleSlug && (
          <Link
            to={`/module/${moduleSlug}/purchase`}
            className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-sm transition-colors"
          >
            Try Again
          </Link>
        )}
        <Link
          to="/"
          className="w-full py-3 rounded-xl border border-white/15 text-slate-300 text-sm hover:bg-white/5 transition-colors"
        >
          Back to Modules
        </Link>
      </div>
    </main>
  );
}
