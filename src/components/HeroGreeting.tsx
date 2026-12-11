"use client";

import { useSyncExternalStore } from "react";
import { isRamadan } from "@/lib/hijri";

const subscribeNoop = () => () => {};

// The hero greets with "Ramadan Karīm" during Ramadan and with the salām the rest of the year. The Ramadan
// greeting is still shown out of season, as a smaller line, so the Ramadan material is always visible.
export function HeroGreeting() {
  const ramadan = useSyncExternalStore(subscribeNoop, () => isRamadan(), () => false);
  const showRamadan = ramadan;
  return (
    <>
      <p className="font-arabic text-3xl text-gold" dir="rtl" lang="ar" data-testid="hero-greeting">
        {showRamadan ? "رَمَضَانُ كَرِيمٌ" : "السَّلَامُ عَلَيْكُمْ"}
      </p>
      {!showRamadan && (
        <p className="font-arabic text-lg text-sand" dir="rtl" lang="ar" data-testid="hero-ramadan-greeting">
          رَمَضَانُ كَرِيمٌ
        </p>
      )}
      <h1 className="mt-1 text-2xl font-bold text-bone">Say it out loud, with confidence.</h1>
      <p className="mt-2 text-sm text-sand">
        Listen, repeat, and get one gentle tip at a time. Built for new Muslims who want to engage with the Ummah with
        confidence{showRamadan ? " this Ramadan" : ", with the Ramadan du'as and Eid greetings ready all year round"}.
      </p>
    </>
  );
}
