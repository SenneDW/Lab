import type { Metadata } from "next";
import { LocalMap } from "@/components/local-map";
import { LOCAL_ELECTION_DATE } from "@/lib/local";
import { socialMetadata } from "@/lib/site";

const title = "Lokaal – Formateur";
const description = `Wie is burgemeester en wie bestuurt jouw gemeente? De gemeenteraadsverkiezingen van ${LOCAL_ELECTION_DATE}, met de meerderheid in alle 565 gemeenten.`;

export const metadata: Metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: "/lokaal" }),
};

export default function LocalPage() {
  return (
    <div className="grid gap-8">
      <div className="grid max-w-2xl gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Jouw gemeente
        </h1>
        <p className="text-muted-foreground">
          Wie werd burgemeester na de gemeenteraadsverkiezingen van{" "}
          {LOCAL_ELECTION_DATE}, en welke lijsten vormen de meerderheid? Klik op
          een gemeente voor de zetels en de stemmen.
        </p>
      </div>
      <LocalMap />
      <p className="max-w-3xl text-xs text-muted-foreground">
        Bronnen: uitslagen van Vlaanderen Kiest (Agentschap Binnenlands
        Bestuur), elections.brussels en elections2024.wallonie.be (SPW);
        burgemeesters en meerderheden uit Lokaal Mandatenbeheer (Vlaanderen), de
        Union des Villes et Communes de Wallonie via ODWB (CC BY-NC 4.0) en
        Wikipedia (Brussel). De meerderheid staat zoals de bron haar noemt; in
        een paar gemeenten heet een fractie anders dan de lijst waarmee ze
        opkwam.
      </p>
    </div>
  );
}
