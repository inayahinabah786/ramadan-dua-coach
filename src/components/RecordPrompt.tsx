// Compact copy of the words being practised, shown right beside the record button
// so the learner can read along while recording without scrolling back up.
export function RecordPrompt({ arabic, transliteration }: { arabic: string; transliteration: string }) {
  return (
    <div className="rounded-2xl bg-bone p-4 text-center ring-1 ring-gold/30" data-testid="record-prompt">
      <p dir="rtl" lang="ar" className="font-arabic text-2xl text-forest sm:text-3xl">
        {arabic}
      </p>
      <p className="mt-2 text-base italic text-ink">{transliteration}</p>
    </div>
  );
}
