/* ---------- data ---------- */
const reqId = i => 'rq_' + (((i + 1) * 2654435761) >>> 0).toString(16).padStart(8, '0');
const fp = i => { let h = 2166136261 ^ i, s = ''; for (let k = 0; k < 8; k++) { h = Math.imul(h ^ (h >>> 13), 1597334677) >>> 0; s += h.toString(16).padStart(8, '0').slice(0, 8); } return s; };
function outcomeOf(a, r) { return a === 'allow' ? 'Sent' : a === 'substitute' ? (r < .9 ? 'Sent substituted' : 'Abandoned') : a === 'redact' ? (r < .86 ? 'Sent redacted' : 'Abandoned') : a === 'approval' ? (r < .6 ? 'Approved' : r < .8 ? 'Denied' : 'Expired') : 'Stopped'; }
function parseDets(s) { const c = {}; if (s) for (const p of s.split(';')) { const [k, v] = p.split(':'); c[k] = +v; } return c; }
async function loadData() {
  S.loadErr = null;
  try {
    const r = await fetch('data/bundle.json?v=1'); if (!r.ok) throw new Error('HTTP ' + r.status);
    const b = await r.json(); S.data = b; const t0 = new Date(b.start).getTime();
    S.users = Object.fromEntries(b.users.map(u => [u.id, u]));
    S.events = b.events.map((e, i) => {
      const [min, uid, dest, dets, chars, ftype, rnd, lat] = e, u = S.users[uid], cnt = parseDets(dets), tt = new Date(t0 + min * 60000), pol = policyFor(tt), ev = evaluate(cnt, u.dept, dest, pol);
      const subVals = ev.action === 'substitute' ? Object.entries(cnt).reduce((a, [k, v]) => a + (DET[k]?.sub ? v : 0), 0) : 0, rescued = ev.action === 'substitute' && ['block', 'approval'].includes(evaluate(cnt, u.dept, dest, LEGACY_POLICY).action);
      return { i, req: reqId(i), t: tt, subVals, rescued, user: u, dept: u.dept, dest, cnt, chars, ftype, rnd, lat, ev, action: ev.action, label: ev.label, score: ev.score, rule: ev.rule, outcome: outcomeOf(ev.action, rnd), pv: pol.version };
    });
    S.live.forEach(l => S.events.push(liveToEvent(l)));
    aprSeed();
  } catch (err) { S.loadErr = err.message || String(err); }
}
function liveToEvent(l) { const u = l.user; return { subVals: l.subVals || 0, rescued: !!l.rescued, vault: l.vault || null, approvalRef: l.approval || null, i: -1, req: l.req, t: new Date(l.t), user: u, dept: u.dept, dest: l.dest, cnt: l.cnt, chars: l.chars, ftype: l.ftype, rnd: 0, lat: l.lat, ev: l.ev, action: l.ev.action, label: l.ev.label, score: l.ev.score, rule: l.ev.rule, outcome: l.outcome, pv: l.pv, live: true }; }
function personas() { if (!S.data) return []; const out = []; for (const [d] of DEPTS) { const u = S.data.users.filter(x => x.dept === d)[1]; if (u) out.push(u); } return out; }
function me() { const p = personas(); return p.find(u => u.id === S.persona) || p.find(u => u.dept === 'cs') || p[0]; }

