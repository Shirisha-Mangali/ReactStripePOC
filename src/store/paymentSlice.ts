import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/**
 * Tracks which modules/tests the user has paid for.
 *
 * In Phase 7, `unlockedModuleIds` is populated after:
 *   1. Stripe redirects to /payment/success?session_id=xxx
 *   2. Frontend calls backend to verify the session
 *   3. Backend confirms payment via Stripe API
 *   4. Frontend dispatches unlockModule()
 *
 * In production, this state would be persisted server-side (DB) and
 * loaded on app init from your user profile API — not just stored in Redux.
 * Redux here is the runtime cache of what the server says the user owns.
 */
interface PaymentState {
  unlockedModuleIds: string[]; // moduleIds the user has paid for
  pendingModuleId: string | null; // moduleId currently being purchased
  isCheckoutLoading: boolean; // true while creating Stripe session
  checkoutError: string | null;
}

const initialState: PaymentState = {
  unlockedModuleIds: [],
  pendingModuleId: null,
  isCheckoutLoading: false,
  checkoutError: null,
};

const paymentSlice = createSlice({
  name: "payment",
  initialState,
  reducers: {
    // Called just before redirecting to Stripe Checkout
    checkoutStarted(state, action: PayloadAction<{ moduleId: string }>) {
      state.pendingModuleId = action.payload.moduleId;
      state.isCheckoutLoading = true;
      state.checkoutError = null;
    },

    // Called if session creation fails (network error, backend error)
    checkoutFailed(state, action: PayloadAction<{ error: string }>) {
      state.isCheckoutLoading = false;
      state.checkoutError = action.payload.error;
      state.pendingModuleId = null;
    },

    // Called after backend confirms payment (Phase 7: after session verification)
    unlockModule(state, action: PayloadAction<{ moduleId: string }>) {
      if (!state.unlockedModuleIds.includes(action.payload.moduleId)) {
        state.unlockedModuleIds.push(action.payload.moduleId);
      }
      state.pendingModuleId = null;
      state.isCheckoutLoading = false;
      state.checkoutError = null;
    },

    clearCheckoutError(state) {
      state.checkoutError = null;
    },
  },
});

export const {
  checkoutStarted,
  checkoutFailed,
  unlockModule,
  clearCheckoutError,
} = paymentSlice.actions;

export default paymentSlice.reducer;