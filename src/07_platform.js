/* ---------- pipeline ---------- */
function vPipeline(m) {
  const ev = S.events.filter(e => e.i >= 0), perDay = Math.round(ev.length / 30), lat = ev.map(e => e.lat), fin = ev.reduce((a, e) => a + Object.keys(e.cnt).length, 0) / ev.length;
  const box = (x, y, w, t1, t2, t3, ac, h = 64) => `<g class="box${ac ? ' ac' : ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/><text class="t1" x="${x + 10}" y="${y + 20}">${t1}</text><text class="t2" x="${x + 10}" y="${y + 38}">${t2}</text>${t3 ? `<text class="t2" x="${x + 10}" y="${y + 54}">${t3}</text>` : ''}</g>`;
  const ar = (x1, y1, x2, y2) => `<path class="ln" d="M${x1} ${y1} L${x2} ${y2}" marker-end="url(#ah)"/>`;
  const svg = `<svg class="arch" viewBox="0 0 1040 440" role="img" aria-labelledby="archT archD"><title id="archT">Sluice architecture</title><desc id="archD">Requests flow from the gateway to the classifier and policy engine, which uses identity context from the identity provider and HR system. A substitution service swaps sensitive values for fakes and keeps the mapping in an in-network vault. The decision returns to the user and is published to an event stream, landed in an append-only audit store, transformed into analytics models, checked for data quality and shown on the dashboard.</desc>
    <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7B838F"/></marker></defs>
    <rect class="grp" x="10" y="20" width="762" height="212" rx="2"/><text class="gt" x="22" y="40">Real-time path · inline, p95 &lt; 100 ms</text>
    <rect class="grp" x="786" y="20" width="244" height="212" rx="2"/><text class="gt" x="798" y="40">Identity context</text>
    <rect class="grp" x="10" y="252" width="1020" height="170" rx="2"/><text class="gt" x="1018" y="272" text-anchor="end">Audit and analytics path · asynchronous</text>
    ${box(24, 60, 130, 'Gateway', 'Extension + API proxy', `${fmt(perDay)} requests / day`)}
    ${box(176, 60, 130, 'Classifier', `${DETECTORS.length} detectors`, `${fin.toFixed(2)} findings / req`)}
    ${box(328, 60, 130, 'Policy engine', `v${S.policy.version} · ${S.policy.rules.length} rules`, 'first match wins', true)}
    ${box(480, 60, 130, 'Substitution', 'Pseudonymizer', 'consistent fakes', true)}
    ${box(632, 60, 130, 'Decision', 'allow · substitute', 'redact · approval · block')}
    ${box(794, 60, 112, 'IdP', 'SSO session, groups', 'SCIM sync 15 min')}
    ${box(912, 60, 112, 'HR system', 'department, title,', 'manager chain')}
    ${box(480, 164, 130, 'Mapping vault', 'in-network · 24 h TTL', 'AES-256, per request', false, 56)}
    ${box(24, 312, 160, 'Event stream', 'gate.decisions.v3', 'keyed by request_id')}
    ${box(214, 312, 190, 'Audit store', 'Parquet, append-only (WORM)', 'dt / hour partitions · 7 yrs')}
    ${box(434, 312, 190, 'Transform (dbt)', 'stg → fct_gate_decisions', 'fct_substitutions · hourly')}
    ${box(654, 312, 170, 'Data quality', '10 checks per run', 'freshness, schema, volume')}
    ${box(854, 312, 160, 'Consumers', 'Governance dashboard', 'SIEM export · auditors', true)}
    ${ar(154, 92, 174, 92)}${ar(306, 92, 326, 92)}${ar(458, 92, 478, 92)}${ar(610, 92, 630, 92)}
    <path class="ln" d="M850 124 V140 H393 V126" marker-end="url(#ah)"/><path class="ln" d="M968 124 V140 H850"/>
    <text class="t2" x="650" y="156">identity context: dept, groups, manager</text>
    ${ar(545, 124, 545, 162)}<text class="t2" x="556" y="150">swap map</text>
    <path class="ln" d="M697 124 V246 H104 V310" marker-end="url(#ah)"/><text class="t2" x="120" y="241">decision event (no content, SHA-256 only)</text>
    ${ar(184, 344, 212, 344)}${ar(404, 344, 432, 344)}${ar(624, 344, 652, 344)}${ar(824, 344, 852, 344)}
  </svg>`;
  const contract = [['request_id', 'string', 'Unique ID, key for the stream and dedup', 'No'], ['event_time', 'timestamp (UTC)', 'When the gateway received the request', 'No'], ['actor.user_id', 'string', 'Pseudonymous employee ID from the IdP', 'Pseudonymous'], ['actor.department', 'string', 'From the HR system at decision time', 'No'], ['destination.id / tier', 'string', 'AI destination and its trust tier', 'No'], ['payload.sha256', 'string', 'Fingerprint of the content. Content is never stored.', 'No'], ['classification.findings', 'map<string,int>', 'Detector ID to count', 'No'], ['classification.label', 'enum', 'Public · Internal · Confidential · Restricted', 'No'], ['decision.action / rule', 'enum / string', 'Outcome and the rule that decided it', 'No'], ['decision.policy_version', 'int', 'Policy version in force', 'No'], ['substitution.values_replaced', 'int', 'How many values were swapped for fakes', 'No'], ['substitution.vault_ref', 'string', 'Handle of the in-network mapping vault. The mapping itself never enters the audit store.', 'No'], ['gate_latency_ms', 'int', 'End-to-end time added by the gate', 'No']];
  const dq = [['Freshness: newest event under 15 min old', 'stg_gate_events', 'ok', 'Lag 3 min'], ['Schema matches contract v3', 'stg_gate_events', 'ok', '0 drift'], ['request_id unique', 'fct_gate_decisions', 'ok', '0 duplicates'], ['No payload text in any column', 'fct_gate_decisions', 'ok', '0 rows'], ['policy_version not null', 'fct_gate_decisions', 'ok', '0 nulls'], ['Daily volume within 3σ of 14-day mean', 'agg_daily_by_dept', 'ok', `${fmt(perDay)} / day`], ['Every user_id resolves to an identity', 'dim_identity', 'ok', '122 of 122'], ['Late-arriving events under 1%', 'stg_gate_events', 'wa', '0.6% late'], ['Vault mappings destroyed after 24 h', 'vault_ledger', 'ok', '0 overdue'], ['Decision counts reconcile stream to table', 'fct_gate_decisions', 'ok', 'Exact match']];
  m.innerHTML = page({
    crumbs: [['Sluice', '#/overview'], ['Platform'], ['Data pipeline']], title: 'Data pipeline',
    desc: 'How a request becomes an audit record and a dashboard number. The real-time path must be fast, and the audit path must be complete and provable.',
    acts: '<a class="btn" href="#/audit">Open audit log</a>',
    body: `<div class="kpis" role="list">${[['Requests / day', fmt(perDay), '30-day average'], ['Gate latency p50', q(lat, .5) + ' ms', `p95 ${q(lat, .95)} ms`], ['Audit completeness', '100%', 'stream = table'], ['Freshness', '3 min', 'SLO 15 min'], ['Retention', '7 years', 'append-only storage'], ['Mapping vault TTL', '24 h', 'in-network, then destroyed']].map(([k, v, d]) => `<div class="kpi" role="listitem"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join('')}</div>
    <section class="pn" aria-labelledby="hp1"><div class="pn-h"><h2 id="hp1">Architecture</h2><span class="sub">Simulated in this demo. The browser plays every component.</span></div><div class="tw" tabindex="0" role="region" aria-label="Architecture diagram, scrollable"><div class="pn-b" style="min-width:820px">${svg}</div></div></section>
    <div class="grid g2"><section class="pn" aria-labelledby="hp2"><div class="pn-h"><h2 id="hp2">Audit event contract v3</h2></div><div class="tw" tabindex="0" role="region" aria-label="Audit event contract, scrollable"><table class="t"><thead><tr><th scope="col">Field</th><th scope="col">Type</th><th scope="col">Description</th><th scope="col">Personal data</th></tr></thead><tbody>${contract.map(r => `<tr><td class="mono nw">${esc(r[0])}</td><td class="mono nw">${esc(r[1])}</td><td class="desc">${esc(r[2])}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table></div></section>
    <section class="pn" aria-labelledby="hp3"><div class="pn-h"><h2 id="hp3">Data quality checks</h2><span class="sub">Last run ${tStr(new Date(S.data.generated))}</span></div><div class="tw" tabindex="0" role="region" aria-label="Data quality checks, scrollable"><table class="t"><thead><tr><th scope="col">Check</th><th scope="col">Model</th><th scope="col">Status</th><th scope="col">Result</th></tr></thead><tbody>${dq.map(r => `<tr><td class="wrap">${r[0]}</td><td class="mono nw">${r[1]}</td><td class="nw"><span class="st ${r[2]}"><i></i>${r[2] === 'ok' ? 'Passed' : 'Warning'}</span></td><td class="nw">${r[3]}</td></tr>`).join('')}</tbody></table></div></section></div>`
  });
  focusMain();
}

/* ---------- about ---------- */
function vAbout(m) {
  m.innerHTML = page({
    crumbs: [['Sluice', '#/overview'], ['Help'], ['About this demo']], title: 'About Sluice',
    desc: 'A plain-English explanation for anyone, technical or not.',
    acts: '<button class="btn" id="showW">Show the intro again</button><a class="btn pri" href="#/compose">Try it</a>',
    body: `<div class="about">
      <div class="alert info">${ic('about')}<div>This is a portfolio prototype by <b>Idan Azarya</b>. <b>Ophira Mutual Insurance is a fictional company</b> and every name, ID number, card number and event is synthetic. No AI model is called and nothing you type leaves your browser.</div></div>
      <section class="hero" aria-labelledby="heroA"><div class="hero-t"><span class="hero-k">Live scenario · split screen</span><h2 id="heroA">Watch a 60-second scenario</h2><p>Two guided walkthroughs, text and code upload, play like a short video. They show the employee's view next to the gate pipeline, from interception to the audit record.</p></div><div class="hero-a"><a class="btn pri" href="#/scenario/text">Play scenario A · Text</a><a class="btn" href="#/scenario/code">Play scenario B · Code upload</a><button type="button" class="btn" data-demo>Watch the demo video</button></div></section>
      <h2>The problem</h2><p>Employees want to use AI assistants to write, summarize and analyse. That is useful, but it creates a new way for sensitive data to leak. Someone pastes a customer list into a free chatbot to "clean it up", or shares a config file that still holds a password. Once that data reaches a public tool, the company can't take it back, and it may be breaking privacy law or contracts.</p>
      <p>Blocking AI entirely doesn't work: people find a way around it. The better answer is a gate that lets safe work through and stops only what is risky.</p>
      <h2>How Sluice works</h2>
      <ol class="steps"><li><b>Catch.</b> When an employee sends something to an AI tool, the gate sees it first.</li><li><b>Recognize.</b> It looks for sensitive details: ID and card numbers, bank accounts, passwords, medical or salary information, code, contracts, secret project names.</li><li><b>Decide.</b> It checks the company's rules, which depend on who is sending and which AI tool they picked. Then it allows, swaps the details for realistic fakes, masks them, asks a manager, or stops it.</li><li><b>Record.</b> Every decision is logged, without storing the content itself, so security and auditors can see what happened and prove it.</li></ol>
      <h2>Safe substitutes: protect the company and still help the employee</h2><p>Saying "no" often just pushes people to a public tool anyway. So when policy allows it, Sluice offers a working alternative: it replaces the sensitive details with realistic fake ones. A real ID number becomes a different, valid-looking ID number. A real name becomes another name. A salary becomes a similar amount. The AI works on the fake version and gives a useful answer.</p>
      <p>The gateway remembers which fake stands for which real value, in a private mapping that never leaves the company and is destroyed after 24 hours. When the AI's answer comes back, the gateway swaps the real values back in, for that employee only. The AI provider never sees a real value, and the employee gets a finished draft.</p>
      <h2>Why "who you are" matters</h2><p>The same content can be fine for one person and risky for another. HR may use the company's private AI for HR work. A salesperson pasting the same salary file into a free public tool is stopped. This is identity and access management (IAM) applied to data: decisions are based on the person's department and role, taken from the company's identity systems.</p>
      <h2>What this project shows about the builder</h2><ul>
        <li><b>Policy-driven data classification.</b> Validated detectors (check digits, Luhn, mod-97), a label taxonomy, and rules that security staff can edit, test and replay against history before publishing.</li>
        <li><b>Privacy engineering.</b> Format-preserving synthetic pseudonyms that pass the same validation as real data, consistent mapping inside a request, an expiring in-network vault and a leak check on every outbound payload.</li>
        <li><b>Data pipeline design.</b> Gateway to classifier to policy engine to event stream to append-only audit store to analytics models, with a data contract and quality checks.</li>
        <li><b>Audit analytics.</b> A governance dashboard, a searchable audit log, record-level lineage and CSV evidence exports.</li>
        <li><b>Identity-aware access decisions.</b> Department, role and manager chain from the identity provider drive the decision and the approval route.</li></ul>
      <h2>What is real and what is simulated</h2><p>The detectors, policy engine, safe substitutes (with local re-identification), redaction, file reading (.txt, .csv, .md, simple .docx and .pdf), replay and exports really run, in your browser. The 30 days of history (${fmt(S.events.filter(e => e.i >= 0).length || 6400)} requests from 122 fictional employees) are generated by a script. The approval flow approves itself after a few seconds. No message is sent to any AI model.</p>
      <h2>Contact</h2><p>Built by Idan Azarya, data engineer focused on infrastructure and identity governance. <a href="https://www.linkedin.com/in/idan-azarya/" target="_blank" rel="noopener">LinkedIn profile<span class="sr"> (opens in a new tab)</span></a>.</p>
    </div>`
  });
  $('#showW').onclick = openWelcome; focusMain();
}

/* ---------- phone: tables become cards (labels from column headers) ---------- */
function cardify() {
  $$('#main table.t:not(.hm)').forEach(t => {
    if (t.closest('.tvtbl') || !t.tHead) return; t.classList.add('cards');
    const hs = [...t.tHead.rows[0].cells].map(h => { if (h.dataset.label !== undefined) return h.dataset.label; const sr = h.querySelector('.sr'); return sr && sr.textContent.trim() === h.textContent.trim() ? '' : h.textContent.trim(); });
    [...t.tBodies].forEach(tb => [...tb.rows].forEach(tr => [...tr.cells].forEach((c, i) => { if (c.dataset.label === undefined) c.dataset.label = hs[i] ?? ''; })));
  });
}
function focusScroll() { $$('#main pre, #main .redpv').forEach(e => { if (!e.hasAttribute('tabindex') && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) e.tabIndex = 0; }); }
/* ---------- boot ---------- */
function boot2() { renderPersona(); route(); }
(async function boot() {
  renderNav();
  $('#menuBtn').onclick = () => setNav(!document.body.classList.contains('navopen'));
  $('#scrim').onclick = () => { setNav(false); $('#menuBtn').focus(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('navopen')) { setNav(false); $('#menuBtn').focus(); } });
  $('#gsearch').onsubmit = e => { e.preventDefault(); S.f.q = $('#gq').value; S.a.page = 0; if (location.hash === '#/audit') route(); else location.hash = '#/audit'; };
  window.addEventListener('hashchange', route);
  tipInit(); new MutationObserver(() => { cardify(); tipify(); focusScroll(); }).observe($('#main'), { childList: true, subtree: true });
  document.body.classList.toggle('compact', !!S.prefs?.compact);
  document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.querySelector('dialog[open]')) { e.preventDefault(); $('#gq').focus(); } });
  route();
  await loadData(); boot2();
  if (!LS.get('welcomed', false)) openWelcome();
})();
