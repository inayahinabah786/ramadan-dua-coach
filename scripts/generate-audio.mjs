import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { toWaqf } from "../src/lib/waqf.js";

const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "FOyke8LaC5kHLkRFE8oG";
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";
const SPEED = Number(process.env.ELEVENLABS_SPEED || "1");
const FILE_SUFFIX = process.env.FILE_SUFFIX || "";
const SUBDIR = process.env.AUDIO_SUBDIR || "";
const ROOT = process.cwd();

async function getApiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  try {
    const envLocal = await readFile(path.join(ROOT, ".env.local"), "utf8");
    const match = envLocal.match(/^ELEVENLABS_API_KEY=(.+)$/m);
    if (match?.[1]) return match[1].trim();
  } catch {}
  throw new Error("Missing ELEVENLABS_API_KEY in environment or .env.local");
}

async function synthesize(apiKey, text, outFile) {
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        voice_settings: {
          stability: 0.55,
          similarity_boost: 0.75,
          speed: SPEED,
        },
      }),
    },
  );
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`ElevenLabs ${res.status} for ${path.basename(outFile)}: ${body.slice(0, 300)}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(outFile, buf);
}

async function main() {
  const apiKey = await getApiKey();
  const packPath = path.join(ROOT, "data", "ramadan_dua_coach_pack.json");
  const pack = JSON.parse(await readFile(packPath, "utf8"));
  const outDir = SUBDIR ? path.join(ROOT, "public", "audio", SUBDIR) : path.join(ROOT, "public", "audio");
  await mkdir(outDir, { recursive: true });

  const jobs = [];
  for (const group of pack.packs) {
    if (process.env.PACK_ID && group.id !== process.env.PACK_ID) continue;
    for (const phrase of group.phrases) {
      if (process.env.PHRASE_PREFIX && !phrase.id.startsWith(process.env.PHRASE_PREFIX)) continue;
      // The athan is called by men: no Muslimah recording for those phrases.
      if (SUBDIR === "muslimah" && phrase.male_voice_only) continue;
      if (process.env.CALL_ONLY === "true") {
        if (phrase.call_prompt?.arabic) {
          jobs.push({
            file: path.join(outDir, `${phrase.id}-call.mp3`),
            text: phrase.call_prompt.arabic,
          });
        }
        continue;
      }
      if (phrase.gender_variants?.options?.length) {
        for (const opt of phrase.gender_variants.options) {
          jobs.push({
            file: path.join(outDir, `${phrase.id}-${opt.key}${FILE_SUFFIX}.mp3`),
            text: opt.arabic,
          });
        }
      } else {
        jobs.push({
          file: path.join(outDir, `${phrase.id}${FILE_SUFFIX}.mp3`),
          text: phrase.arabic,
        });
      }
    }
  }

  console.log(`Generating ${jobs.length} MP3 files with voice ${VOICE_ID}...`);
  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    // Voice each stopping point with a sukūn (waqf); the app still displays the fully voweled text.
    await synthesize(apiKey, toWaqf(job.text), job.file);
    console.log(`[${i + 1}/${jobs.length}] ${path.basename(job.file)}`);
  }
  console.log("Done!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
