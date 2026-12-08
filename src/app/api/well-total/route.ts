import { NextResponse } from "next/server";
import { getWellTotals } from "@/lib/wellTotals.server";

export const runtime = "nodejs";
export const revalidate = 3600;

export async function GET() {
  const totals = await getWellTotals();
  return NextResponse.json(totals, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
