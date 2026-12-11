import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://127.0.0.1:8961/'; const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const p = await b.newPage(); const errs = [];
p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('CONSOLE ' + m.text()));
p.on('dialog', d => d.accept());
await p.setViewport({ width: 1440, height: 900 });
await p.goto(BASE, { waitUntil: 'networkidle0' });
await p.screenshot({ path: 'screenshots/_welcome.png' });
await p.evaluate(() => { localStorage.setItem('sluice.welcomed', 'true'); }); 
for (const v of (process.argv[2] || 'overview,compose,audit,rules,labels,sandbox,pipeline,about').split(',')) {
  await p.goto(BASE + '#/' + v, { waitUntil: 'networkidle0' }); await p.reload({ waitUntil: 'networkidle0' }); await sleep(400);
  await p.screenshot({ path: `screenshots/_${v.replace(/\//g, '_')}.png`, fullPage: true });
  console.log(v, await p.evaluate(() => document.querySelector('h1')?.textContent));
}
console.log(errs.join('\n') || 'no errors'); await b.close();
