import { Info } from "lucide-react";

/**
 * Says plainly that the numbers are an estimate and can be wrong, right where
 * someone could take them for their real pay.
 */
export function Disclaimer() {
  return (
    <aside
      aria-label="Let op"
      className="flex items-start gap-3 rounded-xl border bg-muted/60 p-4 text-sm text-pretty"
    >
      <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <div className="grid gap-1">
        <p className="font-medium">Een schatting, geen loonberekening</p>
        <p className="text-muted-foreground">
          Verloneur rekent met de officiële regels van 2026, maar de bedragen
          kunnen fout zijn of afwijken van je loonstrook. De app kent niet alles
          van je situatie, zoals een groepsverzekering, een onvolledige maand of
          afspraken in je sector. Je werkgever of sociaal secretariaat berekent
          je echte loon, en je uiteindelijke belasting volgt uit je aangifte.
          Gebruik de cijfers als hulp, niet als advies.
        </p>
      </div>
    </aside>
  );
}
