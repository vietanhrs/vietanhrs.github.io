// Requires an explicitly permitted browser route. Never bypass a browser policy denial.
import { chromium } from "playwright-core";
if (process.env.PREVIEW_POLICY_APPROVED !== "yes")
  throw Error("Browser review requires an authorized preview route.");
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome-stable",
  headless: true,
});
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:4175");
  await page.waitForSelector(".ticker");
  await page.evaluate(() => {
    for (const el of document.querySelectorAll(".track")) el.style.animationPlayState = "paused";
    return document.fonts.ready;
  });
  await page.screenshot({ path: "public/social-preview.png" });
} finally {
  await browser.close();
}
