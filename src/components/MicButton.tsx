import type { CoachState } from "@/lib/useCoach";

export function MicButton({
  state,
  onStart,
  onStop,
  disabled,
}: {
  state: CoachState;
  onStart: () => void;
  onStop: () => void;
  disabled?: boolean;
}) {
  const recording = state === "recording";
  const busy = state === "evaluating";
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        data-testid="mic-button"
        onClick={recording ? onStop : onStart}
        disabled={busy || disabled}
        aria-pressed={recording}
        aria-label={recording ? "Stop recording" : "Start recording"}
        className={`relative flex h-20 w-20 items-center justify-center rounded-full text-3xl text-white shadow-lg transition disabled:opacity-60 ${
          recording ? "pulse-ring bg-rose-600 text-rose-600" : "bg-emerald-700 hover:bg-emerald-800"
        }`}
      >
        <span className="relative text-white">{busy ? "⏳" : recording ? "■" : "🎙️"}</span>
      </button>
      <p className="text-sm font-medium text-stone-600">
        {busy ? "Listening back…" : recording ? "Recording. Tap to stop." : "Tap to record"}
      </p>
    </div>
  );
}
