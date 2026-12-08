"use client";

import Link from "next/link";
import { useState } from "react";
import { getPackForPhrase, getPhrase } from "@/lib/packs";
import { useProgress } from "@/lib/progress";
import { daysUntilDue, isDue, useReview } from "@/lib/favourites";
import { PhraseStepper, type StepItem } from "./PhraseStepper";

function toItem(id: string): StepItem | null {
  const phrase = getPhrase(id);
  const pack = getPackForPhrase(id);
  return phrase && pack ? { phrase, pack } : null;
}

function dueLabel(days: number): string {
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

export function ReviewView() {
  const { review, toggleFavourite, markReviewed } = useReview();
  const { progress } = useProgress();
  const [session, setSession] = useState<StepItem[] | null>(null);

  // Starred phrases first, then mastered ones, without repeats.
  const ids = [...review.favourites, ...progress.mastered.filter((id) => !review.favourites.includes(id))];
  const due = ids.filter((id) => isDue(review.items[id]));

  if (session) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSession(null)}
          className="text-sm font-medium text-forest hover:underline"
        >
          ← Back to my list
        </button>
        <h1 className="font-serif text-xl font-bold text-forest">Today&apos;s revision</h1>
        <PhraseStepper
          items={session}
          onReviewed={markReviewed}
          testId="review-stepper"
          doneMessage={
            <>
              <p className="font-serif text-lg font-semibold text-forest">Revision done for today</p>
              <p className="text-sm text-espresso/90">
                Each phrase you remembered comes back after a longer gap. The ones to practise again come back tomorrow.
              </p>
            </>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link href="/" className="text-sm font-medium text-forest hover:underline">
        ← All packs
      </Link>
      <section className="rounded-3xl bg-card p-5 shadow-sm ring-1 ring-gold/30">
        <h1 className="font-serif text-2xl font-bold text-forest">Favourites &amp; revision</h1>
        <p className="mt-1 text-sm text-espresso/90">
          Tap ☆ on any phrase to save it here. Saved and mastered phrases come back for a short review after 1, 3, 7, 14
          and 30 days, so they stay with you.
        </p>
        <button
          type="button"
          disabled={due.length === 0}
          onClick={() => setSession(due.map(toItem).filter((x): x is StepItem => !!x))}
          data-testid="start-review"
          className="mt-4 w-full rounded-xl bg-forest py-3 text-sm font-semibold text-bone ring-1 ring-gold/60 hover:bg-forest-deep disabled:opacity-40"
        >
          {due.length > 0
            ? `Review ${due.length} phrase${due.length === 1 ? "" : "s"} now`
            : ids.length > 0
              ? "Nothing due today. Come back tomorrow"
              : "Nothing saved yet"}
        </button>
      </section>

      {ids.length === 0 ? (
        <p className="rounded-2xl bg-sand/60 p-4 text-sm text-ink ring-1 ring-gold/40" data-testid="review-empty">
          Open any pack and tap ☆ next to a phrase&apos;s title. Phrases you master are added here too.
        </p>
      ) : (
        <ul className="space-y-2" data-testid="review-list">
          {ids.map((id) => {
            const item = toItem(id);
            if (!item) return null;
            const starred = review.favourites.includes(id);
            return (
              <li key={id} className="flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-gold/30">
                <button
                  type="button"
                  onClick={() => toggleFavourite(id)}
                  aria-pressed={starred}
                  aria-label={starred ? `Remove ${item.phrase.title} from favourites` : `Add ${item.phrase.title} to favourites`}
                  className="text-lg text-gold-ink"
                >
                  <span aria-hidden>{starred ? "★" : "☆"}</span>
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{item.phrase.title}</p>
                  <p className="font-arabic truncate text-base text-forest" dir="rtl" lang="ar">
                    {item.phrase.arabic}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-espresso/80">{dueLabel(daysUntilDue(review.items[id]))}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
