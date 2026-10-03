import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * POST /api/shopify/webhooks
 *
 * Receives Shopify webhooks (orders/create, subscription contracts, app
 * uninstall, etc.). When SHOPIFY_WEBHOOK_SECRET is set, the HMAC signature
 * is verified before anything is trusted. Event handling lands with the
 * Shopify connection (Phase B) — today the endpoint authenticates and
 * acknowledges so subscriptions can be registered against it.
 */
export async function POST(request: Request) {
  const rawBody = await request.text();
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;

  if (secret) {
    const header = request.headers.get("x-shopify-hmac-sha256") ?? "";
    const digest = createHmac("sha256", secret).update(rawBody, "utf8").digest("base64");
    const a = Buffer.from(digest);
    const b = Buffer.from(header);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }
  }

  const topic = request.headers.get("x-shopify-topic") ?? "unknown";
  const shop = request.headers.get("x-shopify-shop-domain") ?? "unknown";
  console.log(`[shopify-webhook] ${topic} from ${shop} (${rawBody.length} bytes)`);

  // TODO(phase-b): route topics —
  //   orders/create              → mark onboarding active, schedule first brief
  //   subscription contract events → sync tier/vendor entitlements
  //   customers/data_request etc. → compliance handlers
  return NextResponse.json({ ok: true });
}
