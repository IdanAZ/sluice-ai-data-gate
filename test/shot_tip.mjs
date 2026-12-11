import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }); const sl = ms => new Promise(r => setTimeout(r, ms));
for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: tag === 'phone' ? 2 : 1, isMobile: tag === 'phone', hasTouch: tag === 'phone' });
  await p.goto('http://127.0.0.1:8961/#/overview', { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.setItem('sluice.welcomed', 'true')); await p.reload({ waitUntil: 'networkidle0' }); await sl(400);
  if (tag === 'desktop') { await p.hover('.kpi:nth-child(3)'); await sl(500); await p.screenshot({ path: 'screenshots/desktop_18_tooltip_kpi.png', clip: { x: 200, y: 0, width: 900, height: 440 } }); await p.hover('#h1c + .ib'); await sl(500); await p.screenshot({ path: 'screenshots/desktop_19_tooltip_chart.png', clip: { x: 200, y: 160, width: 900, height: 420 } }); }
  else { await p.tap('#h1c + .ib'); await sl(400); await p.screenshot({ path: 'screenshots/phone_18_tooltip.png' }); }
}
await b.close();
