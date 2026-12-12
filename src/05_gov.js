/* ---------- governance: filters ---------- */
S.f = { range: 30, tok: [], q: '' };
const FKEYS = { dept: ['Department', () => DEPTS.map(([k, v]) => [k, v])], dest: ['Destination', () => DESTS.map(d => [d.id, d.name])], action: ['Decision', () => ACTIONS.map(a => [a, ASHORT[a]])], label: ['Label', () => LABELS.map(l => [l, l])], det: ['Finding', () => DETECTORS.map(d => [d.id, d.name])], outcome: ['Outcome', () => ['Sent', 'Sent substituted', 'Sent redacted', 'Abandoned', 'Pending approval', 'Approved', 'Denied', 'Expired', 'Stopped'].map(x => [x, x])] };
function endT() { return S.events.length ? Math.max(new Date(S.data.generated).getTime(), ...S.live.map(l => +new Date(l.t))) : Date.now(); }
function filtered(useQ = true) {
  const from = new Date(S.data.generated).getTime() - S.f.range * 864e5, q = useQ ? S.f.q.trim().toLowerCase() : '';
  const by = {}; for (const t of S.f.tok) (by[t.k] = by[t.k] || []).push(t.v);
  return S.events.filter(e => {
    if (+e.t < from) return false;
    for (const k in by) { const vs = by[k]; if (k === 'det' ? !vs.some(v => e.cnt[v]) : !vs.includes(e[k])) return false; }
    if (q && !(e.req.includes(q) || e.user.name.toLowerCase().includes(q) || (e.rule || '').toLowerCase().includes(q) || DEPT[e.dept].toLowerCase().includes(q))) return false;
    return true;
  });
}
function filterBar(id, withQ, extra = '') {
  return `<div class="fb" id="${id}"><div class="seg" role="group" aria-label="Time range">${[7, 14, 30].map(r => `<button type="button" data-r="${r}" aria-pressed="${S.f.range === r}">${r}d</button>`).join('')}</div>
    ${withQ ? `<label class="sr" for="fq">Search events</label><input class="inp" id="fq" type="search" placeholder="Search request ID, user, rule" value="${esc(S.f.q)}">` : ''}
    <label class="sr" for="fk">Add filter</label><select class="inp" id="fk" style="width:auto"><option value="">Add filter…</option>${Object.entries(FKEYS).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}</select>
    <span id="fvWrap"></span>
    ${S.f.tok.map((t, i) => `<span class="tok">${FKEYS[t.k][0]}: ${esc(FKEYS[t.k][1]().find(x => x[0] === t.v)?.[1] || t.v)}<button type="button" data-i="${i}" aria-label="Remove filter ${FKEYS[t.k][0]} ${esc(t.v)}">${ic('x')}</button></span>`).join('')}
    ${S.f.tok.length || S.f.q ? '<button class="btn link sm" id="fclr" type="button">Clear filters</button>' : ''}</div${extra}</div>`;
}
function bindFilters(rerender) {
  $$('.seg button[data-r]').forEach(b => b.onclick = () => { S.f.range = +b.dataset.r; rerender('r' + b.dataset.r); });
  const fk = $('#fk'); fk.onchange = () => {
    const k = fk.value; if (!k) { $('#fvWrap').innerHTML = ''; return; }
    $('#fvWrap').innerHTML = `<label class="sr" for="fv">${FKEYS[k][0]} value</label><select class="inp" id="fv" style="width:auto"><option value="">${FKEYS[k][0]}…</option>${FKEYS[k][1]().map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('')}</select>`;
    $('#fv').focus(); $('#fv').onchange = e => { if (!e.target.value) return; if (!S.f.tok.some(t => t.k === k && t.v === e.target.value)) S.f.tok.push({ k, v: e.target.value }); rerender('fk'); };
  };
  $$('.tok button').forEach(b => b.onclick = () => { S.f.tok.splice(+b.dataset.i, 1); rerender('fk'); });
  if ($('#fclr')) $('#fclr').onclick = () => { S.f.tok = []; S.f.q = ''; rerender('fk'); };
  const fq = $('#fq'); if (fq) { let t; fq.oninput = () => { clearTimeout(t); t = setTimeout(() => { S.f.q = fq.value; rerender('fq'); }, 200); }; }
}
function refocus(key) { const el = key === 'fq' ? $('#fq') : key === 'fk' ? $('#fk') : key && key[0] === 'r' ? $(`.seg button[data-r="${key.slice(1)}"]`) : null; if (el) { el.focus(); if (key === 'fq') el.setSelectionRange(el.value.length, el.value.length); } }

