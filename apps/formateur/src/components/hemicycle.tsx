import { listId } from "@/lib/coalition";
import type { Seat } from "@/lib/elections";
import { parties } from "@/lib/elections";
import { cn } from "@/lib/utils";

type Dot = {
  x: number;
  y: number;
  r: number;
  angle: number;
  /** Degrees to turn the seat so it faces the center. */
  rotate?: number;
};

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
    .map((d) => ({
      ...d,
      x: round(d.x),
      y: round(d.y),
      r: round(d.r),
      // Turn each seat to face the center of the hemicycle.
      rotate: Math.round((90 - (d.angle * 180) / Math.PI) * 100) / 100,
    }));
}

/** A parliament chair facing down (+y): backrest on top, cushion below. About 2×2 units. */
function Chair() {
  return (
    <>
      <rect x="-1" y="-1" width="2" height="0.62" rx="0.3" />
      <rect x="-0.82" y="-0.25" width="1.64" height="0.95" rx="0.28" />
      <rect x="-1" y="-0.5" width="0.3" height="1.1" rx="0.15" />
      <rect x="0.7" y="-0.5" width="0.3" height="1.1" rx="0.15" />
    </>
  );
}

/**
 * Half-circle of seats, colored by party from left to right on the political spectrum.
 * Empty (grey) until parties are picked; the coalition fills it from the left.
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
  // The coalition fills the seats from the left (ordered left to right on the spectrum);
  // the remaining seats stay grey, so you see the color pass the majority line.
  const owners: (Seat | undefined)[] = results
    .filter((s) => selected.has(listId(s)))
    .sort((a, b) => parties[a.party].spectrum - parties[b.party].spectrum)
    .flatMap((s) => Array.from({ length: s.seats }, () => s));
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
        const party = owner ? parties[owner.party] : undefined;
        return (
          <g
            // biome-ignore lint/suspicious/noArrayIndexKey: seats are fixed positions
            key={i}
            transform={`translate(${d.x} ${-d.y}) rotate(${d.rotate}) scale(${d.r * 1.12})`}
            style={party ? { fill: party.color } : undefined}
            className={cn(
              "transition-[fill] duration-300",
              !party && "fill-foreground/12",
            )}
          >
            <title>{party ? party.name : "Niet in de coalitie"}</title>
            <Chair />
          </g>
        );
      })}
      {/* Majority line: everything past the middle is more than half. */}
      <line
        x1="0"
        y1="-0.38"
        x2="0"
        y2="-1.04"
        strokeWidth="0.008"
        strokeDasharray="0.025 0.02"
        className={ok ? "stroke-primary" : "stroke-foreground/50"}
      />
      <text
        x="0.02"
        y="-1.0"
        className={ok ? "fill-primary" : "fill-muted-foreground"}
        fontSize="0.05"
      >
        {needed}
      </text>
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
