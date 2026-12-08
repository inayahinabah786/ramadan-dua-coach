"use client";

export type Speed = 0.75 | 1;
export type VoiceChoice = "muslim" | "muslimah";

const VOICE_STORAGE_KEY = "rdc_voice_choice";
const audioFileCache = new Map<string, boolean>();

export function getSavedVoice(): VoiceChoice {
  if (typeof window === "undefined") return "muslim";
  return window.localStorage.getItem(VOICE_STORAGE_KEY) === "muslimah" ? "muslimah" : "muslim";
}

export function saveVoice(voice: VoiceChoice) {
  if (typeof window !== "undefined") window.localStorage.setItem(VOICE_STORAGE_KEY, voice);
}

/** Preloaded recordings live in public/audio/[voice/]<phraseId>[-variant][-slow].mp3 */
export function audioPathsFor(
  phraseId: string,
  variantKey?: string | null,
  voice: VoiceChoice = "muslim",
  rate: Speed = 1,
): string[] {
  const paths: string[] = [];
  const slow = rate === 0.75;
  if (voice === "muslimah") {
    if (slow && variantKey) paths.push(`/audio/muslimah/${phraseId}-${variantKey}-slow.mp3`);
    if (slow) paths.push(`/audio/muslimah/${phraseId}-slow.mp3`);
    if (variantKey) paths.push(`/audio/muslimah/${phraseId}-${variantKey}.mp3`);
    paths.push(`/audio/muslimah/${phraseId}.mp3`);
  }
  if (slow && variantKey) paths.push(`/audio/${phraseId}-${variantKey}-slow.mp3`);
  if (slow) paths.push(`/audio/${phraseId}-slow.mp3`);
  if (variantKey) paths.push(`/audio/${phraseId}-${variantKey}.mp3`);
  paths.push(`/audio/${phraseId}.mp3`);
  return paths;
}

async function exists(src: string): Promise<boolean> {
  if (audioFileCache.has(src)) return audioFileCache.get(src)!;
  try {
    const res = await fetch(src, { method: "HEAD" });
    const ok = res.ok && (res.headers.get("content-type") ?? "").startsWith("audio");
    audioFileCache.set(src, ok);
    return ok;
  } catch {
    audioFileCache.set(src, false);
    return false;
  }
}

let currentAudio: HTMLAudioElement | null = null;

export function stopAllAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

function pickArabicVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === "ar-SA") ??
    voices.find((v) => v.lang.toLowerCase().startsWith("ar"))
  );
}

/** Wait briefly for voices to load (Chrome loads them asynchronously). */
function voicesReady(): Promise<void> {
  return new Promise((resolve) => {
    if (window.speechSynthesis.getVoices().length > 0) return resolve();
    const done = () => resolve();
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 800);
  });
}

export function hasArabicVoice(): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  return !!pickArabicVoice();
}

export async function speakArabic(text: string, rate: Speed = 1): Promise<"spoken" | "no-voice" | "unsupported"> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return "unsupported";
  await voicesReady();
  const synth = window.speechSynthesis;
  synth.cancel();
  const voice = pickArabicVoice();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ar-SA";
    if (voice) u.voice = voice;
    u.rate = rate;
    u.onend = () => resolve(voice ? "spoken" : "no-voice");
    u.onerror = () => resolve(voice ? "spoken" : "no-voice");
    synth.speak(u);
    // Some browsers never fire onend; don't hang the UI.
    setTimeout(() => resolve(voice ? "spoken" : "no-voice"), Math.max(4000, text.length * 180 / rate));
  });
}

/** Plays a preloaded file if present, otherwise falls back to SpeechSynthesis. */
export async function playPhrase(opts: {
  phraseId: string;
  variantKey?: string | null;
  arabic: string;
  rate: Speed;
  voice?: VoiceChoice;
}): Promise<"file" | "spoken" | "no-voice" | "unsupported"> {
  stopAllAudio();
  for (const src of audioPathsFor(opts.phraseId, opts.variantKey, opts.voice, opts.rate)) {
    if (await exists(src)) {
      const audio = new Audio(src);
      audio.playbackRate = src.endsWith("-slow.mp3") ? 1 : opts.rate;
      currentAudio = audio;
      await new Promise<void>((resolve) => {
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.play().catch(() => resolve());
      });
      return "file";
    }
  }
  return speakArabic(opts.arabic, opts.rate);
}
