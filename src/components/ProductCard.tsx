"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingBasket } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/site";
import { formatQuantity } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { ImageOrPlaceholder } from "./ImageOrPlaceholder";
import { QuantityStepper } from "./QuantityStepper";

type ProductCardProps = {
  id: number;
  slug: string;
  categorySlug: string;
  nameAr: string;
  nameFr: string;
  unit: "kg" | "piece";
  step: number;
  minQty: number;
  image: string | null;
};

export function ProductCard({
  id,
  slug,
  categorySlug,
  nameAr,
  nameFr,
  unit,
  step,
  minQty,
  image,
}: ProductCardProps) {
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

  const name = locale === "ar" ? nameAr : nameFr;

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
    <article className="border-brand-green-100 flex flex-col justify-between rounded-2xl border bg-white p-3 shadow-xs">
      <div>
        <Link href={`/p/${slug}`} className="block">
          <ImageOrPlaceholder
            src={image}
            alt={name}
            categorySlug={categorySlug}
            sizes="(max-width: 640px) 50vw, 25vw"
          />
        </Link>
        <div className="mt-2.5 flex items-start justify-between gap-2">
          <Link
            href={`/p/${slug}`}
            className="text-ink hover:text-brand-green-800 text-base leading-snug font-bold hover:underline"
          >
            {name}
          </Link>
          <span className="bg-brand-green-50 text-brand-green-800 shrink-0 rounded-lg px-2 py-0.5 text-xs font-semibold">
            {tUnits(unit)}
          </span>
        </div>

        {mounted && inCartItem ? (
          <p className="bg-brand-green-100 text-brand-green-800 mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold">
            <Check className="size-3.5" aria-hidden="true" />
            <span>
              {tCatalog("inCart", {
                qty: formatQuantity(inCartItem.qty, locale),
                unit: tUnits(unit),
              })}
            </span>
          </p>
        ) : null}
      </div>

      <div className="mt-3 space-y-2">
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
          className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow-xs transition-colors ${
            justAdded
              ? "bg-brand-green-700"
              : "bg-brand-red-600 hover:bg-brand-red-700 active:bg-brand-red-800"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="size-4" aria-hidden="true" />
              <span>{tCatalog("added")}</span>
            </>
          ) : (
            <>
              <ShoppingBasket className="size-4" aria-hidden="true" />
              <span>{tButtons("add")}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
