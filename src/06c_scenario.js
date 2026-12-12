/* ---------- Live scenario: split-screen guided walkthrough ---------- */
const SCEN = {
  text: {
    key: 'text', tab: 'Scenario A · Text', persona: 'cs', dest: 'lumen', file: null,
    title: 'Customer Service pastes customer and payment details into an AI chat',
    text: `Can you help me draft a refund confirmation for this customer?

Login: tamar.golan
Israeli ID: 230478224
IBAN: IL62 0108 0000 0009 9999 999
Card: 4111 1111 1111 1111
Monthly salary: 18,500 ILS

She asked for the refund to arrive before the end of the month.`,
    reply: o => { const g = d => o.entries.find(e => e.det === d && e.mode === 'sub')?.sub; return `Here is a draft you can adapt:\n\nDear customer,\n\nThank you for contacting us. We confirmed your identity with ID ${g('il_id')}. Your refund will be returned to the account ${g('iban')}${g('card') ? ` (card ${g('card')})` : ''}, and you will receive a confirmation by email.\n\nKind regards,\nCustomer Service`; }
  },
  code: {
    key: 'code', tab: 'Scenario B · Code upload', persona: 'rnd', dest: 'lumen', file: 'claims_sync.py',
    title: 'Engineering uploads a Python file with secrets, internal hosts and customer emails',
    text: `Can you review this sync job? It fails on staging.

import os
import psycopg2

API_KEY = "AKIAIOSFODNN7EXAMPLE"
DB_URL = "postgresql://claims_app:Xq7!vT2pLm9z@pg-claims-stg.internal:5432/claims"
CACHE_HOST = "10.24.8.17"

TEST_CUSTOMERS = [
    "dana.levi@customer-07.example",
    "yossi.mizrahi@customer-12.example",
]

def connect():
    return psycopg2.connect(DB_URL)
`,
    reply: o => { const g = d => o.entries.filter(e => e.det === d && e.mode === 'sub').map(e => e.sub); const hosts = g('host'), sec = g('secret'); return `Here is a cleaned-up version of connect() that reads the key from the environment:\n\nAPI_KEY = os.environ["API_KEY"]\n\ndef connect():\n    return psycopg2.connect(DB_URL)\n\nNotes:\n1. The hard-coded key ${sec[0] || ''} is a credential. Move it to an environment variable or a secret store.\n2. The database password ${sec[1] || ''} in DB_URL should be loaded the same way.\n3. connect() opens a new connection on every call to ${hosts.find(h => !/^\d/.test(h)) || 'the database host'} (cache at ${hosts.find(h => /^\d/.test(h)) || 'the cache host'}). Reuse one connection or add a small pool.\n4. Your test fixtures use ${g('email').length} customer addresses (${g('email').join(', ')}), which is fine for a unit test.`; }
  }
};
const SCN_STEPS = [
  ['intercept', 'Intercept', 'The request is caught before it leaves for the AI tool.'],
  ['parse', 'Extract and parse', 'Text is read from the message or the uploaded file.'],
  ['detect', 'Detectors fire', 'Patterns run and every match is validated (check digit, Luhn, mod-97, key formats, entropy).'],
  ['classify', 'Classify sensitivity', 'Each finding gets a label; the highest label sets the request label.'],
  ['policy', 'Policy lookup', 'Rules are checked for this person, department and destination.'],
  ['decide', 'Decision', 'The strictest matching action wins.'],
  ['offer', 'Offer safe substitutes', 'The employee is offered a working alternative instead of a flat refusal.'],
  ['accept', 'Replacement accepted', 'The employee accepts the safe replacement.'],
  ['generate', 'Generate substitutes', 'Format-preserving fakes are generated and the mapping is written to the vault.'],
  ['leak', 'Leak check', 'The outbound text is scanned again to confirm no original value remains.'],
  ['send', 'Outbound payload sent', 'Only the substituted text goes to the AI tool.'],
  ['reply', 'AI reply', 'The AI answers using the substitutes it received.'],
  ['reid', 'Re-identify locally', 'Real values are swapped back into the reply, on the employee\'s side only.'],
  ['audit', 'Audit record written', 'A metadata-only record is stored with the decision and the vault reference.']
];
const SCN_MS = { intercept: 4, parse: 3, detect: 11, classify: 2, policy: 3, decide: 1, offer: 0, accept: 0, generate: 6, leak: 2, send: 38, reply: 1240, reid: 2, audit: 5 };
const SCN = { sc: 'text', i: -1, playing: false, timer: null, speed: 1, tab: 'emp', cache: {} };
const scnReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function scnModel(key) {
  if (SCN.cache[key]) return SCN.cache[key];
  const sc = SCEN[key], u = personas().find(x => x.dept === sc.persona) || personas()[0];
  const fs = scan(sc.text), cnt = counts(fs), ev = evaluate(cnt, u.dept, sc.dest, S.policy, true);
  const plan = planFor(ev), ob = buildOutbound(sc.text, fs, plan);
  const reply = sc.reply(ob), rid = reidentify(reply, ob.revs);
  const vault = 'vlt_' + hash32(key + S.salt).toString(16).padStart(8, '0');
  const req = 'rq_' + hash32('scn' + key).toString(16).padStart(8, '0');
  return (SCN.cache[key] = { sc, u, fs: fs.filter(x => x.s >= 0).sort((a, b) => a.s - b.s), cnt, ev, plan, ob, reply, rid, vault, req });
}
function entropy(s) { const f = {}; for (const c of s) f[c] = (f[c] || 0) + 1; return (-Object.values(f).reduce((a, n) => a + (n / s.length) * Math.log2(n / s.length), 0)).toFixed(2); }
function detCheck(x) {
  switch (x.det) {
    case 'il_id': return 'check digit valid';
    case 'card': return 'Luhn valid';
    case 'iban': return 'mod-97 valid';
    case 'secret': return `key format · entropy ${entropy(x.v)} bits/char`;
    case 'host': return /^\d/.test(x.v) ? 'private / internal range' : 'internal DNS suffix';
    case 'username': return 'login label + identifier';
    case 'email': return 'address pattern';
    case 'amount': return 'amount beside a pay keyword';
    case 'hr': return 'HR vocabulary';
    case 'code': return 'code structure';
    default: return DET[x.det].method.split(',')[0].toLowerCase();
  }
}
const scnIdx = id => SCN_STEPS.findIndex(s => s[0] === id);
const scnAt = id => SCN.i >= scnIdx(id);

