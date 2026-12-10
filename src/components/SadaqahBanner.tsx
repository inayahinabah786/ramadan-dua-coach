"use client";

import { usePathname } from "next/navigation";
import { GIVE_10_URL, LEDGER_URL, WELL_URL } from "@/lib/giving";
import { CollectiveDuaCard } from "./CollectiveDuaCard";
import { GiveTonightCard } from "./GiveTonightCard";
import { ShareButton } from "./ShareButton";
import { WellProgress } from "./WellProgress";

export function GiveButtons({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={WELL_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="give-well"
        className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-bone ring-1 ring-gold/60 transition hover:bg-forest-deep"
      >
        Give a share to the Well →
      </a>
      <a
        href={GIVE_10_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="give-10"
        className="inline-flex items-center rounded-xl bg-card px-4 py-2.5 text-sm font-semibold text-forest ring-1 ring-gold/60 transition hover:ring-gold"
      >
        Give a $10 ripple
      </a>
      {!compact && <ShareButton />}
    </div>
  );
}

export function GivingNote() {
  return (
    <p className="text-xs text-espresso/90">
      100% of every gift goes to The Giving Well&apos;s Community Deep Water Well, built through Muslim Hands Canada, a
      registered charity, after payment and platform fees (Shopify). Gifts on LaunchGood go to IDRF, a registered Canadian
      charity, for clean water projects. We keep $0. The Giving Well itself is a social enterprise, not a registered charity,
      so gifts don&apos;t get a tax receipt.{" "}
      <a
        href={LEDGER_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-forest underline underline-offset-2 hover:text-forest-deep"
      >
        See where every dollar goes
      </a>
      .
    </p>
  );
}

export function SadaqahBanner() {
  const pathname = usePathname();
  const isPracticePage = pathname?.startsWith("/pack/");

  return (
    <section
      aria-labelledby="sadaqah-heading"
      data-testid="sadaqah-banner"
      className="mt-8 rounded-2xl bg-sand/70 p-5 ring-1 ring-gold/50"
    >
      <p className="text-xs font-bold uppercase tracking-wide text-espresso">💧 Sadaqah Jariyah · Always Free</p>
      <h2 id="sadaqah-heading" className="mt-1 text-base font-bold text-forest">
        {isPracticePage
          ? "“Which charity is best?” The Prophet ﷺ replied, “Water.”"
          : "Help us dig a Community Deep Water Well"}
      </h2>
      <p className="mt-1 text-sm text-ink">
        {isPracticePage ? (
          <>
            When Sa&apos;d ibn &apos;Ubadah (may Allah be pleased with him) asked which charity is best, the Prophet ﷺ
            answered, &ldquo;Water&rdquo; (Sunan Abī Dāwūd 1679). If this free app is helping you, every share flows into
            The Giving Well&apos;s Community Deep Water Well. It&apos;s built through Muslim Hands Canada, a registered
            charity, so clean water reaches a whole community, and the reward keeps flowing.
          </>
        ) : (
          <>
            This du&apos;a coach is free for everyone, always. Every share flows into The Giving Well&apos;s Community
            Deep Water Well. It&apos;s built through Muslim Hands Canada, a registered charity, so clean water reaches
            a whole community, and the reward keeps flowing.
          </>
        )}
      </p>
      {!isPracticePage && <CollectiveDuaCard />}
      <WellProgress />
      <div className="mt-4 space-y-3">
        <GiveButtons />
        <GivingNote />
        <p className="text-xs text-espresso/80">No paywalls, no account needed. Every feature stays free.</p>
      </div>
      <GiveTonightCard />
    </section>
  );
}
