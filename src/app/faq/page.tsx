import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = pageMetadata({ title: "Questions from new Muslims", path: "/faq" });

const QAF = "https://qaf.ai/passages/";

function Q({ q, children, open = false }: { q: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group rounded-2xl bg-card p-4 ring-1 ring-gold/30">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-semibold text-forest">
        {q}
        <span aria-hidden className="transition group-open:rotate-180">⌄</span>
      </summary>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink [&_a]:text-forest [&_a]:underline [&_a]:underline-offset-2">
        {children}
      </div>
    </details>
  );
}

export default function FaqPage() {
  return (
    <div className="space-y-4" data-testid="faq">
      <Link href="/" className="text-sm font-medium text-forest hover:underline">
        ← All packs
      </Link>
      <h1 className="font-serif text-2xl font-bold text-forest">Questions from new Muslims</h1>
      <p className="text-sm text-espresso/90">
        Short, gentle answers with their sources. For anything about your own situation, please ask a trusted teacher.
      </p>

      <Q q="Can I make du'a in my own language?" open>
        <p>
          <strong>Yes.</strong> Du&apos;a means calling on Allah and asking Him, and He hears and understands every
          language. Outside the prayer, you can ask Him for anything, in your own words and your own language, at any
          time. Please don&apos;t let anyone discourage you from this while you are learning Arabic.
        </p>
        <p>
          Ibn Taymiyya wrote that du&apos;a in Arabic or in another language is permitted, because Allah knows what the
          one calling on Him intends, even when the words come out imperfectly (
          <a href={`${QAF}4d9cd455-2571-5567-b809-6d0e62d77a27`} target="_blank" rel="noopener noreferrer">
            Majmūʿ al-Fatāwā 22/488–489, quoted by al-Munajjid
          </a>
          ). Imam Mālik likewise saw no harm in du&apos;a in another language outside the prayer (
          <a href={`${QAF}cad93f36-1859-5568-a70e-69e4c3e981bb`} target="_blank" rel="noopener noreferrer">
            al-Mudawwana
          </a>
          ).
        </p>
        <p>
          <strong>Inside the prayer itself</strong>, the schools of law differ about personal du&apos;a in a language
          other than Arabic (
          <a href={`${QAF}4776093b-4869-5fa0-9841-0478b08ecb19`} target="_blank" rel="noopener noreferrer">
            al-Mawsūʿa al-Fiqhiyya 11/172
          </a>
          ). Ask your teacher what your school says.
        </p>
      </Q>

      <Q q="My Arabic isn't good yet. Should I wait until it is?">
        <p>
          No. Keep going, and keep saying it, even with mistakes. The Prophet ﷺ said that the one who recites the
          Qur&apos;an with difficulty, stumbling over it, has two rewards (al-Bukhārī 4937 and Muslim 798, from ʿĀʾisha; see{" "}
          <a href={`${QAF}fe0e3f4c-ca0e-5e6f-8aa7-22b84f88a79e`} target="_blank" rel="noopener noreferrer">
            al-Shawkānī, Tuḥfat al-Dhākirīn
          </a>
          ). Your effort itself is rewarded.
        </p>
        <p>
          This app exists to help with exactly that: listen slowly, repeat, and get one gentle tip at a time.
        </p>
      </Q>

      <Q q="What should I learn first?">
        <p>
          Start with the short pieces of the prayer, then everyday greetings and du&apos;as. The{" "}
          <Link href="/start">New Muslim: Start Here</Link> path puts them in a gentle order. It is a suggestion: your
          teacher may prefer a different order for you.
        </p>
      </Q>

      <Q q="How do I keep what I've learned?">
        <p>
          Tap ☆ on any phrase to save it. <Link href="/review">Favourites &amp; revision</Link> brings saved and
          mastered phrases back after 1, 3, 7, 14 and 30 days, so they stay fresh.
        </p>
      </Q>

      <Q q="Why does the voice stop without the last vowel?">
        <p>
          In Arabic you don&apos;t stop on a vowel. When you pause or finish, the last short vowel drops, so you say{" "}
          <em>Allāhu akbar</em>, not <em>akbaru</em>. A word ending in ة stops with a soft <em>h</em>, and an ending of
          -an stops on a long <em>ā</em>. The Arabic on screen still shows every vowel, as in a muṣḥaf, so you can see
          how the words connect when you keep going.
        </p>
      </Q>

      <Q q="Why are some phrases different for men and women?">
        <p>
          Arabic changes some words depending on who you are speaking to: one man, one woman, or a group. Where that
          happens, the card lets you choose, and both voices are there to listen to.
        </p>
      </Q>

      <Q q="Is this app a replacement for a teacher?">
        <p>
          No. It is a practice companion. The AI feedback can miss things, and it cannot judge everything a teacher can
          hear. Every card lists its source, and we recommend going over what you learn with a trusted teacher.
        </p>
      </Q>
    </div>
  );
}
