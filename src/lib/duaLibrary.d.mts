export declare function buildLibrary(
  csvText: string,
  packFile: unknown,
  overrides?: { links?: Record<string, string>; not_duplicates?: string[] },
): {
  added: { duaId: string; type: string; arabic: string; transliteration: string; translation: string; source: string; inApp: boolean; published: boolean }[];
  duplicates: { duaId: string; transliteration: string; phraseId: string; packId: string; phraseTitle: string; how: string; inApp: boolean }[];
  skipped: { duaId: string; row: number; transliteration: string; reason: string }[];
};
export declare function parseCsv(text: string): string[][];
export declare function foldArabic(s: string): string;
export declare function libraryPhraseId(duaId: string, arabic: string): string;
