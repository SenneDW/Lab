"use client";

import { Crown, Search, X } from "lucide-react";
import { memo, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PartyId } from "@/lib/elections";
import {
  LOCAL_ELECTION_DATE,
  type LocalMunicipality,
  local,
  partyColor,
  partyName,
  regionName,
} from "@/lib/local";
import shapes from "@/lib/map/shapes-2025.json";
import { formatNumber, formatPct, pct } from "@/lib/results";
import { cn } from "@/lib/utils";
import { revealBelowMap } from "./reveal";
import { Term } from "./term";

type View = "mayor" | "largest" | `in:${PartyId}`;

const areas = shapes.municipalities.map((m) => ({
  id: m.nis,
  d: m.d,
  data: local[m.nis] as LocalMunicipality | undefined,
}));

/** Parties that sit in at least one majority, most often first. */
const governingParties = (() => {
  const count = new Map<PartyId, number>();
  for (const m of Object.values(local)) {
    for (const p of m.majorityParties ?? []) {
      count.set(p, (count.get(p) ?? 0) + 1);
    }
  }
  return [...count].sort((a, b) => b[1] - a[1]);
})();

const MUTED = "var(--muted)";

function fillFor(view: View, m: LocalMunicipality | undefined) {
  if (!m) return { fill: MUTED, opacity: 1 };
  if (view === "mayor") {
    return m.mayor
      ? { fill: partyColor(m.mayor.party), opacity: 1 }
      : { fill: MUTED, opacity: 1 };
  }
  if (view === "largest") {
    const top = m.lists?.[0];
    return top
      ? { fill: partyColor(top.party), opacity: 1 }
      : { fill: MUTED, opacity: 1 };
  }
  const party = view.slice(3) as PartyId;
  return m.majorityParties?.includes(party)
    ? { fill: partyColor(party), opacity: 1 }
    : { fill: MUTED, opacity: 1 };
}

const Shapes = memo(function Shapes({ view }: { view: View }) {
  return (
    <g className="stroke-card" strokeWidth={0.4} strokeLinejoin="round">
      {areas.map((a) => {
        const f = fillFor(view, a.data);
        return (
          <path
            key={a.id}
            d={a.d}
            data-id={a.id}
            style={{ fill: f.fill, fillOpacity: f.opacity }}
            className="cursor-pointer transition-[fill] duration-300"
          />
        );
      })}
    </g>
  );
});

function PartyDot({ party }: { party: PartyId | null | undefined }) {
  return (
    <span
      className="size-2.5 shrink-0 rounded-full"
      style={{ background: partyColor(party) }}
      aria-hidden
    />
  );
}

