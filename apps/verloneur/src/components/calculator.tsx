"use client";

import { Check, Link2, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatEurRounded } from "@/lib/format";
import { DEFAULT_INPUT } from "@/lib/salary/input";
import { monthly, raiseEffect, yearly } from "@/lib/salary/net";
import { RATES_2026 } from "@/lib/salary/rates-2026";
import { cn } from "@/lib/utils";
import { Payslip } from "./payslip";
import { PayslipUpload } from "./payslip-upload";
import { RaiseCurve } from "./raise-curve";
import { SalaryForm } from "./salary-form";
import { Term } from "./term";
import { useSalaryInput } from "./use-salary-input";
import { YearlyCard } from "./yearly-card";

const rates = RATES_2026;

export function ShareButton() {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          window.prompt("Kopieer deze link:", window.location.href);
        }
      }}
    >
      {copied ? <Check aria-hidden /> : <Link2 aria-hidden />}
      {copied ? "Link gekopieerd" : "Deel je berekening"}
    </Button>
  );
}

export function Calculator() {
  const [input, update] = useSalaryInput();
  const m = useMemo(() => monthly(input, rates), [input]);
  const y = useMemo(() => yearly(input, rates), [input]);
  const raise = useMemo(() => raiseEffect(input, rates, 100), [input]);
  // Of the gross pay only: allowances aren't part of it.
  const keepShare = m.gross > 0 ? m.salaryNet / m.gross : 0;
  // Never show "€ NaN": if something can't be calculated, say so and offer a reset.
  const ok = [m.net, m.gross, keepShare, raise.kept].every(Number.isFinite);

  // Show the net bar as soon as the big result card is out of view.
  const [resultVisible, setResultVisible] = useState(true);
  useEffect(() => {
    const card = document.getElementById("resultaat");
    if (!card) return;
    const observer = new IntersectionObserver(([entry]) =>
      setResultVisible(entry.isIntersecting),
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      {/* Large screens: the form stays put and scrolls on its own if it is taller than the screen (room left for the net bar). */}
      <div className="grid gap-6 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:overscroll-contain lg:rounded-xl">
        <PayslipUpload onApply={update} currentNet={m.net} />
        <SalaryForm input={input} onChange={update} />
      </div>

      <div className="grid min-w-0 gap-6">
        <Card
          id="resultaat"
          className="scroll-mt-6 bg-primary text-primary-foreground ring-0"
        >
          {!ok ? (
            <CardContent className="grid gap-3">
              <span className="text-2xl font-semibold tracking-tight text-balance">
                Dit konden we niet berekenen
              </span>
              <span className="max-w-2xl text-sm opacity-85 text-pretty">
                Er klopt iets niet aan de ingevulde gegevens. Controleer je
                brutoloon en de andere bedragen, of begin opnieuw.
              </span>
              <Button
                variant="secondary"
                className="justify-self-start"
                onClick={() => update(DEFAULT_INPUT)}
              >
                <RotateCcw aria-hidden />
                Opnieuw beginnen
              </Button>
            </CardContent>
          ) : (
            <CardContent className="grid gap-4 sm:grid-cols-2 sm:items-end">
              <div className="grid gap-1">
                <span className="text-sm opacity-85">Netto per maand</span>
                <span className="text-5xl font-semibold tracking-tight tabular-nums">
                  {formatEurRounded(m.net)}
                </span>
                <span className="text-sm opacity-85">
                  Je houdt {Math.round(keepShare * 100)} % over van{" "}
                  {formatEurRounded(m.gross)} bruto
                  {m.allowances > 0
                    ? `, plus ${formatEurRounded(m.allowances)} onkostenvergoedingen.`
                    : "."}
                </span>
              </div>
              <div className="grid gap-1 rounded-lg bg-primary-foreground/10 p-3 sm:justify-self-end">
                <span className="text-sm opacity-85">Van € 100 opslag</span>
                <span className="text-2xl font-semibold tabular-nums">
                  hou je {formatEurRounded(raise.kept)} over
                </span>
              </div>
            </CardContent>
          )}
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
            De <Term id="bedrijfsvoorheffing" /> is een voorschot. Je echte
            belasting volgt uit je aangifte, een jaar later.
          </p>
          <ShareButton />
        </div>

        <Payslip m={m} arbeider={input.status === "arbeider"} />
        <RaiseCurve input={input} rates={rates} />
        <YearlyCard y={y} />
      </div>

      {/* Keeps the result in sight once the big card has scrolled away. */}
      {ok && (
        <div
          id="netto-bar"
          inert={resultVisible}
          className={cn(
            "fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 shadow-lg backdrop-blur transition-transform duration-300 motion-reduce:transition-none",
            resultVisible && "translate-y-full",
          )}
        >
          <a
            href="#resultaat"
            className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6"
          >
            <span className="flex items-baseline gap-3">
              <span className="text-xs text-muted-foreground sm:text-sm">
                Netto per maand
              </span>
              <span className="text-xl font-semibold tabular-nums sm:text-2xl">
                {formatEurRounded(m.net)}
              </span>
            </span>
            <span className="text-right text-sm text-muted-foreground">
              Van € 100 opslag
              <br className="sm:hidden" /> hou je{" "}
              <strong className="text-foreground tabular-nums">
                {formatEurRounded(raise.kept)}
              </strong>{" "}
              over
            </span>
          </a>
        </div>
      )}
    </div>
  );
}
