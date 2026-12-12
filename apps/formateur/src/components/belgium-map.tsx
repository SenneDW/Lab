"use client";

import { Search, X } from "lucide-react";
import { memo, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ELECTION_DATE, type ParliamentId, parliaments } from "@/lib/elections";
import shapes from "@/lib/map/shapes.json";
import {
  type AreaResult,
  formatNumber,
  formatPct,
  partyInfo,
  pct,
  results,
} from "@/lib/results";
import { cn } from "@/lib/utils";
import { ParliamentTabs, Segmented } from "./parliament-tabs";
import { ResultBars } from "./result-bars";
import { revealBelowMap } from "./reveal";

type Level = "gemeente" | "kieskring";
type Area = { id: string; name: string; d: string; result?: AreaResult };

const WINNER = "winner";

/** Results per municipality, or summed per constituency (province or Brussels). */
function buildAreas(parliament: ParliamentId, level: Level): Area[] {
  const election = results[parliament];
  const perMuni = (nis: string): AreaResult | undefined => {
    const m = election.municipalities[nis];
    if (!m) return undefined;
    return {
      eligible: 0,
      valid: m.v,
      blank: m.b,
      lists: m.l.map(([p, votes]) => ({ p, votes, seats: 0 })),
    };
  };
  if (level === "gemeente") {
    return shapes.municipalities.map((m) => ({
      id: m.nis,
      name: m.name,
      d: m.d,
      result: perMuni(m.nis),
    }));
  }
  return shapes.constituencies.map((c) => {
    // The Chamber has official constituency results, with seats and votes from abroad.
    const official =
      parliament === "kamer"
        ? election.constituencies.find((k) => k.id === c.nis)
        : undefined;
    if (official)
      return { id: c.nis, name: official.name, d: c.d, result: official };
    const votes = new Map<string, number>();
    let valid = 0;
    let blank = 0;
    for (const m of shapes.municipalities) {
      if (m.constituency !== c.nis) continue;
      const r = election.municipalities[m.nis];
      if (!r) continue;
      valid += r.v;
      blank += r.b;
      for (const [p, n] of r.l) votes.set(p, (votes.get(p) ?? 0) + n);
    }
    return {
      id: c.nis,
      name: c.name.replace(/^Provincie /, ""),
      d: c.d,
      result:
        valid > 0
          ? {
              eligible: 0,
              valid,
              blank,
              lists: [...votes]
                .map(([p, n]) => ({ p, votes: n, seats: 0 }))
                .sort((a, b) => b.votes - a.votes),
            }
          : undefined,
    };
  });
}

const share = (r: AreaResult | undefined, party: string) =>
  r ? pct(r.lists.find((l) => l.p === party)?.votes ?? 0, r.valid) : 0;

/** All shapes; memoized so hovering only redraws the highlight. */
const Shapes = memo(function Shapes({
  areas,
  fills,
  opacities,
  thin,
}: {
  areas: Area[];
  fills: string[];
  opacities: number[];
  thin: boolean;
}) {
  return (
    <g
      className="stroke-card"
      strokeWidth={thin ? 0.35 : 1}
      strokeLinejoin="round"
    >
      {areas.map((a, i) => (
        <path
          key={a.id}
          d={a.d}
          data-id={a.id}
          style={{ fill: fills[i], fillOpacity: opacities[i] }}
          className="cursor-pointer transition-[fill,fill-opacity] duration-300"
        />
      ))}
    </g>
  );
});

