import { NextResponse } from "next/server";
import { buildCheckoutUrl } from "@/lib/shopify/checkout";

export const runtime = "nodejs";

/**
 * POST /api/checkout
 * Body: { tierId, email, company, industry, vendorIds, deliveryDay }
 *
 * Returns { checkoutUrl } when Shopify is configured (the client redirects
 * there to complete payment on Shopify's hosted checkout), or
 * { checkoutUrl: null } pre-connection so onboarding falls back to the local
 * pending-checkout flow.
 *
 * TODO(phase-b): persist the pending subscription server-side so the owner
 * view can reconcile it when the Shopify orders/create webhook lands.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const tierId = typeof body.tierId === "string" ? body.tierId : "";
  if (!tierId) {
    return NextResponse.json({ error: "tierId is required" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email : undefined;
  const checkoutUrl = buildCheckoutUrl(tierId, email);
  return NextResponse.json({ checkoutUrl });
}
