"use client";

import { useEffect, useRef } from "react";
import { Home } from "lucide-react";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/site";

export type CategoryTabItem = {
  id: number;
  slug: string;
  name_ar: string;
  name_fr: string;
};

type CategoryTabsProps = {
  categories: CategoryTabItem[];
  activeSlug: string;
  locale: Locale;
  homeLabel: string;
};

export function CategoryTabs({
  categories,
  activeSlug,
  locale,
  homeLabel,
}: CategoryTabsProps) {
  const activeRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({
      inline: "center",
      block: "nearest",
    });
  }, [activeSlug]);

  return (
    <nav
      aria-label={homeLabel}
      className="border-brand-green-100 bg-background/95 sticky top-16 z-30 -mx-4 border-b px-4 py-2.5 backdrop-blur-sm"
    >
      <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link
          href="/"
          aria-label={homeLabel}
          className="border-brand-green-200 text-brand-green-800 hover:bg-brand-green-50 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border bg-white px-3 shadow-xs transition-colors"
        >
          <Home className="size-4" aria-hidden="true" />
        </Link>

        {categories.map((cat) => {
          const isActive = cat.slug === activeSlug;
          const label = locale === "ar" ? cat.name_ar : cat.name_fr;
          return (
            <Link
              key={cat.id}
              ref={isActive ? activeRef : undefined}
              href={`/c/${cat.slug}`}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-bold whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-brand-green-600 text-white shadow-xs"
                  : "border-brand-green-200 text-ink hover:bg-brand-green-50 border bg-white"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
