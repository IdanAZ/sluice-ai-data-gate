/* ---------- approver inbox (simulated) ---------- */
const APPROVERS = { dpo: { id: 'dpo', name: 'Ruth Amar', title: 'Data Protection Officer' } };
S.apr = { live: LS.get('apr.live', []), dec: LS.get('apr.dec', {}), q: null };
const JUST = ['Customer escalated by phone, need to answer before the renewal deadline.', 'Preparing the monthly summary for the regional manager.', 'Trying to clean a list before the campaign goes out on Sunday.', 'Need help structuring the response to the regulator query.', 'Reviewing a complex claim, want a second pair of eyes on the wording.', 'Quarterly reconciliation, the model helps me spot duplicates.', 'Drafting a retention offer for a customer who threatened to leave.', 'Summarising an internal review for the steering committee.'];
function approverList() { return [APPROVERS.dpo, ...DEPTS.map(([d]) => { const u = S.data.users.find(x => x.dept === d && !x.mgr); return u ? { id: u.id, name: u.name, title: u.title } : null; }).filter(Boolean)]; }
function approverFor(e) { return e.cnt.bulk_pii || !e.user.mgr ? APPROVERS.dpo : (() => { const m = S.users[e.user.mgr]; return { id: m.id, name: m.name, title: m.title }; })(); }
function aprSeed() {
  let n = 0;
  for (let k = S.events.length - 1; k >= 0 && n < 9; k--) { const e = S.events[k]; if (e.live || e.action !== 'approval') continue; n++; e.outcome = 'Pending approval'; e.apr = { pending: true }; }
  for (const e of S.events) if (!e.live && e.action === 'approval') { e.approver = approverFor(e); e.just = JUST[e.i % JUST.length]; const d = S.apr.dec[e.req]; if (d) { e.apr = { pending: false }; e.outcome = d.status === 'approved' ? 'Approved' : 'Denied'; } }
}
function aprCreate({ u, ev, cnt, text, just, approver }) {
  const it = { kind: 'live', req: 'ap_' + Date.now().toString(16).slice(-7), t: new Date().toISOString(), userId: u.id, dept: u.dept, dest: S.dest, cnt, label: ev.label, score: ev.score, rule: ev.rule, just, approver, status: 'pending', chars: text.length };
  S.apr.live.push(it); if (S.apr.live.length > 20) S.apr.live.shift(); LS.set('apr.live', S.apr.live); return it;
}
function aprDecide(it, status, by, note) {
  const dt = new Date().toISOString();
  if (it.kind === 'live') { Object.assign(it, { status, by, note, dt, ref: status === 'approved' ? 'APR-' + (4100 + S.apr.live.indexOf(it)) : '' }); LS.set('apr.live', S.apr.live); }
  else { S.apr.dec[it.req] = { status, by, note, dt }; LS.set('apr.dec', S.apr.dec); it.apr = { pending: false }; it.outcome = status === 'approved' ? 'Approved' : 'Denied'; }
  if (C.approval === it && $('#dec')) rescan();
}
function aprQueue(q) {
  const pend = [], done = [];
  for (const it of S.apr.live) { const row = { k: 'live', it, req: it.req, t: new Date(it.t), user: S.users[it.userId], dept: it.dept, dest: it.dest, cnt: it.cnt, label: it.label, score: it.score, rule: it.rule, just: it.just, approver: it.approver }; if (it.approver.id !== q) continue; if (it.status === 'pending') pend.push(row); else done.push({ ...row, status: it.status, by: it.by, dt: new Date(it.dt), note: it.note }); }
  for (const e of S.events) { if (e.live || e.action !== 'approval' || !e.approver || e.approver.id !== q) continue;
    const row = { k: 'seed', it: e, req: e.req, t: e.t, user: e.user, dept: e.dept, dest: e.dest, cnt: e.cnt, label: e.label, score: e.score, rule: e.rule, just: e.just, approver: e.approver };
    if (e.apr?.pending) pend.push(row); else { const d = S.apr.dec[e.req]; const st = d ? d.status : e.outcome === 'Approved' ? 'approved' : e.outcome === 'Denied' ? 'denied' : 'expired'; done.push({ ...row, status: st, by: d ? d.by : st === 'expired' ? 'System' : e.approver.name, dt: d ? new Date(d.dt) : new Date(+e.t + (st === 'expired' ? 864e5 : (6 + Math.floor(e.rnd * 160)) * 60000)), note: d?.note || '' }); } }
  pend.sort((a, b) => ((b.k === 'live') - (a.k === 'live')) || b.t - a.t); done.sort((a, b) => b.dt - a.dt); return { pend, done };
}
const decBadge = s => `<span class="st ${s === 'approved' ? 'ok' : s === 'denied' ? 'bl' : 'mu'}"><i></i>${{ approved: 'Approved', denied: 'Denied', expired: 'Expired' }[s]}</span>`;
const fmtDur = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + ' min' : m < 1440 ? (m / 60).toFixed(1).replace('.0', '') + ' h' : '24 h'; };
S.apr.page = 0;
function vApprovals(m, _, fkey) {
  const list = approverList();
  if (!S.apr.q) { const lv = S.apr.live.find(x => x.status === 'pending'); S.apr.q = lv ? lv.approver.id : list.map(a => [a.id, aprQueue(a.id).pend.length]).sort((a, b) => b[1] - a[1])[0][0]; }
  const q = S.apr.q, A = list.find(a => a.id === q) || list[0], { pend, done } = aprQueue(q), dp = Math.max(1, Math.ceil(done.length / 15)); S.apr.page = Math.min(S.apr.page, dp - 1);
  const dec = done.filter(x => x.status !== 'expired'), appr = done.filter(x => x.status === 'approved').length, ttd = dec.map(x => x.dt - x.t).sort((a, b) => a - b), med = ttd.length ? ttd[Math.floor(ttd.length / 2)] : 0;
  const fnd = r => Object.entries(r.cnt).slice(0, 2).map(([k, v]) => `<span class="chip">${k}${v > 1 ? '×' + v : ''}</span>`).join('') + (Object.keys(r.cnt).length > 2 ? `<span class="muted" style="font-size:12px"> +${Object.keys(r.cnt).length - 2}</span>` : '');
  const pendHTML = pend.length ? `<div class="tw" tabindex="0" role="region" aria-label="Pending approvals, scrollable"><table class="t cards"><caption class="sr">Requests waiting for ${esc(A.name)}</caption><thead><tr><th scope="col">Requested</th><th scope="col">Request</th><th scope="col">Employee</th><th scope="col">Destination</th><th scope="col">Label</th><th scope="col">Findings</th><th scope="col" class="num">Score</th><th scope="col">Justification</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>
    ${pend.map(r => `<tr><td class="nw">${tStr(r.t)}</td><td class="nw mono">${r.req}${r.k === 'live' ? ' <span class="chip">live</span>' : ''}</td><td class="wrap">${esc(r.user.name)}<br><span class="muted" style="font-size:12px">${esc(r.user.title)}, ${DEPT[r.dept]}</span></td><td class="nw">${DEST[r.dest].name}</td><td>${lBadge(r.label)}</td><td class="nw">${fnd(r)}</td><td class="num">${r.score}</td><td class="wrap" style="min-width:220px;max-width:320px">${esc(r.just)}</td><td data-label="" class="nw"><button class="btn sm pri" data-rv="${r.req}">Review</button></td></tr>`).join('')}</tbody></table></div>`
    : `<div class="empty">${ic('approvals')}<h3>Inbox is clear</h3><p>No requests are waiting for ${esc(A.name)}. When the gate holds a request for approval, it appears here.</p><a class="btn" href="#/compose">Send something to AI</a></div>`;
  const doneHTML = done.length ? `<div class="pn-h" style="border-top:0"><span class="sub">${fmt(done.length)} decided in the last 30 days</span><div class="r">${pagerHTML(S.apr.page, dp)}</div></div><div class="tw" tabindex="0" role="region" aria-label="Decided approvals, scrollable"><table class="t cards"><caption class="sr">Decided requests for ${esc(A.name)}</caption><thead><tr><th scope="col">Decided</th><th scope="col">Request</th><th scope="col">Employee</th><th scope="col">Destination</th><th scope="col">Decision</th><th scope="col">Decided by</th><th scope="col" class="num">Time to decide</th><th scope="col">Note</th></tr></thead><tbody>
    ${done.slice(S.apr.page * 15, S.apr.page * 15 + 15).map(r => `<tr><td class="nw">${tStr(r.dt)}</td><td class="nw"><a class="mono" href="#/event/${r.req}">${r.req}</a></td><td class="nw">${esc(r.user.name)}</td><td class="nw">${DEST[r.dest].name}</td><td>${decBadge(r.status)}</td><td class="nw">${esc(r.by)}</td><td class="num nw">${fmtDur(r.dt - r.t)}</td><td class="wrap" style="min-width:160px">${esc(r.note || '')}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><p>No decisions yet.</p></div>`;
  m.innerHTML = page({
    crumbs: [['Sluice', '#/overview'], ['Workspace'], ['Approvals']], title: 'Approvals',
    desc: 'Requests the gate held for a human decision. Approvers see the findings, the policy rule and the employee\'s justification, but never the content itself.',
    body: `<div class="pn" style="margin-bottom:16px"><div class="fb"><label for="apq" style="font-size:13px;font-weight:600">Approver queue</label><select class="inp" id="apq" style="width:auto;min-width:260px">${list.map(a => `<option value="${a.id}" ${a.id === q ? 'selected' : ''}>${esc(a.name)} · ${esc(a.title)} (${aprQueue(a.id).pend.length})</option>`).join('')}</select><span class="muted" style="font-size:12.5px">Simulated: switch queues to review as a different approver.</span></div></div>
    <div class="kpis" role="list" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[['Waiting for decision', pend.length, pend.length ? 'oldest ' + fmtDur(Date.now() - Math.min(...pend.map(x => +x.t))).replace('24 h', '1+ day') : 'inbox clear'], ['Decided, 30 days', fmt(done.length), `${done.filter(x => x.status === 'expired').length} expired`], ['Approval rate', dec.length ? Math.round(100 * appr / dec.length) + '%' : 'n/a', 'of decided requests'], ['Median time to decide', dec.length ? fmtDur(med) : 'n/a', 'SLA 4 business hours']].map(([k, v, d]) => `<div class="kpi" role="listitem"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join('')}</div>
    ${tabsHTML('apr', [['pending', `Pending <span class="cnt">(${pend.length})</span>`, pendHTML], ['decided', `Decided <span class="cnt">(${fmt(done.length)})</span>`, doneHTML]], 'Approval queues')}`
  });
  bindTabs(m); $('#apq').onchange = e => { S.apr.q = e.target.value; S.apr.page = 0; vApprovals(m, _, 'apq'); };
  $$('.pgn button[data-pg]', m).forEach(b => b.onclick = () => { S.apr.page = +b.dataset.pg; vApprovals(m, _); $('#tab-apr-decided').focus(); });
  $$('[data-rv]', m).forEach(b => b.onclick = () => reviewDrawer(pend.find(r => r.req === b.dataset.rv), A, () => vApprovals(m, _)));
  fkey === 'apq' ? $('#apq').focus() : focusMain();
}
function reviewDrawer(r, A, done) {
  const dets = Object.entries(r.cnt);
  const dr = openDrawer({ title: `Review ${r.req}`, body: `<dl class="kv" style="margin-bottom:16px"><dt>Employee</dt><dd>${esc(r.user.name)}, ${esc(r.user.title)}</dd><dt>Department</dt><dd>${DEPT[r.dept]}</dd><dt>Destination</dt><dd>${DEST[r.dest].name} <span class="tier">${TIERS[DEST[r.dest].tier]}</span></dd><dt>Label · risk</dt><dd>${lBadge(r.label)} score ${r.score}</dd><dt>Held by</dt><dd><span class="mono">${esc(r.rule.startsWith('R-') ? r.rule : 'Default policy')}</span></dd><dt>Requested</dt><dd>${tStr(r.t)}</dd></dl>
    <h3 style="font-size:13px;margin:0 0 6px">Findings</h3><div class="tw"><table class="t"><thead><tr><th scope="col">Finding</th><th scope="col" class="num">Count</th></tr></thead><tbody>${dets.map(([k, v]) => `<tr><td>${esc(DET[k].name)}</td><td class="num">${v}</td></tr>`).join('') || '<tr><td colspan="2" class="muted">None</td></tr>'}</tbody></table></div>
    <h3 style="font-size:13px;margin:16px 0 6px">Employee's justification</h3><p style="margin:0;font-size:14px">${esc(r.just)}</p>
    <label class="fld" style="margin-top:16px"><span>Comment</span><textarea class="inp" id="apNote" rows="3" aria-describedby="apH"></textarea><small id="apH">Optional when approving. Required when denying, so the employee knows why.</small></label><div id="apErr" role="alert"></div>`,
    footer: `<button class="btn" id="apCancel">Cancel</button><button class="btn dan" id="apDeny">Deny</button><button class="btn pri" id="apOk">Approve</button>` });
  $('#apCancel', dr.el).onclick = dr.close;
  const go = st => { const n = $('#apNote', dr.el).value.trim(); if (st === 'denied' && n.length < 5) { $('#apErr', dr.el).innerHTML = `<div class="alert err">${ic('warn')}<div>Add a short comment explaining the denial.</div></div>`; $('#apNote', dr.el).setAttribute('aria-invalid', 'true'); $('#apNote', dr.el).focus(); return; } aprDecide(r.it, st, A.name, n || (st === 'approved' ? 'Approved.' : '')); dr.close(); toast(`${r.req} ${st}`); done(); };
  $('#apOk', dr.el).onclick = () => go('approved'); $('#apDeny', dr.el).onclick = () => go('denied');
}
