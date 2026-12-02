import { create } from "zustand";
import { persist } from "zustand/middleware";
import { roundQuantity } from "@/lib/format";

export type CartItemInput = {
  productId: number;
  slug: string;
  name_ar: string;
  name_fr: string;
  unit: "kg" | "piece";
  step: number;
  min_qty: number;
};

export type CartItem = CartItemInput & {
  qty: number;
};

type CartState = {
  items: CartItem[];
  lastAddedTick: number;
  add: (item: CartItemInput, qty?: number) => void;
  setQty: (productId: number, qty: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
  count: () => number;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      lastAddedTick: 0,
      add: (input, qty) => {
        const minQty = input.min_qty > 0 ? input.min_qty : input.step;
        const addQty = roundQuantity(qty ?? minQty);
        if (addQty <= 0) return;

        set((state) => {
          const existing = state.items.find(
            (i) => i.productId === input.productId
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === input.productId
                  ? {
                      ...i,
                      qty: Math.max(minQty, roundQuantity(i.qty + addQty)),
                    }
                  : i
              ),
              lastAddedTick: Date.now(),
            };
          }
          return {
            items: [
              ...state.items,
              {
                ...input,
                qty: Math.max(minQty, addQty),
              },
            ],
            lastAddedTick: Date.now(),
          };
        });
      },
      setQty: (productId, qty) => {
        const rounded = roundQuantity(qty);
        if (rounded <= 0) {
          set((state) => ({
            items: state.items.filter((i) => i.productId !== productId),
          }));
          return;
        }
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId !== productId) return i;
            const minQty = i.min_qty > 0 ? i.min_qty : i.step;
            return { ...i, qty: Math.max(minQty, rounded) };
          }),
        }));
      },
      remove: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }));
      },
      clear: () => set({ items: [] }),
      count: () => get().items.length,
    }),
    {
      name: "darelkhodra-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
