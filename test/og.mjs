// Social preview image 1200x627 for v15: safe-substitute flow in the Compose view.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] });
const p = await b.newPage(); await p.setViewport({ width: 1200, height: 627 });
await p.goto('http://127.0.0.1:8961/', { waitUntil: 'networkidle0' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sluice.welcomed', 'true'); location.hash = '#/compose'; }); await p.reload({ waitUntil: 'networkidle0' });
await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 't:ticket'); await new Promise(r => setTimeout(r, 600));
await p.evaluate(() => { document.querySelector('#toast').innerHTML = ''; const e = document.querySelector('#prev-h'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 60); });
await new Promise(r => setTimeout(r, 200));
await p.screenshot({ path: '/workspace/ai_data_gate/site/og-image.png' }); await b.close();
