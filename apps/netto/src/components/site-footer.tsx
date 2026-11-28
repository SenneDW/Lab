import { RATES_2026, SOURCES } from "@/lib/salary/rates-2026";
import { LogoMark } from "./logo";

const sources: { label: string; href: string; note: string }[] = [
  {
    label: "RSZ en werkbonus",
    href: SOURCES.workBonus,
    note: "RSZ, administratieve instructies (vanaf 1 september 2026)",
  },
  {
    label: "Bedrijfsvoorheffing",
    href: SOURCES.withholding,
    note: "FOD Financiën, sleutelformule 2026",
  },
  {
    label: "Wijziging 1 november 2026",
    href: SOURCES.withholdingNovember,
    note: "KB van 27 september 2026, Belgisch Staatsblad",
  },
  {
    label: "Bijzondere bijdrage",
    href: SOURCES.bbsz,
    note: "RSZ, administratieve instructies",
  },
  {
    label: "Vakantiegeld en eindejaarspremie",
    href: SOURCES.exceptional,
    note: "Securex, schalen uitzonderlijke vergoedingen",
  },
  {
    label: "Maaltijd- en ecocheques",
    href: SOURCES.mealVouchers,
    note: "Securex en FOD Werkgelegenheid",
  },
];

const link = "text-primary underline-offset-2 hover:underline";

export function SiteFooter() {
  return (
    // Leave room under the footer for the fixed net bar on phones (home page only).
    <footer className="mt-auto border-t bg-card [body:has(#netto-bar)_&]:pb-20 lg:[body:has(#netto-bar)_&]:pb-0">
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 text-sm sm:px-6 md:grid-cols-[1.2fr_2fr]">
        <div className="grid h-fit gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <LogoMark className="size-7" />
            Netto
          </div>
          <p className="text-xs text-muted-foreground text-pretty">
            Een berekening, geen loonfiche of advies. Je werkgever of sociaal
            secretariaat berekent je echte loon, en je uiteindelijke belasting
            volgt uit je aangifte. Netto rekent voor een voltijdse werknemer in
            de privésector, met de {RATES_2026.label}. Werkgeverskost is een
            schatting.
          </p>
          <p className="text-xs text-muted-foreground">
            Deel van het{" "}
            <a href="https://lab.sennedewever.be" className={link}>
              Lab
            </a>
            , gratis webapps zonder account. Ontdek ook{" "}
            <a href="https://formateur.sennedewever.be" className={link}>
              Formateur
            </a>{" "}
            en{" "}
            <a href="https://hypotheur.sennedewever.be" className={link}>
              Hypotheur
            </a>
            .
          </p>
        </div>

        <div className="grid h-fit gap-2 text-xs">
          <h2 className="font-semibold">Bronnen</h2>
          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {sources.map((s) => (
              <li key={s.label} className="grid gap-0.5">
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className={link}
                >
                  {s.label}
                </a>
                <span className="text-muted-foreground">{s.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
