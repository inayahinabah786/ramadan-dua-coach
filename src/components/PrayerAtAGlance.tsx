// A compact "how many rakʿahs, and how a prayer flows" card for the first-prayer stage of Start Here.
// English only: the Arabic lives on the phrase cards. Please have a teacher review.
const PRAYERS = [
  { name: "Fajr", time: "dawn", rakahs: 2 },
  { name: "Ẓuhr", time: "midday", rakahs: 4 },
  { name: "ʿAṣr", time: "afternoon", rakahs: 4 },
  { name: "Maghrib", time: "sunset", rakahs: 3 },
  { name: "ʿIshāʾ", time: "night", rakahs: 4 },
];

const FAJR_STEPS = [
  "Stand facing the qiblah, make your intention in your heart, and say the opening takbīr: Allāhu akbar.",
  "Recite al-Fātiḥah, then a short sūrah such as al-Kawthar or al-Ikhlāṣ.",
  "Bow (rukūʿ) and say Subḥāna rabbiya-l-ʿaẓīm. Rise and say Samiʿa-llāhu li-man ḥamidah, Rabbanā wa laka-l-ḥamd.",
  "Prostrate (sujūd) and say Subḥāna rabbiya-l-aʿlā. Sit briefly, then prostrate a second time.",
  "Stand for the second rakʿah and repeat: al-Fātiḥah, a short sūrah, rukūʿ and two sujūds.",
  "Sit for the tashahhud and the ṣalawāt, then end with the taslīm to the right and to the left.",
];

const RAKAH_SOURCE = "https://qaf.ai/passages/25a80ce8-0874-5515-aa02-091701165834";
const SURAH_SOURCE = "https://qaf.ai/passages/b50a8849-5dbe-5737-abd5-69aebf7f0638";

export function PrayerAtAGlance() {
  return (
    <div className="mt-3 space-y-3 rounded-xl bg-bone p-3 ring-1 ring-gold/30" data-testid="prayer-at-a-glance">
      <div>
        <h3 className="text-sm font-semibold text-forest">The five prayers at a glance</h3>
        <table className="mt-1 w-full text-left text-sm">
          <thead>
            <tr className="text-xs text-espresso/80">
              <th className="py-1 font-semibold">Prayer</th>
              <th className="py-1 font-semibold">When</th>
              <th className="py-1 text-right font-semibold">Rakʿahs</th>
            </tr>
          </thead>
          <tbody>
            {PRAYERS.map((p) => (
              <tr key={p.name} className="border-t border-gold/20">
                <td className="py-1 font-medium text-forest">{p.name}</td>
                <td className="py-1 text-espresso/90">{p.time}</td>
                <td className="py-1 text-right font-semibold text-forest">{p.rakahs}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-1 text-xs text-espresso/90">
          In every prayer, the first two rakʿahs have al-Fātiḥah and then a short sūrah; any rakʿah after that has
          al-Fātiḥah only. In the 3- and 4-rakʿah prayers, you sit for a short tashahhud after the second rakʿah.
        </p>
      </div>
      <div>
        <h3 className="text-sm font-semibold text-forest">Your first prayer, step by step: Fajr (2 rakʿahs)</h3>
        <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-espresso/90">
          {FAJR_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
      <p className="text-[11px] text-espresso/80">
        Sources: ʿĀʾishah in al-Bukhārī and Muslim, with Aḥmad&apos;s wording on Maghrib (
        <a href={RAKAH_SOURCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          Subul al-Salām 3/103
        </a>
        ); Abū Qatādah in al-Bukhārī 759 and Muslim 451 (
        <a href={SURAH_SOURCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          sharḥ
        </a>
        ). Details differ between the schools, so check with your teacher.
      </p>
    </div>
  );
}
