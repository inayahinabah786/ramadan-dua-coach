import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { splitArabicWords } from "./packs";
import type { CoachFeedback, EvaluatePayload, WordFeedback, WordStatus } from "./types";

// ---------- Prompt loading (from prompts/pronunciation_coach_prompt.md) ----------

interface CoachPrompt {
  system: string;
  schema: Record<string, unknown>;
  userTemplate: string;
}

let promptCache: CoachPrompt | null = null;

function extractFence(md: string, lang: string): string {
  const re = new RegExp("```" + lang + "\\n([\\s\\S]*?)\\n```");
  const m = md.match(re);
  if (!m) throw new Error(`Missing \`\`\`${lang} block in pronunciation_coach_prompt.md`);
  return m[1].trim();
}

export async function loadCoachPrompt(): Promise<CoachPrompt> {
  if (promptCache) return promptCache;
  const md = await readFile(path.join(process.cwd(), "prompts", "pronunciation_coach_prompt.md"), "utf8");
  const userSection = md.split("## User message template")[1] ?? "";
  promptCache = {
    system: extractFence(md, "system-prompt"),
    schema: JSON.parse(extractFence(md, "json")) as Record<string, unknown>,
    userTemplate: extractFence(userSection, ""),
  };
  return promptCache;
}

export function buildUserMessage(template: string, p: EvaluatePayload): string {
  const words = splitArabicWords(p.arabic);
  return template
    .replace("{arabic}", p.arabic)
    .replace("{transliteration}", p.transliteration)
    .replace("{meaning}", p.meaning)
    .replace("{key_letters}", p.key_letters.map((k) => `${k.letter} (${k.name}): ${k.hint}`).join("; "))
    .replace("{pronunciation_tip}", p.pronunciation_tip)
    .replace("{words}", words.join(" | "));
}

// ---------- Safety net: keep feedback warm, aligned and single-tip ----------

const HARSH = /\b(wrong|fail(ed|ure)?|incorrect|bad)\b|\d+\s*%|\b\d+\s*\/\s*\d+\b/gi;

function soften(s: string): string {
  return s.replace(HARSH, "").replace(/\s{2,}/g, " ").trim();
}

function firstSentence(s: string): string {
  const m = s.match(/^[^.!?]*[.!?]/);
  return (m ? m[0] : s).trim();
}

/** Shown when nobody could be heard: every word "missing", never praise for a silent take. */
export function couldNotHearFeedback(p: EvaluatePayload): CoachFeedback {
  return sanitizeFeedback(
    {
      encouragement: "I couldn't quite hear you that time, and that's okay.",
      word_feedback: splitArabicWords(p.arabic).map((w) => ({ word: w, transliteration: "", status: "missing", note: "" })),
      single_tip: "Hold your phone a little closer and say the phrase at a comfortable volume.",
      focus_word: "",
    },
    p,
  );
}

type ModelFeedback = Partial<CoachFeedback> & { heard_text?: unknown; speech_detected?: unknown };

/** The model's answer, unless it says it heard no speech: then the gentle "couldn't hear" result. */
function fromModel(raw: unknown, p: EvaluatePayload): CoachFeedback {
  const r = (raw ?? {}) as ModelFeedback;
  const heard = typeof r.heard_text === "string" ? r.heard_text.trim() : "";
  if (r.speech_detected === false || !heard) return couldNotHearFeedback(p);
  const feedback = sanitizeFeedback(r, p);
  // If none of the target words appear in what was heard, the learner said something else:
  // don't let a "good" stand for a word nobody said.
  const heardWords = new Set(splitArabicWords(heard).map(bareArabic));
  const anyHeard = feedback.word_feedback.some((w) => heardWords.has(bareArabic(w.word)));
  if (!anyHeard) {
    for (const w of feedback.word_feedback) if (w.status === "good") w.status = "missing";
  }
  return feedback;
}

/** Arabic without tashkeel, tatweel or alef/yā/tā marbūṭa spelling differences, for loose matching. */
function bareArabic(word: string): string {
  return word
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .replace(/\u0629/g, "\u0647")
    .replace(/[^\u0621-\u064A]/g, "");
}

