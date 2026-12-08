import { PackPicker } from "@/components/PackPicker";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-emerald-800 to-emerald-950 p-6 text-emerald-50 shadow-lg">
        <p className="font-arabic text-3xl text-amber-300" dir="rtl" lang="ar">
          رَمَضَانُ كَرِيمٌ
        </p>
        <h1 className="mt-1 text-2xl font-bold">Say it out loud, with confidence.</h1>
        <p className="mt-2 text-sm text-emerald-100">
          Listen, repeat, and get one gentle tip at a time. Built for new Muslims who want to engage with the Ummah with
          confidence this Ramadan.
        </p>
      </section>
      <PackPicker />
    </div>
  );
}
