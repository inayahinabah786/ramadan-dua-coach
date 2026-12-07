"use client";

import Link from "next/link";
import { packs } from "@/lib/packs";
import { useProgress } from "@/lib/progress";

export function PackPicker() {
  const { progress, resetProgress } = useProgress();
  return (
    <section aria-labelledby="packs-heading" className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 id="packs-heading" className="text-lg font-bold">
          Choose a pack
        </h2>
        <span className="text-xs text-stone-500" data-testid="mastered-total">
          {progress.mastered.length} phrase{progress.mastered.length === 1 ? "" : "s"} mastered
        </span>
      </div>
      <ul className="space-y-3">
        {packs.map((pack) => {
          const done = pack.phrases.filter((ph) => progress.mastered.includes(ph.id)).length;
          const pct = Math.round((done / pack.phrases.length) * 100);
          return (
            <li key={pack.id}>
              <Link
                href={`/pack/${pack.id}`}
                data-testid={`pack-${pack.id}`}
                className="block rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200 transition hover:shadow-md hover:ring-emerald-400 focus-visible:outline-2 focus-visible:outline-emerald-600"
              >
                <div className="flex items-start gap-3">
                  <span aria-hidden className="text-3xl">{pack.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{pack.title}</h3>
                      {pack.practice_mode === "call_and_response" && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-800">
                          Call &amp; response
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-stone-600">{pack.subtitle}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <div
                        className="h-2.5 flex-1 overflow-hidden rounded-full bg-stone-200"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={pack.phrases.length}
                        aria-valuenow={done}
                        aria-label={`${pack.title} progress`}
                      >
                        <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-medium text-stone-600">
                        {done}/{pack.phrases.length}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      {(progress.mastered.length > 0 || progress.streak > 0) && !progress.demoMode && (
        <button type="button" onClick={resetProgress} className="text-xs text-stone-500 underline">
          Reset my progress
        </button>
      )}
    </section>
  );
}
