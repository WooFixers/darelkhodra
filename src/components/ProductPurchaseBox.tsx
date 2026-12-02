"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingBasket } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/config/site";
import { formatQuantity } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { QuantityStepper } from "./QuantityStepper";

type ProductPurchaseBoxProps = {
  id: number;
  slug: string;
  nameAr: string;
  nameFr: string;
  unit: "kg" | "piece";
  step: number;
  minQty: number;
};

export function ProductPurchaseBox({
  id,
  slug,
  nameAr,
  nameFr,
  unit,
  step,
  minQty,
}: ProductPurchaseBoxProps) {
  const locale = useLocale() as Locale;
  const tButtons = useTranslations("buttons");
  const tUnits = useTranslations("units");
  const tCatalog = useTranslations("catalog");

  const effectiveStep = step > 0 ? step : unit === "kg" ? 0.5 : 1;
  const effectiveMin = minQty > 0 ? minQty : effectiveStep;
  const [qty, setQty] = useState<number>(effectiveMin);
  const [justAdded, setJustAdded] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const add = useCartStore((s) => s.add);
  const inCartItem = useCartStore((s) =>
    s.items.find((item) => item.productId === id)
  );

  const handleAdd = () => {
    add(
      {
        productId: id,
        slug,
        name_ar: nameAr,
        name_fr: nameFr,
        unit,
        step: effectiveStep,
        min_qty: effectiveMin,
      },
      qty
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="space-y-3">
      {mounted && inCartItem ? (
        <p className="bg-brand-green-100 text-brand-green-800 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
          <Check className="size-3.5" aria-hidden="true" />
          <span>
            {tCatalog("inCart", {
              qty: formatQuantity(inCartItem.qty, locale),
              unit: tUnits(unit),
            })}
          </span>
        </p>
      ) : null}

      <div className="max-w-xs space-y-2.5">
        <QuantityStepper
          value={qty}
          min={effectiveMin}
          step={effectiveStep}
          unit={unit}
          onChange={setQty}
        />

        <button
          type="button"
          onClick={handleAdd}
          className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-base font-bold text-white shadow-xs transition-colors ${
            justAdded
              ? "bg-brand-green-700"
              : "bg-brand-red-600 hover:bg-brand-red-700 active:bg-brand-red-800"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="size-5" aria-hidden="true" />
              <span>{tCatalog("added")}</span>
            </>
          ) : (
            <>
              <ShoppingBasket className="size-5" aria-hidden="true" />
              <span>{tButtons("add")}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
