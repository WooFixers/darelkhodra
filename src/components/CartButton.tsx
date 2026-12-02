"use client";

import { useEffect, useState } from "react";
import { ShoppingBasket } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { useCartStore } from "@/store/cart";

export function CartButton() {
  const t = useTranslations("header");
  const count = useCartStore((s) => s.items.length);
  const lastAddedTick = useCartStore((s) => s.lastAddedTick);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const displayCount = mounted ? count : 0;

  return (
    <Link
      href="/cart"
      aria-label={t("cartAria")}
      data-added-tick={lastAddedTick}
      className="bg-brand-red-600 hover:bg-brand-red-700 active:bg-brand-red-800 relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl px-3 text-white shadow-xs transition-transform active:scale-95"
    >
      <ShoppingBasket className="size-5" aria-hidden="true" />
      <span
        aria-live="polite"
        className="text-brand-red-700 ms-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-white px-1.5 py-0.5 text-xs leading-none font-extrabold"
      >
        {displayCount}
      </span>
    </Link>
  );
}
