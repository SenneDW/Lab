"use client";

import { useEffect, useState } from "react";
import { type LabSite, labUrl } from "./lab-urls";
import { type OnlineCount, PRESENCE_INTERVAL_MS } from "./presence";

const nf = new Intl.NumberFormat("nl-BE");

/**
 * How many tabs are open on the Lab right now (`@lab/shared/live-count`), refreshed every
 * 30 seconds while this tab is visible. Null until the first answer, or when the Lab site
 * has no database.
 */
export function useOnlineCount(): OnlineCount | null {
  const [count, setCount] = useState<OnlineCount | null>(null);

  useEffect(() => {
    const endpoint = `${labUrl("lab")}/api/presence`;
    let cancelled = false;
    const load = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch(endpoint, { cache: "no-store" });
        const data = (await response.json()) as OnlineCount | null;
        if (!cancelled) setCount(data);
      } catch {
        // Leave the last number standing.
      }
    };
    // Give this tab's own first heartbeat a moment to arrive.
    const first = window.setTimeout(load, 1500);
    const timer = window.setInterval(load, PRESENCE_INTERVAL_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      cancelled = true;
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  return count;
}

/**
 * "1 nu hier": how many people have this app open, for the nav bar next to the Lab link.
 * On phones only the dot and the number. Hidden until there is a number.
 */
export function LiveHere({ site, name }: { site: LabSite; name: string }) {
  const count = useOnlineCount();
  if (!count) return null;
  // You are here too, even if your own heartbeat hasn't been counted yet.
  const here = Math.max(1, count.sites[site] ?? 0);
  const label = `${nf.format(here)} ${here === 1 ? "persoon heeft" : "mensen hebben"} ${name} nu open (open tabbladen, anoniem geteld zonder cookies)`;

  return (
    <span
      className="inline-flex h-9 items-center gap-1.5 px-2 text-sm text-muted-foreground tabular-nums"
      title={label}
    >
      <span
        className="size-2 shrink-0 rounded-full bg-primary"
        aria-hidden="true"
      />
      <span aria-hidden="true">
        {nf.format(here)}
        <span className="hidden sm:inline"> nu hier</span>
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
