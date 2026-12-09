"use client";

import Image from "next/image";
import Link from "next/link";
import { useProgress } from "@/lib/progress";
import { authEnabled } from "@/lib/supabase";
import { useAuth } from "@/lib/useAuth";

export function Header() {
  const { progress, streak, setDemoMode } = useProgress();
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-20 bg-forest text-bone shadow-md">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <Image
            src="/giving-well-favicon.png"
            alt=""
            width={36}
            height={36}
            priority
            className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-gold/50 shadow-sm"
          />
          <span className="font-brand truncate text-sm font-semibold leading-tight sm:text-[15px]"><span className="sm:hidden">Du&apos;a Coach</span><span className="hidden sm:inline">The Giving Well Du&apos;a &amp; Greetings Coach</span></span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          {authEnabled && (
            <Link
              href="/account"
              data-testid="account-link"
              className="rounded-full px-3 py-1 text-xs font-semibold text-sand ring-1 ring-gold/60 transition hover:bg-forest-soft"
            >
              {user ? (
                <>
                  <span className="sm:hidden">Account</span>
                  <span className="hidden sm:inline">Your account</span>
                </>
              ) : (
                <>
                  <span className="sm:hidden">Save</span>
                  <span className="hidden sm:inline">Save progress</span>
                </>
              )}
            </Link>
          )}
          <span
            data-testid="streak-badge"
            className="flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-sm font-bold text-forest"
            title="Daily practice streak"
          >
            🔥 {streak} <span className="hidden sm:inline">day{streak === 1 ? "" : "s"}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={progress.demoMode}
            data-testid="demo-toggle"
            onClick={() => setDemoMode(!progress.demoMode)}
            className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${
              progress.demoMode ? "bg-sand text-forest ring-gold" : "bg-forest text-sand ring-gold/60"
            }`}
          >
            <span
              className={`relative inline-block h-4 w-7 rounded-full transition ${progress.demoMode ? "bg-forest-soft" : "bg-forest-deep"}`}
            >
              <span
                className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${progress.demoMode ? "left-3.5" : "left-0.5"}`}
              />
            </span>
            Judge Demo
          </button>
        </div>
      </div>
    </header>
  );
}
