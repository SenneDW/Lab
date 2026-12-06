"use client";

import { useEffect } from "react";
import { type LabSite, labUrl } from "./lab-urls";
import { PRESENCE_INTERVAL_MS } from "./presence";

const STORAGE_KEY = "lab-presence-id";

/** A random id for this tab. sessionStorage keeps it across reloads, never across tabs. */
function tabId(): string {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) return saved;
    const id = crypto.randomUUID();
    sessionStorage.setItem(STORAGE_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/**
 * Tells the Lab site this tab is open, every 30 seconds while it is visible, and that it
 * left when it is hidden or closed. Renders nothing; failures are ignored.
 */
export function PresencePing({ site }: { site: LabSite }) {
  useEffect(() => {
    if (typeof navigator.sendBeacon !== "function") return;
    const endpoint = `${labUrl("lab")}/api/presence`;
    const id = tabId();
    // A text/plain beacon is a simple request: no CORS preflight.
    const send = (leave: boolean) => {
      try {
        navigator.sendBeacon(endpoint, JSON.stringify({ site, id, leave }));
      } catch {
        // Counting visitors must never break the app.
      }
    };

    let timer: number | undefined;
    const start = () => {
      if (timer !== undefined) return;
      send(false);
      timer = window.setInterval(() => send(false), PRESENCE_INTERVAL_MS);
    };
    const stop = () => {
      if (timer === undefined) return;
      window.clearInterval(timer);
      timer = undefined;
      send(true);
    };
    const onVisibility = () =>
      document.visibilityState === "visible" ? start() : stop();

    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
  }, [site]);

  return null;
}