/* highlight helper: marks findings in text; mode 'orig' shows detections, 'swap' shows animation, 'out' shows substitutes */
function scnMark(M, mode, upto) {
  const text = M.sc.text, sp = M.fs.filter(x => M.plan[x.det] && M.plan[x.det] !== 'keep' || true);
  let pos = 0, h = '', k = 0;
  for (const x of M.fs) {
    if (x.s < pos || x.det === 'code') continue;
    h += esc(text.slice(pos, x.s));
    const e = M.ob.entries.find(en => en.det === x.det && en.orig === x.v);
    const shown = k < upto;
    if (mode === 'detect') h += shown ? `<mark class="f L-${detLabel(S.policy, x.det)} sc-hit">${esc(x.v)}</mark>` : esc(x.v);
    else if (mode === 'swap') {
      if (!e) h += `<mark class="f L-${detLabel(S.policy, x.det)}">${esc(x.v)}</mark>`;
      else if (shown) h += `<mark class="sb sc-swap">${esc(e.sub)}</mark>`;
      else if (k === upto) h += `<mark class="f L-${detLabel(S.policy, x.det)} sc-swapping">${esc(x.v)}</mark>`;
      else h += `<mark class="f L-${detLabel(S.policy, x.det)}">${esc(x.v)}</mark>`;
    }
    pos = x.e; k++;
  }
  return h + esc(text.slice(pos));
}
function scnLines(M, uptoLines) {
  // code view with line numbers; flags lines that contain a finding
  const lines = M.sc.text.split('\n'); let pos = 0;
  return lines.map((ln, i) => {
    const st = pos, en = pos + ln.length; pos = en + 1;
    const hits = M.fs.filter(x => x.det !== 'code' && x.s >= st && x.s < en);
    let body = '', p = st;
    for (const x of hits) { body += esc(M.sc.text.slice(p, x.s)); const k = M.fs.filter(y => y.det !== 'code').indexOf(x); body += k < uptoLines ? `<mark class="f L-${detLabel(S.policy, x.det)} sc-hit">${esc(x.v)}</mark>` : esc(x.v); p = x.e; }
    body += esc(M.sc.text.slice(p, en));
    const flagged = hits.length && hits.some(x => M.fs.filter(y => y.det !== 'code').indexOf(x) < uptoLines);
    return `<div class="cl${flagged ? ' flagged' : ''}"><span class="ln" aria-hidden="true">${i + 1}</span><span class="lc">${body || ' '}</span>${flagged ? `<span class="fl">${esc(DET[hits[0].det].name)}</span>` : ''}</div>`;
  }).join('');
}

