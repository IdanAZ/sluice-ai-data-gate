/* ---------- finale / outcome screen (Live scenario end + Compose end state) ---------- */
const FIN_MANUAL_MIN = 25; // illustrative: assumed time for a manual approval round-trip
function finLatency(req) { return 18 + (hash32('lat' + req) % 27); }
function finHeadline(d, reid) {
  const n = d.detected, s = d.substituted;
  if (d.action === 'substitute') return `${reid ? 'Protected and done.' : 'Protected.'} ${n} sensitive value${n === 1 ? '' : 's'} never left Ophira, and the employee still got the answer.`;
  if (d.action === 'redact') return `Protected. ${n} sensitive value${n === 1 ? '' : 's'} never left Ophira. They were masked before sending, and the message went through.`;
  if (d.action === 'approval') return `Approved and sent. A named approver signed off, and the request is recorded in the audit log.`;
  return `Sent safely. Nothing sensitive was found, so the message went through unchanged.`;
}
function finSub(d, reid) {
  if (d.action === 'substitute') return reid ? 'The AI only ever saw realistic fakes. The real values were restored in the reply, on the employee\'s side only.' : 'The AI only ever saw realistic fakes. Use “Re-identify locally” on the reply to see the real values again.';
  if (d.action === 'redact') return 'The AI saw labels such as [NAME-1] in place of the sensitive values.';
  return 'Every request is recorded with who sent it, where it went and what the policy decided.';
}
function finaleHTML(d) {
  const reid = !!d.reidentified;
  const kpis = [
    ['Sensitive items detected', d.detected, '', 'Sensitive items detected'],
    ['Items substituted', d.substituted, '', 'Items substituted'],
    ['Sensitive items that left the company', 0, '', 'Sensitive items that left the company'],
    ['Added latency', d.latency, ' ms', 'Added latency'],
    ['Time saved vs. manual approval', FIN_MANUAL_MIN, ' min', 'Time saved vs. manual approval']
  ];
  const leak = d.dest && DEST[d.dest] ? DEST[d.dest].name : 'the AI tool';
  const without = d.action === 'substitute' || d.action === 'redact'
    ? [['leak', `The real values reach ${esc(leak)}`, 'Customer IDs, accounts and secrets leave the company and may be stored or used for training.'], ['stuck', 'Or the request is blocked', 'The employee is stuck, waits for someone to approve it, or works around the rule.']]
    : [['stuck', 'No record of what was sent', 'Nobody can tell later who sent what, or where it went.']];
  const moments = d.moments || [];
  return `<section class="finale" aria-labelledby="${d.id}-h" id="${d.id}">
    <div class="fin-hero">
      <div class="fin-shield" aria-hidden="true"><svg viewBox="0 0 48 48"><path class="sh" d="M24 4 8 10v12c0 10 6.8 17.6 16 22 9.2-4.4 16-12 16-22V10z"/><path class="ck" d="m16.5 24.5 5.2 5.2 10-10.4"/></svg></div>
      <div class="fin-ht"><span class="fin-k">Outcome · ${esc(d.context)}</span><h2 id="${d.id}-h" tabindex="-1">${esc(finHeadline(d, reid))}</h2><p>${esc(finSub(d, reid))}</p></div>
    </div>
    <div class="fin-kpis" role="list">${kpis.map(([k, v, unit, tip], i) => `<div class="fkpi" role="listitem" data-finkpi="${esc(tip)}"><div class="k">${esc(k)}${k.startsWith('Time saved') ? ' <span class="illus">illustrative</span>' : ''}</div><div class="v${i === 2 ? ' zero' : ''}"><span class="cnt" data-to="${v}">${fmt(v)}</span><span class="u">${unit}</span></div></div>`).join('')}</div>
    <div class="fin-cmp">
      <div class="fcmp bad"><div class="fcmp-h"><span class="tag">Without Sluice</span><b>Data leaks, or work stops</b></div>
        <div class="flow" aria-hidden="true"><span class="node">Employee</span><span class="arrow bad"><i></i></span><span class="node ext">External AI</span></div>
        <ul>${without.map(([c, t, x]) => `<li class="${c}"><b>${t}</b><span>${x}</span></li>`).join('')}</ul></div>
      <div class="fcmp good"><div class="fcmp-h"><span class="tag">With Sluice</span><b>Safe data goes out, work continues</b></div>
        <div class="flow" aria-hidden="true"><span class="node">Employee</span><span class="arrow"><i></i></span><span class="node gate">Sluice<small>swaps fakes in</small></span><span class="arrow"><i></i></span><span class="node ext">AI tool</span><span class="arrow back"><i></i></span><span class="node">Reply restored locally</span></div>
        <ul><li class="ok"><b>${d.substituted ? `${d.substituted} value${d.substituted === 1 ? '' : 's'} swapped for realistic fakes` : 'Checked before sending'}</b><span>The AI gets a usable request. The originals stay inside Ophira.</span></li><li class="ok"><b>The employee gets the answer</b><span>Real values are restored locally from the mapping vault.</span></li><li class="ok"><b>An audit record is written</b><span>Who, where, what kind of data and the decision. Never the content.</span></li></ul></div>
    </div>
    ${moments.length ? `<div class="fin-recap"><h3>What happened</h3><ol>${moments.map((mm, i) => `<li><button type="button" class="rm" data-jump="${mm.step}" data-src="${d.id}"><span class="rn" aria-hidden="true">${i + 1}</span><span class="rt"><b>${esc(mm.t)}</b><span>${esc(mm.d)}</span></span></button></li>`).join('')}</ol></div>` : ''}
    <div class="fin-audit"><div><span class="k">Audit record</span> <a class="mono" href="#/event/${esc(d.req)}">${esc(d.req)}</a> <span class="muted">opens in the Audit view</span></div>${d.vault ? `<div class="muted">Mapping vault <span class="mono">${esc(d.vault)}</span> stays inside Ophira, is never sent to the AI, and expires after 24 h.</div>` : ''}</div>
    <div class="fin-cta">${d.ctas.map(c => c.href ? `<a class="btn${c.pri ? ' pri' : ''}" href="${c.href}"${c.attr || ''}>${esc(c.t)}</a>` : `<button type="button" class="btn${c.pri ? ' pri' : ''}" ${c.attr || ''}>${esc(c.t)}</button>`).join('')}</div>
  </section>`;
}
function finaleMount(root) {
  if (!root) return;
  // tooltips on KPI tiles
  root.querySelectorAll('.fkpi[data-finkpi]').forEach(el => { const key = el.dataset.finkpi; if (!TIPS[key]) return; el.tabIndex = 0; if (!el.dataset.tipd) tipAttach(el, key); });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll('.cnt').forEach(el => {
    const to = +el.dataset.to; if (reduce || !to) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 900; el.textContent = '0';
    const tick = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(Math.round(to * e)); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  root.querySelectorAll('[data-jump]').forEach(b => { if (b.dataset.src !== 'finScn') { b.disabled = true; b.classList.add('static'); b.title = ''; } else b.onclick = () => finaleJump(b.dataset.src, +b.dataset.jump); });
  root.querySelectorAll('[data-fin-replay]').forEach(b => b.onclick = () => { SCN.i = -1; scnPlay(); window.scrollTo(0, 0); });
  root.querySelectorAll('[data-fin-try]').forEach(b => b.onclick = () => finaleTry(b.dataset.finTry));
}
function finaleJump(src, step) {
  if (src === 'finScn') { scnStop(); SCN.i = step; scnRender(true); window.scrollTo(0, 0); }
  else { const el = document.querySelector('#thread'); el?.scrollIntoView({ block: 'start' }); }
}
function finaleTry(kind) {
  const sc = SCEN[kind] || SCEN.text;
  const u = personas().find(x => x.dept === sc.persona); if (u) { S.persona = u.id; LS.set('persona', u.id); }
  S.dest = sc.dest; LS.set('dest', S.dest);
  C.text = sc.text; C.file = null; C.approval = null;
  location.hash = '#/compose';
  setTimeout(() => { const sel = $('#persona'); if (sel && u) { sel.value = u.id; } const ta = $('#msg'); if (ta) { ta.value = C.text; ta.dispatchEvent(new Event('input', { bubbles: true })); } const r = $(`input[name=dest][value=${sc.dest}]`); if (r) r.checked = true; rescan(); }, 350);
}
