import { getShopifyConfig } from "./config";

/**
 * Build a Shopify hosted-checkout URL for a tier using a cart permalink.
 * The selling_plan parameter puts the subscription into checkout; the
 * customer's email is prefilled when provided.
 *
 * Returns null when Shopify isn't configured yet (callers fall back to the
 * local pending-checkout flow).
 */
export function buildCheckoutUrl(tierId: string, email?: string): string | null {
  const config = getShopifyConfig();
  if (!config) return null;
  const target = config.tierMap[tierId];
  if (!target) return null;

  const params = new URLSearchParams({ selling_plan: target.sellingPlanId });
  if (email && /.+@.+\..+/.test(email)) {
    params.set("checkout[email]", email);
  }
  return `https://${config.storeDomain}/cart/${target.variantId}:1?${params.toString()}`;
}
