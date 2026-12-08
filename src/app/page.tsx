import { PackPicker } from "@/components/PackPicker";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-forest-soft to-forest-deep p-6 text-bone shadow-lg ring-1 ring-gold/50">
        <p className="font-arabic text-3xl text-gold" dir="rtl" lang="ar">
          رَمَضَانُ كَرِيمٌ
        </p>
        <h1 className="mt-1 text-2xl font-bold text-bone">Say it out loud, with confidence.</h1>
        <p className="mt-2 text-sm text-sand">
          Listen, repeat, and get one gentle tip at a time. Built for new Muslims who want to engage with the Ummah with
          confidence this Ramadan.
        </p>
        <p className="mt-2 text-sm text-sand">
          Whether you took your shahādah yesterday or decades ago: gentle enough for new Muslims, meaningful for every
          heart drawing closer to Allah ﷻ.
        </p>
      </section>
      <PackPicker />
    </div>
  );
}