export function BelgiumMap() {
  const [parliament, setParliament] = useState<ParliamentId>("kamer");
  const [level, setLevel] = useState<Level>("gemeente");
  const [view, setView] = useState<string>(WINNER);
  const [hover, setHover] = useState<string | null>(null);
  const details = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const election = results[parliament];
  const areas = useMemo(
    () => buildAreas(parliament, level),
    [parliament, level],
  );
  const byId = useMemo(() => new Map(areas.map((a) => [a.id, a])), [areas]);

  // Parties with seats in this parliament, for the "per party" view.
  const seatParties = election.lists.filter((l) => l.seats > 0);
  const viewParty =
    view !== WINNER && seatParties.some((l) => l.p === view) ? view : WINNER;

  const maxShare = useMemo(
    () =>
      viewParty === WINNER
        ? 0
        : Math.max(...areas.map((a) => share(a.result, viewParty)), 1),
    [areas, viewParty],
  );

  const { fills, opacities } = useMemo(() => {
    const fills: string[] = [];
    const opacities: number[] = [];
    for (const a of areas) {
      if (!a.result || a.result.valid === 0) {
        fills.push("var(--muted)");
        opacities.push(1);
      } else if (viewParty === WINNER) {
        fills.push(partyInfo(a.result.lists[0].p).color);
        opacities.push(1);
      } else {
        fills.push(partyInfo(viewParty).color);
        opacities.push(0.08 + 0.92 * (share(a.result, viewParty) / maxShare));
      }
    }
    return { fills, opacities };
  }, [areas, viewParty, maxShare]);

  // Who comes first where: for the legend.
  const winners = useMemo(() => {
    const count = new Map<string, number>();
    for (const a of areas) {
      const p = a.result?.lists[0]?.p;
      if (p) count.set(p, (count.get(p) ?? 0) + 1);
    }
    return [...count].sort((a, b) => b[1] - a[1]);
  }, [areas]);

  const focusId = hover ?? selected;
  const focus = focusId ? byId.get(focusId) : undefined;

  const searchable = useMemo(
    () =>
      shapes.municipalities
        .filter((m) => election.municipalities[m.nis])
        .map((m) => ({ nis: m.nis, name: m.name, nameFr: m.nameFr })),
    [election],
  );
  const onSearch = (value: string) => {
    setQuery(value);
    const v = value.trim().toLowerCase();
    const match = searchable.find(
      (m) => m.name.toLowerCase() === v || m.nameFr.toLowerCase() === v,
    );
    if (match) {
      setLevel("gemeente");
      setSelected(match.nis);
      revealBelowMap(details.current);
    }
  };

  const idAt = (target: EventTarget) =>
    (target as Element).getAttribute?.("data-id");

  const label = level === "gemeente" ? "gemeente" : "kieskring";

  return (
    <div className="grid gap-6">
      <ParliamentTabs
        value={parliament}
        onChange={(id) => {
          setParliament(id);
          setSelected(null);
          setView(WINNER);
        }}
      />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader className="gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Segmented
                label="Niveau"
                value={level}
                onChange={(l) => {
                  setLevel(l);
                  setSelected(null);
                }}
                options={[
                  { id: "gemeente", label: "Gemeente" },
                  { id: "kieskring", label: "Kieskring" },
                ]}
              />
              <label className="relative flex min-w-0 flex-1 items-center sm:max-w-64">
                <Search
                  className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground"
                  aria-hidden
                />
                <input
                  type="search"
                  list="gemeenten"
                  value={query}
                  onChange={(e) => onSearch(e.target.value)}
                  placeholder="Zoek gemeente…"
                  aria-label="Zoek gemeente"
                  className="h-9 w-full rounded-lg border bg-background pl-8 pr-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                />
                <datalist id="gemeenten">
                  {searchable.map((m) => (
                    <option key={m.nis} value={m.name} />
                  ))}
                </datalist>
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Kleur:</span>
              <select
                value={viewParty}
                onChange={(e) => setView(e.target.value)}
                className="h-9 rounded-md border bg-background px-2 text-sm"
              >
                <option value={WINNER}>Grootste partij</option>
                {seatParties.map((l) => (
                  <option key={l.p} value={l.p}>
                    Aandeel {partyInfo(l.p).name}
                  </option>
                ))}
              </select>
            </label>
          </CardHeader>
          <CardContent className="grid gap-4">
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: keyboard users pick a municipality with the search box */}
            <svg
              viewBox={`0 0 ${shapes.width} ${shapes.height}`}
              className="w-full touch-manipulation"
              role="img"
              aria-label={`Kaart van België per ${label}, ${parliaments[parliament].name}`}
              onPointerOver={(e) => {
                // Touch has no hover; a tap selects instead.
                if (e.pointerType === "mouse") setHover(idAt(e.target) ?? null);
              }}
              onPointerLeave={() => setHover(null)}
              onClick={(e) => {
                const id = idAt(e.target);
                const next = id && id !== selected ? id : null;
                setSelected(next);
                // A mouse can hover to preview; a tap needs the details brought into view.
                if (
                  next &&
                  (e.nativeEvent as PointerEvent).pointerType !== "mouse"
                )
                  revealBelowMap(details.current);
              }}
            >
              <Shapes
                areas={areas}
                fills={fills}
                opacities={opacities}
                thin={level === "gemeente"}
              />
              {level === "gemeente" && (
                <path
                  d={shapes.constituencyBorders}
                  fill="none"
                  className="pointer-events-none stroke-foreground/55"
                  strokeWidth={2}
                />
              )}
              <path
                d={shapes.outline}
                fill="none"
                className="pointer-events-none stroke-foreground/55"
                strokeWidth={1.2}
              />
              {[selected, hover].map(
                (id, i) =>
                  id &&
                  byId.get(id) && (
                    <path
                      key={i === 0 ? "selected" : "hover"}
                      d={byId.get(id)?.d}
                      fill="none"
                      className="pointer-events-none stroke-foreground"
                      strokeWidth={i === 0 ? 2.5 : 1.8}
                      strokeLinejoin="round"
                    />
                  ),
              )}
            </svg>

            {/* Legend */}
            {viewParty === WINNER ? (
              <div className="grid gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Grootste partij per {label}
                </span>
                <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                  {winners.map(([p, n]) => (
                    <li key={p} className="flex items-center gap-1.5">
                      <span
                        className="size-3 rounded-sm"
                        style={{ background: partyInfo(p).color }}
                        aria-hidden
                      />
                      {partyInfo(p).name}
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {n}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="grid gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Aandeel {partyInfo(viewParty).name} per {label}
                </span>
                <div
                  className="h-3 rounded-full"
                  style={{
                    background: `linear-gradient(to right, color-mix(in oklch, ${partyInfo(viewParty).color} 8%, transparent), ${partyInfo(viewParty).color})`,
                  }}
                />
                <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
                  <span>0%</span>
                  <span>{formatPct(maxShare)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Details of the hovered or selected area, or the whole parliament */}
        <Card ref={details} className="h-fit scroll-mt-4 lg:sticky lg:top-4">
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div className="grid gap-1">
                <CardTitle className="text-lg">
                  {focus ? focus.name : parliaments[parliament].name}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {focus
                    ? `${level === "gemeente" ? "Gemeente" : "Kieskring"} · ${parliaments[parliament].short}`
                    : `Uitslag van ${ELECTION_DATE}`}
                </p>
              </div>
              {selected && !hover && (
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    setQuery("");
                  }}
                  aria-label="Selectie wissen"
                  className="-m-2 rounded-md p-2.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </CardHeader>
          <CardContent className="grid gap-4">
            {focus && !focus.result ? (
              <p className="text-sm text-muted-foreground">
                Hier wordt niet voor het {parliaments[parliament].name} gestemd.
              </p>
            ) : (
              (() => {
                const r = focus?.result ?? election;
                const showSeats =
                  !focus || (parliament === "kamer" && level === "kieskring");
                return (
                  <>
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          Geldige stemmen
                        </dt>
                        <dd className="font-semibold tabular-nums">
                          {formatNumber(r.valid)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          Blanco en ongeldig
                        </dt>
                        <dd className="font-semibold tabular-nums">
                          {formatNumber(r.blank)}{" "}
                          <span className="text-xs font-normal text-muted-foreground">
                            ({formatPct(pct(r.blank, r.valid + r.blank))})
                          </span>
                        </dd>
                      </div>
                    </dl>
                    <ResultBars
                      lists={r.lists}
                      valid={r.valid}
                      showSeats={showSeats}
                      limit={focus ? 8 : 10}
                    />
                  </>
                );
              })()
            )}
            <p
              className={cn(
                "text-xs text-muted-foreground",
                focus && "hidden lg:block",
              )}
            >
              {focus
                ? "Klik om vast te zetten."
                : `Beweeg over de kaart of klik op een ${label}.`}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
