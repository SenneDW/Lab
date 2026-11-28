import type { Metadata } from "next";
import { Calculator } from "@/components/calculator";
import { Disclaimer } from "@/components/disclaimer";
import { socialMetadata } from "@/lib/site";

const title = "Je loonstrook, uitgelegd – Verloneur";
const description =
  "Van bruto naar netto, regel per regel: RSZ, werkbonus, bedrijfsvoorheffing en bijzondere bijdrage, per maand en per jaar.";

export const metadata: Metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: "/loonstrook" }),
};

export default function LoonstrookPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8">
      <header className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Wat hou ik over van mijn loon?
        </h1>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Vul je brutoloon in en zie wat er netto op je rekening komt en waar de
          rest naartoe gaat.
        </p>
      </header>
      <Disclaimer />
      <Calculator />
    </main>
  );
}
