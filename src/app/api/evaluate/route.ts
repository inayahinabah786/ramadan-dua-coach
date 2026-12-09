import { NextResponse } from "next/server";
import { coachMode, evaluateWithGemini, evaluateWithOpenAI, mockFeedback } from "@/lib/coach.server";
import { getPhrase } from "@/lib/packs";
import { isLibraryPhrase } from "@/lib/duaLibrary.server";
import type { EvaluatePayload, EvaluateResponse } from "@/lib/types";

export const runtime = "nodejs";

const MAX_AUDIO_BYTES = 8 * 1024 * 1024;

export async function GET() {
  return NextResponse.json({ ok: true, mode: coachMode() });
}

export async function POST(req: Request) {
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
  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: "Recording is too long. Try a shorter take." }, { status: 413 });
  }

  let payload: EvaluatePayload;
  try {
    payload = JSON.parse(payloadRaw) as EvaluatePayload;
  } catch {
    return NextResponse.json({ error: "'payload' is not valid JSON." }, { status: 400 });
  }
  // Only coach phrases that exist in the pack, so the endpoint can't be used as a general AI proxy.
  if (
    !payload?.phraseId ||
    typeof payload.arabic !== "string" ||
    !(getPhrase(payload.phraseId) || (await isLibraryPhrase(payload.phraseId)))
  ) {
    return NextResponse.json({ error: "Unknown phrase." }, { status: 400 });
  }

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
    // Never leave the learner hanging: fall back to gentle mock feedback.
    return NextResponse.json(
      { feedback: mockFeedback(payload, audio.size), mode: "mock", warning: "AI coach unavailable, showing practice feedback." },
      { status: 200 },
    );
  }
}
