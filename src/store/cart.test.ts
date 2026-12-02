import { beforeEach, describe, expect, it } from "vitest";
import { useCartStore, type CartItemInput } from "./cart";

const tomatoes: CartItemInput = {
  productId: 1,
  slug: "tomates",
  name_ar: "طماطم",
  name_fr: "Tomates",
  unit: "kg",
  step: 0.5,
  min_qty: 0.5,
};

const chicken: CartItemInput = {
  productId: 2,
  slug: "poulet-entier",
  name_ar: "دجاج كامل",
  name_fr: "Poulet entier",
  unit: "piece",
  step: 1,
  min_qty: 1,
};

describe("useCartStore", () => {
  beforeEach(() => {
    useCartStore.getState().clear();
  });

  it("adds items with default min_qty or custom qty", () => {
    useCartStore.getState().add(tomatoes);
    useCartStore.getState().add(chicken, 2);

    const items = useCartStore.getState().items;
    expect(items).toHaveLength(2);
    expect(items[0].qty).toBe(0.5);
    expect(items[1].qty).toBe(2);
    expect(useCartStore.getState().count()).toBe(2);
  });

  it("enforces min_qty when adding below minimum", () => {
    useCartStore.getState().add(tomatoes, 0.1);
    expect(useCartStore.getState().items[0].qty).toBe(0.5);
  });

  it("avoids floating point errors on repeated additions", () => {
    const herb: CartItemInput = {
      ...tomatoes,
      productId: 3,
      step: 0.1,
      min_qty: 0.1,
    };
    useCartStore.getState().add(herb, 0.1);
    useCartStore.getState().add(herb, 0.2);

    expect(useCartStore.getState().items[0].qty).toBe(0.3);
  });

  it("updates quantity, enforces min_qty, and removes when <= 0", () => {
    useCartStore.getState().add(tomatoes, 1);
    useCartStore.getState().setQty(tomatoes.productId, 1.5);
    expect(useCartStore.getState().items[0].qty).toBe(1.5);

    useCartStore.getState().setQty(tomatoes.productId, 0.2);
    expect(useCartStore.getState().items[0].qty).toBe(0.5);

    useCartStore.getState().setQty(tomatoes.productId, 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("removes a specific item and clears the cart", () => {
    useCartStore.getState().add(tomatoes, 1);
    useCartStore.getState().add(chicken, 1);
    useCartStore.getState().remove(tomatoes.productId);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].productId).toBe(chicken.productId);

    useCartStore.getState().clear();
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});
