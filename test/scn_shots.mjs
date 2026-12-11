import puppeteer from 'puppeteer-core';
const B = process.env.BASE || 'http://127.0.0.1:8961/'; const sl = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] });
const frames = { text: [[2, 'detect'], [6, 'offer'], [8, 'swap'], [10, 'sent'], [12, 'reidentified']], code: [[2, 'detect'], [6, 'offer'], [8, 'swap'], [10, 'sent'], [12, 'reidentified']] };
for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: tag === 'phone' ? 2 : 1, isMobile: tag === 'phone', hasTouch: tag === 'phone' });
  await p.goto(B + '#/scenario/text', { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.setItem('sluice.welcomed', 'true')); await p.reload({ waitUntil: 'networkidle0' }); await sl(400);
  for (const sc of ['text', 'code']) for (const [i, name] of frames[sc]) {
    await p.evaluate((sc, i) => { scnStop(); SCN.sc = sc; SCN.i = i; SCN.tab = 'emp'; location.hash = '#/scenario/' + sc; scnRender(); window.scrollTo(0, 0); }, sc, i); await sl(350);
    await p.evaluate(() => { document.querySelector('#toast').innerHTML = ''; });
    await p.screenshot({ path: `screenshots/scenario/${tag}_${sc}_${String(i).padStart(2, '0')}_${name}.png`, fullPage: false });
    if (tag === 'phone') { await p.evaluate(() => { SCN.tab = 'gate'; scnRender(); }); await sl(250); await p.screenshot({ path: `screenshots/scenario/phone_${sc}_${String(i).padStart(2, '0')}_${name}_behind.png` }); }
  }
  await p.close();
}
await b.close(); console.log('ok');
