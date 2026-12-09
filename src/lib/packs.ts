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

/** Name of the pack that shows The Giving Well Du'a Library (/library). */
export const DUA_LIBRARY_NAME = "From The Giving Well";

export const allPhraseIds = packs.flatMap((p) => p.phrases.map((ph) => ph.id));

export const DELIVERY_LABELS: Record<Delivery, { label: string; icon: string; className: string }> = {
  say_out_loud: { label: "Say out loud", icon: "🔊", className: "bg-gold-pale text-espresso ring-gold" },
  say_quietly: { label: "Say quietly", icon: "🤫", className: "bg-forest-mist text-forest ring-forest/30" },
  before_stepping_in: { label: "Before stepping in", icon: "🚪", className: "bg-sand text-espresso ring-gold/60" },
  after_stepping_out: { label: "After stepping out", icon: "👣", className: "bg-bone text-espresso ring-espresso/30" },
  say_in_reply: { label: "Say in reply", icon: "💬", className: "bg-forest text-bone ring-forest" },
};

/** Split Arabic into words for word chips (drops Arabic/Latin punctuation). */
export function splitArabicWords(arabic: string): string[] {
  return arabic
    .replace(/[،,.؟?!:;]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function getPackForPhrase(id: string): Pack | undefined {
  return packs.find((p) => p.phrases.some((ph) => ph.id === id));
}
