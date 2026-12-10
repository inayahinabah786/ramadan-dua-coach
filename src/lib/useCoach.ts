"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CoachFeedback, EvaluatePayload, EvaluateResponse, Phrase } from "./types";
import { recordingSupported, startRecording, type ActiveRecording } from "./recorder";
import { useProgress } from "./progress";
import { stopAllAudio } from "./audio";

export type CoachState = "idle" | "recording" | "evaluating" | "done" | "error";

/** Longest take we send. Vercel refuses request bodies over 4.5 MB, and no phrase needs more than this. */
const MAX_RECORDING_MS = 90_000;
/** A take smaller than this has no speech in it (the mic was cut off or nothing was captured). */
const MIN_AUDIO_BYTES = 1_000;
const TOO_QUIET = "I couldn't hear anything in that recording. Check your mic, then tap record and say the phrase again.";

/** Read the server's JSON reply, or a friendly error if the host answered with plain text (e.g. a 413 page). */
async function readReply(res: Response): Promise<EvaluateResponse & { error?: string }> {
  const text = await res.text();
  try {
    return JSON.parse(text) as EvaluateResponse & { error?: string };
  } catch {
    if (res.status === 413) return { error: "That recording was too long. Please try a shorter take." } as EvaluateResponse & { error?: string };
    return { error: "The coach couldn't listen this time. Please try again in a moment." } as EvaluateResponse & { error?: string };
  }
}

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
  const capRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopRef = useRef<() => void>(() => {});
  const { progress, recordPractice } = useProgress();

  useEffect(
    () => () => {
      if (capRef.current) clearTimeout(capRef.current);
      recRef.current?.cancel();
    },
    [],
  );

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
      // Stop on its own if the learner forgets, so the take stays small enough to send.
      capRef.current = setTimeout(() => stopRef.current(), MAX_RECORDING_MS);
    } catch {
      setState("error");
      setError("I couldn't reach your microphone. Please allow mic access and try again.");
    }
  }, []);

  const stop = useCallback(async () => {
    const rec = recRef.current;
    if (!rec) return;
    recRef.current = null;
    if (capRef.current) clearTimeout(capRef.current);
    capRef.current = null;
    setState("evaluating");
    const blob = await rec.stop();
    if (blob.size < MIN_AUDIO_BYTES) {
      setState("error");
      setError(TOO_QUIET);
      return;
    }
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
      const json = await readReply(res);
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
  useEffect(() => {
    stopRef.current = () => void stop();
  }, [stop]);

  return { state, feedback, mode, error, justMastered, start, stop };
}
