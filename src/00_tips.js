/* ---------- explanatory tooltips (hover, keyboard focus, tap) ---------- */
const TIPS = {
  /* page headings */
  'Sensitive items detected': 'How many sensitive values Sluice found in this request, such as ID numbers, cards, secrets or customer emails.',
  'Items substituted': 'How many of those values were swapped for realistic fakes before the request went to the AI.',
  'Sensitive items that left the company': 'How many real sensitive values were included in what the AI received. After substitution or masking this is zero, confirmed by the leak check.',
  'Added latency': 'The time the gate adds to the request for scanning, deciding and substituting, in milliseconds. A simulated figure for this demo.',
  'Time saved vs. manual approval': 'Illustrative only: an assumed 25 minutes for a person to review and approve a request by hand, compared with an instant automated decision.',
  'Outcome': 'A summary of how this request ended: what was protected, what the AI saw, and where the record is.',
  'Live scenario': 'A guided walkthrough that plays like a short video. The left side is the employee, the right side is the gate pipeline, and both move through the same step at the same time.',
  'Employee view': 'What the employee sees in the AI chat or upload: the message, the alert, the offer to replace sensitive values, and the reply.',
  'Behind the scenes': 'The gate pipeline running in sync with the employee view. Each step shows what it found or decided and how long it took, in milliseconds.',
  'Watch a 60-second scenario': 'Opens the guided walkthrough. It plays by itself, and you can pause, step through it or replay it.',
  'Detector matches': 'Each sensitive value a detector found, partly masked, and the check that confirmed it, such as a check digit or Luhn.',
  'Policy lookup': 'For each finding, the rule that matched for this person and destination, and the action it asks for.',
  'Mapping vault entries': 'The original-to-substitute pairs written to the in-company mapping vault, which is used later to restore real values for the employee.',
  'Governance overview': 'The state of AI data use across the company over the last 30 days. Every figure is calculated from the audit events below and follows the filters you set.',
  'Send to AI': 'Try the gate as a real employee. Pick who you are and where the message is going, and Sluice shows what the policy would do before anything is sent.',
  'Approvals': 'Requests held for a human decision. Each approver sees only the requests routed to their queue.',
  'Audit log': 'One record for every request that passed through the gate. It stores who, where, what kind of data and what was decided, never the message itself.',
  'Request rq': 'The full audit record for one request: how the policy decided, where the data travelled, and the raw event as it is stored.',
  'Policy rules': 'The rules that decide what happens to a request. Changes stay in draft until you test them against past traffic and publish.',
  'Labels & detectors': 'How content is classified. Detectors find sensitive values and labels set how sensitive the content is.',
  'Policy sandbox': 'Test any text against the live policy without sending anything, and compare how the outcome changes by department and destination.',
  'Data pipeline': 'How an event travels from the gate to the dashboards, with the checks that keep the numbers trustworthy.',
  'About Sluice': 'What this demo is, how it works, and what is real and what is simulated.',
  /* overview */
  'Requests scanned': 'Every message or file sent to an AI tool through Sluice in the selected period and filters. Each request is counted once, after it has been scanned.',
  'Sent as-is': 'Requests that contained nothing the policy restricts, so they went through unchanged. The percentage is this count divided by all requests scanned.',
  'Safe substitutes': 'Requests sent after sensitive values were swapped for realistic fakes, so the AI still got a usable question and the real data stayed in the company.',
  'Redacted': 'Requests sent after sensitive values were removed and replaced with labels such as [NAME-1]. The AI sees the gap, not the data.',
  'Approval requests': 'Requests held until a named approver decided. This counts every request that was held, whether it was later approved or denied.',
  'Blocked': 'Requests the policy refused to send at all, for example restricted data headed for a public AI tool.',
  'Decisions per day': 'Stacked bars showing how many requests were sent, substituted, redacted, held for approval or blocked each day. Use "View as table" for the exact numbers.',
  'Share of requests to public AI tools': 'The percentage of each day\u2019s requests that were aimed at public AI tools. A falling line means people are moving to approved tools.',
  'Top findings': 'The kinds of sensitive data found most often. Each value found in a request is counted once.',
  'Intervention rate by department and destination': 'The share of requests that were changed, held or blocked, meaning anything other than sent as-is, for each department and destination. Darker cells mean more intervention.',
  'Most triggered rules': 'Policy rules ranked by how many requests they decided. When several rules match one request, the strictest action wins and that rule is counted.',
  'Recent high-risk requests': 'The newest requests with the highest risk scores, with the rule that decided each one. Select a row to open its full audit record.',
  'Safe substitutes panel': 'Counts the values swapped for fakes by type, and the requests rescued: substitute decisions that the previous policy (v14) would have blocked or sent for approval.',
  /* compose */
  'Request': 'Type or attach what you want to send to an AI tool. It is scanned in your browser as you type, and nothing leaves this page.',
  'Gate decision': 'What the policy would do for the selected person and destination: send, substitute, redact, ask for approval or block, and which rule decided.',
  'Conversation': 'A simulated chat. No AI model is called, and replies show what a real model would have seen and answered.',
  'Safe substitute preview': 'Your message beside what the AI will actually receive. Real values are replaced by consistent, realistic fakes, and every swap is listed in the mapping table.',
  'Redacted version': 'The message after sensitive values are replaced by labels. This is exactly what would be sent.',
  'What the AI will see once approved': 'The message as it would be sent if an approver says yes. Nothing is sent until then.',
  'Masked preview (not sent)': 'A masked view of what was found. The request is blocked, so none of it leaves the company.',
  'Prepared for sending': 'Nothing in this message is restricted, so it is sent unchanged.',
  /* approvals tables */
  'Pending approvals': 'Requests waiting for this approver, newest first. Open one to read the justification and approve or deny it.',
  'Decided approvals': 'Past decisions in this queue over the last 30 days, with who decided, how long it took and any comment.',
  'Waiting for decision': 'Requests in this queue that nobody has decided yet. The note under it shows how long the oldest has been waiting.',
  'Decided, 30 days': 'Approvals and denials made in this queue during the last 30 days. Requests that expired without a decision are not counted.',
  'Approval rate': 'Approved decisions divided by all approved and denied decisions in the last 30 days. Expired requests are left out.',
  'Median time to decide': 'The middle value of the time between a request being raised and its decision, so a few very slow cases do not distort it.',
  /* audit / event */
  'Audit events': 'One row per request, which you can sort, filter or search. Only metadata is stored, never the message.',
  'Details': 'Who sent the request, where it went and the outcome, taken from the audit record.',
  'Policy evaluation': 'How the decision was reached: each finding, its label, the rule that matched and the action it asked for. The strictest action wins.',
  /* rules / labels / sandbox */
  'Rules': 'Rules are checked in order and the first match decides, unless a later rule asks for a stricter action. Edit, add or reorder them, then test before publishing.',
  'Impact preview': 'Replays your draft policy against the last 30 days of requests and shows how many would have been decided differently, and how.',
  'Label taxonomy and default actions': 'The sensitivity labels and what the policy does by default for each label and destination type. Rules can override these defaults.',
  'Detector catalog': 'Every kind of sensitive value Sluice can find, how it is detected and whether it can be swapped for a safe substitute.',
  'Test input': 'Choose a person, a destination and some text. Nothing is stored or sent.',
  'Result': 'The decision the live policy gives for this input, with the trace of findings and rules behind it.',
  'What the AI would see': 'The text after the decision is applied: substituted, redacted or blocked.',
  'Masked preview': 'What the text looks like with sensitive values hidden. It is blocked, so nothing is sent.',
  'Same content, every department and destination': 'The same text evaluated for every department and destination at once, to show that who you are and where you send it changes the outcome.',
  'Evaluation trace': 'The steps the policy engine took for this input, in order, ending in the final action.',
  'Decision matrix': 'One row per department and one column per destination, showing the decision this exact text would get.',
  /* pipeline */
  'Architecture': 'The path of a request: gateway, classifier, policy engine, substitution service, then the audit store and analytics models. The mapping vault never leaves the company.',
  'Audit event contract v3': 'The fields every audit event must carry, their types and whether they may contain personal data. Downstream tables rely on this contract.',
  'Data quality checks': 'Automatic checks run on the audit stream, such as required fields, valid values and freshness. Each shows its latest result.',
  'Requests / day': 'The average number of audit events written per day over the last 30 days.',
  'Gate latency p50': 'The median time the gate adds to a request, from receiving it to returning a decision. A simulated figure for this demo.',
  'Audit completeness': 'The share of audit events that have every required field, as measured by the data quality checks.',
  'Freshness': 'How long ago the most recent audit event arrived. A low number means the dashboards are up to date.',
  'Retention': 'How long audit records are kept. Message content is never stored, only metadata.',
  'Mapping vault TTL': 'How long the original-to-substitute mapping is kept, inside the company only. After it expires, substitutes can no longer be switched back.',
  /* about */
  'The problem': 'Why sending company data to AI tools is risky, and why blocking everything does not work either.',
  'How Sluice works': 'The steps from the moment someone sends a message to the decision and the audit record.',
  'Safe substitutes: protect the company and still help the employee': 'How real values are swapped for realistic fakes, kept consistent within a request, and switched back locally for the user.',
  'Why "who you are" matters': 'The same text can be fine for one department and blocked for another, so policy uses identity as well as content.',
  'What this project shows about the builder': 'The data engineering and access governance skills this demo is meant to show.',
  'What is real and what is simulated': 'Detection, policy decisions, substitution and the charts run for real in your browser on synthetic data. The AI replies and the approvers are simulated.',
  'Contact': 'How to reach the author of this project, and where the source code lives.',
  'Decision for each destination': 'What the policy would do with this same message for each destination, so you can pick a safer one.',
  'Findings': 'Each kind of sensitive value found in your message, how many of them, and the label and action the policy gives it.',
  'Substitution mapping': 'Every swapped value: its type, the original (partly masked) and the realistic fake the AI receives. The same original always gets the same fake within one request.'
};
const TIP_ALT = { 'Safe substitutes': { panel: 'Safe substitutes panel' } };
function tipKey(el) {
  let t = el.textContent.replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+/g, ' ').trim();
  if (/^Request rq_/.test(t)) return 'Request rq';
  if (el.closest('.finale')) return 'Outcome';
  if (/^Edit rule|^Add rule/.test(t)) return null;
  if (el.tagName === 'H2' && el.closest('section.pn') && t === 'Safe substitutes') return 'Safe substitutes panel';
  return TIPS[t] ? t : null;
}
let tipN = 0, tipHide, tipCur = null, tipShow;
function tipAttach(el, key, anchor) {
  if (el.dataset.tipd) return; const id = 'tipd' + (++tipN); el.dataset.tipd = id; el.dataset.tipk = key;
  const d = document.createElement('div'); d.id = id; d.className = 'sr'; d.setAttribute('role', 'tooltip'); d.textContent = TIPS[key];
  (document.getElementById('tipstore') || document.body).appendChild(d); el.setAttribute('aria-describedby', id);
}
function tipify() {
  const main = document.getElementById('main'); if (!main) return;
  // headings: add an info button next to them
  main.querySelectorAll('h1, h2').forEach(h => {
    if (h.closest('dialog,.drawer') || h.dataset.tiph) return; const key = tipKey(h); if (!key) return; h.dataset.tiph = '1';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ib'; b.setAttribute('aria-label', 'About: ' + h.textContent.replace(/\s*\([^)]*\)\s*$/, '').trim()); b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M8 7.2v4M8 4.6v.2"/></svg>';
    h.insertAdjacentElement('afterend', b); h.classList.add('hasib'); tipAttach(b, key); b.dataset.tipanchor = '1';
    const hd = h.closest('.pn-h'); if (hd) { hd.dataset.tiphover = '1'; hd._ib = b; }
  });
  // KPI cards
  main.querySelectorAll('.kpi').forEach(k => { if (k.dataset.tipd) return; const l = k.querySelector('.k'); const key = l && TIPS[l.textContent.trim()] ? l.textContent.trim() : null; if (!key) return; if (!k.hasAttribute('tabindex')) k.tabIndex = 0; tipAttach(k, key); });
  // tables: the scrollable wrapper is already focusable; describe it
  main.querySelectorAll('.tw').forEach(w => { if (w.dataset.tipd) return; const n = (w.getAttribute('aria-label') || w.querySelector('caption')?.textContent || '').replace(/,\s*scrollable$/, ''); const key = TIPS[n] ? n : TIPS_TABLE[n]; if (key) tipAttach(w, key); });
}
const TIPS_TABLE = {
  'Substituted values by type': 'Safe substitutes panel', 'Intervention rate table': 'Intervention rate by department and destination', 'Most triggered rules': 'Most triggered rules', 'Recent high-risk requests': 'Recent high-risk requests',
  'Pending approvals': 'Pending approvals', 'Decided approvals': 'Decided approvals', 'Audit events table': 'Audit events', 'Policy evaluation': 'Policy evaluation', 'Policy rules table': 'Rules', 'Label taxonomy': 'Label taxonomy and default actions', 'Detector catalog': 'Detector catalog',
  'Evaluation trace': 'Evaluation trace', 'Detector matches': 'Detector matches', 'Policy lookup': 'Policy lookup', 'Mapping vault entries': 'Mapping vault entries', 'Findings': 'Findings', 'Findings and the rule applied to each': 'Findings', 'Substitution mapping': 'Substitution mapping', 'Decision matrix': 'Same content, every department and destination', 'Architecture diagram': 'Architecture', 'Audit event contract': 'Audit event contract v3', 'Data quality checks': 'Data quality checks'
};
function tipInit() {
  if (document.getElementById('gtip')) return;
  const st = document.createElement('div'); st.id = 'tipstore'; st.setAttribute('aria-hidden', 'true'); document.body.appendChild(st);
  const g = document.createElement('div'); g.id = 'gtip'; g.setAttribute('aria-hidden', 'true'); g.hidden = true; document.body.appendChild(g);
  const place = (el, mouse) => {
    const r = (el.dataset.tipanchor ? el : el.classList.contains('tw') ? (el.querySelector('thead') || el) : el).getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = innerHeight;
    g.style.maxWidth = Math.min(320, vw - 16) + 'px'; g.style.left = '0px'; g.style.top = '0px'; const w = g.offsetWidth, h = g.offsetHeight;
    let x = el.classList.contains('tw') && mouse ? mouse.x - w / 2 : r.left + r.width / 2 - w / 2; x = Math.max(8, Math.min(x, vw - w - 8));
    let y = r.bottom + 8, flip = false; if (y + h > vh - 8 && r.top - h - 8 > 8) { y = r.top - h - 8; flip = true; } y = Math.max(8, Math.min(y, vh - h - 8));
    g.style.left = x + 'px'; g.style.top = y + 'px'; g.dataset.flip = flip ? '1' : '';
  };
  tipShow = (el, mouse) => {
    clearTimeout(tipHide); const key = el.dataset.tipk; tipCur = el; g.innerHTML = `<b></b><span></span>`; g.firstChild.textContent = key === 'Safe substitutes panel' ? 'Safe substitutes' : key; g.lastChild.textContent = TIPS[key]; g.hidden = false; place(el, mouse); el.dataset.tipopen = '1';
  };
  const hide = () => { clearTimeout(tipHide); if (tipCur) delete tipCur.dataset.tipopen; tipCur = null; g.hidden = true; };
  const later = () => { clearTimeout(tipHide); tipHide = setTimeout(hide, 160); };
  let hov; const target = e => { const hd = e.target.closest('[data-tiphover]'); if (hd && hd._ib && !e.target.closest('button:not(.ib), a, input, select')) return hd._ib; const t = e.target.closest('[data-tipd]'); if (!t) return null; if (t.classList.contains('tw') && !e.target.closest('thead')) return null; return t; };
  document.addEventListener('mouseover', e => { if (g.contains(e.target)) { clearTimeout(tipHide); return; } const t = target(e); if (!t) { if (tipCur && !tipCur.dataset.tippin) later(); return; } if (t === tipCur) { clearTimeout(tipHide); return; } clearTimeout(hov); const m = { x: e.clientX, y: e.clientY }; hov = setTimeout(() => tipShow(t, m), tipCur ? 0 : 260); });
  document.addEventListener('mouseout', e => { if (e.relatedTarget && g.contains(e.relatedTarget)) return; clearTimeout(hov); if (tipCur && !tipCur.dataset.tippin) later(); });
  g.addEventListener('mouseenter', () => clearTimeout(tipHide)); g.addEventListener('mouseleave', later);
  document.addEventListener('focusin', e => { const t = e.target.closest?.('[data-tipd]'); if (t) { delete t.dataset.tippin; tipShow(t); } else if (tipCur) hide(); });
  document.addEventListener('focusout', e => { if (e.target.closest?.('[data-tipd]') === tipCur) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && tipCur) { hide(); e.stopPropagation(); } }, true);
  document.addEventListener('click', e => { const t = e.target.closest('[data-tipd]'); const touch = matchMedia('(hover:none)').matches; if (t && (t.classList.contains('ib') || (touch && !e.target.closest('a,button:not(.ib),input,select,textarea,tr.clk')))) { if (tipCur === t && t.dataset.tippin) { hide(); } else { tipShow(t, { x: e.clientX, y: e.clientY }); t.dataset.tippin = '1'; } return; } if (!g.contains(e.target) && tipCur) hide(); });
  addEventListener('scroll', () => { if (tipCur && !tipCur.dataset.tippin) hide(); else if (tipCur) place(tipCur); }, true); addEventListener('resize', () => tipCur && place(tipCur));
  tipify();
}
