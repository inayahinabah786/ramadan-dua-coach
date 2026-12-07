"use client";

import Link from "next/link";
import { useState } from "react";
import type { Pack } from "@/lib/types";
import { useProgress } from "@/lib/progress";
import { stopAllAudio } from "@/lib/audio";
import { PhraseCard } from "./PhraseCard";
import { CoachPanel } from "./CoachPanel";
import { CallAndResponse } from "./CallAndResponse";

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
        <Link href="/" className="text-sm font-medium text-emerald-800 hover:underline">
          ← All packs
        </Link>
        <span className="text-xs text-stone-500">
          {index + 1} of {pack.phrases.length}
        </span>
      </div>
      <h1 className="text-xl font-bold">
        <span aria-hidden>{pack.emoji}</span> {pack.title}
      </h1>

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
                      ? "bg-emerald-800 text-white ring-emerald-800"
                      : "bg-white text-stone-700 ring-stone-300 hover:ring-emerald-500"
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

      <div className="flex justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="flex-1 rounded-xl bg-white py-3 text-sm font-semibold text-emerald-900 ring-1 ring-stone-300 disabled:opacity-40"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          disabled={index === pack.phrases.length - 1}
          data-testid="next-phrase"
          className="flex-1 rounded-xl bg-emerald-800 py-3 text-sm font-semibold text-white disabled:opacity-40"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
