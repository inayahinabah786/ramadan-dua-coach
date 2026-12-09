"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CoachFeedback, EvaluatePayload, EvaluateResponse, Phrase } from "./types";
import { recordingSupported, startRecording, type ActiveRecording } from "./recorder";
import { useProgress } from "./progress";
import { stopAllAudio } from "./audio";

export type CoachState = "idle" | "recording" | "evaluating" | "done" | "error";

/** Mastered = every word attempted, and at most one word still to polish. */
export function isMastery(f: CoachFeedback): boolean {
  const missing = f.word_feedback.filter((w) => w.status === "missing").length;
  const polish = f.word_feedback.filter((w) => w.status === "polish").length;
  return missing === 0 && polish <= 1;
}

export function useCoach(phrase: Phrase, arabic: string, transliteration: string) {
  const [state, setState] = useState<CoachState>("idle");
  const [feedback, setFeedback] = useState<CoachFeedback | null>(null);
  const [mode, setMode] = useState<EvaluateResponse["mode"] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [justMastered, setJustMastered] = useState(false);
  const recRef = useRef<ActiveRecording | null>(null);
  const { progress, recordPractice } = useProgress();

  useEffect(() => () => recRef.current?.cancel(), []);

  const start = useCallback(async () => {
    setError(null);
    setFeedback(null);
    setJustMastered(false);
    if (!recordingSupported()) {
      setState("error");
      setError("Recording isn't supported in this browser. Try Chrome, Safari or Firefox over https or localhost.");
      return;
    }
    stopAllAudio();
    try {
      recRef.current = await startRecording();
      setState("recording");
    } catch {
      setState("error");
      setError("I couldn't reach your microphone. Please allow mic access and try again.");
    }
  }, []);

  const stop = useCallback(async () => {
    const rec = recRef.current;
    if (!rec) return;
    recRef.current = null;
    setState("evaluating");
    const blob = await rec.stop();
    const payload: EvaluatePayload = {
      phraseId: phrase.id,
      arabic,
      transliteration,
      meaning: phrase.meaning,
      key_letters: phrase.key_letters,
      pronunciation_tip: phrase.pronunciation_tip,
    };
    const form = new FormData();
    form.append("audio", blob, "recording");
    form.append("payload", JSON.stringify(payload));
    try {
      const res = await fetch("/api/evaluate", { method: "POST", body: form });
      const json = (await res.json()) as EvaluateResponse & { error?: string };
      if (!res.ok || !json.feedback) throw new Error(json.error || "The coach didn't answer.");
      const wasMastered = progress.mastered.includes(phrase.id);
      // Mock feedback (no AI key set up) never listened to the recording, so it can't award mastery.
      const nowMastered = json.mode !== "mock" && isMastery(json.feedback);
      recordPractice(phrase.id, nowMastered);
      setJustMastered(nowMastered && !wasMastered);
      setFeedback(json.feedback);
      setMode(json.mode);
      setState("done");
    } catch (e) {
      setState("error");
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    }
  }, [phrase, arabic, transliteration, progress.mastered, recordPractice]);

  return { state, feedback, mode, error, justMastered, start, stop };
}
