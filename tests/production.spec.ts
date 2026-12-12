import { expect, test } from "@playwright/test";
import { beers, packPrice } from "../data/beers";
import { packSubtotal } from "../store/useKilnhouseStore";

test("all ordered six-can combinations use the documented integer rounding", ({}, info) => {
  test.skip(info.project.name !== "chromium", "The pricing calculation is viewport independent.");
  const items = Array<string>(6);
  const failures: string[] = [];
  let checked = 0;
  const verify = (index: number) => {
    if (index === items.length) {
      const regular = packSubtotal(items);
      const final = packPrice(regular);
      checked++;
      if (final !== Math.ceil((regular * 88 + 100) / 1000) * 10 - 1 || final > regular || final % 10 !== 9) failures.push(items.join(","));
      return;
    }
    for (const beer of beers) { items[index] = beer.id; verify(index + 1); }
  };
  verify(0);
  expect(checked).toBe(46656);
  expect(failures).toEqual([]);
});

test("six-beer selector wraps in both directions without page errors or missing local assets", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium", "The selection data and local assets do not depend on viewport size.");
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => { if (response.url().startsWith("http://localhost:3000/") && response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  const next = page.getByRole("button", { name: "Next beer" });
  for (const beer of [...beers.slice(1), beers[0]]) {
    await next.click();
    await expect(page.getByRole("tab", { name: `Select ${beer.name}` })).toHaveAttribute("aria-selected", "true");
  }
  await page.getByRole("button", { name: "Previous beer" }).click();
  await expect(page.getByRole("tab", { name: "Select Kokum" })).toHaveAttribute("aria-selected", "true");
  expect(failures).toEqual([]);
});

test("intro releases the page if font readiness stalls", async ({ browser }, info) => {
  test.skip(info.project.name !== "chromium", "The timeout is independent of viewport size.");
  const context = await browser.newContext();
  await context.addInitScript(() => {
    Object.defineProperty(document.fonts, "ready", { configurable: true, value: new Promise(() => {}) });
  });
  const page = await context.newPage();
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator("#hero").getByRole("button", { name: "Next beer" })).toBeEnabled();
  await context.close();
});

test("a failed scene download leaves the story and demo cart usable", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium", "The scene download failure is viewport independent.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  let sceneChunk = 0;
  await page.route("**/three_SceneCanvas*.js", (route) => ++sceneChunk === 1 ? route.continue() : route.abort());
  await page.goto("/");
  await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator(".hero__fallback .mini-can")).toBeVisible();
  await page.locator("#hero").getByRole("button", { name: /Add to cart/i }).click();
  await page.getByRole("button", { name: /Cart/ }).click();
  await expect(page.getByRole("dialog", { name: "Cart" })).toContainText("Ember");
});
