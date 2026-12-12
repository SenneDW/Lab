"use client";

import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export type GlossaryItem = {
  id: string;
  term: string;
  short: string;
  more?: string;
};

/** Lowercase without accents, so "laicite" finds "Laïciteit". */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * The glossary with a search box: filters on every word typed, in the term and the
 * explanation. Terms whose name matches come first. Press "/" to jump to the box.
 */
export function GlossarySearch({ items }: { items: GlossaryItem[] }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) &&
        !target.isContentEditable
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const indexed = useMemo(
    () =>
      items.map((item) => ({
        item,
        term: fold(item.term),
        body: fold(`${item.short} ${item.more ?? ""}`),
      })),
    [items],
  );

  const groups = useMemo(() => {
    const map = new Map<string, GlossaryItem[]>();
    for (const item of items) {
      const l = letterOf(item.term);
      map.set(l, [...(map.get(l) ?? []), item]);
    }
    return map;
  }, [items]);

  const words = fold(query).split(/\s+/).filter(Boolean);
  const shown =
    words.length === 0
      ? items
      : indexed
          .filter(({ term, body }) =>
            words.every((w) => term.includes(w) || body.includes(w)),
          )
          .map((x) => ({
            ...x,
            inTerm: words.every((w) => x.term.includes(w)),
          }))
          .sort((a, b) => Number(b.inTerm) - Number(a.inTerm))
          .map((x) => x.item);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid max-w-2xl gap-2">
        <label className="relative block">
          <span className="sr-only">Zoek een begrip</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
            placeholder="Zoek een begrip…"
            autoComplete="off"
            spellCheck={false}
            className="h-11 w-full rounded-xl border bg-card pr-10 pl-9 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
              aria-label="Zoekopdracht wissen"
              className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border px-1.5 text-[11px] text-muted-foreground sm:block">
              /
            </kbd>
          )}
        </label>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {words.length === 0
            ? `${items.length} begrippen`
            : shown.length === 0
              ? `Niets gevonden voor ‘${query.trim()}’.`
              : `${shown.length} van ${items.length} begrippen`}
        </p>
      </div>

      {words.length === 0 ? (
        <>
          <nav aria-label="Snel naar letter" className="flex flex-wrap gap-1">
            {ALPHABET.map((l) =>
              groups.has(l) ? (
                <a
                  key={l}
                  href={`#letter-${l}`}
                  className="grid size-9 place-items-center rounded-md bg-secondary text-sm font-medium text-secondary-foreground hover:bg-primary hover:text-primary-foreground sm:size-7"
                >
                  {l}
                </a>
              ) : (
                <span
                  key={l}
                  aria-hidden
                  className="grid size-9 place-items-center text-sm text-muted-foreground/40 sm:size-7"
                >
                  {l}
                </span>
              ),
            )}
          </nav>

          {[...groups].map(([letter, group]) => (
            <section
              key={letter}
              id={`letter-${letter}`}
              aria-labelledby={`letter-${letter}-title`}
              className="grid scroll-mt-24 gap-3"
            >
              <h2
                id={`letter-${letter}-title`}
                className="text-lg font-semibold text-muted-foreground"
              >
                {letter}
              </h2>
              <TermList items={group} />
            </section>
          ))}
        </>
      ) : (
        <TermList items={shown} />
      )}
    </div>
  );
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** First letter without accents, so a term starting with É files under E. */
const letterOf = (term: string) => fold(term).charAt(0).toUpperCase();

function TermList({ items }: { items: GlossaryItem[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((e) => (
        <div
          key={e.id}
          id={e.id}
          className="flex scroll-mt-24 flex-col gap-1.5 rounded-xl border bg-card p-4 target:border-primary target:ring-2 target:ring-primary/30"
        >
          <dt className="font-semibold text-primary">{e.term}</dt>
          <dd className="text-sm leading-relaxed">{e.short}</dd>
          {e.more && (
            <dd className="text-sm leading-relaxed text-muted-foreground">
              {e.more}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
