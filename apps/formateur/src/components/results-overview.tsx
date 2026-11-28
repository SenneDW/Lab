"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type ParliamentId, parliaments } from "@/lib/elections";
import {
  formatNumber,
  formatPct,
  partyInfo,
  pct,
  results,
} from "@/lib/results";
import { ParliamentTabs } from "./parliament-tabs";
import { ResultBars } from "./result-bars";
import { Term } from "./term";

function Stat({
  label,
  value,
  sub,
}: {
  label: React.ReactNode;
  value: string;
  sub?: string;
}) {
  return (
    <div className="grid gap-0.5 rounded-xl bg-muted/60 p-4">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </dd>
      {sub && <dd className="text-xs text-muted-foreground">{sub}</dd>}
    </div>
  );
}

/** Seats as a row of small blocks in party colors. */
function SeatStrip({ lists }: { lists: { p: string; seats: number }[] }) {
  return (
    <div className="flex flex-wrap gap-0.5">
      {lists
        .filter((l) => l.seats > 0)
        .flatMap((l) =>
          Array.from({ length: l.seats }, (_, i) => (
            <span
              key={`${l.p}-${i}`}
              className="size-2.5 rounded-[3px]"
              style={{ background: partyInfo(l.p).color }}
              title={partyInfo(l.p).name}
            />
          )),
        )}
    </div>
  );
}

export function ResultsOverview() {
  const [parliament, setParliament] = useState<ParliamentId>("kamer");
  const r = results[parliament];
  const p = parliaments[parliament];
  const cast = r.valid + r.blank;
  const withSeats = r.lists.filter((l) => l.seats > 0);

  return (
    <div className="grid gap-6">
      <ParliamentTabs value={parliament} onChange={setParliament} />

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {r.eligible > 0 && (
          <Stat
            label={<Term id="kiesgerechtigde">Kiesgerechtigden</Term>}
            value={formatNumber(r.eligible)}
          />
        )}
        {r.eligible > 0 && (
          <Stat
            label={<Term id="opkomst" cap />}
            value={formatPct(pct(cast, r.eligible))}
            sub={`${formatNumber(cast)} uitgebrachte stemmen`}
          />
        )}
        <Stat
          label={<Term id="geldigeStemmen" cap />}
          value={formatNumber(r.valid)}
        />
        <Stat
          label={<Term id="blanco" cap />}
          value={formatNumber(r.blank)}
          sub={`${formatPct(pct(r.blank, cast))} van de uitgebrachte stemmen`}
        />
      </dl>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Stemmen per partij</CardTitle>
            <p className="text-sm text-muted-foreground">
              Aandeel van de geldige stemmen voor het {p.name}.
            </p>
          </CardHeader>
          <CardContent>
            <ResultBars lists={r.lists} valid={r.valid} showSeats limit={14} />
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-lg">Stemmen tegenover zetels</CardTitle>
            <p className="text-sm text-muted-foreground">
              Door de <Term id="kiesdrempel" /> van 5% en de verdeling per{" "}
              <Term id="kieskring" /> met <Term id="dhondt" /> krijgt niet elke
              partij evenveel zetels als stemmen.
            </p>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="pb-2 font-medium">Partij</th>
                  <th className="pb-2 text-right font-medium">Stemmen</th>
                  <th className="pb-2 text-right font-medium">Zetels</th>
                  <th className="pb-2 text-right font-medium">Verschil</th>
                </tr>
              </thead>
              <tbody>
                {withSeats.map((l) => {
                  const votes = pct(l.votes, r.valid);
                  const seats = pct(l.seats, p.total);
                  const diff = seats - votes;
                  return (
                    <tr key={l.p} className="border-t">
                      <td className="py-1.5">
                        <span className="flex items-center gap-2">
                          <span
                            className="size-2.5 rounded-full"
                            style={{ background: partyInfo(l.p).color }}
                            aria-hidden
                          />
                          {partyInfo(l.p).name}
                        </span>
                      </td>
                      <td className="py-1.5 text-right tabular-nums">
                        {formatPct(votes)}
                      </td>
                      <td className="py-1.5 text-right tabular-nums">
                        {formatPct(seats)}
                      </td>
                      <td
                        className={`py-1.5 text-right tabular-nums ${diff >= 0 ? "text-primary" : "text-muted-foreground"}`}
                      >
                        {diff >= 0 ? "+" : "−"}
                        {formatPct(Math.abs(diff)).replace("%", "")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {r.constituencies.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Per kieskring</CardTitle>
            <p className="text-sm text-muted-foreground">
              De zetels worden per kieskring verdeeld. Elk blokje is een zetel.
            </p>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {r.constituencies.map((c) => {
                const seats = c.lists.reduce((s, l) => s + l.seats, 0);
                return (
                  <li key={c.name} className="grid gap-2 rounded-lg border p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium">{c.name}</span>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {seats} {seats === 1 ? "zetel" : "zetels"}
                      </span>
                    </div>
                    <SeatStrip lists={c.lists} />
                    <ul className="grid gap-0.5 text-xs">
                      {c.lists.slice(0, 3).map((l) => (
                        <li key={l.p} className="flex justify-between gap-2">
                          <span className="flex items-center gap-1.5">
                            <span
                              className="size-2 rounded-full"
                              style={{ background: partyInfo(l.p).color }}
                              aria-hidden
                            />
                            {partyInfo(l.p).name}
                          </span>
                          <span className="tabular-nums text-muted-foreground">
                            {formatPct(pct(l.votes, c.valid))}
                            {l.seats > 0 && ` · ${l.seats}`}
                          </span>
                        </li>
                      ))}
                    </ul>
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
