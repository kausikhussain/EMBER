import { expect, test } from "@playwright/test";

test("a mixed pack keeps its displayed price in the cart across reloads", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 20_000 });
  const shop = page.locator("#shop");
  await shop.getByRole("button", { name: "One of each" }).click();
  await expect(shop.locator(".shop__pricing")).toContainText("₹1,360");
  await expect(shop.locator(".shop__pricing")).toContainText("₹1,199");
  await expect(shop.locator(".shop__pricing")).toContainText("₹161");
  await shop.getByRole("button", { name: /Add the six-pack/i }).click();
  await page.getByRole("button", { name: /Cart/ }).click();
  const drawer = page.getByRole("dialog", { name: "Cart" });
  await expect(drawer).toContainText("Custom six-pack");
  await expect(drawer.locator(".cart-drawer__total")).toContainText("₹1,199");
  await page.reload();
  await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 20_000 });
  await page.getByRole("button", { name: /Cart/ }).click();
  await expect(drawer.locator(".cart-drawer__total")).toContainText("₹1,199");
  await drawer.getByRole("button", { name: "Remove one six-pack" }).click();
  await expect(drawer).toContainText("Your cart is waiting");
});

test("previously saved single cans migrate safely", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("kilnhouse-cart-v1", JSON.stringify({ state: { cart: { ember: 2, tide: -1, unknown: 7 } }, version: 0 }));
  });
  await page.goto("/");
  await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 20_000 });
  await page.getByRole("button", { name: /Cart/ }).click();
  const drawer = page.getByRole("dialog", { name: "Cart" });
  await expect(drawer).toContainText("Ember");
  await expect(drawer).not.toContainText("Tide");
  await expect(drawer.locator(".cart-drawer__total")).toContainText("₹480");
});
