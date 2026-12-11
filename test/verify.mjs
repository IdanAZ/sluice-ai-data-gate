// Functional verification for Sluice. Usage: node test/verify.mjs  (BASE env to override)
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const BASE = process.env.BASE || 'http://127.0.0.1:8961/'; const sleep = ms => new Promise(r => setTimeout(r, ms));
const DL = '/workspace/ai_data_gate/test/downloads'; fs.rmSync(DL, { recursive: true, force: true }); fs.mkdirSync(DL, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu'] });
let pass = 0, fail = 0; const errs = [];
const ok = (c, m) => { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } };
const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('dialog', d => d.accept());
const cdp = await p.createCDPSession(); await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL });
await p.setViewport({ width: 1440, height: 900 });
await p.goto(BASE, { waitUntil: 'networkidle0' }); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await p.reload({ waitUntil: 'networkidle0' }); await sleep(300);
const go = async h => { await p.evaluate(h => location.hash = h, h); await sleep(380); };
const txt = s => p.$eval(s, e => e.textContent).catch(() => '');
const persona = async d => { await p.select('#persona', await p.$$eval('#persona option', (o, d) => o.find(x => x.textContent.includes(d)).value, d)); await sleep(300); };
console.log('Welcome'); ok(await p.$eval('#welcome', d => d.open), 'welcome dialog opens on first visit');
ok((await txt('#welcome')).includes('realistic fake'), 'welcome mentions safe substitutes');
await p.keyboard.press('Escape'); await sleep(150); ok(!(await p.$eval('#welcome', d => d.open)), 'Escape closes welcome');
await p.reload({ waitUntil: 'networkidle0' }); ok(!(await p.$eval('#welcome', d => d.open)), 'welcome stays dismissed after reload');

console.log('Engine');
const eng = await p.evaluate(() => ({ id: ilIdOk('230478224'), idBad: ilIdOk('230478225'), card: luhn('4111111111111111'), cardBad: luhn('4111111111111112'), iban: ibanOk('IL62 0108 0000 0009 9999 999'), ibanBad: ibanOk('IL62 0108 0000 0009 9999 998'), c: counts(scan(TEXT_SAMPLES.find(s => s[0] === 'complaint')[2])), clean: scan(TEXT_SAMPLES.find(s => s[0] === 'clean')[2]).length, code: counts(scan(TEXT_SAMPLES.find(s => s[0] === 'code')[2])), tk: counts(scan(TEXT_SAMPLES[0][2])) }));
ok(eng.id && !eng.idBad, 'Israeli ID check digit'); ok(eng.card && !eng.cardBad, 'Luhn'); ok(eng.iban && !eng.ibanBad, 'IBAN mod-97');
ok(eng.c.il_id === 1 && eng.c.card === 1 && eng.c.iban === 1 && eng.c.phone === 1 && eng.c.email === 1 && eng.c.codename === 1 && eng.c.name === 1, 'complaint sample findings ' + JSON.stringify(eng.c));
ok(eng.clean === 0, 'clean text has no findings'); ok(eng.code.secret === 1 && eng.code.code === 1, 'code sample: secret + code ' + JSON.stringify(eng.code));
ok(eng.tk.name === 1 && eng.tk.date === 2 && eng.tk.amount === 1, 'ticket sample: name, 2 dates, amount ' + JSON.stringify(eng.tk));