/* ---------- shell ---------- */
const NAV = [
  ['Workspace', [['compose', 'Send to AI', 'compose'], ['scenario', 'Live scenario', 'pipeline'], ['approvals', 'Approvals', 'approvals']]],
  ['Governance', [['overview', 'Overview', 'overview'], ['audit', 'Audit log', 'audit']]],
  ['Policy', [['rules', 'Policy rules', 'rules'], ['labels', 'Labels & detectors', 'labels'], ['sandbox', 'Policy sandbox', 'sandbox']]],
  ['Platform', [['pipeline', 'Data pipeline', 'pipeline']]],
  ['Help', [['about', 'About this demo', 'about']]]
];
function renderNav() {
  $('#side').innerHTML = NAV.map(([h, items]) => `<div class="nv-h">${h}</div><div class="nv">${items.map(([r, t, i]) => `<a href="#/${r}" data-r="${r}" title="${t}">${ic(i)}<span class="nv-t">${t}</span></a>`).join('')}</div>`).join('') +
    `<div class="nv-foot"><button id="collapse" aria-expanded="true">${ic('collapse')}<span>Collapse menu</span></button></div>`;
  $('#collapse').onclick = () => { const c = document.body.classList.toggle('collapsed'); LS.set('collapsed', c); $('#collapse').setAttribute('aria-expanded', String(!c)); $('#collapse span').textContent = c ? 'Expand menu' : 'Collapse menu'; $('#collapse').setAttribute('aria-label', c ? 'Expand menu' : 'Collapse menu'); };
  if (LS.get('collapsed', false)) { document.body.classList.add('collapsed'); $('#collapse').setAttribute('aria-expanded', 'false'); $('#collapse').setAttribute('aria-label', 'Expand menu'); $('#collapse span').textContent = 'Expand menu'; }
}
function setNav(open) { document.body.classList.toggle('navopen', open); $('#scrim').hidden = !open; $('#menuBtn').setAttribute('aria-expanded', String(open)); if (open) $('#side a')?.focus(); }
function renderPersona() {
  const sel = $('#persona'); sel.innerHTML = personas().map(u => `<option value="${u.id}">${esc(u.name)} · ${esc(DEPT[u.dept])}</option>`).join('');
  sel.value = me()?.id || ''; sel.onchange = () => { S.persona = sel.value; LS.set('persona', S.persona); toast(`Acting as ${me().name}, ${me().title}`); route(); };
}
function page({ crumbs, title, desc, acts = '', body }) {
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs.map((c, i) => i === crumbs.length - 1 ? `<li><span aria-current="page">${esc(c[0])}</span></li>` : `<li>${c[1] ? `<a href="${c[1]}">${esc(c[0])}</a>` : esc(c[0])}</li>`).join('')}</ol></nav>
  <div class="ph"><div><h1>${title}</h1>${desc ? `<p>${desc}</p>` : ''}</div>${acts ? `<div class="acts">${acts}</div>` : ''}</div>${body}
  <footer class="ft"><span>Sluice · AI Data Gate. Portfolio prototype by Idan Azarya.</span><span>Ophira Mutual Insurance is fictional. All data is synthetic.</span><a href="#/about">About this demo</a></footer>`;
}
const BI = { allow: '<circle cx="8" cy="8" r="6.2"/><path d="M5.2 8.2l2 2 3.6-4"/>', substitute: '<path d="M3 5.5h9M9.5 3l2.5 2.5-2.5 2.5M13 10.5H4M6.5 8L4 10.5 6.5 13"/>', redact: '<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h6"/>', approval: '<circle cx="8" cy="8" r="6.2"/><path d="M8 4.5V8l2.4 1.6"/>', block: '<circle cx="8" cy="8" r="6.2"/><path d="M3.8 12.2l8.4-8.4"/>' };
const dBadge = a => `<span class="bdg d-${a}"><svg viewBox="0 0 16 16" aria-hidden="true">${BI[a]}</svg>${ASHORT[a]}</span>`;
const lBadge = l => `<span class="lb lb-${l}">${l}</span>`;
const tStr = d => d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
const dayStr = d => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'Asia/Jerusalem' });
function loadingView(title) { return page({ crumbs: [['Sluice', '#/overview'], [title]], title, body: `<div class="pn"><div class="pn-b" aria-busy="true"><span class="sr">Loading audit data</span>${'<div class="skel"></div>'.repeat(6)}</div></div>` }); }
function errorView(title) { return page({ crumbs: [['Sluice', '#/overview'], [title]], title, body: `<div class="alert err" role="alert">${ic('warn')}<div><b>Couldn't load audit data.</b> ${esc(S.loadErr)}. The audit store may be unreachable.</div><div class="r"><button class="btn sm" id="retry">Retry</button></div></div>` }); }

