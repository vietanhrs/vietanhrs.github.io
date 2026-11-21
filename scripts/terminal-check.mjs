// Replacement for retired terminal assertions: factual invariants + editorial/story UX.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import ts from 'typescript';
const out=process.env.EVIDENCE_DIR || '/home/anhtv/.openclaw/workspace/coordinator/artifacts/portfolio-horror/evidence';
const url=process.env.BASE_URL || 'http://127.0.0.1:4175';
await mkdir(out,{recursive:true});
const source=await readFile('src/lib/portfolio.ts','utf8');
assert.equal(source,execFileSync('git',['show','989b29a72ba0b4752d152f85e130d99d554481db:src/lib/portfolio.ts'],{encoding:'utf8'}),'factual dataset byte-identical');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022}}).outputText;
const data=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome-stable',headless:true});
const errors=[],results=[];
try {
for(const width of [320,390,768,1440]) {
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference',hasTouch:width<800});
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url); await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator('.role').count(),8);assert.equal(await page.locator('.award-register>li').count(),9);
 for(const e of data.experiences){for(const h of e.highlights||[])assert(await page.getByText(h,{exact:true}).isVisible(),h);}
 for(const a of data.achievements)assert(await page.getByText(a.description,{exact:true}).first().isVisible());
 for(const l of data.socialLinks)assert.equal(await page.locator('.contact-links a[href="'+l.url+'"]').count(),1);
 await page.screenshot({path:out+'/'+width+'-early.png'});
 await page.locator('#gear summary').click();assert.equal(await page.locator('.gear-grid article').count(),2);assert.equal(await page.locator('.inventory li').count(),9);
 for(const l of data.laptops)for(const value of Object.values(l))assert(await page.getByText(value,{exact:true}).isVisible());
 assert(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'gear overflow '+width);
 await page.locator('#gear summary').click();
 const pacing=await page.evaluate(()=>({normalEnd:document.getElementById('chapter-1').offsetTop+document.querySelector('.story').offsetTop,total:document.documentElement.scrollHeight-innerHeight,storyStart:document.querySelector('.story').offsetTop}));
 assert(pacing.normalEnd/pacing.total>.35,'normal beginning at least 35%');
 for(let i=0;i<8;i++){
 await page.locator('#chapter-'+i).evaluate(e=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY+e.clientHeight/2-innerHeight/2));
 await page.waitForFunction(i=>document.querySelector('.story').classList.contains('stage-'+i),i);
 assert(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'story overflow '+width+' '+i);
 if([1,3,5,6,7].includes(i)){await page.locator('#chapter-'+i+' .chapter-copy').evaluate(e=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY-150));await page.waitForTimeout(i>=5?6200:2700);await page.screenshot({path:out+'/'+width+'-chapter-'+i+'.png'});}
 }
 await page.locator('#chapter-2').evaluate(e=>e.scrollIntoView());await page.waitForFunction(()=>document.querySelector('.story').classList.contains('stage-2'));
 await page.keyboard.press('Escape');assert.equal(await page.locator('.story').count(),0);await page.waitForFunction(()=>document.activeElement.textContent==='Enable fictional study ↓');
 await page.reload();assert.equal(await page.locator('.story').count(),0);
 for(const id of [...data.roleIds,'links','cv','gear','achievements','skills']){await page.goto(url+'/#'+id);await page.waitForFunction(id=>document.activeElement.id===id,id);assert((await page.locator('#'+id).boundingBox()).y>=0);}
 await page.goto(url+'/#%E0%A4%A');assert(await page.locator('h1').isVisible());
 results.push({width,pacing,normalFraction:pacing.normalEnd/pacing.total,overflow:false,chapters:8,escape:true,focusRestoration:true,factualStrings:true});await page.close();
}
const p=await browser.newPage({reducedMotion:'reduce'});await p.goto(url);assert.equal(await p.locator('.story').count(),0);await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Skip to portfolio');await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'main');
await p.locator('#story-choice button').click();assert.equal(await p.locator('.story').count(),1);assert.equal(await p.locator('.scene').evaluate(e=>getComputedStyle(e).display),'none');await p.screenshot({path:out+'/reduced-motion-static.png'});
await p.locator('.site-header a[href="#experiences"]').click();await p.locator('.site-header a[href="#links"]').click();await p.goBack();assert.equal(new URL(p.url()).hash,'#experiences');
const response=await p.request.get(url+data.CV_URL);assert.equal(response.status(),200);assert.match(response.headers()['content-type'],/application\/pdf/);const hash=createHash('sha256').update(await response.body()).digest('hex');assert.equal(hash,'b066a3e254f2e5d163cf60b71070193cfdf500fceda52b1a295a99a06a779ed6');
await p.goto(url+'/missing-page');assert(await p.getByText('404 — path not found').isVisible());await p.getByRole('link',{name:'Return to portfolio →'}).click();assert(await p.locator('h1').isVisible());
assert.equal(errors.length,0);await writeFile(out+'/checks.json',JSON.stringify({results,errors,cv:hash,reducedMotion:true,keyboardSkip:true,backNavigation:true},null,2));console.log('PASS: 4 widths, 8 chapters, source invariants, CV, anchors, reduced motion, Escape, persistence, keyboard, no overflow/errors.');
} finally {await browser.close();}
