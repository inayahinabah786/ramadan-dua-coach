// The Giving Well Du'a Library: read the published Google Sheet CSV and decide which rows the app shows.
// Shared by scripts/sync-dua-library.mjs (runs before every build) and src/lib/duaLibrary.server.ts
// (refreshes the /library page on a schedule). Plain JS so both can import it.
//
// Rules (from The Giving Well):
//   1. Only rows with "Verified?" exactly Yes.
//   2. "In app?" = Yes means the du'a is already in the app. A row that matches a phrase in the
//      practice packs is skipped as a duplicate (see rule 4). A row that is in the app because this
//      library put it there stays shown, so marking "In app?" = Yes never makes it disappear.
//   3. Only types Du'a, Du'a (Qur'an) and Dhikr. Qur'an/Hadith reminders are left out.
//   4. Rows whose "Posted on social?" starts with Published come first, because followers have seen them.
//   5. If the same du'a is already in the practice packs, don't add a second copy; link the IDs.
// Text is copied exactly as written in the sheet (only blank space at the very start or end is
// trimmed). Nothing is corrected, shortened, re-voweled or filled in.

export const COLUMNS = {
  id: "Du'a ID",
  type: "Type",
  arabic: "Arabic (full harakat)",
  transliteration: "Transliteration",
  translation: "Translation",
  source: "Source",
  shortIds: "Linked Short ID(s)",
  plannedDate: "Planned post date",
  verified: "Verified?",
  inApp: "In app?",
  notes: "Notes",
  posted: "Posted on social?",
};

const REQUIRED_COLUMNS = ["id", "type", "arabic", "transliteration", "translation", "source", "verified", "inApp"];
const REQUIRED_FIELDS = ["arabic", "transliteration", "translation", "source"];
const DUA_TYPES = new Set(["du'a", "du'a (qur'an)", "dhikr"]);
const REMINDER_TYPES = new Set(["qur'an reminder", "hadith reminder"]);

/**
 * Parse CSV text (RFC 4180: quoted fields, "" escapes, newlines inside quotes).
 * @param {string} text
 * @returns {string[][]}
 */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const s = text.replace(/^﻿/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQuotes) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((f) => f.trim() !== ""));
}

