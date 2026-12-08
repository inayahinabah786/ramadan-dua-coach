import "server-only";
import { packs } from "./packs";
import type { RecitationRef } from "./types";

/**
 * Qur'an recitation audio from the Quran Foundation Content API (OAuth2 client credentials).
 * Docs: https://api-docs.quran.foundation/docs/quickstart/
 * Terms: https://api-docs.quran.foundation/legal/developer-terms/
 *
 * The client secret stays on the server. The browser only ever sees the audio file URLs.
 */

const HOSTS = {
  production: { oauth: "https://oauth2.quran.foundation", api: "https://apis.quran.foundation" },
  prelive: { oauth: "https://prelive-oauth2.quran.foundation", api: "https://apis-prelive.quran.foundation" },
} as const;

/** The API returns ayah audio paths relative to this host. */
const AUDIO_BASE_URL = "https://verses.quran.com";

/** Mishari Rashid al-ʿAfāsī, Murattal (Quran Foundation recitation id 7). */
const DEFAULT_RECITATION_ID = "7";

export const RECITER = {
  name: "Mishari Rashid al-ʿAfāsī",
  credit: "Quran Foundation",
  creditUrl: "https://quran.foundation",
};

function config() {
  const clientId = process.env.QF_CLIENT_ID?.trim();
  const clientSecret = process.env.QF_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  const env = process.env.QF_ENV?.trim() === "prelive" ? "prelive" : "production";
  const recitationId = process.env.QF_RECITATION_ID?.trim() || DEFAULT_RECITATION_ID;
  return { clientId, clientSecret, recitationId, ...HOSTS[env] };
}

export function isQuranFoundationConfigured() {
  return config() !== null;
}

/** Only ayah ranges used by a phrase in the app can be requested, so the route is not an open proxy. */
export function isKnownRecitation(ref: RecitationRef) {
  return packs.some((pack) =>
    pack.phrases.some(
      (p) =>
        p.recitation?.surah === ref.surah &&
        p.recitation.ayah_from === ref.ayah_from &&
        p.recitation.ayah_to === ref.ayah_to,
    ),
  );
}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getToken(cfg: NonNullable<ReturnType<typeof config>>): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const res: Response = await fetch(`${cfg.oauth}/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    // New server apps get granular scopes; older credentials hold the legacy "content" scope.
    body: new URLSearchParams({ grant_type: "client_credentials", scope: process.env.QF_SCOPE?.trim() || "content.audio.read" }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Quran Foundation token request failed (${res.status})`);
  const json = (await res.json()) as { access_token: string; expires_in?: number };
  cachedToken = { value: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000 };
  return json.access_token;
}

interface AudioFile {
  verse_key: string;
  url: string;
}

/**
 * Audio URLs for an ayah range, in order. Returns [] when not configured or on any error,
 * so the app falls back to its own recordings.
 */
export async function getRecitationUrls(ref: RecitationRef): Promise<string[]> {
  const cfg = config();
  if (!cfg) return [];
  try {
    const token = await getToken(cfg);
    const res: Response = await fetch(
      `${cfg.api}/content/api/v4/recitations/${cfg.recitationId}/by_chapter/${ref.surah}?per_page=300`,
      {
        headers: { "x-auth-token": token, "x-client-id": cfg.clientId },
        // Under the terms' one-week limit on caching Quran Foundation content.
        next: { revalidate: 86_400 },
      },
    );
    if (!res.ok) {
      if (res.status === 401) cachedToken = null;
      throw new Error(`Quran Foundation audio request failed (${res.status})`);
    }
    const json = (await res.json()) as { audio_files?: AudioFile[] };
    const byKey = new Map((json.audio_files ?? []).map((f) => [f.verse_key, f.url]));
    const urls: string[] = [];
    for (let n = ref.ayah_from; n <= ref.ayah_to; n++) {
      const url = byKey.get(`${ref.surah}:${n}`);
      if (!url) return [];
      urls.push(/^https?:\/\//.test(url) ? url : `${AUDIO_BASE_URL}/${url.replace(/^\/+/, "")}`);
    }
    return urls;
  } catch (err) {
    console.error("[recitation]", err instanceof Error ? err.message : err);
    return [];
  }
}
