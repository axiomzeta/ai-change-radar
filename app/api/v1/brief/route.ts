import { NextResponse } from "next/server";
import { LATEST_BRIEF } from "@/lib/pipeline-data";
import { requireV1Token } from "@/lib/api-v1";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/v1/brief — latest published weekly brief for companion apps
 * (AZxAI Navigator). Bearer auth via RADAR_API_TOKEN.
 */
export async function GET(request: Request) {
  const denied = requireV1Token(request);
  if (denied) return denied;
  return NextResponse.json(
    {
      weekOf: LATEST_BRIEF.weekOf,
      generatedAt: LATEST_BRIEF.generatedAt,
      draft: LATEST_BRIEF.draft,
      items: LATEST_BRIEF.items,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
