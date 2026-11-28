import type { Metadata } from "next";
import { Compare } from "@/components/compare";
import { socialMetadata } from "@/lib/site";

const title = "Opslag of extra's? – Verloneur";
const description =
  "Je werkgever wil € 100 per maand extra aan je uitgeven. Wat levert dat jou netto op: een opslag, maaltijdcheques of ecocheques?";

export const metadata: Metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: "/vergelijk" }),
};

export default function VergelijkPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8">
      <header className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Opslag of extra&apos;s?
        </h1>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Stel dat je werkgever elke maand een bedrag extra aan je wil uitgeven.
          Wat komt er dan echt bij jou terecht?
        </p>
      </header>
      <Compare />
    </main>
  );
}
