"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { isLastTenNights } from "@/lib/hijri";
import { useProgress } from "@/lib/progress";

interface Campaign {
  id: string;
  name: string;
  url: string;
  imageUrl: string | null;
  organization: string | null;
  location: string | null;
  raised: number;
  goal: number | null;
  currency: string;
  fundedPercentage: number;
  donationCount: number;
  daysLeft: number | null;
}

const subscribeNoop = () => () => {};
const CAMPAIGNS_URL = "/api/launchgood/campaigns?categories=food-water&sort=almost_funded&limit=6";

const money = (n: number, currency: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);

/**
 * Option A: during the last ten nights of Ramadan (or in Judge Demo mode), suggest one LaunchGood
 * water or food campaign that is close to its goal. Hidden if LaunchGood isn't set up or can't be reached.
 */
export function GiveTonightCard() {
  const lastTen = useSyncExternalStore(subscribeNoop, () => isLastTenNights(), () => false);
  const { progress } = useProgress();
  const show = lastTen || progress.demoMode;
  const [campaign, setCampaign] = useState<Campaign | null>(null);

  useEffect(() => {
    if (!show) return;
    let live = true;
    fetch(CAMPAIGNS_URL)
      .then((r) => (r.ok ? (r.json() as Promise<{ campaigns: Campaign[] }>) : { campaigns: [] }))
      .then(({ campaigns }) => {
        if (live) setCampaign(campaigns.find((c) => c.goal) ?? campaigns[0] ?? null);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [show]);

  if (!show || !campaign) return null;
  const pct = Math.min(campaign.fundedPercentage, 100);
  const link = `${campaign.url}${campaign.url.includes("?") ? "&" : "?"}utm_source=dua-coach&utm_medium=app&utm_campaign=last-ten`;

  return (
    <aside
      aria-labelledby="give-tonight-heading"
      className="mt-4 overflow-hidden rounded-xl bg-card ring-1 ring-gold/50"
      data-testid="give-tonight"
    >
      {campaign.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- remote LaunchGood banner, size unknown
        <img src={campaign.imageUrl} alt="" className="h-36 w-full object-cover" loading="lazy" />
      )}
      <div className="p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-gold-ink">
          🌙 {lastTen ? "The last ten nights" : "Last ten nights preview"} · Give tonight
        </p>
        <p className="mt-1 text-sm text-ink">
          Laylat al-Qadr is better than a thousand months (Sūrat al-Qadr 97:3). Here is one water and food campaign on
          LaunchGood that is close to its goal.
        </p>
        <h3 id="give-tonight-heading" className="mt-3 text-base font-semibold text-forest">
          {campaign.name}
        </h3>
        {(campaign.organization || campaign.location) && (
          <p className="text-xs text-espresso/90">
            {[campaign.organization, campaign.location].filter(Boolean).join(" · ")}
          </p>
        )}
        {campaign.goal ? (
          <div className="mt-3">
            <div
              className="h-2 overflow-hidden rounded-full bg-sand"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label={`${campaign.fundedPercentage}% funded`}
            >
              <div className="h-full rounded-full bg-forest" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-1 text-xs text-espresso">
              {money(campaign.raised, campaign.currency)} of {money(campaign.goal, campaign.currency)} ·{" "}
              {campaign.donationCount} gifts
              {campaign.daysLeft !== null && ` · ${campaign.daysLeft} days left`}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-xs text-espresso">
            {money(campaign.raised, campaign.currency)} raised · {campaign.donationCount} gifts
          </p>
        )}
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex min-h-11 items-center justify-center rounded-xl bg-forest px-4 text-sm font-semibold text-bone"
        >
          Give on LaunchGood →
        </a>
        <p className="mt-2 text-[11px] text-espresso/80">
          Campaign from LaunchGood. Gifts go to the campaign&apos;s organizer through LaunchGood, not to The Giving Well.
        </p>
      </div>
    </aside>
  );
}
