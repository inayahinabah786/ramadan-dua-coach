"use client";

import { useReview } from "@/lib/favourites";

export function FavouriteButton({ phraseId, title }: { phraseId: string; title: string }) {
  const { review, toggleFavourite } = useReview();
  const on = review.favourites.includes(phraseId);
  return (
    <button
      type="button"
      onClick={() => toggleFavourite(phraseId)}
      aria-pressed={on}
      aria-label={on ? `Remove ${title} from favourites` : `Add ${title} to favourites`}
      title={on ? "In your favourites" : "Add to favourites for revision"}
      data-testid="favourite-toggle"
      className={`flex h-8 w-8 items-center justify-center rounded-full text-lg ring-1 transition ${
        on ? "bg-gold text-forest ring-gold" : "bg-card text-gold-ink ring-gold/50 hover:ring-gold"
      }`}
    >
      <span aria-hidden>{on ? "★" : "☆"}</span>
    </button>
  );
}
