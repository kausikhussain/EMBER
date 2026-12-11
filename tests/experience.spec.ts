import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(() => !document.querySelector(".preloader"), { timeout: 20_000 });
});

test("changes the hero beer with keyboard controls", async ({ page }) => {
  await expect(page.getByRole("tab", { name: "Select Ember" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Select Tide" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#hero").getByText("Coastal Lager")).toBeVisible();
});

test("adds a product to the local demo cart", async ({ page }) => {
  await page.locator("#hero").getByRole("button", { name: /Add to cart/i }).click();
  await page.getByRole("button", { name: /Cart/ }).click();
  await expect(page.getByRole("dialog", { name: "Cart" })).toContainText("Ember");
  await expect(page.getByText("Demo cart only")).toBeVisible();
});

test("keeps core controls accessible on a phone viewport", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "This assertion is specific to the mobile navigation.");
  await expect(page.getByRole("button", { name: "Toggle navigation" })).toBeVisible();
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await expect(page.getByRole("button", { name: /Shop/ })).toBeVisible();
});
