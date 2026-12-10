import { NextResponse } from "next/server";
import { coachMode, evaluateWithGemini, evaluateWithOpenAI, mockFeedback } from "@/lib/coach.server";
import { getPhrase } from "@/lib/packs";
import { getLibraryPhrase } from "@/lib/duaLibrary.server";
import type { EvaluatePayload, EvaluateResponse, Phrase } from "@/lib/types";

export const runtime = "nodejs";

// Vercel refuses request bodies over 4.5 MB before this route runs; stay under it.
const MAX_AUDIO_BYTES = 4 * 1024 * 1024;
const MIN_AUDIO_BYTES = 1_000;

// A gentle per-visitor limit so a shared link can't run up the AI bill.
// Kept in memory, so it is per server instance: a soft guard, not a hard quota.
const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

// Daily ceilings keep the free AI quota (or a billing cap) from being used up by one person or a bot.
// Also in memory per server instance, so they are soft guards. Set COACH_DAILY_LIMIT / COACH_IP_DAILY_LIMIT to tune.
const envNum = (v: string | undefined, d: number) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
const DAILY_TOTAL = envNum(process.env.COACH_DAILY_LIMIT, 400);
const DAILY_PER_IP = envNum(process.env.COACH_IP_DAILY_LIMIT, 60);
const day = { key: "", total: 0, ips: new Map<string, number>() };

function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/** Counts one coach check against today's (UTC) ceilings. Returns "ip" or "total" when a ceiling is hit. */
function dailyLimit(req: Request): "ip" | "total" | null {
  const today = new Date().toISOString().slice(0, 10);
  if (day.key !== today) Object.assign(day, { key: today, total: 0, ips: new Map<string, number>() });
  const ip = clientIp(req);
  const mine = day.ips.get(ip) ?? 0;
  if (mine >= DAILY_PER_IP) return "ip";
  if (day.total >= DAILY_TOTAL) return "total";
  day.ips.set(ip, mine + 1);
  day.total += 1;
  return null;
}

const RESTING =
  "The coach is resting for now because lots of people are practising. You can still listen and repeat as much as you like, and try the coach again a little later.";

function rateLimited(req: Request): boolean {
  const ip = clientIp(req);
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(key);
  }
  return recent.length > RATE_LIMIT;
}

/**
 * Build the coaching payload from the app's own content, never from text sent by the browser.
 * The browser only chooses which of the phrase's own wordings (e.g. a gender variant) was practised.
 */
function trustedPayload(phrase: Phrase, sentArabic: string): EvaluatePayload {
  const options = [
    { arabic: phrase.arabic, transliteration: phrase.transliteration },
    ...(phrase.gender_variants?.options ?? []).map((o) => ({ arabic: o.arabic, transliteration: o.transliteration })),
  ];
  const chosen = options.find((o) => o.arabic === sentArabic) ?? options[0];
  return {
    phraseId: phrase.id,
    arabic: chosen.arabic,
    transliteration: chosen.transliteration,
    meaning: phrase.meaning,
    key_letters: phrase.key_letters,
    pronunciation_tip: phrase.pronunciation_tip,
  };
}

export async function GET() {
  return NextResponse.json({ ok: true, mode: coachMode() });
}

export async function POST(req: Request) {
  if (rateLimited(req)) {
    return NextResponse.json(
      { error: "You've practised a lot in a short time. Take a short break, then try again in a few minutes." },
      { status: 429 },
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Send multipart/form-data with 'audio' and 'payload'." }, { status: 400 });
  }

  const audio = form.get("audio");
  const payloadRaw = form.get("payload");
  if (!(audio instanceof Blob) || typeof payloadRaw !== "string") {
    return NextResponse.json({ error: "Missing 'audio' file or 'payload' JSON." }, { status: 400 });
  }
  // Don't send empty takes or non-audio files to the AI: there is nothing to listen to.
  const type = audio.type.toLowerCase();
  if (audio.size < MIN_AUDIO_BYTES || (type && !type.startsWith("audio/") && !type.startsWith("video/") && type !== "application/octet-stream")) {
    return NextResponse.json(
      { error: "I couldn't hear anything in that recording. Check your mic, then tap record and say the phrase again." },
      { status: 400 },
    );
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: "Recording is too long. Try a shorter take." }, { status: 413 });
  }

  let sent: Partial<EvaluatePayload>;
  try {
    sent = JSON.parse(payloadRaw) as Partial<EvaluatePayload>;
  } catch {
    return NextResponse.json({ error: "'payload' is not valid JSON." }, { status: 400 });
  }
  // Only coach phrases that exist in the app, so the endpoint can't be used as a general AI proxy.
  const phraseId = typeof sent?.phraseId === "string" ? sent.phraseId : "";
  const phrase = phraseId ? (getPhrase(phraseId) ?? (await getLibraryPhrase(phraseId))) : undefined;
  if (!phrase) {
    return NextResponse.json({ error: "Unknown phrase." }, { status: 400 });
  }
  const payload = trustedPayload(phrase, typeof sent.arabic === "string" ? sent.arabic : "");

  const mode = coachMode();
  // Only real AI checks count towards the daily ceilings; the demo mock is free.
  if (mode !== "mock") {
    const limit = dailyLimit(req);
    if (limit === "ip") {
      return NextResponse.json(
        { error: "That's a lot of practice today, mashaAllah. The coach needs a rest until tomorrow. You can keep listening and repeating." },
        { status: 429 },
      );
    }
    if (limit === "total") return NextResponse.json({ error: RESTING, resting: true }, { status: 503 });
  }
  try {
    const feedback =
      mode === "gemini"
        ? await evaluateWithGemini(audio, payload)
        : mode === "openai"
          ? await evaluateWithOpenAI(audio, payload)
          : mockFeedback(payload, audio.size);
    return NextResponse.json({ feedback, mode } satisfies EvaluateResponse);
  } catch (err) {
    console.error("[evaluate]", err);
    // Google's quota or capacity ran out even after retries: say the coach is resting, not that something broke.
    if (err instanceof Error && /Gemini error (429|503)/.test(err.message)) {
      return NextResponse.json({ error: RESTING, resting: true }, { status: 503 });
    }
    // Be honest: don't invent feedback for a recording nobody listened to.
    return NextResponse.json(
      { error: "The coach couldn't listen this time. Please try again in a moment. You can keep listening and repeating meanwhile." },
      { status: 503 },
    );
  }
}
