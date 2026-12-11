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

test("reading and pouring indicators respond to scroll in both directions", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "The scroll director uses the same mapping at both viewport sizes.");
  const scrollToProgress = async (id: string, progress: number) => {
    await page.evaluate(({ id, progress }) => {
      const section = document.getElementById(id)!;
      window.scrollTo(0, section.offsetTop + (section.offsetHeight - window.innerHeight) * progress);
    }, { id, progress });
  };
  await scrollToProgress("read", 0.7);
  await expect.poll(async () => Number(await page.locator("[data-read-count]").innerText())).toBeGreaterThan(5);
  await scrollToProgress("pour", 0.8);
  await expect.poll(async () => Number(await page.locator("[data-pour-fill]").innerText())).toBeGreaterThan(80);
  await scrollToProgress("pour", 0.1);
  await expect.poll(async () => Number(await page.locator("[data-pour-fill]").innerText())).toBeLessThan(10);
});

test("the product and cart remain usable when WebGL is unavailable", async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "WebGL failure is independent of viewport size.");
  const context = await browser.newContext({ reducedMotion: "reduce" });
  await context.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
      return (original as (...values: unknown[]) => unknown).call(this, type, ...args);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator("#hero").getByText("West Coast IPA")).toBeVisible();
  await page.locator("#hero").getByRole("button", { name: /Add to cart/i }).click();
  await page.getByRole("button", { name: /Cart/ }).click();
  await expect(page.getByRole("dialog", { name: "Cart" })).toContainText("Ember");
  await context.close();
});

test("privacy and legal information are available", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "These static routes are viewport independent.");
  await page.goto("/privacy/");
  await expect(page.getByRole("heading", { name: /Privacy, plainly/ })).toBeVisible();
  await page.goto("/legal/");
  await expect(page.getByRole("heading", { name: /A fictional brewery/ })).toBeVisible();
});

