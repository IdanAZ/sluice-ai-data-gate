// axe-core scan of every view (desktop 1440 + phone 390), plus dialog, drawer and filled states.
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://127.0.0.1:8961/'; const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const out = []; let bad = 0;
const run = async (p, name) => {
  await p.addScriptTag({ path: new URL('./axe.min.js', import.meta.url).pathname });
  const r = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'], resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, impact: x.impact, n: x.nodes.length, ex: x.nodes.slice(0, 3).map(n => n.target.join(' ') + ' :: ' + (n.any[0]?.message || n.all[0]?.message || n.none[0]?.message || '').slice(0, 120)) })));
  out.push(`${name}: ${r.length ? r.map(x => `${x.id}(${x.impact},${x.n}) ${x.ex.join(' | ')}`).join('\n    ') : 'clean'}`); bad += r.length;
};
for (const [w, h, mob] of [[1440, 900, 0], [390, 844, 1]]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, isMobile: !!mob, hasTouch: !!mob }); p.on('dialog', d => d.accept());
  await p.goto(BASE, { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle0' }); await sleep(300);
  await run(p, `${w}px welcome-dialog`); await p.keyboard.press('Escape'); await sleep(200);
  for (const v of ['overview', 'compose', 'approvals', 'scenario/text', 'audit', 'event/rq_9e3779b1', 'rules', 'labels', 'sandbox', 'pipeline', 'about']) { await p.evaluate(v => location.hash = '#/' + v, v); await sleep(500); await run(p, `${w}px ${v}`); }
  await p.evaluate(() => location.hash = '#/compose'); await sleep(300); await p.click('input[name=dest][value=public]'); await p.select('#sample', 't:complaint'); await sleep(300); await run(p, `${w}px compose-blocked`);
  await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 'f:crm_renewals_export.csv'); await sleep(800); await run(p, `${w}px compose-file-approval`);
  await p.evaluate(() => location.hash = '#/compose'); await sleep(300); await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 't:ticket'); await sleep(500); await run(p, `${w}px compose-substitute-preview`);
  await p.evaluate(() => document.querySelector('#send').click()); await sleep(400); await p.evaluate(() => document.querySelector('[data-rid]').click()); await sleep(300); await run(p, `${w}px compose-reidentified`);
  await p.evaluate(() => location.hash = '#/approvals'); await sleep(400); await p.evaluate(() => document.querySelector('[data-rv]').click()); await sleep(300); await run(p, `${w}px approval-review-drawer`); await p.keyboard.press('Escape'); await sleep(200);
  await p.click('#tab-apr-decided'); await sleep(200); await run(p, `${w}px approvals-decided-tab`);
  await p.evaluate(() => { const e = S.events.find(e => e.i >= 0 && e.action === 'substitute'); location.hash = '#/event/' + e.req; }); await sleep(400); await p.click('#tab-ev-lin'); await sleep(200); await run(p, `${w}px event-lineage-tab`); await p.click('#tab-ev-rec'); await sleep(200); await run(p, `${w}px event-record-tab`);
  await p.evaluate(() => location.hash = '#/overview'); await sleep(300); await p.evaluate(() => tipShow(document.querySelector('.kpi'))); await sleep(100); await run(p, `${w}px overview-tooltip-open`); await p.evaluate(() => { const b = document.querySelector('#h1c + .ib'); b.focus(); }); await sleep(100); await run(p, `${w}px overview-tooltip-from-info-button`); await p.keyboard.press('Escape'); await p.click('[data-tv=ch1]'); await sleep(200); await run(p, `${w}px overview-chart-as-table`);
  await p.evaluate(() => location.hash = '#/audit'); await sleep(300); await p.click('#prefs'); await sleep(250); await run(p, `${w}px table-preferences-drawer`); await p.keyboard.press('Escape'); await sleep(200);
  for (const sc of ['text', 'code']) for (const st of [2, 6, 8, 12, 13]) { await p.evaluate((sc, st) => { scnStop(); SCN.sc = sc; SCN.i = st; location.hash = '#/scenario/' + sc; scnRender(); }, sc, st); await sleep(200); await run(p, `${w}px scenario-${sc}-step-${st}`); }
  if (mob) { await p.evaluate(() => { SCN.tab = 'gate'; scnRender(); }); await sleep(200); await run(p, `${w}px scenario-phone-behind-tab`); await p.evaluate(() => { SCN.tab = 'emp'; }); }
  await p.evaluate(() => location.hash = '#/rules'); await sleep(300); await p.click('[data-ed="0"]'); await sleep(200); await run(p, `${w}px rule-drawer`); await p.keyboard.press('Escape');
  await p.click('#runImp'); await sleep(600); await run(p, `${w}px rules-impact`);
  if (mob) { await p.click('#menuBtn'); await sleep(250); await run(p, `${w}px nav-open`); }
  await p.close();
}
console.log(out.join('\n')); console.log('TOTAL violation types:', bad); await b.close();
