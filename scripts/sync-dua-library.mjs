#!/usr/bin/env node
// Refresh data/dua_library_snapshot.json from The Giving Well Du'a Library CSV.
// Runs automatically before every build (npm "prebuild"). The /library page also re-reads the CSV
// every hour on its own; this snapshot is what it falls back to if the sheet can't be reached.
//
//   node scripts/sync-dua-library.mjs            fetch, update the snapshot, print a report
//   node scripts/sync-dua-library.mjs --csv f    use a local CSV file instead (testing)
//   node scripts/sync-dua-library.mjs --dry-run  print the report, don't write the snapshot
//
// If the CSV can't be fetched or read, the snapshot is left as it is and the build carries on.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLibrary } from "../src/lib/duaLibrary.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const csvFile = args.includes("--csv") ? args[args.indexOf("--csv") + 1] : null;

const config = readJson("data/dua_library.json");
const url = process.env.DUA_LIBRARY_CSV_URL || config.csv_url;

async function main() {
  let csv;
  if (csvFile) csv = readFileSync(csvFile, "utf8");
  else if (!url) {
    console.log("[dua-library] No CSV link set (data/dua_library.json csv_url). Keeping the current snapshot.");
    return;
  } else {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    csv = await res.text();
    if (/^\s*<(!doctype|html)/i.test(csv)) throw new Error("The link returned a web page, not CSV. Is the tab published as CSV?");
  }

  const result = buildLibrary(csv, readJson("data/ramadan_dua_coach_pack.json"), config);
  const report = [
    `Added (${result.added.length}):`,
    ...result.added.map((d) => `  ${d.duaId}  ${d.transliteration}${d.published ? "  [published]" : ""}${d.inApp ? "  [In app? already Yes]" : ""}`),
    `Already in the practice packs (${result.duplicates.length}):`,
    ...result.duplicates.map((d) => `  ${d.duaId}  ${d.transliteration}  ->  ${d.phraseId} "${d.phraseTitle}" (${d.how})`),
    `Skipped (${result.skipped.length}):`,
    ...result.skipped.map((s) => `  ${s.duaId}  ${s.transliteration || ""}  ${s.reason}`),
  ].join("\n");
  console.log(report);

  if (!dryRun) {
    const snapshot = {
      fetched_at: new Date().toISOString(),
      added: result.added,
      duplicates: result.duplicates.map(({ duaId, phraseId, packId, how }) => ({ duaId, phraseId, packId, how })),
    };
    writeFileSync(join(root, "data/dua_library_snapshot.json"), JSON.stringify(snapshot, null, 2) + "\n");
    console.log("[dua-library] Snapshot updated.");
  }
}

main().catch((err) => {
  console.warn(`[dua-library] Could not refresh (${err.message}). Keeping the current snapshot.`);
  if (csvFile || dryRun) process.exitCode = 1;
});
