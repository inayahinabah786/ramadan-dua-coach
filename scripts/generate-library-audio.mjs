#!/usr/bin/env node
// Record The Giving Well Du'a Library du'as with the app's ElevenLabs voices.
// Reads the published sheet (or --csv <file>) and records every du'a, dhikr or Qur'an du'a row that has
// practice notes in data/dua_library_practice.json and isn't already in the practice packs.
// Files are named after the card id, which fingerprints the exact Arabic (see libraryPhraseId), so a
// recording only ever plays for the text it was made from. Rows not yet verified are recorded ahead of
// time; the app only shows (and plays) a du'a once Verified? = Yes.
//
//   node scripts/generate-library-audio.mjs [--csv file] [--only-verified] [--force]
//   Muslimah voice: AUDIO_SUBDIR=muslimah ELEVENLABS_VOICE_ID=<id> node scripts/generate-library-audio.mjs
//
// Same voice settings and waqf (stopping) forms as scripts/generate-audio.mjs. Needs ELEVENLABS_API_KEY.
import { existsSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseCsv, COLUMNS, foldArabic, packArabicIndex, libraryPhraseId } from "../src/lib/duaLibrary.mjs";
import { toWaqf } from "../src/lib/waqf.js";

const ROOT = process.cwd();
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "FOyke8LaC5kHLkRFE8oG";
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";
const SPEED = Number(process.env.ELEVENLABS_SPEED || "1");
const SUBDIR = process.env.AUDIO_SUBDIR || "";
const args = process.argv.slice(2);
const csvFile = args.includes("--csv") ? args[args.indexOf("--csv") + 1] : null;
const onlyVerified = args.includes("--only-verified");
const force = args.includes("--force");
const DUA_TYPES = new Set(["du'a", "du'a (qur'an)", "dhikr"]);
const key = (s) => String(s ?? "").replace(/[‘’]/g, "'").trim().toLowerCase();
const readJson = (p) => JSON.parse(readFileSync(path.join(ROOT, p), "utf8"));

function apiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  try {
    const m = readFileSync(path.join(ROOT, ".env.local"), "utf8").match(/^ELEVENLABS_API_KEY=(.+)$/m);
    if (m?.[1]) return m[1].trim();
  } catch {}
  throw new Error("Missing ELEVENLABS_API_KEY in environment or .env.local");
}

async function synthesize(k, text, outFile) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": k, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({
      text,
      model_id: MODEL_ID,
      voice_settings: { stability: 0.55, similarity_boost: 0.75, speed: SPEED },
    }),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status} for ${path.basename(outFile)}: ${(await res.text()).slice(0, 300)}`);
  await writeFile(outFile, Buffer.from(await res.arrayBuffer()));
}

async function main() {
  const config = readJson("data/dua_library.json");
  const notes = readJson("data/dua_library_practice.json").notes;
  const url = process.env.DUA_LIBRARY_CSV_URL || config.csv_url;
  const csv = csvFile ? readFileSync(csvFile, "utf8") : await (await fetch(url, { redirect: "follow" })).text();
  const rows = parseCsv(csv);
  const header = rows[0].map(key);
  const col = (name) => header.indexOf(key(COLUMNS[name]));
  const index = packArabicIndex(readJson("data/ramadan_dua_coach_pack.json"));
  const inPacks = new Set(index.map((e) => e.folded));

  const outDir = path.join(ROOT, "public", "audio", SUBDIR);
  await mkdir(outDir, { recursive: true });
  const k = apiKey();
  let made = 0;
  for (const r of rows.slice(1)) {
    const id = (r[col("id")] ?? "").trim();
    const arabic = (r[col("arabic")] ?? "").trim();
    if (!id || !arabic || !notes[id] || !DUA_TYPES.has(key(r[col("type")]))) continue;
    if (onlyVerified && (r[col("verified")] ?? "").trim() !== "Yes") continue;
    if (inPacks.has(foldArabic(arabic))) continue; // already a practice card in the packs
    const file = path.join(outDir, `${libraryPhraseId(id, arabic)}.mp3`);
    if (existsSync(file) && !force) {
      console.log(`skip ${id} (already recorded)`);
      continue;
    }
    await synthesize(k, toWaqf(arabic), file);
    made++;
    console.log(`${id} -> ${path.relative(ROOT, file)}`);
  }
  console.log(`Done: ${made} recorded with voice ${VOICE_ID}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
