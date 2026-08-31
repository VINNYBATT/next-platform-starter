/**
 * Billing provider abstraction (MASTER PROMPT §39).
 *
 * Business logic (subscription entitlements, plan gating) must never
 * import a payment SDK directly. It depends on this interface only, so the
 * concrete payment processor can be swapped without touching product code.
 */

export type PlanId = 'free' | 'pro' | 'pro_annual';

export interface CustomerRef {
  userId: string;
  email: string;
}

export interface CheckoutSession {
  url: string;
  provider: string;
}

export interface SubscriptionStatus {
  plan: PlanId;
  active: boolean;
  currentPeriodEnd: Date | null;
  provider: string;
}

export interface BillingProvider {
  readonly name: string;
  createCheckoutSession(customer: CustomerRef, plan: PlanId): Promise<CheckoutSession>;
  getSubscriptionStatus(customer: CustomerRef): Promise<SubscriptionStatus>;
  cancelSubscription(customer: CustomerRef): Promise<void>;
}

/**
 * No billing processor is wired up yet. This provider is explicit about
 * that rather than pretending checkout works — matching the product's own
 * "never fabricate" principle applied to our own infrastructure.
 */
export class NotConfiguredBillingProvider implements BillingProvider {
  readonly name = 'not_configured';

  async createCheckoutSession(): Promise<CheckoutSession> {
    throw new Error('BILLING_PROVIDER_NOT_CONFIGURED');
  }

  async getSubscriptionStatus(): Promise<SubscriptionStatus> {
    return { plan: 'free', active: true, currentPeriodEnd: null, provider: this.name };
  }

  async cancelSubscription(): Promise<void> {
    throw new Error('BILLING_PROVIDER_NOT_CONFIGURED');
  }
}

export function getBillingProvider(): BillingProvider {
  // Swap based on env once a real processor (e.g. Stripe) is connected.
  switch (process.env.BILLING_PROVIDER) {
    default:
      return new NotConfiguredBillingProvider();
  }
}
