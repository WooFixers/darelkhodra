"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import type { Locale } from "@/config/site";

export function LanguageSwitch() {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const t = useTranslations("header");

  const nextLocale: Locale = locale === "ar" ? "fr" : "ar";

  return (
    <Link
      href={pathname}
      locale={nextLocale}
      aria-label={t("switchAria")}
      className="border-brand-green-200 text-brand-green-800 hover:bg-brand-green-50 active:bg-brand-green-100 inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border bg-white px-3 text-sm font-bold shadow-xs transition-colors"
    >
      {t("switchTo")}
    </Link>
  );
}
