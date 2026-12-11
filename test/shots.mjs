// Final screenshots: desktop 1440 and phone 390.
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://127.0.0.1:8961/'; const sleep = ms => new Promise(r => setTimeout(r, ms));
const D = '/workspace/ai_data_gate/screenshots/';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none'] });
for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: tag === 'phone' ? 2 : 1, isMobile: tag === 'phone', hasTouch: tag === 'phone' }); p.on('dialog', d => d.accept());
  await p.goto(BASE, { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle0' }); await sleep(400);
  const shot = async (n, full = false) => { await sleep(350); await p.evaluate(() => { document.querySelector('#toast').innerHTML = ''; if (!document.querySelector('.drawer')) window.scrollTo(0, 0); }); await p.screenshot({ path: `${D}${tag}_${n}.png`, fullPage: full }); };
  await shot('00_welcome'); await p.keyboard.press('Escape');
  const go = async hsh => { await p.evaluate(x => location.hash = x, hsh); await sleep(450); };
  await go('#/compose'); await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 't:ticket'); await sleep(500); await shot('01_substitute_preview', tag === 'desktop');
  await p.evaluate(() => document.querySelector('#send').click()); await sleep(450); await p.evaluate(() => document.querySelector('#thread').scrollIntoView({ block: 'start' })); await sleep(200); await shot('02_substitute_ai_reply'); await p.evaluate(() => document.querySelector('[data-rid]').click()); await sleep(350); await p.evaluate(() => document.querySelector('#thread').scrollIntoView({ block: 'start' })); await sleep(200); await shot('03_reidentified');
  await p.evaluate(() => document.querySelector('#clr').click()); await p.click('input[name=dest][value=public]'); await p.select('#sample', 't:complaint'); await shot('04_compose_blocked', tag === 'desktop');
  await p.select('#persona', await p.$$eval('#persona option', o => o.find(x => x.textContent.includes('Sales')).value)); await sleep(300);
  await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 'f:crm_renewals_export.csv'); await sleep(900); await p.type('#just', 'Cleaning the renewal list before the Sunday campaign goes out.'); await p.click('#reqAp'); await sleep(300); await shot('05_compose_approval_pending', tag === 'desktop');
  await go('#/approvals'); await shot('06_approver_inbox', tag === 'desktop'); await p.evaluate(() => document.querySelector('[data-rv]').click()); await sleep(350); await shot('07_approval_review');
  await p.keyboard.press('Escape'); await sleep(200);
  await p.select('#persona', await p.$$eval('#persona option', o => o.find(x => x.textContent.includes('Human Resources')).value)); await sleep(300);
  await go('#/overview'); await sleep(300); await shot('08_overview', tag === 'desktop');
  await go('#/audit'); await shot('09_audit', tag === 'desktop');
  await p.evaluate(() => { location.hash = '#/event/' + S.events.find(e => e.i >= 0 && e.action === 'substitute').req; }); await sleep(450); await p.click('#tab-ev-lin'); await shot('10_event_lineage', tag === 'desktop');
  await go('#/rules'); await p.click('[data-ed="4"]'); await sleep(250); await shot('11_rule_drawer');
  await p.select('.drawer select[name=ract]', 'block'); await p.click('#dSave'); await sleep(250); await p.click('#runImp'); await sleep(800); await shot('12_rules_impact', tag === 'desktop');
  await p.click('#dDiscard'); await sleep(200);
  await go('#/labels'); await shot('13_labels', tag === 'desktop');
  await go('#/sandbox'); await shot('14_sandbox', tag === 'desktop');
  await go('#/pipeline'); await shot('15_pipeline', tag === 'desktop');
  await go('#/about'); await shot('16_about', tag === 'desktop');
  if (tag === 'phone') { await go('#/overview'); await p.click('#menuBtn'); await sleep(300); await shot('17_nav_open'); }
  await p.close();
}
await b.close(); console.log('done');
