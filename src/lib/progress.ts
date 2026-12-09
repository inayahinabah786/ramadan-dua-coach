"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "rdc:progress:v1";
const BACKUP_KEY = "rdc:progress:backup:v1";

export interface Progress {
  mastered: string[];
  streak: number;
  lastPracticeDate: string | null; // YYYY-MM-DD, local time
  attempts: Record<string, number>;
  demoMode: boolean;
}

const EMPTY: Progress = { mastered: [], streak: 0, lastPracticeDate: null, attempts: {}, demoMode: false };

/** The 4 phrases Judge Demo Mode pre-marks as mastered (spread across packs). */
export const DEMO_MASTERED = ["rf_iftar", "rf_laylat_qadr", "rs_salam_reply", "dp_before_sleep"];

export function todayStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function yesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return todayStr(d);
}

let cachedRaw: string | null | undefined;
let cachedValue: Progress = EMPTY;
const listeners = new Set<() => void>();

function read(): Progress {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Progress>) } : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

/** Fired on window with detail { phraseId } when a phrase becomes mastered. */
export const MASTERED_EVENT = "rdc:mastered";

function announceMastered(phraseId: string) {
  window.dispatchEvent(new CustomEvent(MASTERED_EVENT, { detail: { phraseId } }));
}

/** Fired on window whenever progress or favourites change on this device (used by account sync). */
export const LOCAL_CHANGE_EVENT = "rdc:local-change";

function write(next: Progress, { silent = false } = {}) {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
  if (!silent) window.dispatchEvent(new Event(LOCAL_CHANGE_EVENT));
}

/** Current progress on this device (for account sync). */
export function readProgress(): Progress {
  return read();
}

/** Replace progress on this device without triggering another sync (for account sync). */
export function replaceProgress(next: Progress) {
  write({ ...EMPTY, ...next }, { silent: true });
}

export const EMPTY_PROGRESS = EMPTY;

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Streak still counts if the learner practiced today or yesterday. */
export function effectiveStreak(p: Progress): number {
  if (!p.lastPracticeDate) return 0;
  if (p.lastPracticeDate === todayStr() || p.lastPracticeDate === yesterdayStr()) return p.streak;
  return 0;
}

export function useProgress() {
  const progress = useSyncExternalStore(subscribe, read, () => EMPTY);

  const recordPractice = useCallback((phraseId: string, mastered: boolean) => {
    const p = read();
    const today = todayStr();
    let streak = p.streak;
    if (p.lastPracticeDate !== today) {
      streak = p.lastPracticeDate === yesterdayStr() ? p.streak + 1 : 1;
    }
    write({
      ...p,
      streak,
      lastPracticeDate: today,
      attempts: { ...p.attempts, [phraseId]: (p.attempts[phraseId] ?? 0) + 1 },
      mastered: mastered && !p.mastered.includes(phraseId) ? [...p.mastered, phraseId] : p.mastered,
    });
    if (mastered && !p.mastered.includes(phraseId)) announceMastered(phraseId);
  }, []);

  const toggleMastered = useCallback((phraseId: string) => {
    const p = read();
    write({
      ...p,
      mastered: p.mastered.includes(phraseId)
        ? p.mastered.filter((id) => id !== phraseId)
        : [...p.mastered, phraseId],
    });
    if (!p.mastered.includes(phraseId)) announceMastered(phraseId);
  }, []);

  const setDemoMode = useCallback((on: boolean) => {
    const p = read();
    if (on && !p.demoMode) {
      window.localStorage.setItem(BACKUP_KEY, JSON.stringify(p));
      write({
        mastered: [...DEMO_MASTERED],
        streak: 3,
        lastPracticeDate: todayStr(),
        attempts: Object.fromEntries(DEMO_MASTERED.map((id) => [id, 2])),
        demoMode: true,
      });
    } else if (!on && p.demoMode) {
      const backup = window.localStorage.getItem(BACKUP_KEY);
      window.localStorage.removeItem(BACKUP_KEY);
      let restored: Progress = EMPTY;
      try {
        restored = backup ? { ...EMPTY, ...(JSON.parse(backup) as Partial<Progress>), demoMode: false } : EMPTY;
      } catch {
        restored = EMPTY;
      }
      write(restored);
    }
  }, []);

  const resetProgress = useCallback(() => {
    window.localStorage.removeItem(BACKUP_KEY);
    write(EMPTY);
  }, []);

  return { progress, streak: effectiveStreak(progress), recordPractice, toggleMastered, setDemoMode, resetProgress };
}
