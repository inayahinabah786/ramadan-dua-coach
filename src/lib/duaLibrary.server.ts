import "server-only";
import packData from "../../data/ramadan_dua_coach_pack.json";
import config from "../../data/dua_library.json";
import snapshot from "../../data/dua_library_snapshot.json";
import practice from "../../data/dua_library_practice.json";
import { buildLibrary, libraryPhraseId } from "./duaLibrary.mjs";
import { DUA_LIBRARY_NAME } from "./packs";
import type { Delivery, KeyLetter, Pack, Phrase } from "./types";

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

interface PracticeNote {
  title: string;
  why_it_matters?: string;
  key_letters: KeyLetter[];
  pronunciation_tip: string;
  delivery: Delivery;
  etiquette: { when: string; how: string };
}

const notes = practice.notes as Record<string, PracticeNote>;

export const LIBRARY_PACK_ID = "from_the_giving_well";

/**
 * Library du'as that have practice notes in data/dua_library_practice.json, as a practice pack.
 * The Arabic, transliteration, translation and source are the sheet's, unchanged.
 */
export function toPracticePack(duas: LibraryDua[]): { pack: Pack; readOnly: LibraryDua[] } {
  const phrases: Phrase[] = [];
  const readOnly: LibraryDua[] = [];
  for (const d of duas) {
    const n = notes[d.duaId];
    if (!n) {
      readOnly.push(d);
      continue;
    }
    phrases.push({
      id: libraryPhraseId(d.duaId, d.arabic),
      dua_id: d.duaId,
      title: n.title,
      arabic: d.arabic,
      transliteration: d.transliteration,
      meaning: d.translation,
      source: d.source,
      why_it_matters: n.why_it_matters,
      key_letters: n.key_letters,
      pronunciation_tip: n.pronunciation_tip,
      delivery: n.delivery,
      etiquette: n.etiquette,
      gender_variants: null,
      call_prompt: null,
    });
  }
  return {
    pack: {
      id: LIBRARY_PACK_ID,
      title: DUA_LIBRARY_NAME,
      subtitle: "The du'as we share on Instagram, TikTok and YouTube Shorts.",
      emoji: "💧",
      practice_mode: "listen_and_repeat",
      phrases,
    },
    readOnly,
  };
}

/** True if this id is a practice card in the library pack right now (used to guard /api/evaluate). */
export async function isLibraryPhrase(id: string): Promise<boolean> {
  return !!(await getLibraryPhrase(id));
}

/** The practice phrase for a library card id (gw_...), or undefined if there is none. */
export async function getLibraryPhrase(id: string) {
  if (!id.startsWith("gw_")) return undefined;
  const { duas } = await getLibrary();
  return toPracticePack(duas).pack.phrases.find((p) => p.id === id);
}
