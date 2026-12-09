"use client";

import { useEffect, useState } from "react";
import { formatCad, wellGoal, wellRaised, wellUpdated } from "@/lib/giving";
import type { WellTotals } from "@/lib/wellTotals.server";

const INITIAL: WellTotals = { raised: wellRaised, goal: wellGoal, giftsFromApp: null, live: false, updated: wellUpdated };

export function WellProgress() {
  const [t, setT] = useState<WellTotals>(INITIAL);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/well-total")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: WellTotals | null) => {
        if (!cancelled && data) setT(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const pct = Math.min(100, Math.round((t.raised / t.goal) * 100));
  const updated = new Date(`${t.updated}T12:00:00`).toLocaleDateString("en-CA", {
    month: "short",
    ...(t.live ? { day: "numeric" } : {}),
    year: "numeric",
  });

  return (
    <div className="mt-3" data-testid="well-progress">
      {/* An empty bar only says "nothing yet", so it appears once the first gift is counted. */}
      {t.raised > 0 && (
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-bone ring-1 ring-gold/50"
          role="progressbar"
          aria-label="Raised toward The Giving Well's Community Deep Water Well"
          aria-valuemin={0}
          aria-valuemax={t.goal}
          aria-valuenow={t.raised}
        >
          <div
            className="h-full rounded-full bg-forest transition-[width] duration-700"
            style={{ width: `${Math.max(pct, t.raised > 0 ? 2 : 0)}%` }}
          />
        </div>
      )}
      <p className={`${t.raised > 0 ? "mt-1.5" : ""} text-xs text-espresso`}>
        {t.raised > 0 ? (
          <>
            <span className="font-semibold text-forest">{formatCad(t.raised)}</span> of {formatCad(t.goal)} raised
          </>
        ) : (
          <>
            Goal: <span className="font-semibold text-forest">{formatCad(t.goal)}</span> to dig one deep water well for a whole
            community. Gifts start at $10.
          </>
        )}
        {t.giftsFromApp ? (
          <>
            {" "}
            · <span className="font-semibold text-forest">{t.giftsFromApp}</span>{" "}
            {t.giftsFromApp === 1 ? "gift" : "gifts"} from people practising here
          </>
        ) : null}
        {t.launchgood ? <> · includes {formatCad(t.launchgood)} through LaunchGood</> : null}
        <span className="text-espresso/70"> · updated {updated}</span>
      </p>
    </div>
  );
}