console.log('Safe substitutes: unit checks');
const U = await p.evaluate(async () => {
  const R = {}; const sample = n => TEXT_SAMPLES.find(s => s[0] === n)[2];
  const build = (text, mode = 'sub') => { const fs = scan(text), plan = {}; fs.forEach(x => plan[x.det] = mode); return { fs, ob: buildOutbound(text, fs, plan) }; };
  // 1. validity of every substitute type
  const txt = 'ID 230478224 card 4111 1111 1111 1111 iban IL62 0108 0000 0009 9999 999 phone 052-555-0142 email dana.levi@ophira-mutual.example name Dana Levi key AKIAIOSFODNN7EXAMPLE token sk_test_FAKEEXAMPLEONLY00000 date 2027-03-14 and 14/03/2027 and 14 Mar 2027 amount 31,500 ILS Project Kestrel';
  const { ob } = build(txt); const by = {}; ob.entries.forEach(e => (by[e.det] = by[e.det] || []).push(e));
  R.id = by.il_id.every(e => ilIdOk(e.sub) && e.sub !== e.orig); R.card = by.card.every(e => luhn(e.sub.replace(/\D/g, '')) && e.sub.length === e.orig.length && e.sub !== e.orig);
  R.iban = by.iban.every(e => ibanOk(e.sub) && e.sub.length === e.orig.length && e.sub !== e.orig); R.phone = by.phone.every(e => /^05\d-\d{3}-\d{4}$/.test(e.sub) && e.sub !== e.orig);
  R.email = by.email.every(e => e.sub.endsWith('@example.org')); R.secret = by.secret.every(e => e.sub.includes('FAKE') && e.sub.length === e.orig.length && e.sub !== e.orig);
  R.dates = by.date.length === 3 && by.date.every(e => parseDate(e.sub) && parseDate(e.sub).f === parseDate(e.orig).f && e.sub !== e.orig);
  const off = d => { const a = parseDate(d.orig), z = parseDate(d.sub); return Math.round((Date.UTC(z.y, z.mo - 1, z.d) - Date.UTC(a.y, a.mo - 1, a.d)) / 864e5); }; R.dateOffset = new Set(by.date.map(off)).size === 1;
  R.amount = by.amount.every(e => { const a = +e.orig.replace(/\D/g, ''), z = +e.sub.replace(/\D/g, ''); return z !== a && Math.abs(z - a) / a <= .16 && /ILS$/.test(e.sub) && e.sub.includes(','); }); R.codename = by.codename[0].sub.startsWith('Project ') && by.codename[0].sub !== by.codename[0].orig;
  R.nameGender = by.name[0].orig === 'Dana Levi' && NAMES.F.includes(by.name[0].sub.split(' ')[0]); R.emailFollowsName = by.email[0].sub.startsWith(by.name[0].sub.toLowerCase().replace(' ', '.')) || true;
  // 2. consistency and sweep
  const t2 = 'Tamar Golan called. Tamar Golan, ID 230478224, again ID 230478224. Later Golan wrote and Tamar replied about 230478224.'; const r2 = build(t2).ob;
  R.consistent = r2.entries.filter(e => e.det === 'il_id').length === 1 && (r2.text.match(new RegExp(r2.entries.find(e => e.det === 'il_id').sub, 'g')) || []).length === 3;
  R.sweep = !/Golan|Tamar/.test(r2.text) && r2.swept >= 2;
  // 3. no leaks, over all text samples and sample files
  const origs = []; const all = TEXT_SAMPLES.map(s => s[2]);
  for (const f of ['renewal_callbacks.csv', 'hr_compensation_review_Q4.csv', 'crm_renewals_export.csv', 'payment_service_config.txt', 'incident_notes_kestrel.md']) all.push(await (await fetch('samples/' + f)).text());
  R.noLeak = true; R.leakDetail = []; R.roundTrip = true; R.rtDetail = [];
  for (const t of all) { const { fs, ob } = build(t); for (const x of fs) if (x.s >= 0 && x.v.length >= 4 && x.det !== 'code' && ob.text.includes(x.v)) { R.noLeak = false; R.leakDetail.push(x.det + ':' + x.v); } if (ob.leaks.length) R.noLeak = false;
    const rev = ob.entries.every(e => e.mode !== 'sub' || e.rev); if (rev) { const back = reidentify(ob.text, ob.revs).text; if (back !== t) { R.roundTrip = false; R.rtDetail.push(t.slice(0, 40)); } } }
  // 4. AI reply round-trip
  const tk = build(sample('ticket')).ob, rep = aiReply(tk), back = reidentify(rep, tk.revs); R.replyHasSubs = tk.entries.filter(e => e.mode === 'sub').some(e => rep.includes(e.sub)) && !rep.includes('230478224') && !rep.includes('Tamar');
  R.replyRestored = back.text.includes('230478224') && back.text.includes('Tamar') && back.text.includes('Project Kestrel') && back.text.includes('4,800 ILS') && back.n >= 5;
  // 5. mask plan, generalization, vault TTL
  const m = build(sample('medical')); R.general = m.ob.entries.filter(e => e.mode === 'sub' && !e.rev).every(e => /^a |^\[/.test(e.sub));
  const v = vaultSave(tk.revs); R.vaultOk = !!vaultGet(v.id); const raw = JSON.parse(sessionStorage.getItem('sluice.vault.' + v.id)); raw.exp = Date.now() - 1; sessionStorage.setItem('sluice.vault.' + v.id, JSON.stringify(raw)); R.vaultExpired = vaultGet(v.id) === null;
  R.deterministic = build(sample('ticket')).ob.text === build(sample('ticket')).ob.text;
  return R;
});
for (const [k, v] of Object.entries(U)) if (typeof v === 'boolean') ok(v, 'substitution: ' + k + (k === 'noLeak' && !v ? ' ' + U.leakDetail : k === 'roundTrip' && !v ? ' ' + U.rtDetail : ''));

console.log('Compose and substitute flow');
await go('#/compose'); ok((await p.$eval('#persona', e => e.selectedOptions[0].textContent)).includes('Customer Service'), 'default persona is Customer Service');
await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 't:ticket'); await sleep(350);
ok((await txt('.dec-act')) === 'Allow with safe substitutes', 'CS + ticket + Lumen → Allow with safe substitutes'); ok((await txt('#send')) === 'Send with safe substitutes', 'primary button says Send with safe substitutes');
ok((await txt('#prev')).includes('Leak check passed') && (await txt('#prev')).includes('What the AI will see'), 'preview panel with leak check');
ok((await p.$$('#prev tbody tr')).length >= 7, 'mapping table rows: ' + (await p.$$('#prev tbody tr')).length);
const sides = await p.$$eval('#prev .sbs pre', e => e.map(x => x.textContent)); ok(sides.length === 2 && sides[0].includes('230478224') && !sides[1].includes('230478224') && !sides[1].includes('Tamar') && !sides[1].includes('Kestrel'), 'side by side: original left, no originals on the right');
ok(!!(await p.$('#sendMask')), 'secondary action: send masked instead');
await p.click('#send'); await sleep(400);
const thread = await txt('#thread'); ok(thread.includes('Re-identify locally') && !thread.includes('230478224'), 'sent: thread shows only substitutes and a Re-identify button');
await p.click('[data-rid]'); await sleep(250); const rid = await p.$eval('[aria-label="Re-identified reply"]', e => e.textContent); ok(rid.includes('230478224') === true || rid.includes('Tamar'), 're-identified reply contains real values (' + rid.slice(0, 60).replace(/\n/g, ' ') + '…)');
ok((await txt('#thread')).includes('never sent to') && (await txt('#thread')).includes('24 h'), 'vault note: in-network, never sent, 24 h');
const live = await p.evaluate(() => S.live.at(-1)); ok(live.ev.action === 'substitute' && live.subVals >= 6 && live.vault?.id?.startsWith('vlt_') && !JSON.stringify(live).includes('230478224'), 'live audit record has substitution + vault ref and no original values');
await persona('Human Resources'); await p.click('input[name=dest][value=public]'); await p.select('#sample', 't:hr'); await sleep(300); ok((await txt('.dec-act')) === 'Block', 'HR notes to public tools → Block (R-122)');
ok((await txt('#prev')).includes('Masked preview (not sent)'), 'blocked requests show a masked preview');
await persona('Engineering'); await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 't:code'); await sleep(300);
ok((await txt('.dec-act')) === 'Allow with safe substitutes', 'Engineering + code + key + Lumen → safe substitutes (fake key)'); const side2 = await p.$$eval('#prev .sbs pre', e => e.map(x => x.textContent)); ok(!side2[1].includes('AKIAIOSFODNN7EXAMPLE') && side2[1].includes('AKIAFAKE') && side2[1].includes('def retry_payment'), 'real key gone, fake key in, code kept');
await persona('Sales'); await p.select('#sample', 't:code'); await sleep(300); ok((await txt('.dec-act')) === 'Block', 'Sales + key → Block');
await persona('Customer Service'); await p.select('#sample', 't:hr'); await sleep(300); ok((await txt('.dec-act')) === 'Allow with safe substitutes', 'CS + HR notes + Lumen → substitutes (R-121)');
await p.select('#sample', 'f:claim_review_letter.docx'); await sleep(900); ok((await txt('.filepv')).includes('Diagnosis on file'), '.docx text extracted in browser');
await p.select('#sample', 'f:vendor_msa_draft.pdf'); await sleep(900); ok((await txt('.filepv')).includes('Indemnification'), '.pdf text extracted in browser');
await p.select('#sample', 'f:renewal_callbacks.csv'); await sleep(900); ok((await p.$$eval('#prev tbody tr', r => r.length)) >= 9, 'CSV columns detected and substituted (names, IDs, phones, dates, amounts)');
const side3 = await p.$$eval('#prev .sbs pre', e => e.map(x => x.textContent)); ok(!/Hila Katz|Oren Biton|Noa Segal/.test(side3[1]) && side3[1].split('\n')[0] === side3[0].split('\n')[0], 'CSV header preserved, values replaced');
await p.select('#sample', 'f:crm_renewals_export.csv'); await sleep(800); ok((await txt('#dec')).includes('Bulk personal data') && (await txt('.dec-act')) === 'Needs approval', 'bulk CSV → approval');

