"use client";

import type { Phrase } from "@/lib/types";
import { useCoach } from "@/lib/useCoach";
import { MicButton } from "./MicButton";
import { Feedback } from "./Feedback";
import { RecordPrompt } from "./RecordPrompt";
import { MicPrivacyNote } from "./MicPrivacyNote";

export function CoachPanel({ phrase, arabic, transliteration }: { phrase: Phrase; arabic: string; transliteration: string }) {
  const coach = useCoach(phrase, arabic, transliteration);
  return (
    <section className="space-y-5 rounded-3xl bg-card p-5 shadow-sm ring-1 ring-gold/30" aria-labelledby="coach-h">
      <div>
        <h2 id="coach-h" className="font-semibold">
          Your turn
        </h2>
        <p className="text-sm text-espresso/90">Listen once, then record yourself saying it.</p>
      </div>
      <RecordPrompt arabic={arabic} transliteration={transliteration} />
      <MicButton state={coach.state} onStart={coach.start} onStop={coach.stop} />
      {!coach.feedback && <MicPrivacyNote />}
      {coach.error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{coach.error}</p>}
      {coach.feedback && <Feedback feedback={coach.feedback} mode={coach.mode} justMastered={coach.justMastered} />}
    </section>
  );
}
