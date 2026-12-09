"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Phrase } from "@/lib/types";
import { DELIVERY_LABELS } from "@/lib/packs";
import { SLOW, getSavedVoice, playPhrase, saveVoice, stopAllAudio, type Speed, type VoiceChoice } from "@/lib/audio";
import { loadRecitation, type Recitation } from "@/lib/recitations";
import { FavouriteButton } from "./FavouriteButton";

const subscribeNoop = () => () => {};

interface Props {
  phrase: Phrase;
  arabic: string;
  transliteration: string;
  variantKey: string | null;
  onVariantChange: (key: string) => void;
  mastered: boolean;
}

export function PhraseCard({ phrase, arabic, transliteration, variantKey, onVariantChange, mastered }: Props) {
  const [playing, setPlaying] = useState<Speed | null>(null);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  // Read the saved voice from localStorage without a hydration mismatch (server renders the default).
  const savedVoice = useSyncExternalStore(subscribeNoop, getSavedVoice, () => null);
  const [chosenVoice, setChosenVoice] = useState<VoiceChoice | null>(null);
  const delivery = DELIVERY_LABELS[phrase.delivery];
  const variant = phrase.gender_variants?.options.find((o) => o.key === variantKey);
  // Qur'an phrases ask the server for a real qārī recording; until it arrives (or if it can't), the regular voices play.
  const [qari, setQari] = useState<Recitation | null>(null);
  const recitationRef = phrase.recitation;
  useEffect(() => {
    let live = true;
    loadRecitation(recitationRef).then((r) => {
      if (live) setQari(r);
    });
    return () => {
      live = false;
    };
  }, [recitationRef]);
  const qariUrls = qari?.urls ?? [];
  const hasQari = qariUrls.length > 0;
  // Qur'an phrases default to the real recitation until the learner picks a voice.
  const voice: VoiceChoice = chosenVoice ?? savedVoice ?? (hasQari ? "qari" : "muslim");
  // "qari" only applies to Qur'an phrases; elsewhere it falls back to the Muslim voice.
  // The athan is called by men, so those phrases only offer the Muslim voice.
  const maleOnly = !!phrase.male_voice_only;
  const activeVoice: VoiceChoice =
    (voice === "qari" && !hasQari) || (voice === "muslimah" && maleOnly) ? "muslim" : voice;

  // Which ayah the qārī is on (null when not reciting), and a counter so only the latest play updates the card.
  const [ayah, setAyah] = useState<{ index: number; total: number } | null>(null);
  const playId = useRef(0);

  const play = async (rate: Speed, opts: { voice?: VoiceChoice; startAyah?: number } = {}) => {
    const id = ++playId.current;
    const playVoice = opts.voice ?? activeVoice;
    setPlaying(rate);
    setAyah(null);
    setVoiceNote(null);
    const result = await playPhrase({
      phraseId: phrase.id,
      variantKey,
      arabic,
      rate,
      voice: playVoice,
      recitationUrls: qariUrls,
      startAyah: opts.startAyah,
      onAyah: (index, total) => {
        if (id === playId.current) setAyah({ index, total });
      },
    });
    if (id !== playId.current) return; // a newer play or the Stop button took over
    if (result === "stopped") {
      // Stopped from elsewhere (moving to another phrase, starting a recording).
      setPlaying(null);
      setAyah(null);
      return;
    }
    if (result === "no-voice")
      setVoiceNote("Your device has no Arabic voice installed, so playback may sound off. Add an Arabic voice in your system settings.");
    if (playVoice === "qari" && result !== "recitation" && result !== "unsupported")
      setVoiceNote("The Qārī recording couldn't load, so the regular recording played instead.");
    if (result === "unsupported") setVoiceNote("Audio playback isn't supported in this browser.");
    setPlaying(null);
    setAyah(null);
  };

  const stop = () => {
    playId.current++;
    stopAllAudio();
    setPlaying(null);
    setAyah(null);
  };

  // Stop playback when the learner leaves this phrase.
  useEffect(() => () => stopAllAudio(), [phrase.id]);

  const selectVoice = (next: VoiceChoice) => {
    setChosenVoice(next);
    saveVoice(next);
    // Switching voice mid-play restarts the phrase in the new voice.
    if (playing !== null) play(playing, { voice: next });
  };

  const jumpAyah = (delta: number) => {
    if (playing === null || !ayah) return;
    const next = Math.max(0, Math.min(ayah.total - 1, ayah.index + delta));
    play(playing, { startAyah: next });
  };

  return (
    <article
      className="rounded-3xl bg-card p-5 shadow-sm ring-1 ring-gold/30"
      data-testid="phrase-card"
      data-dua-id={phrase.dua_id}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink">{phrase.title}</h2>
        <div className="flex items-center gap-2">
          <FavouriteButton phraseId={phrase.id} title={phrase.title} />
          {mastered && (
            <span className="rounded-full bg-forest-mist px-2.5 py-1 text-xs font-bold text-forest">✓ Mastered</span>
          )}
          <span
            data-testid="delivery-badge"
            className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${delivery.className}`}
          >
            <span aria-hidden>{delivery.icon}</span> {delivery.label}
          </span>
        </div>
      </div>

      {phrase.gender_variants && (
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-medium text-espresso/80">{phrase.gender_variants.prompt}</p>
          <div
            role="radiogroup"
            aria-label={phrase.gender_variants.prompt}
            className="inline-flex rounded-xl bg-sand p-1"
            data-testid="gender-toggle"
          >
            {phrase.gender_variants.options.map((o) => (
              <button
                key={o.key}
                type="button"
                role="radio"
                aria-checked={o.key === variantKey}
                onClick={() => onVariantChange(o.key)}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  o.key === variantKey ? "bg-white text-forest shadow" : "text-espresso/90"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          {variant && <p className="mt-1 text-xs text-espresso/80">{variant.audience}</p>}
        </div>
      )}

      <p
        dir="rtl"
        lang="ar"
        data-testid="arabic-text"
        className="font-arabic mt-4 text-center text-3xl text-forest sm:text-4xl"
      >
        {arabic}
      </p>
      <p className="mt-3 text-center text-lg italic text-ink" data-testid="transliteration">
        {transliteration}
      </p>
      <p className="mt-2 text-center text-sm text-espresso/90">“{phrase.meaning}”</p>
      {phrase.dua_id && (
        <div className="mt-2 text-center text-xs text-espresso/80" data-testid="library-source">
          <p>
            <span className="font-semibold">Source:</span> {phrase.source}
          </p>
          <p className="mt-0.5 text-[11px] text-espresso/70">As shared on The Giving Well</p>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-espresso/80">Voice</span>
        <div
          role="radiogroup"
          aria-label="Voice"
          className="inline-flex rounded-xl bg-sand p-1"
          data-testid="voice-toggle"
        >
          {(
            [
              ...(hasQari ? [{ key: "qari", label: "Qārī" }] : []),
              { key: "muslim", label: "Muslim" },
              ...(maleOnly ? [] : [{ key: "muslimah", label: "Muslimah" }]),
            ] as { key: VoiceChoice; label: string }[]
          ).map((v) => (
            <button
              key={v.key}
              type="button"
              role="radio"
              aria-checked={v.key === activeVoice}
              onClick={() => selectVoice(v.key)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                v.key === activeVoice ? "bg-white text-forest shadow" : "text-espresso/90"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
      {activeVoice === "qari" && (
        <p className="mt-1 text-right text-xs text-espresso/80" data-testid="qari-credit">
          Recited by {qari?.reciter} · Audio:{" "}
          <a href={qari?.creditUrl} target="_blank" rel="noopener noreferrer" className="text-forest underline underline-offset-2">
            {qari?.credit}
          </a>
        </p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-3">
        {([SLOW, 1] as Speed[]).map((rate) => (
          <button
            key={rate}
            type="button"
            onClick={() => play(rate)}
            aria-pressed={playing === rate}
            aria-label={`${playing === rate ? "Restart" : "Play"} at ${rate === SLOW ? "slow 0.6x" : "normal 1.0x"} speed`}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold ring-1 ring-gold transition ${
              playing === rate ? "bg-forest text-bone" : "bg-sand text-espresso hover:bg-sand-deep"
            }`}
          >
            <span aria-hidden>{playing === rate ? "↺" : rate === SLOW ? "🐢" : "▶️"}</span>
            {playing === rate ? "Playing… tap to restart" : rate === SLOW ? "0.6x Slow" : "1.0x Normal"}
          </button>
        ))}
      </div>

      {playing !== null && (
        <div
          role="group"
          aria-label="Playback controls"
          className="mt-3 flex items-center justify-center gap-2"
          data-testid="playback-controls"
        >
          {ayah && (
            <button
              type="button"
              onClick={() => jumpAyah(-1)}
              disabled={ayah.index === 0}
              aria-label="Previous ayah"
              className="min-h-12 min-w-12 rounded-xl bg-sand px-3 text-lg text-forest ring-1 ring-gold/60 disabled:opacity-40"
            >
              ⏮
            </button>
          )}
          <button
            type="button"
            onClick={stop}
            aria-label="Stop"
            className="flex min-h-12 items-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-bone"
          >
            <span aria-hidden>■</span> Stop
          </button>
          {ayah && (
            <button
              type="button"
              onClick={() => jumpAyah(1)}
              disabled={ayah.index >= ayah.total - 1}
              aria-label="Next ayah"
              className="min-h-12 min-w-12 rounded-xl bg-sand px-3 text-lg text-forest ring-1 ring-gold/60 disabled:opacity-40"
            >
              ⏭
            </button>
          )}
          {ayah && ayah.total > 1 && (
            <span className="ml-1 text-xs text-espresso/80" aria-live="polite">
              Ayah {ayah.index + 1} of {ayah.total}
            </span>
          )}
        </div>
      )}
      {voiceNote && <p className="mt-2 text-xs text-gold-ink">{voiceNote}</p>}

      {(phrase.why_it_matters || phrase.reflection) && (
        <div className="mt-5 space-y-2 rounded-2xl bg-gold-pale/60 p-4 text-sm ring-1 ring-gold/40" data-testid="why-it-matters">
          {phrase.why_it_matters && (
            <p>
              <span className="font-semibold text-forest">Why it matters: </span>
              {phrase.why_it_matters}
            </p>
          )}
          {phrase.reflection && (
            <p className="italic text-espresso/90">
              <span aria-hidden>🌱 </span>
              {phrase.reflection}
            </p>
          )}
        </div>
      )}

      <details className="group mt-5 rounded-2xl bg-sand/60 p-4 ring-1 ring-gold/40">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-forest">
          When &amp; How to Say It
          <span aria-hidden className="transition group-open:rotate-180">⌄</span>
        </summary>
        <dl className="mt-3 space-y-3 text-sm text-ink">
          <div>
            <dt className="font-semibold text-forest">When</dt>
            <dd>{phrase.etiquette.when}</dd>
          </div>
          <div>
            <dt className="font-semibold text-forest">How</dt>
            <dd>{phrase.etiquette.how}</dd>
          </div>
          <div>
            <dt className="font-semibold text-forest">Letters to listen for</dt>
            <dd>
              <ul className="mt-1 space-y-1">
                {phrase.key_letters.map((k) => (
                  <li key={k.letter + k.name} className="flex gap-2">
                    <span className="font-arabic w-6 shrink-0 text-center text-xl leading-none text-forest" lang="ar">
                      {k.letter}
                    </span>
                    <span>
                      <strong>{k.name}:</strong> {k.hint}
                    </span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-forest">Source</dt>
            <dd>{phrase.source}</dd>
          </div>
        </dl>
      </details>
    </article>
  );
}
