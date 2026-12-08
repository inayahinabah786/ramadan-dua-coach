import alafasy from "../../data/recitations/alafasy_ayah_by_ayah.json";
import type { RecitationRef } from "./types";

export interface RecitedAyah {
  surah: number;
  ayah: number;
  audio_url: string;
}

export interface RecitationSet {
  id: string;
  reciter: string;
  reciter_short: string;
  riwayah: string;
  source: string;
  source_url: string;
  licence: string;
  notes: string;
  ayahs: RecitedAyah[];
}

export const recitation = alafasy as RecitationSet;

/** Audio URLs for a phrase's ayah range, in order. Empty if any ayah is missing. */
export function recitationUrls(ref: RecitationRef | null | undefined): string[] {
  if (!ref) return [];
  const urls: string[] = [];
  for (let n = ref.ayah_from; n <= ref.ayah_to; n++) {
    const hit = recitation.ayahs.find((a) => a.surah === ref.surah && a.ayah === n);
    if (!hit) return [];
    urls.push(hit.audio_url);
  }
  return urls;
}
