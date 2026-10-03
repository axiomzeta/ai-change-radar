/**
 * Commerce boundary.
 *
 * AI Change Radar is a headless Shopify store: Shopify owns the tier
 * products, subscription selling plans, checkout, and customer accounts;
 * this app owns the marketing site, onboarding, and brief delivery.
 *
 * Wiring status: checkout is live-ready. When SHOPIFY_STORE_DOMAIN +
 * SHOPIFY_TIER_MAP are set (see lib/shopify/config.ts), onboarding POSTs to
 * /api/checkout and redirects the customer to Shopify's hosted checkout with
 * the tier's selling plan applied. Until then, submissions persist locally
 * (localStorage) as "pending-shopify" so the full flow — including the owner
 * view — works end-to-end.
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
 * Begin checkout for a completed onboarding form.
 * Returns the Shopify checkout URL when configured (caller should redirect),
 * or null when the store isn't connected yet (submission stays pending).
 */
export async function beginCheckout(sub: OnboardingSubmission): Promise<{ checkoutUrl: string | null }> {
  saveLocalOnboarding(sub);
  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sub),
    });
    if (!res.ok) return { checkoutUrl: null };
    const data = (await res.json()) as { checkoutUrl?: string | null };
    if (data.checkoutUrl) {
      window.location.href = data.checkoutUrl;
      return { checkoutUrl: data.checkoutUrl };
    }
  } catch {
    // Network/config issue — fall through to the local pending flow.
  }
  return { checkoutUrl: null };
}