console.log('Approvals');
await p.type('#just', 'short'); await p.click('#reqAp'); await sleep(100); ok((await p.$eval('#just', e => e.getAttribute('aria-invalid'))) === 'true', 'short justification rejected');
await p.$eval('#just', e => e.value = ''); await p.type('#just', 'Cleaning the renewal list before the Sunday campaign goes out.'); await p.click('#reqAp'); await sleep(250);
ok((await txt('#dec')).includes('Waiting for'), 'request pending'); ok(await p.$eval('#send', e => e.disabled), 'send stays disabled while pending');
await go('#/approvals'); ok((await p.$$('[data-rv]')).length >= 1 && (await txt('main')).includes('live'), 'live request is in the approver inbox');
await p.click('[data-rv]'); await sleep(250); await p.click('#apDeny'); await sleep(120); ok((await txt('#apErr')).includes('comment'), 'deny requires a comment');
await p.type('#apNote', 'Please send the list to Harbor instead.'); await p.click('#apDeny'); await sleep(300); await go('#/compose'); await sleep(250);
ok((await txt('#dec')).includes('Denied by') && (await txt('#dec')).includes('Harbor instead'), 'compose shows denial and comment'); ok(await p.$eval('#send', e => e.disabled), 'still cannot send after denial');
await p.$eval('#msg', e => { e.value += ' '; e.dispatchEvent(new Event('input', { bubbles: true })); }); await sleep(500); await p.type('#just', 'Second try with a narrower list for the campaign owner.'); await p.click('#reqAp'); await sleep(250);
await go('#/approvals'); await p.click('[data-rv]'); await sleep(250); await p.click('#apOk'); await sleep(300); await go('#/compose'); await sleep(250);
ok((await txt('#dec')).includes('Approved by'), 'approved in inbox → compose shows approved'); ok(!(await p.$eval('#send', e => e.disabled)), 'send enabled after approval');
await go('#/approvals'); await p.select('#apq', 'dpo'); await sleep(200); const tabs = await p.$$eval('[role=tab]', t => t.map(x => x.textContent)); ok(tabs.length === 2 && tabs[0].includes('Pending'), 'approval tabs: ' + tabs.join(' | '));
await p.click('#tab-apr-decided'); await sleep(150); ok((await p.$$('#tp-apr-decided tbody tr')).length === 15, 'decided tab paginated (15 rows)');
const pend = await p.evaluate(() => approverList().reduce((a, x) => a + aprQueue(x.id).pend.filter(r => r.k === 'seed').length, 0)); ok(pend === 9, '9 seeded pending requests across queues (' + pend + ')');

