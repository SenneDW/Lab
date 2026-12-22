"use client";

import {
  Check,
  Handshake,
  Info,
  Landmark,
  Link2,
  RotateCcw,
  X,
} from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  evaluate,
  listId,
  minimalCoalitions,
  type Suggestion,
  sameSet,
} from "@/lib/coalition";
import {
  ELECTION_DATE,
  type ParliamentId,
  parliamentOrder,
  parliaments,
  parties,
  type Seat,
} from "@/lib/elections";
import { governments } from "@/lib/governments";
import { chamberPoll, polledChamber } from "@/lib/polls";
import { cn } from "@/lib/utils";
import { Hemicycle } from "./hemicycle";
import { MinisterCard, MinisterPhoto, Portfolio } from "./minister-card";
import { Segmented } from "./parliament-tabs";
import { PartyCard } from "./party-card";
import { Term } from "./term";

/** Majorities shown per number of parties before "Toon alle". */
const GROUP_PREVIEW = 6;

type Picks = Record<ParliamentId, string[]>;
const empty: Picks = { kamer: [], vlaams: [], waals: [], brussels: [] };

/** Seats from the 2024 election, or from the latest poll (Chamber only). */
type Source = "uitslag" | "peiling";

/**
 * Reads "#kamer=nva,mr" from the URL, so a coalition can be shared as a link.
 * "#peiling=nva,mr" is the Chamber with the seats from the poll.
 */
function readHash(): {
  id: ParliamentId;
  picks: string[];
  source: Source;
} | null {
  const [key, list = ""] = window.location.hash.slice(1).split("=");
  const source: Source = key === "peiling" ? "peiling" : "uitslag";
  const id = source === "peiling" ? "kamer" : key;
  if (!parliamentOrder.includes(id as ParliamentId)) return null;
  const p = parliaments[id as ParliamentId];
  const valid = new Set(p.results.map(listId));
  return {
    id: id as ParliamentId,
    source,
    picks: decodeURIComponent(list)
      .split(",")
      .filter((x) => valid.has(x)),
  };
}

const label = (s: Seat) => parties[s.party].name;

function PartyChip({ s, className }: { s: Seat; className?: string }) {
  const party = parties[s.party];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-semibold",
        className,
      )}
      style={{ background: party.color, color: party.ink }}
    >
      {party.name}
    </span>
  );
}

