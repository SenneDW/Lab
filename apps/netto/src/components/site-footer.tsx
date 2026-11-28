import { LogoMark } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 text-sm sm:px-6 md:grid-cols-[1.2fr_2fr]">
        <div className="grid h-fit gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <LogoMark className="size-7" />
            Netto
          </div>
          <p className="text-xs text-muted-foreground">
            Een berekening, geen loonfiche. Je werkgever of sociaal secretariaat
            berekent je echte loon; je uiteindelijke belasting volgt uit je
            belastingaangifte.
          </p>
          <p className="text-xs text-muted-foreground">
            Deel van het{" "}
            <a
              href="https://lab.sennedewever.be"
              className="text-primary underline-offset-2 hover:underline"
            >
              Lab
            </a>
            , gratis webapps zonder account.
          </p>
        </div>
      </div>
    </footer>
  );
}
