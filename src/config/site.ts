export const siteConfig = {
  name: {
    ar: "دار الخضرة",
    fr: "Dar El Khodra",
  },
  slogan: {
    ar: "الجودة والثقة والثمن المناسب",
    fr: "Fraîcheur, confiance et bon prix",
  },
  phoneDisplay: "06 78 01 93 54",
  phoneTel: "+212678019354",
  whatsappNumber: "212678019354",
  city: {
    ar: "مراكش",
    fr: "Marrakech",
  },
  hours: {
    ar: "كل يوم ما عدا الجمعة، 9:00 – 17:00",
    fr: "Tous les jours sauf vendredi, 9h – 17h",
  },
  social: {
    instagram: "https://instagram.com/darelkhodra",
    facebook: "https://facebook.com/darelkhodra",
    tiktok: "https://tiktok.com/@darelkhodra",
  },
  domain: "www.darelkhodra.ma",
  defaultLocale: "ar" as const,
  locales: ["ar", "fr"] as const,
} as const;

export type Locale = (typeof siteConfig.locales)[number];
