/* ---------- Employee: send to AI ---------- */
const TEXT_SAMPLES = [
  ['ticket', 'Support ticket: draft a reply (safe substitutes)', 'Draft a polite reply to this customer.\n\nCustomer: Tamar Golan, ID 230478224, phone 052-555-0142, email tamar.golan@mail.example\nPolicy renewal date: 2027-03-14. Premium: 4,800 ILS. She is asking why the Project Kestrel re-rating raised her premium by 40% and wants a call back before 2026-12-20.'],
  ['clean', 'Blog idea (nothing sensitive)', 'Can you suggest a catchy title for a blog post about preparing your home for winter storms? Keep it under 60 characters.'],
  ['complaint', 'Customer complaint with card and ID', 'Please help me write a polite reply to this customer.\n\nCustomer: Tamar Golan, ID 230478224, phone 052-555-0142, tamar.golan@mail.example\nShe says her card 4111 1111 1111 1111 was charged twice for the Project Kestrel premium change and wants a refund to IL62 0108 0000 0009 9999 999.'],
  ['code', 'Code snippet with a cloud key', 'Why does this retry loop never succeed?\n\nAWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\ndef retry_payment(claim_id, attempts=3):\n    for i in range(attempts):\n        resp = client.post(f"/claims/{claim_id}/pay")\n        if resp.ok:\n            return resp.json()\n    raise PaymentError(claim_id)'],
  ['hr', 'Performance review notes', 'Rewrite these notes in a professional tone:\nOmer Katz, base salary 31,500 ILS, performance rating "Below". Recommend a disciplinary conversation and no bonus this cycle. Confidential.'],
  ['medical', 'Medical claim summary', 'Summarize this claim for the approval committee:\nPolicy holder ID 891358426. Diagnosis: Type 2 diabetes (E11.9) with hypertension. Prescription: metformin. Medical history shows a chronic condition since 2019.']
];
const FILE_SAMPLES = ['renewal_callbacks.csv', 'hr_compensation_review_Q4.csv', 'crm_renewals_export.csv', 'payment_service_config.txt', 'incident_notes_kestrel.md', 'claim_review_letter.docx', 'vendor_msa_draft.pdf', 'marketing_blog_draft.md'];
const C = S.compose;
function vCompose(m) {
  const u = me(), mgr = S.users[u.mgr];
  m.innerHTML = page({
    crumbs: [['Sluice', '#/overview'], ['Workspace'], ['Send to AI']], title: 'Send to AI',
    desc: 'Write or paste a request, or attach a file. Sluice checks it as you type and tells you whether it can go to the AI tool you picked.',
    acts: `<label class="sr" for="sample">Load a sample</label><select id="sample" class="inp" style="width:auto"><option value="">Load a sample…</option><optgroup label="Text">${TEXT_SAMPLES.map(s => `<option value="t:${s[0]}">${esc(s[1])}</option>`).join('')}</optgroup><optgroup label="Files">${FILE_SAMPLES.map(f => `<option value="f:${f}">${f}</option>`).join('')}</optgroup></select><button class="btn" id="clr">Clear</button>`,
    body: `<div class="cmp">
      <section class="pn" aria-labelledby="hMsg"><div class="pn-h"><h2 id="hMsg">Request</h2><span class="sub">From <b>${esc(u.name)}</b> · ${esc(u.title)} · ${esc(DEPT[u.dept])}</span></div>
        <div class="pn-b">
          <fieldset style="border:0;padding:0;margin:0 0 12px"><legend class="fld" style="font-size:12.5px;font-weight:600;margin-bottom:6px;padding:0">Destination</legend>
          <div class="dest">${DESTS.map(d => `<label><input type="radio" name="dest" value="${d.id}" ${S.dest === d.id ? 'checked' : ''}><b>${d.name}</b> <span class="tier">${TIERS[d.tier]}</span><small>${d.desc}</small></label>`).join('')}</div></fieldset>
          <label for="msg" class="fld" style="margin-bottom:6px"><span>Message</span></label>
          <div class="ed"><div class="hl" id="hl" aria-hidden="true"></div><textarea id="msg" spellcheck="false" aria-describedby="scanSt" placeholder="Type or paste what you want to ask the AI…"></textarea>
            <div class="ctool"><span id="scanSt" class="muted" aria-live="polite" style="font-size:12.5px"></span><div class="r"><span id="cc" class="muted mono"></span><button class="btn pri" id="send" disabled>Send</button></div></div></div>
          <div class="drop" id="drop">${ic('clip')}<span>Drop a file here or</span><label class="btn sm" for="file" tabindex="0" id="fileLbl">Choose file</label><input type="file" id="file" class="sr" accept=".txt,.csv,.md,.docx,.pdf,.json,.log,.py,.sql,.yaml" tabindex="-1"><span class="muted" style="font-size:12px">.txt .csv .md .docx .pdf up to 2 MB, read in your browser</span></div>
          <div id="fileBox"></div>
        </div></section>
    <section class="pn" aria-labelledby="hDec" id="decPn"><div class="pn-h"><h2 id="hDec">Gate decision</h2><span class="sub">Policy v${S.policy.version}</span></div><div id="dec" aria-live="polite"></div></section></div>
    <div id="prev"></div>
    <section class="pn" aria-labelledby="hTh"><div class="pn-h"><h2 id="hTh">Conversation</h2><span class="sub">Demo only: no AI model is called</span>${C.thread.length ? '<div class="r"><button class="btn sm" id="thClr">Clear history</button></div>' : ''}</div><div class="pn-b" id="thread"></div></section>
    <div id="finHost"></div>`
  });
  const ta = $('#msg'); ta.value = C.text;
  let tmr; ta.oninput = () => { C.text = ta.value; C.approval = null; clearTimeout(tmr); $('#scanSt').textContent = 'Scanning…'; tmr = setTimeout(rescan, 120); syncHL(); };
  ta.onscroll = () => { $('#hl').scrollTop = ta.scrollTop; };
  const ro = new ResizeObserver(() => { const h = $('#hl'); if (h) h.style.height = ta.offsetHeight + 'px'; }); ro.observe(ta); cleanup.push(() => ro.disconnect());
  $$('input[name=dest]').forEach(r => r.onchange = () => { S.dest = r.value; LS.set('dest', S.dest); C.approval = null; rescan(); });
  $('#sample').onchange = async e => { const v = e.target.value; e.target.value = ''; if (!v) return; C.approval = null; if (v[0] === 't') { C.text = TEXT_SAMPLES.find(s => s[0] === v.slice(2))[2]; C.file = null; ta.value = C.text; rescan(); } else { try { const r = await fetch('samples/' + v.slice(2)); if (!r.ok) throw new Error('HTTP ' + r.status); const b = await r.blob(); if (!C.text.trim() || TEXT_SAMPLES.some(x => x[2] === C.text)) { C.text = 'Summarize the key points of the attached file in five bullets.'; ta.value = C.text; } await attach(new File([b], v.slice(2))); } catch (err) { toast('Could not load the sample: ' + err.message); } } };
  $('#clr').onclick = () => { C.text = ''; C.file = null; C.approval = null; ta.value = ''; rescan(); ta.focus(); };
  const fi = $('#file'); fi.onchange = () => fi.files[0] && attach(fi.files[0]);
  $('#fileLbl').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } };
  const dz = $('#drop'); ['dragenter', 'dragover'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.remove('over'); }));
  dz.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) attach(f); });
  $('#send').onclick = () => doSend(false);
  if ($('#thClr')) $('#thClr').onclick = () => { C.thread = []; LS.set('thread', []); vCompose(m); };
  renderThread(); rescan(); focusMain();
}
function syncHL() { const ta = $('#msg'); if (!ta) return; $('#hl').innerHTML = highlight(ta.value, scan(ta.value)); $('#hl').scrollTop = ta.scrollTop; }
async function attach(file) {
  C.file = { name: file.name, size: file.size, status: 'reading' }; renderFile();
  try { const text = await fileText(file); C.file = { name: file.name, size: file.size, text, status: 'ok' }; }
  catch (err) { C.file = { name: file.name, size: file.size, status: 'err', err: err.message }; }
  C.approval = null; rescan();
}
function renderFile() {
  const b = $('#fileBox'); if (!b) return; const f = C.file; if (!f) { b.innerHTML = ''; return; }
  const ext = f.name.split('.').pop().toUpperCase();
  const head = `<div class="fchip"><span class="chip">${esc(ext)}</span><b>${esc(f.name)}</b><span class="mono">${(f.size / 1024).toFixed(1)} KB</span><div class="r"><button class="btn sm" id="rmFile" aria-label="Remove attachment ${esc(f.name)}">Remove</button></div></div>`;
  if (f.status === 'reading') b.innerHTML = head + `<div class="muted" style="padding:8px 2px;font-size:13px" role="status">Extracting text…</div>`;
  else if (f.status === 'err') b.innerHTML = head + `<div class="alert err" role="alert" style="margin:8px 0 0">${ic('warn')}<div><b>Couldn't read this file.</b> ${esc(f.err)}</div></div>`;
  else { const fs = scan(f.text); b.innerHTML = `<div class="pn" style="margin:10px 0 0">${head.replace('class="fchip"', 'class="fchip" style="margin:0;border:0;border-bottom:1px solid var(--bd2);border-radius:0"')}<pre class="filepv" tabindex="0" aria-label="Extracted text of ${esc(f.name)}">${highlight(f.text, fs)}</pre></div>`; }
  const rm = $('#rmFile'); if (rm) rm.onclick = () => { C.file = null; C.approval = null; rescan(); $('#msg').focus(); };
}
function current() {
  const u = me(), parts = [C.text, C.file?.status === 'ok' ? C.file.text : ''].filter(Boolean), text = parts.join('\n\n');
  const fs = scan(text), cnt = counts(fs), ev = evaluate(cnt, u.dept, S.dest, S.policy, true);
  return { u, text, fs, cnt, ev };
}
const PREV_TITLE = { substitute: 'Safe substitute preview', redact: 'Redacted version', approval: 'What the AI will see once approved', block: 'Masked preview (not sent)', allow: 'Prepared for sending' };
function outboundFor(text, fs, ev, forceMask) { return buildOutbound(text, fs, planFor(ev, forceMask || ev.action === 'block')); }
function approverOf(u, ev) { return ev.per.some(p => !p.below && p.det === 'bulk_pii') ? APPROVERS.dpo : (S.users[u.mgr] ? { id: u.mgr, name: S.users[u.mgr].name, title: S.users[u.mgr].title } : APPROVERS.dpo); }
function rescan() {
  if (!$('#dec')) return; syncHL(); renderFile();
  const { u, text, fs, cnt, ev } = current(), ta = $('#msg'), d = $('#dec'), btn = $('#send'), pv = $('#prev');
  $('#cc').textContent = fmt(text.length) + ' chars';
  if (!text.trim()) {
    $('#scanSt').textContent = 'Waiting for input'; pv.innerHTML = '';
    d.innerHTML = `<div class="empty">${ic('inbox')}<h3>Nothing to check yet</h3><p>Type a request, paste text, or attach a file. You can also load a sample from the top of the page.</p></div>`;
    btn.disabled = true; btn.textContent = 'Send'; return;
  }
  const n = fs.length; $('#scanSt').textContent = n ? `${n} finding${n > 1 ? 's' : ''} · ${ANAME[ev.action]}` : 'No sensitive data found';
  const active = ev.per.filter(p => !p.below);
  const col = { allow: 'var(--ok)', substitute: 'var(--ac)', redact: '#9A5B00', approval: 'var(--ap)', block: 'var(--bl)' }[ev.action];
  const alt = DESTS.map(x => [x, evaluate(cnt, u.dept, x.id, S.policy)]);
  const ob = outboundFor(text, fs, ev), hasPrev = ob.entries.length > 0;
  let actHTML = '';
  if (ev.action === 'approval') {
    const ap = C.approval, approver = approverOf(u, ev);
    if (!ap) actHTML = `<div class="pn-b" style="border-bottom:1px solid var(--bd2)"><label class="fld"><span>Business justification</span><textarea class="inp" id="just" rows="3" aria-describedby="justH" placeholder="Why do you need to send this, and what will the AI do with it?"></textarea><small id="justH">Goes to ${esc(approver.name)}, ${esc(approver.title)}. At least 15 characters.</small></label><button class="btn pri" id="reqAp">Request approval</button></div>`;
    else if (ap.status === 'pending') actHTML = `<div class="pn-b" style="border-bottom:1px solid var(--bd2)"><span class="st pn"><i></i>Waiting for ${esc(approver.name)}</span><p class="muted" style="margin:6px 0 0;font-size:12.5px">Reviewable in the <a href="#/approvals">approver inbox</a>. Demo: if nobody responds, it approves itself in a few seconds.</p></div>`;
    else if (ap.status === 'denied') actHTML = `<div class="pn-b" style="border-bottom:1px solid var(--bd2)"><span class="st bl"><i></i>Denied by ${esc(ap.by)}</span><p style="margin:6px 0 0;font-size:13px">${esc(ap.note || '')}</p></div>`;
    else actHTML = `<div class="pn-b" style="border-bottom:1px solid var(--bd2)"><span class="st ok"><i></i>Approved by ${esc(ap.by || approver.name)}</span> <span class="mono muted">${esc(ap.ref || '')}</span></div>`;
  }
  d.innerHTML = `<div class="dec"><div class="dec-top"><span class="dec-act" style="color:${col}">${ANAME[ev.action]}</span>${lBadge(ev.label)}<span class="tier">to ${DEST[S.dest].name}</span></div>
    <p class="dec-reason">${esc(summaryReason(ev, S.dest))}</p>
    <div class="meter"><span>Risk score</span><div class="m" role="img" aria-label="Risk score ${ev.score} of 100"><i style="width:${ev.score}%;background:${col}"></i></div><b>${ev.score}</b><span>/ 100</span></div>
    ${ev.action === 'substitute' ? `<div class="subnote"><b>${ob.subCount}</b> value${ob.subCount === 1 ? '' : 's'} swapped for realistic fakes. <a href="#prev-h" id="toPrev">See what the AI will see</a>. ${ob.maskCount ? `${ob.maskCount} removed.` : ''}<br><button class="btn sm" id="sendMask" style="margin-top:8px">Send masked instead</button></div>` : ''}</div>
    ${actHTML}
    ${active.length ? `<div class="tw" tabindex="0" role="region" aria-label="Findings, scrollable"><table class="t cards"><caption class="sr">Findings and the rule applied to each</caption><thead><tr><th scope="col">Finding</th><th scope="col" class="num">Count</th><th scope="col">Label</th><th scope="col">Rule</th><th scope="col">Action</th></tr></thead><tbody>
      ${active.map(p => `<tr><td>${esc(DET[p.det].name)}</td><td class="num">${p.n}</td><td>${lBadge(p.label)}</td><td class="nw">${p.rule ? `<a href="#/rules" class="mono">${p.rule}</a>` : '<span class="muted">Default</span>'}</td><td>${dBadge(p.action)}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <div class="pn-b"><h3 style="font-size:13px;margin:0 0 6px">Where could this go?</h3>
      <div class="tw"><table class="t"><caption class="sr">Decision for each destination</caption><thead><tr><th scope="col">Destination</th><th scope="col">Decision</th><th scope="col"><span class="sr">Switch</span></th></tr></thead><tbody>${alt.map(([x, e]) => `<tr><td>${x.name} <span class="tier">${TIERS[x.tier]}</span></td><td>${dBadge(e.action)}</td><td class="num">${x.id === S.dest ? '<span class="muted" style="font-size:12px">Selected</span>' : `<button class="btn sm sw" data-d="${x.id}" aria-label="Switch to ${x.name}">Switch</button>`}</td></tr>`).join('')}</tbody></table></div></div>`;
  // full-width preview: original vs what the AI will see, with mapping table
  if (hasPrev) {
    const subs = ob.entries.filter(e => e.mode === 'sub'), masks = ob.entries.filter(e => e.mode === 'mask');
    pv.innerHTML = `<section class="pn" aria-labelledby="prev-h"><div class="pn-h"><h2 id="prev-h" tabindex="-1">${PREV_TITLE[ev.action]}</h2>
      <span class="sub">${subs.length ? `${subs.length} substituted` : ''}${subs.length && masks.length ? ' · ' : ''}${masks.length ? `${masks.length} masked` : ''}</span>
      <div class="r"><span class="st ${ob.leaks.length ? 'bl' : 'ok'}"><i></i>${ob.leaks.length ? 'Leak check failed' : 'Leak check passed'}</span><button class="btn sm" id="cpRed">Copy outbound text</button>${ev.action === 'block' ? '<button class="btn sm" id="useRed">Use masked text</button>' : ''}</div></div>
      <div class="pn-b"><div class="sbs"><div><h3 class="sbh">Your message <span class="muted">stays with you</span></h3><pre class="redpv" tabindex="0" aria-label="Your original message with findings highlighted">${ob.origHtml}</pre></div>
      <div><h3 class="sbh">${ev.action === 'block' ? 'Masked version' : 'What the AI will see'} <span class="muted">${ev.action === 'block' ? 'not sent' : 'sent to ' + esc(DEST[S.dest].name)}</span></h3><pre class="redpv" tabindex="0" aria-label="The outbound text">${ob.html}</pre></div></div>
      <p class="muted" style="font-size:12.5px;margin:10px 0 0">${ob.leaks.length ? 'Some original values still appear in the outbound text.' : `None of the ${ob.entries.length} original value${ob.entries.length === 1 ? '' : 's'} appear in the outbound text.`}${ob.swept ? ` ${ob.swept} repeat${ob.swept === 1 ? '' : 's'} caught by the consistency sweep.` : ''} The same value always maps to the same substitute, so the AI's answer stays coherent.</p></div>
      <div class="tw" tabindex="0" role="region" aria-label="Substitution mapping, scrollable"><table class="t cards"><caption class="sr">Mapping between original values and what the AI will see</caption><thead><tr><th scope="col">Finding</th><th scope="col">Original (masked)</th><th scope="col">${ev.action === 'block' ? 'Replacement' : 'What the AI sees'}</th><th scope="col">Method</th><th scope="col" class="num">Uses</th><th scope="col">Reversible</th></tr></thead><tbody>
      ${ob.entries.map(e => `<tr><td>${esc(DET[e.det].name)}</td><td class="mono">${esc(maskDisp(e.orig))}</td><td class="mono"><span class="${e.mode === 'sub' ? 'subv' : 'tkn'}">${esc(e.sub)}</span></td><td>${e.mode === 'mask' ? 'Masked' : DET[e.det].sub === 1 ? 'Format-preserving fake' : 'Generalized'}</td><td class="num">${e.n}</td><td>${e.mode === 'sub' && e.rev ? '<span class="st ok"><i></i>Yes, locally</span>' : '<span class="muted">No</span>'}</td></tr>`).join('')}</tbody></table></div></section>`;
  } else pv.innerHTML = '';
  btn.disabled = ev.action === 'block' || (ev.action === 'approval' && C.approval?.status !== 'approved');
  btn.textContent = { allow: 'Send', substitute: 'Send with safe substitutes', redact: 'Send redacted', approval: C.approval?.status === 'approved' ? 'Send (approved)' : 'Needs approval', block: 'Blocked' }[ev.action];
  $$('.sw', d).forEach(b => b.onclick = () => { S.dest = b.dataset.d; LS.set('dest', S.dest); $(`input[name=dest][value=${S.dest}]`).checked = true; C.approval = null; rescan(); $(`input[name=dest][value=${S.dest}]`).focus(); });
  if ($('#toPrev')) $('#toPrev').onclick = e => { e.preventDefault(); const h = $('#prev-h'); h.scrollIntoView({ block: 'start' }); h.focus(); };
  if ($('#sendMask')) $('#sendMask').onclick = () => doSend(true);
  if ($('#cpRed')) $('#cpRed').onclick = async () => { try { await navigator.clipboard.writeText(ob.text); toast('Outbound text copied'); } catch { toast('Copy is blocked in this browser'); } };
  if ($('#useRed')) $('#useRed').onclick = () => { C.text = ob.text; C.file = null; C.approval = null; ta.value = C.text; rescan(); ta.focus(); toast('Editor now holds the masked text'); };
  if ($('#reqAp')) $('#reqAp').onclick = () => {
    const j = $('#just'); if (j.value.trim().length < 15) { j.setAttribute('aria-invalid', 'true'); $('#justH').textContent = 'Please write at least 15 characters explaining the business need.'; $('#justH').style.color = 'var(--bl)'; j.focus(); return; }
    C.approval = aprCreate({ u, ev, cnt, text, just: j.value.trim(), approver: approverOf(u, ev) }); rescan(); $('#send').focus();
    const item = C.approval; setTimeout(() => { if (item.status === 'pending') aprDecide(item, 'approved', 'Auto-approval (demo)', 'Approved automatically for the demo.'); }, 6000);
  };
}
function doSend(masked) {
  const { u, text, fs, cnt, ev } = current(); if (!text.trim() || ev.action === 'block') return;
  const ob = outboundFor(text, fs, ev, masked), idx = Date.now(), act = masked && ev.action === 'substitute' ? 'redact' : ev.action;
  const vault = !masked && ob.revs.length ? vaultSave(ob.revs) : null, reply = !masked && ob.subCount ? aiReply(ob) : null;
  const rescued = ev.action === 'substitute' && !masked && ['block', 'approval'].includes(evaluate(cnt, u.dept, S.dest, LEGACY_POLICY).action);
  const l = { req: 'rq_' + (idx >>> 0).toString(16).slice(-8), t: new Date().toISOString(), user: u, dest: S.dest, cnt, chars: text.length, ftype: C.file?.status === 'ok' ? C.file.name.split('.').pop() : '', lat: 18 + Math.round(Math.random() * 30), subVals: !masked ? ob.subCount : 0, rescued, vault: vault ? { id: vault.id, ttl_h: 24, entries: ob.revs.length } : null,
    ev: { action: act, label: ev.label, score: ev.score, rule: ev.rule, per: ev.per.map(p => ({ det: p.det, n: p.n, label: p.label, action: p.action, rule: p.rule, src: p.src, below: p.below })) }, outcome: act === 'redact' ? 'Sent redacted' : act === 'substitute' ? 'Sent substituted' : act === 'approval' ? 'Approved' : 'Sent', pv: S.policy.version, approval: C.approval?.ref || null };
  S.live.push(l); if (S.live.length > 50) S.live.shift(); LS.set('live', S.live); S.events.push(liveToEvent(l));
  C.thread.push({ req: l.req, who: u.name, dest: DEST[S.dest].name, action: act, text: ob.text.slice(0, 1500), file: C.file?.name || null, t: l.t, subs: ob.subCount, subList: ob.revs.map(r => r.sub), vault: vault?.id || null, exp: vault?.exp || null, reply });
  if (C.thread.length > 20) C.thread.shift(); LS.set('thread', C.thread);
  C.text = ''; C.file = null; C.approval = null; $('#msg').value = ''; rescan(); renderThread();
  toast(`Sent to ${DEST[S.dest].name}${vault ? ' with safe substitutes' : ''}. Logged as ${l.req}`);
}
C.reid = C.reid || {};
function hiList(text, list) { list = (list || []).filter(Boolean).sort((a, b) => b.length - a.length); if (!list.length) return esc(text); const re = new RegExp('(?<![A-Za-z0-9])(' + list.map(reEsc).join('|') + ')(?![A-Za-z0-9])', 'g'); let out = '', pos = 0, m; while ((m = re.exec(text))) { out += esc(text.slice(pos, m.index)) + `<mark class="sb">${esc(m[0])}</mark>`; pos = m.index + m[0].length; } return out + esc(text.slice(pos)); }
function renderThread() {
  const t = $('#thread'); if (!t) return;
  if (!C.thread.length) { t.innerHTML = `<p class="muted" style="margin:0;font-size:13px">Messages you send appear here. Each one is written to the audit log, so you can follow it on the <a href="#/audit">Audit log</a> page.</p>`; return; }
  t.innerHTML = `<div class="thread">${C.thread.slice().reverse().map(x => {
    const v = x.vault ? vaultGet(x.vault) : null, rid = C.reid[x.req] && v ? reidentify(x.reply, v.revs) : null;
    return `<div class="msg"><div class="mh"><b style="color:var(--tx)">${esc(x.who)}</b><span>to ${esc(x.dest)}</span>${dBadge(x.action)}<span>${tStr(new Date(x.t))}</span>${x.file ? `<span class="chip">${esc(x.file)}</span>` : ''}</div><pre>${hiList(x.text, x.subList)}</pre></div>
    <div class="msg sys"><div class="mh"><b style="color:var(--tx)">${esc(x.dest)}</b><span>Simulated reply, no AI model is called</span><a class="mono" href="#/event/${x.req}">${x.req}</a></div>
    ${x.reply ? `<div class="sbs"><div><h3 class="sbh">As the AI wrote it <span class="muted">only fakes</span></h3><pre class="redpv" aria-label="AI reply containing substitutes">${hiList(x.reply, x.subList)}</pre></div>
      <div><h3 class="sbh">What you see <span class="muted">${rid ? 're-identified locally' : 'not yet re-identified'}</span></h3>${rid ? `<pre class="redpv" aria-label="Re-identified reply">${rid.html}</pre>` : `<div class="reid-box">${v ? `<button class="btn pri" data-rid="${x.req}">Re-identify locally</button><p class="muted" style="font-size:12.5px;margin:8px 0 0">Swaps the real values back into this reply, for you only.</p>` : '<p class="muted" style="font-size:13px;margin:0">The mapping vault has expired or was cleared, so the substitutes can no longer be switched back. This is by design.</p>'}</div>`}</div></div>
      <p class="muted" style="font-size:12.5px;margin:8px 0 0">${rid ? `${rid.n} value${rid.n === 1 ? '' : 's'} restored. ` : ''}Mapping vault <span class="mono">${esc(x.vault)}</span> stays inside Ophira's network, is never sent to ${esc(x.dest)}, and expires ${x.exp ? tStr(new Date(x.exp)) : 'after 24 h'} (24 h).</p>` : `<p style="margin:0;font-size:13.5px">Received. In a real deployment the model's answer would appear here.</p>`}</div>`;
  }).join('')}</div>`;
  $$('[data-rid]', t).forEach(b => b.onclick = () => { C.reid[b.dataset.rid] = true; renderThread(); const f = $('#finCmp-h'); if (f) { f.focus({ preventScroll: true }); f.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } else $(`[aria-label="Re-identified reply"]`)?.focus(); });
  renderComposeFinale();
}
function renderComposeFinale() {
  const host = $('#finHost'); if (!host) return;
  const x = C.thread[C.thread.length - 1];
  if (!x) { host.innerHTML = ''; return; }
  const l = S.live.find(v => v.req === x.req), cnt = l ? l.cnt : {};
  const detected = Object.entries(cnt).filter(([k]) => !['code', 'bulk_pii'].includes(k)).reduce((a, [, n]) => a + n, 0);
  const reid = !!(x.reply && C.reid[x.req] && x.vault && vaultGet(x.vault));
  const destName = x.dest;
  host.innerHTML = finaleHTML({ id: 'finCmp', context: 'Send to AI · ' + destName, action: x.action, reidentified: reid || !x.reply, detected, substituted: x.subs || 0, latency: l ? l.lat : finLatency(x.req), dest: (DESTS.find(d => d.name === destName) || {}).id, req: x.req, vault: x.vault,
    moments: [
      { step: 0, t: 'Request checked', d: `${detected} sensitive value${detected === 1 ? '' : 's'} found.` },
      { step: 0, t: 'Policy decision', d: `${ANAME[x.action] || x.action} for ${destName}.` },
      { step: 0, t: x.subs ? 'Safe substitutes sent' : 'Message sent', d: x.subs ? `${x.subs} value${x.subs === 1 ? '' : 's'} swapped for realistic fakes.` : 'Sent as the policy allowed.' },
      { step: 0, t: 'Audit record written', d: 'Logged as ' + x.req + '.' }],
    ctas: [{ t: 'Watch the text scenario', href: '#/scenario/text', pri: true }, { t: 'Watch the code scenario', href: '#/scenario/code' }, { t: 'Open audit record', href: '#/event/' + x.req }] });
  finaleMount($('#finCmp'));
}
