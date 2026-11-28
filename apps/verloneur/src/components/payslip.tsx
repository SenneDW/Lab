"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatEur, formatPercent } from "@/lib/format";
import type { GlossaryKey } from "@/lib/glossary";
import type { MonthlyResult } from "@/lib/salary/net";
import { cn } from "@/lib/utils";
import { Term } from "./term";

type Row = {
  term?: GlossaryKey;
  label: string;
  amount: number;
  note?: string;
  kind?: "total" | "plus" | "minus" | "subtotal";
};

/** The payslip from gross to net, line by line, with a bar showing where it goes. */
export function Payslip({
  m,
  arbeider,
}: {
  m: MonthlyResult;
  arbeider: boolean;
}) {
  const rows: Row[] = [
    { term: "bruto", label: "Brutoloon", amount: m.gross, kind: "subtotal" },
    {
      term: "rsz",
      label: "RSZ",
      amount: -m.rszContribution,
      note: arbeider ? "13,07 % op 108 % van je loon" : "13,07 % van je loon",
      kind: "minus",
    },
  ];
  if (m.workBonus > 0)
    rows.push({
      term: "werkbonus",
      label: "Werkbonus",
      amount: m.workBonus,
      note: "korting op je RSZ voor lagere lonen",
      kind: "plus",
    });
  rows.push({
    term: "belastbaar",
    label: "Belastbaar loon",
    amount: m.taxable,
    kind: "subtotal",
  });
  if (m.companyCar > 0)
    rows.push({
      term: "bedrijfswagen",
      label: "Voordeel bedrijfswagen",
      amount: m.companyCar,
      note: "telt mee voor je belasting",
      kind: "plus",
    });
  rows.push({
    term: "bedrijfsvoorheffing",
    label: "Bedrijfsvoorheffing",
    amount: -m.withholdingBeforeBonus,
    note: "voorschot op je belastingen",
    kind: "minus",
  });
  if (m.fiscalWorkBonus > 0)
    rows.push({
      term: "fiscaleWerkbonus",
      label: "Fiscale werkbonus",
      amount: m.fiscalWorkBonus,
      note: "belastingvermindering",
      kind: "plus",
    });
  rows.push({
    term: "bbsz",
    label: "Bijzondere bijdrage",
    amount: -m.bbsz,
    kind: "minus",
  });
  if (m.mealVoucherOwn > 0)
    rows.push({
      term: "maaltijdcheques",
      label: "Eigen deel maaltijdcheques",
      amount: -m.mealVoucherOwn,
      kind: "minus",
    });
  if (m.companyCar > 0)
    rows.push({
      term: "bedrijfswagen",
      label: "Voordeel bedrijfswagen",
      amount: -m.companyCar,
      note: "je krijgt de wagen, geen geld",
      kind: "minus",
    });
  if (m.allowances > 0)
    rows.push(
      {
        term: "netto",
        label: "Nettoloon",
        amount: m.salaryNet,
        kind: "subtotal",
      },
      {
        term: "onkostenvergoeding",
        label: "Onkostenvergoedingen",
        amount: m.allowances,
        note: "belastingvrij",
        kind: "plus",
      },
    );
  rows.push({
    term: "netto",
    label: m.allowances > 0 ? "Op je rekening" : "Nettoloon",
    amount: m.net,
    kind: "total",
  });

  const gross = m.gross || 1;
  const segments = [
    { label: "Netto", value: m.salaryNet, className: "bg-primary" },
    { label: "RSZ", value: m.rsz, className: "bg-chart-2" },
    {
      label: "Belastingen",
      value: m.withholding + m.bbsz,
      className: "bg-chart-4",
    },
    {
      label: "Maaltijdcheques",
      value: m.mealVoucherOwn,
      className: "bg-chart-5",
    },
  ].filter((s) => s.value > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold tracking-tight">
          Je loonstrook, uitgelegd
        </CardTitle>
        <CardDescription>
          Per maand. Beweeg over een woord voor uitleg.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid gap-2">
          <div
            className="flex h-4 w-full overflow-hidden rounded-full bg-muted"
            aria-hidden
          >
            {segments.map((s) => (
              <div
                key={s.label}
                className={cn(
                  "h-full transition-[width] duration-500 motion-reduce:transition-none",
                  s.className,
                )}
                style={{ width: `${(s.value / gross) * 100}%` }}
              />
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {segments.map((s) => (
              <li key={s.label} className="flex items-center gap-1.5">
                <span
                  className={cn("size-2.5 rounded-[3px]", s.className)}
                  aria-hidden
                />
                {s.label} {formatPercent(s.value / gross, 0)}
              </li>
            ))}
          </ul>
        </div>

        <dl className="grid text-sm">
          {rows.map((row) => (
            <div
              // The car appears twice (added, then taken off): sign keeps keys unique.
              key={`${row.label}${row.kind === "minus" ? "-" : ""}`}
              className={cn(
                "flex items-baseline gap-3 py-2",
                row.kind === "subtotal" &&
                  "border-t first:border-t-0 font-medium",
                row.kind === "total" &&
                  "mt-1 border-t-2 border-foreground/20 pt-3 text-base font-semibold",
              )}
            >
              <dt className="min-w-0 flex-1">
                {row.term ? (
                  <Term id={row.term} cap>
                    {row.label}
                  </Term>
                ) : (
                  row.label
                )}
                {row.note && (
                  <span className="block text-xs font-normal text-muted-foreground sm:ml-2 sm:inline">
                    {row.note}
                  </span>
                )}
              </dt>
              <dd
                className={cn(
                  "shrink-0 tabular-nums",
                  row.kind === "plus" && "text-primary",
                  row.kind === "minus" && "text-muted-foreground",
                )}
              >
                {row.kind === "plus" ? "+ " : row.kind === "minus" ? "− " : ""}
                {formatEur(Math.abs(row.amount))}
              </dd>
            </div>
          ))}
        </dl>
        {m.mealVoucherValue > 0 && (
          <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm">
            Daarbovenop:{" "}
            <strong className="tabular-nums">
              {formatEur(m.mealVoucherValue)}
            </strong>{" "}
            aan maaltijdcheques om eten mee te kopen.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
