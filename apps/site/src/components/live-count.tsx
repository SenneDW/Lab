"use client";

import { useOnlineCount } from "@lab/shared/live-count";
import type { OnlineCount } from "@lab/shared/presence";
import { projects } from "@/lib/projects";

const nf = new Intl.NumberFormat("nl-BE");

/** "Formateur: 2, Hypotheur: 1", for the tooltip. */
function breakdown(sites: OnlineCount["sites"]) {
  return Object.entries(sites)
    .map(([slug, n]) => {
      const name =
        slug === "lab"
          ? "Lab"
          : (projects.find((p) => p.slug === slug)?.name ?? slug);
      return `${name}: ${nf.format(n ?? 0)}`;
    })
    .join("\n");
}

/**
 * "Nu 4 mensen in het Lab": open tabs across all Lab sites in the last minute or so.
 * Hidden until the first answer, and when there is no database.
 */
export function LiveCount() {
  const count = useOnlineCount();

  // You are here too, even if your own heartbeat hasn't been counted yet.
  const total = count ? Math.max(1, count.total) : 0;

  return (
    <p
      className="flex min-h-5 items-center gap-2 text-sm text-muted-foreground"
      title={
        count
          ? `Open tabbladen in de laatste minuut, anoniem geteld zonder cookies.\n${breakdown(count.sites)}`
          : undefined
      }
    >
      {count ? (
        <>
          <span
            className="size-2 shrink-0 rounded-full bg-primary"
            aria-hidden="true"
          />
          <span className="tabular-nums">
            Nu {nf.format(total)} {total === 1 ? "persoon" : "mensen"} in het
            Lab
          </span>
        </>
      ) : null}
    </p>
  );
}