export function CoalitionBuilder() {
  const [active, setActive] = useState<ParliamentId>("kamer");
  const [picks, setPicks] = useState<Picks>(empty);
  const [source, setSource] = useState<Source>("uitslag");
  const [cordon, setCordon] = useState(true);
  /** Groups of majorities opened in full, as "parliament-source-size". */
  const [opened, setOpened] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fromHash = readHash();
    if (fromHash) {
      setActive(fromHash.id);
      setSource(fromHash.source);
      setPicks((p) => ({ ...p, [fromHash.id]: fromHash.picks }));
    }
  }, []);

  const polled = active === "kamer" && source === "peiling";
  const parliament = polled ? polledChamber : parliaments[active];
  const government = governments[active];
  const selected = useMemo(() => new Set(picks[active]), [picks, active]);
  const result = evaluate(parliament, selected);

  // Keep the link in the address bar in sync, without adding history entries.
  useEffect(() => {
    const list = picks[active];
    const picked = list.length > 0 ? `=${list.join(",")}` : "";
    const hash = polled ? `#peiling${picked}` : picked && `#${active}${picked}`;
    if (window.location.hash !== hash) {
      history.replaceState(
        null,
        "",
        hash || window.location.pathname + window.location.search,
      );
    }
  }, [active, picks, polled]);

  const setSelection = (lists: string[]) =>
    setPicks((p) => ({ ...p, [active]: lists }));
  const toggle = (id: string) =>
    setSelection(
      selected.has(id)
        ? picks[active].filter((x) => x !== id)
        : [...picks[active], id],
    );

  // Grouped by number of parties, fewest first.
  const suggestions = useMemo(() => {
    const bySize = new Map<number, Suggestion[]>();
    for (const sug of minimalCoalitions(parliament, {
      exclude: cordon ? parliament.cordon : [],
      maxParties: parliament.groups ? 7 : 6,
    })) {
      const size = sug.lists.length;
      bySize.set(size, [...(bySize.get(size) ?? []), sug]);
    }
    return [...bySize];
  }, [parliament, cordon]);

  const matchingPreset = parliament.presets.find((p) =>
    sameSet(p.parties, picks[active]),
  );

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the link is still in the address bar.
    }
  };

  const sortedResults = [...parliament.results].sort(
    (a, b) => b.seats - a.seats,
  );
  const coalitionLists = sortedResults.filter((s) => selected.has(listId(s)));
  const pct = (n: number) => `${(n / parliament.total) * 100}%`;

  return (
    <div className="grid gap-6">
      {/* Parliament picker */}
      <div
        role="tablist"
        aria-label="Parlement"
        className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 sm:grid-cols-4"
      >
        {parliamentOrder.map((id) => {
          const p = parliaments[id];
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active === id}
              onClick={() => setActive(id)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active === id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {p.short}
              <span className="ml-1.5 text-xs tabular-nums text-muted-foreground">
                {p.total}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        {/* Hemicycle and status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{parliament.name}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {polled
                ? `Peiling van ${chamberPoll.fieldwork}`
                : `Uitslag van ${ELECTION_DATE}`}{" "}
              · {parliament.total} zetels · <Term id="meerderheid" /> vanaf{" "}
              {result.needed}
            </p>
            {active === "kamer" && (
              <div className="mt-2">
                <Segmented
                  label="Zetels volgens"
                  value={source}
                  onChange={setSource}
                  options={[
                    { id: "uitslag", label: "Uitslag 2024" },
                    { id: "peiling", label: `Peiling ${chamberPoll.short}` },
                  ]}
                />
              </div>
            )}
            {polled && (
              <p className="mt-1 max-w-2xl text-xs text-pretty text-muted-foreground">
                Schatting van {chamberPoll.pollster} voor {chamberPoll.media} (
                {chamberPoll.sources.map((src, i) => (
                  <Fragment key={src.url}>
                    {i > 0 && ", "}
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary underline underline-offset-2 hover:decoration-2"
                    >
                      {src.name}
                    </a>
                  </Fragment>
                ))}
                ). Een peiling is een momentopname met een foutenmarge, geen
                voorspelling.
              </p>
            )}
          </CardHeader>
          <CardContent className="grid gap-5">
            <Hemicycle
              results={parliament.results}
              total={parliament.total}
              selected={selected}
              needed={result.needed}
              seats={result.seats}
            />

            {/* Seat bar with the majority line */}
            <div className="grid gap-2">
              <div className="relative h-4 overflow-hidden rounded-full bg-muted">
                <div className="flex h-full">
                  {coalitionLists.map((s) => (
                    <div
                      key={listId(s)}
                      className="h-full transition-all duration-300"
                      style={{
                        width: pct(s.seats),
                        background: parties[s.party].color,
                      }}
                      title={`${label(s)}: ${s.seats}`}
                    />
                  ))}
                </div>
                <div
                  className="absolute inset-y-0 w-0.5 bg-foreground"
                  style={{ left: pct(result.needed) }}
                  aria-hidden
                />
              </div>
              <div
                className="flex flex-wrap items-center justify-between gap-2 text-sm"
                aria-live="polite"
              >
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 font-semibold",
                    result.ok ? "text-primary" : "text-foreground",
                  )}
                >
                  {result.ok ? (
                    <Check className="size-4" aria-hidden />
                  ) : (
                    <X className="size-4 text-muted-foreground" aria-hidden />
                  )}
                  {result.seats === 0
                    ? "Kies partijen om een coalitie te bouwen"
                    : result.ok
                      ? `Meerderheid: ${result.seats} van ${result.total} zetels`
                      : result.short > 0
                        ? `Nog ${result.short} ${result.short === 1 ? "zetel" : "zetels"} tekort (${result.seats}/${result.total})`
                        : "Geen meerderheid in elke taalgroep"}
                </span>
                {matchingPreset && (
                  <span className="text-muted-foreground">
                    = {matchingPreset.name}
                  </span>
                )}
              </div>

              {result.groups.length > 0 && (
                <ul className="grid gap-1 text-xs sm:grid-cols-2">
                  {result.groups.map((g) => (
                    <li
                      key={g.group}
                      className={cn(
                        "flex items-center gap-1.5 rounded-md border px-2 py-1.5",
                        g.ok ? "border-primary/40" : "",
                      )}
                    >
                      {g.ok ? (
                        <Check className="size-3.5 text-primary" aria-hidden />
                      ) : (
                        <X
                          className="size-3.5 text-muted-foreground"
                          aria-hidden
                        />
                      )}
                      {g.name}: {g.seats}/{g.total}
                      <span className="text-muted-foreground">
                        (nodig {g.needed})
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelection([])}
                disabled={selected.size === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-muted disabled:opacity-50"
              >
                <RotateCcw className="size-3.5" aria-hidden />
                Opnieuw
              </button>
              <button
                type="button"
                onClick={share}
                disabled={selected.size === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-muted disabled:opacity-50"
              >
                {copied ? (
                  <Check className="size-3.5" aria-hidden />
                ) : (
                  <Link2 className="size-3.5" aria-hidden />
                )}
                {copied ? "Link gekopieerd" : "Deel je coalitie"}
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Party picker */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Partijen</CardTitle>
            <p className="text-sm text-muted-foreground">
              Tik een partij aan om ze mee aan tafel te nemen.
            </p>
          </CardHeader>
          <CardContent className="grid gap-4">
            {(parliament.groups
              ? (["fr", "nl"] as const).map((g) => ({
                  title: parliament.groups?.[g].name,
                  lists: sortedResults.filter((s) => s.group === g),
                }))
              : [{ title: undefined, lists: sortedResults }]
            ).map((section) => (
              <div key={section.title ?? "all"} className="grid gap-2">
                {section.title && (
                  <h3 className="text-xs font-medium text-muted-foreground">
                    {section.title}
                  </h3>
                )}
                <ul className="grid gap-1.5">
                  {section.lists.map((s) => {
                    const id = listId(s);
                    const party = parties[s.party];
                    const on = selected.has(id);
                    return (
                      <li key={id} className="flex items-stretch gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggle(id)}
                          aria-pressed={on}
                          title={party.fullName}
                          className={cn(
                            "group flex min-w-0 flex-1 items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-all",
                            on
                              ? "border-transparent shadow-sm"
                              : "hover:bg-muted",
                          )}
                          style={
                            on
                              ? { background: party.color, color: party.ink }
                              : undefined
                          }
                        >
                          <span
                            className="size-3.5 shrink-0 rounded-full ring-1 ring-foreground/15"
                            style={{ background: party.color }}
                            aria-hidden
                          />
                          <span className="flex-1 font-medium">
                            {party.name}
                          </span>
                          {parliament.cordon.includes(s.party) && (
                            <span
                              className={cn(
                                "text-[11px]",
                                on ? "opacity-80" : "text-muted-foreground",
                              )}
                            >
                              cordon sanitaire
                            </span>
                          )}
                          <span className="font-semibold tabular-nums">
                            {s.seats}
                          </span>
                        </button>
                        <Popover>
                          <PopoverTrigger
                            openOnHover
                            delay={150}
                            closeDelay={150}
                            aria-label={`Over ${party.name}`}
                            className="grid w-9 shrink-0 place-items-center rounded-lg border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[popup-open]:bg-muted data-[popup-open]:text-foreground"
                          >
                            <Info className="size-4" aria-hidden />
                          </PopoverTrigger>
                          <PopoverContent
                            side="left"
                            align="start"
                            collisionAvoidance={{
                              side: "shift",
                              align: "shift",
                            }}
                            className="max-h-(--available-height) w-[min(92vw,380px)] overflow-y-auto overscroll-contain bg-transparent p-0 shadow-lg ring-0"
                          >
                            <PartyCard id={s.party} seats={s.seats} />
                          </PopoverContent>
                        </Popover>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Real and historic coalitions */}
        {parliament.presets.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Bekende coalities</CardTitle>
              <p className="text-sm text-muted-foreground">
                De regering die er echt kwam, en hoe vroegere coalities het met
                deze {polled ? "peiling" : "uitslag"} zouden doen.
              </p>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2">
                {parliament.presets.map((preset) => {
                  const r = evaluate(parliament, new Set(preset.parties));
                  const isActive = sameSet(preset.parties, picks[active]);
                  return (
                    <li key={preset.name}>
                      <button
                        type="button"
                        onClick={() => setSelection(preset.parties)}
                        className={cn(
                          "grid w-full gap-1.5 rounded-lg border p-3 text-left transition-colors hover:bg-muted",
                          isActive && "border-primary bg-accent",
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-medium">
                            {preset.name}
                            {preset.actual && (
                              <span className="ml-2 rounded bg-primary px-1.5 py-0.5 text-[11px] font-medium text-primary-foreground">
                                huidige regering
                              </span>
                            )}
                          </span>
                          <span
                            className={cn(
                              "text-sm font-semibold tabular-nums",
                              r.ok ? "text-primary" : "text-muted-foreground",
                            )}
                          >
                            {r.seats}/{r.total}
                          </span>
                        </span>
                        <span className="flex flex-wrap gap-1">
                          {preset.parties.map((id) => {
                            const s = parliament.results.find(
                              (x) => listId(x) === id,
                            );
                            return s ? <PartyChip key={id} s={s} /> : null;
                          })}
                        </span>
                        {preset.note && (
                          <span className="text-xs text-muted-foreground">
                            {preset.note}
                            {!r.ok && ` · nu ${r.short} zetels tekort`}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* All minimal majorities */}
        <Card
          className={cn(parliament.presets.length === 0 && "lg:col-span-2")}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Handshake className="size-4 text-primary" aria-hidden />
              Mogelijke meerderheden
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              <Term id="kleinsteMeerderheid" cap>
                Kleinste coalities
              </Term>
              : haal één partij weg en de meerderheid is weg.
              {parliament.groups && (
                <>
                  {" "}
                  In Brussel ook met een meerderheid in elke{" "}
                  <Term id="taalgroep" />.
                </>
              )}
            </p>
          </CardHeader>
          <CardContent className="grid gap-3">
            {parliament.cordon.length > 0 && (
              <label className="flex min-h-9 w-fit cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={cordon}
                  onChange={(e) => setCordon(e.target.checked)}
                  className="size-4 accent-(--primary)"
                />
                <span>
                  <Term id="cordonSanitaire" cap /> respecteren (zonder Vlaams
                  Belang)
                </span>
              </label>
            )}
            {suggestions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Geen meerderheid mogelijk met deze voorwaarden.
              </p>
            ) : (
              suggestions.map(([size, group]) => {
                const key = `${active}-${polled}-${size}`;
                const open = opened.includes(key);
                const shown = open ? group : group.slice(0, GROUP_PREVIEW);
                return (
                  <section key={key} className="grid gap-2">
                    <h3 className="text-sm font-medium">
                      {size} partijen{" "}
                      <span className="font-normal text-muted-foreground tabular-nums">
                        · {group.length}{" "}
                        {group.length === 1 ? "mogelijkheid" : "mogelijkheden"}
                      </span>
                    </h3>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {shown.map((sug) => {
                        const isActive = sameSet(sug.lists, picks[active]);
                        const lists = sug.lists
                          .map((id) =>
                            parliament.results.find((x) => listId(x) === id),
                          )
                          .filter((x): x is Seat => Boolean(x))
                          .sort((a, b) => b.seats - a.seats);
                        return (
                          <li key={sug.lists.join()}>
                            <button
                              type="button"
                              onClick={() => setSelection(sug.lists)}
                              className={cn(
                                "grid h-full w-full content-start gap-1.5 rounded-lg border p-3 text-left transition-colors hover:bg-muted",
                                isActive && "border-primary bg-accent",
                              )}
                            >
                              <span className="text-xs font-semibold tabular-nums">
                                {sug.seats} zetels
                              </span>
                              <span className="flex flex-wrap gap-1">
                                {lists.map((s) => (
                                  <PartyChip key={listId(s)} s={s} />
                                ))}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>

                    {group.length > GROUP_PREVIEW && (
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={`${open ? "Toon minder" : `Toon alle ${group.length}`} met ${size} partijen`}
                        onClick={() =>
                          setOpened((o) =>
                            open ? o.filter((x) => x !== key) : [...o, key],
                          )
                        }
                        className="min-h-9 w-fit rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-muted"
                      >
                        {open ? "Toon minder" : `Toon alle ${group.length}`}
                      </button>
                    )}
                  </section>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {government && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Landmark className="size-4 text-primary" aria-hidden />
              Huidige regering: {government.name}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Sinds {government.since} · {government.members.length} leden. Wie
              heeft welke <Term id="bevoegdheid" />? Tik op een minister voor
              meer info.
            </p>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {government.members.map((m) => {
                const party = parties[m.party];
                return (
                  <li
                    key={m.name}
                    className="grid content-start gap-2.5 rounded-lg border p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Popover>
                        <PopoverTrigger
                          openOnHover
                          delay={150}
                          closeDelay={150}
                          aria-label={`Over ${m.name}`}
                          className="group flex min-w-0 items-center gap-3 rounded-lg text-left"
                        >
                          <MinisterPhoto member={m} className="size-11" />
                          <span className="grid min-w-0">
                            <span className="font-medium underline-offset-2 group-hover:underline group-data-[popup-open]:underline">
                              {m.name}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {m.role}
                            </span>
                          </span>
                        </PopoverTrigger>
                        <PopoverContent
                          side="top"
                          align="start"
                          className="w-[min(92vw,360px)] bg-transparent p-0 shadow-lg ring-0"
                        >
                          <MinisterCard
                            member={m}
                            government={government.name}
                          />
                        </PopoverContent>
                      </Popover>
                      <span
                        className="shrink-0 rounded-md px-1.5 py-0.5 text-xs font-semibold"
                        style={{ background: party.color, color: party.ink }}
                      >
                        {party.name}
                      </span>
                    </div>
                    {m.portfolios.length > 0 && (
                      <ul className="flex flex-wrap gap-1">
                        {m.portfolios.map((p) => (
                          <Portfolio key={p} name={p} />
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
