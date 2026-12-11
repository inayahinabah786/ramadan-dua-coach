// A compact "how many rakʿahs, and how a prayer flows" card for the first-prayer stage of Start Here.
// English only: the Arabic lives on the phrase cards. Wuḍūʾ steps follow Sayyid Sābiq, Fiqh al-Sunnah 1/43-50.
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

const WUDU_STEPS = [
  "Intend in your heart to make wuḍūʾ for prayer. Saying the intention aloud is not part of the sunnah.",
  "Say Bismillāh, then wash both hands up to the wrists, three times.",
  "Rinse your mouth and sniff water into your nose, then blow it out with your left hand. Do this three times, ideally from one handful each time.",
  "Wash your face three times, from the hairline to the chin and from ear to ear.",
  "Wash your right arm, then your left, three times each, up to and including the elbow.",
  "Wipe your head once with wet hands, from the front to the back and then back to the front. Then wipe your ears: the inside with your index fingers and the outside with your thumbs.",
  "Wash your right foot, then your left, three times each, up to and including the ankle. Make sure the heels are reached and run your little finger between the toes.",
  "Say the testimony from the “After wuḍūʾ” card in this stage (Ashhadu an lā ilāha illa-llāh…). Many people then pray two rakʿahs.",
];

const WUDU_REWARDS = [
  "When you wash your face, every sin your eyes looked at leaves with the water; your hands, every sin they did; your feet, every sin they walked towards. You come out clean of sins (Muslim 244, Abū Hurayrah). In another report, the sins come out of the body, even from under the fingernails (Muslim 245, ʿUthmān).",
  "On the Day of Resurrection the Prophet ﷺ will know his ummah by their shining faces and limbs, from the traces of wuḍūʾ (al-Bukhārī 136, Muslim 246, Abū Hurayrah).",
  "Saying the testimony after wuḍūʾ: the eight gates of Paradise are opened for you, and you may enter by whichever you wish (Muslim 234, ʿUmar).",
  "Two rakʿahs after wuḍūʾ, without letting your mind wander to worldly matters: your earlier sins are forgiven (al-Bukhārī 159, Muslim 226, ʿUthmān).",
  "Two rakʿahs after wuḍūʾ, turning to them with your heart and your face: Paradise becomes due for you (Muslim 234, ʿUqbah ibn ʿĀmir).",
  "Bilāl told the Prophet ﷺ his most hopeful deed was that he never made wuḍūʾ, day or night, without praying with it what was written for him; the Prophet ﷺ had heard his footsteps ahead of him in Paradise (al-Bukhārī 1149).",
];

const FIQH_SUNNAH = "https://qaf.ai/passages/";
const WUDU_SOURCES = [
  { label: "the required parts and their order", id: "2c05b6aa-6e48-5371-9f2f-745c7927b9d3" },
  { label: "the sunnahs, including three times", id: "9a3875a2-e5c9-56b5-b41c-0929b15b6efd" },
  { label: "the du'a after and the two rakʿahs", id: "51c9cddc-b55e-5cdf-82aa-61f3dbaf31fd" },
  { label: "its virtues", id: "69522aaa-d1cd-52f4-bd62-b1eee38e331b" },
];

const RAKAH_SOURCE = "https://qaf.ai/passages/25a80ce8-0874-5515-aa02-091701165834";
const SURAH_SOURCE = "https://qaf.ai/passages/b50a8849-5dbe-5737-abd5-69aebf7f0638";

export function PrayerAtAGlance() {
  return (
    <div className="mt-3 space-y-3 rounded-xl bg-bone p-3 ring-1 ring-gold/30" data-testid="prayer-at-a-glance">
      <div data-testid="wudu-steps">
        <h3 className="text-sm font-semibold text-forest">Wuḍūʾ, step by step</h3>
        <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-espresso/90">
          {WUDU_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <h4 className="mt-3 text-sm font-semibold text-forest">What wuḍūʾ is worth</h4>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-espresso/90" data-testid="wudu-rewards">
          {WUDU_REWARDS.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-1 text-xs text-espresso/90">
          These are promises from the Prophet ﷺ; only Allah knows what is accepted. Wuḍūʾ is worship in itself, not
          only a way to be pure.
        </p>
        <p className="mt-3 text-xs text-espresso/90">
          Do the parts in this order, one after another. Three washes is the sunnah; going past three is wasteful, so
          do not add more. Once your skin is wet through, one wash of each part is also valid.
        </p>
        <p className="mt-1 text-[11px] text-espresso/80">
          Following Sayyid Sābiq, Fiqh al-Sunnah, vol. 1:{" "}
          {WUDU_SOURCES.map((w, i) => (
            <span key={w.id}>
              {i > 0 && "; "}
              <a href={FIQH_SUNNAH + w.id} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                {w.label}
              </a>
            </span>
          ))}
          .
        </p>
      </div>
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
        <p className="mt-1 text-xs text-espresso/90">
          Before the two fard rakʿahs of Fajr there are two short sunnah rakʿahs. The Prophet ﷺ said they are better
          than the world and everything in it (Muslim, via{" "}
          <a href={FIQH_SUNNAH + "e7121a85-a1b9-57ed-add7-800d703c5bfe"} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            Fiqh al-Sunnah 1/183
          </a>
          ). The steps below are for the fard prayer.
        </p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-espresso/90">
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
