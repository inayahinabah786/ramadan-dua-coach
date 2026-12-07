import data from "../../data/ramadan_dua_coach_pack.json";
import type { Delivery, PackFile, Pack, Phrase } from "./types";

export const packFile = data as PackFile;
export const packs: Pack[] = packFile.packs;

export function getPack(id: string): Pack | undefined {
  return packs.find((p) => p.id === id);
}

export function getPhrase(id: string): Phrase | undefined {
  for (const p of packs) {
    const found = p.phrases.find((ph) => ph.id === id);
    if (found) return found;
  }
  return undefined;
}

export const allPhraseIds = packs.flatMap((p) => p.phrases.map((ph) => ph.id));

export const DELIVERY_LABELS: Record<Delivery, { label: string; icon: string; className: string }> = {
  say_out_loud: { label: "Say out loud", icon: "🔊", className: "bg-amber-100 text-amber-900 ring-amber-300" },
  say_quietly: { label: "Say quietly", icon: "🤫", className: "bg-indigo-100 text-indigo-900 ring-indigo-300" },
  before_stepping_in: { label: "Before stepping in", icon: "🚪", className: "bg-sky-100 text-sky-900 ring-sky-300" },
  after_stepping_out: { label: "After stepping out", icon: "👣", className: "bg-teal-100 text-teal-900 ring-teal-300" },
  say_in_reply: { label: "Say in reply", icon: "💬", className: "bg-rose-100 text-rose-900 ring-rose-300" },
};

/** Split Arabic into words for word chips (drops Arabic/Latin punctuation). */
export function splitArabicWords(arabic: string): string[] {
  return arabic
    .replace(/[،,.؟?!:;]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}
