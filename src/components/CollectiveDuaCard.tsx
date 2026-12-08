import { CUSTOM_DUA_SOURCE_URL } from "@/lib/giving";

/** The well's "Collective Du'a" (secondary intention of the Community Well). Checked in Qaf on 2026-12-08. */
export function CollectiveDuaCard() {
  return (
    <figure className="mt-3 rounded-xl bg-card/80 p-4 ring-1 ring-gold/40" data-testid="collective-dua">
      <figcaption className="text-xs font-bold uppercase tracking-wide text-gold-ink">The well&apos;s Collective Du&apos;a</figcaption>
      <p className="mt-2 text-center font-arabic text-2xl leading-loose text-forest" dir="rtl" lang="ar">
        اللَّهُمَّ اغْفِرْ لِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ، الأَحْيَاءِ مِنْهُمْ وَالأَمْوَاتِ
      </p>
      <p className="mt-1 text-center text-sm italic text-ink">
        Allāhumma-ghfir lil-muʾminīna wal-muʾmināt, al-aḥyāʾi minhum wal-amwāt
      </p>
      <p className="mt-1 text-center text-sm text-ink">
        O Allah, forgive the believing men and women, the living among them and those who have passed.
      </p>
      <p className="mt-2 text-xs text-espresso/90">
        Every share of the Community Deep Water Well carries this du&apos;a for all the believers. A widely used du&apos;a, not a fixed
        Prophetic wording: reported from al-Shaʿbī, and al-Ṭabarānī narrates that the Prophet ﷺ sought forgiveness for
        the believing men and women (
        <a
          href={CUSTOM_DUA_SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-forest underline underline-offset-2 hover:text-forest-deep"
        >
          Kashf al-Khafāʾ 550
        </a>
        ).
      </p>
    </figure>
  );
}
