"use client";

import Link from "next/link";
import { useState } from "react";
import type { Pack } from "@/lib/types";
import { useProgress } from "@/lib/progress";
import { stopAllAudio } from "@/lib/audio";
import { PhraseCard } from "./PhraseCard";
import { CoachPanel } from "./CoachPanel";
import { CallAndResponse } from "./CallAndResponse";
import { GivingMoment } from "./GivingMoment";

export function PracticeView({ pack }: { pack: Pack }) {
  const [index, setIndex] = useState(0);
  const [variants, setVariants] = useState<Record<string, string>>({});
  const { progress } = useProgress();

  const phrase = pack.phrases[index];
  const variantKey = phrase.gender_variants ? (variants[phrase.id] ?? phrase.gender_variants.default) : null;
  const variant = phrase.gender_variants?.options.find((o) => o.key === variantKey) ?? null;
  const arabic = variant?.arabic ?? phrase.arabic;
  const transliteration = variant?.transliteration ?? phrase.transliteration;
  const isCallResponse = pack.practice_mode === "call_and_response" && !!phrase.call_prompt;

  const go = (i: number) => {
    stopAllAudio();
    setIndex(Math.max(0, Math.min(pack.phrases.length - 1, i)));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Link href="/" className="text-sm font-medium text-forest hover:underline">
          ← All packs
        </Link>
        <span className="text-xs text-espresso/80">
          {index + 1} of {pack.phrases.length}
        </span>
      </div>
      <h1 className="text-xl font-bold">
        <span aria-hidden>{pack.emoji}</span> {pack.title}
      </h1>

      {pack.intro && (
        <p data-testid="pack-intro" className="rounded-2xl bg-card p-3 text-sm text-espresso/90 ring-1 ring-gold/30">
          {pack.intro}
        </p>
      )}

      <nav aria-label="Phrases in this pack" className="-mx-4 overflow-x-auto px-4">
        <ul className="flex gap-2 pb-1">
          {pack.phrases.map((ph, i) => {
            const mastered = progress.mastered.includes(ph.id);
            return (
              <li key={ph.id}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? "step" : undefined}
                  data-testid={`phrase-tab-${ph.id}`}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition ${
                    i === index
                      ? "bg-forest text-white ring-forest"
                      : "bg-card text-ink ring-gold/50 hover:ring-gold"
                  }`}
                >
                  {mastered ? "✓ " : ""}
                  {ph.title}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <PhraseCard
        key={phrase.id}
        phrase={phrase}
        arabic={arabic}
        transliteration={transliteration}
        variantKey={variantKey}
        onVariantChange={(k) => setVariants((v) => ({ ...v, [phrase.id]: k }))}
        mastered={progress.mastered.includes(phrase.id)}
      />

      {isCallResponse ? (
        <CallAndResponse
          key={`${phrase.id}-${variantKey}`}
          phrase={phrase}
          arabic={arabic}
          transliteration={transliteration}
        />
      ) : (
        <CoachPanel key={`${phrase.id}-${variantKey}`} phrase={phrase} arabic={arabic} transliteration={transliteration} />
      )}

      <GivingMoment pack={pack} phrase={phrase} mastered={progress.mastered} />

      <div className="flex justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="flex-1 rounded-xl bg-card py-3 text-sm font-semibold text-forest ring-1 ring-gold/50 disabled:opacity-40"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          disabled={index === pack.phrases.length - 1}
          data-testid="next-phrase"
          className="flex-1 rounded-xl bg-forest py-3 text-sm font-semibold text-bone ring-1 ring-gold/60 hover:bg-forest-deep disabled:opacity-40"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
