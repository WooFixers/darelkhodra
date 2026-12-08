import type { Metadata } from "next";
import { siteConfig, type Locale } from "@/config/site";

export function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? `https://${siteConfig.domain}`;
}

export function buildLocaleAlternates(
  locale: Locale,
  path: string = ""
): Metadata["alternates"] {
  const normalized = path.startsWith("/") || path === "" ? path : `/${path}`;
  return {
    canonical: `/${locale}${normalized}`,
    languages: {
      ar: `/ar${normalized}`,
      fr: `/fr${normalized}`,
      "x-default": `/ar${normalized}`,
    },
  };
}

export type MarrakechArea = {
  slug: string;
  name_fr: string;
  name_ar: string;
};

export const MARRAKECH_AREAS: MarrakechArea[] = [
  { slug: "gueliz", name_fr: "Guéliz", name_ar: "جليز" },
  { slug: "hivernage", name_fr: "Hivernage", name_ar: "هيفرناج" },
  { slug: "medina", name_fr: "Médina", name_ar: "المدينة العتيقة" },
  { slug: "palmeraie", name_fr: "Palmeraie", name_ar: "النخيل" },
  { slug: "targa", name_fr: "Targa", name_ar: "تاركة" },
  { slug: "agdal", name_fr: "Agdal", name_ar: "أكدال" },
  { slug: "semalia", name_fr: "Semlalia", name_ar: "السملالية" },
  { slug: "daoudiate", name_fr: "Daoudiate", name_ar: "الداوديات" },
  { slug: "massira", name_fr: "Massira", name_ar: "المسيرة" },
  { slug: "amelkis", name_fr: "Amelkis", name_ar: "أملكيس" },
  { slug: "sidi-ghanem", name_fr: "Sidi Ghanem", name_ar: "سيدي غانم" },
  { slug: "hay-mohammadi", name_fr: "Hay Mohammadi", name_ar: "الحي المحمدي" },
];

export function getMarrakechArea(slug: string): MarrakechArea | undefined {
  return MARRAKECH_AREAS.find((a) => a.slug === slug);
}

export function buildLocalBusinessJsonLd(locale: Locale, areaServed?: string) {
  const baseUrl = getBaseUrl();
  const sameAs = [
    siteConfig.social.instagram,
    siteConfig.social.facebook,
    siteConfig.social.tiktok,
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "GroceryStore",
    name: siteConfig.name[locale],
    alternateName:
      locale === "ar" ? siteConfig.name.fr : siteConfig.name.ar,
    description: siteConfig.slogan[locale],
    url: `${baseUrl}/${locale}`,
    telephone: siteConfig.phoneTel,
    image: `${baseUrl}/brand/logo.jpg`,
    knowsLanguage: ["ar", "fr"],
    address: {
      "@type": "PostalAddress",
      addressLocality: siteConfig.city[locale],
      addressCountry: "MA",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.geo.latitude,
      longitude: siteConfig.geo.longitude,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Saturday",
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
        ],
        opens: "08:00",
        closes: "22:00",
      },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: siteConfig.phoneTel,
      contactType: "customer service",
      availableLanguage: ["Arabic", "French"],
    },
    areaServed:
      areaServed ??
      MARRAKECH_AREAS.map((a) => ({
        "@type": "Place",
        name: `${locale === "ar" ? a.name_ar : a.name_fr}, ${siteConfig.city[locale]}`,
      })),
    sameAs,
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; url: string }>
) {
  const baseUrl = getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${baseUrl}${item.url}`,
    })),
  };
}

export function buildFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
