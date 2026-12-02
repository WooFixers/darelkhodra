"use client";

import { useState } from "react";
import { MapPin, MessageSquare } from "lucide-react";
import { updateOrderStatusAction } from "@/app/wfx-dash/actions";
import type { OrderStatus } from "@/db/schema";

export type AdminOrderItem = {
  productId: number;
  slug: string;
  name_ar: string;
  name_fr: string;
  unit: "kg" | "piece";
  qty: number;
};

export type AdminOrder = {
  id: number;
  customer_name: string;
  address: string;
  note: string | null;
  items: AdminOrderItem[];
  locale: string;
  status: OrderStatus;
  created_at: string;
};

const STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; activeBtnClass: string }
> = {
  waiting: {
    label: "En attente",
    badgeClass: "bg-amber-100 text-amber-900",
    activeBtnClass: "bg-amber-500 text-white border-amber-500",
  },
  confirmed: {
    label: "Confirmée",
    badgeClass: "bg-blue-100 text-blue-900",
    activeBtnClass: "bg-blue-600 text-white border-blue-600",
  },
  delivered: {
    label: "Livrée",
    badgeClass: "bg-brand-green-100 text-brand-green-900",
    activeBtnClass: "bg-brand-green-600 text-white border-brand-green-600",
  },
  canceled: {
    label: "Annulée",
    badgeClass: "bg-brand-red-100 text-brand-red-900",
    activeBtnClass: "bg-brand-red-600 text-white border-brand-red-600",
  },
};

const ALL_STATUSES: OrderStatus[] = [
  "waiting",
  "confirmed",
  "delivered",
  "canceled",
];

export function OrdersAdmin({ orders }: { orders: AdminOrder[] }) {
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  const counts: Record<OrderStatus, number> = {
    waiting: orders.filter((o) => o.status === "waiting").length,
    confirmed: orders.filter((o) => o.status === "confirmed").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    canceled: orders.filter((o) => o.status === "canceled").length,
  };

  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-brand-green-800">
        Commandes B2C ({filtered.length})
      </h1>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`min-h-11 rounded-xl px-4 text-sm font-bold transition-colors ${
            filter === "all"
              ? "bg-brand-green-600 text-white"
              : "border border-brand-green-200 bg-white text-ink"
          }`}
        >
          Toutes ({orders.length})
        </button>
        {ALL_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`min-h-11 rounded-xl px-4 text-sm font-bold transition-colors ${
              filter === st
                ? "bg-brand-green-600 text-white"
                : "border border-brand-green-200 bg-white text-ink"
            }`}
          >
            {STATUS_META[st].label} ({counts[st]})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-brand-green-100 bg-white p-6 text-center text-sm font-semibold text-ink/70">
          Aucune commande dans cette catégorie.
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((order) => {
            const meta = STATUS_META[order.status];
            return (
              <li
                key={order.id}
                className="space-y-3 rounded-2xl border border-brand-green-100 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-ink">
                        #{order.id} — {order.customer_name}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-ink/70">
                        {order.locale.toUpperCase()}
                      </span>
                    </div>
                    <p className="mt-1 flex items-start gap-1.5 text-sm text-ink/80">
                      <MapPin
                        className="mt-0.5 size-4 shrink-0 text-brand-red-600"
                        aria-hidden="true"
                      />
                      <span>{order.address}</span>
                    </p>
                    {order.note ? (
                      <p className="mt-1 flex items-start gap-1.5 text-sm text-ink/75">
                        <MessageSquare
                          className="mt-0.5 size-4 shrink-0 text-brand-green-600"
                          aria-hidden="true"
                        />
                        <span>{order.note}</span>
                      </p>
                    ) : null}
                  </div>
                  <span className="text-xs text-ink/55">
                    {new Date(order.created_at).toLocaleString("fr-FR")}
                  </span>
                </div>

                <ul className="grid gap-1.5 rounded-xl bg-background p-3 text-sm sm:grid-cols-2">
                  {order.items.map((item, idx) => (
                    <li
                      key={`${order.id}-${item.productId}-${idx}`}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="font-semibold text-ink">
                        {item.name_fr}{" "}
                        <span className="text-xs text-ink/60" dir="rtl">
                          ({item.name_ar})
                        </span>
                      </span>
                      <span className="shrink-0 font-bold text-brand-green-800">
                        {item.qty} {item.unit === "kg" ? "kg" : "pièce"}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {ALL_STATUSES.map((st) => {
                    const isCurrent = order.status === st;
                    return (
                      <form key={st} action={updateOrderStatusAction}>
                        <input type="hidden" name="id" value={order.id} />
                        <input type="hidden" name="status" value={st} />
                        <button
                          type="submit"
                          disabled={isCurrent}
                          className={`min-h-11 rounded-xl border px-3 text-xs font-bold transition-colors ${
                            isCurrent
                              ? STATUS_META[st].activeBtnClass
                              : "border-brand-green-200 bg-background text-ink hover:bg-brand-green-50"
                          }`}
                        >
                          {STATUS_META[st].label}
                        </button>
                      </form>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
