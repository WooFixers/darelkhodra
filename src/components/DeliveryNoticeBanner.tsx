"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const DISMISS_KEY = "darelkhodra-delivery-banner-dismissed";

export function DeliveryNoticeBanner() {
  const t = useTranslations("deliveryBanner");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem(DISMISS_KEY)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const handleDismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div
      role="region"
      aria-label={t("text")}
      className="border-brand-green-100 rounded-b-3xl border-b bg-white px-4 py-4 shadow-sm"
    >
      <div className="mx-auto max-w-5xl space-y-3 text-center">
        <p className="text-ink text-sm font-extrabold sm:text-base">
          {t("text")}
        </p>
        <button
          type="button"
          onClick={handleDismiss}
          className="bg-brand-green-600 hover:bg-brand-green-700 active:bg-brand-green-800 inline-flex min-h-11 w-full items-center justify-center rounded-full px-6 text-sm font-extrabold text-white shadow-xs transition-colors"
        >
          {t("confirm")}
        </button>
      </div>
    </div>
  );
}
