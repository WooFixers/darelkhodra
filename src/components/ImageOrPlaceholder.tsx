import Image from "next/image";
import { Apple, Carrot, Drumstick, ShoppingBasket } from "lucide-react";

type ImageOrPlaceholderProps = {
  src?: string | null;
  alt: string;
  categorySlug?: string;
  className?: string;
  sizes?: string;
};

const CATEGORY_STYLES: Record<
  string,
  { bg: string; iconColor: string; Icon: typeof Carrot }
> = {
  legumes: {
    bg: "bg-brand-green-50",
    iconColor: "text-brand-green-600",
    Icon: Carrot,
  },
  fruits: {
    bg: "bg-brand-red-50",
    iconColor: "text-brand-red-600",
    Icon: Apple,
  },
  poulet: {
    bg: "bg-amber-50",
    iconColor: "text-amber-700",
    Icon: Drumstick,
  },
  volaille: {
    bg: "bg-amber-50",
    iconColor: "text-amber-700",
    Icon: Drumstick,
  },
  dinde: {
    bg: "bg-amber-50",
    iconColor: "text-amber-700",
    Icon: Drumstick,
  },
  miel: {
    bg: "bg-amber-50",
    iconColor: "text-amber-600",
    Icon: ShoppingBasket,
  },
  "olives-oeufs-khlii": {
    bg: "bg-brand-green-50",
    iconColor: "text-brand-green-700",
    Icon: ShoppingBasket,
  },
};

export function ImageOrPlaceholder({
  src,
  alt,
  categorySlug,
  className = "",
  sizes = "(max-width: 640px) 50vw, 25vw",
}: ImageOrPlaceholderProps) {
  const style = (categorySlug && CATEGORY_STYLES[categorySlug]) || {
    bg: "bg-brand-green-50",
    iconColor: "text-brand-green-700",
    Icon: ShoppingBasket,
  };
  const { Icon } = style;
  const initial = alt.trim().charAt(0);

  return (
    <div
      className={`relative aspect-square w-full overflow-hidden rounded-xl ${style.bg} ${className}`}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-3">
          <Icon
            className={`size-12 stroke-[1.75] ${style.iconColor}`}
            aria-hidden="true"
          />
          {initial ? (
            <span
              className={`text-sm font-bold opacity-75 ${style.iconColor}`}
              aria-hidden="true"
            >
              {initial}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
