import { expect, test } from "@playwright/test";

test.describe("Order flow to WhatsApp", () => {
  test("French: add items, fill checkout form, verify wa.me link", async ({
    page,
  }) => {
    await page.route("https://wa.me/**", (route) => route.abort());

    await page.goto("/fr");
    await page.locator('a[href="/fr/c/legumes"]').first().click();
    await expect(page).toHaveURL(/\/fr\/c\/legumes/);

    // Add first product
    await page.getByRole("button", { name: "Ajouter" }).first().click();

    // Go to cart
    await page.locator('a[href="/fr/cart"]').first().click();
    await expect(page).toHaveURL(/\/fr\/cart/);

    await page.locator("#checkout-name").fill("Amina");
    await page.locator("#checkout-address").fill("12 rue Atlas, Marrakech");

    await page.getByRole("button", { name: /WhatsApp/i }).click();

    const retryLink = page.locator('a[href^="https://wa.me/212678019354?text="]');
    await expect(retryLink).toBeVisible();

    const href = await retryLink.getAttribute("href");
    expect(href).toBeTruthy();
    const decoded = decodeURIComponent(href!.split("?text=")[1]);
    expect(decoded).toContain("Amina");
    expect(decoded).toContain("12 rue Atlas, Marrakech");
    expect(decoded).toContain("Aubergine");
  });

  test("Arabic: add items, fill checkout form, verify wa.me link", async ({
    page,
  }) => {
    await page.route("https://wa.me/**", (route) => route.abort());

    await page.goto("/ar");
    await page.locator('a[href="/ar/c/legumes"]').first().click();
    await expect(page).toHaveURL(/\/ar\/c\/legumes/);

    // Add first product
    await page.getByRole("button", { name: "أضف" }).first().click();

    // Go to cart
    await page.locator('a[href="/ar/cart"]').first().click();
    await expect(page).toHaveURL(/\/ar\/cart/);

    await page.locator("#checkout-name").fill("أمينة");
    await page.locator("#checkout-address").fill("حي جيليز، مراكش");

    await page.getByRole("button", { name: /واتساب/i }).click();

    const retryLink = page.locator('a[href^="https://wa.me/212678019354?text="]');
    await expect(retryLink).toBeVisible();

    const href = await retryLink.getAttribute("href");
    expect(href).toBeTruthy();
    const decoded = decodeURIComponent(href!.split("?text=")[1]);
    expect(decoded).toContain("أمينة");
    expect(decoded).toContain("حي جيليز، مراكش");
    expect(decoded).toContain("باذنجان");
  });
});
