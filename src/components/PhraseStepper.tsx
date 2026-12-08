"use client";

import { useState } from "react";
import type { Pack, Phrase } from "@/lib/types";
import { useProgress } from "@/lib/progress";
import { stopAllAudio } from "@/lib/audio";
import { PhraseCard } from "./PhraseCard";
import { CoachPanel } from "./CoachPanel";
import { CallAndResponse } from "./CallAndResponse";

export interface StepItem {
  phrase: Phrase;
  pack: Pack;
  /** Optional heading shown above the card, such as the stage of a learning path. */
  label?: string;
  /** Optional note shown above the card, such as why this phrase comes now. */
  note?: string;
}

interface Props {
  items: StepItem[];
  /** Review mode shows "I remembered it" and "Practise again" instead of plain Next. */
  onReviewed?: (phraseId: string, remembered: boolean) => void;
  /** Shown once the learner reaches the end. */
  doneMessage?: React.ReactNode;
  testId?: string;
  /** Where to begin, such as the first phrase not yet mastered. */
  startIndex?: number;
}

export function PhraseStepper({ items, onReviewed, doneMessage, testId = "phrase-stepper", startIndex = 0 }: Props) {
  const [index, setIndex] = useState(startIndex);
  const [variants, setVariants] = useState<Record<string, string>>({});
  const { progress } = useProgress();

  if (items.length === 0) return null;
  const finished = index >= items.length;

  const go = (i: number) => {
    stopAllAudio();
    setIndex(Math.max(0, Math.min(items.length, i)));
  };

  if (finished) {
    return (
      <div className="space-y-3 rounded-3xl bg-card p-5 text-center shadow-sm ring-1 ring-gold/30" data-testid={`${testId}-done`}>
        {doneMessage}
        <button
          type="button"
          onClick={() => go(0)}
          className="rounded-xl bg-sand px-4 py-2 text-sm font-semibold text-forest ring-1 ring-gold/60"
        >
          Start again
        </button>
      </div>
    );
  }

  const { phrase, pack, label, note } = items[index];
  const variantKey = phrase.gender_variants ? (variants[phrase.id] ?? phrase.gender_variants.default) : null;
  const variant = phrase.gender_variants?.options.find((o) => o.key === variantKey) ?? null;
  const arabic = variant?.arabic ?? phrase.arabic;
  const transliteration = variant?.transliteration ?? phrase.transliteration;
  const isCallResponse = pack.practice_mode === "call_and_response" && !!phrase.call_prompt;

  return (
    <div className="space-y-4" data-testid={testId}>
      <div className="flex items-center justify-between gap-2 text-xs text-espresso/80">
        <span>
          <span aria-hidden>{pack.emoji}</span> {pack.title}
        </span>
        <span>
          {index + 1} of {items.length}
        </span>
      </div>
      {(label || note) && (
        <div className="rounded-2xl bg-sand/60 p-4 ring-1 ring-gold/40">
          {label && <p className="text-xs font-bold uppercase tracking-wide text-gold-ink">{label}</p>}
          {note && <p className="mt-1 text-sm text-ink">{note}</p>}
        </div>
      )}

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
        <CallAndResponse key={`${phrase.id}-${variantKey}`} phrase={phrase} arabic={arabic} transliteration={transliteration} />
      ) : (
        <CoachPanel key={`${phrase.id}-${variantKey}`} phrase={phrase} arabic={arabic} transliteration={transliteration} />
      )}

      {onReviewed ? (
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              onReviewed(phrase.id, false);
              go(index + 1);
            }}
            data-testid="review-again"
            className="rounded-xl bg-card py-3 text-sm font-semibold text-forest ring-1 ring-gold/50"
          >
            ↺ Practise again soon
          </button>
          <button
            type="button"
            onClick={() => {
              onReviewed(phrase.id, true);
              go(index + 1);
            }}
            data-testid="review-remembered"
            className="rounded-xl bg-forest py-3 text-sm font-semibold text-bone ring-1 ring-gold/60 hover:bg-forest-deep"
          >
            ✓ I remembered it
          </button>
        </div>
      ) : (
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
            data-testid={`${testId}-next`}
            className="flex-1 rounded-xl bg-forest py-3 text-sm font-semibold text-bone ring-1 ring-gold/60 hover:bg-forest-deep"
          >
            {index === items.length - 1 ? "Finish" : "Next →"}
          </button>
        </div>
      )}
    </div>
  );
}
