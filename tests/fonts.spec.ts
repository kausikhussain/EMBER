import { expect, test } from "@playwright/test";

test("brand fonts load without a third-party font request", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Font assets are the same across viewport sizes.");
  const externalFonts: string[] = [];
  page.on("request", (request) => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(request.url())) externalFonts.push(request.url());
  });
  await page.goto("/");
  const loaded = await page.evaluate(async () => {
    const families = ["Inter Tight", "Anybody", "Big Shoulders Display", "Fraunces", "Fredoka", "Sedgwick Ave Display"];
    return Promise.all(families.map(async (family) => ({ family, count: (await document.fonts.load(`16px '${family}'`)).length })));
  });
  expect(loaded.every(({ count }) => count > 0)).toBe(true);
  expect(externalFonts).toEqual([]);
});
