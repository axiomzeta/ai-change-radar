/**
 * Registration boundary.
 *
 * AI Change Radar is free and open source. There is no checkout: onboarding
 * submissions are stored locally and the company is immediately active.
 */

export interface OnboardingSubmission {
  company: string;
  email: string;
  industry: string;
  vendorIds: string[];
  deliveryDay: string;
  tierId: string;
  createdAt: string;
  status: "active" | "paused";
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
 * Register a completed onboarding form. Free: the submission is stored
 * locally and marked active immediately. Kept async for API compatibility.
 */
export async function beginCheckout(sub: OnboardingSubmission): Promise<{ checkoutUrl: string | null }> {
  saveLocalOnboarding({ ...sub, status: "active" });
  return { checkoutUrl: null };
}

