// Run ONLY after coordinator resolves the preview navigation policy gate.
// Not executed during revision 2: managed browser denied the local preview.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
if(process.env.PREVIEW_POLICY_APPROVED!=='yes') throw Error('Blocked: obtain an explicitly permitted preview route first.');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome-stable'});
try {
 for(const width of [320,390,1440]) {
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.goto(process.env.BASE_URL||'http://127.0.0.1:4175');
  const stage=async n=>page.waitForFunction(n=>document.querySelector('.story')?.classList.contains('stage-'+n),n);
  const jump=async n=>{await page.locator('#chapter-'+n).evaluate(e=>e.scrollIntoView());await stage(n);};
  await page.keyboard.press('Control+End');await page.keyboard.press('Control+Home');await stage(0);
  const normal=await page.locator('.site-header').evaluate(e=>getComputedStyle(e).backgroundColor);
  for(const anchor of ['#fastfetch','#links','#experiences']) {
   await jump(6);await page.locator('.site-header a[href="'+anchor+'"]').click();await stage(0);
   assert.equal(await page.locator('.site-header').evaluate(e=>getComputedStyle(e).backgroundColor),normal);
  }
  for(let n=7;n>=0;n--) await jump(n);
  await jump(6);await page.setViewportSize({width:768,height:600});
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth);
  await page.keyboard.press('Escape');await page.locator('#story-choice button').click();await stage(0);
  await page.close();
 }
 console.log('PASS End→Home, late→home/contact/experience, every reverse boundary, resize, re-enable');
} finally { await browser.close(); }
