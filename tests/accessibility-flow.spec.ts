import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 20_000 });
});

test("beer tabs use roving keyboard focus", async ({ page }) => {
  const ember = page.getByRole("tab", { name: "Select Ember" });
  const tide = page.getByRole("tab", { name: "Select Tide" });
  await ember.focus();
  await page.keyboard.press("ArrowRight");
  await expect(tide).toBeFocused();
  await expect(tide).toHaveAttribute("aria-selected", "true");
  await expect(ember).toHaveAttribute("tabindex", "-1");
  await expect(page.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", "beer-tab-tide");
  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "Select Kokum" })).toBeFocused();
});

test("product details close and restore focus to their card", async ({ page }) => {
  const card = page.getByRole("button", { name: /Ember.*view West Coast IPA details/i });
  await card.click();
  const close = page.getByRole("button", { name: "Close Ember details" });
  await expect(close).toBeFocused();
  await close.click();
  await expect(card).toBeVisible();
  await expect(card).toBeFocused();
});

test("mobile menu keeps focus inside and returns it on Escape", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "The mobile navigation is only displayed on phones.");
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  await toggle.click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(menu.getByRole("button", { name: "Beers" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("story content remains readable without JavaScript", async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Server-rendered content is independent of viewport.");
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const fallback = page.locator("noscript main.nojs");
  await expect(fallback).toBeVisible();
  await expect(fallback.locator("h1")).toHaveText("KILNHOUSE");
  await expect(fallback.locator("article")).toHaveCount(6);
  await expect(fallback.locator("article").first()).toContainText("Ember");
  await expect(fallback.locator("article").first()).toContainText("₹240");
  await expect(fallback.locator("a[href='/privacy/']")).toBeVisible();
  await expect(page.locator(".preloader")).toBeHidden();
  await context.close();
});
