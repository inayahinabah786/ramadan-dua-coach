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

function rateLimited(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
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
    // Be honest: don't invent feedback for a recording nobody listened to.
    return NextResponse.json(
      { error: "The coach couldn't listen this time. Please try again in a moment. You can keep listening and repeating meanwhile." },
      { status: 503 },
    );
  }
}
