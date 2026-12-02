import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { siteConfig, type Locale } from "@/config/site";
import { getActiveCategories } from "@/db/queries";
import {
  MARRAKECH_AREAS,
  buildBreadcrumbJsonLd,
  buildLocalBusinessJsonLd,
  buildLocaleAlternates,
  getMarrakechArea,
} from "@/lib/seo";
import { CategoryCard } from "@/components/CategoryCard";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return MARRAKECH_AREAS.map((a) => ({ area: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; area: string }>;
}): Promise<Metadata> {
  const { locale, area: areaSlug } = await params;
  const typedLocale = locale as Locale;
  const area = getMarrakechArea(areaSlug);
  if (!area) return {};

  const t = await getTranslations({ locale, namespace: "areaPage" });
  const areaName = typedLocale === "ar" ? area.name_ar : area.name_fr;
  const city = siteConfig.city[typedLocale];

  return {
    title: t("metaTitle", { area: areaName, city }),
    description: t("metaDescription", { area: areaName, city }),
    alternates: buildLocaleAlternates(typedLocale, `/livraison/${area.slug}`),
  };
}

export default async function MarrakechAreaPage({
  params,
}: {
  params: Promise<{ locale: string; area: string }>;
}) {
  const { locale, area: areaSlug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as Locale;

  const area = getMarrakechArea(areaSlug);
  if (!area) {
    notFound();
  }

  const categories = await getActiveCategories();
  const t = await getTranslations("areaPage");
  const tNav = await getTranslations("nav");

  const areaName = typedLocale === "ar" ? area.name_ar : area.name_fr;
  const city = siteConfig.city[typedLocale];

  const businessJsonLd = buildLocalBusinessJsonLd(
    typedLocale,
    `${areaName}, ${city}`
  );
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: tNav("home"), url: `/${typedLocale}` },
    {
      name: `${areaName} — ${city}`,
      url: `/${typedLocale}/livraison/${area.slug}`,
    },
  ]);

  const otherAreas = MARRAKECH_AREAS.filter((a) => a.slug !== area.slug);

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="border-brand-green-100 space-y-3 rounded-3xl border bg-white p-6 shadow-xs sm:p-8">
        <div className="bg-brand-red-50 text-brand-red-700 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold">
          <MapPin className="size-3.5" aria-hidden="true" />
          <span>{city}</span>
        </div>
        <h1 className="text-brand-green-900 text-2xl font-extrabold sm:text-3xl">
          {t("heading", { area: areaName, city })}
        </h1>
        <p className="text-ink/85 text-base leading-relaxed">
          {t("intro", { area: areaName, city })}
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-brand-green-800 text-xl font-extrabold">
          {t("categoriesHeading")}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              slug={cat.slug}
              nameAr={cat.name_ar}
              nameFr={cat.name_fr}
              image={cat.image}
              locale={typedLocale}
            />
          ))}
        </div>
      </section>

      <section className="border-brand-green-100 space-y-3 rounded-2xl border bg-white p-5">
        <h2 className="text-brand-green-800 text-base font-extrabold">
          {t("otherAreasHeading", { city })}
        </h2>
        <div className="flex flex-wrap gap-2">
          {otherAreas.map((other) => (
            <Link
              key={other.slug}
              href={`/livraison/${other.slug}`}
              className="border-brand-green-200 bg-background text-brand-green-900 hover:bg-brand-green-50 inline-flex min-h-11 items-center rounded-xl border px-3.5 text-sm font-semibold"
            >
              {typedLocale === "ar" ? other.name_ar : other.name_fr}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
