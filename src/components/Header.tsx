import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { LanguageSwitch } from "./LanguageSwitch";
import { CartButton } from "./CartButton";

export function Header() {
  const t = useTranslations("header");
  const tBrand = useTranslations("brand");

  return (
    <header className="border-brand-green-100 bg-background/95 sticky top-0 z-40 border-b backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
        <Link
          href="/"
          aria-label={t("homeAria")}
          className="flex min-h-11 items-center gap-2.5 rounded-lg pe-2 transition-opacity hover:opacity-90"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo.jpg"
            alt={tBrand("name")}
            width={44}
            height={44}
            className="size-11 shrink-0 rounded-lg object-contain"
          />
          <span className="text-brand-green-800 text-lg font-extrabold tracking-tight sm:text-xl">
            {tBrand("name")}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <LanguageSwitch />
          <CartButton />
        </div>
      </div>
    </header>
  );
}
