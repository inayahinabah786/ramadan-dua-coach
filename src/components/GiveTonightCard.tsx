"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { isLastTenNights } from "@/lib/hijri";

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
const WELL_URL = "/api/launchgood/well";

const money = (n: number, currency: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);

/**
 * Shown all year. During the last ten nights of Ramadan it speaks to tonight; otherwise it frames the last ten nights as upcoming. Invites people to give to The Giving Well's
 * own LaunchGood campaign for the Collective Du'a Community Well. Gifts there count toward the same well
 * as the Shopify shares. Hidden until LAUNCHGOOD_WELL_CAMPAIGN_ID is set, or if LaunchGood can't be reached.
 */
export function GiveTonightCard() {
  const lastTen = useSyncExternalStore(subscribeNoop, () => isLastTenNights(), () => false);
  const show = true;
  const [campaign, setCampaign] = useState<Campaign | null>(null);

  useEffect(() => {
    if (!show) return;
    let live = true;
    fetch(WELL_URL)
      .then((r) => (r.ok ? (r.json() as Promise<{ campaign: Campaign | null }>) : { campaign: null }))
      .then(({ campaign: c }) => {
        if (live) setCampaign(c);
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
          🌙 {lastTen ? "The last ten nights · Give tonight" : "Ramadan giving · Ready for the last ten nights"}
        </p>
        <p className="mt-1 text-sm text-ink">
          Laylat al-Qadr is better than a thousand months (Sūrat al-Qadr 97:3).{" "}
          {lastTen ? "" : "It falls in the last ten nights of Ramadan, and charity is loved in every month. "}You can
          also give to our Collective Du&apos;a Community Well through LaunchGood. It counts toward the same well.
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
          The Giving Well&apos;s own campaign on LaunchGood. Funds go to IDRF (International Development and Relief
          Foundation), a registered Canadian charity, for clean water projects. 100% of every gift is passed on, after
          payment and platform fees. We keep $0.
        </p>
      </div>
    </aside>
  );
}
