"use client";

import { ChevronDown, Minus, Plus } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatEurRounded } from "@/lib/format";
import { LIMITS, type SalaryInput } from "@/lib/salary/input";
import { cn } from "@/lib/utils";
import { NumberField } from "./number-field";
import { Segmented } from "./segmented";
import { Term } from "./term";

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  hint,
}: {
  label: React.ReactNode;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  hint?: React.ReactNode;
}) {
  const button =
    "inline-flex size-9 items-center justify-center rounded-md border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-40";
  return (
    <div className="grid content-start gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className={button}
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label="Eén minder"
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <output
          className="w-6 text-center text-lg font-semibold tabular-nums"
          aria-live="polite"
        >
          {value}
        </output>
        <button
          type="button"
          className={button}
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label="Eén meer"
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Short summary of the extras that are filled in, for the folded section. */
function extrasSummary(input: SalaryInput) {
  const parts: string[] = [];
  if (input.mealVoucherDays > 0)
    parts.push(`${input.mealVoucherDays} maaltijdcheques`);
  if (input.ecoVouchers > 0)
    parts.push(`${formatEurRounded(input.ecoVouchers)} ecocheques`);
  if (input.companyCar > 0) parts.push("bedrijfswagen");
  if (input.allowances > 0)
    parts.push(`${formatEurRounded(input.allowances)} onkosten`);
  return parts.length > 0
    ? parts.join(" · ")
    : "Maaltijdcheques, ecocheques, bedrijfswagen, onkostenvergoedingen";
}

export function SalaryForm({
  input,
  onChange,
}: {
  input: SalaryInput;
  onChange: (patch: Partial<SalaryInput>) => void;
}) {
  const extrasId = useId();
  const hasExtras =
    input.mealVoucherDays > 0 ||
    input.ecoVouchers > 0 ||
    input.companyCar > 0 ||
    input.allowances > 0;
  const [open, setOpen] = useState(false);
  // A shared link with extras filled in opens the section (the input loads after mount).
  useEffect(() => {
    if (hasExtras) setOpen(true);
  }, [hasExtras]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold tracking-tight">
          Jouw loon
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5">
        <NumberField
          label="Brutoloon per maand"
          value={input.gross}
          onChange={(gross) =>
            onChange({ gross: Number.isFinite(gross) ? gross : 0 })
          }
          min={1500}
          max={10000}
          step={50}
          unit="€"
          hint="Voltijds, zoals op je loonstrook of in je contract."
        />

        <Segmented
          label="Statuut"
          value={input.status}
          options={[
            { value: "bediende", label: "Bediende" },
            { value: "arbeider", label: "Arbeider" },
          ]}
          onChange={(status) => onChange({ status })}
          hint={
            input.status === "arbeider" ? (
              <>
                Als <Term id="arbeider" /> betaal je RSZ op 108 % van je loon.
              </>
            ) : (
              <>
                Als <Term id="bediende" /> krijg je je vakantiegeld van je
                werkgever.
              </>
            )
          }
        />

        <Segmented
          label="Gezin"
          value={input.household}
          options={[
            { value: "alleen", label: "Alleen" },
            { value: "tweeInkomens", label: "Samen, twee inkomens" },
            { value: "eenInkomen", label: "Samen, één inkomen" },
          ]}
          onChange={(household) => onChange({ household })}
          hint={
            input.household === "eenInkomen" ? (
              <>
                Je partner heeft (bijna) geen inkomen: je krijgt het{" "}
                <Term id="huwelijksquotient" />.
              </>
            ) : input.household === "tweeInkomens" ? (
              "Gehuwd of wettelijk samenwonend, en je partner werkt ook."
            ) : (
              "Alleenstaand, of feitelijk samenwonend."
            )
          }
        />

        <Stepper
          label="Kinderen ten laste"
          value={input.children}
          min={LIMITS.children.min}
          max={LIMITS.children.max}
          onChange={(children) => onChange({ children })}
          hint={
            input.children > 0 && input.household === "alleen"
              ? "Je telt als alleenstaande ouder. Een kind met een handicap telt dubbel."
              : "Een kind met een handicap telt dubbel."
          }
        />

        <div className="grid gap-4 border-t pt-4">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={extrasId}
            className="-mx-2 flex min-h-9 items-center gap-2 rounded-md px-2 py-1 text-left transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span className="grid min-w-0 flex-1">
              <span className="text-sm font-medium">Extra&apos;s</span>
              <span className="truncate text-xs text-muted-foreground">
                {extrasSummary(input)}
              </span>
            </span>
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none",
                open && "rotate-180",
              )}
              aria-hidden
            />
          </button>

          {open && (
            <div
              id={extrasId}
              className="anim-fade-up grid gap-4 sm:grid-cols-2 lg:grid-cols-1"
            >
              <NumberField
                label="Maaltijdcheques per maand"
                value={input.mealVoucherDays}
                onChange={(days) =>
                  onChange({
                    mealVoucherDays: Number.isFinite(days)
                      ? Math.round(days)
                      : 0,
                  })
                }
                min={LIMITS.mealVoucherDays.min}
                max={LIMITS.mealVoucherDays.max}
                step={1}
                unit="st."
                showSlider={false}
                hint={
                  <>
                    Eén <Term id="maaltijdcheques">cheque</Term> per gewerkte
                    dag.
                  </>
                }
              />
              {input.mealVoucherDays > 0 && (
                <NumberField
                  label="Waarde per cheque"
                  value={input.mealVoucherValue}
                  onChange={(value) =>
                    onChange({
                      mealVoucherValue: Number.isFinite(value) ? value : 10,
                    })
                  }
                  min={LIMITS.mealVoucherValue.min}
                  max={LIMITS.mealVoucherValue.max}
                  step={0.5}
                  decimals={2}
                  unit="€"
                  showSlider={false}
                  hint="Maximaal € 10; daarvan betaal je zelf € 1,09."
                />
              )}
              <NumberField
                label="Ecocheques per jaar"
                value={input.ecoVouchers}
                onChange={(eco) =>
                  onChange({ ecoVouchers: Number.isFinite(eco) ? eco : 0 })
                }
                min={LIMITS.ecoVouchers.min}
                max={LIMITS.ecoVouchers.max}
                step={10}
                unit="€"
                showSlider={false}
                hint="Tot € 250 belastingvrij."
              />
              <NumberField
                label="Bedrijfswagen per maand"
                value={input.companyCar}
                onChange={(car) =>
                  onChange({ companyCar: Number.isFinite(car) ? car : 0 })
                }
                min={0}
                max={400}
                step={5}
                unit="€"
                decimals={2}
                showSlider={false}
                hint={
                  <>
                    Het <Term id="bedrijfswagen" /> van je loonstrook.
                  </>
                }
              />
              <NumberField
                label="Onkosten per maand"
                value={input.allowances}
                onChange={(allowances) =>
                  onChange({
                    allowances: Number.isFinite(allowances) ? allowances : 0,
                  })
                }
                min={0}
                max={500}
                step={5}
                unit="€"
                decimals={2}
                showSlider={false}
                hint={
                  <>
                    Thuiswerk, internet, parking: alles{" "}
                    <Term id="onkostenvergoeding">belastingvrij</Term>.
                  </>
                }
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
