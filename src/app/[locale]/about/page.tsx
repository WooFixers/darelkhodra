import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { siteConfig, type Locale } from "@/config/site";
import { ContactBlock } from "@/components/ContactBlock";
import {
  MARRAKECH_AREAS,
  buildFaqJsonLd,
  buildLocaleAlternates,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.about" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildLocaleAlternates(locale as Locale, "/about"),
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as Locale;
  const t = await getTranslations("about");
  const tBrand = await getTranslations("brand");
  const tFooter = await getTranslations("footer");
  const tArea = await getTranslations("areaPage");

  const faqs = [
    { question: t("faq.q1"), answer: t("faq.a1") },
    { question: t("faq.q2"), answer: t("faq.a2") },
    { question: t("faq.q3"), answer: t("faq.a3") },
    { question: t("faq.q4"), answer: t("faq.a4") },
    { question: t("faq.q5"), answer: t("faq.a5") },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildFaqJsonLd(faqs)),
        }}
      />
      <section className="border-brand-green-100 space-y-4 rounded-3xl border bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo.jpg"
            alt={tBrand("name")}
            width={112}
            height={112}
            className="size-24 rounded-2xl object-contain sm:size-28"
          />
          <h1 className="text-brand-green-800 text-2xl font-extrabold sm:text-3xl">
            {t("heading")}
          </h1>
          <p className="bg-brand-red-50 text-brand-red-700 inline-block rounded-full px-4 py-1 text-sm font-bold">
            {tBrand("slogan")}
          </p>
        </div>

        <p className="text-ink/85 text-base leading-relaxed">{t("story")}</p>
      </section>

      <section className="border-brand-green-100 space-y-4 rounded-3xl border bg-white p-6 shadow-xs">
        <h2 className="text-brand-green-800 text-lg font-extrabold">
          {tFooter("contactTitle")}
        </h2>
        <ContactBlock />
        <div className="border-brand-green-100 overflow-hidden rounded-2xl border">
          <iframe
            src={siteConfig.mapsEmbedUrl}
            title={t("mapTitle")}
            className="h-72 w-full border-0 sm:h-80"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </section>

      <section className="border-brand-green-100 space-y-3 rounded-3xl border bg-white p-6 shadow-xs">
        <h2 className="text-brand-green-800 text-lg font-extrabold">
          {t("faqHeading")}
        </h2>
        <div className="space-y-2.5">
          {faqs.map((item) => (
            <details
              key={item.question}
              className="border-brand-green-100 bg-background rounded-2xl border p-4"
            >
              <summary className="text-ink cursor-pointer text-sm font-extrabold sm:text-base">
                {item.question}
              </summary>
              <p className="text-ink/80 mt-2 text-sm leading-relaxed">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="border-brand-green-100 space-y-3 rounded-3xl border bg-white p-6 shadow-xs">
        <h2 className="text-brand-green-800 text-lg font-extrabold">
          {tArea("otherAreasHeading", { city: siteConfig.city[typedLocale] })}
        </h2>
        <div className="flex flex-wrap gap-2">
          {MARRAKECH_AREAS.map((area) => (
            <Link
              key={area.slug}
              href={`/livraison/${area.slug}`}
              className="border-brand-green-200 bg-background text-brand-green-900 hover:bg-brand-green-50 inline-flex min-h-11 items-center rounded-xl border px-3.5 text-sm font-semibold"
            >
              {typedLocale === "ar" ? area.name_ar : area.name_fr}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
