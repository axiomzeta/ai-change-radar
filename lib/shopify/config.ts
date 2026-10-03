/**
 * Shopify runtime configuration.
 *
 * The deployed app never needs the Admin API token: checkout uses Shopify
 * cart permalinks, so the only runtime config is the store domain and the
 * tier → product/variant/selling-plan map produced by the one-time setup
 * script (scripts/shopify-setup.py).
 *
 * Env (set in the Vercel project once My Store 7 is connected):
 *   SHOPIFY_STORE_DOMAIN   e.g. my-store-7.myshopify.com
 *   SHOPIFY_TIER_MAP       JSON: { "radar-5": { "variantId": "…", "sellingPlanId": "…" }, … }
 *                          IDs may be numeric or gid:// strings; both are normalized.
 */

export interface TierCheckoutTarget {
  variantId: string;
  sellingPlanId: string;
}

export interface ShopifyConfig {
  storeDomain: string;
  tierMap: Record<string, TierCheckoutTarget>;
}

function numericId(id: string): string {
  const match = id.match(/(\d+)\s*$/);
  return match ? match[1] : id;
}

export function getShopifyConfig(): ShopifyConfig | null {
  const storeDomain = process.env.SHOPIFY_STORE_DOMAIN?.trim();
  const rawMap = process.env.SHOPIFY_TIER_MAP?.trim();
  if (!storeDomain || !rawMap) return null;
  try {
    const parsed = JSON.parse(rawMap) as Record<string, TierCheckoutTarget>;
    const tierMap: Record<string, TierCheckoutTarget> = {};
    for (const [tierId, target] of Object.entries(parsed)) {
      if (target?.variantId && target?.sellingPlanId) {
        tierMap[tierId] = {
          variantId: numericId(String(target.variantId)),
          sellingPlanId: numericId(String(target.sellingPlanId)),
        };
      }
    }
    if (Object.keys(tierMap).length === 0) return null;
    return { storeDomain: storeDomain.replace(/^https?:\/\//, "").replace(/\/$/, ""), tierMap };
  } catch {
    return null;
  }
}

export function isShopifyConfigured(): boolean {
  return getShopifyConfig() !== null;
}
