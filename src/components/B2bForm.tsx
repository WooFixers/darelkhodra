"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/config/site";
import { BUSINESS_TYPES } from "@/lib/validation";
import {
  submitB2bRequest,
  type B2bActionState,
} from "@/app/[locale]/pro/actions";

const initialState: B2bActionState = { status: "idle" };

export function B2bForm() {
  const locale = useLocale() as Locale;
  const t = useTranslations("pro.form");
  const tButtons = useTranslations("buttons");
  const tErrors = useTranslations("errors");

  const [state, formAction, isPending] = useActionState(
    submitB2bRequest,
    initialState
  );

  if (state.status === "success") {
    return (
      <div className="border-brand-green-200 bg-brand-green-50 rounded-3xl border p-6 text-center sm:p-8">
        <CheckCircle2
          className="text-brand-green-600 mx-auto size-12"
          aria-hidden="true"
        />
        <h2 className="text-brand-green-900 mt-3 text-xl font-extrabold">
          {t("successTitle")}
        </h2>
        <p className="text-brand-green-800 mt-1.5 text-sm">
          {t("successSubtitle")}
        </p>
      </div>
    );
  }

  const getFieldError = (
    key: "business_name" | "phone" | "business_type" | "message"
  ) => {
    const code = state.fieldErrors?.[key];
    if (!code) return null;
    if (code === "invalidPhone") return tErrors("invalidPhone");
    return tErrors("required");
  };

  return (
    <form
      action={formAction}
      noValidate
      className="border-brand-green-100 space-y-4 rounded-3xl border bg-white p-5 shadow-xs sm:p-6"
    >
      <input type="hidden" name="locale" value={locale} />

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="b2b-website">Website</label>
        <input
          id="b2b-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="space-y-1">
        <h2 className="text-brand-green-800 text-lg font-extrabold sm:text-xl">
          {t("title")}
        </h2>
        <p className="text-ink/75 text-sm font-medium">{t("subtitle")}</p>
      </div>

      {state.status === "error" && state.errorKey ? (
        <div className="border-brand-red-200 bg-brand-red-50 text-brand-red-800 rounded-xl border p-3 text-sm font-semibold">
          {state.errorKey === "rateLimit"
            ? t("rateLimitError")
            : tErrors("generic")}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="b2b-business-name"
            className="text-ink block text-sm font-bold"
          >
            {t("businessNameLabel")} *
          </label>
          <input
            id="b2b-business-name"
            name="business_name"
            type="text"
            required
            placeholder={t("businessNamePlaceholder")}
            className="border-brand-green-200 bg-background text-ink focus:border-brand-green-600 min-h-11 w-full rounded-xl border px-3.5 text-base focus:outline-none"
          />
          {getFieldError("business_name") ? (
            <p className="text-brand-red-600 text-xs font-semibold">
              {getFieldError("business_name")}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="b2b-contact-name"
            className="text-ink block text-sm font-bold"
          >
            {t("contactNameLabel")}
          </label>
          <input
            id="b2b-contact-name"
            name="contact_name"
            type="text"
            placeholder={t("contactNamePlaceholder")}
            className="border-brand-green-200 bg-background text-ink focus:border-brand-green-600 min-h-11 w-full rounded-xl border px-3.5 text-base focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="b2b-phone"
            className="text-ink block text-sm font-bold"
          >
            {t("phoneLabel")} *
          </label>
          <input
            id="b2b-phone"
            name="phone"
            type="tel"
            dir="ltr"
            required
            placeholder="06 00 00 00 00"
            className="border-brand-green-200 bg-background text-ink focus:border-brand-green-600 min-h-11 w-full rounded-xl border px-3.5 text-base focus:outline-none"
          />
          {getFieldError("phone") ? (
            <p className="text-brand-red-600 text-xs font-semibold">
              {getFieldError("phone")}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="b2b-business-type"
            className="text-ink block text-sm font-bold"
          >
            {t("businessTypeLabel")} *
          </label>
          <select
            id="b2b-business-type"
            name="business_type"
            defaultValue="restaurant"
            className="border-brand-green-200 bg-background text-ink focus:border-brand-green-600 min-h-11 w-full rounded-xl border px-3.5 text-base focus:outline-none"
          >
            {BUSINESS_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`types.${type}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="b2b-message"
          className="text-ink block text-sm font-bold"
        >
          {t("messageLabel")} *
        </label>
        <textarea
          id="b2b-message"
          name="message"
          rows={4}
          required
          placeholder={t("messagePlaceholder")}
          className="border-brand-green-200 bg-background text-ink focus:border-brand-green-600 w-full rounded-xl border p-3.5 text-base focus:outline-none"
        />
        {getFieldError("message") ? (
          <p className="text-brand-red-600 text-xs font-semibold">
            {getFieldError("message")}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="bg-brand-red-600 hover:bg-brand-red-700 inline-flex min-h-12 w-full items-center justify-center rounded-xl px-6 text-base font-extrabold text-white shadow-xs transition-colors disabled:opacity-60"
      >
        {isPending ? "..." : tButtons("submit")}
      </button>
    </form>
  );
}
