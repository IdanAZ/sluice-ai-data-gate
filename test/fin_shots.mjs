import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://127.0.0.1:8961/', O = '../screenshots/finale/'; const sl = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
for (const [vp, w, h, mob] of [['desktop', 1440, 1000, false], ['phone', 390, 844, true]]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2 : 1 });
  await p.goto(BASE + '#/scenario/text', { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.setItem('sluice.welcomed', 'true')); await p.reload({ waitUntil: 'networkidle0' }); await sl(600);
  for (const sc of ['text', 'code']) {
    await p.evaluate(sc => { location.hash = '#/scenario/' + sc; }, sc); await sl(300);
    await p.evaluate(sc => { scnStop(); SCN.sc = sc; SCN.i = 13; scnRender(); window.scrollTo(0, 0); }, sc); await sl(1500);
    await p.screenshot({ path: `${O}${vp}_scenario_${sc}_finale.png`, fullPage: true });
  }
  await p.evaluate(() => location.hash = '#/compose'); await sl(500);
  await p.select('#persona', 'u102'); await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 't:ticket'); await sl(500);
  await p.evaluate(() => { C.thread.length = 0; $('#send').click(); }); await sl(1500);
  await p.evaluate(() => $('[data-rid]')?.click()); await sl(1600);
  const el = await p.$('#finCmp'); if (el) { await el.evaluate(e => e.scrollIntoView()); await sl(300); await el.screenshot({ path: `${O}${vp}_compose_finale_reidentified.png` }); }
  await p.close();
}
await b.close();
