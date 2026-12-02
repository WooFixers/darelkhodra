import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

export default function NotFoundPage() {
  const tErrors = useTranslations("errors");
  const tButtons = useTranslations("buttons");

  return (
    <div className="border-brand-green-100 mx-auto max-w-md rounded-3xl border bg-white p-8 text-center shadow-xs">
      <p className="text-brand-red-600 text-4xl font-extrabold">404</p>
      <h1 className="text-ink mt-2 text-xl font-extrabold">
        {tErrors("notFound")}
      </h1>
      <Link
        href="/"
        className="bg-brand-green-600 hover:bg-brand-green-700 mt-6 inline-flex min-h-11 items-center justify-center rounded-xl px-6 text-sm font-bold text-white"
      >
        {tButtons("continueShopping")}
      </Link>
    </div>
  );
}
