"use client";

import { Minus, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LIMITS, type SalaryInput } from "@/lib/salary/input";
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

export function SalaryForm({
  input,
  onChange,
}: {
  input: SalaryInput;
  onChange: (patch: Partial<SalaryInput>) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold tracking-tight">
          Jouw loon
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6">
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

        <NumberField
          label="Maaltijdcheques per maand"
          value={input.mealVoucherDays}
          onChange={(days) =>
            onChange({
              mealVoucherDays: Number.isFinite(days) ? Math.round(days) : 0,
            })
          }
          min={LIMITS.mealVoucherDays.min}
          max={LIMITS.mealVoucherDays.max}
          step={1}
          unit="st."
          hint={
            <>
              Eén per gewerkte dag (vakantiedagen tellen niet); 0 als je er geen
              krijgt. Gerekend met <Term id="maaltijdcheques" /> van € 10.
            </>
          }
        />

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
          hint={<>Maximaal € 250 per jaar vrij van belastingen.</>}
        />

        <NumberField
          label="Bedrijfswagen"
          value={input.companyCar}
          onChange={(car) =>
            onChange({ companyCar: Number.isFinite(car) ? car : 0 })
          }
          min={0}
          max={400}
          step={5}
          unit="€"
          hint={
            <>
              Het <Term id="bedrijfswagen" /> per maand, zoals op je loonstrook.
              0 als je geen bedrijfswagen hebt.
            </>
          }
        />

        <NumberField
          label="Onkostenvergoedingen per maand"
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
          hint={
            <>
              Belastingvrije <Term id="onkostenvergoeding">vergoedingen</Term>{" "}
              voor thuiswerk, internet, parking… Tel de bedragen van je
              loonstrook samen.
            </>
          }
        />
      </CardContent>
    </Card>
  );
}
