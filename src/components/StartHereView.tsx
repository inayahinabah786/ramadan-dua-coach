"use client";

import Link from "next/link";
import { useState } from "react";
import { getPackForPhrase, getPhrase } from "@/lib/packs";
import { useProgress } from "@/lib/progress";
import { START_STAGES } from "@/lib/startHere";
import { PrayerAtAGlance } from "./PrayerAtAGlance";
import { PhraseStepper, type StepItem } from "./PhraseStepper";

const ITEMS: StepItem[] = START_STAGES.flatMap((stage) =>
  stage.steps.flatMap(({ id, note }) => {
    const phrase = getPhrase(id);
    const pack = getPackForPhrase(id);
    return phrase && pack ? [{ phrase, pack, label: stage.title, note }] : [];
  }),
);

export function StartHereView() {
  const { progress } = useProgress();
  const [startIndex, setStartIndex] = useState<number | null>(null);
  const done = ITEMS.filter((i) => progress.mastered.includes(i.phrase.id)).length;

  return (
    <div className="space-y-5">
      <Link href="/" className="text-sm font-medium text-forest hover:underline">
        ← All packs
      </Link>
      <section className="rounded-3xl bg-gradient-to-br from-forest-soft to-forest-deep p-5 text-bone shadow-lg ring-1 ring-gold/50">
        <h1 className="font-serif text-2xl font-bold text-bone">New Muslim: Start Here</h1>
        <p className="mt-2 text-sm text-sand">
          Welcome. You don&apos;t need to learn everything at once. Here are {ITEMS.length} essentials in a gentle order,
          starting with the call to prayer. Go at your own pace, and come back any time.
        </p>
        <p className="mt-2 text-sm text-sand">
          While you learn, you can always make du&apos;a to Allah in your own words and your own language.{" "}
          <Link href="/faq" className="text-gold underline underline-offset-2">
            Read more in the FAQ
          </Link>
          .
        </p>
        <p className="mt-3 text-xs font-semibold text-gold" data-testid="start-progress">
          {done} of {ITEMS.length} mastered
        </p>
      </section>

      {startIndex === null ? (
        <>
          <ol className="space-y-4" data-testid="start-outline">
            {START_STAGES.map((stage) => {
              const stageIds = stage.steps.map((s) => s.id);
              const firstIdx = ITEMS.findIndex((i) => i.phrase.id === stageIds[0]);
              const nextIdx = ITEMS.findIndex((i) => stageIds.includes(i.phrase.id) && !progress.mastered.includes(i.phrase.id));
              const stageDone = stageIds.filter((id) => progress.mastered.includes(id)).length;
              return (
              <li key={stage.title} className="rounded-2xl bg-card p-4 ring-1 ring-gold/30">
                <h2 className="font-serif text-base font-semibold text-forest">{stage.title}</h2>
                <p className="text-sm text-espresso/90">{stage.intro}</p>
                {stage.guide === "prayer" && <PrayerAtAGlance />}
                <ul className="mt-2 space-y-1 text-sm">
                  {stage.steps.map(({ id }) => {
                    const phrase = getPhrase(id);
                    if (!phrase) return null;
                    const mastered = progress.mastered.includes(id);
                    return (
                      <li key={id} className="flex gap-2">
                        <span aria-hidden className={mastered ? "text-forest" : "text-gold-ink"}>
                          {mastered ? "✓" : "○"}
                        </span>
                        <span>{phrase.title.replace(/^\d+\.\s*/, "")}</span>
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  onClick={() => setStartIndex(Math.max(0, nextIdx >= 0 ? nextIdx : firstIdx))}
                  data-testid={`start-begin-${stage.title.slice(0, 7).replace(/\W+/g, "").toLowerCase()}`}
                  className="mt-3 w-full rounded-xl bg-forest py-3 text-sm font-semibold text-bone ring-1 ring-gold/60 hover:bg-forest-deep"
                >
                  {stageDone === stageIds.length ? "Review this stage" : stageDone > 0 ? "Continue this stage" : "Start this stage"}
                </button>
              </li>
              );
            })}
          </ol>
        </>
      ) : (
        <PhraseStepper
          items={ITEMS}
          testId="start-stepper"
          startIndex={startIndex}
          doneMessage={
            <>
              <p className="font-serif text-lg font-semibold text-forest">You&apos;ve walked the whole path. Alḥamdulillāh!</p>
              <p className="text-sm text-espresso/90">
                Keep them fresh in{" "}
                <Link href="/review" className="text-forest underline underline-offset-2">
                  Favourites &amp; revision
                </Link>
                , or explore the full packs.
              </p>
            </>
          }
        />
      )}
    </div>
  );
}