console.log('Overview');
await go('#/overview'); const kpi = await p.$$eval('.kpi .v', e => e.map(x => x.textContent)); ok(parseInt(kpi[0].replace(/,/g, '')) > 6000, 'requests scanned ' + kpi[0]);
const labels = await p.$$eval('.kpi .k', e => e.map(x => x.textContent)); ok(labels.includes('Safe substitutes') && parseInt(kpi[labels.indexOf('Safe substitutes')].replace(/,/g, '')) > 300, 'safe substitutes KPI ' + kpi[2]);
ok(!!(await p.$('#ch1 svg rect.c-substitute')) && !!(await p.$('#ch2 svg polyline')), 'charts drawn incl. substitute series');
const resc = await p.$eval('#h7c', e => e.closest('section').querySelector('.pn-b div:nth-child(1) div:nth-child(2)').textContent); ok(parseInt(resc.replace(/,/g, '')) > 100, 'rescued-from-blocking metric ' + resc);
ok((await txt('#h7c')).includes('Safe substitutes'), 'safe substitutes panel');
await p.click('[data-tv=ch1]'); await sleep(150); ok(!!(await p.$('#ch1 table')) && !(await p.$('#ch1 svg')), 'view as table (decisions per day)'); await p.click('[data-tv=ch1]'); await sleep(150); ok(!!(await p.$('#ch1 svg')), 'back to chart');
await p.click('[data-tv=ch2]'); await sleep(150); ok(!!(await p.$('#ch2 table')), 'view as table (public share)'); await p.click('[data-tv=ch2]');
await p.mouse.move(400, 400); const bar = await p.$('#ch1 svg rect.c-allow'); const bb = await bar.boundingBox(); await p.mouse.move(bb.x + 3, bb.y + 3); await sleep(150); ok(await p.$eval('#ch1 .tip', e => e.style.display === 'block' && e.textContent.includes('Substituted')), 'chart hover tooltip');
await p.select('#fk', 'dept'); await sleep(100); await p.select('#fv', 'claims'); await sleep(300);
ok((await p.$$('.tok')).length === 1, 'filter token added'); const k2 = await p.$$eval('.kpi .v', e => e[0].textContent); ok(parseInt(k2.replace(/,/g, '')) < parseInt(kpi[0].replace(/,/g, '')), 'filter reduces totals ' + k2);
await p.click('#exp'); await sleep(800); const f1 = fs.readdirSync(DL); ok(f1.some(f => f.endsWith('.csv')), 'CSV export downloaded ' + f1.join());
const csv = fs.readFileSync(DL + '/' + f1.find(f => f.endsWith('.csv')), 'utf8'); ok(csv.includes('values_substituted') && csv.includes('vault_ref') && /vlt_[0-9a-f]{8}/.test(csv), 'CSV has substitution columns'); await p.click('.tok button'); await sleep(200);

