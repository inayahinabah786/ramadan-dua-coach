import Link from "next/link";

// One calm line under the record button, so the browser's mic prompt never comes as a surprise.
export function MicPrivacyNote() {
  return (
    <p className="text-center text-[11px] leading-snug text-espresso/80" data-testid="mic-privacy-note">
      Recording is optional and for ages 18+ (younger learners, please practise with a parent). Your recording goes to
      Google&apos;s Gemini only to write your tip, and we don&apos;t save it. Google doesn&apos;t use it to improve its
      products.{" "}
      <Link href="/privacy" className="underline underline-offset-2 hover:text-forest">
        Privacy
      </Link>
    </p>
  );
}