/** Mayor, majority, seats and votes of one municipality. */
function Details({ m }: { m: LocalMunicipality }) {
  const cast = (m.valid ?? 0) + (m.blank ?? 0);
  const withSeats = (m.lists ?? []).filter((l) => (l.seats ?? 0) > 0);
  return (
    <div className="grid gap-4">
      {m.mayor ? (
        <div className="grid gap-1 rounded-lg bg-muted/60 p-3">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Crown className="size-3.5" aria-hidden />
            <Term id="burgemeester" cap />
          </span>
          <span className="text-base font-semibold">{m.mayor.name}</span>
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <PartyDot party={m.mayor.party} />
            {m.mayor.list ?? partyName(m.mayor.party)}
            {m.mayor.list &&
              m.mayor.party &&
              !m.mayor.list.includes(partyName(m.mayor.party)) && (
                <span>({partyName(m.mayor.party)})</span>
              )}
          </span>
          {m.mayor.acting && (
            <span className="text-xs text-muted-foreground">
              Waarnemend: {m.mayor.acting}
            </span>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Geen burgemeester gevonden in de officiële gegevens.
        </p>
      )}

      {m.majority && m.majority.length > 0 && (
        <div className="grid gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            <Term id="bestuursmeerderheid" cap />
            {m.majoritySeats && m.councilSeats
              ? ` · ${m.majoritySeats} van ${m.councilSeats} zetels`
              : ""}
          </span>
          <ul className="flex flex-wrap gap-1.5">
            {m.majority.map((g) => (
              <li
                key={g}
                className="rounded-md border px-2 py-0.5 text-xs font-medium"
              >
                {g}
              </li>
            ))}
          </ul>
        </div>
      )}

      {withSeats.length > 0 && m.councilSeats ? (
        <div className="grid gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            <Term id="gemeenteraad" cap /> · {m.councilSeats} zetels
          </span>
          {/* Seats as blocks; the majority in full color. */}
          <div className="flex flex-wrap gap-0.5">
            {withSeats.flatMap((l) =>
              Array.from({ length: l.seats ?? 0 }, (_, i) => (
                <span
                  key={`${l.name}-${i}`}
                  className="h-3 w-2.5 rounded-[3px]"
                  style={{
                    background: partyColor(l.party),
                    opacity: l.majority || !m.majoritySeats ? 1 : 0.3,
                  }}
                  title={l.name}
                />
              )),
            )}
          </div>
        </div>
      ) : null}

      {m.lists && m.lists.length > 0 ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="pb-1.5 font-medium">Lijst</th>
              <th className="pb-1.5 text-right font-medium">Stemmen</th>
              <th className="pb-1.5 text-right font-medium">Zetels</th>
            </tr>
          </thead>
          <tbody>
            {m.lists.map((l) => (
              <tr key={l.name} className="border-t">
                <td className="py-1.5 pr-2">
                  <span className="flex items-center gap-2">
                    <PartyDot party={l.party} />
                    <span className={cn(l.majority && "font-semibold")}>
                      {l.name}
                    </span>
                  </span>
                </td>
                <td className="py-1.5 text-right tabular-nums">
                  {m.valid ? formatPct(pct(l.votes ?? 0, m.valid)) : "–"}
                </td>
                <td className="py-1.5 text-right font-medium tabular-nums">
                  {l.seats ?? 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        m.region === "dg" && (
          <p className="text-xs text-muted-foreground">
            De stemmen per lijst voor de Duitstalige gemeenten staan nog niet op
            Formateur.
          </p>
        )
      )}

      {m.registered && cast > 0 ? (
        <p className="text-xs text-muted-foreground">
          <Term id="opkomst" cap /> {formatPct(pct(cast, m.registered))} ·{" "}
          {formatNumber(m.valid ?? 0)} geldige stemmen
          {m.region === "vl" && " · in Vlaanderen was stemmen niet verplicht"}
        </p>
      ) : null}
      {m.note && <p className="text-xs text-muted-foreground">{m.note}</p>}
    </div>
  );
}

/** Mayors per party, for the whole country. */
function Summary() {
  const count = new Map<string, { party: PartyId | null; n: number }>();
  for (const m of Object.values(local)) {
    if (!m.mayor) continue;
    const key = m.mayor.party ?? "lokaal";
    const c = count.get(key) ?? { party: m.mayor.party, n: 0 };
    c.n++;
    count.set(key, c);
  }
  const rows = [...count.values()].sort((a, b) => b.n - a.n);
  const max = rows[0]?.n ?? 1;
  return (
    <div className="grid gap-2">
      <span className="text-xs font-medium text-muted-foreground">
        Burgemeesters per partij
      </span>
      <ul className="grid gap-1.5">
        {rows.map((r) => (
          <li key={r.party ?? "lokaal"} className="grid gap-0.5">
            <div className="flex justify-between text-sm">
              <span className="flex items-center gap-2">
                <PartyDot party={r.party} />
                {partyName(r.party)}
              </span>
              <span className="font-semibold tabular-nums">{r.n}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(r.n / max) * 100}%`,
                  background: partyColor(r.party),
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LocalMap() {
  const [view, setView] = useState<View>("mayor");
  const [hover, setHover] = useState<string | null>(null);
  const details = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const byId = useMemo(() => new Map(areas.map((a) => [a.id, a])), []);
  const focusId = hover ?? selected;
  const focus = focusId ? byId.get(focusId) : undefined;

  const searchable = useMemo(
    () =>
      shapes.municipalities.map((m) => ({
        nis: m.nis,
        name: m.name,
        nameFr: m.nameFr,
      })),
    [],
  );
  const onSearch = (value: string) => {
    setQuery(value);
    const v = value.trim().toLowerCase();
    const match = searchable.find(
      (m) => m.name.toLowerCase() === v || m.nameFr.toLowerCase() === v,
    );
    if (match) {
      setSelected(match.nis);
      revealBelowMap(details.current);
    }
  };

  // Legend for the current view.
  const legend = useMemo(() => {
    const count = new Map<string, { party: PartyId | null; n: number }>();
    for (const a of areas) {
      const m = a.data;
      if (!m) continue;
      const party =
        view === "mayor"
          ? m.mayor
            ? m.mayor.party
            : undefined
          : view === "largest"
            ? m.lists?.[0]
              ? m.lists[0].party
              : undefined
            : undefined;
      if (party === undefined) continue;
      const key = party ?? "lokaal";
      const c = count.get(key) ?? { party, n: 0 };
      c.n++;
      count.set(key, c);
    }
    return [...count.values()].sort((a, b) => b.n - a.n);
  }, [view]);

  const inParty = view.startsWith("in:") ? (view.slice(3) as PartyId) : null;
  const inCount = inParty
    ? Object.values(local).filter((m) => m.majorityParties?.includes(inParty))
        .length
    : 0;

  const idAt = (target: EventTarget) =>
    (target as Element).getAttribute?.("data-id");

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <Card>
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Kleur:</span>
              <select
                value={view}
                onChange={(e) => setView(e.target.value as View)}
                className="h-9 rounded-md border bg-background px-2 text-sm"
              >
                <option value="mayor">Partij van de burgemeester</option>
                <option value="largest">Grootste lijst</option>
                {governingParties.map(([p]) => (
                  <option key={p} value={`in:${p}`}>
                    Waar {partyName(p)} mee bestuurt
                  </option>
                ))}
              </select>
            </label>
            <label className="relative flex min-w-0 flex-1 items-center sm:max-w-64">
              <Search
                className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground"
                aria-hidden
              />
              <input
                type="search"
                list="gemeenten-2025"
                value={query}
                onChange={(e) => onSearch(e.target.value)}
                placeholder="Zoek gemeente…"
                aria-label="Zoek gemeente"
                className="h-9 w-full rounded-lg border bg-background pl-8 pr-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <datalist id="gemeenten-2025">
                {searchable.map((m) => (
                  <option key={m.nis} value={m.name} />
                ))}
              </datalist>
            </label>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4">
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: keyboard users pick a municipality with the search box */}
          <svg
            viewBox={`0 0 ${shapes.width} ${shapes.height}`}
            className="w-full touch-manipulation"
            role="img"
            aria-label="Kaart van België per gemeente, lokale verkiezingen 2024"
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
            <Shapes view={view} />
            <path
              d={shapes.constituencyBorders}
              fill="none"
              className="pointer-events-none stroke-foreground/55"
              strokeWidth={1.6}
            />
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

          {inParty ? (
            <p className="flex items-center gap-2 text-sm">
              <span
                className="size-3 rounded-sm"
                style={{ background: partyColor(inParty) }}
                aria-hidden
              />
              {partyName(inParty)} zit in de meerderheid in{" "}
              <strong className="tabular-nums">{inCount}</strong> van de 565
              gemeenten.
            </p>
          ) : (
            <div className="grid gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {view === "mayor"
                  ? "Partij van de burgemeester"
                  : "Grootste lijst per gemeente"}
              </span>
              <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                {legend.map((l) => (
                  <li
                    key={l.party ?? "lokaal"}
                    className="flex items-center gap-1.5"
                  >
                    <span
                      className="size-3 rounded-sm"
                      style={{ background: partyColor(l.party) }}
                      aria-hidden
                    />
                    {partyName(l.party)}
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {l.n}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Card ref={details} className="h-fit scroll-mt-4 lg:sticky lg:top-4">
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div className="grid gap-1">
              <CardTitle className="text-lg">
                {focus?.data ? focus.data.name : "Alle 565 gemeenten"}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {focus?.data
                  ? regionName[focus.data.region]
                  : `Gemeenteraadsverkiezingen van ${LOCAL_ELECTION_DATE}`}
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
          {focus?.data ? <Details m={focus.data} /> : <Summary />}
          {!focus && (
            <p className="text-xs text-muted-foreground">
              Beweeg over de kaart of klik op een gemeente.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