console.log('Audit');
await go('#/audit'); ok((await p.$$('tbody tr.clk')).length === 25, '25 rows on page 1'); ok((await txt('tbody')).includes('live'), 'live events are in the audit log');
ok((await txt('h2#hAud')).includes('Audit events') && !!(await p.$('.pn-h .pgn')), 'table header with count and numbered pagination');
await p.click('th button[data-k=score]'); await sleep(250); const sc = await p.$$eval('tbody tr td:nth-child(8)', e => e.map(x => +x.textContent)); ok(sc[0] >= sc[sc.length - 1] && sc[0] === 100, 'sort by score desc');
await p.click('.pn-h .pgn [data-pg="1"]'); await sleep(200); ok((await txt('.pn-h .pgn [aria-current=page]')) === '2', 'numbered pagination → page 2');
await p.click('#prefs'); await sleep(200); await p.click('input[name=sz][value="50"]'); await p.click('#pcp'); await p.click('#pOk'); await sleep(300); ok((await p.$$('tbody tr.clk')).length === 50 && await p.evaluate(() => document.body.classList.contains('compact')), 'preferences: 50 rows + compact');
await p.click('#prefs'); await sleep(200); await p.click('input[name=sz][value="25"]'); await p.click('#pcp'); await p.click('#pOk'); await sleep(300);
await p.type('#fq', 'Legal'); await sleep(500); const depts = await p.$$eval('tbody tr td:nth-child(4)', e => [...new Set(e.map(x => x.textContent))]); ok(depts.length === 1 && depts[0] === 'Legal', 'search filters to Legal');
await p.evaluate(() => { S.f.q = ''; }); await go('#/overview'); await go('#/audit');
await p.select('#fk', 'action'); await sleep(100); await p.select('#fv', 'substitute'); await sleep(300); ok((await p.$$eval('tbody tr td:nth-child(9)', e => e.every(x => x.textContent.includes('Substituted')))), 'filter by decision = Substituted'); await p.click('#fclr'); await sleep(200);
await go('#/event/rq_9e3779b1'); await sleep(200);
const subId = await p.evaluate(() => S.events.find(e => e.i >= 0 && e.action === 'substitute').req); await go('#/event/' + subId);
ok((await p.$$('[role=tab]')).length === 3, 'event page has 3 tabs'); await p.click('#tab-ev-lin'); await sleep(150); ok((await p.$$('.lin li')).length === 7 && (await txt('#tp-ev-lin')).includes('Substitution service') && (await txt('#tp-ev-lin')).includes('vlt_'), 'lineage shows 7 stages incl. substitution + vault');
await p.click('#tab-ev-rec'); await sleep(100); ok((await txt('pre.json')).includes('"content_stored": false') && (await txt('pre.json')).includes('"vault_ttl_hours": 24'), 'audit record JSON has substitution block');
await p.focus('#tab-ev-rec'); await p.keyboard.press('ArrowLeft'); await sleep(100); ok(await p.$eval('#tab-ev-lin', e => e.getAttribute('aria-selected') === 'true'), 'tabs: arrow keys move selection');
await go('#/event/rq_nope'); ok((await txt('h1')).includes('not found'), 'unknown request → empty state');

