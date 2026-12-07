import type { CoachFeedback, EvaluateResponse, WordStatus } from "@/lib/types";

const CHIP: Record<WordStatus, { className: string; label: string }> = {
  good: { className: "bg-emerald-100 text-emerald-900 ring-emerald-300", label: "Clear" },
  polish: { className: "bg-amber-100 text-amber-900 ring-amber-300", label: "Polish" },
  missing: { className: "bg-sky-100 text-sky-900 ring-sky-300 border-dashed", label: "Try again" },
};

export function Feedback({
  feedback,
  mode,
  justMastered,
}: {
  feedback: CoachFeedback;
  mode: EvaluateResponse["mode"] | null;
  justMastered: boolean;
}) {
  return (
    <div className="space-y-4" data-testid="feedback" aria-live="polite">
      {justMastered && (
        <p className="rounded-xl bg-emerald-700 px-4 py-2 text-center text-sm font-semibold text-white">
          ✨ Mastered! Added to your progress.
        </p>
      )}
      <p className="text-lg font-semibold text-emerald-900" data-testid="encouragement">
        {feedback.encouragement}
      </p>

      <ul dir="rtl" className="flex flex-wrap gap-2" data-testid="word-chips">
        {feedback.word_feedback.map((w, i) => (
          <li
            key={`${w.word}-${i}`}
            data-status={w.status}
            title={w.note || CHIP[w.status].label}
            className={`flex flex-col items-center rounded-xl px-3 py-1 ring-1 ${CHIP[w.status].className}`}
          >
            <span className="font-arabic text-2xl leading-[1.9]" lang="ar">
              {w.word}
            </span>
            {w.transliteration && (
              <span dir="ltr" className="text-[11px] italic opacity-80">
                {w.transliteration}
              </span>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3 text-[11px] text-stone-500">
        <span>🟢 Clear</span>
        <span>🟡 Polish</span>
        <span>🔵 Try again</span>
      </div>

      {feedback.single_tip && (
        <div className="rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200" data-testid="single-tip">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-800">
            One tip{feedback.focus_word ? " for " : ""}
            {feedback.focus_word && (
              <span className="font-arabic normal-case text-base" lang="ar">
                {feedback.focus_word}
              </span>
            )}
          </p>
          <p className="mt-1 text-sm text-stone-800">{feedback.single_tip}</p>
        </div>
      )}
      {mode === "mock" && (
        <p className="text-[11px] text-stone-400" data-testid="mock-note">
          Practice coach (mock mode). Add an API key for real listening feedback.
        </p>
      )}
    </div>
  );
}
