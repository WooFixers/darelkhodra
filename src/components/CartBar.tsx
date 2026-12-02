"use client";

import { useEffect, useState } from "react";
import { ShoppingBasket } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { useCartStore } from "@/store/cart";

/** Sticky bottom bar on phones: always one tap from the cart once it has items. */
export function CartBar() {
  const t = useTranslations("cartBar");
  const count = useCartStore((s) => s.items.length);
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted || count === 0 || pathname.startsWith("/cart")) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
      <Link
        href="/cart"
        className="bg-brand-red-600 active:bg-brand-red-800 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-extrabold text-white shadow-lg"
      >
        <ShoppingBasket className="size-5" aria-hidden="true" />
        <span>{t("view")}</span>
        <span className="text-brand-red-700 inline-flex min-w-6 items-center justify-center rounded-full bg-white px-2 py-0.5 text-sm font-extrabold">
          {count}
        </span>
      </Link>
    </div>
  );
}
