

    import { useEffect, useRef } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { unlockModule } from "../store/paymentSlice";
import { getModuleById } from "../services/mockDataService";

/**
 * PHASE 6: Reads ?moduleId and ?mock=true from URL.
 * If mock, the module is already unlocked (dispatched in PurchasePage).
 * Just shows the success UI.
 *
 * PHASE 7 REPLACEMENT:
 * URL will be: /payment/success?session_id=cs_test_xxx&moduleId=module-01
 * Stripe appends session_id automatically to your successUrl.
 *
 * Steps here in Phase 7:
 *   1. Read session_id from URL
 *   2. POST /api/payments/verify-session { sessionId }
 *   3. Backend calls Stripe to confirm session.payment_status === "paid"
 *   4. Backend returns { moduleId } if paid
 *   5. Dispatch unlockModule({ moduleId })
 *
 * WHY verify server-side?
 * Anyone can navigate to /payment/success?session_id=fake.
 * Only your backend + Stripe secret key can confirm a real payment.
 * The frontend NEVER trusts the URL alone to unlock content.
 */

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const hasVerified = useRef(false); // prevent double-dispatch in StrictMode

  const moduleId = searchParams.get("moduleId");
  const isMock = searchParams.get("mock") === "true";
  // Phase 7: const sessionId = searchParams.get("session_id");

  const unlockedModuleIds = useAppSelector((s) => s.payment.unlockedModuleIds);
  const module = moduleId ? getModuleById(moduleId) : null;
  const isAlreadyUnlocked = moduleId
    ? unlockedModuleIds.includes(moduleId)
    : false;

  useEffect(() => {
    if (hasVerified.current) return;
    hasVerified.current = true;

    if (!moduleId) {
      navigate("/", { replace: true });
      return;
    }

    if (isMock && !isAlreadyUnlocked) {
      // Phase 6: trust the mock flow, unlock directly
      dispatch(unlockModule({ moduleId }));
      return;
    }

    /**
     * PHASE 7: Replace the block above with:
     *
     * const verify = async () => {
     *   try {
     *     const result = await paymentService.verifySession({ sessionId });
     *     dispatch(unlockModule({ moduleId: result.moduleId }));
     *   } catch (err) {
     *     navigate("/payment/cancel", { replace: true });
     *   }
     * };
     * verify();
     */
  }, [moduleId]);

  if (!module) return null;

  return (
    <main className="max-w-md mx-auto px-6 py-24 text-center">
      {/* Success icon */}
      <div className="w-20 h-20 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="text-3xl font-bold text-white mb-2">Payment Successful</h1>
      <p className="text-slate-400 text-sm mb-2">
        You now have full access to
      </p>
      <p className="text-indigo-400 font-semibold mb-8">{module.title}</p>

      {/* What's unlocked */}
      <div className="text-left bg-white/4 border border-white/8 rounded-xl p-5 mb-8">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
          Now unlocked
        </p>
        <ul className="flex flex-col gap-2">
          {[...module.practiceTests, ...module.domainTests].map((t) => (
            <li key={t.id} className="flex items-center gap-2 text-sm text-slate-300">
              <svg className="w-3.5 h-3.5 text-emerald-400 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 00-1.414 0L8 12.586 4.707 9.293a1 1 0 00-1.414 1.414l4 4a1 1 0 001.414 0l8-8a1 1 0 000-1.414z" clipRule="evenodd" />
              </svg>
              {t.title}
            </li>
          ))}
        </ul>
      </div>

      <Link
        to={`/module/${module.slug}`}
        className="inline-block w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-sm transition-colors"
      >
        Start Practicing →
      </Link>
    </main>
  );
}
    