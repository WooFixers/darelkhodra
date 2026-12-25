"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Check,
  CheckCircle2,
  MessageCircle,
  Package,
  Truck,
} from "lucide-react";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { z } from "zod";
import { siteConfig, type Locale } from "@/config/site";
import { moroccanPhoneRegex, normalizeMoroccanPhone } from "@/lib/validation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type PackId = "199" | "299";

const packOrderSchema = z.object({
  name: z.string().trim().min(1, "required").max(120),
  phone: z
    .string()
    .trim()
    .transform(normalizeMoroccanPhone)
    .refine((val) => moroccanPhoneRegex.test(val), "invalidPhone"),
  address: z.string().trim().min(1, "required").max(500),
});

export function PackOrderSection() {
  const locale = useLocale() as Locale;
  const t = useTranslations("pack");
  const tErrors = useTranslations("errors");
  const messages = useMessages() as {
    pack?: { items?: string[]; items299?: string[] };
  };

  const [selectedPack, setSelectedPack] = useState<PackId>("299");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    address?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  const is299 = selectedPack === "299";
  const packTitle = is299 ? t("title299") : t("title");
  const packPrice = is299 ? t("price299") : t("price");
  const contentsTitle = is299 ? t("contentsTitle299") : t("contentsTitle");
  const submitLabel = is299 ? t("submit299") : t("submit");
  const packItems = is299
    ? (messages.pack?.items299 ?? [])
    : (messages.pack?.items ?? []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = packOrderSchema.safeParse({ name, phone, address });
    if (!parsed.success) {
      const nextErrors: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name") nextErrors.name = tErrors("required");
        if (key === "address") nextErrors.address = tErrors("required");
        if (key === "phone") {
          nextErrors.phone =
            issue.message === "invalidPhone"
              ? tErrors("invalidPhone")
              : tErrors("required");
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const slug = is299 ? "pack-299" : "pack-199";
    const nameAr = is299
      ? "باك العائلة دار الخضرة (299 درهم - 26.5 كلغ)"
      : "باك دار الخضرة (199 درهم)";
    const nameFr = is299
      ? "Pack Famille XXL Dar El Khodra (299 DH - 26,5 kg)"
      : "Pack Dar El Khodra (199 DH)";

    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          name: parsed.data.name,
          address: parsed.data.address,
          note: `Pack ${selectedPack} DH | WhatsApp: ${parsed.data.phone}`,
          locale,
          items: [
            {
              productId: 0,
              slug,
              name_ar: nameAr,
              name_fr: nameFr,
              unit: "piece",
              qty: 1,
            },
          ],
        }),
      });
    } catch {
      // Never block WhatsApp checkout
    }

    const msg =
      locale === "ar"
        ? [
            `السلام عليكم ${siteConfig.name.ar}، بغيت نطلب:`,
            `- ${nameAr} (توصيل مجاني)`,
            `الاسم: ${parsed.data.name}`,
            `الواتساب: ${parsed.data.phone}`,
            `العنوان: ${parsed.data.address}`,
          ].join("\n")
        : [
            `Bonjour ${siteConfig.name.fr}, je souhaite commander :`,
            `- ${nameFr} (Livraison gratuite)`,
            `Nom : ${parsed.data.name}`,
            `WhatsApp : ${parsed.data.phone}`,
            `Adresse : ${parsed.data.address}`,
          ].join("\n");

    const url = buildWhatsAppUrl(msg);
    setSubmitting(false);
    setSentUrl(url);
    window.location.href = url;
  };

  return (
    <section className="border-brand-green-200 overflow-hidden rounded-3xl border-2 bg-white shadow-md">
      <div className="from-brand-green-700 to-brand-green-800 space-y-3 bg-gradient-to-r px-5 py-4 text-white sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-brand-red-600 flex size-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs">
              <Package className="size-6" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-extrabold text-white sm:text-2xl">
              {packTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-ink inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-3.5 py-1.5 text-xs font-extrabold shadow-sm sm:text-sm">
              <Truck className="size-4 shrink-0" aria-hidden="true" />
              <span>{t("freeDelivery")}</span>
            </span>
            <span className="bg-brand-red-600 rounded-2xl px-4 py-2 text-lg font-extrabold text-white shadow-sm sm:text-xl">
              {packPrice}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {(["299", "199"] as const).map((id) => {
            const active = selectedPack === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSelectedPack(id);
                  setSentUrl(null);
                }}
                className={`min-h-11 rounded-xl px-4 text-xs font-extrabold transition-colors sm:text-sm ${
                  active
                    ? "text-brand-green-900 bg-white shadow-sm"
                    : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {id === "199" ? t("tab199") : t("tab299")}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-7">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6">
            <div className="border-brand-green-200 bg-background flex h-full flex-col overflow-hidden rounded-2xl border">
              <div className="relative min-h-[300px] flex-1 sm:min-h-[340px]">
                <Image
                  src="/images/pack-crates.webp"
                  alt={packTitle}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />
              </div>
              <div className="border-brand-green-100 flex flex-wrap items-center justify-between gap-2 border-t bg-white px-4 py-2.5">
                <span className="text-ink inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-3 py-1 text-xs font-extrabold shadow-xs">
                  <Truck className="size-4 shrink-0" aria-hidden="true" />
                  <span>{t("freeDelivery")}</span>
                </span>
                <span className="bg-brand-red-600 rounded-xl px-3 py-1 text-sm font-extrabold text-white shadow-xs">
                  {packPrice}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            {sentUrl ? (
              <div className="border-brand-green-200 bg-brand-green-50 flex h-full flex-col justify-center space-y-4 rounded-2xl border p-5 text-center">
                <CheckCircle2
                  className="text-brand-green-600 mx-auto size-12"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h3 className="text-brand-green-900 text-lg font-extrabold">
                    {t("sentTitle")}
                  </h3>
                  <p className="text-brand-green-800 text-sm">
                    {t("sentSubtitle")}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <a
                    href={sentUrl}
                    className="bg-brand-green-600 hover:bg-brand-green-700 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    <span>{t("retry")}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSentUrl(null)}
                    className="border-brand-green-200 text-ink inline-flex min-h-11 items-center justify-center rounded-xl border bg-white px-4 text-xs font-bold"
                  >
                    {t("newOrder")}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="border-brand-green-100 bg-background flex h-full flex-col justify-between space-y-3 rounded-2xl border p-4 sm:p-5"
              >
                <div className="space-y-3">
                  <h3 className="text-brand-green-800 text-base font-extrabold">
                    {t("formTitle")}
                  </h3>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label
                        htmlFor="pack-name"
                        className="text-ink block text-xs font-bold sm:text-sm"
                      >
                        {t("nameLabel")} *
                      </label>
                      <input
                        id="pack-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t("namePlaceholder")}
                        required
                        className="border-brand-green-200 text-ink focus:border-brand-green-600 min-h-11 w-full rounded-xl border bg-white px-3 text-sm focus:outline-none"
                      />
                      {errors.name ? (
                        <p className="text-brand-red-600 text-xs font-semibold">
                          {errors.name}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="pack-phone"
                        className="text-ink block text-xs font-bold sm:text-sm"
                      >
                        {t("phoneLabel")} *
                      </label>
                      <input
                        id="pack-phone"
                        type="tel"
                        dir="ltr"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t("phonePlaceholder")}
                        required
                        className="border-brand-green-200 text-ink focus:border-brand-green-600 min-h-11 w-full rounded-xl border bg-white px-3 text-sm focus:outline-none"
                      />
                      {errors.phone ? (
                        <p className="text-brand-red-600 text-xs font-semibold">
                          {errors.phone}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="pack-address"
                      className="text-ink block text-xs font-bold sm:text-sm"
                    >
                      {t("addressLabel")} *
                    </label>
                    <textarea
                      id="pack-address"
                      rows={2}
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t("addressPlaceholder")}
                      required
                      className="border-brand-green-200 text-ink focus:border-brand-green-600 w-full rounded-xl border bg-white p-3 text-sm focus:outline-none"
                    />
                    {errors.address ? (
                      <p className="text-brand-red-600 text-xs font-semibold">
                        {errors.address}
                      </p>
                    ) : null}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-brand-red-600 hover:bg-brand-red-700 active:bg-brand-red-800 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold text-white shadow-xs transition-colors disabled:opacity-60"
                >
                  <MessageCircle
                    className="size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{submitting ? "..." : submitLabel}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="border-brand-green-100 space-y-3 border-t pt-5">
          <h3 className="text-brand-green-800 text-sm font-extrabold sm:text-base">
            {contentsTitle}
          </h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {packItems.map((item) => (
              <li
                key={item}
                className="border-brand-green-100 bg-background text-ink flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold"
              >
                <Check
                  className="text-brand-green-600 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
