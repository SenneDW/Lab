"use client";

import {
  type ParliamentId,
  parliamentOrder,
  parliaments,
} from "@/lib/elections";
import { cn } from "@/lib/utils";

/** Kamer / Vlaams / Waals / Brussels switch. */
export function ParliamentTabs({
  value,
  onChange,
  className,
}: {
  value: ParliamentId;
  onChange: (id: ParliamentId) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label="Parlement"
      className={cn(
        "grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 sm:grid-cols-4",
        className,
      )}
    >
      {parliamentOrder.map((id) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            value === id
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {parliaments[id].short}
        </button>
      ))}
    </div>
  );
}

/** Small segmented control for two or three options. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <fieldset className="inline-flex gap-1 rounded-lg bg-muted p-1">
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors sm:py-1",
            value === o.id
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </fieldset>
  );
}
