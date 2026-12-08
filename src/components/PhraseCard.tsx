"use client";

import { useEffect, useState } from "react";
import type { Phrase } from "@/lib/types";
import { DELIVERY_LABELS } from "@/lib/packs";
import { getSavedVoice, playPhrase, saveVoice, type Speed, type VoiceChoice } from "@/lib/audio";
import { recitation, recitationUrls } from "@/lib/recitations";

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
  const [voice, setVoice] = useState<VoiceChoice>("muslim");
  const delivery = DELIVERY_LABELS[phrase.delivery];
  const variant = phrase.gender_variants?.options.find((o) => o.key === variantKey);
  const qariUrls = recitationUrls(phrase.recitation);
  const hasQari = qariUrls.length > 0;
  // "qari" only applies to Qur'an phrases; elsewhere it falls back to the Muslim voice.
  const activeVoice: VoiceChoice = voice === "qari" && !hasQari ? "muslim" : voice;

  useEffect(() => {
    const saved = getSavedVoice();
    // Qur'an phrases default to the real recitation until the learner picks a voice.
    setVoice(saved ?? (hasQari ? "qari" : "muslim"));
  }, [hasQari]);

  const selectVoice = (next: VoiceChoice) => {
    setVoice(next);
    saveVoice(next);
  };

  const play = async (rate: Speed) => {
    setPlaying(rate);
    setVoiceNote(null);
    const result = await playPhrase({
      phraseId: phrase.id,
      variantKey,
      arabic,
      rate,
      voice: activeVoice,
      recitationUrls: qariUrls,
    });
    if (result === "no-voice")
      setVoiceNote("Your device has no Arabic voice installed, so playback may sound off. Add an Arabic voice in your system settings.");
    if (result === "unsupported") setVoiceNote("Audio playback isn't supported in this browser.");
    setPlaying(null);
  };

  return (
    <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200" data-testid="phrase-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-stone-800">{phrase.title}</h2>
        <div className="flex items-center gap-2">
          {mastered && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">✓ Mastered</span>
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
          <p className="mb-1.5 text-xs font-medium text-stone-500">{phrase.gender_variants.prompt}</p>
          <div
            role="radiogroup"
            aria-label={phrase.gender_variants.prompt}
            className="inline-flex rounded-xl bg-stone-100 p-1"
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
                  o.key === variantKey ? "bg-white text-emerald-900 shadow" : "text-stone-600"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          {variant && <p className="mt-1 text-xs text-stone-500">{variant.audience}</p>}
        </div>
      )}

      <p
        dir="rtl"
        lang="ar"
        data-testid="arabic-text"
        className="font-arabic mt-4 text-center text-3xl text-emerald-950 sm:text-4xl"
      >
        {arabic}
      </p>
      <p className="mt-3 text-center text-lg italic text-stone-700" data-testid="transliteration">
        {transliteration}
      </p>
      <p className="mt-2 text-center text-sm text-stone-600">“{phrase.meaning}”</p>

      <div className="mt-5 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-stone-500">Voice</span>
        <div
          role="radiogroup"
          aria-label="Voice"
          className="inline-flex rounded-xl bg-stone-100 p-1"
          data-testid="voice-toggle"
        >
          {(
            [
              ...(hasQari ? [{ key: "qari", label: "Qārī" }] : []),
              { key: "muslim", label: "Muslim" },
              { key: "muslimah", label: "Muslimah" },
            ] as { key: VoiceChoice; label: string }[]
          ).map((v) => (
            <button
              key={v.key}
              type="button"
              role="radio"
              aria-checked={v.key === activeVoice}
              onClick={() => selectVoice(v.key)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                v.key === activeVoice ? "bg-white text-emerald-900 shadow" : "text-stone-600"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
      {activeVoice === "qari" && (
        <p className="mt-1 text-right text-xs text-stone-500" data-testid="qari-credit">
          Recited by {recitation.reciter} ·{" "}
          <a href={recitation.source_url} target="_blank" rel="noopener noreferrer" className="underline">
            QUL by Tarteel
          </a>
        </p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-3">
        {([0.75, 1] as Speed[]).map((rate) => (
          <button
            key={rate}
            type="button"
            onClick={() => play(rate)}
            disabled={playing !== null}
            className="flex items-center justify-center gap-2 rounded-xl bg-amber-100 py-3 text-sm font-semibold text-amber-950 ring-1 ring-amber-300 transition hover:bg-amber-200 disabled:opacity-60"
          >
            <span aria-hidden>{rate === 0.75 ? "🐢" : "▶️"}</span>
            {playing === rate ? "Playing…" : rate === 0.75 ? "0.75x Slow" : "1.0x Normal"}
          </button>
        ))}
      </div>
      {voiceNote && <p className="mt-2 text-xs text-amber-800">{voiceNote}</p>}

      <details className="group mt-5 rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-emerald-900">
          When &amp; How to Say It
          <span aria-hidden className="transition group-open:rotate-180">⌄</span>
        </summary>
        <dl className="mt-3 space-y-3 text-sm text-stone-700">
          <div>
            <dt className="font-semibold text-emerald-900">When</dt>
            <dd>{phrase.etiquette.when}</dd>
          </div>
          <div>
            <dt className="font-semibold text-emerald-900">How</dt>
            <dd>{phrase.etiquette.how}</dd>
          </div>
          <div>
            <dt className="font-semibold text-emerald-900">Letters to listen for</dt>
            <dd>
              <ul className="mt-1 space-y-1">
                {phrase.key_letters.map((k) => (
                  <li key={k.letter + k.name} className="flex gap-2">
                    <span className="font-arabic w-6 shrink-0 text-center text-xl leading-none text-emerald-900" lang="ar">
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
            <dt className="font-semibold text-emerald-900">Source</dt>
            <dd>{phrase.source}</dd>
          </div>
        </dl>
      </details>
    </article>
  );
}
