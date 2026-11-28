"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatEurRounded, formatPercent } from "@/lib/format";
import type { YearlyResult } from "@/lib/salary/net";
import { Term } from "./term";

export function YearlyCard({ y }: { y: YearlyResult }) {
  const rows: {
    key: string;
    label: React.ReactNode;
    amount: number;
    note?: string;
  }[] = [
    {
      key: "loon",
      label:
        y.allowances > 0
          ? "12 maanden nettoloon en onkostenvergoedingen"
          : "12 maanden nettoloon",
      amount: y.salaries,
    },
  ];
  if (y.holidayPay)
    rows.push({
      key: "vakantiegeld",
      label: <Term id="vakantiegeld" cap />,
      amount: y.holidayPay.net,
      note: `${formatPercent(y.holidayPay.rate, 2)} voorheffing`,
    });
  rows.push({
    key: "eindejaarspremie",
    label: <Term id="eindejaarspremie" cap />,
    amount: y.yearEndBonus.net,
    note: `${formatPercent(y.yearEndBonus.rate, 2)} voorheffing`,
  });
  if (y.mealVouchers > 0)
    rows.push({
      key: "maaltijdcheques",
      label: <Term id="maaltijdcheques" cap />,
      amount: y.mealVouchers,
    });
  if (y.ecoVouchers > 0)
    rows.push({
      key: "ecocheques",
      label: <Term id="ecocheques" cap />,
      amount: y.ecoVouchers,
    });

  const share = y.employerCost > 0 ? y.total / y.employerCost : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold tracking-tight">
          Per jaar
        </CardTitle>
        <CardDescription className="text-pretty">
          Met vakantiegeld en een dertiende maand, als je sector of contract die
          voorziet.
          {!y.holidayPay &&
            " Als arbeider krijg je je vakantiegeld van een vakantiefonds; dat zit hier niet in."}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <dl className="grid text-sm">
          {rows.map((row) => (
            <div key={row.key} className="flex items-baseline gap-3 py-2">
              <dt className="min-w-0 flex-1">
                {row.label}
                {row.note && (
                  <span className="block text-xs text-muted-foreground sm:ml-2 sm:inline">
                    {row.note}
                  </span>
                )}
              </dt>
              <dd className="shrink-0 tabular-nums">
                {formatEurRounded(row.amount)}
              </dd>
            </div>
          ))}
          <div className="mt-1 flex items-baseline gap-3 border-t-2 border-foreground/20 pt-3 text-base font-semibold">
            <dt className="flex-1">Samen</dt>
            <dd className="tabular-nums">{formatEurRounded(y.total)}</dd>
          </div>
        </dl>
        <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm text-pretty">
          Je kost je werkgever ongeveer{" "}
          <strong className="tabular-nums">
            {formatEurRounded(y.employerCost)}
          </strong>{" "}
          per jaar (je <Term id="loonkost" />
          {y.companyCar && ", zonder de bedrijfswagen zelf"}). Van elke € 100
          die je werkgever aan je uitgeeft, krijg je er{" "}
          <strong className="tabular-nums">{Math.round(share * 100)}</strong>{" "}
          zelf.
        </p>
      </CardContent>
    </Card>
  );
}
