"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { authEnabled, getSupabase } from "./supabase";

/** The signed-in user (email only is ever shown), or null. `ready` is false until the session is known. */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(!authEnabled);
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return { user, ready };
}
