"use client";

import Link from "next/link";
import { useProgress } from "@/lib/progress";

export function Header() {
  const { progress, streak, setDemoMode } = useProgress();
  return (
    <header className="sticky top-0 z-20 bg-emerald-900 text-emerald-50 shadow-md">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <img
            src="/giving-well-favicon.png"
            alt=""
            className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-amber-300/40 shadow-sm"
          />
          <span className="font-brand truncate text-base font-semibold leading-tight tracking-wide sm:text-lg"><span className="sm:hidden">Du&apos;a Coach</span><span className="hidden sm:inline">The Giving Well Du&apos;a &amp; Greetings Coach</span></span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <span
            data-testid="streak-badge"
            className="flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-sm font-bold text-emerald-950"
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
              progress.demoMode ? "bg-amber-100 text-emerald-950 ring-amber-300" : "bg-emerald-800 text-emerald-100 ring-emerald-600"
            }`}
          >
            <span
              className={`relative inline-block h-4 w-7 rounded-full transition ${progress.demoMode ? "bg-emerald-600" : "bg-emerald-950"}`}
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
