import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Shared bearer-token gate for the /api/v1 companion endpoints.
 * Set RADAR_API_TOKEN in the service environment; endpoints return 503
 * until it is configured and 401 for a missing/wrong token.
 */
export function requireV1Token(request: Request): Response | null {
  const expected = process.env.RADAR_API_TOKEN;
  if (!expected) {
    return Response.json({ error: "api_not_configured" }, { status: 503 });
  }
  const header = request.headers.get("authorization") ?? "";
  const presented = header.startsWith("Bearer ") ? header.slice(7) : "";
  const a = createHash("sha256").update(presented).digest();
  const b = createHash("sha256").update(expected).digest();
  if (!timingSafeEqual(a, b)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  return null;
}
