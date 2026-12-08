"use client";

export type Speed = 0.75 | 1;
/** "qari" = real Qur'an recitation (only offered on phrases that have a `recitation` ref). */
export type VoiceChoice = "muslim" | "muslimah" | "qari";

const VOICE_STORAGE_KEY = "rdc_voice_choice";
const audioFileCache = new Map<string, boolean>();

/** The saved choice, or null if the learner has never picked one. */
export function getSavedVoice(): VoiceChoice | null {
  if (typeof window === "undefined") return null;
  const saved = window.localStorage.getItem(VOICE_STORAGE_KEY);
  return saved === "muslim" || saved === "muslimah" || saved === "qari" ? saved : null;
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
/** Bumped on every stop so an ayah-by-ayah sequence knows to quit. */
let playToken = 0;

export function stopAllAudio() {
  playToken++;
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

/** Plays one URL to the end. Resolves false if it could not start (offline, CDN error). */
function playUrl(src: string, rate: Speed): Promise<boolean> {
  const audio = new Audio(src);
  audio.playbackRate = rate;
  currentAudio = audio;
  return new Promise((resolve) => {
    let started = false;
    audio.onplaying = () => (started = true);
    audio.onended = () => resolve(true);
    // Stopped by the learner (another play, or leaving the card): settle so the sequence can quit.
    audio.onpause = () => {
      if (!audio.ended) resolve(true);
    };
    audio.onerror = () => resolve(started);
    audio.play().catch(() => resolve(false));
  });
}

/** Plays a qārī's ayahs back to back. Returns false if the first ayah could not load. */
async function playRecitation(urls: string[], rate: Speed): Promise<boolean> {
  const token = playToken;
  for (let i = 0; i < urls.length; i++) {
    if (token !== playToken) return true; // stopped by the learner
    const ok = await playUrl(urls[i], rate);
    if (!ok && i === 0) return false;
  }
  return true;
}

/** Plays a preloaded file if present, otherwise falls back to SpeechSynthesis. */
export async function playPhrase(opts: {
  phraseId: string;
  variantKey?: string | null;
  arabic: string;
  rate: Speed;
  voice?: VoiceChoice;
  /** Qur'an recitation URLs, used when voice is "qari". */
  recitationUrls?: string[];
}): Promise<"recitation" | "file" | "spoken" | "no-voice" | "unsupported"> {
  stopAllAudio();
  if (opts.voice === "qari" && opts.recitationUrls?.length) {
    const token = playToken;
    if (await playRecitation(opts.recitationUrls, opts.rate)) return "recitation";
    // Stopped while the first ayah was loading: don't fall back to the recording.
    if (token !== playToken) return "recitation";
  }
  const fileVoice = opts.voice === "muslimah" ? "muslimah" : "muslim";
  for (const src of audioPathsFor(opts.phraseId, opts.variantKey, fileVoice, opts.rate)) {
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
