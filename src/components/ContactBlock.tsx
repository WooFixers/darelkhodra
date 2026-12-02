import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { siteConfig, type Locale } from "@/config/site";

export function ContactBlock() {
  const locale = useLocale() as Locale;
  const t = useTranslations("footer");
  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2.5">
        <a
          href={`tel:${siteConfig.phoneTel}`}
          className="border-brand-green-200 bg-brand-green-50 text-brand-green-800 hover:bg-brand-green-100 inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors"
        >
          <Phone className="size-4 shrink-0" aria-hidden="true" />
          <span dir="ltr">{siteConfig.phoneDisplay}</span>
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-brand-green-600 hover:bg-brand-green-700 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors"
        >
          <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{t("whatsappUs")}</span>
        </a>
      </div>
      <ul className="text-ink/80 space-y-1.5 pt-1 text-sm">
        <li className="flex items-center gap-2">
          <MapPin
            className="text-brand-red-600 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>
            {t("cityLabel")}: {siteConfig.city[locale]}
          </span>
        </li>
        <li className="flex items-center gap-2">
          <Clock
            className="text-brand-green-600 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>
            {t("hoursLabel")}: {siteConfig.hours[locale]}
          </span>
        </li>
      </ul>
    </div>
  );
}
