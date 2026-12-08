import { formatCad, wellGoal, wellRaised, wellUpdated } from "@/lib/giving";

export function WellProgress() {
  const pct = Math.min(100, Math.round((wellRaised / wellGoal) * 100));
  const updated = new Date(`${wellUpdated}T12:00:00`).toLocaleDateString("en-CA", { month: "short", year: "numeric" });

  return (
    <div className="mt-3" data-testid="well-progress">
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-bone ring-1 ring-gold/50"
        role="progressbar"
        aria-label="Raised toward the community well"
        aria-valuemin={0}
        aria-valuemax={wellGoal}
        aria-valuenow={wellRaised}
      >
        <div className="h-full rounded-full bg-forest" style={{ width: `${Math.max(pct, wellRaised > 0 ? 2 : 0)}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-espresso">
        {wellRaised > 0 ? (
          <>
            <span className="font-semibold text-forest">{formatCad(wellRaised)}</span> of {formatCad(wellGoal)} raised
          </>
        ) : (
          <>
            Goal: <span className="font-semibold text-forest">{formatCad(wellGoal)}</span> for one deep community well. Be
            among the first to give.
          </>
        )}
        <span className="text-espresso/70"> · updated {updated}</span>
      </p>
    </div>
  );
}