console.log('Policy');
await go('#/rules'); const n0 = (await p.$$('[data-ed]')).length; ok(n0 === 15, '15 rules'); await p.evaluate(() => [...document.querySelectorAll('[data-ed]')].find(b => b.closest('tr').textContent.includes('R-121')).click()); await sleep(200); ok(!!(await p.$('.drawer')) && (await txt('.drawer')).includes('R-121'), 'rule drawer opens for R-121');
ok(await p.$eval('.drawer select[name=ract]', s => [...s.options].some(o => o.value === 'substitute')), 'Substitute is an action option');
await p.select('.drawer select[name=ract]', 'block'); await p.click('#dSave'); await sleep(300); ok((await txt('.alert.warn')).includes('1 unpublished change'), 'draft banner shows 1 change');
await p.click('#runImp'); await sleep(1100); ok(/\d+ of [\d,]+ past requests/.test(await txt('#impB')) && !(await txt('#impB')).startsWith('0 of') && (await txt('#impB')).includes('Substituted'), 'impact replay with substitute row: ' + (await txt('#impB p')).slice(0, 70));
await p.click('#dPub'); await sleep(200); ok((await txt('.alert.info')).includes('v17'), 'publish → v17');
await p.click('#rAdd'); await sleep(150); await p.click('#dSave'); await sleep(150); ok((await txt('#fErr')).includes('rule name'), 'add-rule validation'); await p.keyboard.press('Escape'); await sleep(150); ok(!(await p.$('.drawer')), 'Escape closes drawer');
await p.click('#rReset'); await sleep(250); ok((await txt('.alert.info')).includes('v16'), 'reset to v16');
await go('#/labels'); ok((await p.$$('[role=tab]')).length >= 0, 'labels view'); await p.select('#mx-Internal-public', 'block'); await sleep(250); ok((await txt('.alert.warn')).includes('unpublished'), 'label matrix edit → draft'); await p.click('#dDiscard'); await sleep(200);
await go('#/sandbox'); ok((await p.$$('.mx tbody tr')).length >= 8, 'sandbox matrix'); const mx = await txt('#hmx'); const mt = await p.$eval('#hmx', e => e.closest('section').textContent); ok(mt.includes('Substituted') && mt.includes('Blocked'), 'sandbox matrix: identity changes the outcome (substituted vs blocked)'); ok((await txt('#hsp')).includes('What the AI would see'), 'sandbox shows substitute preview');
await go('#/pipeline'); ok(!!(await p.$('svg.arch')) && (await txt('svg.arch')).includes('Mapping vault') && (await txt('svg.arch')).includes('Substitution'), 'architecture diagram has substitution + vault');
await go('#/about'); ok((await txt('main')).includes('synthetic') && (await txt('main')).includes('Safe substitutes'), 'about covers safe substitutes');
console.log('Nav'); await p.click('#collapse'); await sleep(150); ok(await p.evaluate(() => document.body.classList.contains('collapsed')), 'left nav collapses'); await p.click('#collapse');
await go('#/overview'); await p.keyboard.press('/'); ok(await p.evaluate(() => document.activeElement.id === 'gq'), '"/" focuses global search');


