"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Optional sign-in. Everything here is off until both public keys are set in the host's environment
 * variables, so the app works exactly as before without them.
 * These two values are designed to be public: access is controlled by row-level security in the database.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const authEnabled = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!authEnabled || typeof window === "undefined") return null;
  if (!client) {
    client = createClient(url!, anonKey!, {
      auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return client;
}
