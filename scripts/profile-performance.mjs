// Repeatable browser-side measurement; run against the production static export.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";

const url = process.env.KILNHOUSE_PROFILE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const client = await page.context().newCDPSession(page);
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
await client.send("Performance.enable");
await client.send("HeapProfiler.enable");
await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
const traceDone = new Promise((resolve) => client.once("Tracing.tracingComplete", resolve));
await client.send("Tracing.start", { categories: "devtools.timeline,v8,blink.user_timing,loading", transferMode: "ReturnAsStream" });
const start = performance.now();
await page.goto(url, { waitUntil: "load" });
await page.waitForFunction(() => !document.querySelector(".preloader"), null, { timeout: 45000 });
await page.evaluate(() => document.fonts.ready);
const readyMs = performance.now() - start;
const metrics = async () => Object.fromEntries((await client.send("Performance.getMetrics")).metrics.map(({ name, value }) => [name, value]));
await client.send("HeapProfiler.collectGarbage");
const before = await metrics();
for (let round = 0; round < 2; round++) {
  for (const id of ["hero", "dive", "read", "flavour", "cold", "pour", "range", "shop", "footer", "hero"]) {
    await page.evaluate((stageId) => document.getElementById(stageId)?.scrollIntoView({ behavior: "instant" }), id);
    await page.waitForTimeout(180);
  }
  for (let change = 0; change < 6; change++) await page.locator("#hero").getByRole("button", { name: "Next beer" }).click();
}
await page.waitForTimeout(1000);
await client.send("HeapProfiler.collectGarbage");
const after = await metrics();
await client.send("Tracing.end");
const { stream } = await traceDone;
let trace = "";
if (stream) {
  let eof = false;
  while (!eof) { const part = await client.send("IO.read", { handle: stream }); trace += part.data; eof = part.eof; }
  await client.send("IO.close", { handle: stream });
}
await mkdir("outputs/performance", { recursive: true });
if (trace) await writeFile("outputs/performance/chrome-performance-trace.json", trace);
const result = { url, viewport: "390x844", cpuThrottle: 4, browser: browser.version(), readyMs: Math.round(readyMs), jsHeapBeforeBytes: before.JSHeapUsedSize, jsHeapAfterBytes: after.JSHeapUsedSize, jsHeapDeltaBytes: after.JSHeapUsedSize - before.JSHeapUsedSize, taskSeconds: after.TaskDuration - before.TaskDuration, scriptSeconds: after.ScriptDuration - before.ScriptDuration, layoutSeconds: after.LayoutDuration - before.LayoutDuration, pageErrors: errors, caveat: "Single automated Chromium run; heap delta is not by itself a leak test or a real-device measurement." };
await writeFile("outputs/performance/performance-profile.json", JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