/* ---------- charts ---------- */
S.tv = { ch1: false, ch2: false };
function hoverTip(el, rowsFor, n, geom) {
  const tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true'); el.append(tip);
  el.onmousemove = e => { const r = el.getBoundingClientRect(), x = e.clientX - r.left, i = Math.floor((x - geom.L) / geom.bw); if (i < 0 || i >= n) { tip.style.display = 'none'; return; } tip.innerHTML = rowsFor(i); tip.style.display = 'block'; const w = tip.offsetWidth; tip.style.left = Math.min(Math.max(0, x + 14), r.width - w - 4) + 'px'; tip.style.top = Math.max(0, e.clientY - r.top - tip.offsetHeight - 10) + 'px'; };
  el.onmouseleave = () => { tip.style.display = 'none'; };
}
function stackChart(el, days, anns) {
  const W = Math.max(300, el.clientWidth), H = 232, L = 38, R = 8, T = 14, B = 26, iw = W - L - R, ih = H - T - B;
  const mx = Math.max(1, ...days.map(d => d.tot)), mag = Math.pow(10, Math.floor(Math.log10(mx))), step = mag * (mx / mag > 5 ? 2 : 1), top = Math.ceil(mx / step) * step;
  const bw = iw / days.length, y = v => T + ih - ih * v / top;
  let s = `<svg class="chart" width="${W}" height="${H}" role="img" aria-label="${esc(el.dataset.label)}">`;
  for (let v = 0; v <= top; v += step) s += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  days.forEach((d, i) => { let acc = 0; const x = L + i * bw + bw * .18, w = Math.max(1, bw * .64); for (const a of ACTIONS) { const v = d[a]; if (!v) continue; s += `<rect class="c-${a}" x="${x.toFixed(1)}" y="${y(acc + v).toFixed(1)}" width="${w.toFixed(1)}" height="${(ih * v / top).toFixed(1)}"/>`; acc += v; } if (i % Math.ceil(days.length / (W < 500 ? 5 : 10)) === 0) s += `<text x="${x + w / 2}" y="${H - 8}" text-anchor="middle">${d.label}</text>`; });
  s += `<line class="ax" x1="${L}" x2="${W - R}" y1="${T + ih}" y2="${T + ih}"/>`;
  (anns || []).forEach(([idx, txt, row]) => { if (idx >= 0 && idx < days.length) { const x = L + idx * bw; s += `<line x1="${x}" x2="${x}" y1="${T - 4}" y2="${T + ih}" stroke="#15181D" stroke-dasharray="3 3"/><text x="${x + 5}" y="${T + 6 + row * 13}" style="fill:#15181D;font-weight:600">${txt}</text>`; } });
  el.innerHTML = s + '</svg>';
  hoverTip(el, i => { const d = days[i]; return `<b>${d.label}</b>` + ACTIONS.map(a => `<div class="row"><span><i class="c-${a}"></i>${ASHORT[a]}</span><span>${d[a]}</span></div>`).join('') + `<div class="row" style="border-top:1px solid #4A515C;margin-top:3px;padding-top:3px"><span>Total</span><span>${d.tot}</span></div>`; }, days.length, { L, bw });
}
function lineChart(el, pts, fmtY) {
  const W = Math.max(280, el.clientWidth), H = 176, L = 38, R = 10, T = 12, B = 24, iw = W - L - R, ih = H - T - B;
  const mx = Math.max(.05, ...pts.map(p => p.v)) * 1.15, x = i => L + iw * i / Math.max(1, pts.length - 1), y = v => T + ih - ih * v / mx;
  let s = `<svg class="chart" width="${W}" height="${H}" role="img" aria-label="${esc(el.dataset.label)}">`;
  for (let k = 0; k <= 3; k++) { const v = mx * k / 3; s += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${fmtY(v)}</text>`; }
  s += `<polyline fill="none" stroke="#2C5F8A" stroke-width="1.8" points="${pts.map((p, i) => `${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')}"/>`;
  pts.forEach((p, i) => { if (i % Math.ceil(pts.length / 6) === 0) s += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${p.label}</text>`; });
  el.innerHTML = s + '</svg>';
  hoverTip(el, i => `<b>${pts[i].label}</b><div class="row"><span>Public tools</span><span>${fmtY(pts[i].v)}</span></div>`, pts.length, { L: L - iw / pts.length / 2, bw: iw / Math.max(1, pts.length - 1) });
}
function byDay(evs, range) {
  const end = new Date(S.data.generated), out = [];
  for (let k = range - 1; k >= 0; k--) { const d = new Date(end.getTime() - k * 864e5); out.push({ key: d.toISOString().slice(0, 10), label: dayStr(d), allow: 0, substitute: 0, redact: 0, approval: 0, block: 0, tot: 0, pub: 0 }); }
  const idx = Object.fromEntries(out.map((d, i) => [d.key, i]));
  for (const e of evs) { const i = idx[new Date(e.t.getTime()).toISOString().slice(0, 10)]; if (i == null) continue; out[i][e.action]++; out[i].tot++; if (e.dest === 'public') out[i].pub++; }
  return out;
}
const q = (arr, p) => { if (!arr.length) return 0; const a = arr.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };
const tvBtn = k => `<button class="btn sm" type="button" data-tv="${k}" aria-controls="${k}">${S.tv[k] ? 'View as chart' : 'View as table'}</button>`;

