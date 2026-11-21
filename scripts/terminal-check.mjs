// Offline source + server-render checks, NOT browser/interactive QA.
import assert from 'node:assert/strict';
import {readFile,readdir,writeFile,unlink} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {renderToStaticMarkup} from 'react-dom/server';
import React from 'react';
const css=await readFile('src/index.css','utf8');
const source=await readFile('src/pages/Index.tsx','utf8');
const dataset=await readFile('src/lib/portfolio.ts','utf8');
assert.equal(dataset,execFileSync('git',['show','2ada653:src/lib/portfolio.ts'],{encoding:'utf8'}));
const entry='.portfolio-static-check.mjs';
try {
 await build({entryPoints:['src/pages/Index.tsx'],bundle:true,platform:'node',format:'esm',outfile:entry,packages:'external',alias:{'@':'./src'},jsx:'automatic'});
 const {default:Index}=await import('../'+entry+'?check='+Date.now());
 const html=renderToStaticMarkup(React.createElement(Index));
 const ts=await import('typescript');
 const data=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(dataset,{compilerOptions:{module:ts.ModuleKind.ES2022}}).outputText).toString('base64'));
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
 for(const e of data.experiences){for(const value of [e.organization,e.title,e.currentPeriod??e.period,e.currentDescription??e.description,...e.highlights??[],...e.skills])assert(html.includes(escape(value)),value);for(const p of e.products??[])assert(html.includes(escape(p.url)));}
 for(const a of data.achievements)for(const v of [a.title,a.description,a.year,...a.skills??[]])assert(html.includes(escape(v)),v);
 for(const group of [data.laptops,data.keyboards,data.iotItems])for(const item of group)for(const v of Object.values(item))assert(html.includes(escape(v)),v);
 for(const l of data.socialLinks)assert(html.includes(escape(l.url)),l.url);
 for(const id of [...data.roleIds,'main','fastfetch','experiences','achievements','skills','gear','links','cv','help','theme'])assert(html.includes('id="'+id+'"'),id);
 for(const match of html.matchAll(/href="#([^"]+)"/g))assert(html.includes('id="'+match[1]+'"'),match[1]);
 assert(!/fictional|corridor|witness|story-choice|portfolio-plain|chapter-|localStorage|IntersectionObserver/i.test(source+css+html));
 assert(!html.includes('<input'));assert(!html.includes('<button'));
 for(const hex of ['282828','ebdbb2','665c54','cc241d','98971a','d79921','458588','b16286','689d6a','a89984','928374','fb4934','b8bb26','fabd2f','83a598','d3869b','8ec07c'])assert(css.includes('#'+hex));
 for(const file of ['source-code-pro-latin.woff2','source-code-pro-vietnamese.woff2']){const b=await readFile('public/fonts/'+file);assert.equal(b.subarray(0,4).toString(),'wOF2');assert(css.includes('/fonts/'+file));}
 assert((await readFile('public/fonts/LICENSE.md','utf8')).includes('SIL OPEN FONT LICENSE'));
 assert(css.includes('height:calc(100dvh - 16px)'));assert(css.includes('overflow:auto'));assert(css.includes('@media(max-width:720px)'));
 const pdf=createHash('sha256').update(await readFile('public'+data.CV_URL)).digest('hex');assert.equal(pdf,'b066a3e254f2e5d163cf60b71070193cfdf500fceda52b1a295a99a06a779ed6');
 assert(!(await readdir('public')).some(x=>x.startsWith('corridor')));
 const result={kind:'offline static + React server render; not browser QA',roles:data.experiences.length,achievements:data.achievements.length,factualStrings:true,anchors:true,sourceCodeProFiles:true,gruvboxPalette:true,noNarrativeRuntime:true,pdf};
 if(process.env.EVIDENCE_DIR)await writeFile(process.env.EVIDENCE_DIR+'/static-checks.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify(result,null,2));
} finally {await unlink(entry).catch(()=>{});}
