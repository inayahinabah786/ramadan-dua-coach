import type { RecitationRef } from "./types";

export interface Recitation {
  urls: string[];
  reciter: string;
  credit: string;
  creditUrl: string;
}

const cache = new Map<string, Promise<Recitation | null>>();

/**
 * Fetches a real qārī's ayah-by-ayah audio for a Qur'an phrase from our server route,
 * which calls the Quran Foundation API. Resolves null when it isn't available
 * (no credentials, offline, API error), so the app uses its own recordings instead.
 */
export function loadRecitation(ref: RecitationRef | null | undefined): Promise<Recitation | null> {
  if (!ref) return Promise.resolve(null);
  const key = `${ref.surah}:${ref.ayah_from}-${ref.ayah_to}`;
  let pending = cache.get(key);
  if (!pending) {
    pending = fetch(`/api/recitation?surah=${ref.surah}&from=${ref.ayah_from}&to=${ref.ayah_to}`)
      .then((res) => (res.ok ? (res.json() as Promise<Recitation>) : null))
      .then((r) => (r && r.urls.length > 0 ? r : null))
      .catch(() => null);
    pending.then((r) => {
      if (!r) cache.delete(key); // try again next time
    });
    cache.set(key, pending);
  }
  return pending;
}
