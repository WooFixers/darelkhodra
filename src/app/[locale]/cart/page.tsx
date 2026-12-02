import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CartClient } from "@/components/CartClient";
import type { Locale } from "@/config/site";
import { buildLocaleAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.cart" });
  return {
    title: t("title"),
    description: t("description"),
    robots: { index: false, follow: true },
    alternates: buildLocaleAlternates(locale as Locale, "/cart"),
  };
}

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("cart");

  return (
    <section className="space-y-5">
      <h1 className="text-brand-green-800 text-2xl font-extrabold">
        {t("title")}
      </h1>
      <CartClient />
    </section>
  );
}
