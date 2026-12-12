"use client";

import { useEffect, useState } from "react";
import {
  type ParliamentId,
  parliamentOrder,
  parliaments,
  type Seat,
} from "@/lib/elections";
import { governments } from "@/lib/governments";
import { ParliamentTabs } from "./parliament-tabs";
import { PartyCard } from "./party-card";
import { Term } from "./term";

const fromHash = (): ParliamentId | null => {
  const id = window.location.hash.slice(1);
  return parliamentOrder.includes(id as ParliamentId)
    ? (id as ParliamentId)
    : null;
};

function CardGrid({
  seats,
  groups,
}: {
  seats: Seat[];
  groups?: Record<string, { name: string }>;
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {seats.map((s) => (
        <li
          key={`${s.party}-${s.group ?? ""}`}
          className="grid content-start gap-1.5"
        >
          {groups && s.group && (
            <span className="text-xs text-muted-foreground">
              {groups[s.group].name}
            </span>
          )}
          <PartyCard id={s.party} seats={s.seats} />
        </li>
      ))}
    </ul>
  );
}

/** Every party with seats in one parliament, split into government and opposition. */
export function PartyOverview() {
  const [active, setActive] = useState<ParliamentId>("kamer");

  useEffect(() => {
    const id = fromHash();
    if (id) setActive(id);
  }, []);

  const choose = (id: ParliamentId) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  };

  const parliament = parliaments[active];
  const government = governments[active];
  const inGovernment = new Set(government?.members.map((m) => m.party));
  const sorted = [...parliament.results].sort((a, b) => b.seats - a.seats);
  const majority = sorted.filter((s) => inGovernment.has(s.party));
  const opposition = sorted.filter((s) => !inGovernment.has(s.party));
  const governmentSeats = majority.reduce((n, s) => n + s.seats, 0);

  return (
    <div className="grid gap-8">
      <ParliamentTabs value={active} onChange={choose} />

      <section className="grid gap-4" aria-labelledby="in-government">
        <div className="grid gap-1">
          <h2
            id="in-government"
            className="text-xl font-semibold tracking-tight"
          >
            In de regering
          </h2>
          <p className="text-sm text-pretty text-muted-foreground">
            {government && `${government.name}, sinds ${government.since}. `}
            Samen {governmentSeats} van de {parliament.total} zetels.
          </p>
        </div>
        <CardGrid seats={majority} groups={parliament.groups} />
      </section>

      <section className="grid gap-4" aria-labelledby="in-opposition">
        <div className="grid gap-1">
          <h2
            id="in-opposition"
            className="text-xl font-semibold tracking-tight"
          >
            In de <Term id="oppositie">oppositie</Term>
          </h2>
          <p className="text-sm text-pretty text-muted-foreground">
            {opposition.length} partijen met samen{" "}
            {parliament.total - governmentSeats} zetels.
          </p>
        </div>
        <CardGrid seats={opposition} groups={parliament.groups} />
      </section>
    </div>
  );
}
