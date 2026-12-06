"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatEurRounded } from "@/lib/format";
import { bestMix, compareOptions, type Option } from "@/lib/salary/compare";
import { serializeInput } from "@/lib/salary/input";
import { RATES_2026 } from "@/lib/salary/rates-2026";
import { cn } from "@/lib/utils";
import { NumberField } from "./number-field";
import { Term } from "./term";
import { useSalaryInput } from "./use-salary-input";

const rates = RATES_2026;
const euro = formatEurRounded;

const household = {
  alleen: "alleen",
  tweeInkomens: "samen, twee inkomens",
  eenInkomen: "samen, één inkomen",
} as const;

function OptionCard({
  title,
  option,
  budget,
  best,
  children,
}: {
  title: React.ReactNode;
  option: Pick<Option, "net">;
  budget: number;
  best: boolean;
  children: React.ReactNode;
}) {
  const share = budget > 0 ? option.net / budget : 0;
  return (
    <Card className={cn(best && "ring-2 ring-primary")}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2 text-base font-semibold tracking-tight">
          {title}
          {best && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
              Meeste netto
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="grid gap-0.5">
          <span className="text-3xl font-semibold tracking-tight tabular-nums">
            {euro(option.net)}
          </span>
          <span className="text-sm text-muted-foreground">
            netto per maand voor jou
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${Math.min(100, share * 100)}%` }}
          />
        </div>
        <p className="text-sm text-muted-foreground text-pretty">{children}</p>
      </CardContent>
    </Card>
  );
}

export function Compare() {
  const [input] = useSalaryInput();
  const [budget, setBudget] = useState(100);
  const amount = Number.isFinite(budget) ? Math.max(0, budget) : 0;
  const [raise, meal, eco] = useMemo(
    () => compareOptions(input, rates, amount),
    [input, amount],
  );
  const mix = useMemo(() => bestMix(input, rates, amount), [input, amount]);
  const best = Math.max(raise.net, meal.net, eco.net, mix.net);
  const query = serializeInput(input).toString();

  return (
    <div className="grid gap-6">
      <Card>
        <CardContent className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end">
          <NumberField
            label="Wat je werkgever extra uitgeeft, per maand"
            value={budget}
            onChange={setBudget}
            min={25}
            max={500}
            step={25}
            unit="€"
            hint="Alles inbegrepen: ook de bijdragen die je werkgever zelf betaalt."
          />
          <div className="grid gap-1 rounded-lg bg-muted/60 px-3 py-2 text-sm">
            <span>
              Voor <strong className="tabular-nums">{euro(input.gross)}</strong>{" "}
              bruto, {input.status}, {household[input.household]}
              {input.children > 0 &&
                `, ${input.children} ${input.children === 1 ? "kind" : "kinderen"}`}
              .
            </span>
            <Link
              href={`/${query ? `?${query}` : ""}`}
              className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline"
            >
              Pas je loon aan <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OptionCard
          title="Opslag"
          option={raise}
          budget={amount}
          best={raise.net === best}
        >
          Dat is {euro(raise.grossRaise ?? 0)} bruto. Je werkgever betaalt er
          RSZ bovenop, jij betaalt RSZ en belastingen.
        </OptionCard>
        <OptionCard
          title={<Term id="maaltijdcheques" cap />}
          option={meal}
          budget={amount}
          best={meal.net === best && meal.net > 0}
        >
          {input.mealVoucherDays > 0
            ? "Je krijgt al maaltijdcheques; we rekenen met het maximum van € 10, dus hier kan niets meer bij."
            : `${meal.vouchers} cheques van € 10 per maand, waarvan je zelf € 1,09 betaalt.${meal.capped ? " Meer dan één per gewerkte dag kan niet." : ""}`}
        </OptionCard>
        <OptionCard
          title={<Term id="ecocheques" cap />}
          option={eco}
          budget={amount}
          best={eco.net === best && eco.net > 0}
        >
          Belastingvrij, maar maximaal € 250 per jaar
          {eco.capped ? `: zo'n ${euro(eco.net)} per maand.` : "."}
        </OptionCard>
        <OptionCard
          title="De slimste mix"
          option={mix}
          budget={amount}
          best={mix.net === best}
        >
          Eerst de cheques tot het maximum
          {mix.grossRaise > 0
            ? `, de rest (${euro(mix.grossRaise)} bruto) als opslag.`
            : "."}
        </OptionCard>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold tracking-tight">
            Goed om te weten
          </CardTitle>
          <CardDescription>
            Voor je het vraagt op je loongesprek.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid max-w-2xl gap-3 text-sm text-pretty">
          <p>
            <strong>Cheques komen bovenop je loon.</strong> Je werkgever mag een
            deel van je brutoloon niet zomaar omzetten in cheques. Het gaat dus
            om extra&apos;s, bovenop wat je nu krijgt.
          </p>
          <p>
            <strong>Er is een akkoord nodig.</strong> Maaltijdcheques vragen een
            cao of een individuele overeenkomst, en er gelden voorwaarden: één
            per gewerkte dag, elektronisch, binnen de maximumbedragen.
          </p>
          <p>
            <strong>Een opslag telt mee voor later.</strong> Brutoloon bouwt
            pensioen op en telt mee voor je vakantiegeld, eindejaarspremie en
            uitkeringen bij ziekte of werkloosheid. Cheques doen dat niet.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
