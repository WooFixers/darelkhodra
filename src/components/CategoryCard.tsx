import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/site";
import { ImageOrPlaceholder } from "./ImageOrPlaceholder";

type CategoryCardProps = {
  slug: string;
  nameAr: string;
  nameFr: string;
  image: string | null;
  locale: Locale;
};

export function CategoryCard({
  slug,
  nameAr,
  nameFr,
  image,
  locale,
}: CategoryCardProps) {
  const name = locale === "ar" ? nameAr : nameFr;

  return (
    <Link
      href={`/c/${slug}`}
      className="group border-brand-green-100 hover:border-brand-green-300 flex flex-row items-center gap-4 overflow-hidden rounded-2xl border bg-white p-3 shadow-xs transition-all hover:shadow-md active:scale-[0.99] sm:flex-col sm:items-stretch sm:gap-0"
    >
      <div className="w-24 shrink-0 sm:w-full">
        <ImageOrPlaceholder
          src={image}
          alt={name}
          categorySlug={slug}
          sizes="(max-width: 640px) 96px, 33vw"
        />
      </div>
      <div className="flex min-h-11 flex-1 items-center justify-between gap-2 px-1 sm:mt-3">
        <h2 className="text-brand-green-800 text-xl font-extrabold">{name}</h2>
        <ArrowRight
          className="text-brand-red-600 size-6 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
