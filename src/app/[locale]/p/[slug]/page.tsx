import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Truck } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { siteConfig, type Locale } from "@/config/site";
import { getProductBySlug, getRelatedProducts } from "@/db/queries";
import {
  buildBreadcrumbJsonLd,
  buildLocaleAlternates,
  getBaseUrl,
} from "@/lib/seo";
import { ImageOrPlaceholder } from "@/components/ImageOrPlaceholder";
import { ProductPurchaseBox } from "@/components/ProductPurchaseBox";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const typedLocale = locale as Locale;
  const found = await getProductBySlug(slug);
  if (!found) return {};

  const t = await getTranslations({ locale, namespace: "productPage" });
  const name =
    typedLocale === "ar" ? found.product.name_ar : found.product.name_fr;
  const city = siteConfig.city[typedLocale];
  const imageUrl = found.product.image ?? "/brand/logo.jpg";

  return {
    title: t("metaTitle", { name, city }),
    description: t("metaDescription", { name, city }),
    alternates: buildLocaleAlternates(typedLocale, `/p/${slug}`),
    openGraph: {
      title: t("metaTitle", { name, city }),
      description: t("metaDescription", { name, city }),
      images: [imageUrl],
    },
  };
}

export default async function ProductSeoPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as Locale;

  const found = await getProductBySlug(slug);
  if (!found) {
    notFound();
  }

  const { product, category } = found;
  const related = await getRelatedProducts(category.id, product.id, 4);

  const t = await getTranslations("productPage");
  const tNav = await getTranslations("nav");
  const tUnits = await getTranslations("units");
  const tButtons = await getTranslations("buttons");

  const productName = typedLocale === "ar" ? product.name_ar : product.name_fr;
  const categoryName =
    typedLocale === "ar" ? category.name_ar : category.name_fr;
  const city = siteConfig.city[typedLocale];
  const baseUrl = getBaseUrl();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: tNav("home"), url: `/${typedLocale}` },
    { name: categoryName, url: `/${typedLocale}/c/${category.slug}` },
    { name: productName, url: `/${typedLocale}/p/${product.slug}` },
  ]);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: productName,
    category: categoryName,
    image: product.image
      ? `${baseUrl}${product.image}`
      : `${baseUrl}/brand/logo.jpg`,
    brand: {
      "@type": "Brand",
      name: siteConfig.name[typedLocale],
    },
  };

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm">
        <Link
          href={`/c/${category.slug}`}
          className="border-brand-green-200 text-brand-green-800 hover:bg-brand-green-50 inline-flex min-h-11 items-center gap-1.5 rounded-xl border bg-white px-3 font-bold shadow-xs"
        >
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
          <span>{tButtons("back")}</span>
        </Link>
        <span className="text-ink/50">/</span>
        <Link
          href={`/c/${category.slug}`}
          className="text-brand-green-800 font-semibold hover:underline"
        >
          {categoryName}
        </Link>
      </nav>

      <section className="border-brand-green-100 grid gap-6 rounded-3xl border bg-white p-5 shadow-xs md:grid-cols-12 md:p-8">
        <div className="md:col-span-5">
          <ImageOrPlaceholder
            src={product.image}
            alt={productName}
            categorySlug={category.slug}
            sizes="(max-width: 768px) 100vw, 40vw"
          />
        </div>

        <div className="flex flex-col justify-center space-y-4 md:col-span-7">
          <div className="space-y-1.5">
            <span className="bg-brand-green-50 text-brand-green-800 inline-block rounded-lg px-2.5 py-1 text-xs font-bold">
              {categoryName}
            </span>
            <h1 className="text-brand-green-900 text-2xl font-extrabold sm:text-3xl">
              {productName}
            </h1>
            <p className="text-ink/75 text-sm font-semibold">
              {t("unitLabel", { unit: tUnits(product.unit) })}
            </p>
          </div>

          <p className="bg-brand-green-50 text-brand-green-900 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold">
            <Truck className="size-4 shrink-0" aria-hidden="true" />
            <span>{t("deliveryNote", { city })}</span>
          </p>

          <ProductPurchaseBox
            id={product.id}
            slug={product.slug}
            nameAr={product.name_ar}
            nameFr={product.name_fr}
            unit={product.unit}
            step={product.step}
            minQty={product.min_qty}
          />
        </div>
      </section>

      {related.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-brand-green-800 text-xl font-extrabold">
            {t("relatedHeading")}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                id={item.id}
                slug={item.slug}
                categorySlug={category.slug}
                nameAr={item.name_ar}
                nameFr={item.name_fr}
                unit={item.unit}
                step={item.step}
                minQty={item.min_qty}
                image={item.image}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
