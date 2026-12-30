import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const base = process.env.BASE_URL || "http://127.0.0.1:4175";
const out = process.env.EVIDENCE_DIR || "/tmp/portfolio-screenshots";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome-stable",
});
try {
  for (const [width, motion] of [
    [1440, true],
    [390, true],
    [320, false],
    [768, true],
    [1280, false],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      reducedMotion: motion ? "no-preference" : "reduce",
    });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base);
    await page.waitForSelector(".ticker");
    await page.evaluate(() => document.fonts.ready);
    const snap = async (name) =>
      page.screenshot({ path: out + "/" + width + "-" + name + ".jpg", quality: 92 });
    const fits = async () =>
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        "overflow " + width,
      );
    await fits();
    await snap("home");
    const buttons = page.locator(".experience .ticker");
    assert.equal((await page.locator("header").boundingBox()).height, width < 768 ? 102.5 : 116);
    assert.equal(await page.title(), "Trần Việt Anh — Engineer");
    for (const meta of ['[property="og:title"]', '[name="twitter:title"]']) {
      assert.equal(await page.locator(meta).getAttribute("content"), await page.title());
    }
    assert.equal(await page.locator("#worldquant .title").first().innerText().then((s) => s.trim()), "Engineer");
    const marks = ["worldquant", "teko", "ueb", "tvm", "uet", "uet", "uet"];
    const checkMark = async (img, name) => {
      assert(await img.isVisible(), name);
      assert.equal(await img.getAttribute("src"), "/marks/" + name);
      await img.evaluate((el) => el.decode());
      assert(await img.evaluate((el) => el.naturalWidth > 0 && el.naturalHeight > 0));
    };
    assert.equal(await buttons.count(), marks.length);
    for (let i = 0; i < marks.length; i++) {
      const btn = buttons.nth(i);
      const track = btn.locator(".track");
      assert.equal(await track.locator(".copy").count(), 8);
      assert.equal(await track.locator('.copy[aria-hidden="true"]').count(), 7);
      const animated = motion && width >= 768;
      const css = await track.evaluate((el) => [
        getComputedStyle(el).animationName,
        getComputedStyle(el).animationDirection,
      ]);
      assert.equal(css[0], animated ? "travel" : "none");
      if (animated) assert.equal(css[1], i % 2 ? "reverse" : "normal");
      await btn.hover();
      if (animated)
        assert.equal(
          await track.evaluate((el) => getComputedStyle(el).animationPlayState),
          "paused",
        );
      if (i === 0) {
        await btn.evaluate((el) =>
          Promise.all(
            el
              .getAnimations({ subtree: true })
              .filter((a) => a instanceof CSSTransition)
              .map((a) => a.finished),
          ),
        );
        assert.match(
          await btn.evaluate((el) => getComputedStyle(el, "::before").backgroundImage),
          /linear-gradient/,
        );
        await snap("hover");
        if (animated) {
          await page.mouse.move(1, 1);
          assert.equal(
            await track.evaluate((el) => getComputedStyle(el).animationPlayState),
            "running",
          );
          await btn.hover();
        }
      }
      await btn.click();
      assert.equal(await btn.getAttribute("aria-expanded"), "true");
      const panel = page.locator("#" + (await btn.getAttribute("aria-controls")));
      assert((await panel.locator("p").count()) >= 3);
      await fits();
      await checkMark(panel.locator(".mark"), marks[i] + ".png");
      if (width === 390 || width === 1440)
        await panel.locator(".mark").screenshot({ path: out + "/" + width + "-role-" + i + ".png" });
      if (i === 1) {
        await btn.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
        await btn.evaluate((el) =>
          Promise.all(
            el
              .getAnimations({ subtree: true })
              .filter((a) => a instanceof CSSTransition)
              .map((a) => a.finished),
          ),
        );
        await snap("open");
      }
      await btn.press("Escape");
      assert.equal(await btn.getAttribute("aria-expanded"), "false");
    }
    if (width === 1440) {
      await page.locator(".motion").click();
      assert.equal(await buttons.first().locator(".copy:visible").count(), 1);
      await page.locator(".motion").click();
      await buttons.first().press("Enter");
      assert(await page.locator("#worldquant-detail").isVisible());
      await page.locator("#worldquant-detail button").click();
    }
    await page.locator(".menu").click();
    await page.locator('nav a[href="#achievements"]').click();
    await snap("awards");
    const awards = [
      "toeic.svg", "vmo.png", "blockchain.png", "deeplearning.png",
      "Second Prize · High School · Cau Giay District · 2017",
      "Third Prize · High School · Hanoi City · 2017",
      "First Prize · Secondary School · Cau Giay District · 2015",
      "Third Prize · Secondary School · Hanoi City · 2015",
      "Third Prize · Youth IT · Hanoi City · 2015",
    ];
    const first = page.locator(".slides article").first();
    for (const [i, expected] of awards.entries()) {
      assert.equal(await page.locator(".controls span").innerText(), (i + 1) + " / 9");
      if (i < 4) await checkMark(first.locator(".mark"), expected);
      else {
        const medal = first.getByRole("img", { name: expected, exact: true });
        assert(await medal.isVisible(), expected);
        assert.equal(await medal.locator("text").count(), 5);
      }
      await fits();
      if (width === 390 || width === 1440)
        await first.screenshot({ path: out + "/" + width + "-award-" + i + ".png" });
      await page.getByRole("button", { name: "Next achievement" }).click();
    }
    assert.equal(await first.locator("h3").innerText(), "TOEIC");
    await page.getByRole("button", { name: "Previous achievement" }).click();
    assert.equal(await page.locator(".controls span").innerText(), "9 / 9");
    await page.getByRole("button", { name: "Next achievement" }).click();
    await page.mouse.move(1, 1);
    await page.locator("#skills").evaluate((el) => el.scrollIntoView());
    await snap("skills");
    await page.locator("footer").evaluate((el) => el.scrollIntoView());
    await snap("footer");
    const pdf = await page.request.get(
      new URL(await page.locator("[download]").getAttribute("href"), base).href,
    );
    assert.equal((await pdf.body()).subarray(0, 4).toString(), "%PDF");
    await page.goto(base + "/#teko");
    await page.reload();
    await page.waitForSelector("#teko-detail");
    assert.equal(await page.evaluate(() => document.activeElement.id), "teko");
    await page.locator("#teko-detail .close").click();
    assert.equal(await page.evaluate(() => document.activeElement.id), "teko");
    await page.locator("#skills #robotics").click();
    await page.locator("#skills #robotics-detail a[href='#robotics']").waitFor();
    await page.locator("#skills #robotics-detail a[href='#evolutionary-research']").click();
    await page.waitForSelector("#evolutionary-research-detail");
    assert.equal(await page.evaluate(() => document.activeElement.id), "evolutionary-research");
    assert.deepEqual(errors, []);
    await page.close();
    console.log(width, motion ? "default" : "reduced", "OK");
  }
} finally {
  await browser.close();
}
