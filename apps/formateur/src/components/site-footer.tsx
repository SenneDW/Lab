import { labUrl } from "@lab/shared/lab-urls";
import { ELECTION_DATE } from "@/lib/elections";
import { LogoMark } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 text-xs text-muted-foreground sm:px-6 md:grid-cols-[1.2fr_2fr]">
        <div className="grid h-fit gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <LogoMark className="size-7" />
            Formateur
          </div>
          <p>
            Deel van het{" "}
            <a
              href={labUrl("lab")}
              className="text-primary underline-offset-2 hover:underline"
            >
              Lab
            </a>
            , gratis webapps zonder account. Ontdek ook{" "}
            <a
              href={labUrl("hypotheur")}
              className="text-primary underline-offset-2 hover:underline"
            >
              Hypotheur
            </a>
            .
          </p>
        </div>
        <p>
          Stemmen en zetels van de verkiezingen van {ELECTION_DATE}, volgens de
          officiële resultaten van FOD Binnenlandse Zaken (
          <a
            href="https://resultatselection.belgium.be"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline-offset-2 hover:underline"
          >
            resultatselection.belgium.be
          </a>
          ). Kaart: Statbel, via bmesuere/belgium-topojson (CC0). Een
          meerderheid is meer dan de helft van de zetels. In het Brussels
          Parlement moet een regering ook een meerderheid hebben in de
          Franstalige én de Nederlandstalige taalgroep. Formateur is een
          rekenhulp, geen voorspelling. Bezoeken worden anoniem geteld, zonder
          cookies (Umami).
        </p>
      </div>
    </footer>
  );
}