let cleanup = [];
async function route() {
  cleanup.forEach(f => f()); cleanup = [];
  if (typeof scnStop === "function") { scnStop(); const hh = location.hash; if ((hh.replace(/^#\/?/, '') || 'overview').split('/')[0] === 'scenario' && hh !== SCN.lastHash) { SCN.i = -1; SCN.enter = true; } SCN.lastHash = hh; }
  const h = location.hash.replace(/^#\/?/, '') || 'overview'; const [r, arg] = h.split('/');
  $$('#side a').forEach(a => a.toggleAttribute('aria-current', false)); const cur = $(`#side a[data-r="${r}"]`) || $(`#side a[data-r="audit"]`); if (cur && (r === cur.dataset.r || r === 'event')) cur.setAttribute('aria-current', 'page');
  setNav(false);
  const V = { scenario: vScenario, approvals: vApprovals, compose: vCompose, overview: vOverview, audit: vAudit, event: vEvent, rules: vRules, labels: vLabels, sandbox: vSandbox, pipeline: vPipeline, about: vAbout }[r] || vOverview;
  const m = $('#main');
  if (!S.data && !S.loadErr && V !== vAbout) { m.innerHTML = loadingView('Loading'); return; }
  if (S.loadErr && V !== vAbout) { m.innerHTML = errorView('Audit data'); $('#retry').onclick = async () => { m.innerHTML = loadingView('Loading'); await loadData(); boot2(); }; return; }
  V(m, arg);
  document.title = ($('.ph h1')?.textContent || 'Sluice') + ' · Sluice AI Data Gate';
}
function focusMain() { $('#main').focus({ preventScroll: true }); window.scrollTo(0, 0); }

/* ---------- welcome ---------- */
function welcomeHTML() {
  return `<div class="wl-h"><div><h2 id="wTitle">What is Sluice?</h2><p>A short explanation for visitors who don't work in security or data.</p></div><button class="xbtn" id="wX" aria-label="Close">${ic('x')}</button></div>
  <div class="wl-b">
    <div><h3>The problem</h3><p>Employees want to use AI assistants, and that is a good thing. But it is easy to paste a customer list, a salary file or a password into a chat box without thinking. Once it is sent to a public tool, the company can't take it back.</p></div>
    <div><h3>What Sluice does</h3><p>Sluice sits between employees and AI tools like a gate on a canal. It reads what someone is about to send, finds sensitive details, and decides: send it, swap the details for realistic fake ones so the AI can still help, mask them, ask a manager first, or stop it. It always explains why, in plain words.</p></div>
    <div><h3>Why it depends on who you are</h3><p>The same file can be fine for one person and risky for another. HR can use the company's approved AI for HR work. A salesperson pasting the same salary data into a free public tool is stopped. Rules are set by the security team, not hard-coded.</p></div>
    <div><h3>What it shows about the builder</h3><ul><li>Policy-driven data classification</li><li>A data pipeline from gateway to audit store to dashboard</li><li>Audit analytics and exportable evidence</li><li>Identity-aware access decisions (IAM / IGA)</li></ul></div>
  </div>
  <div class="wl-f"><span class="muted">Ophira Mutual Insurance is a fictional company. Every name, ID and number is synthetic. No AI model is called and nothing you type leaves your browser.</span><a class="btn" href="#/about" id="wMore">Read more</a><button class="btn pri" id="wGo">Try it: send something to AI</button></div>`;
}
function openWelcome() {
  const d = $('#welcome'); d.innerHTML = welcomeHTML();
  const close = () => { d.close(); LS.set('welcomed', true); };
  $('#wX').onclick = close; $('#wMore').onclick = () => close();
  $('#wGo').onclick = () => { close(); location.hash = '#/compose'; };
  d.addEventListener('cancel', () => LS.set('welcomed', true), { once: true });
  d.showModal(); $('#wGo').focus();
}

/* ---------- shared widgets: tabs, pager, drawer ---------- */
S.tab = {};
function tabsHTML(id, items, label) {
  const cur = items.find(i => i[0] === S.tab[id]) ? S.tab[id] : items[0][0];
  return `<div class="tabs" data-tabs="${id}"><div class="tablist" role="tablist" aria-label="${esc(label || id)}">${items.map(([k, l]) => `<button type="button" role="tab" id="tab-${id}-${k}" aria-selected="${k === cur}" aria-controls="tp-${id}-${k}" tabindex="${k === cur ? 0 : -1}" data-k="${k}">${l}</button>`).join('')}</div>${items.map(([k, l, h]) => `<div role="tabpanel" class="tabpanel" id="tp-${id}-${k}" aria-labelledby="tab-${id}-${k}" ${k === cur ? '' : 'hidden'}>${h}</div>`).join('')}</div>`;
}
function bindTabs(root = document) {
  $$('[data-tabs]', root).forEach(w => {
    const id = w.dataset.tabs, btns = $$('[role=tab]', w);
    const sel = b => { btns.forEach(x => { const on = x === b; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); S.tab[id] = b.dataset.k; };
    btns.forEach((b, i) => { b.onclick = () => sel(b); b.onkeydown = e => { let j = null; if (e.key === 'ArrowRight') j = (i + 1) % btns.length; else if (e.key === 'ArrowLeft') j = (i - 1 + btns.length) % btns.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = btns.length - 1; if (j != null) { e.preventDefault(); sel(btns[j]); btns[j].focus(); } }; });
  });
}
function pagerHTML(page, pages) {
  if (pages <= 1) return '';
  const set = new Set([0, pages - 1, page - 1, page, page + 1]); const arr = [...set].filter(x => x >= 0 && x < pages).sort((a, b) => a - b);
  let out = `<li><button type="button" data-pg="${page - 1}" aria-label="Previous page" ${page ? '' : 'disabled'}><svg viewBox="0 0 20 20" aria-hidden="true">${ICON.collapse}</svg></button></li>`, prev = -1;
  for (const x of arr) { if (x - prev > 1) out += '<li class="gap" aria-hidden="true">…</li>'; out += `<li><button type="button" data-pg="${x}" ${x === page ? 'aria-current="page"' : ''} aria-label="Page ${x + 1}">${x + 1}</button></li>`; prev = x; }
  return `<nav aria-label="Pagination"><ul class="pgn">${out}<li><button type="button" data-pg="${page + 1}" aria-label="Next page" ${page < pages - 1 ? '' : 'disabled'}><svg viewBox="0 0 20 20" aria-hidden="true" style="transform:scaleX(-1)">${ICON.collapse}</svg></button></li></ul></nav>`;
}
function openDrawer({ title, body, footer, label }) {
  const prev = document.activeElement, w = document.createElement('div');
  w.innerHTML = `<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="dTitle"><div class="dh"><h2 id="dTitle">${title}</h2><button class="xbtn" id="dX" aria-label="Close">${ic('x')}</button></div><div class="db">${body}</div>${footer ? `<div class="df">${footer}</div>` : ''}</div>`;
  document.body.append(w); ['#main', '#side', '#top'].forEach(s => { $(s).inert = true; });
  const close = () => { w.remove(); ['#main', '#side', '#top'].forEach(s => { $(s).inert = false; }); prev?.isConnected && prev.focus?.(); };
  w.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'Tab') { const fo = $$('button,input,select,textarea,a[href]', w).filter(x => !x.disabled); if (e.shiftKey && document.activeElement === fo[0]) { e.preventDefault(); fo.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === fo.at(-1)) { e.preventDefault(); fo[0].focus(); } } });
  $('#dX', w).onclick = close; setTimeout(() => ($('input,textarea,select', w) || $('#dX', w)).focus(), 0);
  return { el: w, close };
}
