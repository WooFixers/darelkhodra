import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/site";
import {
  getActiveCategories,
  getActiveProducts,
  getCategoryBySlug,
} from "@/db/queries";
import { CategoryTabs } from "@/components/CategoryTabs";
import { ProductCard } from "@/components/ProductCard";
import {
  buildBreadcrumbJsonLd,
  buildLocaleAlternates,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale, category: slug } = await params;
  const cat = await getCategoryBySlug(slug);
  const t = await getTranslations({ locale, namespace: "pages.category" });
  const name = cat ? (locale === "ar" ? cat.name_ar : cat.name_fr) : slug;

  return {
    title: t("title", { name }),
    description: t("description", { name }),
    alternates: buildLocaleAlternates(locale as Locale, `/c/${slug}`),
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category: slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as Locale;

  const cat = await getCategoryBySlug(slug);
  if (!cat) {
    notFound();
  }

  const [allCategories, products] = await Promise.all([
    getActiveCategories(),
    getActiveProducts(cat.id),
  ]);
  const tButtons = await getTranslations("buttons");
  const tCatalog = await getTranslations("catalog");
  const categoryName = typedLocale === "ar" ? cat.name_ar : cat.name_fr;

  const tNav = await getTranslations("nav");
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: tNav("home"), url: `/${typedLocale}` },
    { name: categoryName, url: `/${typedLocale}/c/${cat.slug}` },
  ]);

  return (
    <section className="space-y-5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CategoryTabs
        categories={allCategories}
        activeSlug={cat.slug}
        locale={typedLocale}
        homeLabel={tNav("home")}
      />

      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="border-brand-green-200 text-brand-green-800 hover:bg-brand-green-50 inline-flex min-h-11 items-center gap-1.5 rounded-xl border bg-white px-3 text-sm font-bold shadow-xs transition-colors"
        >
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
          <span>{tButtons("back")}</span>
        </Link>
        <h1 className="text-brand-green-800 text-2xl font-extrabold">
          {categoryName}
        </h1>
      </div>

      {products.length === 0 ? (
        <p className="border-brand-green-100 text-ink/75 rounded-2xl border bg-white p-6 text-center text-sm font-semibold">
          {tCatalog("emptyCategory")}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              slug={product.slug}
              categorySlug={cat.slug}
              nameAr={product.name_ar}
              nameFr={product.name_fr}
              unit={product.unit}
              step={product.step}
              minQty={product.min_qty}
              image={product.image}
            />
          ))}
        </div>
      )}
    </section>
  );
}
