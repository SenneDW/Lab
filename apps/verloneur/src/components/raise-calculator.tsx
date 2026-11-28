"use client";

import { ArrowRight, Receipt } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatEurRounded, formatPercent } from "@/lib/format";
import { compareOptions } from "@/lib/salary/compare";
import { type RaiseMode, serializeInput } from "@/lib/salary/input";
import { monthly, raiseEffect } from "@/lib/salary/net";
import { convertRaise, raiseReport } from "@/lib/salary/raise";
import { RATES_2026 } from "@/lib/salary/rates-2026";
import { cn } from "@/lib/utils";
import { ShareButton } from "./calculator";
import { Disclaimer } from "./disclaimer";
import { NumberField } from "./number-field";
import { PayslipUpload } from "./payslip-upload";
import { RaiseCurve } from "./raise-curve";
import { SalaryForm } from "./salary-form";
import { Segmented } from "./segmented";
import { Term } from "./term";
import { useSalaryInput } from "./use-salary-input";

const rates = RATES_2026;
const euro = formatEurRounded;

/** "Wat levert mijn opslag op?", starting from your current salary. */
export function RaiseCalculator() {
  const [input, update] = useSalaryInput();
  const report = useMemo(() => raiseReport(input, rates), [input]);
  const current = useMemo(() => monthly(input, rates), [input]);
  const ok = [report.kept, report.netBefore, report.keptPerYear].every(
    Number.isFinite,
  );
  const pct = input.raiseMode === "pct";

  // The last value entered in each mode. Switching back without changing
  // anything returns exactly what you typed (€ 150, not € 151 after rounding).
  const lastValue = useRef<Record<RaiseMode, number | null>>({
    eur: null,
    pct: null,
  });
  const switchMode = (to: RaiseMode) => {
    if (to === input.raiseMode) return;
    lastValue.current[input.raiseMode] = input.raise;
    const remembered = lastValue.current[to];
    // Only if the current value is still the conversion of the remembered one.
    const unchanged =
      remembered !== null &&
      convertRaise(
        { ...input, raiseMode: to, raise: remembered },
        input.raiseMode,
      ) === input.raise;
    update({
      raiseMode: to,
      raise: unchanged ? remembered : convertRaise(input, to),
    });
  };
  const query = serializeInput(input).toString();

  // Phones: show a small result bar once the big result has scrolled away.
  const [resultVisible, setResultVisible] = useState(true);
  useEffect(() => {
    const card = document.getElementById("opslag-resultaat");
    if (!card) return;
    const observer = new IntersectionObserver(([entry]) =>
      setResultVisible(entry.isIntersecting),
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  // Where the gross raise goes, largest first.
  const parts = [
    { label: "Voor jou", value: report.kept, className: "bg-primary" },
    { label: "RSZ", value: report.rsz, className: "bg-chart-2" },
    {
      label: "Bedrijfsvoorheffing",
      value: report.withholding,
      className: "bg-chart-4",
    },
    {
      label: "Bijzondere bijdrage",
      value: report.bbsz,
      className: "bg-chart-5",
    },
  ].filter((p) => p.value > 0.004);
  const total = report.grossRaise || 1;

  // The same money as meal vouchers, for someone who doesn't get them yet:
  // nearly all of it reaches you (only € 1,09 per voucher is your own share).
  const vouchers = useMemo(() => {
    if (input.mealVoucherDays > 0 || report.grossRaise <= 0) return null;
    const budget = report.grossRaise * (1 + rates.employer[input.status]);
    const [, meal] = compareOptions(input, rates, budget);
    if (!meal.vouchers) return null;
    const rest = budget - meal.cost;
    const restGross = rest / (1 + rates.employer[input.status]);
    const restNet =
      restGross > 0.5 ? raiseEffect(input, rates, restGross).kept : 0;
    return {
      budget,
      count: meal.vouchers,
      restGross,
      net: meal.net + restNet,
    };
  }, [input, report.grossRaise]);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      {/* Phones: raise, then the result, then your salary. Large screens: two columns. */}
      <div className="grid gap-4 lg:col-start-1 lg:row-start-1">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold tracking-tight">
              Je opslag
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Segmented
              label="Hoe krijg je hem?"
              value={input.raiseMode}
              options={[
                { value: "eur", label: "Bedrag per maand" },
                { value: "pct", label: "Percentage" },
              ]}
              onChange={switchMode}
            />
            <NumberField
              label={pct ? "Opslag in procent" : "Opslag bruto per maand"}
              value={input.raise}
              onChange={(raise) =>
                update({ raise: Number.isFinite(raise) ? raise : 0 })
              }
              min={0}
              max={pct ? 10 : 1000}
              step={pct ? 0.5 : 25}
              decimals={pct ? 2 : 0}
              unit={pct ? "%" : "€"}
              hint={
                pct
                  ? `Dat is ${euro(report.grossRaise)} bruto per maand op je huidige ${euro(input.gross)}.`
                  : "Bruto, zoals je werkgever hem voorstelt."
              }
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid min-w-0 gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <Card
          id="opslag-resultaat"
          className="scroll-mt-6 bg-primary text-primary-foreground ring-0"
        >
          <CardContent className="grid gap-4">
            {ok && report.grossRaise > 0 ? (
              <>
                <p className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                  Van {euro(report.grossRaise)} bruto opslag hou je{" "}
                  <span className="tabular-nums">{euro(report.kept)}</span>{" "}
                  netto over.
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="grid content-start gap-0.5 rounded-lg bg-primary-foreground/10 p-3">
                    <span className="text-sm opacity-85">Bruto per maand</span>
                    <span className="text-lg font-semibold tabular-nums">
                      {euro(report.grossBefore)} → {euro(report.grossAfter)}
                    </span>
                    <span className="text-sm tabular-nums opacity-85">
                      + {euro(report.grossRaise)}
                    </span>
                  </div>
                  <div className="grid content-start gap-0.5 rounded-lg bg-primary-foreground/10 p-3">
                    <span className="text-sm opacity-85">Netto per maand</span>
                    <span className="text-lg font-semibold tabular-nums">
                      {euro(report.netBefore)} → {euro(report.netAfter)}
                    </span>
                    <span className="text-sm tabular-nums opacity-85">
                      + {euro(report.kept)} · {formatPercent(report.share, 0)}{" "}
                      van je opslag
                    </span>
                  </div>
                  <div className="grid content-start gap-0.5 rounded-lg bg-primary-foreground/10 p-3">
                    <span className="text-sm opacity-85">Extra per jaar</span>
                    <span className="text-lg font-semibold tabular-nums">
                      + {euro(report.grossPerYear)} bruto
                    </span>
                    <span className="text-lg font-semibold tabular-nums">
                      + {euro(report.keptPerYear)} netto
                    </span>
                    <span className="text-xs opacity-85">
                      {input.status === "arbeider"
                        ? "met eindejaarspremie (vakantiegeld via het vakantiefonds niet meegeteld)"
                        : "met vakantiegeld en eindejaarspremie"}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-2xl font-semibold tracking-tight">
                Vul je opslag in om te zien wat hij oplevert.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
            Gerekend vanaf je huidige loon van {euro(input.gross)} bruto, met de
            regels vanaf 1 november 2026.
          </p>
          <ShareButton />
        </div>

        <Disclaimer />

        {report.grossRaise > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold tracking-tight">
                Waar gaat je opslag naartoe?
              </CardTitle>
              <CardDescription>
                {euro(report.grossRaise)} bruto per maand, verdeeld.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex h-4 w-full overflow-hidden rounded-full bg-muted">
                {parts.map((p) => (
                  <div
                    key={p.label}
                    className={cn(
                      "h-full transition-[width] duration-500 motion-reduce:transition-none",
                      p.className,
                    )}
                    style={{ width: `${(p.value / total) * 100}%` }}
                  />
                ))}
              </div>
              <dl className="grid gap-2 text-sm">
                {parts.map((p) => (
                  <div key={p.label} className="flex items-baseline gap-3">
                    <dt className="flex min-w-0 flex-1 items-center gap-2">
                      <span
                        className={cn(
                          "size-2.5 shrink-0 rounded-[3px]",
                          p.className,
                        )}
                        aria-hidden
                      />
                      {p.label === "RSZ" ? (
                        <Term id="rsz" />
                      ) : p.label === "Bedrijfsvoorheffing" ? (
                        <Term id="bedrijfsvoorheffing" cap />
                      ) : p.label === "Bijzondere bijdrage" ? (
                        <Term id="bbsz" cap />
                      ) : (
                        p.label
                      )}
                    </dt>
                    <dd className="tabular-nums">{euro(p.value)}</dd>
                  </div>
                ))}
              </dl>
              {report.workBonusLost > 0.5 && (
                <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm text-pretty">
                  Je verliest {euro(report.workBonusLost)} aan{" "}
                  <Term id="werkbonus" />: die korting op je RSZ wordt kleiner
                  als je meer verdient. Daarom hou je in deze loonzone weinig
                  over (de <Term id="loonval" />
                  ).
                </p>
              )}
              <p className="text-sm text-muted-foreground text-pretty">
                Je werkgever betaalt voor deze opslag ongeveer{" "}
                <strong className="text-foreground tabular-nums">
                  {euro(report.employerCostPerYear)}
                </strong>{" "}
                per jaar, met zijn eigen bijdragen erbij.
              </p>
              {vouchers && vouchers.net > report.kept + 1 && (
                <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm text-pretty">
                  <strong>Liever maaltijdcheques?</strong> Voor hetzelfde geld (
                  {euro(vouchers.budget)} per maand voor je werkgever) kan je{" "}
                  {vouchers.count} <Term id="maaltijdcheques" /> krijgen
                  {vouchers.restGross > 0.5 &&
                    ` en ${euro(vouchers.restGross)} bruto opslag`}
                  . Dan hou je{" "}
                  <strong className="tabular-nums">{euro(vouchers.net)}</strong>{" "}
                  per maand over in plaats van {euro(report.kept)}. Cheques
                  komen bovenop je loon, vragen een akkoord met je werkgever en
                  tellen niet mee voor je pensioen.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        <RaiseCurve input={input} rates={rates} showRaiseSlider={false} />

        <Link
          href={`/loonstrook${query ? `?${query}` : ""}`}
          className="flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-accent"
        >
          <Receipt className="size-5 shrink-0 text-primary" aria-hidden />
          <span className="grid flex-1">
            <span className="font-medium">Bekijk je volledige loonstrook</span>
            <span className="text-sm text-muted-foreground">
              Je nettoloon nu, regel per regel, en per jaar.
            </span>
          </span>
          <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
        </Link>
      </div>

      <div className="grid gap-4 lg:col-start-1 lg:row-start-2">
        <PayslipUpload onApply={update} result={current} />
        <SalaryForm input={input} onChange={update} />
      </div>

      {ok && report.grossRaise > 0 && (
        <div
          id="netto-bar"
          inert={resultVisible}
          className={cn(
            "fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 shadow-lg backdrop-blur transition-transform duration-300 motion-reduce:transition-none",
            resultVisible && "translate-y-full",
          )}
        >
          <a
            href="#opslag-resultaat"
            className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6"
          >
            <span className="text-sm text-muted-foreground">
              Van {euro(report.grossRaise)} bruto opslag
            </span>
            <span className="text-lg font-semibold tabular-nums">
              hou je {euro(report.kept)} over
            </span>
          </a>
        </div>
      )}
    </div>
  );
}
