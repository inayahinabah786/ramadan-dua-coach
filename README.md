# The Giving Well Du'a & Greetings Coach

A mobile-first web app for reverts and solo Muslim learners to practice Ramadan du'as and community greetings **out loud**, with warm, one-tip-at-a-time pronunciation coaching.

Built with Next.js (App Router), TypeScript and Tailwind CSS. No login: progress, mastered phrases and the daily streak live in `localStorage`.

## Ramadan Buildathon 2026

- **Live app:** https://ramadan-dua-coach.vercel.app
- **Who it's for:** new Muslims, reverts and anyone learning alone who feels shy saying du'as and greetings out loud. They can listen to a native voice or a Qārī, slow it down, record themselves, and get one gentle tip at a time. Every phrase shows its source.
- **Why:** many new Muslims learn from screenshots and transliteration, with no one to hear them. The app gives them a private, judgment-free place to practise, and every gift goes to a community water well (sadaqah jariyah).
- **For judges:** there is no login. The Ramadan extras (greeting, last-ten-nights giving card, Ramadan & Eid packs) show all year. Turn on **Judge Demo** in the header to pre-fill sample progress. Recording needs microphone permission in the browser.
- **Built during build week:** the first commit is 7 Dec 2026, 05:04 Pacific, after the 6 Dec 10 PM Pacific start.

### Tools we used

- **Claude** (Anthropic, including Claude Code) built the app from start to finish: the code, tests and source checks, with support from **Google Gemini**
- **Next.js, TypeScript, Tailwind CSS**, hosted on **Vercel**
- **Google Gemini** (`gemini-2.5-flash`) listens to recordings and gives feedback; **OpenAI** (`gpt-4o-transcribe`, `gpt-4o-mini`) is the fallback
- **ElevenLabs** (`eleven_multilingual_v2`) for the Muslim and Muslimah voices
- **Quran Foundation Content API** for Mishari al-ʿAfāsī's recitation of Qur'an phrases
- **Qaf** (qaf.ai) and quran.ai to check every Arabic text and source against classical books
- **LaunchGood API** and **Shopify** for the Community Well giving links and totals

## Quick start

```bash
npm install
cp .env.example .env.local   # MOCK_COACH=true works with no API key
npm run dev                  # http://localhost:3000
```

Microphone recording needs `localhost` or `https`.

## AI coach

`POST /api/evaluate` (multipart: `audio` blob + `payload` JSON) runs server-side only:

| Setting | Behaviour |
|---|---|
| `MOCK_COACH=true` or no key | Built-in practice feedback, same JSON shape |
| `GEMINI_API_KEY` | Gemini listens to the audio directly (default model `gemini-2.5-flash`, override with `GEMINI_MODEL`) |
| `OPENAI_API_KEY` | Transcribes with `gpt-4o-transcribe`, then coaches with `gpt-4o-mini` using a strict JSON schema |

If the AI call fails, the route falls back to gentle mock feedback so learners are never stuck.
`GET /api/evaluate` reports which mode is active.

The system prompt, rubric and strict JSON schema live in [`prompts/pronunciation_coach_prompt.md`](prompts/pronunciation_coach_prompt.md); the server reads the fenced `system-prompt` and `json` blocks at runtime. Responses are also sanitised server-side (one chip per word, one tip, no scores or harsh words).

## Content

All packs and phrases live in [`data/ramadan_dua_coach_pack.json`](data/ramadan_dua_coach_pack.json):

- **Ramadan, Fasting & Night of Power** (5): new crescent, "Innī ṣāʾim", iftar du'a, thanking an iftar host, Laylat al-Qadr du'a
- **Ramadan & Eid Socials** (6, call-and-response): Ramadan Mubārak / Karīm replies, Taqabbal Allāhu minnā wa minkum, Kull ʿām wa antum bi-khayr, full salām reply, "wa iyyāk"
- **Daily Purity & Sleep** (5): entering/leaving the washroom, after wuḍūʾ, before sleep, on waking
- **Everyday Expressions** (5): In shāʾ Allāh, Alḥamdulillāh, Astaghfirullāh, Mā shāʾ Allāh, Allāhumma bārik
- **Honorifics & Qur'an Etiquette** (6) and **Perfecting Ṣalāh** (13), step by step
- **Understanding the Athan** (8): each line of the call to prayer, its meaning and how to pronounce it. Muslim voice only (`male_voice_only`), since the athan is called by men
- **Answering the Athan** (9, call-and-response): repeat after the mu'adhdhin, *lā ḥawla wa lā quwwata illā billāh* at the two “Ḥayya” lines, *raḍītu billāhi rabbā*, and the du'a after the athan. Both voices

