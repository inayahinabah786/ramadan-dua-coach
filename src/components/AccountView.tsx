"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { authEnabled, getSupabase } from "@/lib/supabase";
import { deleteAccount, signOutAndClear, takeMergeNotice } from "@/lib/sync";
import { useAuth } from "@/lib/useAuth";

const primary =
  "w-full rounded-full bg-forest px-5 py-3 text-sm font-semibold text-bone shadow-sm transition hover:bg-forest-deep disabled:opacity-60";
const secondary =
  "w-full rounded-full bg-card px-5 py-3 text-sm font-semibold text-forest ring-1 ring-gold/60 transition hover:bg-sand disabled:opacity-60";
const input =
  "w-full rounded-2xl bg-bone px-4 py-3 text-base text-ink ring-1 ring-gold/50 outline-none focus:ring-2 focus:ring-forest";

function PrivacyBox() {
  return (
    <div className="space-y-3 rounded-2xl bg-sand/60 p-4 text-sm leading-relaxed text-ink ring-1 ring-gold/30" data-testid="privacy-box">
      <div>
        <h2 className="font-semibold text-forest">What we keep</h2>
        <p>Your email address and your practice progress: streak, mastered phrases, favourites and revision dates. That&apos;s all.</p>
      </div>
      <div>
        <h2 className="font-semibold text-forest">What we don&apos;t keep</h2>
        <p>
          Your name, your photo, your voice recordings, or anything about gifts you make. No ads and no tracking. You can
          delete your account and everything in it at any time from this page.
        </p>
      </div>
      <p className="text-xs text-espresso/80">
        More detail in our{" "}
        <Link href="/privacy" className="underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="h-4 w-4">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.5z" />
    </svg>
  );
}

function SignedOut() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEmail, setShowEmail] = useState(false);
  const supabase = getSupabase();

  async function google() {
    if (!supabase) return;
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/account`, scopes: "email" },
    });
    if (error) setError("Google sign-in didn't start. Please try again, or use an email code.");
  }

  async function sendCode(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const clean = email.trim();
    const { error } = await supabase.auth.signInWithOtp({ email: clean, options: { shouldCreateUser: true } });
    setBusy(false);
    if (error) setError("We couldn't send the code. Please check the address and try again in a minute.");
    else setSentTo(clean);
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !sentTo) return;
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.verifyOtp({ email: sentTo, token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setError("That code didn't work. Please check it, or ask for a new one.");
  }

  return (
    <div className="space-y-5">
      <p className="text-sm leading-relaxed text-ink">
        The Du&apos;a Coach works fully without an account. Sign in only if you&apos;d like your streak, mastered phrases
        and favourites saved, so you can pick up where you left off on another phone or computer.
      </p>

      {sentTo ? (
        <form onSubmit={verify} className="space-y-3" data-testid="code-form">
          <p className="text-sm text-ink">
            We&apos;ve sent a 6-digit code to <strong>{sentTo}</strong>. Enter it below to sign in. It expires in one hour.
          </p>
          <label className="block text-sm font-medium text-forest" htmlFor="code">
            Sign-in code
          </label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={10}
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={`${input} tracking-[0.4em]`}
          />
          <button type="submit" className={primary} disabled={busy}>
            {busy ? "Checking…" : "Sign in"}
          </button>
          <button type="button" className="text-sm text-forest underline underline-offset-2" onClick={() => { setSentTo(null); setCode(""); }}>
            Use a different email
          </button>
        </form>
      ) : (
        <div className="space-y-3">
          <button type="button" className={`${secondary} flex items-center justify-center gap-2`} onClick={google} data-testid="google-signin">
            <GoogleMark /> Continue with Google
          </button>
          {showEmail ? (
            <form onSubmit={sendCode} className="space-y-3" data-testid="email-form">
              <label className="block text-sm font-medium text-forest" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={input}
              />
              <button type="submit" className={primary} disabled={busy}>
                {busy ? "Sending…" : "Email me a sign-in code"}
              </button>
            </form>
          ) : (
            <button type="button" className={primary} onClick={() => setShowEmail(true)} data-testid="email-signin">
              Email me a sign-in code
            </button>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-red-800">
          {error}
        </p>
      )}

      <p className="text-center">
        <Link href="/" className="text-sm font-medium text-forest underline underline-offset-2">
          Not now, keep practising
        </Link>
      </p>

      <PrivacyBox />
    </div>
  );
}

function SignedIn({ email }: { email: string }) {
  const [merged, setMerged] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    const check = () => setMerged((m) => m || takeMergeNotice());
    check();
    window.addEventListener("rdc:synced", check);
    return () => window.removeEventListener("rdc:synced", check);
  }, []);

  async function remove() {
    setBusy(true);
    setError(null);
    const err = await deleteAccount();
    setBusy(false);
    if (err) setError("We couldn't delete your account just now. Please try again.");
    else setDeleted(true);
  }

  if (deleted) {
    return (
      <p className="text-sm text-ink" role="status">
        Your account and saved progress have been deleted from our servers.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-ink" data-testid="signed-in">
        You&apos;re signed in as <strong>{email}</strong>. Your progress is saved and syncs across your devices.
      </p>
      {merged && (
        <p className="rounded-2xl bg-gold-pale px-4 py-3 text-sm text-forest ring-1 ring-gold/50" role="status">
          We&apos;ve combined the progress on this device with your saved progress.
        </p>
      )}
      <div className="space-y-2">
        <button type="button" className={secondary} onClick={() => void signOutAndClear()}>
          Sign out
        </button>
        <p className="text-center text-xs text-espresso/80">
          Signing out removes your progress from this device. It stays safe in your account.
        </p>
      </div>

      <div className="space-y-3 border-t border-gold/30 pt-4">
        {confirming ? (
          <div className="space-y-3 rounded-2xl bg-bone p-4 ring-1 ring-red-800/30" role="alertdialog" aria-labelledby="del-title">
            <p id="del-title" className="text-sm text-ink">
              This permanently deletes your account and saved progress from our servers. It can&apos;t be undone.
            </p>
            <div className="flex gap-2">
              <button type="button" className="flex-1 rounded-full bg-red-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" onClick={remove} disabled={busy}>
                {busy ? "Deleting…" : "Delete permanently"}
              </button>
              <button type="button" className="flex-1 rounded-full bg-card px-4 py-2 text-sm font-semibold text-forest ring-1 ring-gold/60" onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="text-sm font-medium text-red-800 underline underline-offset-2" onClick={() => setConfirming(true)}>
            Delete my account
          </button>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-red-800">
            {error}
          </p>
        )}
      </div>

      <PrivacyBox />
    </div>
  );
}

export function AccountView() {
  const { user, ready } = useAuth();
  return (
    <article className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-gold/30" data-testid="account">
      <Link href="/" className="text-sm font-medium text-forest underline underline-offset-2">
        ← Back to the app
      </Link>
      <h1 className="mt-3 font-serif text-2xl font-bold text-forest">
        {user ? "Your account" : "Save your progress (optional)"}
      </h1>
      <div className="mt-4">
        {!authEnabled ? (
          <p className="text-sm text-ink">
            Saving progress to an account isn&apos;t switched on yet. Your progress is still saved in this browser.
          </p>
        ) : !ready ? (
          <p className="text-sm text-espresso/80">Loading…</p>
        ) : user ? (
          <SignedIn email={user.email ?? "your account"} />
        ) : (
          <SignedOut />
        )}
      </div>
    </article>
  );
}
