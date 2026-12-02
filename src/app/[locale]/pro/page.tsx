import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { B2bForm } from "@/components/B2bForm";
import type { Locale } from "@/config/site";
import { buildLocaleAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.pro" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildLocaleAlternates(locale as Locale, "/pro"),
  };
}

export default async function ProPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pro");

  const benefits = [
    t("benefits.freshness"),
    t("benefits.quality"),
    t("benefits.delivery"),
    t("benefits.price"),
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="border-brand-green-100 space-y-3 rounded-3xl border bg-white p-6 shadow-xs">
        <h1 className="text-brand-green-800 text-2xl font-extrabold sm:text-3xl">
          {t("heading")}
        </h1>
        <p className="text-ink/85 text-base leading-relaxed">{t("pitch")}</p>
        <ul className="grid gap-2.5 pt-2 sm:grid-cols-2">
          {benefits.map((benefit) => (
            <li
              key={benefit}
              className="bg-brand-green-50 text-brand-green-900 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold"
            >
              <CheckCircle2
                className="text-brand-green-600 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </section>

      <B2bForm />
    </div>
  );
}
