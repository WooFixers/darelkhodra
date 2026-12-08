import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { siteConfig } from "@/config/site";
import { ContactBlock } from "./ContactBlock";

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

export function Footer() {
  const t = useTranslations("footer");
  const tBrand = useTranslations("brand");
  const tAbout = useTranslations("about");

  const socialEntries = [
    {
      key: "Instagram",
      url: siteConfig.social.instagram,
      Icon: InstagramIcon,
    },
    {
      key: "Facebook",
      url: siteConfig.social.facebook,
      Icon: FacebookIcon,
    },
    {
      key: "TikTok",
      url: siteConfig.social.tiktok,
      Icon: TikTokIcon,
    },
  ].filter((s) => s.url.trim().length > 0);

  return (
    <footer className="border-brand-green-100 mt-auto border-t bg-white">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 md:grid-cols-3">
        <div className="space-y-3">
          <h2 className="text-brand-green-800 text-base font-bold">
            {t("contactTitle")}
          </h2>
          <ContactBlock />
        </div>

        <div className="space-y-3">
          <h2 className="text-brand-green-800 text-base font-bold">
            {t("linksTitle")}
          </h2>
          <nav className="flex flex-col gap-2">
            <Link
              href="/pro"
              className="border-brand-green-100 bg-brand-green-50/50 text-ink hover:text-brand-red-600 inline-flex min-h-12 w-full items-center rounded-xl border px-4 text-sm font-bold"
            >
              {t("b2bLink")}
            </Link>
            <Link
              href="/about"
              className="border-brand-green-100 bg-brand-green-50/50 text-ink hover:text-brand-red-600 inline-flex min-h-12 w-full items-center rounded-xl border px-4 text-sm font-bold"
            >
              {t("aboutLink")}
            </Link>
          </nav>

          {socialEntries.length > 0 ? (
            <div className="flex flex-wrap gap-2.5 pt-2">
              {socialEntries.map(({ key, url, Icon }) => (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={key}
                  title={key}
                  className="border-brand-green-200 bg-brand-green-50 text-brand-green-800 hover:bg-brand-green-100 hover:text-brand-red-600 inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border transition-colors"
                >
                  <Icon />
                </a>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-3">
          <h2 className="text-brand-green-800 text-base font-bold">
            {tAbout("mapTitle")}
          </h2>
          <div className="border-brand-green-100 overflow-hidden rounded-2xl border">
            <iframe
              src={siteConfig.mapsEmbedUrl}
              title={tAbout("mapTitle")}
              className="h-48 w-full border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>
      </div>

      <div className="border-brand-green-100 bg-background text-ink/65 border-t py-4 text-center text-xs">
        <div className="mx-auto max-w-5xl px-4">
          {tBrand("name")} — {t("rights")}
        </div>
      </div>
    </footer>
  );
}
