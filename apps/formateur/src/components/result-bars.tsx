import {
  formatNumber,
  formatPct,
  type ListResult,
  partyInfo,
  pct,
} from "@/lib/results";

/** Horizontal bars per party: share of valid votes, votes and (optionally) seats. */
export function ResultBars({
  lists,
  valid,
  limit = 8,
  showSeats = false,
}: {
  lists: ListResult[];
  valid: number;
  limit?: number;
  showSeats?: boolean;
}) {
  const shown = lists.slice(0, limit);
  const rest = lists.slice(limit);
  const restVotes = rest.reduce((s, l) => s + l.votes, 0);
  const max = Math.max(...shown.map((l) => pct(l.votes, valid)), 1);
  return (
    <ul className="grid gap-2">
      {shown.map((l) => {
        const info = partyInfo(l.p);
        const share = pct(l.votes, valid);
        return (
          <li key={l.p} className="grid gap-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: info.color }}
                  aria-hidden
                />
                <span className="truncate font-medium">{info.name}</span>
              </span>
              <span className="flex shrink-0 items-baseline gap-2 tabular-nums">
                <span className="text-xs text-muted-foreground">
                  {formatNumber(l.votes)}
                </span>
                <span className="w-12 text-right font-semibold">
                  {formatPct(share)}
                </span>
                {showSeats && (
                  <span className="w-14 text-right text-xs text-muted-foreground">
                    {l.seats > 0
                      ? `${l.seats} ${l.seats === 1 ? "zetel" : "zetels"}`
                      : "–"}
                  </span>
                )}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{
                  width: `${(share / max) * 100}%`,
                  background: info.color,
                }}
              />
            </div>
          </li>
        );
      })}
      {rest.length > 0 && (
        <li className="flex justify-between text-xs text-muted-foreground">
          <span>
            {rest.length} andere {rest.length === 1 ? "lijst" : "lijsten"}
          </span>
          <span className="tabular-nums">
            {formatPct(pct(restVotes, valid))}
          </span>
        </li>
      )}
    </ul>
  );
}
