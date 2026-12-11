import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { CONTACT_URL, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = pageMetadata({ title: "Privacy Policy", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="11 December 2026">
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
        Recording is always your choice. You can listen, repeat and practise every phrase without ever recording.
      </p>
      <p>
        If you do record and ask for feedback, the recording and the phrase you practised are sent to our server, which
        passes them to Google&apos;s Gemini API so it can listen and write your tip. (If Gemini isn&apos;t available, the
        app can use OpenAI instead.) Our app does not save your recording, and we don&apos;t link it to your name or any
        account.
      </p>
      <p>
        Please know that the AI service is run by Google, not by us. The app is in beta, so for now we use Gemini&apos;s free
        tier. Under Google&apos;s terms for that tier, Google may use what is sent to improve its products, and people at Google
        may review it. If you&apos;d rather that didn&apos;t happen, simply don&apos;t record; everything else in the app
        works without it. We plan to move to Google&apos;s paid service after the beta, which has different data terms, and we
        will update this page when we do.
      </p>

      <h2>Daily limits on the coach</h2>
      <p>
        To keep the coach available for everyone, each person can ask for a limited number of recording checks per day,
        and the coach as a whole has a daily limit too. If it is resting, you&apos;ll see a friendly message. You can
        keep listening and repeating, and try the coach again later. To apply these limits our server briefly counts
        requests by IP address; these counts are kept in temporary server memory, not in a database, and reset each day.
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

      <h2>Age</h2>
      <p>
        The lessons, audio and du&apos;as are for learners of every age. The recording and AI feedback feature is for
        people aged 18 and over, because Google&apos;s terms for the AI service we use don&apos;t allow it to be used
        by under-18s. Younger learners are welcome to use the rest of the app, and to practise with a parent or guardian
        listening along and giving feedback instead of recording.
      </p>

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