/* ---------- overview ---------- */
function vOverview(m, _, fkey) {
  const ev = filtered(false), n = ev.length, c = { allow: 0, substitute: 0, redact: 0, approval: 0, block: 0 }; ev.forEach(e => c[e.action]++);
  const appr = ev.filter(e => e.action === 'approval' && e.outcome !== 'Pending approval'), apOk = appr.filter(e => e.outcome === 'Approved').length;
  const days = byDay(ev, S.f.range), annA = days.findIndex(d => d.key === '2026-11-23'), annB = days.findIndex(d => d.key === SUBST_START);
  const detC = DETECTORS.map(d => [d, ev.filter(e => e.cnt[d.id]).length]).sort((a, b) => b[1] - a[1]);
  const ruleC = {}; ev.forEach(e => { if (e.rule && e.rule.startsWith('R-')) ruleC[e.rule] = (ruleC[e.rule] || 0) + 1; });
  const rules = Object.entries(ruleC).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const hi = ev.filter(e => e.score >= 60).sort((a, b) => b.t - a.t).slice(0, 8);
  const subEv = ev.filter(e => e.action === 'substitute'), resc = ev.filter(e => e.rescued).length, vals = subEv.reduce((a, e) => a + e.subVals, 0), cut = +new Date(SUBST_START + 'T00:00:00+02:00');
  const post = ev.filter(e => +e.t >= cut), stillHeld = post.filter(e => e.action === 'block' || e.action === 'approval').length;
  const subBy = DETECTORS.filter(d => d.sub).map(d => [d, subEv.filter(e => e.cnt[d.id]).length, subEv.reduce((a, e) => a + (e.cnt[d.id] || 0), 0)]).filter(x => x[1]).sort((a, b) => b[2] - a[2]).slice(0, 7);
  const pubPts = days.map(d => ({ label: d.label, v: d.tot ? d.pub / d.tot : 0 }));
  m.innerHTML = page({
    crumbs: [['Sluice', '#/overview'], ['Governance'], ['Overview']], title: 'Governance overview',
    desc: `What employees at Ophira Mutual sent to AI tools, and what the gate did about it. Last ${S.f.range} days, all departments unless filtered.`,
    acts: `<button class="btn" id="exp">${ic('dl')}Export CSV</button><a class="btn pri" href="#/audit">Open audit log</a>`,
    body: `<section class="hero" aria-labelledby="heroH"><div class="hero-t"><span class="hero-k">Live scenario · split screen</span><h2 id="heroH">Watch a 60-second scenario</h2><p>See an employee paste customer and payment details into an AI chat, or upload code with secrets. The left side shows what the employee sees; the right side shows the gate working behind the scenes, step by step, until the safe replacement is accepted and swapped in.</p></div><div class="hero-a"><a class="btn pri" href="#/scenario/text">Play scenario A · Text</a><a class="btn" href="#/scenario/code">Play scenario B · Code upload</a><button type="button" class="btn" data-demo>Watch the demo video</button></div></section>
    <div class="pn" style="margin-bottom:16px">${filterBar('fbar', false)}</div>
    ${!n ? `<div class="pn"><div class="empty">${ic('inbox')}<h3>No events match these filters</h3><p>Try a wider time range or remove a filter.</p><button class="btn" id="fclr2">Clear filters</button></div></div>` : `
    <div class="kpis" role="list">${['Requests scanned', 'Sent as-is', 'Safe substitutes', 'Redacted', 'Approval requests', 'Blocked'].map((k, i) => `<div role="listitem" class="kpi"><div class="k">${k}</div><div class="v">${[fmt(n), pct(c.allow, n).toFixed(1) + '%', fmt(c.substitute), fmt(c.redact), fmt(c.approval), fmt(c.block)][i]}</div><div class="d">${[`${fmt(new Set(ev.map(e => e.user.id)).size)} employees`, `${fmt(c.allow)} requests`, `${fmt(resc)} rescued from blocking`, `${pct(c.redact, n).toFixed(1)}% of requests`, appr.length ? `${pct(apOk, appr.length).toFixed(0)}% approved` : 'none decided', `${pct(c.block, n).toFixed(1)}% of requests`][i]}</div></div>`).join('')}</div>
    <div class="grid g32" style="margin-bottom:16px">
      <section class="pn" aria-labelledby="h1c"><div class="pn-h"><h2 id="h1c">Decisions per day</h2><div class="r legend">${ACTIONS.map(a => `<span><i class="c-${a}"></i>${ASHORT[a]}</span>`).join('')}${tvBtn('ch1')}</div></div><div class="pn-b tipwrap"><div id="ch1" class="tipwrap" data-label="Stacked bar chart of daily gate decisions. ${fmt(c.allow)} allowed, ${fmt(c.substitute)} substituted, ${fmt(c.redact)} redacted, ${fmt(c.approval)} sent for approval and ${fmt(c.block)} blocked."></div></div></section>
      <section class="pn" aria-labelledby="h2c"><div class="pn-h"><h2 id="h2c">Share of requests to public AI tools</h2><div class="r">${tvBtn('ch2')}</div></div><div class="pn-b"><div id="ch2" class="tipwrap" data-label="Line chart of the daily share of requests sent to public AI tools. Falls after the coaching banner rollout on 23 November."></div><p class="muted" style="font-size:12.5px;margin:8px 0 0">After the coaching banner went live on 23 Nov, employees moved work to Harbor and Lumen.</p></div></section>
    </div>
    <div class="grid g2" style="margin-bottom:16px">
      <section class="pn" aria-labelledby="h7c"><div class="pn-h"><h2 id="h7c">Safe substitutes</h2><span class="sub">Live since policy v15, 2 Dec</span></div>
        <div class="pn-b" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;border-bottom:1px solid var(--bd2)"><div><div class="muted" style="font-size:12.5px">Rescued from blocking</div><div style="font-size:26px;font-weight:600">${fmt(resc)}</div></div><div><div class="muted" style="font-size:12.5px">Values replaced</div><div style="font-size:26px;font-weight:600">${fmt(vals)}</div></div><div><div class="muted" style="font-size:12.5px">Share of would-be blocks saved</div><div style="font-size:26px;font-weight:600">${resc + stillHeld ? Math.round(100 * resc / (resc + stillHeld)) : 0}%</div></div></div>
        ${subBy.length ? `<div class="tw" tabindex="0" role="region" aria-label="Substituted values by type, scrollable"><table class="t"><caption class="sr">Substituted values by finding type</caption><thead><tr><th scope="col">Finding type</th><th scope="col" class="num">Requests</th><th scope="col" class="num">Values replaced</th></tr></thead><tbody>${subBy.map(([d, r, v]) => `<tr><td>${esc(d.name)}</td><td class="num">${fmt(r)}</td><td class="num">${fmt(v)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><p>No substitutions in this range. Safe substitutes went live on 2 Dec.</p></div>`}
        <div class="pn-b muted" style="font-size:12px;padding-top:8px;padding-bottom:10px">Rescued means the request would have been blocked or held for approval under the previous policy (v14).</div></section>
      <section class="pn" aria-labelledby="h4c"><div class="pn-h"><h2 id="h4c">Intervention rate by department and destination</h2></div><div class="tw" tabindex="0" role="region" aria-label="Intervention rate table, scrollable"><table class="t hm"><caption class="sr">Percent of requests not sent as-is</caption><thead><tr><th scope="col">Department</th>${DESTS.map(d => `<th scope="col" class="num">${d.name}</th>`).join('')}</tr></thead><tbody>${DEPTS.map(([k, nm]) => `<tr><th scope="row" style="font-weight:500">${nm}</th>${DESTS.map(d => { const s = ev.filter(e => e.dept === k && e.dest === d.id), x = s.filter(e => e.action !== 'allow').length, p = pct(x, s.length); return `<td class="c" style="background:rgba(0,103,127,${(p / 100 * .36).toFixed(3)})">${s.length ? p.toFixed(0) + '%' : '<span class="muted">n/a</span>'}<span class="sr"> of ${s.length}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table></div><div class="pn-b muted" style="font-size:12px;padding-top:8px;padding-bottom:10px">Share of requests substituted, redacted, held or blocked. Darker means more intervention.</div></section>
    </div>
    <div class="grid g2" style="margin-bottom:16px">
      <section class="pn" aria-labelledby="h3c"><div class="pn-h"><h2 id="h3c">Top findings</h2><span class="sub">Requests containing each type</span></div><div class="pn-b"><div class="hbar">${detC.filter(x => x[1]).map(([d, v]) => `<span>${esc(d.name)}</span><span class="bar" role="img" aria-label="${v} requests"><i style="width:${pct(v, detC[0][1])}%"></i></span><span class="num">${fmt(v)}</span>`).join('')}</div></div></section>
      <section class="pn" aria-labelledby="h6c"><div class="pn-h"><h2 id="h6c">Most triggered rules</h2><div class="r"><a class="btn sm" href="#/rules">Manage rules</a></div></div>
        <div class="tw" tabindex="0" role="region" aria-label="Most triggered rules, scrollable"><table class="t cards"><thead><tr><th scope="col">Rule</th><th scope="col">Action</th><th scope="col" class="num">Hits</th></tr></thead><tbody>${rules.map(([id, v]) => { const r = DEFAULT_POLICY.rules.find(x => x.id === id) || LEGACY_POLICY.rules.find(x => x.id === id); return `<tr><td class="wrap"><span class="mono">${id}</span> ${esc(r?.name || '')}</td><td>${dBadge(r?.action || 'allow')}</td><td class="num">${fmt(v)}</td></tr>`; }).join('')}</tbody></table></div></section>
    </div>
    <section class="pn" aria-labelledby="h5c"><div class="pn-h"><h2 id="h5c">Recent high-risk requests</h2><span class="sub">Risk score 60 and above</span><div class="r"><a class="btn sm" href="#/audit">View all</a></div></div>
      ${hi.length ? `<div class="tw" tabindex="0" role="region" aria-label="Recent high-risk requests, scrollable"><table class="t cards"><thead><tr><th scope="col">Time</th><th scope="col">Request</th><th scope="col">User</th><th scope="col">Destination</th><th scope="col" class="num">Score</th><th scope="col">Decision</th></tr></thead><tbody>${hi.map(e => `<tr><td class="nw">${tStr(e.t)}</td><td><a class="mono" href="#/event/${e.req}">${e.req}</a></td><td class="nw">${esc(e.user.name)}</td><td class="nw">${DEST[e.dest].name}</td><td class="num">${e.score}</td><td>${dBadge(e.action)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><p>No high-risk requests in this range.</p></div>`}</section>`}`
  });
  const rr = k => { vOverview(m, _, k); };
  bindFilters(rr); if ($('#fclr2')) $('#fclr2').onclick = () => { S.f.tok = []; rr('fk'); };
  $('#exp').onclick = () => exportCSV(ev, `sluice_events_${S.f.range}d.csv`);
  const tblV = (rows, head) => `<div class="tvtbl" tabindex="0" role="region" aria-label="Chart data table, scrollable"><table class="t"><thead><tr>${head.map((h, i) => `<th scope="col" ${i ? 'class="num"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td ${i ? 'class="num"' : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const draw = () => { if (!n) return;
    if (S.tv.ch1) $('#ch1').innerHTML = tblV(days.map(d => [d.label, d.allow, d.substitute, d.redact, d.approval, d.block, d.tot]), ['Date', 'Allowed', 'Substituted', 'Redacted', 'Approval', 'Blocked', 'Total']); else { $('#ch1').onmousemove = null; stackChart($('#ch1'), days, [[annA, 'Coaching banner', 0], [annB, 'Safe substitutes (v15)', 1]]); }
    if (S.tv.ch2) $('#ch2').innerHTML = tblV(days.map(d => [d.label, d.tot, d.pub, d.tot ? Math.round(100 * d.pub / d.tot) + '%' : 'n/a']), ['Date', 'Requests', 'To public tools', 'Share']); else lineChart($('#ch2'), pubPts, v => Math.round(v * 100) + '%'); };
  $$('[data-tv]', m).forEach(b => b.onclick = () => { S.tv[b.dataset.tv] = !S.tv[b.dataset.tv]; b.textContent = S.tv[b.dataset.tv] ? 'View as chart' : 'View as table'; draw(); });
  draw(); const ro = new ResizeObserver(() => draw()); ro.observe($('#main')); cleanup.push(() => ro.disconnect());
  fkey ? refocus(fkey) : focusMain();
}

/* ---------- CSV ---------- */
function vaultRef(e) { return e.action === 'substitute' || e.subVals ? (e.vault?.id || 'vlt_' + fp(Math.max(0, e.i)).slice(0, 8)) : ''; }
function exportCSV(evs, name) {
  const cols = ['request_id', 'timestamp', 'user_id', 'user_name', 'department', 'destination', 'destination_tier', 'label', 'findings', 'risk_score', 'decision', 'outcome', 'rule', 'policy_version', 'values_substituted', 'vault_ref', 'chars', 'file_type', 'gate_latency_ms', 'payload_sha256'];
  const cell = v => { v = String(v ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const rows = evs.map(e => [e.req, e.t.toISOString(), e.user.id, e.user.name, DEPT[e.dept], DEST[e.dest].name, DEST[e.dest].tier, e.label, Object.entries(e.cnt).map(([k, v]) => k + ':' + v).join(' '), e.score, e.action, e.outcome, e.rule, 'v' + e.pv, e.subVals || 0, vaultRef(e), e.chars, e.ftype, e.lat, e.i >= 0 ? fp(e.i) : 'live'].map(cell).join(','));
  const blob = new Blob(['# Sluice audit export. Synthetic demo data (Ophira Mutual is fictional). Content is never stored, only fingerprints.\n' + cols.join(',') + '\n' + rows.join('\n') + '\n'], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  toast(`Exported ${fmt(evs.length)} events to ${name}`);
}

/* ---------- audit log ---------- */
S.a = { sort: 't', dir: -1, page: 0 }; S.prefs = LS.get('prefs', { size: 25, compact: false });
const ACOLS = [['t', 'Time'], ['req', 'Request'], ['user', 'User'], ['dept', 'Department'], ['dest', 'Destination'], ['label', 'Label'], ['f', 'Findings'], ['score', 'Score', 1], ['action', 'Decision'], ['outcome', 'Outcome'], ['rule', 'Rule']];
const MSORT = [['t', -1, 'Time, newest first'], ['t', 1, 'Time, oldest first'], ['score', -1, 'Risk score, high to low'], ['action', -1, 'Decision, strictest first'], ['dept', 1, 'Department A to Z'], ['user', 1, 'User A to Z']];
function prefsDrawer(done) {
  const P = S.prefs; const dr = openDrawer({ title: 'Preferences', body: `<fieldset style="border:0;padding:0;margin:0 0 16px"><legend style="font-weight:600;margin-bottom:6px;padding:0">Page size</legend>${[25, 50, 100].map(s => `<label style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="radio" name="sz" value="${s}" ${P.size === s ? 'checked' : ''}>${s} events</label>`).join('')}</fieldset><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pcp" ${P.compact ? 'checked' : ''}>Compact rows</label>`, footer: '<button class="btn" id="pCancel">Cancel</button><button class="btn pri" id="pOk">Confirm</button>' });
  $('#pCancel', dr.el).onclick = dr.close; $('#pOk', dr.el).onclick = () => { S.prefs = { size: +$('input[name=sz]:checked', dr.el).value, compact: $('#pcp', dr.el).checked }; LS.set('prefs', S.prefs); document.body.classList.toggle('compact', S.prefs.compact); dr.close(); S.a.page = 0; done(); };
}
function vAudit(m, _, fkey) {
  const ev = filtered(true), A = S.a, SZ = S.prefs.size, sv = (e, k) => k === 'user' ? e.user.name : k === 'dept' ? DEPT[e.dept] : k === 'dest' ? DEST[e.dest].name : k === 'label' ? LABELS.indexOf(e.label) : k === 'action' ? SEV[e.action] : k === 'f' ? Object.keys(e.cnt).length : k === 't' ? +e.t : e[k];
  ev.sort((a, b) => { const x = sv(a, A.sort), y = sv(b, A.sort); return (x > y ? 1 : x < y ? -1 : 0) * A.dir || (b.t - a.t); });
  const pages = Math.max(1, Math.ceil(ev.length / SZ)); A.page = Math.min(A.page, pages - 1);
  const rows = ev.slice(A.page * SZ, (A.page + 1) * SZ);
  m.innerHTML = page({
    crumbs: [['Sluice', '#/overview'], ['Governance'], ['Audit log']], title: 'Audit log',
    desc: 'Every request that passed through the gate. Content is never stored: each record keeps a SHA-256 fingerprint, the findings, the identity context and the policy decision.',
    acts: `<button class="btn" id="exp">${ic('dl')}Export CSV (${fmt(ev.length)})</button>`,
    body: `<section class="pn" aria-labelledby="hAud"><div class="pn-h"><h2 id="hAud">Audit events <span class="cnt">(${fmt(ev.length)})</span></h2><div class="r">${pagerHTML(A.page, pages)}<button class="iconb" id="prefs" aria-label="Preferences" title="Preferences"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="2.5"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4"/></svg></button></div></div>${filterBar('fbar', true, `<label class="only-m sortm"><span>Sort by</span><select class="inp" id="msort" aria-label="Sort audit events by" style="width:auto">${MSORT.map(([k, d, t]) => `<option value="${k}:${d}" ${A.sort === k && A.dir === d ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`)}
      ${S.live.length ? `<div style="padding:8px 12px;border-bottom:1px solid var(--bd2);font-size:12.5px" class="muted">Includes ${S.live.length} request${S.live.length > 1 ? 's' : ''} you sent in this browser, tagged <span class="chip">live</span>.</div>` : ''}
      ${!ev.length ? `<div class="empty">${ic('inbox')}<h3>No events match</h3><p>Nothing in the last ${S.f.range} days matches these filters${S.f.q ? ` and the search "${esc(S.f.q)}"` : ''}.</p><button class="btn" id="fclr2">Clear filters</button></div>` : `
      <div class="tw" tabindex="0" role="region" aria-label="Audit events table, scrollable"><table class="t cards"><caption class="sr">Audit events, ${fmt(ev.length)} rows. Column headers are sortable.</caption><thead><tr>${ACOLS.map(([k, n, num]) => `<th scope="col" ${num ? 'class="num"' : ''} aria-sort="${A.sort === k ? (A.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-k="${k}">${n}</button></th>`).join('')}</tr></thead>
      <tbody>${rows.map(e => `<tr class="clk" data-req="${e.req}"><td class="nw">${tStr(e.t)}</td><td class="nw"><a class="mono" href="#/event/${e.req}">${e.req}</a>${e.live ? ' <span class="chip">live</span>' : ''}</td><td class="nw">${esc(e.user.name)}</td><td class="nw">${DEPT[e.dept]}</td><td class="nw">${DEST[e.dest].name}</td><td>${lBadge(e.label)}</td><td class="nw">${Object.entries(e.cnt).slice(0, 2).map(([k, v]) => `<span class="chip">${k}${v > 1 ? '×' + v : ''}</span>`).join('')}${Object.keys(e.cnt).length > 2 ? `<span class="muted" style="font-size:12px">+${Object.keys(e.cnt).length - 2}</span>` : ''}${!Object.keys(e.cnt).length ? '<span class="muted">None</span>' : ''}</td><td class="num">${e.score}</td><td>${dBadge(e.action)}</td><td class="nw">${e.outcome}</td><td class="nw mono">${e.rule.startsWith('R-') ? e.rule : e.rule ? 'Default' : ''}</td></tr>`).join('')}</tbody></table></div>
      <div class="pg"><span>${fmt(A.page * SZ + 1)}–${fmt(Math.min(ev.length, (A.page + 1) * SZ))} of ${fmt(ev.length)}</span><div class="r">${pagerHTML(A.page, pages).replace('aria-label="Pagination"', 'aria-label="Pagination, bottom"')}</div></div>`}</section>`
  });
  const rr = k => { A.page = 0; vAudit(m, _, k); };
  bindFilters(rr); if ($('#fclr2')) $('#fclr2').onclick = () => { S.f.tok = []; S.f.q = ''; rr('fk'); };
  $('#exp').onclick = () => exportCSV(ev, `sluice_audit_${S.f.range}d.csv`);
  $('#prefs').onclick = () => prefsDrawer(() => { vAudit(m, _); $('#prefs').focus(); });
  $('#msort').onchange = e => { const [k, d] = e.target.value.split(':'); A.sort = k; A.dir = +d; vAudit(m, _); $('#msort').focus(); };
  $$('th button[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (A.sort === k) A.dir *= -1; else { A.sort = k; A.dir = ['t', 'score', 'action', 'label'].includes(k) ? -1 : 1; } vAudit(m, _); $(`th button[data-k="${k}"]`).focus(); });
  $$('.pgn button[data-pg]').forEach(b => b.onclick = () => { const top = !!b.closest('.pn-h'); A.page = +b.dataset.pg; vAudit(m, _); const ob = $$(top ? '.pn-h .pgn' : '.pg .pgn')[0]; (ob?.querySelector('[aria-current=page]') || ob?.querySelector('button'))?.focus(); });
  $$('tr.clk').forEach(tr => tr.onclick = e => { if (e.target.closest('a')) return; location.hash = '#/event/' + tr.dataset.req; });
  fkey ? refocus(fkey) : focusMain();
}

/* ---------- event details with lineage ---------- */
function vEvent(m, req) {
  const e = S.events.find(x => x.req === req);
  if (!e) { m.innerHTML = page({ crumbs: [['Sluice', '#/overview'], ['Audit log', '#/audit'], [req || 'Unknown']], title: 'Request not found', body: `<div class="pn"><div class="empty">${ic('inbox')}<h3>No audit record for ${esc(req)}</h3><p>It may be older than the 30-day retention window shown in this demo.</p><a class="btn" href="#/audit">Back to audit log</a></div></div>` }); focusMain(); return; }
  const t0 = e.t.getTime(), u = e.user, per = e.ev.per.filter(p => !p.below), ms = n => new Date(t0 + n).toISOString().replace('T', ' ').slice(11, 23);
  const d = e.t.toISOString().slice(0, 10), part = `s3://ophira-sec-audit/gate_events/v3/dt=${d}/hour=${e.t.toISOString().slice(11, 13)}/part-${String((e.i >= 0 ? e.i : 7) % 16).padStart(5, '0')}.parquet`;
  const l1 = Math.round(e.lat * .2), l2 = Math.round(e.lat * .55), l3 = Math.round(e.lat * .72), l4 = Math.round(e.lat * .9), subbed = e.action === 'substitute' && (e.subVals > 0 || e.i >= 0), vref = vaultRef(e), appr = e.action === 'approval' ? (e.approver || approverFor(e)) : null;
  const rec = { request_id: e.req, event_time: e.t.toISOString(), actor: { user_id: u.id, department: e.dept, title: u.title, manager_id: u.mgr, idp_groups: [`grp-${e.dept}-all`, `grp-ai-users`] }, destination: { id: e.dest, tier: DEST[e.dest].tier }, payload: { sha256: e.i >= 0 ? fp(e.i) : 'live-session', chars: e.chars, channel: e.ftype ? 'file' : 'paste', file_type: e.ftype || null, content_stored: false }, classification: { label: e.label, risk_score: e.score, findings: Object.fromEntries(Object.entries(e.cnt)) }, decision: { action: e.action, rule: e.rule, policy_version: e.pv, outcome: e.outcome }, substitution: subbed ? { applied: true, method: 'format-preserving synthetic pseudonyms', values_replaced: e.subVals || 0, vault_ref: vref, vault_ttl_hours: 24, vault_location: 'in-network, encrypted', reversible_for: u.id } : { applied: false }, gate_latency_ms: e.lat, live: !!e.live };
  const evalHTML = per.length ? `<div class="tw" tabindex="0" role="region" aria-label="Policy evaluation, scrollable"><table class="t cards"><thead><tr><th scope="col">Finding</th><th scope="col" class="num">Count</th><th scope="col">Label</th><th scope="col">Matched</th><th scope="col">Action</th></tr></thead><tbody>${per.map(p => `<tr><td>${DET[p.det].name}</td><td class="num">${p.n}</td><td>${lBadge(p.label)}</td><td class="wrap ${p.rule ? 'mono' : ''}">${esc(p.src)}</td><td>${dBadge(p.action)}</td></tr>`).join('')}</tbody></table></div><div class="pn-b muted" style="font-size:12.5px">One row per finding. The strictest action wins.</div>` : '<div class="empty"><p>No sensitive content found. Allowed by default.</p></div>';
  const linHTML = `<div class="pn-b"><ol class="lin">
      <li><span class="n">1</span><div><h3>Gateway received request</h3><div class="meta mono">${ms(0)} UTC · edge-gw-il-02</div><p>Browser extension intercepted the send. Identity resolved from the SSO session: ${esc(u.id)}, groups grp-${e.dept}-all, grp-ai-users.</p></div></li>
      <li><span class="n">2</span><div><h3>Classifier</h3><div class="meta mono">${ms(l1)} UTC · classifier v3.9 · ${l2 - l1} ms</div><p>${per.length ? `${per.length} detector${per.length > 1 ? 's' : ''} fired: ${per.map(p => DET[p.det].name.toLowerCase()).join(', ')}.` : 'No detectors fired.'} Label ${e.label}.</p></div></li>
      <li><span class="n">3</span><div><h3>Policy engine</h3><div class="meta mono">${ms(l2)} UTC · policy v${e.pv}</div><p>Evaluated against ${DEPT[e.dept]} × ${DEST[e.dest].name} (${TIERS[DEST[e.dest].tier]}). Result: ${ANAME[e.action]}.</p></div></li>
      <li><span class="n">4</span><div><h3>Substitution service</h3><div class="meta mono">${ms(l3)} UTC · ${subbed ? 'pseudonymizer v1.2' : 'skipped'}</div><p>${subbed ? `${e.subVals || 'Several'} value${e.subVals === 1 ? '' : 's'} replaced with format-preserving fakes, consistent within the request. Mapping stored in vault <span class="mono">${vref}</span> (in-network, 24 h TTL). The original values never leave the gateway.` : 'Not applied. The decision did not call for safe substitutes.'}</p></div></li>
      <li><span class="n">5</span><div><h3>Decision returned to user</h3><div class="meta mono">${ms(l4)} UTC · total ${e.lat} ms</div><p>Outcome: ${e.outcome}.${appr ? ` Approver: ${esc(appr.name)}.` : ''}</p></div></li>
      <li><span class="n">6</span><div><h3>Audit store</h3><div class="meta mono">Kafka topic gate.decisions.v3 → Parquet</div><p class="mono" style="font-size:12px;overflow-wrap:anywhere">${part}</p></div></li>
      <li><span class="n">7</span><div><h3>Analytics models</h3><div class="meta mono">dbt · hourly</div><p>Counted in <span class="mono">fct_gate_decisions</span>, <span class="mono">agg_daily_by_dept</span>${subbed ? ', <span class="mono">fct_substitutions</span>' : ''} and the Governance overview.</p></div></li></ol></div>`;
  m.innerHTML = page({
    crumbs: [['Sluice', '#/overview'], ['Audit log', '#/audit'], [e.req]], title: `Request <span class="mono" style="font-size:20px">${e.req}</span>`,
    desc: `${esc(u.name)} (${esc(u.title)}, ${DEPT[e.dept]}) to ${DEST[e.dest].name} · ${tStr(e.t)}`,
    acts: `<a class="btn" href="#/audit">Back to audit log</a><button class="btn pri" id="dlj">${ic('dl')}Download record</button>`,
    body: `<section class="pn" aria-labelledby="hs"><div class="pn-h"><h2 id="hs">Details</h2><div class="r">${dBadge(e.action)}${lBadge(e.label)}</div></div><div class="pn-b"><dl class="kv3">
        <div><dt>Decision</dt><dd>${ANAME[e.action]}</dd></div><div><dt>Outcome</dt><dd><b>${e.outcome}</b></dd></div><div><dt>Risk score</dt><dd>${e.score} / 100</dd></div>
        <div><dt>Decided by</dt><dd>${e.rule.startsWith('R-') ? `<a class="mono" href="#/rules">${e.rule}</a> ${esc((DEFAULT_POLICY.rules.find(r => r.id === e.rule) || LEGACY_POLICY.rules.find(r => r.id === e.rule))?.name || '')}` : esc(e.rule || 'No findings')}</dd></div><div><dt>Policy version</dt><dd>v${e.pv}</dd></div><div><dt>Payload</dt><dd>${fmt(e.chars)} characters${e.ftype ? ` · .${e.ftype} file` : ' · pasted text'} · content not stored</dd></div>
        <div><dt>Employee</dt><dd>${esc(u.name)}, ${esc(u.title)}</dd></div><div><dt>Destination</dt><dd>${DEST[e.dest].name} · ${TIERS[DEST[e.dest].tier]}</dd></div><div><dt>Substitution</dt><dd>${subbed ? `${e.subVals || 'Yes'} value${e.subVals === 1 ? '' : 's'} · vault <span class="mono">${vref}</span>` : 'None'}</dd></div>
        ${appr ? `<div><dt>Approver</dt><dd>${esc(appr.name)}, ${esc(appr.title)}</dd></div>` : ''}<div style="grid-column:1/-1"><dt>Fingerprint (SHA-256)</dt><dd class="mono">${rec.payload.sha256}</dd></div></dl></div></section>
    ${tabsHTML('ev', [['eval', 'Policy evaluation', evalHTML], ['lin', 'Data lineage', linHTML], ['rec', 'Audit record', `<div class="pn-b"><pre class="json" tabindex="0" aria-label="Audit record JSON">${esc(JSON.stringify(rec, null, 2))}</pre></div>`]], 'Request details')}`
  });
  bindTabs(m);
  $('#dlj').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(rec, null, 2)], { type: 'application/json' })); a.download = e.req + '.json'; document.body.append(a); a.click(); setTimeout(() => a.remove(), 300); toast('Record downloaded'); };
  focusMain();
}
