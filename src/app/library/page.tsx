import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { PracticeView } from "@/components/PracticeView";
import { getLibrary, toPracticePack } from "@/lib/duaLibrary.server";
import { DUA_LIBRARY_NAME, getPhrase } from "@/lib/packs";

// Re-read The Giving Well's Du'a Library sheet at most once an hour (matches refresh_minutes in data/dua_library.json).
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: DUA_LIBRARY_NAME,
  description: "The du'as and dhikr shared on The Giving Well's Instagram, TikTok and YouTube Shorts.",
  path: "/library",
});

export default async function LibraryPage() {
  const { duas, links } = await getLibrary();
  const { pack, readOnly } = toPracticePack(duas);
  const linked = links
    .map((l) => ({ ...l, phrase: getPhrase(l.phraseId) }))
    .filter((l) => l.phrase && l.packId);

  return (
    <div className="space-y-6" data-testid="dua-library">
      {pack.phrases.length > 0 ? (
        <PracticeView pack={pack} />
      ) : (
      <section className="rounded-3xl bg-gradient-to-br from-forest-soft to-forest-deep p-6 text-bone shadow-lg ring-1 ring-gold/50">
        <h1 className="font-serif text-2xl font-bold text-bone">{DUA_LIBRARY_NAME}</h1>
        <p className="mt-2 text-sm text-sand">
          The du&apos;as and dhikr we share on Instagram, TikTok and YouTube Shorts, gathered in one place so you can
          come back to them whenever your heart needs them. Each one is checked against its source before it is added.
        </p>
      </section>
      )}

      {readOnly.length === 0 ? (
        duas.length === 0 && (
          <p className="rounded-2xl bg-card p-4 text-sm text-espresso/90 ring-1 ring-gold/30">
            New du&apos;as from our library will appear here soon, in shā&apos; Allāh.
          </p>
        )
      ) : (
        <ul className="space-y-4">
          {readOnly.map((d) => (
            <li
              key={d.duaId}
              id={d.duaId}
              data-dua-id={d.duaId}
              className="rounded-2xl bg-card p-5 shadow-sm ring-1 ring-gold/30"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gold-ink">{d.type}</p>
              <p className="font-arabic mt-3 text-right text-2xl leading-loose text-espresso" dir="rtl" lang="ar">
                {d.arabic}
              </p>
              <p className="mt-3 text-sm italic text-forest">{d.transliteration}</p>
              <p className="mt-2 text-sm text-espresso">{d.translation}</p>
              <p className="mt-3 text-xs text-espresso/80">
                <span className="font-semibold">Source:</span> {d.source}
              </p>
              <p className="mt-1 text-[11px] text-espresso/70">As shared on The Giving Well</p>
            </li>
          ))}
        </ul>
      )}

      {linked.length > 0 && (
        <section aria-labelledby="also-heading" className="space-y-2">
          <h2 id="also-heading" className="text-base font-bold">
            Also from our library, ready to practise out loud
          </h2>
          <ul className="space-y-2">
            {linked.map((l) => (
              <li key={l.duaId} data-dua-id={l.duaId} data-phrase-id={l.phraseId}>
                <Link
                  href={`/pack/${l.packId}`}
                  className="block rounded-2xl bg-card p-3 text-sm text-forest ring-1 ring-gold/30 hover:ring-gold"
                >
                  {l.phrase!.title} →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