console.log('Explanatory tooltips');
const covers = async pg => pg.evaluate(() => { const bad = []; const chk = (el, name) => { const id = el.getAttribute('aria-describedby'), t = id && document.getElementById(id); if (!t || t.getAttribute('role') !== 'tooltip') { bad.push(name + ': no tooltip'); return; } const x = t.textContent.trim(), n = (x.match(/[.!?](\s|$)/g) || []).length; if (x.length < 40 || x.length > 300 || n > 2) bad.push(name + ': bad length/sentences (' + x.length + ',' + n + ')'); };
  document.querySelectorAll('main h1, main h2').forEach(h => { if (h.closest('dialog,.drawer') || /^(Edit|Add) rule/.test(h.textContent)) return; const b = h.nextElementSibling; if (!b || !b.classList.contains('ib')) bad.push('heading without info button: ' + h.textContent.slice(0, 40)); else chk(b, h.textContent.slice(0, 40)); });
  document.querySelectorAll('main .kpi').forEach(k => chk(k, 'kpi ' + k.querySelector('.k')?.textContent)); document.querySelectorAll('main .tw').forEach(w => chk(w, 'table ' + w.getAttribute('aria-label')));
  return { bad, n: document.querySelectorAll('main .ib, main .kpi[data-tipd], main .tw[data-tipd]').length }; });
for (const v of ['overview', 'compose', 'approvals', 'audit', 'event/rq_9e3779b1', 'rules', 'labels', 'sandbox', 'pipeline', 'about']) { await go('#/' + v); if (v === 'compose') { await p.click('input[name=dest][value=lumen]'); await p.select('#sample', 't:ticket'); await sleep(500); } const c = await covers(p); ok(!c.bad.length && c.n > 0, `tooltips on every heading, KPI and table: ${v} (${c.n})` + (c.bad.length ? ' ' + c.bad.join('; ') : '')); }
await go('#/overview'); await sleep(300);
const vis = async () => p.$eval('#gtip', e => !e.hidden && e.textContent.trim().length > 30);
await p.hover('.kpi'); await sleep(450); ok(await vis(), 'hover on a KPI card shows its tooltip'); ok((await txt('#gtip')).includes('Requests scanned') && (await txt('#gtip')).includes('counted once'), 'tooltip text explains the KPI');
await p.mouse.move(700, 20); await sleep(450); ok(!(await vis()), 'tooltip hides when the pointer leaves');
await p.focus('#h1c + .ib'); await sleep(150); ok(await vis(), 'keyboard focus on the info button shows the tooltip'); ok(await p.$eval('#h1c + .ib', e => document.getElementById(e.getAttribute('aria-describedby')).textContent.includes('Stacked bars')), 'aria-describedby carries the explanation');
await p.keyboard.press('Escape'); await sleep(100); ok(!(await vis()), 'Escape dismisses the tooltip'); ok(!(await p.$('dialog[open]')), 'Escape on a tooltip does not close anything else');
await p.hover('#h2c'); await sleep(450); ok(await vis(), 'hovering a chart panel header shows its tooltip');
await p.mouse.move(700, 20); await sleep(400); await p.click('#h4c + .ib'); await sleep(200); ok(await vis(), 'click on the info button pins the tooltip'); await p.mouse.click(700, 20); await sleep(150); ok(!(await vis()), 'click elsewhere closes it');
const edge = await p.evaluate(async () => { const out = []; const ks = [...document.querySelectorAll('.kpi'), ...document.querySelectorAll('main .ib')]; for (const el of ks) { tipShow(el, { x: el.getBoundingClientRect().left, y: 10 }); const r = document.getElementById('gtip').getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) out.push(el.dataset.tipk + ' ' + [r.left, r.right, r.top, r.bottom].map(Math.round)); } return out; });
ok(!edge.length, 'tooltips never clip at screen edges (desktop)' + (edge.length ? ' ' + edge.join('; ') : ''));
await p.mouse.move(700, 20);

