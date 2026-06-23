export type PaymentStatus =
  | "pending"
  | "succeeded"
  | "failed"
  | "canceled"
  | "refunded";

export type PaymentItemType = "module" | "test_series";

/**
 * Represents a Stripe Checkout Session initiated by the frontend.
 * The backend creates this and returns the session URL.
 */
export interface CheckoutSession {
  sessionId: string; // Stripe's cs_*** ID
  url: string; // Redirect URL to Stripe Checkout
  itemId: string; // moduleId or testId being purchased
  itemType: PaymentItemType;
}

/**
 * Represents a completed payment record.
 * In production this would come from your backend after webhook confirmation.
 */
export interface PaymentRecord {
  id: string;
  userId: string;
  itemId: string;
  itemType: PaymentItemType;
  amountInCents: number; // Always store in smallest currency unit
  currency: string; // "usd", "inr", etc.
  status: PaymentStatus;
  stripePaymentIntentId: string;
  stripeSessionId: string;
  createdAt: string; // ISO timestamp
}

/**
 * Request payload sent to your backend to create a Checkout Session.
 */
export interface CreateCheckoutSessionRequest {
  itemId: string;
  itemType: PaymentItemType;
  stripePriceId: string;
  successUrl: string;
  cancelUrl: string;
}

/**
 * Response from your backend after creating a Checkout Session.
 */
export interface CreateCheckoutSessionResponse {
  sessionId: string;
  url: string;
}