export function sanitizeFeedback(raw: unknown, p: EvaluatePayload): CoachFeedback {
  const r = (raw ?? {}) as Partial<CoachFeedback>;
  const targetWords = splitArabicWords(p.arabic);
  const translitWords = p.transliteration.split(/\s+/);
  const modelWords = Array.isArray(r.word_feedback) ? r.word_feedback : [];
  const valid: WordStatus[] = ["good", "polish", "missing"];

  // Always one chip per target word, in order, even if the model drifted.
  const word_feedback: WordFeedback[] = targetWords.map((w, i) => {
    const m = modelWords[i] as Partial<WordFeedback> | undefined;
    return {
      word: w,
      transliteration: (m?.transliteration || (translitWords.length === targetWords.length ? translitWords[i] : "")).replace(/[,،]/g, ""),
      status: m && valid.includes(m.status as WordStatus) ? (m.status as WordStatus) : "missing",
      note: soften(m?.note ?? ""),
    };
  });

  return {
    encouragement: soften(r.encouragement || "Beautiful effort. Every time you say it out loud, it gets more natural."),
    word_feedback,
    single_tip: firstSentence(soften(r.single_tip || p.pronunciation_tip)),
    focus_word: typeof r.focus_word === "string" ? r.focus_word : "",
  };
}

// ---------- Mock coach (MOCK_COACH=true, or no API key) ----------

const ENCOURAGEMENTS = [
  "MashaAllah, that was clear and confident!",
  "Lovely effort. Your rhythm is really coming together.",
  "Beautiful! You kept every word flowing nicely.",
  "Great job saying it out loud. That's the hardest step.",
];

export function mockFeedback(p: EvaluatePayload, audioBytes: number): CoachFeedback {
  const words = splitArabicWords(p.arabic);
  if (audioBytes < 1500) return couldNotHearFeedback(p);
  // Pick a word that contains one of the key letters to "polish" about half the time.
  const keyLetters = p.key_letters.map((k) => k.letter);
  const focusIdx = words.findIndex((w) => keyLetters.some((l) => w.includes(l)));
  const polish = focusIdx >= 0 && Math.random() < 0.5;
  const focusLetter = polish ? p.key_letters.find((k) => words[focusIdx].includes(k.letter)) : undefined;
  return sanitizeFeedback(
    {
      encouragement: ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)],
      word_feedback: words.map((w, i) => ({
        word: w,
        transliteration: "",
        status: polish && i === focusIdx ? "polish" : "good",
        note: polish && i === focusIdx && focusLetter ? `Give the ${focusLetter.name} a little more shape.` : "",
      })),
      single_tip: polish && focusLetter ? focusLetter.hint : "Keep that same calm pace and let the words join smoothly.",
      focus_word: polish ? words[focusIdx] : "",
    },
    p,
  );
}

// ---------- Gemini (native audio understanding) ----------

/** Gemini's responseSchema uses an OpenAPI subset: no additionalProperties. */
function toGeminiSchema(schema: unknown): unknown {
  if (Array.isArray(schema)) return schema.map(toGeminiSchema);
  if (schema && typeof schema === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(schema)) {
      if (k === "additionalProperties") continue;
      out[k] = toGeminiSchema(v);
    }
    // Make Gemini write fields in schema order, so it notes what it heard before judging.
    const props = (schema as { properties?: unknown }).properties;
    if (props && typeof props === "object") out.propertyOrdering = Object.keys(props);
    return out;
  }
  return schema;
}

