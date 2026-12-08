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
    ar: "كل يوم ما عدا الجمعة، 8:00 – 22:00",
    fr: "Tous les jours sauf vendredi, 8h – 22h",
  },
  social: {
    instagram: "https://instagram.com/darelkhodra",
    facebook: "https://facebook.com/darelkhodra",
    tiktok: "https://tiktok.com/@darelkhodra",
  },
  domain: "www.darelkhodra.ma",
  mapsEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3398.3560831166146!2d-8.0401701!3d31.596701300000003!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xdafe9111d629281%3A0x2063c32c44cec9bc!2z2K_Yp9ixINin2YTYrti22LHYqQ!5e0!3m2!1sen!2sma!4v1796732457884!5m2!1sen!2sma",
  mapsUrl: "https://maps.app.goo.gl/Cn5Wtz6HrbP1ZyPPA",
  geo: {
    latitude: 31.5967013,
    longitude: -8.0401701,
  },
  defaultLocale: "ar" as const,
  locales: ["ar", "fr"] as const,
} as const;

export type Locale = (typeof siteConfig.locales)[number];
