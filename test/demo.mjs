// Watch demo button + modal player checks (Sluice). BASE env to point at the live site.
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://127.0.0.1:8961/'; const sl = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
let pass = 0, fail = 0; const errs = [];
const ok = (c, m) => { c ? (pass++, console.log('  ok  ' + m)) : (fail++, console.log('  FAIL ' + m)); };
for (const [w, h, mob] of [[1440, 900, 0], [390, 844, 1]]) {
  const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.setViewport({ width: w, height: h, isMobile: !!mob, hasTouch: !!mob });
  await p.goto(BASE + '#/overview', { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.setItem('sluice.welcomed', 'true')); await p.reload({ waitUntil: 'networkidle0' }); await sl(400);
  const btn = await p.$('.tb-demo'); ok(!!btn && await btn.evaluate(e => getComputedStyle(e).display !== 'none'), `${w}px: Watch demo button visible in the top bar`);
  ok(await p.$eval('.tb-demo', e => e.getAttribute('aria-label')) === 'Watch the demo video', `${w}px: button has an accessible name`);
  await p.click('.tb-demo'); await sl(700);
  ok(await p.$eval('#demoDlg', d => d.open), `${w}px: modal opens`);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.id === 'demoV'), `${w}px: focus moves to the video`);
  const v = await p.$eval('#demoV', e => ({ ctl: e.controls, poster: e.getAttribute('poster'), tr: !!e.querySelector('track[kind=captions]'), label: e.getAttribute('aria-label'), src: e.querySelector('source').getAttribute('src') }));
  ok(v.ctl && v.poster && v.tr && /demo video/i.test(v.label), `${w}px: native controls, poster, captions track, aria-label`);
  await sl(1500);
  const meta = await p.$eval('#demoV', e => ({ blob: e.dataset.blob, src: e.currentSrc, dur: e.duration, rs: e.readyState }));
  ok(meta.blob === '1' && meta.src.startsWith('blob:'), `${w}px: video loaded as a blob (seekable on Cloudflare Pages)`);
  ok(meta.dur > 60 && meta.dur < 95, `${w}px: duration ${meta.dur && meta.dur.toFixed(1)} s`);
  const cues = await p.$$eval('.dv-seek', e => e.length); ok(cues >= 14, `${w}px: transcript has ${cues} cues`);
  await p.evaluate(() => document.querySelector('.dv-tr').open = true); await sl(100);
  await p.evaluate(() => document.querySelectorAll('.dv-seek')[12].click()); await sl(600);
  const t = await p.$eval('#demoV', e => e.currentTime); ok(t > 20, `${w}px: transcript line seeks the video (t=${t.toFixed(1)} s)`);
  await p.addScriptTag({ path: new URL('./axe.min.js', import.meta.url).pathname });
  const ax = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'], resultTypes: ['violations'] })).violations.map(x => x.id + ':' + x.nodes.length));
  ok(!ax.length, `${w}px: axe clean with the modal open` + (ax.length ? ' ' + ax.join(',') : ''));
  await p.keyboard.press('Escape'); await sl(300);
  ok(!(await p.$('#demoDlg')), `${w}px: Escape closes the modal`);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('tb-demo')), `${w}px: focus returns to the button`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= w, `${w}px: no horizontal overflow`);
  const ax2 = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'], resultTypes: ['violations'] })).violations.map(x => x.id + ':' + x.nodes.length));
  ok(!ax2.length, `${w}px: axe clean on the overview with the new button` + (ax2.length ? ' ' + ax2.join(',') : ''));
  if (!mob) { await p.evaluate(() => location.hash = '#/about'); await sl(400); await p.click('.hero [data-demo]'); await sl(500); ok(await p.$eval('#demoDlg', d => d.open), 'About hero button opens the modal'); await p.keyboard.press('Escape'); await sl(200); }
  await p.close();
}
ok(!errs.length, 'no JS errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
console.log(`\n${pass} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
