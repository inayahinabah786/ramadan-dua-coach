import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { CONTACT_URL, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = pageMetadata({ title: "Terms of Use", path: "/terms" });

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="11 December 2026">
      <p>
        The Giving Well Du&apos;a &amp; Greetings Coach is a free learning tool run by Barakah Social Enterprise Inc. By
        using it, you agree to these terms.
      </p>

      <h2>A study aid, not a teacher</h2>
      <p>
        The app helps you practise du&apos;as, greetings and the words of ṣalāh. Every phrase lists its source, and we have
        checked the Arabic against classical references. Even so, the app is not a substitute for learning with a
        qualified teacher, and it doesn&apos;t give religious rulings. Where the schools of fiqh differ, we say so. Please
        check what you learn with a trusted teacher.
      </p>

      <h2>AI feedback</h2>
      <p>
        Feedback on your recordings is written by an AI service. It can be wrong, especially about fine points of
        pronunciation and tajweed. Treat it as encouragement, not a final judgement. Recording is optional and for people
        aged 18 and over; the coach also has daily limits, and may sometimes be resting. See our{" "}
        <Link href="/privacy">Privacy Policy</Link> for what happens to your recording.
      </p>

      <h2>Qur&apos;an recitation</h2>
      <p>
        The Qārī recitation of Mishari Rashid al-ʿAfāsī is provided by{" "}
        <a href="https://quran.foundation" target="_blank" rel="noopener noreferrer">
          Quran Foundation
        </a>{" "}
        and remains theirs. Please don&apos;t download or redistribute it from the app.
      </p>

      <h2>Giving</h2>
      <ul>
        <li>
          Giving is always optional. The giving buttons open The Giving Well&apos;s store at thegivingwell.ca, where
          payments are handled by Shopify under the store&apos;s own terms. The LaunchGood button opens The Giving
          Well&apos;s campaign on launchgood.com, under LaunchGood&apos;s own terms.
        </li>
        <li>
          100% of every gift to the Community Deep Water Well in the store goes to the well, built through IDRF,
          a registered Canadian charity, after payment and platform fees. Gifts to The Giving Well&apos;s LaunchGood campaign are passed on in full
          to IDRF (International Development and Relief Foundation), a registered Canadian charity, after LaunchGood&apos;s
          fees. The Giving Well keeps $0.
        </li>
        <li>
          The Giving Well is not a registered charity, so gifts made through it don&apos;t come with a tax receipt.
        </li>
        <li>A gift through the app is ṣadaqah. It is not Zakāt al-Fiṭr.</li>
      </ul>

      <h2>Using the app</h2>
      <ul>
        <li>You may use the app for personal learning and teaching.</li>
        <li>Please don&apos;t misuse it, for example by overloading it or using its AI feedback for anything else.</li>
        <li>The app&apos;s design, text and recordings belong to Barakah Social Enterprise Inc. or their owners.</li>
      </ul>

      <h2>No guarantee</h2>
      <p>
        We work to keep the app accurate and available, but it is provided as is, without warranties. To the extent the
        law allows, we aren&apos;t liable for losses from using it.
      </p>

      <h2>Changes and contact</h2>
      <p>
        We may update these terms and will change the date above when we do. Questions? Reach us through{" "}
        <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
          The Giving Well&apos;s contact page
        </a>
        .
      </p>
    </LegalPage>
  );
}
