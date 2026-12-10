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

type Env = keyof typeof HOSTS;
type Config = NonNullable<ReturnType<typeof config>>;

function config() {
  const clientId = process.env.QF_CLIENT_ID?.trim();
  const clientSecret = process.env.QF_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  const setEnv = process.env.QF_ENV?.trim();
  // With QF_ENV unset, try production first, then pre-live (test keys only work there).
  const envs: Env[] = setEnv === "prelive" ? ["prelive"] : setEnv === "production" ? ["production"] : ["production", "prelive"];
  const recitationId = process.env.QF_RECITATION_ID?.trim() || DEFAULT_RECITATION_ID;
  return { clientId, clientSecret, recitationId, envs };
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

let cachedToken: { value: string; env: Env; expiresAt: number } | null = null;

async function requestToken(cfg: Config, env: Env, scope: string): Promise<Response> {
  return fetch(`${HOSTS[env].oauth}/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials", scope }),
    cache: "no-store",
  });
}

async function getToken(cfg: Config): Promise<{ value: string; env: Env }> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken;
  const statuses: string[] = [];
  // New server apps get granular scopes; older credentials only hold the legacy "content" scope.
  const setScope = process.env.QF_SCOPE?.trim();
  const scopes = setScope ? [setScope] : ["content.audio.read", "content"];
  for (const env of cfg.envs) {
    for (const scope of scopes) {
      const res = await requestToken(cfg, env, scope);
      if (!res.ok) {
        statuses.push(`${env}/${scope} ${res.status}`);
        if (res.status === 401) break; // wrong keys for this environment: no point trying other scopes
        continue;
      }
      const json = (await res.json()) as { access_token: string; expires_in?: number };
      cachedToken = { value: json.access_token, env, expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000 };
      return cachedToken;
    }
  }
  throw new Error(`Quran Foundation token request failed (${statuses.join(", ")})`);
}

interface AudioFile {
  verse_key: string;
  url: string;
}

/**
 * Direct al-ʿAfāsī ayah files on the same CDN the API points to (verses.quran.com/Alafasy/mp3/SSSAAA.mp3).
 * Used when the API is not configured or has no audio for a sūrah (e.g. pre-live keys only cover some chapters).
 * Only for the default reciter, since that is the only folder name we know.
 */
function directAfasyUrls(ref: RecitationRef): string[] {
  const id = process.env.QF_RECITATION_ID?.trim() || DEFAULT_RECITATION_ID;
  if (id !== DEFAULT_RECITATION_ID) return [];
  const pad = (n: number) => String(n).padStart(3, "0");
  const urls: string[] = [];
  for (let n = ref.ayah_from; n <= ref.ayah_to; n++) urls.push(`${AUDIO_BASE_URL}/Alafasy/mp3/${pad(ref.surah)}${pad(n)}.mp3`);
  return urls;
}

/**
 * Audio URLs for an ayah range, in order. Tries the Quran Foundation API first, then the direct
 * al-ʿAfāsī files; returns [] only if both are unavailable, so the app falls back to its own recordings.
 */
export async function getRecitationUrls(ref: RecitationRef): Promise<string[]> {
  const fromApi = await getApiRecitationUrls(ref);
  return fromApi.length ? fromApi : directAfasyUrls(ref);
}

async function getApiRecitationUrls(ref: RecitationRef): Promise<string[]> {
  const cfg = config();
  if (!cfg) return [];
  try {
    const token = await getToken(cfg);
    const res: Response = await fetch(
      `${HOSTS[token.env].api}/content/api/v4/recitations/${cfg.recitationId}/by_chapter/${ref.surah}?per_page=300`,
      {
        headers: { "x-auth-token": token.value, "x-client-id": cfg.clientId },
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
