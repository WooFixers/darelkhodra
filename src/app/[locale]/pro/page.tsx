import type { Metadata } from "next";
import {
  ArrowDown,
  Building2,
  CheckCircle2,
  Coffee,
  Hotel,
  Phone,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { B2bForm } from "@/components/B2bForm";
import { siteConfig, type Locale } from "@/config/site";
import { getActiveCategories } from "@/db/queries";
import { buildLocaleAlternates } from "@/lib/seo";

export const dynamic = "force-dynamic";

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
  const typedLocale = locale as Locale;

  const [t, tFooter, categories] = await Promise.all([
    getTranslations("pro"),
    getTranslations("footer"),
    getActiveCategories(),
  ]);

  const segments = [
    { Icon: UtensilsCrossed, label: t("segments.restaurants") },
    { Icon: Hotel, label: t("segments.hotels") },
    { Icon: Building2, label: t("segments.riads") },
    { Icon: Coffee, label: t("segments.cafes") },
  ];

  const benefits = [
    t("benefits.freshness"),
    t("benefits.quality"),
    t("benefits.delivery"),
    t("benefits.price"),
  ];

  const steps = [t("steps.s1"), t("steps.s2"), t("steps.s3")];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <section className="from-brand-green-800 to-brand-green-900 space-y-4 rounded-3xl bg-gradient-to-br p-6 text-white shadow-md sm:p-8">
        <span className="bg-brand-red-600 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold text-white">
          <Sparkles className="size-3.5" aria-hidden="true" />
          <span>{t("badge")}</span>
        </span>

        <h1 className="text-2xl leading-tight font-extrabold text-white sm:text-3xl">
          {t("heading")}
        </h1>

        <p className="text-brand-green-100 max-w-2xl text-sm leading-relaxed sm:text-base">
          {t("pitch")}
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href="#b2b-form"
            className="bg-brand-red-600 hover:bg-brand-red-700 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-extrabold text-white shadow-sm transition-colors sm:text-base"
          >
            <span>{t("ctaJump")}</span>
            <ArrowDown className="size-4" aria-hidden="true" />
          </a>

          <a
            href={`tel:${siteConfig.phoneTel}`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/20 sm:text-base"
          >
            <Phone className="size-4" aria-hidden="true" />
            <span>{tFooter("callUs")}:</span>
            <span dir="ltr">{siteConfig.phoneDisplay}</span>
          </a>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-brand-green-800 text-lg font-extrabold">
          {t("segmentsTitle")}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {segments.map(({ Icon, label }) => (
            <div
              key={label}
              className="border-brand-green-100 flex flex-col items-center gap-2 rounded-2xl border bg-white p-4 text-center shadow-xs"
            >
              <div className="bg-brand-green-50 text-brand-green-700 flex size-11 items-center justify-center rounded-xl">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <span className="text-ink text-sm font-bold">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="border-brand-green-100 space-y-4 rounded-3xl border bg-white p-6 shadow-xs">
        <h2 className="text-brand-green-800 text-lg font-extrabold">
          {t("benefitsTitle")}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {benefits.map((benefit) => (
            <li
              key={benefit}
              className="bg-brand-green-50 text-brand-green-900 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-bold"
            >
              <CheckCircle2
                className="text-brand-green-600 size-5 shrink-0"
                aria-hidden="true"
              />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-brand-green-800 text-lg font-extrabold">
          {t("catalogTitle")}
        </h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/c/${cat.slug}`}
              className="border-brand-green-200 text-brand-green-900 hover:bg-brand-green-50 inline-flex min-h-11 items-center rounded-full border bg-white px-4 text-sm font-bold shadow-xs transition-colors"
            >
              {typedLocale === "ar" ? cat.name_ar : cat.name_fr}
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-brand-green-800 text-lg font-extrabold">
          {t("stepsTitle")}
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {steps.map((label, idx) => (
            <li
              key={label}
              className="border-brand-green-100 flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-xs"
            >
              <span className="bg-brand-red-600 flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white">
                {idx + 1}
              </span>
              <span className="text-ink pt-1 text-sm font-bold">{label}</span>
            </li>
          ))}
        </ol>
      </section>

      <div id="b2b-form" className="scroll-mt-20">
        <B2bForm />
      </div>
    </div>
  );
}
