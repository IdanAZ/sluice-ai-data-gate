// Live scenario checks. BASE env to point at the live site.
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://127.0.0.1:8961/'; const sl = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
let pass = 0, fail = 0; const errs = [];
const ok = (c, m) => { c ? (pass++, console.log('  ok  ' + m)) : (fail++, console.log('  FAIL ' + m)); };
const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.setViewport({ width: 1440, height: 900 });
await p.goto(BASE + '#/overview', { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.setItem('sluice.welcomed', 'true')); await p.reload({ waitUntil: 'networkidle0' }); await sl(500);
ok(await p.$eval('.hero', e => e.textContent.includes('Watch a 60-second scenario')).catch(() => false), 'overview hero "Watch a 60-second scenario"');
ok(!!(await p.$('#side a[data-r=scenario]')), 'Live scenario in the left navigation');
await p.evaluate(() => location.hash = '#/about'); await sl(400);
ok(await p.$eval('.hero', e => e.textContent.includes('Watch a 60-second scenario')).catch(() => false), 'About hero');
await p.evaluate(() => location.hash = '#/scenario/text'); await sl(600);
ok(await p.evaluate(() => SCN.playing), 'scenario auto-plays on arrival');
ok((await p.$$('.dot')).length === 14, '14 step dots');
ok(!!(await p.$('.sp-l')) && !!(await p.$('.sp-r')), 'split screen: employee view and behind the scenes');
await p.click('#scPlay'); await sl(200); const i1 = await p.evaluate(() => SCN.i); await sl(3800); ok(!(await p.evaluate(() => SCN.playing)) && (await p.evaluate(() => SCN.i)) === i1, 'Pause stops playback');
ok((await p.$eval('#scPlay', e => e.textContent)) === 'Play', 'button reads Play when paused');
await p.click('#scNext'); await sl(150); ok((await p.evaluate(() => SCN.i)) === i1 + 1, 'Next step advances manually');
await p.click('#scPrev'); await sl(150); ok((await p.evaluate(() => SCN.i)) === i1, 'Previous step goes back');
await p.click('.dot[data-step="6"]'); await sl(200); ok((await p.evaluate(() => SCN.i)) === 6 && (await p.$eval('#scLbl', e => e.textContent)).includes('Offer'), 'step dot jumps to a step');
ok((await p.$eval('.sp-l', e => e.textContent)).includes('Replace with safe substitutes') && (await p.$eval('.sp-l', e => e.textContent)).includes('Sluice stopped this before it was sent'), 'alert with reason and the offer "Replace with safe substitutes"');
ok((await p.$eval('.sp-l', e => e.textContent)).includes('Policy v16'), 'alert names the policy');
await p.click('.dot[data-step="2"]'); await sl(200);
const hits = await p.$$eval('.sp-l mark.f', m => m.map(x => x.textContent)); ok(hits.length >= 6 && hits.includes('230478224') && hits.includes('tamar.golan'), 'scenario A: inline highlights for ID, login, IBAN, card, salary (' + hits.length + ')');
const det = await p.$eval('.sp-r', e => e.textContent); ok(det.includes('check digit valid') && det.includes('Luhn valid') && det.includes('mod-97 valid'), 'behind the scenes: detector checks (check digit, Luhn, mod-97)');
await p.click('.dot[data-step="8"]'); await sl(250);
ok((await p.$eval('.sp-l', e => e.textContent)).includes('Safe replacement accepted'), 'left side shows the offered replacement accepted');
const swapped = await p.$$eval('.sp-l mark.sb', m => m.length); ok(swapped >= 3, 'values animate to substitutes (' + swapped + ' swapped so far)');
await p.click('.dot[data-step="10"]'); await sl(250);
const left = await p.$eval('.sp-l', e => e.textContent); ok(left.includes('What the AI received') && !left.includes('230478224') && !left.includes('tamar.golan') && !left.includes('4111 1111 1111 1111'), 'outbound payload shown, no original values');
ok((await p.$eval('.sp-r', e => e.textContent)).includes('Leak check passed'), 'leak check step');
await p.click('.dot[data-step="12"]'); await sl(250);
const rid = await p.$eval('[aria-label="Re-identified reply"]', e => e.textContent).catch(() => ''); ok(rid.includes('230478224') && rid.includes('4111 1111 1111 1111'), 'AI reply re-identified locally with real values');
ok((await p.$eval('.sp-l', e => e.textContent)).includes('expires after 24 h'), 'vault note');
await p.click('.dot[data-step="13"]'); await sl(250);
ok(!!(await p.$('#finScn')) && !(await p.$('.sp-r')), 'last step shows the outcome (finale) screen');
await p.click('#finScn .rm[data-jump="12"]'); await sl(250);
ok((await p.$eval('.sp-r', e => e.textContent)).includes('vault_ref') || (await p.$eval('.sp-r', e => e.textContent)).length > 50, 'recap jumps back to the reply step, split view returns');
ok((await p.$$eval('.rs-ms', e => e.filter(x => /ms$/.test(x.textContent)).length)) >= 10, 'timings in ms on pipeline steps');
await p.click('.dot[data-step="13"]'); await sl(250);
ok(await p.$$eval('.dot', d => d.filter(x => x.classList.contains('past') || x.classList.contains('on')).length) === 14, 'all 14 steps done at the end');
ok((await p.$eval('#scPlay', e => e.textContent)) === 'Replay', 'Play becomes Replay at the end');
await p.click('#scReplay'); await sl(300); ok(await p.evaluate(() => SCN.playing && SCN.i <= 0), 'Replay restarts from the beginning');
await p.evaluate(() => { scnStop(); });
// scenario B
await p.click('[data-sc=code]'); await sl(500); await p.evaluate(() => scnStop());
ok(await p.evaluate(() => SCN.sc === 'code' && location.hash.includes('code')), 'scenario B selectable');
const U = await p.evaluate(() => { const M = scnModel('code'); const o = M.ob.text; return { act: M.ev.action, akia: /AKIAFAKE/.test(o) && !o.includes('AKIAIOSFODNN7EXAMPLE'), pw: !o.includes('Xq7!vT2pLm9z') && /FAKE/.test(o), host: !o.includes('pg-claims-stg.internal') && /\.internal/.test(o), ip: /192\.0\.2\.\d+/.test(o) && !o.includes('10.24.8.17'), mail: !o.includes('dana.levi@') && o.includes('@example.org'), sameLen: M.ob.entries.filter(e => e.det === 'secret').every(e => e.sub.length === e.orig.length), rt: M.rid.text.includes('AKIAIOSFODNN7EXAMPLE') && M.rid.text.includes('pg-claims-stg.internal') && M.rid.text.includes('10.24.8.17') && M.rid.text.includes('Xq7!vT2pLm9z'), leaks: M.ob.leaks.length }; });
ok(U.act === 'substitute', 'scenario B decision is Substitute'); ok(U.akia && U.pw && U.sameLen, 'fake secrets: same length, clearly fake, originals gone'); ok(U.host && U.ip, 'aliased hostname and RFC 5737 IP (192.0.2.x)'); ok(U.mail, 'fake customer emails on reserved domain'); ok(U.rt && !U.leaks, 'code: re-identification restores originals, no leaks');
const T = await p.evaluate(() => { const M = scnModel('text'); return { act: M.ev.action, id: ilIdOk(M.ob.entries.find(e => e.det === 'il_id').sub), card: luhn(M.ob.entries.find(e => e.det === 'card').sub.replace(/\D/g, '')), iban: ibanOk(M.ob.entries.find(e => e.det === 'iban').sub), rt: M.rid.text.includes('230478224') }; });
ok(T.act === 'substitute' && T.id && T.card && T.iban && T.rt, 'scenario A: substitute decision, valid fake ID / card / IBAN, round trip');
// proprietary code rule unchanged: non-engineering code to public is still blocked
const pol = await p.evaluate(() => { const fs = scan(SCEN.code.text); return ['rnd', 'cs'].map(d => evaluate(counts(fs), d, 'public', S.policy).action).join(','); });
ok(pol.split(',')[1] === 'block', 'secrets outside Engineering to public tools stay blocked (' + pol + ')');
await p.click('.dot[data-step="2"]'); await sl(250);
ok((await p.$$('.sp-l .cl.flagged')).length >= 4, 'scenario B: flagged code lines (' + (await p.$$('.sp-l .cl.flagged')).length + ')');
ok((await p.$eval('.sp-r', e => e.textContent)).includes('entropy'), 'entropy shown for secrets');
await p.click('.dot[data-step="8"]'); await sl(250); ok(!!(await p.$('.diffv')) && (await p.$$('.diffv .dl.del')).length >= 4, 'scenario B: side-by-side diff');
// keyboard
await p.focus('.dot[data-step="3"]'); await p.keyboard.press('Enter'); await sl(200); ok((await p.evaluate(() => SCN.i)) === 3, 'step dots work from the keyboard');
// tooltips on scenario
const tips = await p.evaluate(() => [...document.querySelectorAll('main h1, main h2')].filter(h => !(h.nextElementSibling && h.nextElementSibling.classList.contains('ib'))).map(h => h.textContent)); ok(!tips.length, 'tooltips on scenario headings' + (tips.length ? ' missing: ' + tips : ''));
// reduced motion
const rm = await b.newPage(); await rm.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await rm.setViewport({ width: 1440, height: 900 });
await rm.goto(BASE + '#/scenario/text', { waitUntil: 'networkidle0' }); await sl(500); ok(await rm.evaluate(() => scnReduced()), 'reduced-motion preference detected'); await rm.evaluate(() => scnStop());
// phone
const m = await b.newPage(); m.on('pageerror', e => errs.push(e.message)); await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await m.goto(BASE + '#/scenario/code', { waitUntil: 'networkidle0' }); await m.evaluate(() => localStorage.setItem('sluice.welcomed', 'true')); await sl(600); await m.evaluate(() => scnStop());
ok((await m.evaluate(() => document.documentElement.scrollWidth)) <= 390, 'phone: no horizontal overflow');
ok(await m.$eval('.phone-tabs', e => getComputedStyle(e).display !== 'none') && await m.$eval('.syncbar', e => getComputedStyle(e).display !== 'none'), 'phone: side tabs and sync indicator');
ok(await m.$eval('.sp-r', e => getComputedStyle(e).display === 'none'), 'phone: one side at a time');
await m.click('[data-pane=gate]'); await sl(200); ok(await m.$eval('.sp-r', e => getComputedStyle(e).display !== 'none') && await m.$eval('.sp-l', e => getComputedStyle(e).display === 'none'), 'phone: switch to Behind the scenes');
await m.evaluate(() => location.hash = '#/overview'); await sl(400); ok((await m.evaluate(() => document.documentElement.scrollWidth)) <= 390, 'phone: overview with hero fits');
ok(!errs.length, 'no JS errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
console.log(`\n${pass} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
