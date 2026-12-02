import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  ListChecks,
  MessageCircle,
  ShoppingBasket,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { siteConfig, type Locale } from "@/config/site";
import { getActiveCategories } from "@/db/queries";
import { CategoryCard } from "@/components/CategoryCard";
import {
  buildLocalBusinessJsonLd,
  buildLocaleAlternates,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.home" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildLocaleAlternates(locale as Locale, ""),
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as Locale;

  const t = await getTranslations("pages.home");
  const tBrand = await getTranslations("brand");
  const categories = await getActiveCategories();

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildLocalBusinessJsonLd(typedLocale)),
        }}
      />
      <section className="border-brand-green-100 from-brand-green-50 rounded-3xl border bg-gradient-to-b to-white px-5 py-5 shadow-xs sm:px-8 sm:py-8">
        <div className="flex flex-col items-center gap-3 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo.jpg"
            alt={tBrand("name")}
            width={112}
            height={112}
            className="size-20 rounded-2xl object-contain sm:size-28"
          />
          <h1 className="text-brand-green-800 text-2xl font-extrabold sm:text-3xl">
            {tBrand("name")}
          </h1>
          <p className="bg-brand-red-50 text-brand-red-700 inline-block rounded-full px-4 py-1 text-sm font-bold">
            {tBrand("slogan")}
          </p>
          <p className="text-ink/80 text-sm font-semibold sm:text-base">
            {t("heroSubtitle", { city: siteConfig.city[typedLocale] })}
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-brand-green-800 text-xl font-extrabold sm:text-2xl">
          {t("heading")}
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

      <section className="space-y-3">
        <h2 className="text-brand-green-800 text-base font-extrabold">
          {t("howTitle")}
        </h2>
        <ol className="grid grid-cols-3 gap-2">
          {[
            { Icon: ShoppingBasket, label: t("step1") },
            { Icon: ListChecks, label: t("step2") },
            { Icon: MessageCircle, label: t("step3") },
          ].map(({ Icon, label }, i) => (
            <li
              key={label}
              className="border-brand-green-100 flex flex-col items-center gap-2 rounded-2xl border bg-white px-2 py-3 text-center shadow-xs"
            >
              <span className="bg-brand-red-600 flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white">
                {i + 1}
              </span>
              <Icon
                className="text-brand-green-600 size-6"
                aria-hidden="true"
              />
              <span className="text-ink text-xs leading-snug font-bold sm:text-sm">
                {label}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-brand-green-200 bg-brand-green-50 rounded-2xl border p-5 sm:flex sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-start gap-3">
          <div className="bg-brand-green-600 flex size-11 shrink-0 items-center justify-center rounded-xl text-white">
            <Building2 className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-brand-green-900 text-base font-extrabold">
              {t("b2bTitle")}
            </h2>
            <p className="text-brand-green-800/85 text-sm">
              {t("b2bSubtitle")}
            </p>
          </div>
        </div>
        <Link
          href="/pro"
          className="bg-brand-green-700 hover:bg-brand-green-800 mt-4 inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-white transition-colors sm:mt-0"
        >
          <span>{t("b2bCta")}</span>
          <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