Plus a **New Muslim: Start Here** path (`/start`, with a stage on the call to prayer), **Favourites & revision** with spaced review (`/review`), and an **FAQ** for new Muslims (`/faq`).

Every phrase lists its hadith or usage source. **Please have a qualified teacher review the Arabic and sources before launch.**

### Optional recorded audio

Drop MP3s into `public/audio/` named `<phraseId>.mp3` or `<phraseId>-<variantKey>.mp3` (e.g. `rs_ramadan_mubarak-f.mp3`). They are used instead of the browser's text-to-speech when present, at 1.0x and at 0.6x for slow practice (the browser keeps the pitch natural).

Recordings stop the way a reciter does (waqf): at the end and at each pause, the last letter takes a sukūn, so it's "Allāhu akbar", not "akbaru". Tāʾ marbūṭah is read as a soft h, and tanwīn fatḥah as a long ā ("khayrā"). `scripts/generate-audio.mjs` and the text-to-speech fallback apply this through `src/lib/waqf.js`. The Arabic shown on screen keeps its full vowels. Source: YOQ Tajweed Study Guide 06 (stopping mechanics).

### Qur'an recitation (Quran Foundation API)

Phrases that are Qur'an text have a `recitation` field (`{ surah, ayah_from, ayah_to }`). Right now that's Sūrat al-Fātiḥah (1:1–7) and the Basmalah (1:1). For these phrases, the app offers a **Qārī** voice: Mishari Rashid al-ʿAfāsī's ayah-by-ayah recitation, streamed through the [Quran Foundation Content API](https://api-docs.quran.foundation/docs/quickstart/). When available, it is the default voice for those phrases, and the card credits the reciter and Quran Foundation, as the [developer terms](https://api-docs.quran.foundation/legal/developer-terms/) require.

- `/api/recitation` runs on the server. It gets an OAuth2 token (client credentials) and asks for the ayah audio. It only serves ayah ranges used by a phrase in the app. The client secret never reaches the browser.
- Responses are cached for one day. That keeps the app within the terms' one-week limit on storing Quran Foundation content. Audio is streamed from Quran Foundation's own host and not rehosted.
- Without `QF_CLIENT_ID` and `QF_CLIENT_SECRET`, or if the API can't be reached, the Qārī option stays hidden or falls back, and the app plays its own recordings as before.
- To cover another ayah, add a `recitation` ref to that phrase. Nothing else is needed.

Set it up: create a project in the [Quran Foundation Developer Console](https://dev-console.quran.foundation/projects), then copy the production client ID and secret into `.env.local` and your Vercel project settings (see `.env.example`).

### The Giving Well Du'a Library

The `/library` page shows du'as from The Giving Well's own Du'a Library sheet (a tab published as CSV), alongside the practice packs, which stay exactly as they are.

- Set the link in `data/dua_library.json` (`csv_url`) or the `DUA_LIBRARY_CSV_URL` environment variable.
- The page re-reads the sheet at most once an hour, and `npm run build` refreshes `data/dua_library_snapshot.json` first. If the sheet can't be reached, the page shows the last snapshot.
- Rules (in `src/lib/duaLibrary.mjs`): only `Verified?` exactly `Yes`; only types Du'a, Du'a (Qur'an) and Dhikr; rows with a missing Arabic, transliteration, translation or source are skipped, never filled in; a du'a already in the packs is linked to that phrase, not copied. Text is shown exactly as written in the sheet.
- Du'as with notes in `data/dua_library_practice.json` (title, letters to listen for, tip, when and how, keyed by Du'a ID) become practice cards with the AI coach; the rest show as reading cards. Each tip lists its source there.
- Recordings: `node scripts/generate-library-audio.mjs` records every library du'a that has practice notes with the app's ElevenLabs voices (run it again with `AUDIO_SUBDIR=muslimah ELEVENLABS_VOICE_ID=<Muslimah voice>` for the second voice). Files are named after the card id, which fingerprints the sheet's Arabic, so an edited du'a never plays an old recording; it uses the device voice until it is recorded again.
- `npm run sync:duas` prints what was added, linked and skipped. `links` and `not_duplicates` in `data/dua_library.json` correct the duplicate matcher by hand.

## Judge Demo Mode

The **Judge Demo** switch in the header backs up your real progress, then loads a 3-day streak and 4 mastered phrases. Switching it off restores your progress.

## Scripts

- `npm run dev`: development server
- `npm run build`: production build
- `npm run lint`: ESLint