function scnDiff(M) {
  const a = M.sc.text.replace(/\n$/, '').split('\n'), b = M.ob.text.replace(/\n$/, '').split('\n');
  const rows = a.map((ln, i) => { const ch = ln !== b[i]; return `<div class="dl${ch ? ' del' : ''}"><span class="ln" aria-hidden="true">${i + 1}</span><span class="sg" aria-hidden="true">${ch ? '−' : ' '}</span><span class="lc">${esc(ln) || ' '}</span></div><div class="dl${ch ? ' add' : ''}"><span class="ln" aria-hidden="true">${i + 1}</span><span class="sg" aria-hidden="true">${ch ? '+' : ' '}</span><span class="lc">${esc(b[i] ?? '') || ' '}</span></div>`; }).join('');
  return `<div class="diffv"><div class="dh"><span>Original · stays with you</span><span>Safe replacement · what the AI will see</span></div><div class="db" tabindex="0" role="region" aria-label="Side-by-side diff of ${esc(M.sc.file)}, scrollable">${rows}</div></div>`;
}
function scnLogAudit(M) {
  // write the scenario's synthetic request to the audit log once, so the finale's record link opens it
  if (S.live.some(l => l.req === M.req) || S.events.some(e => e.req === M.req)) return;
  const ev = M.ev;
  const l = { req: M.req, t: new Date().toISOString(), user: M.u, dest: M.sc.dest, cnt: M.cnt, chars: M.sc.text.length, ftype: M.sc.file ? M.sc.file.split('.').pop() : '', lat: finLatency(M.req), subVals: M.ob.subCount || 0, rescued: false,
    vault: { id: M.vault, ttl_h: 24, entries: M.ob.revs.length },
    ev: { action: ev.action, label: ev.label, score: ev.score, rule: ev.rule, per: ev.per.map(p => ({ det: p.det, n: p.n, label: p.label, action: p.action, rule: p.rule, src: p.src, below: p.below })) }, outcome: 'Sent substituted', pv: S.policy.version, approval: null, scenario: true };
  S.live.push(l); if (S.live.length > 50) S.live.shift(); LS.set('live', S.live); S.events.push(liveToEvent(l));
}
function scnFinale(M) {
  scnLogAudit(M);
  const detected = M.fs.filter(x => x.det !== 'code').length, substituted = M.ob.entries.filter(e => e.mode === 'sub').reduce((a, e) => a + Math.max(1, e.n), 0);
  const other = M.sc.key === 'text' ? 'code' : 'text';
  return finaleHTML({ id: 'finScn', context: M.sc.tab, action: M.ev.action, reidentified: true, detected, substituted, latency: finLatency(M.req), dest: M.sc.dest, req: M.req, vault: M.vault,
    moments: [
      { step: 2, t: 'Sensitive values detected', d: `${detected} values found and checked, highlighted inline.` },
      { step: 5, t: 'Policy decided: safe substitutes', d: `For ${M.u.name} (${DEPT[M.u.dept]}) sending to ${DEST[M.sc.dest].name}.` },
      { step: 7, t: 'Replacement offered and accepted', d: 'The employee chose “Replace with safe substitutes”.' },
      { step: 10, t: 'Only fakes were sent', d: 'The leak check confirmed no original value left.' },
      { step: 12, t: 'Reply restored and logged', d: 'Real values came back locally; the audit record was written.' }],
    ctas: [{ t: other === 'code' ? 'Watch the code scenario' : 'Watch the text scenario', href: '#/scenario/' + other, pri: true }, { t: 'Try it yourself', attr: `data-fin-try="${M.sc.key}"` }, { t: 'Replay', attr: 'data-fin-replay' }, { t: 'Open audit record', href: '#/event/' + M.req }] });
}
function scnLeft(M) {
  const isCode = M.sc.key === 'code', dn = DEST[M.sc.dest].name, nFind = M.fs.filter(x => x.det !== 'code').length;
  const typed = SCN.i < 0 ? 0 : 1;
  let chat = '';
  // composer / upload area
  if (!scnAt('offer')) {
    const mode = scnAt('detect') ? 'detect' : 'plain';
    const upto = scnAt('detect') ? 999 : 0;
    const content = isCode ? `<div class="codev" aria-label="${esc(M.sc.file)}, code with flagged lines">${scnLines(M, upto)}</div>` : `<pre class="msgv" aria-label="Message typed by the employee">${mode === 'detect' ? scnMark(M, 'detect', upto) : esc(M.sc.text)}</pre>`;
    const typedLen = !isCode && SCN.i === 0 && SCN.playing && !scnReduced() ? null : null;
    chat = `${isCode ? `<div class="upl">${ic('clip')}<span class="mono">${esc(M.sc.file)}</span><span class="muted">2.1 KB · uploaded</span></div>` : ''}${typed ? content : `<pre class="msgv muted">…</pre>`}
      <div class="cmp-f"><span class="muted">${esc(M.u.name)} · ${esc(DEPT[M.u.dept])}</span><span class="dst">to ${esc(dn)}</span><span class="btn pri sm sc-send" aria-hidden="true">Send</span></div>`;
  }
  let alert = '';
  if (scnAt('decide') && !scnAt('send')) {
    const accepted = scnAt('accept');
    alert = `<div class="scal ${accepted ? 'ok' : ''}" role="note"><div class="scal-h">${accepted ? '<span class="okc" aria-hidden="true">✓</span>' : ic('warn')}<b>${accepted ? 'Safe replacement accepted' : 'Sluice stopped this before it was sent'}</b><span class="bdg d-${M.ev.action}">${ANAME[M.ev.action]}</span></div>
      <p>${esc(summaryReason(M.ev, M.sc.dest))}</p>
      <p class="muted">Policy v${S.policy.version} · ${esc(M.u.name)}, ${esc(DEPT[M.u.dept])} · destination ${esc(dn)} · ${nFind} sensitive values found.</p>
      ${scnAt('offer') && !accepted ? `<div class="scal-a"><span class="btn pri sm sc-pulse">Replace with safe substitutes</span><span class="btn sm">Edit message</span><span class="btn sm">Cancel</span></div>` : ''}
      ${accepted && !scnAt('generate') ? `<p class="muted">Generating realistic fakes…</p>` : ''}</div>`;
  }
  let swap = '';
  if (scnAt('accept') && !scnAt('send')) {
    const subs = M.fs.filter(x => x.det !== 'code');
    const gi = scnIdx('generate'), done = SCN.i > gi ? subs.length : SCN.i === gi ? Math.ceil(subs.length / 2) : 0;
    swap = isCode && scnAt('generate') ? `<div class="swapbox"><div class="swap-h"><b>Side-by-side diff · ${esc(M.sc.file)}</b><span class="muted">${subs.length} values replaced</span></div>${scnDiff(M)}</div>`
      : `<div class="swapbox"><div class="swap-h"><b>${isCode ? 'Replacing secrets and identifiers in ' + esc(M.sc.file) : 'Replacing sensitive values'}</b><span class="muted">${done} of ${subs.length}</span></div>${isCode ? `<pre class="msgv code">${scnMark(M, 'swap', done)}</pre>` : `<pre class="msgv">${scnMark(M, 'swap', done)}</pre>`}</div>`;
  }
  let sent = '';
  if (scnAt('send')) {
    sent = `<div class="msg emp"><div class="mh"><b>${esc(M.u.name)}</b><span>to ${esc(dn)}</span><span class="bdg d-substitute">Sent with safe substitutes</span></div><pre class="msgv${isCode ? ' code' : ''}">${M.ob.html}</pre><div class="mf">What the AI received · leak check passed: none of the ${M.ob.entries.length} original values appear</div></div>`;
  }
  let reply = '';
  if (scnAt('reply')) {
    const reided = scnAt('reid');
    reply = `<div class="msg ai"><div class="mh"><b>${esc(dn)}</b><span>Simulated reply, no AI model is called</span></div>
      <div class="sbs"><div><h3 class="sbh">As the AI wrote it <span class="muted">contains only substitutes</span></h3><pre class="redpv">${esc(M.reply).replace(new RegExp(M.ob.revs.map(r => reEsc(esc(r.sub))).sort((a, b) => b.length - a.length).join('|') || '(?!)', 'g'), m => `<mark class="sb">${m}</mark>`)}</pre></div>
      <div><h3 class="sbh">What you see <span class="muted">${reided ? 're-identified locally' : 'waiting for local re-identification'}</span></h3>${reided ? `<pre class="redpv" aria-label="Re-identified reply">${M.rid.html}</pre>` : `<div class="reid-box"><span class="btn pri sm">Re-identify locally</span></div>`}</div></div>
      ${reided ? `<p class="vaultnote">${'<span class="okc" aria-hidden="true">✓</span>'} Mapping ${esc(M.vault)} stays inside the company and expires after 24 h. ${M.rid.n} values restored for you only.</p>` : ''}</div>`;
  }
  return `<section class="scn-pane" aria-labelledby="lp-h"><div class="pane-h"><h2 id="lp-h">Employee view</h2><span class="sub">${isCode ? 'Code upload to an AI assistant' : 'AI chat'}</span></div>
    <div class="chatwin"><div class="cw-h"><span class="dot3" aria-hidden="true"></span>${esc(dn)} <span class="tier">${TIERS[DEST[M.sc.dest].tier]}</span></div><div class="cw-b">${chat}${alert}${swap}${sent}${reply}</div></div></section>`;
}

