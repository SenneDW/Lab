"use client";

import { Check, FileText, Loader2, ShieldCheck, Upload, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatEur } from "@/lib/format";
import {
  ACCEPTED,
  extractText,
  isSupported,
  type Stage,
} from "@/lib/payslip/extract";
import {
  type Finding,
  type ParsedPayslip,
  type PayslipLines,
  parsePayslip,
} from "@/lib/payslip/parse";
import type { SalaryInput } from "@/lib/salary/input";
import type { MonthlyResult } from "@/lib/salary/net";
import { cn } from "@/lib/utils";

type State =
  | { step: "idle" }
  | { step: "busy"; stage: Stage; progress?: number }
  | { step: "review"; parsed: ParsedPayslip; picked: Set<Finding["field"]> }
  | { step: "done"; payslipNet?: number; lines: PayslipLines }
  | { step: "error"; message: string };

const stageLabel: Record<Stage, string> = {
  pdf: "Pdf lezen…",
  voorbereiden: "Afbeelding voorbereiden…",
  model: "Tekstherkenning laden…",
  herkennen: "Tekst herkennen…",
};

function display(f: Finding) {
  if (f.field === "status")
    return f.value === "arbeider" ? "Arbeider" : "Bediende";
  if (f.field === "mealVoucherDays" || f.field === "children")
    return String(f.value);
  return formatEur(f.value as number);
}

const signed = (n: number) =>
  `${n > 0 ? "+" : n < 0 ? "−" : ""} ${formatEur(Math.abs(n))}`.trim();

