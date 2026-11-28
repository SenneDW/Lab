"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_INPUT,
  parseInput,
  type SalaryInput,
  serializeInput,
} from "@/lib/salary/input";

const STORAGE_KEY = "verloneur:input";

function writeUrl(input: SalaryInput) {
  const query = serializeInput(input).toString();
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${query ? `?${query}` : ""}`,
  );
  try {
    localStorage.setItem(STORAGE_KEY, query);
  } catch {
    // Private mode or storage blocked: the URL still holds everything.
  }
}

/**
 * The calculation's input, kept in the URL so a shared link shows the same thing.
 * Without a query (e.g. after clicking a nav link) the last input from this browser
 * comes back. Read once after mount (the pages are static), written with replaceState.
 */
export function useSalaryInput() {
  const [input, setInput] = useState<SalaryInput>(DEFAULT_INPUT);

  useEffect(() => {
    let query = window.location.search;
    if (!query) {
      try {
        query = localStorage.getItem(STORAGE_KEY) ?? "";
      } catch {
        query = "";
      }
    }
    const restored = parseInput(new URLSearchParams(query));
    setInput(restored);
    writeUrl(restored);
  }, []);

  const update = useCallback((patch: Partial<SalaryInput>) => {
    setInput((current) => {
      // Defaults first, so a field added later is never missing.
      const next = { ...DEFAULT_INPUT, ...current, ...patch };
      writeUrl(next);
      return next;
    });
  }, []);

  return [input, update] as const;
}
