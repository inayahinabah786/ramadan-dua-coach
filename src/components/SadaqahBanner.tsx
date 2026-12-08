"use client";

import { usePathname } from "next/navigation";

export function SadaqahBanner() {
  const pathname = usePathname();
  const isPracticePage = pathname?.startsWith("/pack/");
  const donationUrl = process.env.NEXT_PUBLIC_DONATION_URL;

  return (
    <section
      aria-labelledby="sadaqah-heading"
      className="mt-8 rounded-2xl bg-amber-50/80 p-5 ring-1 ring-amber-200"
    >
      <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
        💧 Sadaqah Jariyah · Always Free
      </p>
      <h2 id="sadaqah-heading" className="mt-1 text-base font-bold text-emerald-950">
        {isPracticePage
          ? "“Which charity is best?” The Prophet ﷺ replied, “Providing water.”"
          : "Help build our Collective Du'a Community Well"}
      </h2>
      <p className="mt-1 text-sm text-stone-700">
        {isPracticePage ? (
          <>
            When Sa&apos;d ibn &apos;Ubadah (may Allah be pleased with him) asked the Prophet ﷺ which charity is best, he
            answered, &ldquo;Water&rdquo; (Sunan Abī Dāwūd 1679). If this free app is helping you, consider supporting{" "}
            <a
              href="https://www.thegivingwell.ca"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-900 underline underline-offset-2 hover:text-emerald-950"
            >
              The Giving Well
            </a>
            &apos;s Collective Du&apos;a Community Well as ongoing Sadaqah Jariyah.
          </>
        ) : (
          <>
            This du&apos;a coach is free for everyone, always. If it&apos;s helping you practice with confidence,
            consider supporting{" "}
            <a
              href="https://www.thegivingwell.ca"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-900 underline underline-offset-2 hover:text-emerald-950"
            >
              The Giving Well
            </a>
            &apos;s Collective Du&apos;a Community Well fundraising project—ongoing charity that keeps giving long
            after Ramadan.
          </>
        )}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {donationUrl ? (
          <a
            href={donationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
          >
            Support the Collective Du&apos;a Community Well →
          </a>
        ) : (
          <span className="inline-flex items-center rounded-xl bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900 ring-1 ring-amber-300">
            Collective Du&apos;a Community Well link coming soon
          </span>
        )}
        <span className="text-xs text-stone-500">No paywalls, no account needed—every feature stays free.</span>
      </div>
    </section>
  );
}
