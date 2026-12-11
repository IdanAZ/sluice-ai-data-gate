import puppeteer from 'puppeteer-core';
const U = process.env.BASE || 'https://sluice-ai-data-gate.pages.dev/'; const sl = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] });
for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('requestfailed', r => errs.push('reqfail ' + r.url()));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: tag === 'phone' ? 2 : 1, isMobile: tag === 'phone', hasTouch: tag === 'phone' });
  await p.goto(U, { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.setItem('sluice.welcomed', 'true')); await p.reload({ waitUntil: 'networkidle0' });
  await p.evaluate(() => location.hash = '#/compose'); await sl(400); await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 't:ticket'); await sl(700);
  await p.evaluate(() => { document.querySelector('#toast').innerHTML = ''; window.scrollTo(0, 0); });
  await p.screenshot({ path: `screenshots/live/live_${tag}_substitute_preview.png`, fullPage: tag === 'desktop' });
  await p.evaluate(() => location.hash = '#/overview'); await sl(700);
  await p.mouse.move(5, 5); await p.evaluate(() => document.activeElement.blur()); await sl(400); await p.screenshot({ path: `screenshots/live/live_${tag}_overview.png`, fullPage: tag === 'desktop' });
  console.log(tag, 'errors:', errs.length ? errs.join(' | ') : 'none', 'title:', await p.title());
}
await b.close();
