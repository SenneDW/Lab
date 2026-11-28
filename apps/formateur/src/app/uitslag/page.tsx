import type { Metadata } from "next";
import { ResultsOverview } from "@/components/results-overview";
import { ELECTION_DATE } from "@/lib/elections";
import { socialMetadata } from "@/lib/site";

const title = "Uitslag – Formateur";
const description = `Stemmen, percentages en zetels van de verkiezingen van ${ELECTION_DATE}, voor de Kamer en het Vlaams, Waals en Brussels Parlement.`;

export const metadata: Metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: "/uitslag" }),
};

export default function ResultsPage() {
  return (
    <div className="grid gap-8">
      <div className="grid max-w-2xl gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          De uitslag
        </h1>
        <p className="text-muted-foreground">
          Stemmen, percentages en zetels van {ELECTION_DATE}, volgens de
          officiële cijfers van FOD Binnenlandse Zaken.
        </p>
      </div>
      <ResultsOverview />
    </div>
  );
}
