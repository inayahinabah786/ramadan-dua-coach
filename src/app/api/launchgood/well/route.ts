import { NextResponse } from "next/server";
import { getWellCampaign } from "@/lib/launchgood.server";

export const runtime = "nodejs";

/** GET /api/launchgood/well: The Giving Well's own LaunchGood campaign for the Community Well, or null. */
export async function GET() {
  const campaign = await getWellCampaign();
  return NextResponse.json(
    { campaign },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}
