"use client";

import { Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/config/site";
import { formatQuantity, roundQuantity } from "@/lib/format";

type QuantityStepperProps = {
  value: number;
  min: number;
  step: number;
  unit: "kg" | "piece";
  onChange: (next: number) => void;
  allowBelowMin?: boolean;
};

export function QuantityStepper({
  value,
  min,
  step,
  unit,
  onChange,
  allowBelowMin = false,
}: QuantityStepperProps) {
  const locale = useLocale() as Locale;
  const tUnits = useTranslations("units");
  const tStepper = useTranslations("stepper");

  const canDecrement = allowBelowMin ? value > 0 : value > min;

  const handleDecrement = () => {
    const next = roundQuantity(value - step);
    if (allowBelowMin) {
      onChange(next <= 0 ? 0 : Math.max(min, next));
    } else {
      onChange(Math.max(min, next));
    }
  };

  const handleIncrement = () => {
    onChange(roundQuantity(value + step));
  };

  return (
    <div className="border-brand-green-200 bg-background flex items-center justify-between gap-1 rounded-xl border p-1">
      <button
        type="button"
        onClick={handleDecrement}
        disabled={!canDecrement}
        aria-label={tStepper("decrease")}
        className="text-ink hover:bg-brand-red-50 hover:text-brand-red-700 disabled:hover:text-ink inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-white shadow-xs transition-colors disabled:opacity-40 disabled:hover:bg-white"
      >
        <Minus className="size-4" aria-hidden="true" />
      </button>

      <span className="text-ink min-w-0 flex-1 text-center text-sm font-bold">
        <span dir="ltr">{formatQuantity(value, locale)}</span>{" "}
        <span className="text-ink/75 text-xs font-semibold">
          {tUnits(unit)}
        </span>
      </span>

      <button
        type="button"
        onClick={handleIncrement}
        aria-label={tStepper("increase")}
        className="text-ink hover:bg-brand-green-50 hover:text-brand-green-700 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-white shadow-xs transition-colors"
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
