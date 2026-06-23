import { useParams, Navigate, useNavigate } from "react-router-dom";
import { getModuleBySlug } from "../services/mockDataService";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { useModuleAccess } from "../hooks/useModuleAccess";
import {
  checkoutStarted,
  checkoutFailed,
  unlockModule,
} from "../store/paymentSlice";

/**
 * PHASE 6: This page simulates the purchase flow without real Stripe.
 *
 * PHASE 7 REPLACEMENT:
 * The mock handler below gets replaced with:
 *   1. Call your Flask backend: POST /api/payments/create-checkout-session
 *      Body: { stripePriceId, moduleId, successUrl, cancelUrl }
 *   2. Backend creates Stripe Checkout Session, returns { url, sessionId }
 *   3. window.location.href = url  ← redirects to Stripe-hosted page
 *
 * The user never enters card details on YOUR site. Stripe handles it.
 * This keeps you out of PCI DSS scope — a major compliance benefit.
 */

export default function PurchasePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const module = getModuleBySlug(slug ?? "");
  const { isCheckoutLoading, checkoutError } = useAppSelector(
    (s) => s.payment
  );

  if (!module) return <Navigate to="/" replace />;

  // If already unlocked, redirect back to module
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { isUnlocked } = useModuleAccess(module);
  if (isUnlocked) return <Navigate to={`/module/${module.slug}`} replace />;

  const handlePurchase = async () => {
    if (!module.stripePriceId || !module.price) return;

    dispatch(checkoutStarted({ moduleId: module.id }));

    try {
      /**
       * ─── PHASE 6: Mock ───────────────────────────────────────────────
       * Simulate a 1.5s network call then unlock the module locally.
       * No real payment happens. This lets you build and test the full
       * post-payment UI flow before Stripe is wired.
       *
       * ─── PHASE 7: Replace with ───────────────────────────────────────
       * const response = await paymentService.createCheckoutSession({
       *   stripePriceId: module.stripePriceId,
       *   itemId: module.id,
       *   itemType: "module",
       *   successUrl: `${window.location.origin}/payment/success?moduleId=${module.id}`,
       *   cancelUrl: `${window.location.origin}/module/${module.slug}/purchase`,
       * });
       * window.location.href = response.url;
       * ─────────────────────────────────────────────────────────────────
       */
      await new Promise((resolve) => setTimeout(resolve, 1500));

      dispatch(unlockModule({ moduleId: module.id }));
      navigate(`/payment/success?moduleId=${module.id}&mock=true`);
    } catch (err) {
      dispatch(
        checkoutFailed({
          error: "Failed to initiate checkout. Please try again.",
        })
      );
    }
  };

  return (
    <main className="max-w-lg mx-auto px-6 py-20">
      <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
        {/* Module info */}
        <div className="mb-8">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">
            You are purchasing
          </p>
          <h1 className="text-2xl font-bold text-white mb-1">{module.title}</h1>
          <p className="text-sm text-slate-400">{module.description}</p>
        </div>

        {/* What's included */}
        <div className="mb-8 p-4 rounded-xl bg-white/3 border border-white/8">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
            What you get
          </p>
          <ul className="flex flex-col gap-2">
            {[
              ...module.practiceTests,
              ...module.domainTests,
            ].map((t) => (
              <li key={t.id} className="flex items-center gap-2 text-sm text-slate-300">
                <svg className="w-4 h-4 text-indigo-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {t.title} — {t.questionCount} questions · {t.durationMinutes} min
              </li>
            ))}
          </ul>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/8">
          <span className="text-slate-400 text-sm">Total</span>
          <span className="text-3xl font-bold text-white">
            ₹{module.price ? (module.price / 100).toFixed(0) : "—"}
          </span>
        </div>

        {/* Stripe badge — shows users they're going to Stripe */}
        <div className="flex items-center gap-2 mb-6 text-xs text-slate-500">
          <svg className="w-4 h-4 text-slate-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
          </svg>
          {/* Phase 6: mock notice. Phase 7: "Secured by Stripe" */}
          <span>
            Payment simulated (Phase 6). Phase 7 will redirect to Stripe Checkout.
          </span>
        </div>

        {/* Error */}
        {checkoutError && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {checkoutError}
          </div>
        )}

        {/* CTA */}
        <button
          onClick={handlePurchase}
          disabled={isCheckoutLoading}
          className="w-full py-3.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-500/20"
        >
          {isCheckoutLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Processing…
            </span>
          ) : (
            "Proceed to Payment →"
          )}
        </button>
      </div>
    </main>
  );
}
