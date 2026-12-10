import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { CONTACT_URL, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = pageMetadata({ title: "Privacy Policy", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="8 December 2026">
      <p>
        The Giving Well Du&apos;a &amp; Greetings Coach is run by Barakah Social Enterprise Inc. (&quot;we&quot;). It is
        free and needs no account. This page explains what the app keeps, what it sends to other services, and why.
      </p>

      <h2>What stays on your device</h2>
      <p>
        Your progress is saved in your browser&apos;s local storage, not on our servers. That includes your practice
        streak, the phrases you&apos;ve mastered, your favourites and revision dates, your chosen voice, whether you&apos;ve hidden the giving card, and a
        backup made when you turn on Judge Demo mode. Clearing your browser&apos;s site data removes all of it.
      </p>

      <h2>Your voice recordings</h2>
      <p>
        When you record yourself and ask for feedback, the recording and the phrase you practised are sent to our server,
        which passes them to an AI service, Google&apos;s Gemini API (or OpenAI, if Gemini isn&apos;t set up), to write the
        feedback. We don&apos;t save your recording, and we don&apos;t link it to your name or any account. The AI provider
        processes it under its own API terms. If you&apos;d rather not send a recording, you can still listen and practise
        without recording.
      </p>

      <h2>Services the app uses</h2>
      <ul>
        <li>
          <strong>Vercel</strong> hosts the app. Like any website host, it receives your IP address and basic request
          details in its logs.
        </li>
        <li>
          <strong>Quran Foundation</strong> provides the Qārī recitation. Your browser loads the audio from Quran
          Foundation&apos;s servers, so they receive your IP address. Our server uses its own credentials for the request,
          and nothing about you is sent.
        </li>
        <li>
          <strong>Google (Gemini) or OpenAI</strong> receive your recording only when you ask for feedback, as described
          above.
        </li>
        <li>
          <strong>The Giving Well store (Shopify)</strong>: the giving buttons open thegivingwell.ca, which runs on Shopify
          and has its own{" "}
          <a href="https://thegivingwell.ca/policies/privacy-policy" target="_blank" rel="noopener noreferrer">
            privacy policy
          </a>
          . The links include a tag (utm_source=dua-coach) so we can count gifts that came from the app. The app itself
          shows only the total raised, never who gave.
        </li>
        <li>
          <strong>LaunchGood</strong>: the app reads the public total of The Giving Well&apos;s LaunchGood campaign, and
          the LaunchGood button opens that campaign on launchgood.com, under LaunchGood&apos;s own{" "}
          <a href="https://www.launchgood.com/privacy" target="_blank" rel="noopener noreferrer">
            privacy policy
          </a>
          . The app sends LaunchGood nothing about you.
        </li>
      </ul>

      <h2>What we don&apos;t do</h2>
      <ul>
        <li>No accounts, no sign-in, and no advertising.</li>
        <li>No tracking cookies or analytics scripts in the app.</li>
        <li>We don&apos;t sell or share your information.</li>
      </ul>

      <h2>Children</h2>
      <p>The app is for learners of all ages. Children should use the recording feature with a parent or guardian.</p>

      <h2>Changes and contact</h2>
      <p>
        If this policy changes, we&apos;ll update the date above. Questions? Reach us through{" "}
        <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
          The Giving Well&apos;s contact page
        </a>
        .
      </p>
    </LegalPage>
  );
}
