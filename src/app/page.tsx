import Link from "next/link";
import { PackPicker } from "@/components/PackPicker";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-forest-soft to-forest-deep p-6 text-bone shadow-lg ring-1 ring-gold/50">
        <p className="font-arabic text-3xl text-gold" dir="rtl" lang="ar">
          رَمَضَانُ كَرِيمٌ
        </p>
        <h1 className="mt-1 text-2xl font-bold text-bone">Say it out loud, with confidence.</h1>
        <p className="mt-2 text-sm text-sand">
          Listen, repeat, and get one gentle tip at a time. Built for new Muslims who want to engage with the Ummah with
          confidence this Ramadan.
        </p>
        <p className="mt-2 text-sm text-sand">
          Whether you took your shahādah yesterday or decades ago: gentle enough for new Muslims, meaningful for every
          heart drawing closer to Allah ﷻ.
        </p>
      </section>
      <Link
        href="/start"
        data-testid="start-here-link"
        className="flex items-center gap-3 rounded-2xl bg-gold-pale p-4 ring-1 ring-gold transition hover:shadow-md"
      >
        <span aria-hidden className="text-3xl">🌱</span>
        <span className="min-w-0 flex-1">
          <span className="block font-serif font-semibold text-forest">New Muslim? Start here</span>
          <span className="block text-sm text-espresso/90">The essentials in a gentle order, starting with the prayer.</span>
        </span>
        <span aria-hidden className="text-forest">→</span>
      </Link>
      <Link
        href="/library"
        data-testid="dua-library-link"
        className="flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-gold/40 transition hover:shadow-md hover:ring-gold"
      >
        <span aria-hidden className="text-3xl">💧</span>
        <span className="min-w-0 flex-1">
          <span className="block font-serif font-semibold text-forest">The Giving Well Du&apos;a Library</span>
          <span className="block text-sm text-espresso/90">The du&apos;as we share on Instagram, TikTok and YouTube Shorts.</span>
        </span>
        <span aria-hidden className="text-forest">→</span>
      </Link>
      <div className="grid grid-cols-2 gap-3 text-sm font-semibold">
        <Link
          href="/review"
          data-testid="review-link"
          className="rounded-2xl bg-card p-3 text-center text-forest ring-1 ring-gold/40 hover:ring-gold"
        >
          ★ Favourites &amp; revision
        </Link>
        <Link
          href="/faq"
          data-testid="faq-link"
          className="rounded-2xl bg-card p-3 text-center text-forest ring-1 ring-gold/40 hover:ring-gold"
        >
          ? Questions &amp; answers
        </Link>
      </div>
      <PackPicker />
    </div>
  );
}