/** Header/type matching only: lower-case, straight apostrophes, single spaces. Never used on du'a text. */
function key(s) {
  return String(s ?? "")
    .replace(/[‘’ʼʻ`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Arabic folded for duplicate matching only (never displayed): drops harakat, tatweel and
 * punctuation and treats alif/hamza/tāʾ marbūṭah/alif maqṣūrah spellings as one.
 * @param {string} s
 */
export function foldArabic(s) {
  return String(s ?? "")
    .normalize("NFC")
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, "")
    .replace(/[آأإٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[ؤئ]/g, "ء")
    .replace(/[^ء-ي]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Every Arabic text in the practice packs, with the phrase it belongs to.
 * @param {{ packs: { id: string, title: string, phrases: any[] }[] }} packFile
 */
export function packArabicIndex(packFile) {
  const out = [];
  for (const pack of packFile.packs) {
    for (const ph of pack.phrases) {
      const texts = [ph.arabic, ...(ph.gender_variants?.options ?? []).map((o) => o.arabic)];
      for (const t of texts) if (t) out.push({ phraseId: ph.id, packId: pack.id, title: ph.title, folded: foldArabic(t) });
    }
  }
  return out;
}

/**
 * @param {string} folded
 * @param {ReturnType<typeof packArabicIndex>} index
 * @returns {{ phraseId: string, packId: string, title: string, how: "same Arabic" | "contains" | "contained in" } | null}
 */
function findInPacks(folded, index) {
  for (const e of index) if (e.folded === folded) return { ...e, how: "same Arabic" };
  // "Clearly the same du'a": one wording sits wholly inside the other (e.g. with or without a
  // closing phrase). Only for texts of 3+ words so short words like "Allāhu akbar" don't match everything.
  const words = (t) => t.split(" ").length;
  for (const e of index) {
    if (words(folded) >= 3 && words(e.folded) >= 3) {
      if (e.folded.includes(folded)) return { ...e, how: "contained in" };
      if (folded.includes(e.folded)) return { ...e, how: "contains" };
    }
  }
  return null;
}

/**
 * Decide which sheet rows the app shows.
 * @param {string} csvText
 * @param {any} packFile the practice packs (data/ramadan_dua_coach_pack.json)
 * @param {{ links?: Record<string, string>, not_duplicates?: string[] }} [overrides] data/dua_library_links.json
 */
export function buildLibrary(csvText, packFile, overrides = {}) {
  const rows = parseCsv(csvText);
  if (!rows.length) throw new Error("The CSV is empty.");
  const header = rows[0].map(key);
  /** @type {Record<string, number>} */
  const col = {};
  for (const [name, label] of Object.entries(COLUMNS)) col[name] = header.indexOf(key(label));
  const missing = REQUIRED_COLUMNS.filter((c) => col[c] < 0).map((c) => COLUMNS[c]);
  if (missing.length) throw new Error(`The CSV header is missing: ${missing.join(", ")}`);

  const index = packArabicIndex(packFile);
  const manualLinks = overrides.links ?? {};
  const notDuplicates = new Set(overrides.not_duplicates ?? []);
  const seenIds = new Set();
  const seenArabic = new Map();

  const added = [];
  const skipped = [];
  const duplicates = [];

  rows.slice(1).forEach((r, i) => {
    const line = i + 2; // spreadsheet row number
    const get = (c) => (col[c] >= 0 ? (r[col[c]] ?? "") : "");
    const id = get("id").trim();
    const label = id || `row ${line}`;
    const skip = (reason) => skipped.push({ duaId: label, row: line, transliteration: get("transliteration").trim(), reason });

    if (!id) return skip("No Du'a ID");
    if (seenIds.has(id)) return skip("Du'a ID appears more than once in the sheet");
    seenIds.add(id);

    if (get("verified").trim() !== "Yes") return skip(`Not verified (Verified? is "${get("verified").trim()}")`);

    const type = key(get("type"));
    if (REMINDER_TYPES.has(type)) return skip(`Reminder type (${get("type").trim()}), not a du'a`);
    if (!DUA_TYPES.has(type)) return skip(`Unrecognised type "${get("type").trim()}"`);

    const empty = REQUIRED_FIELDS.filter((f) => !get(f).trim()).map((f) => COLUMNS[f]);
    if (empty.length) return skip(`Missing ${empty.join(", ")}`);

    const entry = {
      duaId: id,
      type: get("type").trim(),
      arabic: get("arabic").trim(),
      transliteration: get("transliteration").trim(),
      translation: get("translation").trim(),
      source: get("source").trim(),
    };
    const inApp = get("inApp").trim() === "Yes";
    const folded = foldArabic(entry.arabic);

    // Rule 4: already in the practice packs → link, don't copy.
    const manual = manualLinks[id];
    const match = manual
      ? { ...(index.find((e) => e.phraseId === manual) ?? { phraseId: manual, packId: "", title: manual }), how: "linked by hand" }
      : notDuplicates.has(id)
        ? null
        : findInPacks(folded, index);
    if (match) {
      duplicates.push({ ...entry, inApp, phraseId: match.phraseId, packId: match.packId, phraseTitle: match.title, how: match.how });
      return;
    }

    // Same Arabic twice in the sheet: keep the first.
    if (seenArabic.has(folded)) return skip(`Same Arabic as ${seenArabic.get(folded)}`);
    seenArabic.set(folded, id);

    added.push({ ...entry, inApp, published: /^published/i.test(get("posted").trim()) });
  });

  // Rule 4: published du'as first; otherwise keep the sheet's order (Array.prototype.sort is stable).
  added.sort((a, b) => Number(b.published) - Number(a.published));

  return { added, duplicates, skipped };
}

/**
 * The practice-card id for a library du'a. It carries a short fingerprint of the sheet's exact
 * Arabic, and the recordings are named after it (public/audio/<id>.mp3). If the Arabic in the sheet
 * is ever edited, the id changes, so an old recording can never play over new text: the card uses
 * the device voice until it is recorded again.
 * @param {string} duaId
 * @param {string} arabic
 */
export function libraryPhraseId(duaId, arabic) {
  let h = 0x811c9dc5;
  for (const ch of arabic) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `gw_${duaId}_${h.toString(16).padStart(8, "0")}`;
}