/** Browsers and tools sometimes send no type (application/octet-stream): read it from the file's first bytes. */
function audioMimeType(declared: string, bytes: Buffer): string {
  const t = declared.split(";")[0].trim().toLowerCase();
  if (t.startsWith("audio/") || t.startsWith("video/")) return t.replace(/^video\//, "audio/");
  const head = bytes.subarray(0, 12);
  const ascii = head.toString("latin1");
  if (head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3) return "audio/webm";
  if (ascii.startsWith("OggS")) return "audio/ogg";
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WAVE") return "audio/wav";
  if (ascii.startsWith("fLaC")) return "audio/flac";
  if (ascii.slice(4, 8) === "ftyp") return "audio/mp4";
  if (ascii.startsWith("ID3") || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0)) return "audio/mpeg";
  return "audio/webm";
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function evaluateWithGemini(audio: Blob, p: EvaluatePayload): Promise<CoachFeedback> {
  const bytes = Buffer.from(await audio.arrayBuffer());
  // A take this small holds no speech; don't spend a Gemini call (it rejects empty media anyway).
  if (bytes.length < 1500) return couldNotHearFeedback(p);

  const prompt = await loadCoachPrompt();
  const primary = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  // A second model has its own quota and capacity, so it can answer when the first is busy or rate-limited.
  const fallback = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash";
  const body = JSON.stringify({
    system_instruction: { parts: [{ text: prompt.system }] },
    contents: [
      {
        role: "user",
        parts: [
          { text: buildUserMessage(prompt.userTemplate, p) },
          { inline_data: { mime_type: audioMimeType(audio.type || "", bytes), data: bytes.toString("base64") } },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.3,
      responseMimeType: "application/json",
      responseSchema: toGeminiSchema(prompt.schema),
    },
  });
  const call = (model: string) =>
    fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
      body,
    });
  const busy = (r: Response) => r.status === 429 || r.status >= 500;

  // Gemini answers 429 (quota) or 503 (high demand) at busy moments: retry once, then try the fallback model.
  let res = await call(primary);
  if (busy(res)) {
    console.warn(`[evaluate] Gemini ${primary} ${res.status}, retrying`);
    await sleep(1000);
    res = await call(primary);
  }
  if (busy(res) && fallback && fallback !== primary) {
    console.warn(`[evaluate] Gemini ${primary} ${res.status}, trying ${fallback}`);
    res = await call(fallback);
  }
  if (!res.ok) throw new Error(`Gemini error ${res.status}: ${(await res.text()).slice(0, 600)}`);
  const json = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = json.candidates?.[0]?.content?.parts?.map((x) => x.text ?? "").join("") ?? "{}";
  return fromModel(JSON.parse(text), p);
}

// ---------- OpenAI (transcribe, then judge with strict JSON schema) ----------

export async function evaluateWithOpenAI(audio: Blob, p: EvaluatePayload): Promise<CoachFeedback> {
  const prompt = await loadCoachPrompt();
  const key = process.env.OPENAI_API_KEY!;
  const ext = (audio.type || "audio/webm").includes("mp4") ? "mp4" : (audio.type || "").includes("ogg") ? "ogg" : "webm";

  const form = new FormData();
  form.append("file", audio, `recording.${ext}`);
  form.append("model", process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-transcribe");
  form.append("language", "ar");
  const tr = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });
  if (!tr.ok) throw new Error(`OpenAI transcription error ${tr.status}: ${(await tr.text()).slice(0, 300)}`);
  const transcript = ((await tr.json()) as { text?: string }).text ?? "";
  if (!transcript.trim()) return couldNotHearFeedback(p);

  const chat = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        { role: "system", content: prompt.system },
        {
          role: "user",
          content:
            buildUserMessage(prompt.userTemplate, p) +
            `\n\nYou cannot hear the audio directly. Here is an automatic Arabic transcript of what the learner said: "${transcript}". ` +
            "Judge from the transcript; be generous, because transcription can miss subtle sounds.",
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "coach_feedback", strict: true, schema: prompt.schema },
      },
    }),
  });
  if (!chat.ok) throw new Error(`OpenAI error ${chat.status}: ${(await chat.text()).slice(0, 300)}`);
  const cj = (await chat.json()) as { choices?: { message?: { content?: string } }[] };
  return fromModel(JSON.parse(cj.choices?.[0]?.message?.content ?? "{}"), p);
}

export function coachMode(): "mock" | "gemini" | "openai" {
  if (process.env.MOCK_COACH === "true") return "mock";
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.OPENAI_API_KEY) return "openai";
  return "mock";
}
