"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  MessageCircle,
  ShoppingBasket,
  Trash2,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { z } from "zod";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/site";
import { buildOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { useCartStore } from "@/store/cart";
import { QuantityStepper } from "./QuantityStepper";

const CUSTOMER_STORAGE_KEY = "darelkhodra-customer";

const checkoutSchema = z.object({
  name: z.string().trim().min(1),
  address: z.string().trim().min(1),
  note: z.string().optional(),
});

export function CartClient() {
  const locale = useLocale() as Locale;
  const t = useTranslations("cart");
  const tButtons = useTranslations("buttons");
  const tErrors = useTranslations("errors");

  const items = useCartStore((s) => s.items);
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);

  const [mounted, setMounted] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [removedNames, setRemovedNames] = useState<string[]>([]);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    address?: string;
  }>({});
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    try {
      const saved = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          name?: string;
          address?: string;
        };
        if (parsed.name) setName(parsed.name);
        if (parsed.address) setAddress(parsed.address);
      }
    } catch {
      // ignore invalid storage
    }
  }, []);

  useEffect(() => {
    if (!mounted || items.length === 0) return;
    let cancelled = false;
    const ids = items.map((i) => i.productId);

    fetch("/api/products/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { activeIds?: number[] } | null) => {
        if (cancelled || !data?.activeIds) return;
        const activeSet = new Set(data.activeIds);
        const hidden = items.filter((i) => !activeSet.has(i.productId));
        if (hidden.length > 0) {
          hidden.forEach((h) => remove(h.productId));
          setRemovedNames(
            hidden.map((h) => (locale === "ar" ? h.name_ar : h.name_fr))
          );
        }
      })
      .catch(() => {
        // offline or network error: keep cart items
      });

    return () => {
      cancelled = true;
    };
    // Run once after mount when items are loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  if (!mounted) {
    return (
      <div className="border-brand-green-100 text-ink/60 rounded-2xl border bg-white p-6 text-center text-sm">
        ...
      </div>
    );
  }

  if (sentUrl) {
    return (
      <div className="border-brand-green-200 mx-auto max-w-lg rounded-3xl border bg-white p-6 text-center shadow-xs sm:p-8">
        <CheckCircle2
          className="text-brand-green-600 mx-auto size-14"
          aria-hidden="true"
        />
        <h2 className="text-brand-green-800 mt-4 text-2xl font-extrabold">
          {t("thankYouTitle")}
        </h2>
        <p className="text-ink/80 mt-2 text-sm">{t("thankYouSubtitle")}</p>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={sentUrl}
            className="bg-brand-green-600 hover:bg-brand-green-700 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-bold text-white shadow-xs transition-colors"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            <span>{t("didNotOpen")}</span>
          </a>

          <button
            type="button"
            onClick={() => {
              clear();
              setSentUrl(null);
            }}
            className="border-brand-green-200 text-ink hover:bg-brand-green-50 inline-flex min-h-11 items-center justify-center rounded-xl border bg-white px-5 text-sm font-bold transition-colors"
          >
            {t("clearAndDone")}
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg space-y-4">
        {removedNames.length > 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
            {t("removedNotice", { names: removedNames.join(", ") })}
          </div>
        ) : null}

        <div className="border-brand-green-100 rounded-3xl border bg-white p-8 text-center shadow-xs">
          <ShoppingBasket
            className="text-brand-green-300 mx-auto size-14"
            aria-hidden="true"
          />
          <h2 className="text-brand-green-800 mt-4 text-xl font-extrabold">
            {t("emptyTitle")}
          </h2>
          <p className="text-ink/75 mt-2 text-sm">{t("emptySubtitle")}</p>
          <Link
            href="/"
            className="bg-brand-red-600 hover:bg-brand-red-700 mt-6 inline-flex min-h-11 items-center justify-center rounded-xl px-6 text-sm font-bold text-white shadow-xs transition-colors"
          >
            {tButtons("continueShopping")}
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = checkoutSchema.safeParse({ name, address, note });
    if (!parsed.success) {
      const errs: { name?: string; address?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "name") errs.name = tErrors("required");
        if (issue.path[0] === "address") errs.address = tErrors("required");
      }
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    try {
      localStorage.setItem(
        CUSTOMER_STORAGE_KEY,
        JSON.stringify({
          name: parsed.data.name,
          address: parsed.data.address,
        })
      );
    } catch {
      // ignore storage errors
    }

    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          name: parsed.data.name,
          address: parsed.data.address,
          note: parsed.data.note,
          locale,
          items: items.map((i) => ({
            productId: i.productId,
            slug: i.slug,
            name_ar: i.name_ar,
            name_fr: i.name_fr,
            unit: i.unit,
            qty: i.qty,
          })),
        }),
      });
    } catch {
      // Never block WhatsApp checkout if order logging fails
    }

    const message = buildOrderMessage({
      items,
      name: parsed.data.name,
      address: parsed.data.address,
      note: parsed.data.note,
      locale,
    });
    const url = buildWhatsAppUrl(message);
    setSentUrl(url);
    window.location.href = url;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        {removedNames.length > 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
            {t("removedNotice", { names: removedNames.join(", ") })}
          </div>
        ) : null}

        <ul className="space-y-3">
          {items.map((item) => {
            const itemName = locale === "ar" ? item.name_ar : item.name_fr;
            const minQty = item.min_qty > 0 ? item.min_qty : item.step;
            return (
              <li
                key={item.productId}
                className="border-brand-green-100 flex flex-col gap-3 rounded-2xl border bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink text-base font-bold">
                    {itemName}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(item.productId)}
                    aria-label={tButtons("remove")}
                    className="text-ink/60 hover:bg-brand-red-50 hover:text-brand-red-600 inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors sm:hidden"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-full sm:w-48">
                    <QuantityStepper
                      value={item.qty}
                      min={minQty}
                      step={item.step}
                      unit={item.unit}
                      allowBelowMin
                      onChange={(next) => setQty(item.productId, next)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.productId)}
                    aria-label={tButtons("remove")}
                    className="text-ink/60 hover:bg-brand-red-50 hover:text-brand-red-600 hidden min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors sm:inline-flex"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Link
            href="/"
            className="text-brand-green-800 inline-flex min-h-11 items-center text-sm font-bold underline-offset-4 hover:underline"
          >
            {tButtons("continueShopping")}
          </Link>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="border-brand-red-200 text-brand-red-700 hover:bg-brand-red-50 inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-sm font-bold transition-colors"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <span>{tButtons("emptyCart")}</span>
            </button>
          ) : (
            <div className="border-brand-red-200 bg-brand-red-50 flex items-center gap-2 rounded-xl border px-3 py-1.5">
              <span className="text-brand-red-800 text-xs font-bold">
                {t("confirmEmpty")}
              </span>
              <button
                type="button"
                onClick={() => {
                  clear();
                  setConfirmClear(false);
                }}
                className="bg-brand-red-600 min-h-9 rounded-lg px-2.5 text-xs font-bold text-white"
              >
                {t("confirmYes")}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="text-ink min-h-9 rounded-lg bg-white px-2.5 text-xs font-bold"
              >
                {t("confirmCancel")}
              </button>
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="border-brand-green-100 space-y-4 rounded-3xl border bg-white p-5 shadow-xs lg:col-span-5"
      >
        <h2 className="text-brand-green-800 text-lg font-extrabold">
          {t("checkoutTitle")}
        </h2>

        <div className="space-y-1.5">
          <label
            htmlFor="checkout-name"
            className="text-ink block text-sm font-bold"
          >
            {t("nameLabel")} *
          </label>
          <input
            id="checkout-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("namePlaceholder")}
            required
            className="border-brand-green-200 bg-background text-ink focus:border-brand-green-600 min-h-11 w-full rounded-xl border px-3.5 text-base focus:outline-none"
          />
          {fieldErrors.name ? (
            <p className="text-brand-red-600 text-xs font-semibold">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="checkout-address"
            className="text-ink block text-sm font-bold"
          >
            {t("addressLabel")} *
          </label>
          <textarea
            id="checkout-address"
            rows={3}
            autoComplete="street-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={t("addressPlaceholder")}
            required
            className="border-brand-green-200 bg-background text-ink focus:border-brand-green-600 w-full rounded-xl border p-3.5 text-base focus:outline-none"
          />
          {fieldErrors.address ? (
            <p className="text-brand-red-600 text-xs font-semibold">
              {fieldErrors.address}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="checkout-note"
            className="text-ink block text-sm font-bold"
          >
            {t("noteLabel")}
          </label>
          <input
            id="checkout-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("notePlaceholder")}
            className="border-brand-green-200 bg-background text-ink focus:border-brand-green-600 min-h-11 w-full rounded-xl border px-3.5 text-base focus:outline-none"
          />
        </div>

        <p className="text-ink/75 text-sm leading-relaxed">
          {t("whatsappHint")}
        </p>

        <button
          type="submit"
          className="bg-brand-green-600 hover:bg-brand-green-700 active:bg-brand-green-800 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-base font-extrabold text-white shadow-xs transition-colors"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          <span>{tButtons("sendWhatsApp")}</span>
        </button>
      </form>
    </div>
  );
}