function scnRight(M) {
  let cum = 0;
  const rows = SCN_STEPS.map(([id, name, desc], k) => {
    const st = k < SCN.i ? 'done' : k === SCN.i ? 'now' : 'todo';
    const ms = SCN_MS[id]; cum += st !== 'todo' ? ms : 0;
    const detail = st === 'todo' ? '' : scnDetail(M, id);
    return `<li class="rs ${st}" ${k === SCN.i ? 'aria-current="step"' : ''}><span class="rs-i" aria-hidden="true">${st === 'done' ? '✓' : k + 1}</span><div class="rs-b"><div class="rs-t"><b>${name}</b><span class="rs-ms mono">${st === 'todo' ? '' : ms ? ms + ' ms' : id === 'offer' || id === 'accept' ? 'user' : ''}</span></div><div class="rs-d">${desc}</div>${detail}</div></li>`;
  });
  const elapsed = SCN_STEPS.slice(0, Math.max(0, SCN.i + 1)).reduce((a, s) => a + SCN_MS[s[0]], 0);
  return `<section class="scn-pane behind" aria-labelledby="rp-h"><div class="pane-h"><h2 id="rp-h">Behind the scenes</h2><span class="sub">Gate pipeline · <span class="mono">${elapsed.toLocaleString('en-US')} ms</span> elapsed</span></div>
    <div class="rail" aria-hidden="true"><i style="width:${Math.max(0, (SCN.i + 1) / SCN_STEPS.length * 100)}%"></i></div>
    <ol class="rsteps" aria-label="Pipeline steps">${rows.join('')}</ol></section>`;
}
function scnDetail(M, id) {
  const fs = M.fs.filter(x => x.det !== 'code'), dn = DEST[M.sc.dest].name;
  const tbl = (head, rows) => `<div class="tw" tabindex="0" role="region" aria-label="${head}, scrollable"><table class="t mini"><caption class="sr">${head}</caption>${rows}</table></div>`;
  switch (id) {
    case 'intercept': return `<div class="rs-x mono">POST /v1/gate/inspect · ${M.sc.file ? 'file ' + esc(M.sc.file) : 'chat message'} · ${M.sc.text.length} chars · user ${esc(M.u.name)} (${esc(DEPT[M.u.dept])})</div>`;
    case 'parse': return `<div class="rs-x mono">${M.sc.file ? 'text/x-python · ' + M.sc.text.split('\n').length + ' lines extracted' : 'text/plain · ' + M.sc.text.split('\n').length + ' lines'} · UTF-8 · normalized</div>`;
    case 'detect': return tbl('Detector matches', `<thead><tr><th scope="col">Detector</th><th scope="col">Matched span (masked)</th><th scope="col">Check</th></tr></thead><tbody>${fs.map(x => `<tr><td>${esc(DET[x.det].name)}</td><td class="mono">${esc(maskVal(x))}</td><td>${esc(detCheck(x))}</td></tr>`).join('')}</tbody>`) + (M.fs.some(x => x.det === 'code') ? `<div class="rs-x">Source code detected: ${M.sc.text.split('\n').length} lines. Engineering may share code with approved assistants (R-140).</div>` : '');
    case 'classify': return `<div class="chips">${M.ev.per.filter(p => !p.below).map(p => `<span class="chip">${esc(DET[p.det].name)} · <b class="L-${p.label}t">${p.label}</b></span>`).join('')}</div><div class="rs-x">Request label: <b>${M.ev.label}</b> · risk score ${M.ev.score}/100</div>`;
    case 'policy': return tbl('Policy lookup', `<thead><tr><th scope="col">Finding</th><th scope="col">Rule</th><th scope="col">Action</th></tr></thead><tbody>${M.ev.per.filter(p => !p.below).map(p => `<tr><td>${esc(DET[p.det].name)}</td><td class="mono">${esc(p.src)}</td><td>${ANAME[p.action]}</td></tr>`).join('')}</tbody>`) + `<div class="rs-x">Context: ${esc(DEPT[M.u.dept])} → ${esc(dn)} (${TIERS[DEST[M.sc.dest].tier]})</div>`;
    case 'decide': return `<div class="rs-x"><span class="bdg d-${M.ev.action}">${ANAME[M.ev.action]}</span> Strictest action across ${M.ev.per.filter(p => !p.below).length} findings. ${esc(M.ev.rule)}</div>`;
    case 'offer': return `<div class="rs-x">Instead of refusing, Sluice offers: “Replace with safe substitutes”. The employee keeps working; the real data stays inside.</div>`;
    case 'accept': return `<div class="rs-x">Employee clicked “Replace with safe substitutes”.</div>`;
    case 'generate': return tbl('Mapping vault entries', `<thead><tr><th scope="col">Type</th><th scope="col">Original (masked)</th><th scope="col">Substitute</th><th scope="col">Vault</th></tr></thead><tbody>${M.ob.entries.map(e => `<tr><td>${esc(DET[e.det].name)}</td><td class="mono">${esc(maskStr(e.orig))}</td><td class="mono"><span class="subv">${esc(e.sub)}</span></td><td class="mono">${e.rev ? 'written' : 'generalized'}</td></tr>`).join('')}</tbody>`) + `<div class="rs-x mono">vault ${esc(M.vault)} · ${M.ob.revs.length} reversible entries · TTL 24 h · in-company only</div>`;
    case 'leak': return `<div class="rs-x">${M.ob.leaks.length ? 'Leak found' : '<span class="okc" aria-hidden="true">✓</span>' + ' Leak check passed'}: 0 of ${M.ob.entries.length} original values found in the outbound text${M.ob.swept ? ` · ${M.ob.swept} repeated values swept` : ''}.</div>`;
    case 'send': return `<pre class="rs-pre">${M.ob.html}</pre>`;
    case 'reply': return `<pre class="rs-pre">${esc(M.reply)}</pre>`;
    case 'reid': return `<div class="rs-x">${M.rid.n} substitutes swapped back to real values, in the browser only. Nothing is sent back to the AI.</div>`;
    case 'audit': return `<pre class="rs-pre json">${esc(JSON.stringify({ request_id: M.req, user_dept: M.u.dept, destination: M.sc.dest, decision: M.ev.action, label: M.ev.label, risk_score: M.ev.score, rule: M.ev.rule, findings: M.cnt, values_substituted: M.ob.entries.filter(e => e.mode === 'sub').length, vault_ref: M.vault, vault_ttl_hours: 24, leak_check: 'passed', content_stored: false }, null, 1))}</pre>`;
  }
  return '';
}
function maskStr(v) { if (v.length <= 4) return '•'.repeat(v.length); return v.slice(0, 2) + '•'.repeat(Math.min(8, v.length - 4)) + v.slice(-2); }
function maskVal(x) { return x.det === 'code' ? `${x.v.split('\n').length} lines` : maskStr(x.v); }

