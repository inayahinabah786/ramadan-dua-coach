"use client";

import { toWaqf } from "./waqf";

/** 0.6 = slow practice speed (the browser keeps the pitch natural), 1 = normal. */
export type Speed = 0.6 | 1;
export const SLOW: Speed = 0.6;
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

/**
 * Preloaded recordings live in public/audio/[voice/]<phraseId>[-variant].mp3.
 * Slow playback uses the same file at a lower playbackRate: the old -slow.mp3 clips were only
 * 0.75–0.95x as slow (ElevenLabs can't go below 0.7), so short phrases barely changed.
 */
export function audioPathsFor(phraseId: string, variantKey?: string | null, voice: VoiceChoice = "muslim"): string[] {
  const paths: string[] = [];
  if (voice === "muslimah") {
    if (variantKey) paths.push(`/audio/muslimah/${phraseId}-${variantKey}.mp3`);
    paths.push(`/audio/muslimah/${phraseId}.mp3`);
  }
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
    // Stop on each pause with a sukūn (waqf), as a reciter would: "Allāhu akbar", not "akbaru".
    const u = new SpeechSynthesisUtterance(toWaqf(text));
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
  audio.preservesPitch = true;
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

/** Plays a qārī's ayahs back to back from `start`. Returns false if the first ayah could not load. */
async function playRecitation(
  urls: string[],
  rate: Speed,
  start = 0,
  onAyah?: (index: number, total: number) => void,
): Promise<boolean> {
  const token = playToken;
  for (let i = Math.max(0, Math.min(start, urls.length - 1)); i < urls.length; i++) {
    if (token !== playToken) return true; // stopped by the learner
    onAyah?.(i, urls.length);
    const ok = await playUrl(urls[i], rate);
    if (!ok && i === start) return false;
  }
  return true;
}

export type PlayResult = "recitation" | "file" | "spoken" | "no-voice" | "unsupported" | "stopped";

/** Plays a preloaded file if present, otherwise falls back to SpeechSynthesis. Any new play or stopAllAudio() ends it. */
export async function playPhrase(opts: {
  phraseId: string;
  variantKey?: string | null;
  arabic: string;
  rate: Speed;
  voice?: VoiceChoice;
  /** Qur'an recitation URLs, used when voice is "qari". */
  recitationUrls?: string[];
  /** Ayah to start from (0-based), for the qārī voice. */
  startAyah?: number;
  /** Called as each qārī ayah starts. */
  onAyah?: (index: number, total: number) => void;
}): Promise<PlayResult> {
  stopAllAudio();
  const token = playToken;
  if (opts.voice === "qari" && opts.recitationUrls?.length) {
    if (await playRecitation(opts.recitationUrls, opts.rate, opts.startAyah, opts.onAyah)) {
      return token === playToken ? "recitation" : "stopped";
    }
    // Stopped while the first ayah was loading: don't fall back to the recording.
    if (token !== playToken) return "stopped";
  }
  const fileVoice = opts.voice === "muslimah" ? "muslimah" : "muslim";
  for (const src of audioPathsFor(opts.phraseId, opts.variantKey, fileVoice)) {
    if (await exists(src)) {
      if (token !== playToken) return "stopped";
      const audio = new Audio(src);
      audio.playbackRate = opts.rate;
      audio.preservesPitch = true;
      currentAudio = audio;
      await new Promise<void>((resolve) => {
        audio.onended = () => resolve();
        audio.onpause = () => resolve(); // stopped by the learner
        audio.onerror = () => resolve();
        audio.play().catch(() => resolve());
      });
      return token === playToken ? "file" : "stopped";
    }
  }
  if (token !== playToken) return "stopped";
  const spoken = await speakArabic(opts.arabic, opts.rate);
  return token === playToken ? spoken : "stopped";
}
