"use client";

import { EMPTY_PROGRESS, readProgress, replaceProgress, type Progress } from "./progress";
import { EMPTY_REVIEW, readReview, replaceReview, type ReviewItem, type ReviewState } from "./favourites";
import { getSupabase } from "./supabase";

/** What one signed-in learner's row holds. Nothing else about them is stored. */
export interface SyncedData {
  progress: Omit<Progress, "demoMode">;
  review: ReviewState;
}

const MERGE_NOTICE_KEY = "rdc:merge-notice";

function union(a: string[], b: string[]): string[] {
  return Array.from(new Set([...a, ...b]));
}

function laterDate(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return a >= b ? a : b;
}

export function mergeProgress(a: Omit<Progress, "demoMode">, b: Omit<Progress, "demoMode">): Omit<Progress, "demoMode"> {
  const attempts: Record<string, number> = { ...a.attempts };
  for (const [id, n] of Object.entries(b.attempts ?? {})) attempts[id] = Math.max(attempts[id] ?? 0, n);
  // The streak comes from whichever copy practised most recently (the higher one if they tie).
  const aDate = a.lastPracticeDate ?? "";
  const bDate = b.lastPracticeDate ?? "";
  const streak = aDate === bDate ? Math.max(a.streak, b.streak) : aDate > bDate ? a.streak : b.streak;
  return {
    mastered: union(a.mastered ?? [], b.mastered ?? []),
    attempts,
    streak,
    lastPracticeDate: laterDate(a.lastPracticeDate, b.lastPracticeDate),
  };
}

export function mergeReview(a: ReviewState, b: ReviewState): ReviewState {
  const items: Record<string, ReviewItem> = { ...a.items };
  for (const [id, item] of Object.entries(b.items ?? {})) {
    const mine = items[id];
    if (!mine || (item.last ?? "") > (mine.last ?? "")) items[id] = item;
    else if ((item.last ?? "") === (mine.last ?? "")) items[id] = { ...mine, level: Math.max(mine.level, item.level) };
  }
  return { favourites: union(a.favourites ?? [], b.favourites ?? []), items };
}

function isEmpty(d: SyncedData): boolean {
  return (
    d.progress.mastered.length === 0 &&
    Object.keys(d.progress.attempts).length === 0 &&
    d.review.favourites.length === 0 &&
    Object.keys(d.review.items).length === 0
  );
}

/** This device's data, or null while Judge Demo mode is on (demo data never syncs). */
function localData(): SyncedData | null {
  const p = readProgress();
  if (p.demoMode) return null;
  const { demoMode: _demo, ...progress } = p;
  void _demo;
  return { progress, review: readReview() };
}

async function upload(userId: string, data: SyncedData) {
  const supabase = getSupabase();
  if (!supabase) return;
  await supabase.from("progress").upsert({ user_id: userId, data, updated_at: new Date().toISOString() });
}

/**
 * Run once after sign-in: combine this device's progress with the saved copy, keep both in step,
 * and return true if anything from this device was added to the account.
 */
export async function pullAndMerge(userId: string): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const local = localData();
  if (!local) return false;
  const { data: row, error } = await supabase.from("progress").select("data").eq("user_id", userId).maybeSingle();
  if (error) return false;
  const remote = (row?.data as SyncedData | undefined) ?? null;
  const remoteSafe: SyncedData = {
    progress: { ...EMPTY_PROGRESS, ...(remote?.progress ?? {}) },
    review: { ...EMPTY_REVIEW, ...(remote?.review ?? {}) },
  };
  const merged: SyncedData = {
    progress: mergeProgress(remoteSafe.progress, local.progress),
    review: mergeReview(remoteSafe.review, local.review),
  };
  replaceProgress({ ...merged.progress, demoMode: false });
  replaceReview(merged.review);
  await upload(userId, merged);
  const combined = remote !== null && !isEmpty(remoteSafe) && !isEmpty(local);
  if (combined) window.sessionStorage.setItem(MERGE_NOTICE_KEY, "1");
  return combined;
}

/** Save this device's current progress to the account (skipped in Judge Demo mode). */
export async function pushLocal(userId: string) {
  const local = localData();
  if (local) await upload(userId, local);
}

/** Show the "we've combined your progress" note once, then forget it. */
export function takeMergeNotice(): boolean {
  if (typeof window === "undefined") return false;
  const had = window.sessionStorage.getItem(MERGE_NOTICE_KEY) === "1";
  window.sessionStorage.removeItem(MERGE_NOTICE_KEY);
  return had;
}

/** Sign out, and remove the synced progress from this device (it stays safe in the account). */
export async function signOutAndClear() {
  const supabase = getSupabase();
  if (!supabase) return;
  await supabase.auth.signOut();
  replaceProgress({ ...EMPTY_PROGRESS });
  replaceReview({ ...EMPTY_REVIEW });
}

/** Permanently delete the account and its saved progress from the server. Device progress stays. */
export async function deleteAccount(): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return "Sign-in isn't set up.";
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return error.message;
  await supabase.auth.signOut({ scope: "local" });
  return null;
}
