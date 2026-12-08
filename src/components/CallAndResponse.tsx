"use client";

import { useEffect, useRef, useState } from "react";
import type { Phrase } from "@/lib/types";
import { playPhrase } from "@/lib/audio";
import { splitArabicWords } from "@/lib/packs";
import { useCoach } from "@/lib/useCoach";
import { MicButton } from "./MicButton";
import { Feedback } from "./Feedback";

type Stage = "ready" | "calling" | "countdown" | "replying" | "after";

export function CallAndResponse({ phrase, arabic, transliteration }: { phrase: Phrase; arabic: string; transliteration: string }) {
  const coach = useCoach(phrase, arabic, transliteration);
  const [stage, setStage] = useState<Stage>("ready");
  const [count, setCount] = useState(3);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const call = phrase.call_prompt!;
  // Give enough time to say the reply, then stop automatically (the learner can also tap to stop).
  const replySeconds = Math.max(3, Math.ceil(splitArabicWords(arabic).length * 0.9 + 2));

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const begin = async () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStage("calling");
    await playPhrase({ phraseId: `${phrase.id}-call`, arabic: call.arabic, rate: 1, voice: "muslim" });
    setStage("countdown");
    setCount(3);
    later(() => setCount(2), 1000);
    later(() => setCount(1), 2000);
    later(async () => {
      setStage("replying");
      await coach.start();
      later(() => void finish(), replySeconds * 1000);
    }, 3000);
  };

  const finish = async () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStage("after");
    await coach.stop();
  };

  const isRecording = coach.state === "recording";

  return (
    <section className="space-y-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200" aria-labelledby="cr-h">
      <div>
        <h2 id="cr-h" className="font-semibold">
          Call &amp; response
        </h2>
        <p className="text-sm text-stone-600">Someone greets you. After the countdown, reply out loud.</p>
      </div>

      <div
        className={`rounded-2xl p-4 text-center ring-1 transition ${
          stage === "calling" ? "bg-rose-50 ring-rose-300" : "bg-stone-50 ring-stone-200"
        }`}
        data-testid="call-prompt"
      >
        <p className="text-xs font-bold uppercase tracking-wide text-rose-700">They say</p>
        <p className="mt-1 text-lg font-semibold">{call.text}</p>
        <p className="font-arabic text-2xl text-emerald-950" dir="rtl" lang="ar">
          {call.arabic}
        </p>
        <p className="text-sm italic text-stone-600">{call.transliteration}</p>
      </div>

      <div className="flex min-h-28 flex-col items-center justify-center" aria-live="assertive">
        {stage === "ready" || (stage === "after" && coach.state !== "evaluating") ? (
          <button
            type="button"
            onClick={begin}
            data-testid="start-call"
            className="rounded-2xl bg-rose-600 px-6 py-4 text-base font-bold text-white shadow-lg hover:bg-rose-700"
          >
            {stage === "ready" ? "▶ Start greeting" : "↻ Try again"}
          </button>
        ) : stage === "calling" ? (
          <p className="text-lg font-semibold text-rose-700">🗣️ Listen…</p>
        ) : stage === "countdown" ? (
          <div className="flex flex-col items-center" data-testid="countdown">
            <span key={count} className="text-6xl font-black text-emerald-800">
              {count}
            </span>
            <span className="text-sm text-stone-600">Get ready to reply</span>
          </div>
        ) : (
          <MicButton state={coach.state} onStart={coach.start} onStop={finish} disabled={!isRecording && stage === "replying"} />
        )}
      </div>

      {coach.error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{coach.error}</p>}
      {coach.feedback && <Feedback feedback={coach.feedback} mode={coach.mode} justMastered={coach.justMastered} />}
    </section>
  );
}
