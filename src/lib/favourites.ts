"use client";

import { useCallback, useSyncExternalStore } from "react";
import { LOCAL_CHANGE_EVENT, todayStr } from "./progress";

/**
 * Favourites and revision, saved in this browser only.
 * Each starred or mastered phrase comes back for review after 1, 3, 7, 14 and then 30 days.
 * "Practise again" sends it back to the start of that ladder.
 */
const KEY = "rdc:review:v1";

export const REVIEW_INTERVALS = [1, 3, 7, 14, 30];

export interface ReviewItem {
  /** How many reviews in a row the learner remembered it. */
  level: number;
  /** YYYY-MM-DD of the last review, or null if never reviewed. */
  last: string | null;
}

export interface ReviewState {
  favourites: string[];
  items: Record<string, ReviewItem>;
}

const EMPTY: ReviewState = { favourites: [], items: {} };

let cachedRaw: string | null | undefined;
let cachedValue: ReviewState = EMPTY;
const listeners = new Set<() => void>();

function read(): ReviewState {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<ReviewState>) } : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

function write(next: ReviewState, { silent = false } = {}) {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
  if (!silent) window.dispatchEvent(new Event(LOCAL_CHANGE_EVENT));
}

/** Current favourites and revision dates on this device (for account sync). */
export function readReview(): ReviewState {
  return read();
}

/** Replace favourites and revision dates without triggering another sync (for account sync). */
export function replaceReview(next: ReviewState) {
  write({ ...EMPTY, ...next }, { silent: true });
}

export const EMPTY_REVIEW = EMPTY;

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

function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86_400_000);
}

/** Is this phrase due for review today? Never-reviewed phrases are due straight away. */
export function isDue(item: ReviewItem | undefined, today = todayStr()): boolean {
  if (!item || !item.last) return true;
  const wait = REVIEW_INTERVALS[Math.min(item.level, REVIEW_INTERVALS.length - 1)];
  return daysBetween(item.last, today) >= wait;
}

/** Days until the next review (0 = today). */
export function daysUntilDue(item: ReviewItem | undefined, today = todayStr()): number {
  if (!item || !item.last) return 0;
  const wait = REVIEW_INTERVALS[Math.min(item.level, REVIEW_INTERVALS.length - 1)];
  return Math.max(0, wait - daysBetween(item.last, today));
}

export function useReview() {
  const state = useSyncExternalStore(subscribe, read, () => EMPTY);

  const toggleFavourite = useCallback((phraseId: string) => {
    const s = read();
    write({
      ...s,
      favourites: s.favourites.includes(phraseId)
        ? s.favourites.filter((id) => id !== phraseId)
        : [...s.favourites, phraseId],
    });
  }, []);

  const markReviewed = useCallback((phraseId: string, remembered: boolean) => {
    const s = read();
    const prev = s.items[phraseId] ?? { level: 0, last: null };
    write({
      ...s,
      items: { ...s.items, [phraseId]: { level: remembered ? prev.level + 1 : 0, last: todayStr() } },
    });
  }, []);

  return { review: state, toggleFavourite, markReviewed };
}
