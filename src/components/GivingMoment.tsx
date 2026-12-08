"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { MASTERED_EVENT } from "@/lib/progress";
import type { Pack, Phrase } from "@/lib/types";
import { GiveButtons, GivingNote } from "./SadaqahBanner";
import { CollectiveDuaCard } from "./CollectiveDuaCard";

const HIDE_KEY = "giving-moment-hidden-until";
const HIDE_DAYS = 30;
const subscribeNoop = () => () => {};

function isHiddenSaved(): boolean {
  try {
    return Number(localStorage.getItem(HIDE_KEY) ?? 0) > Date.now();
  } catch {
    return false;
  }
}

/** True during the last ten nights of Ramadan (Umm al-Qurā calendar), checked in the browser only. */
function isLastTenNights(): boolean {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric", day: "numeric" }).formatToParts(
      new Date(),
    );
    const month = Number(parts.find((p) => p.type === "month")?.value);
    const day = Number(parts.find((p) => p.type === "day")?.value);
    return month === 9 && day >= 20;
  } catch {
    return false;
  }
}

type Moment = { title: string; body: string; dua?: boolean };

function pickMoment(
  pack: Pack,
  phrase: Phrase,
  mastered: string[],
  lastTen: boolean,
  justMastered: string | null,
): Moment | null {
  const packDone = pack.phrases.every((p) => mastered.includes(p.id));
  if (justMastered === phrase.id && !packDone) {
    return {
      title: `MashaAllah, you've mastered "${phrase.title}"`,
      body: "Let what you learn keep giving. A $10 ripple to The Giving Well's Community Deep Water Well brings clean water for drinking and wudu, long after today.",
    };
  }
  if (packDone) {
    return {
      title: `You've learned every phrase in ${pack.title}`,
      body: "Alhamdulillah. Turn what you've learned into ongoing charity: a share in The Giving Well's Community Deep Water Well gives clean water for drinking and wudu for years to come.",
      dua: true,
    };
  }
  if (phrase.id === "rf_laylat_qadr" || lastTen) {
    return {
      title: "Give in the last ten nights",
      body: "Many hope to catch Laylat al-Qadr with charity as well as du'a. A share in The Giving Well's Community Deep Water Well is ongoing charity that keeps flowing after Ramadan ends.",
    };
  }
  if (phrase.id === "rf_iftar" || phrase.id === "rf_host_iftar") {
    return {
      title: "Share the blessing of water at iftar",
      body: "You break your fast with water. Help a community draw clean water every day.",
    };
  }
  if (pack.id === "ramadan_eid_socials" && phrase.id === "rs_eid_taqabbal") {
    return {
      title: "Celebrate Eid with ongoing charity",
      body: "A share in The Giving Well's Community Deep Water Well is voluntary sadaqah. It is not Zakāt al-Fiṭr, which must still be paid separately before the Eid prayer.",
    };
  }
  return null;
}

export function GivingMoment({ pack, phrase, mastered }: { pack: Pack; phrase: Phrase; mastered: string[] }) {
  const savedHidden = useSyncExternalStore(subscribeNoop, isHiddenSaved, () => true);
  const lastTen = useSyncExternalStore(subscribeNoop, isLastTenNights, () => false);
  const [hiddenNow, setHiddenNow] = useState(false);
  const [justMastered, setJustMastered] = useState<string | null>(null);

  useEffect(() => {
    const onMastered = (e: Event) => setJustMastered((e as CustomEvent<{ phraseId: string }>).detail.phraseId);
    window.addEventListener(MASTERED_EVENT, onMastered);
    return () => window.removeEventListener(MASTERED_EVENT, onMastered);
  }, []);

  if (hiddenNow || savedHidden) return null;
  const moment = pickMoment(pack, phrase, mastered, lastTen, justMastered);
  if (!moment) return null;

  const hide = () => {
    try {
      localStorage.setItem(HIDE_KEY, String(Date.now() + HIDE_DAYS * 86_400_000));
    } catch {
      /* storage unavailable */
    }
    setHiddenNow(true);
  };

  return (
    <aside
      aria-label="Sadaqah jariyah"
      data-testid="giving-moment"
      className="space-y-3 rounded-2xl bg-forest-mist/60 p-4 ring-1 ring-gold/60"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-gold-ink">💧 Sadaqah Jariyah</p>
          <h2 className="mt-0.5 text-base font-bold text-forest">{moment.title}</h2>
        </div>
        <button
          type="button"
          onClick={hide}
          data-testid="hide-giving-moment"
          className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-espresso/80 hover:bg-bone hover:text-ink"
        >
          Hide for 30 days
        </button>
      </div>
      <p className="text-sm text-ink">{moment.body}</p>
      <p className="text-sm font-semibold text-forest" data-testid="well-headline">
        Help us dig a Community Deep Water Well. The Giving Well raises it, and Muslim Hands Canada, a registered
        charity, builds it. Your gift becomes water that keeps giving.
      </p>
      {moment.dua && <CollectiveDuaCard />}
      <GiveButtons compact />
      <GivingNote />
    </aside>
  );
}
