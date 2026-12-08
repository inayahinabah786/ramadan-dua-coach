import { PackPicker } from "@/components/PackPicker";

export default function Home() {
  const donationUrl = process.env.NEXT_PUBLIC_DONATION_URL;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-emerald-800 to-emerald-950 p-6 text-emerald-50 shadow-lg">
        <p className="font-arabic text-3xl text-amber-300" dir="rtl" lang="ar">
          رَمَضَانُ كَرِيمٌ
        </p>
        <h1 className="mt-1 text-2xl font-bold">Say it out loud, with confidence.</h1>
        <p className="mt-2 text-sm text-emerald-100">
          Listen, repeat, and get one gentle tip at a time. Built for new Muslims or anyone wanting to engage with the
          Ummah with confidence this Ramadan.
        </p>
      </section>
      <PackPicker />
      <section
        aria-labelledby="sadaqah-heading"
        className="rounded-2xl bg-amber-50/80 p-5 ring-1 ring-amber-200"
      >
        <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
          💧 Sadaqah Jariyah · Always Free
        </p>
        <h2 id="sadaqah-heading" className="mt-1 text-base font-bold text-emerald-950">
          Help build a Community Well
        </h2>
        <p className="mt-1 text-sm text-stone-700">
          This du&apos;a coach is free for everyone, always. If it&apos;s helping you practice with confidence, consider
          supporting{" "}
          <a
            href="https://www.thegivingwell.ca"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-900 underline underline-offset-2 hover:text-emerald-950"
          >
            The Giving Well
          </a>
          &apos;s Community Well fundraising project—ongoing charity that keeps giving long after Ramadan.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {donationUrl ? (
            <a
              href={donationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
            >
              Support the Community Well →
            </a>
          ) : (
            <span className="inline-flex items-center rounded-xl bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900 ring-1 ring-amber-300">
              Community Well fundraiser link coming soon
            </span>
          )}
          <span className="text-xs text-stone-500">No paywalls, no account needed—every feature stays free.</span>
        </div>
      </section>
    </div>
  );
}
