import Link from "next/link";
import { getPhrase } from "@/lib/packs";
import { ShahadahListen } from "@/components/ShahadahListen";

/** Homepage card: the shahādah, front and centre, for anyone exploring Islam or newly Muslim. */
export function ShahadahCard() {
  const full = getPhrase("sh_full");
  if (!full) return null;
  return (
    <section
      aria-labelledby="shahadah-heading"
      data-testid="shahadah-card"
      className="rounded-3xl bg-card p-5 shadow-md ring-2 ring-gold"
    >
      <p className="text-xs font-bold uppercase tracking-wide text-gold-ink">The testimony of faith</p>
      <h2 id="shahadah-heading" className="font-serif text-xl font-bold text-forest">
        The Shahādah
      </h2>
      <p className="mt-3 font-arabic text-3xl leading-loose text-forest" dir="rtl" lang="ar">
        {full.arabic}
      </p>
      <p className="mt-2 text-sm italic text-espresso">{full.transliteration}</p>
      <p className="mt-1 text-sm text-espresso/90">{full.meaning}</p>
      <ShahadahListen arabic={full.arabic} />
      <p className="mt-3 text-sm text-espresso/90">
        These are the words at the heart of Islam. Whether you are exploring Islam, preparing to say them, or have said
        them already, you&apos;re welcome to listen and learn how they sound, one word at a time.
      </p>
      <p className="mt-2 text-sm text-espresso/90">
        A person becomes Muslim by saying these words sincerely, believing them in their heart. It&apos;s a personal step
        between you and Allah, and it&apos;s yours to take whenever your heart is ready. You can say it anywhere. You
        don&apos;t need a ceremony, a witness or anyone&apos;s permission. Many people like to say it with a local masjid
        or a Muslim friend, who can welcome you and support you afterwards.
      </p>
      <Link
        href="/pack/shahadah"
        data-testid="shahadah-learn"
        className="mt-4 block w-full rounded-xl bg-forest py-3 text-center text-sm font-semibold text-bone ring-1 ring-gold/60 hover:bg-forest-deep"
      >
        Practise the shahādah, word by word
      </Link>
    </section>
  );
}
