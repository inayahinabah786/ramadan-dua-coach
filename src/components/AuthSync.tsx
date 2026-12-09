"use client";

import { useEffect } from "react";
import { LOCAL_CHANGE_EVENT } from "@/lib/progress";
import { getSupabase } from "@/lib/supabase";
import { pullAndMerge, pushLocal } from "@/lib/sync";

/**
 * Keeps a signed-in learner's progress in step with their account. Renders nothing,
 * and does nothing at all when sign-in isn't set up or nobody is signed in.
 */
export function AuthSync() {
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    let userId: string | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pending = false;

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      const next = session?.user.id ?? null;
      if (next && next !== userId && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
        userId = next;
        // Defer: Supabase asks that no other Supabase calls run inside this callback.
        setTimeout(() => {
          void pullAndMerge(next).then(() => window.dispatchEvent(new Event("rdc:synced")));
        }, 0);
      } else if (!next) {
        userId = null;
      }
    });

    const flush = () => {
      if (userId && pending) {
        pending = false;
        void pushLocal(userId);
      }
    };
    const onChange = () => {
      if (!userId) return;
      pending = true;
      clearTimeout(timer);
      timer = setTimeout(flush, 1500);
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    const onOnline = () => {
      pending = true;
      flush();
    };
    window.addEventListener(LOCAL_CHANGE_EVENT, onChange);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("online", onOnline);
    return () => {
      sub.subscription.unsubscribe();
      clearTimeout(timer);
      window.removeEventListener(LOCAL_CHANGE_EVENT, onChange);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("online", onOnline);
    };
  }, []);
  return null;
}
