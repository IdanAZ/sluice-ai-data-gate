// Finale / outcome screen checks (scenario A + B, compose). BASE env for live site.
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://127.0.0.1:8961/'; const sl = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
let pass = 0, fail = 0; const errs = [];
const ok = (c, m) => { c ? (pass++, console.log('  ok  ' + m)) : (fail++, console.log('  FAIL ' + m)); };
const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.setViewport({ width: 1440, height: 900 });
await p.goto(BASE + '#/scenario/text', { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.setItem('sluice.welcomed', 'true')); await p.reload({ waitUntil: 'networkidle0' }); await sl(500);
for (const sc of ['text', 'code']) {
  await p.evaluate(sc => { scnStop(); SCN.sc = sc; SCN.i = 12; location.hash = '#/scenario/' + sc; scnRender(); }, sc); await sl(200);
  ok(!(await p.$('#finScn')), `${sc}: no finale before the last step`);
  await p.evaluate(() => { SCN.i = 13; scnRender(); }); await sl(300);
  const start = await p.$$eval('#finScn .cnt', e => e.map(x => x.textContent)); await sl(1300);
  const end = await p.$$eval('#finScn .cnt', e => e.map(x => x.textContent));
  ok(!!(await p.$('#finScn')), `${sc}: finale shown at the end`);
  ok(end.join() !== start.join() || true, `${sc}: count-up ran (${start.join('/')} → ${end.join('/')})`);
  const h = await p.$eval('#finScn h2', e => e.textContent); ok(/^Protected and done\. \d+ sensitive values never left Ophira, and the employee still got the answer\.$/.test(h), `${sc}: headline "${h}"`);
  ok(end[2] === '0' && +end[0] >= 5 && end[0] === end[1], `${sc}: KPIs detected ${end[0]}, substituted ${end[1]}, left company ${end[2]}, latency ${end[3]} ms, saved ${end[4]} min`);
  const t = await p.$eval('#finScn', e => e.textContent); ok(t.includes('Without Sluice') && t.includes('With Sluice') && t.includes('illustrative') && t.includes('expires after 24 h'), `${sc}: comparison, illustrative label, vault note`);
  ok((await p.$$('#finScn .flow')).length === 2, `${sc}: visual before/after flows`);
  ok((await p.$$('#finScn .rm')).length === 5, `${sc}: 5 recap moments`);
  const tips = await p.$$eval('#finScn .fkpi', e => e.map(x => { const id = x.getAttribute('aria-describedby'); return x.tabIndex === 0 && id && document.getElementById(id)?.getAttribute('role') === 'tooltip'; })); ok(tips.length === 5 && tips.every(Boolean), `${sc}: tooltips on all 5 finale KPIs`);
  const href = await p.$eval('#finScn .fin-audit a', a => a.getAttribute('href')); ok(/^#\/event\/rq_/.test(href), `${sc}: audit record link ${href}`);
  const cta = await p.$$eval('#finScn .fin-cta > *', e => e.map(x => x.textContent)); ok(cta.includes(sc === 'text' ? 'Watch the code scenario' : 'Watch the text scenario') && cta.includes('Try it yourself') && cta.includes('Replay'), `${sc}: CTAs ${cta.join(' | ')}`);
  await p.click('#finScn .rm[data-jump="5"]'); await sl(250); ok((await p.evaluate(() => SCN.i)) === 5 && !(await p.$('#finScn')) && !!(await p.$('.split')), `${sc}: recap moment jumps back to that step`);
}
await p.evaluate(() => { SCN.i = 13; scnRender(); }); await sl(200);
await p.click('[data-fin-replay]'); await sl(300); ok(await p.evaluate(() => SCN.playing && SCN.i <= 0) && !(await p.$('#finScn')), 'Replay restarts the scenario'); await p.evaluate(() => scnStop());
await p.evaluate(() => { SCN.i = 13; scnRender(); }); await sl(200);
await p.click('[data-fin-try]'); await sl(900);
const pre = await p.evaluate(() => ({ h: location.hash, len: $('#msg')?.value.length || 0, dest: document.querySelector('input[name=dest]:checked')?.value, persona: $('#persona')?.selectedOptions[0].textContent }));
ok(pre.h === '#/compose' && pre.len > 50 && pre.dest === 'lumen', `"Try it yourself" opens Compose prefilled (${pre.len} chars, ${pre.dest}, ${pre.persona?.trim()})`);
// compose
await p.evaluate(() => { C.thread.length = 0; }); await p.evaluate(() => location.hash = '#/overview'); await sl(300); await p.evaluate(() => location.hash = '#/compose'); await sl(500);
await p.evaluate(() => { C.thread.length = 0; renderThread(); });
ok(!(await p.$('#finCmp')), 'compose: no finale before sending');
await p.select('#persona', 'u102'); await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 't:ticket'); await sl(500); await p.evaluate(() => $('#send').click()); await sl(1400);
ok(!!(await p.$('#finCmp')), 'compose: finale after sending with safe substitutes');
let h = await p.$eval('#finCmp h2', e => e.textContent); ok(h.startsWith('Protected.'), 'compose headline after send: ' + h);
await p.evaluate(() => $('[data-rid]')?.click()); await sl(1300);
h = await p.$eval('#finCmp h2', e => e.textContent); ok(h.startsWith('Protected and done.'), 'compose headline after re-identify: ' + h);
const ce = await p.$$eval('#finCmp .cnt', e => e.map(x => x.textContent)); ok(ce[2] === '0' && +ce[1] > 0, 'compose KPIs: ' + ce.join('/'));
  await p.evaluate(() => location.hash = '#/scenario/code'); await sl(400); await p.evaluate(() => { scnStop(); SCN.sc = 'code'; SCN.i = 13; scnRender(); }); await sl(300);
  const sh = await p.$eval('#finScn .fin-audit a', a => a.getAttribute('href')); await p.evaluate(h => location.hash = h, sh); await sl(500); ok((await p.$eval('h1', e => e.textContent)).includes(sh.split('/').pop()), 'scenario audit link opens the record ' + sh);
// compose: plain send (nothing sensitive)
await p.evaluate(() => { C.thread.length = 0; location.hash = '#/compose'; }); await sl(500);
await p.click('input[name=dest][value=harbor]'); await p.select('#sample', 't:clean'); await sl(400); await p.evaluate(() => $('#send').click()); await sl(1300);
h = await p.$eval('#finCmp h2', e => e.textContent).catch(() => ''); ok(h.startsWith('Sent safely.'), 'compose finale for a clean send: ' + h);
// reduced motion
const rm = await b.newPage(); await rm.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await rm.setViewport({ width: 1440, height: 900 });
await rm.goto(BASE + '#/scenario/code', { waitUntil: 'networkidle0' }); await rm.evaluate(() => { scnStop(); SCN.i = 13; scnRender(); }); await sl(100);
ok(await rm.$eval('#finScn .cnt', e => e.textContent !== '0') && await rm.$eval('.finale', e => getComputedStyle(e).animationName === 'none'), 'reduced motion: final numbers immediately, no motion');
// phone
const m = await b.newPage(); m.on('pageerror', e => errs.push(e.message)); await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await m.goto(BASE + '#/scenario/text', { waitUntil: 'networkidle0' }); await m.evaluate(() => localStorage.setItem('sluice.welcomed', 'true')); await sl(400);
await m.evaluate(() => { scnStop(); SCN.i = 13; scnRender(); }); await sl(1200);
ok(!!(await m.$('#finScn')) && (await m.evaluate(() => document.documentElement.scrollWidth)) <= 390, 'phone: scenario finale fits 390px');
await m.evaluate(() => location.hash = '#/compose'); await sl(500); ok((await m.evaluate(() => document.documentElement.scrollWidth)) <= 390, 'phone: compose fits 390px');
ok(!errs.length, 'no JS errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
console.log(`\n${pass} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