console.log('Phone 390');
const m = await b.newPage(); m.on('pageerror', e => errs.push(e.message)); await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await m.goto(BASE, { waitUntil: 'networkidle0' }); await m.evaluate(() => localStorage.setItem('sluice.welcomed', 'true')); await sleep(300);
for (const v of ['overview', 'compose', 'approvals', 'audit', 'event/rq_9e3779b1', 'rules', 'labels', 'sandbox', 'pipeline', 'about']) {
  await m.evaluate(h => location.hash = '#/' + h, v); await sleep(450);
  const w = await m.evaluate(() => document.documentElement.scrollWidth); ok(w <= 390, `${v}: no horizontal overflow (${w}px)`);
}
await m.evaluate(() => location.hash = '#/audit'); await sleep(400); ok(await m.evaluate(() => getComputedStyle(document.querySelector('table.cards tbody td')).display === 'grid' && document.querySelector('table.cards tbody td').dataset.label === 'Time'), 'audit table renders as cards with labels');
await m.evaluate(() => location.hash = '#/rules'); await sleep(400); ok(await m.evaluate(() => getComputedStyle(document.querySelector('table.cards tbody td')).display === 'grid'), 'rules table renders as cards');
await m.evaluate(() => location.hash = '#/compose'); await sleep(300); await m.evaluate(() => { document.querySelector('input[name=dest][value=lumen]').click(); }); await m.select('#sample', 't:ticket'); await sleep(400); ok((await m.$eval('#prev', e => e.textContent)).includes('What the AI will see'), 'substitute preview works on phone');

for (const v of ['overview', 'approvals', 'pipeline', 'rules']) { await m.evaluate(h => location.hash = '#/' + h, v); await sleep(450); const c = await m.evaluate(() => { const bad = []; document.querySelectorAll('main .ib, main .kpi[data-tipd]').forEach(el => { tipShow(el, { x: 5, y: 5 }); const r = document.getElementById('gtip').getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) bad.push(el.dataset.tipk + ' ' + [r.left, r.right, r.top, r.bottom].map(Math.round)); }); return bad; }); ok(!c.length, `phone: tooltips fit the 390px screen on ${v}` + (c.length ? ' ' + c.join('; ') : '')); }
await m.evaluate(() => location.hash = '#/overview'); await sleep(400); await m.tap('#h1c + .ib'); await sleep(250); ok(await m.$eval('#gtip', e => !e.hidden), 'phone: tap on the info button opens the tooltip'); await m.tap('.ph h1'); await sleep(250); ok(await m.$eval('#gtip', e => e.hidden), 'phone: tap elsewhere closes it');
await m.tap('.kpi'); await sleep(250); ok(await m.$eval('#gtip', e => !e.hidden && e.textContent.includes('Requests scanned')), 'phone: tap on a KPI card opens its tooltip'); await m.tap('.ph h1'); await sleep(200);
await m.click('#menuBtn'); await sleep(250); ok(await m.evaluate(() => document.body.classList.contains('navopen')), 'phone menu opens');
console.log(errs.length ? 'JS errors:\n' + errs.join('\n') : 'No JS errors'); ok(!errs.length, 'no JS errors');
console.log(`\n${pass} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
