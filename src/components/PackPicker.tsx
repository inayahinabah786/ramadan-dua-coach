"use client";

import Link from "next/link";
import { DUA_LIBRARY_NAME, packs } from "@/lib/packs";
import type { Pack } from "@/lib/types";
import { useProgress } from "@/lib/progress";

/** Homepage flow: learner-friendly order, grouped into short sections. Pack content is unchanged. */
const SECTIONS: {
  heading: string;
  packIds: string[];
  includeLibrary?: boolean;
}[] = [
  { heading: "The testimony of faith", packIds: ["shahadah"] },
  {
    heading: "Prayer foundations",
    packIds: [
      "daily_purity_sleep",
      "understanding_athan",
      "answering_athan",
      "perfecting_salah",
      "short_surahs",
    ],
  },
  {
    heading: "Everyday life",
    packIds: ["everyday_expressions", "jumuah", "honorifics_quran"],
  },
  {
    heading: "Ramadan & Eid",
    packIds: ["ramadan_fasting", "ramadan_eid_socials"],
  },
  { heading: "Community", packIds: [], includeLibrary: true },
];

export function PackPicker() {
  const { progress, resetProgress } = useProgress();
  return (
    <section aria-labelledby="packs-heading" className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 id="packs-heading" className="text-lg font-bold">
          Choose a pack
        </h2>
        <span className="text-xs text-espresso/80" data-testid="mastered-total">
          {progress.mastered.length} phrase
          {progress.mastered.length === 1 ? "" : "s"} mastered
        </span>
      </div>
      {SECTIONS.map((section) => {
        const sectionPacks = section.packIds
          .map((id) => packs.find((p) => p.id === id))
          .filter((p): p is Pack => Boolean(p));
        return (
          <div key={section.heading} className="space-y-3 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-gold-ink">
              {section.heading}
            </h3>
            <ul className="space-y-3">
              {sectionPacks.map((pack) => {
                const done = pack.phrases.filter((ph) =>
                  progress.mastered.includes(ph.id),
                ).length;
                const pct = Math.round((done / pack.phrases.length) * 100);
                return (
                  <li key={pack.id}>
                    <Link
                      href={`/pack/${pack.id}`}
                      data-testid={`pack-${pack.id}`}
                      className="block rounded-2xl bg-card p-4 shadow-sm ring-1 ring-gold/30 transition hover:shadow-md hover:ring-gold focus-visible:outline-2 focus-visible:outline-gold"
                    >
                      <div className="flex items-start gap-3">
                        <span aria-hidden className="text-3xl">
                          {pack.emoji}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{pack.title}</h4>
                            {pack.practice_mode === "call_and_response" && (
                              <span className="rounded-full bg-gold-pale px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gold-ink ring-1 ring-gold/60">
                                Call &amp; response
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-espresso/90">
                            {pack.subtitle}
                          </p>
                          <div className="mt-3 flex items-center gap-3">
                            <div
                              className="h-2.5 flex-1 overflow-hidden rounded-full bg-sand"
                              role="progressbar"
                              aria-valuemin={0}
                              aria-valuemax={pack.phrases.length}
                              aria-valuenow={done}
                              aria-label={`${pack.title} progress`}
                            >
                              <div
                                className="h-full rounded-full bg-forest-soft transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium text-espresso/90">
                              {done}/{pack.phrases.length}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
              {section.includeLibrary && (
                <li>
                  <Link
                    href="/library"
                    data-testid="pack-dua-library"
                    className="block rounded-2xl bg-card p-4 shadow-sm ring-1 ring-gold/30 transition hover:shadow-md hover:ring-gold focus-visible:outline-2 focus-visible:outline-gold"
                  >
                    <div className="flex items-start gap-3">
                      <span aria-hidden className="text-3xl">
                        💧
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold">{DUA_LIBRARY_NAME}</h4>
                        <p className="text-sm text-espresso/90">
                          The du&apos;as we share on Instagram, TikTok and
                          YouTube Shorts.
                        </p>
                      </div>
                    </div>
                  </Link>
                </li>
              )}
            </ul>
          </div>
        );
      })}
      {(progress.mastered.length > 0 || progress.streak > 0) &&
        !progress.demoMode && (
          <button
            type="button"
            onClick={resetProgress}
            className="text-xs text-espresso/80 underline"
          >
            Reset my progress
          </button>
        )}
    </section>
  );
}
