import "server-only";
import packData from "../../data/ramadan_dua_coach_pack.json";
import config from "../../data/dua_library.json";
import snapshot from "../../data/dua_library_snapshot.json";
import { buildLibrary } from "./duaLibrary.mjs";

export interface LibraryDua {
  duaId: string;
  type: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
}

export interface LibraryLink {
  duaId: string;
  phraseId: string;
  packId: string;
}

export interface Library {
  duas: LibraryDua[];
  /** Sheet du'as that are already in the practice packs (shown there, not copied here). */
  links: LibraryLink[];
  live: boolean;
}

/** How often the /library page re-reads the sheet (seconds). Keep in step with `revalidate` in src/app/library/page.tsx. */
export const REFRESH_SECONDS = (config.refresh_minutes || 60) * 60;

const fromSnapshot = (): Library => ({
  duas: (snapshot.added as LibraryDua[]).map(pick),
  links: snapshot.duplicates as LibraryLink[],
  live: false,
});

function pick(d: LibraryDua): LibraryDua {
  return {
    duaId: d.duaId,
    type: d.type,
    arabic: d.arabic,
    transliteration: d.transliteration,
    translation: d.translation,
    source: d.source,
  };
}

/** The Giving Well Du'a Library: read live from the published sheet, or the last good snapshot if it can't be reached. */
export async function getLibrary(): Promise<Library> {
  const url = process.env.DUA_LIBRARY_CSV_URL || config.csv_url;
  if (!url) return fromSnapshot();
  try {
    const res = await fetch(url, { next: { revalidate: REFRESH_SECONDS }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csv = await res.text();
    if (/^\s*<(!doctype|html)/i.test(csv)) throw new Error("not CSV");
    const result = buildLibrary(csv, packData, config);
    return {
      duas: result.added.map(pick),
      links: result.duplicates.map(({ duaId, phraseId, packId }) => ({ duaId, phraseId, packId })),
      live: true,
    };
  } catch (err) {
    console.warn(`[dua-library] Using snapshot: ${(err as Error).message}`);
    return fromSnapshot();
  }
}
