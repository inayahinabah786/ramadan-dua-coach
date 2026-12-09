/**
 * "New Muslim: Start Here" learning path: existing phrases in a suggested order.
 * The order and notes are a suggestion for a teacher to review; no Arabic lives here.
 */
export interface StartStage {
  title: string;
  intro: string;
  /** Optional extra card shown under the intro, e.g. "prayer" for the rakʿah counts and Fajr walk-through. */
  guide?: "prayer";
  steps: { id: string; note: string }[];
}

export const START_STAGES: StartStage[] = [
  {
    title: "Stage 0 · The shahādah",
    intro: "The testimony of faith, at the heart of Islam. Listen and learn how the words sound, one half at a time.",
    steps: [
      { id: "sh_first", note: "The first half: there is no god but Allah." },
      { id: "sh_second", note: "The second half: Muhammad ﷺ is the Messenger of Allah." },
      { id: "sh_full", note: "Both halves together. Saying them sincerely, believing them in your heart, is how a person becomes Muslim, whenever your heart is ready." },
    ],
  },
  {
    title: "Stage 1 · The call to prayer (athan)",
    intro: "Five times a day you will hear the athan. Learn what each line means, how it sounds, and what to say back.",
    steps: [
      { id: "at_takbir", note: "The athan opens with Allāhu akbar, four times. Listen for how the b in akbar stays short." },
      { id: "at_shahadah", note: "The same words as your shahādah, now called out over the town." },
      { id: "at_hayya_salah", note: "“Come to prayer”: the moment the call turns to you." },
      { id: "aa_takbir", note: "When you hear the athan, you repeat after the mu'adhdhin. Start with Allāhu akbar." },
      { id: "aa_hayya_salah", note: "At the two “Ḥayya” lines, you answer with Lā ḥawla wa lā quwwata illā billāh instead." },
      { id: "aa_dua_after_athan", note: "When the athan ends, send ṣalawāt on the Prophet ﷺ, then say this du'a. The full athan is in the Understanding the Athan pack." },
    ],
  },
  {
    title: "Stage 2 · Your first prayer",
    intro: "Now you know the call. These are the short pieces you say in every prayer, beginning with the du'a after wuḍūʾ.",
    guide: "prayer",
    steps: [
      { id: "dp_after_wudu", note: "Said after wuḍūʾ, the washing before prayer." },
      { id: "ps_takbir", note: "Every prayer begins with these two words. If you learn only one thing today, learn this." },
      { id: "ps_fatihah", note: "Al-Fātiḥah is recited in every unit (rakʿah) of every prayer. Take it one ayah at a time, using the Qārī and the slow speed." },
      { id: "qs_kawthar", note: "After al-Fātiḥah, in the first two rakʿahs, recite a short sūrah. Al-Kawthar is the shortest. Al-Ikhlāṣ, al-Falaq, an-Nās and Āyat al-Kursī are in the Short Sūrahs pack if you'd like another." },
      { id: "ps_ruku", note: "A short phrase you say while bowing, in every rakʿah." },
      { id: "ps_sujud", note: "Almost the same words as rukūʿ, with one word changed. You say it with your forehead on the ground." },
      { id: "ps_tashahhud", note: "Said while sitting near the end of the prayer. It is longer, so practise it in parts." },
      { id: "ps_taslim", note: "How every prayer ends: turning your head to the right, then the left." },
    ],
  },
  {
    title: "Stage 3 · Every day",
    intro: "Phrases you will hear and say from your very first day with other Muslims.",
    steps: [
      { id: "rs_salam_reply", note: "You will hear “as-salāmu ʿalaykum” everywhere. The Qur'an asks us to return a greeting with a better one or the same (4:86)." },
      { id: "ee_alhamdulillah", note: "You will say this many times a day: when things go well, and when someone asks how you are." },
      { id: "ee_in_sha_allah", note: "Said whenever you speak about something you plan to do." },
      { id: "hq_basmalah", note: "Said before eating, before reading Qur'an, and before beginning good things." },
      { id: "hq_salla_allahu_alayhi_wa_sallam", note: "Said whenever the Prophet ﷺ is mentioned. You will hear it often." },
      { id: "dp_before_sleep", note: "A short du'a to end your day." },
      { id: "dp_on_waking", note: "And its partner, to begin the next one." },
    ],
  },
  {
    title: "Stage 4 · Ramadan",
    intro: "For your fasts and the special nights.",
    steps: [
      { id: "rf_iftar", note: "Said when you break your fast at sunset." },
      { id: "rf_inni_saim", note: "A calm reply if someone provokes you while you are fasting." },
      { id: "rf_laylat_qadr", note: "The du'a the Prophet ﷺ taught for the Night of Power, in the last ten nights." },
    ],
  },
];
