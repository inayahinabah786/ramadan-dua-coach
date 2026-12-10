import Link from "next/link";

export const metadata = { title: "Page not found · The Giving Well Du'a & Greetings Coach" };

export default function NotFound() {
  return (
    <section className="space-y-4 rounded-3xl bg-card p-6 text-center shadow-sm ring-1 ring-gold/30" data-testid="not-found">
      <p className="font-arabic text-3xl text-forest" dir="rtl" lang="ar">
        لَا بَأْسَ
      </p>
      <h1 className="font-serif text-2xl font-bold">We couldn&apos;t find that page</h1>
      <p className="text-sm text-espresso/90">
        The link may be old or mistyped. Everything in the app is still here, free and with no account needed.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link href="/" className="rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-bone ring-1 ring-gold/60 hover:bg-forest-deep">
          Go to all packs
        </Link>
        <Link href="/start" className="rounded-xl bg-sand px-4 py-3 text-sm font-semibold text-espresso ring-1 ring-gold hover:bg-sand-deep">
          New Muslim: Start Here
        </Link>
      </div>
    </section>
  );
}
