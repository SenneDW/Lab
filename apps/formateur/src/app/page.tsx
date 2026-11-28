import { CoalitionBuilder } from "@/components/coalition-builder";
import { ELECTION_DATE } from "@/lib/elections";

export default function Home() {
  return (
    <div className="grid gap-8">
      <div className="grid max-w-2xl gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Speel zelf formateur
        </h1>
        <p className="text-muted-foreground">
          Op {ELECTION_DATE} koos België een nieuwe Kamer en nieuwe parlementen.
          Kies partijen en ontdek welke coalities een meerderheid halen: de
          helft plus één.
        </p>
      </div>
      <CoalitionBuilder />
    </div>
  );
}
