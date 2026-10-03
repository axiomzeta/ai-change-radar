import { NextResponse } from "next/server";
import { PENDING_ITEMS } from "@/lib/pipeline-data";
import { requireV1Token } from "@/lib/api-v1";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/v1/alerts — pending "act" severity changes for companion apps
 * (AZxAI Navigator alert surface). Bearer auth via RADAR_API_TOKEN.
 */
export async function GET(request: Request) {
  const denied = requireV1Token(request);
  if (denied) return denied;
  const alerts = PENDING_ITEMS.filter((i) => i.severity === "act").map((i) => ({
    id: i.id,
    vendorId: i.vendorId,
    vendorName: i.vendorName,
    kind: i.kind,
    headline: i.headline,
    whatChanged: i.whatChanged,
    whoIsAffected: i.whoIsAffected,
    nextStep: i.nextStep,
    sourceUrl: i.sourceUrl,
    sourceLabel: i.sourceLabel,
    detectedAt: i.detectedAt,
  }));
  return NextResponse.json(
    { alerts, count: alerts.length },
    { headers: { "Cache-Control": "no-store" } }
  );
}
