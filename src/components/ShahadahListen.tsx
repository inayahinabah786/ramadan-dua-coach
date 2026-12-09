"use client";

import { useEffect, useState } from "react";
import { playPhrase, stopAllAudio, type VoiceChoice } from "@/lib/audio";

/** One-tap listening for the full shahādah, in the male or Muslimah voice. */
export function ShahadahListen({ arabic }: { arabic: string }) {
  const [playing, setPlaying] = useState<VoiceChoice | null>(null);

  useEffect(() => () => stopAllAudio(), []);

  const toggle = async (voice: VoiceChoice) => {
    if (playing === voice) {
      stopAllAudio();
      setPlaying(null);
      return;
    }
    stopAllAudio();
    setPlaying(voice);
    const result = await playPhrase({ phraseId: "sh_full", arabic, rate: 1, voice });
    if (result !== "stopped") setPlaying(null);
  };

  const btn =
    "flex-1 rounded-xl bg-bone py-3 text-sm font-semibold text-forest ring-1 ring-gold/60 hover:bg-gold-pale";
  return (
    <div className="mt-4 flex gap-2" data-testid="shahadah-listen">
      <button type="button" onClick={() => toggle("muslim")} className={btn} aria-pressed={playing === "muslim"}>
        {playing === "muslim" ? "■ Stop" : "▶ Listen (male voice)"}
      </button>
      <button type="button" onClick={() => toggle("muslimah")} className={btn} aria-pressed={playing === "muslimah"}>
        {playing === "muslimah" ? "■ Stop" : "▶ Listen (female voice)"}
      </button>
    </div>
  );
}
