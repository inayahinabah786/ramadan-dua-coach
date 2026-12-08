import Link from "next/link";
import type { ReactNode } from "react";

export const CONTACT_URL = "https://thegivingwell.ca/pages/contact";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-gold/30">
      <Link href="/" className="text-sm font-medium text-forest underline underline-offset-2">
        ← Back to the app
      </Link>
      <h1 className="mt-3 font-serif text-2xl font-bold text-forest">{title}</h1>
      <p className="mt-1 text-xs text-espresso/80">Last updated {updated}</p>
      <div className="legal mt-5 space-y-4 text-sm leading-relaxed text-ink [&_a]:text-forest [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-6 [&_h2]:font-serif [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-forest [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
        {children}
      </div>
    </article>
  );
}
