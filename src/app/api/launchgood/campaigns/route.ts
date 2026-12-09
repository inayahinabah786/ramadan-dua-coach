import { NextResponse } from "next/server";
import { CATEGORIES, SORTS, isLaunchGoodConfigured, listCampaigns, type Category, type Sort } from "@/lib/launchgood.server";

export const runtime = "nodejs";

/**
 * GET /api/launchgood/campaigns?categories=food-water&sort=almost_funded&limit=6
 * Only allow-listed filters are passed on, and results are cached for an hour (LaunchGood allows 1,000 requests/hour).
 */
export async function GET(req: Request) {
  if (!isLaunchGoodConfigured()) return NextResponse.json({ campaigns: [], configured: false });
  const p = new URL(req.url).searchParams;
  const categories = (p.get("categories") ?? "")
    .split(",")
    .filter((c): c is Category => (CATEGORIES as readonly string[]).includes(c));
  const sortParam = p.get("sort");
  const sort = SORTS.find((s) => s === sortParam) as Sort | undefined;
  const limit = Math.min(Number(p.get("limit")) || 6, 12);
  try {
    const campaigns = await listCampaigns({ categories, sort, limit, zakatVerified: p.get("zakatVerified") === "true" });
    return NextResponse.json(
      { campaigns, configured: true },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch (err) {
    console.error("[launchgood]", err instanceof Error ? err.message : err);
    return NextResponse.json({ campaigns: [], configured: true, error: "LaunchGood is unavailable right now." }, { status: 200 });
  }
}