/** The payslip next to Verloneur, line by line, with what explains a difference. */
function Comparison({
  lines,
  payslipNet,
  result,
}: {
  lines: PayslipLines;
  payslipNet?: number;
  result: MonthlyResult;
}) {
  const rows = [
    { label: "RSZ", payslip: lines.rsz, ours: result.rszContribution },
    { label: "Werkbonus", payslip: lines.workBonus, ours: result.workBonus },
    {
      label: "Bedrijfsvoorheffing",
      payslip: lines.withholding,
      ours: result.withholdingBeforeBonus,
    },
    {
      label: "Fiscale werkbonus",
      payslip: lines.fiscalWorkBonus,
      ours: result.fiscalWorkBonus,
    },
    { label: "Bijzondere bijdrage", payslip: lines.bbsz, ours: result.bbsz },
    { label: "Op je rekening", payslip: payslipNet, ours: result.net },
  ].filter(
    (r): r is { label: string; payslip: number; ours: number } =>
      r.payslip !== undefined,
  );
  if (rows.length === 0) return null;
  const off = (r: { payslip: number; ours: number }) =>
    Math.abs(r.payslip - r.ours) >= 0.05;
  const differs = (label: string) =>
    rows.some((r) => r.label === label && off(r));

  return (
    <div className="grid gap-2">
      <table className="w-full text-xs tabular-nums">
        <thead className="text-muted-foreground">
          <tr>
            <th className="py-1 text-left font-medium">Per maand</th>
            <th className="py-1 text-right font-medium">Loonstrook</th>
            <th className="py-1 text-right font-medium">Verloneur</th>
            <th className="py-1 text-right font-medium">Verschil</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.label}
              className={cn(
                "border-t",
                r.label === "Op je rekening" && "font-semibold",
              )}
            >
              <td className="py-1 pr-2">{r.label}</td>
              <td className="py-1 text-right">{formatEur(r.payslip)}</td>
              <td className="py-1 text-right">{formatEur(r.ours)}</td>
              <td
                className={cn(
                  "py-1 pl-2 text-right",
                  off(r) ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {off(r) ? signed(r.ours - r.payslip) : "gelijk"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {(differs("Werkbonus") || differs("Bedrijfsvoorheffing")) && (
        <ul className="grid list-disc gap-1 pl-4 text-xs text-muted-foreground text-pretty">
          {differs("Werkbonus") && (
            <li>
              De werkbonus verandert een paar keer per jaar. Verloneur rekent
              met de bedragen vanaf 1 september 2026; je loonstrook komt uit een
              andere periode.
            </li>
          )}
          {differs("Bedrijfsvoorheffing") && (
            <>
              <li>
                Verloneur volgt de officiële formule van de FOD Financiën met de
                regels vanaf 1 november 2026. Een loonstrook van vóór november
                rekent met een kleinere belastingvrije som.
              </li>
              <li>
                Is het elke maand hetzelfde verschil? Dan houdt je werkgever
                rekening met iets wat niet op je loonstrook staat, zoals een
                persoonlijke bijdrage aan een groepsverzekering (30 % daarvan
                gaat van je voorheffing af) of een andere gezinssituatie.
              </li>
            </>
          )}
        </ul>
      )}
    </div>
  );
}

/**
 * Read a payslip (pdf, photo or screenshot) in the browser and fill in the form,
 * after the person has checked what was found.
 */
export function PayslipUpload({
  onApply,
  result,
}: {
  onApply: (values: Partial<SalaryInput>) => void;
  /** Verloneur's result, to compare with the payslip after filling in. */
  result: MonthlyResult;
}) {
  const [state, setState] = useState<State>({ step: "idle" });
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const inputId = useId();

  async function read(file: File) {
    if (!isSupported(file)) {
      setState({
        step: "error",
        message:
          "Dit bestandstype kunnen we niet lezen. Kies een pdf, of een foto of screenshot (png, jpg).",
      });
      return;
    }
    setState({
      step: "busy",
      stage: file.type.startsWith("image/") ? "voorbereiden" : "pdf",
    });
    try {
      const text = await extractText(file, (stage, progress) =>
        setState({ step: "busy", stage, progress }),
      );
      const parsed = parsePayslip(text);
      if (parsed.findings.length === 0) {
        setState({
          step: "error",
          message:
            "We vonden geen loongegevens in dit bestand. Is het een loonstrook? Een scherpere foto of de pdf van je sociaal secretariaat werkt het best.",
        });
        return;
      }
      setState({
        step: "review",
        parsed,
        picked: new Set(parsed.findings.map((f) => f.field)),
      });
    } catch {
      setState({
        step: "error",
        message:
          "Het lezen lukte niet. Probeer het opnieuw, of met een ander bestand (bijvoorbeeld de pdf in plaats van een foto).",
      });
    }
  }

  function apply() {
    if (state.step !== "review") return;
    const values: Partial<SalaryInput> = {};
    for (const f of state.parsed.findings)
      if (state.picked.has(f.field))
        Object.assign(values, { [f.field]: f.value });
    // Extras not on this payslip are cleared, so old values don't linger.
    const fill: Partial<SalaryInput> = {
      companyCar: 0,
      allowances: 0,
      mealVoucherDays: 0,
      mealVoucherValue: 10,
      ...values,
    };
    onApply(fill);
    setState({
      step: "done",
      payslipNet: state.parsed.payslipNet,
      lines: state.parsed.lines,
    });
  }

  const busy = state.step === "busy";

  return (
    <Card size="sm">
      <CardContent className="grid gap-3">
        {(state.step === "idle" || state.step === "error" || busy) && (
          <label
            htmlFor={inputId}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files[0];
              if (file && !busy) read(file);
            }}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-lg border border-dashed p-3 transition-colors hover:bg-accent focus-within:ring-2 focus-within:ring-ring",
              dragging && "border-primary bg-accent",
              busy && "pointer-events-none",
            )}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              {busy ? (
                <Loader2
                  className="size-5 animate-spin motion-reduce:animate-none"
                  aria-hidden
                />
              ) : (
                <Upload className="size-5" aria-hidden />
              )}
            </span>
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="text-sm font-medium">
                {busy ? stageLabel[state.stage] : "Lees je loonstrook in"}
              </span>
              <span className="text-xs text-muted-foreground">
                {busy
                  ? state.progress !== undefined
                    ? `${Math.round(state.progress * 100)} %`
                    : "Even geduld"
                  : "Pdf, foto of screenshot. Sleep hem hierheen of kies een bestand."}
              </span>
            </span>
            <input
              ref={input}
              id={inputId}
              type="file"
              accept={ACCEPTED}
              className="sr-only"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) read(file);
                e.target.value = "";
              }}
            />
          </label>
        )}

        {state.step === "error" && (
          <p className="text-sm text-destructive" role="alert">
            {state.message}
          </p>
        )}

        {state.step === "review" && (
          <div className="anim-fade-up grid gap-3">
            <div className="flex items-start gap-2">
              <FileText
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden
              />
              <p className="text-sm text-pretty">
                <strong>Dit vonden we op je loonstrook.</strong> Vink uit wat
                niet klopt.
              </p>
            </div>
            <ul className="grid gap-1">
              {state.parsed.findings.map((f) => {
                const checked = state.picked.has(f.field);
                return (
                  <li key={f.field}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-1.5 hover:bg-accent">
                      <input
                        type="checkbox"
                        className="mt-1 size-4 accent-primary"
                        checked={checked}
                        onChange={() => {
                          const picked = new Set(state.picked);
                          if (checked) picked.delete(f.field);
                          else picked.add(f.field);
                          setState({ ...state, picked });
                        }}
                      />
                      <span className="grid min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2 text-sm">
                          <span>{f.label}</span>
                          <strong className="shrink-0 tabular-nums">
                            {display(f)}
                          </strong>
                        </span>
                        <span
                          className="truncate text-xs text-muted-foreground"
                          title={f.source.join("\n")}
                        >
                          {f.source.length > 1
                            ? `${f.source.length} regels, o.a. "${f.source[0]}"`
                            : `"${f.source[0]}"`}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-muted-foreground text-pretty">
              Je gezin en kinderen ten laste staan meestal niet op je
              loonstrook: kijk die zelf na.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={apply} disabled={state.picked.size === 0}>
                <Check aria-hidden />
                Vul in
              </Button>
              <Button
                variant="ghost"
                onClick={() => setState({ step: "idle" })}
              >
                Annuleer
              </Button>
            </div>
          </div>
        )}

        {state.step === "done" && (
          <div className="anim-fade-up flex items-start gap-3">
            <Check
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden
            />
            <div className="grid min-w-0 flex-1 gap-1 text-sm text-pretty">
              <span>
                <strong>Ingevuld vanuit je loonstrook.</strong> Kijk je gezin,
                kinderen en de waarde van je maaltijdcheques na.
              </span>
              <Comparison
                lines={state.lines}
                payslipNet={state.payslipNet}
                result={result}
              />
            </div>
            <button
              type="button"
              onClick={() => setState({ step: "idle" })}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              aria-label="Sluiten"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )}

        {state.step !== "done" && (
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground text-pretty">
            <ShieldCheck className="mt-px size-3.5 shrink-0" aria-hidden />
            Je loonstrook verlaat je toestel niet: we lezen ze hier in je
            browser en bewaren niets. Voor een foto laadt je browser eenmalig
            een tekstherkenner van enkele MB.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
