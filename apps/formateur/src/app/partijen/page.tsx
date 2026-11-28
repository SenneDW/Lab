import type { Metadata } from "next";
import { PartyOverview } from "@/components/party-overview";
import { ELECTION_DATE } from "@/lib/elections";
import { socialMetadata } from "@/lib/site";

const title = "Partijen – Formateur";
const description =
  "Alle partijen in de Kamer en het Vlaams, Waals en Brussels Parlement: waar ze staan, wie ze leidt, waar ze om bekend zijn en of ze in de regering zitten.";

export const metadata: Metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: "/partijen" }),
};

export default function PartiesPage() {
  return (
    <div className="grid gap-8">
      <div className="grid max-w-2xl gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">De partijen</h1>
        <p className="text-pretty text-muted-foreground">
          Elke partij met zetels na {ELECTION_DATE}: waar ze staat, wie ze leidt
          en waar ze om bekend is. De plaats op de assen is een ruwe schatting,
          geen meting.
        </p>
      </div>
      <PartyOverview />
    </div>
  );
}
