import { NextResponse } from "next/server";
import { RECITER, getRecitationUrls, isKnownRecitation, isQuranFoundationConfigured } from "@/lib/quranFoundation.server";

export const runtime = "nodejs";

/** GET /api/recitation?surah=1&from=1&to=7 → { urls, reciter, credit, creditUrl } */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const ref = {
    surah: Number(params.get("surah")),
    ayah_from: Number(params.get("from")),
    ayah_to: Number(params.get("to")),
  };
  if (!isKnownRecitation(ref)) return NextResponse.json({ error: "Unknown ayah range" }, { status: 400 });

  const urls = isQuranFoundationConfigured() ? await getRecitationUrls(ref) : [];
  return NextResponse.json(
    { urls, reciter: RECITER.name, credit: RECITER.credit, creditUrl: RECITER.creditUrl },
    { headers: { "Cache-Control": urls.length ? "public, s-maxage=86400, stale-while-revalidate=86400" : "no-store" } },
  );
}
