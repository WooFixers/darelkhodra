"use client";

import { useTranslations } from "next-intl";

export default function LocaleErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const tErrors = useTranslations("errors");
  const tButtons = useTranslations("buttons");

  return (
    <div className="border-brand-red-200 mx-auto max-w-md rounded-3xl border bg-white p-8 text-center shadow-xs">
      <h1 className="text-brand-red-700 text-xl font-extrabold">
        {tErrors("generic")}
      </h1>
      <button
        type="button"
        onClick={reset}
        className="bg-brand-green-600 hover:bg-brand-green-700 mt-6 inline-flex min-h-11 items-center justify-center rounded-xl px-6 text-sm font-bold text-white"
      >
        {tButtons("retryWhatsApp")}
      </button>
    </div>
  );
}
