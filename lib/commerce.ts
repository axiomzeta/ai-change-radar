/**
 * Commerce boundary.
 *
 * AI Change Radar is a headless Shopify store: Shopify will own products,
 * subscriptions (selling plans), checkout, and customer accounts, while this
 * app owns the marketing site, onboarding, and brief delivery.
 *
 * Until Zebulon connects the My Store 7 Admin API token, every implementation
 * below is a local stub that keeps onboarding submissions on the device
 * (localStorage) so the full flow can be reviewed end-to-end. Swapping in
 * Shopify means implementing this same interface against the Admin API —
 * no page changes required.
 */

export interface OnboardingSubmission {
  company: string;
  email: string;
  industry: string;
  vendorIds: string[];
  deliveryDay: string;
  tierId: string;
  createdAt: string;
  status: "pending-shopify" | "active" | "paused";
}

const STORAGE_KEY = "acr.onboardings.v1";

export function loadLocalOnboardings(): OnboardingSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as OnboardingSubmission[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalOnboarding(sub: OnboardingSubmission): void {
  if (typeof window === "undefined") return;
  const existing = loadLocalOnboardings();
  existing.unshift(sub);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
}

/**
 * TODO(shopify): POST the submission to Shopify (draft order / subscription
 * contract via selling plan) and return the hosted checkout URL.
 * For now, checkout is intentionally stubbed: onboarding collects intent,
 * and the owner view lists pending submissions.
 */
export async function beginCheckout(sub: OnboardingSubmission): Promise<{ checkoutUrl: string | null }> {
  saveLocalOnboarding(sub);
  return { checkoutUrl: null };
}
