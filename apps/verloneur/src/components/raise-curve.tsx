"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Slider } from "@/components/ui/slider";
import { formatEurRounded } from "@/lib/format";
import type { SalaryInput } from "@/lib/salary/input";
import { curve, raiseEffect } from "@/lib/salary/net";
import type { Rates } from "@/lib/salary/rates-2026";
import { Term } from "./term";

const FROM = 1500;
const TO = 8000;
/** Below this share kept, a zone counts as a salary trap. */
const TRAP = 0.3;

const chartConfig = {
  kept: { label: "Je houdt over van € 100", color: "var(--chart-1)" },
} satisfies ChartConfig;

const euro = (n: number) => formatEurRounded(n);

/** Contiguous ranges of gross pay where you keep less than TRAP of a raise. */
function trapZones(points: { gross: number; kept: number }[]) {
  const zones: { from: number; to: number }[] = [];
  let start: number | null = null;
  for (const p of points) {
    // Below the minimum wage there is no tax yet: not a trap.
    if (p.kept < TRAP * 100 && p.gross >= 1900) start ??= p.gross;
    else if (start !== null) {
      zones.push({ from: start, to: p.gross });
      start = null;
    }
  }
  if (start !== null) zones.push({ from: start, to: TO });
  return zones;
}

export function RaiseCurve({
  input,
  rates,
  showRaiseSlider = true,
}: {
  input: SalaryInput;
  rates: Rates;
  /** The raise page has its own raise field: hide this one there. */
  showRaiseSlider?: boolean;
}) {
  const [raise, setRaise] = useState(100);
  const points = useMemo(
    () =>
      curve(input, rates, { from: FROM, to: TO, step: 25 }).map((p) => ({
        gross: p.gross,
        kept: Math.round(p.kept * 100),
      })),
    [input, rates],
  );
  const zones = useMemo(() => trapZones(points), [points]);
  const effect = raiseEffect(input, rates, raise);
  const inChart = input.gross >= FROM && input.gross <= TO;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold tracking-tight">
          Wat hou je over van een opslag?
        </CardTitle>
        <CardDescription className="text-pretty">
          Per € 100 bruto extra, bij elk brutoloon. Hoe hoger de lijn, hoe meer
          een opslag je oplevert.
          {zones.length > 0 && (
            <>
              {" "}
              In de gekleurde zone zit de <Term id="loonval" />: daar bouwt de{" "}
              <Term id="werkbonus" /> af en hou je het minst over.
            </>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-64 w-full sm:h-72"
        >
          <AreaChart data={points} margin={{ left: 4, right: 12, top: 20 }}>
            <CartesianGrid vertical={false} />
            {zones.map((z) => (
              <ReferenceArea
                key={z.from}
                x1={z.from}
                x2={z.to}
                fill="var(--chart-4)"
                fillOpacity={0.3}
                ifOverflow="hidden"
                label={{
                  value: "Loonval",
                  // Top left, so it never sits on the "Jij" line.
                  position: "insideTopLeft",
                  offset: 8,
                  fill: "var(--foreground)",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
            ))}
            <XAxis
              dataKey="gross"
              type="number"
              domain={[FROM, TO]}
              ticks={[2000, 3000, 4000, 5000, 6000, 7000, 8000]}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) =>
                `€ ${(v / 1000).toLocaleString("nl-BE")}k`
              }
            />
            <YAxis
              width={44}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `€ ${v}`}
            />
            {inChart && (
              <ReferenceLine
                x={input.gross}
                stroke="var(--foreground)"
                strokeDasharray="4 4"
                label={{
                  value: "Jij",
                  position: "top",
                  fill: "var(--foreground)",
                  fontSize: 12,
                }}
              />
            )}
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideIndicator
                  labelFormatter={(_, payload) =>
                    `Bij ${euro(Number(payload?.[0]?.payload?.gross ?? 0))} bruto`
                  }
                  formatter={(value, _name, item) => {
                    const gross = Number(item?.payload?.gross ?? 0);
                    const trapped = zones.some(
                      (z) => gross >= z.from && gross < z.to,
                    );
                    return (
                      <span className="grid gap-0.5 tabular-nums">
                        <span>
                          Je houdt <strong>€ {String(value)}</strong> over van €
                          100
                        </span>
                        {trapped && (
                          <span className="text-muted-foreground">
                            In de loonval: de werkbonus bouwt hier af
                          </span>
                        )}
                      </span>
                    );
                  }}
                />
              }
            />
            <Area
              dataKey="kept"
              type="stepAfter"
              stroke="var(--color-kept)"
              fill="var(--color-kept)"
              fillOpacity={0.15}
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>

        {zones.length > 0 && (
          <div className="-mt-3 flex items-start gap-2 text-sm text-pretty">
            <span
              className="mt-1 size-3 shrink-0 rounded-[3px] bg-chart-4/40 ring-1 ring-chart-4"
              aria-hidden
            />
            <p className="text-muted-foreground">
              <strong className="text-foreground">Loonval</strong>
              {zones.map((z, i) => (
                <span key={z.from}>
                  {i === 0 ? ": tussen " : " en tussen "}
                  {euro(z.from)} en {euro(z.to)} bruto
                </span>
              ))}
              . Daar bouwt de <Term id="werkbonus" /> af: van elke € 100 opslag
              gaat een deel naar je RSZ en belastingen, én je verliest een stuk
              werkbonus.
            </p>
          </div>
        )}

        {showRaiseSlider && (
          <div className="grid gap-3 rounded-xl bg-muted/60 p-4">
            <div className="flex items-center justify-between gap-4">
              <span id="raise-label" className="text-sm font-medium">
                Wat als je opslag krijgt?
              </span>
              <span className="text-sm font-semibold tabular-nums">
                + {euro(raise)} bruto
              </span>
            </div>
            <Slider
              aria-labelledby="raise-label"
              min={25}
              max={1000}
              step={25}
              value={[raise]}
              onValueChange={(v) =>
                setRaise(Array.isArray(v) ? v[0] : (v as number))
              }
            />
            <p className="text-pretty">
              Van {euro(raise)} bruto extra hou je{" "}
              <strong className="tabular-nums text-primary">
                {euro(effect.kept)}
              </strong>{" "}
              netto over. Je nettoloon gaat van{" "}
              <span className="tabular-nums">{euro(effect.before)}</span> naar{" "}
              <span className="tabular-nums">{euro(effect.after)}</span>.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