function vScenario(m, key) {
  if (key && SCEN[key]) SCN.sc = key;
  const M = scnModel(SCN.sc);
  m.innerHTML = page({ crumbs: [['Sluice', '#/overview'], ['Workspace'], ['Live scenario']], title: 'Live scenario', desc: 'Watch one request go through Sluice end to end: what the employee sees on the left, and what the gate does behind the scenes on the right.',
    body: `<div class="scn-bar">
      <div class="seg" role="tablist" aria-label="Scenario">${Object.values(SCEN).map(s => `<button role="tab" type="button" data-sc="${s.key}" aria-selected="${s.key === SCN.sc}" class="${s.key === SCN.sc ? 'on' : ''}">${s.tab}</button>`).join('')}</div>
      <div class="scn-ctl" role="group" aria-label="Playback controls"><button class="btn" id="scPrev" aria-label="Previous step">‹</button><button class="btn pri" id="scPlay">${SCN.playing ? 'Pause' : SCN.i >= SCN_STEPS.length - 1 ? 'Replay' : 'Play'}</button><button class="btn" id="scNext" aria-label="Next step">›</button><button class="btn" id="scReplay">Replay</button>
      <label class="spd"><span class="sr">Speed</span><select class="inp" id="scSpeed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label></div>
    </div>
    <p class="scn-title">${esc(M.sc.title)}</p>
    <div class="dots" role="group" aria-label="Steps">${SCN_STEPS.map((s, k) => `<button type="button" class="dot${k === SCN.i ? ' on' : ''}${k < SCN.i ? ' past' : ''}" data-step="${k}" aria-label="Step ${k + 1}: ${s[1]}" ${k === SCN.i ? 'aria-current="step"' : ''}></button>`).join('')}<span class="dotlbl mono" id="scLbl">${SCN.i < 0 ? 'Ready' : `Step ${SCN.i + 1}/${SCN_STEPS.length} · ${SCN_STEPS[SCN.i][1]}`}</span></div>
    <div class="syncbar" aria-live="off"><span class="syncdot" aria-hidden="true"></span>In sync: <b id="scSync">${SCN.i < 0 ? 'Ready to play' : SCN_STEPS[SCN.i][1]}</b></div>
    <div class="seg phone-tabs" role="tablist" aria-label="Which side to show"><button role="tab" type="button" data-pane="emp" aria-selected="${SCN.tab === 'emp'}">Employee view</button><button role="tab" type="button" data-pane="gate" aria-selected="${SCN.tab === 'gate'}">Behind the scenes</button></div>
    ${SCN.i >= SCN_STEPS.length - 1 ? scnFinale(M) : `<div class="split" data-show="${SCN.tab}"><div class="sp-l" tabindex="0" role="region" aria-label="Employee view, scrollable">${scnLeft(M)}</div><div class="sp-r" tabindex="0" role="region" aria-label="Behind the scenes, scrollable">${scnRight(M)}</div></div>`}
    <p class="sr" id="scLive" aria-live="polite"></p>` });
  document.title = 'Live scenario · Sluice AI Data Gate';
  $('#scSpeed').value = String(SCN.speed);
  bindScenario();
  if (SCN.i >= SCN_STEPS.length - 1) finaleMount($('#finScn'));
  if (SCN.enter) { SCN.enter = false; if (!SCN.playing && SCN.i < 0) scnPlay(); }
}
function scnRender(announce) {
  const m = $('#main'); if (!m || !location.hash.startsWith('#/scenario')) return;
  const y = window.scrollY, l0 = $('.sp-l'), r0 = $('.sp-r'), ls = l0 ? l0.scrollTop : 0, rs = r0 ? r0.scrollTop : 0, lh = l0 ? l0.scrollHeight : 0, fk = document.activeElement && document.activeElement.closest && document.activeElement.closest('.sp-l,.sp-r');
  vScenario(m, null); window.scrollTo(0, y);
  if (announce && SCN.i >= 0) $('#scLive').textContent = `Step ${SCN.i + 1} of ${SCN_STEPS.length}: ${SCN_STEPS[SCN.i][1]}`;
  const l1 = $('.sp-l'), r1 = $('.sp-r');
  if (SCN.i > 0) { if (l1) { l1.scrollTop = ls; if (l1.scrollHeight > lh + 4) l1.scrollTo({ top: l1.scrollHeight, behavior: 'smooth' }); } if (r1) r1.scrollTop = rs; }
  const cur = $('.rsteps .rs.now');
  if (cur && r1 && SCN.i >= 0 && getComputedStyle(r1).overflowY === 'auto') { const cr = cur.getBoundingClientRect(), rr = r1.getBoundingClientRect(); if (cr.bottom > rr.bottom - 8) r1.scrollTo({ top: r1.scrollTop + Math.min(cr.top - rr.top - 8, cr.bottom - rr.bottom + 14), behavior: 'smooth' }); else if (cr.top < rr.top) r1.scrollTo({ top: r1.scrollTop + cr.top - rr.top - 8, behavior: 'smooth' }); }
  else if (cur && SCN.playing) cur.scrollIntoView({ block: 'nearest' });
  if (fk) { const f = $(fk.classList.contains('sp-l') ? '.sp-l' : '.sp-r'); if (f) f.focus({ preventScroll: true }); }
}
function scnStop() { SCN.playing = false; clearTimeout(SCN.timer); }
function scnTick() {
  if (!SCN.playing) return;
  if (SCN.i >= SCN_STEPS.length - 1) { scnStop(); scnRender(); return; }
  SCN.i++; scnRender(true);
  const dwell = (scnReduced() ? 2600 : 3400) / SCN.speed;
  SCN.timer = setTimeout(scnTick, dwell);
}
function scnPlay() {
  if (SCN.i >= SCN_STEPS.length - 1) SCN.i = -1;
  SCN.playing = true; scnRender();
  SCN.timer = setTimeout(scnTick, 700 / SCN.speed);
}
function bindScenario() {
  $$('[data-sc]').forEach(b => b.onclick = () => { scnStop(); SCN.sc = b.dataset.sc; SCN.i = -1; location.hash = '#/scenario/' + SCN.sc; scnRender(); scnPlay(); });
  $$('[data-pane]').forEach(b => b.onclick = () => { SCN.tab = b.dataset.pane; scnRender(); $(`[data-pane="${SCN.tab}"]`)?.focus(); });
  $$('.dot').forEach(b => b.onclick = () => { scnStop(); SCN.i = +b.dataset.step; scnRender(true); $(`.dot[data-step="${SCN.i}"]`)?.focus(); });
  $('#scPlay').onclick = () => { if (SCN.playing) { scnStop(); scnRender(); } else scnPlay(); };
  $('#scPrev').onclick = () => { scnStop(); SCN.i = Math.max(-1, SCN.i - 1); scnRender(true); };
  $('#scNext').onclick = () => { scnStop(); SCN.i = Math.min(SCN_STEPS.length - 1, SCN.i + 1); scnRender(true); };
  $('#scReplay').onclick = () => { scnStop(); SCN.i = -1; scnPlay(); };
  $('#scSpeed').onchange = e => { SCN.speed = +e.target.value; };
}
