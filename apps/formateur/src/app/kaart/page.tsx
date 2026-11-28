import type { Metadata } from "next";
import { BelgiumMap } from "@/components/belgium-map";
import { ELECTION_DATE } from "@/lib/elections";
import { socialMetadata } from "@/lib/site";

const title = "Kaart – Formateur";
const description = `Wie werd de grootste in jouw gemeente? De uitslag van ${ELECTION_DATE} per gemeente en kieskring, voor de Kamer en de drie parlementen.`;

export const metadata: Metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: "/kaart" }),
};

export default function MapPage() {
  return (
    <div className="grid gap-8">
      <div className="grid max-w-2xl gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          België op de kaart
        </h1>
        <p className="text-muted-foreground">
          De uitslag van {ELECTION_DATE} per gemeente en per kieskring. Kies een
          partij om te zien waar ze het sterkst staat.
        </p>
      </div>
      <BelgiumMap />
    </div>
  );
}
