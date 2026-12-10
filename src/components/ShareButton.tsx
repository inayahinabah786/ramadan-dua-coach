"use client";

import { useState } from "react";

const SHARE_TEXT =
  "A free du'a and greetings coach: practise Ramadan du'as, salah phrases and Eid greetings with audio and gentle feedback.";

export function ShareButton({ className = "" }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}/?utm_source=share&utm_medium=app`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "The Giving Well Du'a & Greetings Coach", text: SHARE_TEXT, url });
      } catch {
        /* the person closed the share sheet */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${SHARE_TEXT} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link to share:", url);
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      data-testid="share-app"
      className={`inline-flex items-center gap-1.5 rounded-xl bg-card px-4 py-2.5 text-sm font-semibold text-forest ring-1 ring-gold/60 transition hover:ring-gold ${className}`}
    >
      {copied ? "Link copied ✓" : "Share this free app"}
    </button>
  );
}
