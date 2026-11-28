import { listId } from "@/lib/coalition";
import type { Seat } from "@/lib/elections";
import { parties } from "@/lib/elections";

type Dot = { x: number; y: number; r: number; angle: number };

/** Seat positions for a half-circle parliament, ordered from left to right. */
function layout(total: number): Dot[] {
  const rows = Math.max(4, Math.round(Math.sqrt(total / 2.4)));
  const inner = 0.42;
  const radii = Array.from(
    { length: rows },
    (_, i) => inner + ((1 - inner) * i) / (rows - 1),
  );
  const sum = radii.reduce((a, b) => a + b, 0);
  const perRow = radii.map((r) => Math.round((total * r) / sum));
  perRow[rows - 1] += total - perRow.reduce((a, b) => a + b, 0);
  const rowGap = (1 - inner) / (rows - 1);
  const dots: Dot[] = [];
  radii.forEach((radius, row) => {
    const n = perRow[row];
    const arcGap = (Math.PI * radius) / Math.max(1, n - 1);
    const r = Math.min(rowGap, arcGap) * 0.42;
    for (let k = 0; k < n; k++) {
      const angle = n === 1 ? Math.PI / 2 : Math.PI * (1 - k / (n - 1));
      dots.push({
        x: radius * Math.cos(angle),
        y: radius * Math.sin(angle),
        r,
        angle,
      });
    }
  });
  // Left to right; at equal angles the inner row first. Rounded, so server and browser
  // render exactly the same numbers (their Math.cos can differ in the last digit).
  const round = (n: number) => Math.round(n * 10000) / 10000;
  return dots
    .sort((a, b) => b.angle - a.angle || a.x * a.x - b.x * b.x)
    .map((d) => ({ ...d, x: round(d.x), y: round(d.y), r: round(d.r) }));
}

/**
 * Half-circle of seats, colored by party from left to right on the political spectrum.
 * Seats of parties outside the coalition are dimmed.
 */
export function Hemicycle({
  results,
  total,
  selected,
  needed,
  seats,
}: {
  results: Seat[];
  total: number;
  selected: ReadonlySet<string>;
  needed: number;
  seats: number;
}) {
  const dots = layout(total);
  const ordered = [...results].sort(
    (a, b) => parties[a.party].spectrum - parties[b.party].spectrum,
  );
  const owners = ordered.flatMap((s) =>
    Array.from({ length: s.seats }, () => s),
  );
  const ok = seats >= needed;

  return (
    <svg
      viewBox="-1.05 -1.05 2.1 1.12"
      className="w-full"
      role="img"
      aria-label={`Halfrond met ${total} zetels, coalitie heeft er ${seats}`}
    >
      {dots.map((d, i) => {
        const owner = owners[i];
        const party = parties[owner.party];
        const on = selected.has(listId(owner));
        return (
          <circle
            // biome-ignore lint/suspicious/noArrayIndexKey: seats are fixed positions
            key={i}
            cx={d.x}
            cy={-d.y}
            r={d.r}
            fill={party.color}
            opacity={on || selected.size === 0 ? 1 : 0.18}
            className="transition-opacity duration-300"
          >
            <title>{party.name}</title>
          </circle>
        );
      })}
      <text
        x="0"
        y="-0.12"
        textAnchor="middle"
        className="fill-foreground font-semibold tabular-nums"
        fontSize="0.24"
      >
        {seats}
      </text>
      <text
        x="0"
        y="0.0"
        textAnchor="middle"
        className={ok ? "fill-primary" : "fill-muted-foreground"}
        fontSize="0.075"
      >
        {ok ? "meerderheid" : `van ${needed} nodig`}
      </text>
    </svg>
  );
}
