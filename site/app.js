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
'use strict';
/* Sluice · AI Data Gate. Portfolio prototype by Idan Azarya. All data synthetic. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Number(n).toLocaleString('en-US');
const pct = (a, b) => b ? (100 * a / b) : 0;
const LS = { get(k, d) { try { const v = localStorage.getItem('sluice.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('sluice.' + k, JSON.stringify(v)); } catch {} }, del(k) { try { localStorage.removeItem('sluice.' + k); } catch {} } };
const ICON = {
  compose: '<path d="M4 15.5V18h2.5L16 8.5 13.5 6 4 15.5z"/><path d="M12.5 7l2.5 2.5"/>',
  overview: '<path d="M3 17h14"/><path d="M5 14V9M9 14V5M13 14v-7M17 14V8" />',
  audit: '<rect x="4" y="3" width="12" height="14" rx="1"/><path d="M7 7h6M7 10h6M7 13h4"/>',
  rules: '<path d="M4 5h12M4 10h12M4 15h7"/><circle cx="15" cy="15" r="2"/>',
  labels: '<path d="M3 10.5V4h6.5L17 11.5 11.5 17 3 10.5z"/><circle cx="6.5" cy="7" r="1"/>',
  sandbox: '<path d="M7 3v5L3.5 15a1.5 1.5 0 001.3 2h10.4a1.5 1.5 0 001.3-2L13 8V3"/><path d="M6 3h8M5.5 12h9"/>',
  pipeline: '<rect x="2.5" y="7.5" width="4" height="5"/><rect x="8" y="7.5" width="4" height="5"/><rect x="13.5" y="7.5" width="4" height="5"/><path d="M6.5 10H8M12 10h1.5"/>',
  identity: '<circle cx="10" cy="7" r="3"/><path d="M4 17c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/>',
  about: '<circle cx="10" cy="10" r="7"/><path d="M10 9v5M10 6.2v.1"/>',
  approvals: '<rect x="3" y="4" width="14" height="12" rx="1"/><path d="M6.5 10l2.5 2.5 4.5-5"/>',
  x: '<path d="M5 5l10 10M15 5L5 15"/>',
  collapse: '<path d="M12 5l-5 5 5 5"/>',
  dl: '<path d="M10 3v9M6 8.5l4 4 4-4M4 16h12"/>',
  up: '<path d="M10 4v12M5 9l5-5 5 5"/>', clip: '<path d="M14 7l-6 6a2 2 0 01-3-3l7-7a3.5 3.5 0 015 5l-7 7"/>',
  plus: '<path d="M10 4v12M4 10h12"/>', inbox: '<path d="M3 11l2.5-6h9L17 11v5H3z"/><path d="M3 11h4l1 2h4l1-2h4"/>', warn: '<path d="M10 3l8 14H2z"/><path d="M10 8v4M10 14.5v.1"/>'
};
const ic = (n, cls = '') => `<svg viewBox="0 0 20 20" aria-hidden="true" class="${cls}">${ICON[n]}</svg>`;
function toast(m) { const d = document.createElement('div'); d.textContent = m; $('#toast').append(d); setTimeout(() => d.remove(), 3200); }

/* ---------- reference model ---------- */
const LABELS = ['Public', 'Internal', 'Confidential', 'Restricted'];
const LDESC = {
  Public: 'Approved for anyone. Marketing copy, published material.',
  Internal: 'Everyday business information. Low harm if exposed: names, work contact details.',
  Confidential: 'Harmful if exposed: source code, contracts, financial details, unreleased projects, HR matters.',
  Restricted: 'Regulated or critical: national IDs, card numbers, medical data, secrets, bulk personal data.'
};
const ACTIONS = ['allow', 'substitute', 'redact', 'approval', 'block'];
const ANAME = { allow: 'Allow', substitute: 'Allow with safe substitutes', redact: 'Allow with redaction', approval: 'Needs approval', block: 'Block' };
const ASHORT = { allow: 'Allowed', substitute: 'Substituted', redact: 'Redacted', approval: 'Approval', block: 'Blocked' };
const SEV = { allow: 0, substitute: 1, redact: 2, approval: 3, block: 4 };
const TIERS = { internal: 'Internal, self-hosted', enterprise: 'Approved enterprise', public: 'Public consumer' };
const DESTS = [
  { id: 'harbor', name: 'Harbor', tier: 'internal', desc: 'Self-hosted model in the Ophira data center. Nothing leaves the network.' },
  { id: 'lumen', name: 'Lumen Enterprise', tier: 'enterprise', desc: 'Contracted SaaS model. Zero data retention, no training on our data.' },
  { id: 'public', name: 'Public AI tools', tier: 'public', desc: 'Free consumer chat tools. Data may be stored and used for training.' }
];
const DEST = Object.fromEntries(DESTS.map(d => [d.id, d]));
const DEPTS = [['hr', 'Human Resources'], ['rnd', 'Engineering'], ['claims', 'Claims'], ['fin', 'Finance'], ['sales', 'Sales'], ['legal', 'Legal'], ['cs', 'Customer Service'], ['mkt', 'Marketing']];
const DEPT = Object.fromEntries(DEPTS);
const DETECTORS = [
  { id: 'secret', name: 'Secret or credential', method: 'Key formats (cloud keys, tokens, private keys) and key=value assignments', label: 'Restricted', tok: 'SECRET', ex: 'AKIAIOSFODNN7EXAMPLE', sub: 1 },
  { id: 'card', name: 'Payment card number', method: '13 to 19 digits, issuer prefix and Luhn checksum', label: 'Restricted', tok: 'CARD', ex: '4111 1111 1111 1111', sub: 1 },
  { id: 'iban', name: 'Bank account (IBAN)', method: 'ISO 13616 structure and mod-97 check', label: 'Confidential', tok: 'IBAN', ex: 'IL62 0108 0000 0009 9999 999', sub: 1 },
  { id: 'il_id', name: 'Israeli ID number', method: '9 digits with Teudat Zehut check digit', label: 'Restricted', tok: 'NATIONAL-ID', ex: '230478224', sub: 1 },
  { id: 'phone', name: 'Phone number', method: 'Israeli mobile and landline formats, +972 prefix', label: 'Internal', tok: 'PHONE', ex: '052-555-0142', sub: 1 },
  { id: 'email', name: 'Email address', method: 'RFC 5322 address pattern', label: 'Internal', tok: 'EMAIL', ex: 'dana.levi@ophira-mutual.example', sub: 1 },
  { id: 'codename', name: 'Internal project codename', method: 'Managed list of unreleased project names', label: 'Confidential', tok: 'PROJECT', ex: 'Project Kestrel', sub: 1 },
  { id: 'label', name: 'Sensitivity marking', method: 'Document classification text such as "Confidential" or "Privileged"', label: 'Confidential', tok: 'MARKING', ex: 'Internal distribution only', sub: 2 },
  { id: 'medical', name: 'Medical information', method: 'Clinical vocabulary and ICD-10 codes', label: 'Restricted', tok: 'MEDICAL', ex: 'diagnosis, E11.9', sub: 2 },
  { id: 'legal', name: 'Contract or legal terms', method: 'Legal vocabulary (indemnification, governing law, privileged)', label: 'Confidential', tok: 'LEGAL', ex: 'limitation of liability', sub: 2 },
  { id: 'hr', name: 'HR and compensation', method: 'Payroll, performance and employment-action vocabulary', label: 'Confidential', tok: 'HR', ex: 'base salary, performance rating', sub: 2 },
  { id: 'name', name: 'Person name', method: 'Dictionary of first and last names, plus name columns in tables', label: 'Internal', tok: 'NAME', ex: 'Tamar Golan', sub: 1 },
  { id: 'amount', name: 'Amount or salary', method: 'Currency amounts, numbers beside pay keywords, and pay columns in tables', label: 'Confidential', tok: 'AMOUNT', ex: '31,500 ILS', sub: 1 },
  { id: 'date', name: 'Date', method: 'ISO dates, day-first dates and dates with month names', label: 'Internal', tok: 'DATE', ex: '2027-04-22', sub: 1 },
  { id: 'username', name: 'Username or login', method: 'Login identifiers after "login", "username", "user id" or "account" labels', label: 'Internal', tok: 'USERNAME', ex: 'login: tamar.golan', sub: 1 },
  { id: 'host', name: 'Internal hostname or IP', method: 'Internal DNS suffixes (.internal, .local, .corp, .lan) and private or internal IP addresses', label: 'Confidential', tok: 'HOST', ex: 'pg-claims-stg.internal, 10.24.8.17', sub: 1 },
  { id: 'code', name: 'Source code', method: 'Structural heuristics over 3+ consecutive code lines', label: 'Confidential', tok: 'CODE', ex: 'def retry_payment(...)' },
  { id: 'bulk_pii', name: 'Bulk personal data', method: '10+ personal identifiers in one request (customer or employee lists)', label: 'Restricted', tok: 'BULK', ex: 'CSV export with 25 contacts' }
];
const DET = Object.fromEntries(DETECTORS.map(d => [d.id, d]));
const DEPT_ORDER = 1;
const CODENAMES = ['Kestrel', 'Bluefin', 'Orchard Gate'];

const SUBST_START = '2026-12-02';
const DEFAULT_POLICY = {
  version: 16, published: '2026-12-11',
  matrix: { // label x tier -> default action
    Public: { internal: 'allow', enterprise: 'allow', public: 'allow' },
    Internal: { internal: 'allow', enterprise: 'allow', public: 'substitute' },
    Confidential: { internal: 'allow', enterprise: 'substitute', public: 'substitute' },
    Restricted: { internal: 'approval', enterprise: 'block', public: 'block' }
  },
  detectors: Object.fromEntries(DETECTORS.map(d => [d.id, { on: true, min: 1, label: d.label }])),
  rules: [
    { id: 'R-101', name: 'Finance may use masked card data on Harbor', det: 'card', depts: ['fin'], dests: ['harbor'], min: 1, action: 'redact', on: true, why: 'Finance can work with card data on the internal model, but the numbers are masked first.' },
    { id: 'R-103', name: 'Card numbers become Luhn-valid test cards on approved models', det: 'card', depts: [], dests: ['harbor', 'lumen'], min: 1, action: 'substitute', on: true, why: 'The real card number never leaves the company. It is swapped for a Luhn-valid test card number, so the AI can still reason about the payment.' },
    { id: 'R-102', name: 'Card numbers never go to public AI tools (PCI DSS)', det: 'card', depts: [], dests: ['public'], min: 1, action: 'block', on: true, why: 'Payment card numbers can never be sent to an AI tool. This is a PCI DSS requirement.' },
    { id: 'R-110', name: 'Engineering debugs with fake keys on approved models', det: 'secret', depts: ['rnd'], dests: ['harbor', 'lumen'], min: 1, action: 'substitute', on: true, why: 'Real keys must never leave the company, so they are swapped for clearly fake keys of the same shape. The code still works for debugging.' },
    { id: 'R-111', name: 'Secrets and credentials are otherwise blocked', det: 'secret', depts: [], dests: [], min: 1, action: 'block', on: true, why: 'Passwords, keys and tokens can give an attacker direct access. Remove them and rotate the key if it was shared anywhere.' },
    { id: 'R-120', name: 'HR may use approved models for HR content', det: 'hr', depts: ['hr'], dests: ['harbor', 'lumen'], min: 1, action: 'allow', on: true, why: 'HR is allowed to work on HR material with approved, non-retaining models.' },
    { id: 'R-121', name: 'HR content outside HR gets safe substitutes', det: 'hr', depts: [], dests: ['harbor', 'lumen'], min: 1, action: 'substitute', on: true, why: 'Pay and performance information belongs to HR. Amounts and names are swapped for realistic fakes, so you can still get help with wording.' },
    { id: 'R-122', name: 'HR content never goes to public tools', det: 'hr', depts: [], dests: ['public'], min: 1, action: 'block', on: true, why: 'Pay and performance information can never go to public AI tools.' },
    { id: 'R-130', name: 'Claims may analyse medical text on Harbor', det: 'medical', depts: ['claims'], dests: ['harbor'], min: 1, action: 'allow', on: true, why: 'Medical claim review on the internal model is an approved Claims use case.' },
    { id: 'R-131', name: 'Substitute national IDs for Claims and Service on approved models', det: 'il_id', depts: ['claims', 'cs'], dests: ['harbor', 'lumen'], min: 1, action: 'substitute', on: true, why: 'Claims and Service can use approved models for customer cases. ID numbers are swapped for valid-looking fake ones.' },
    { id: 'R-140', name: 'Engineering may share code with approved assistants', det: 'code', depts: ['rnd'], dests: ['harbor', 'lumen'], min: 1, action: 'allow', on: true, why: 'Engineering is approved to use internal and enterprise assistants for code.' },
    { id: 'R-150', name: 'Bulk personal data requires DPO approval', det: 'bulk_pii', depts: [], dests: ['harbor', 'lumen'], min: 1, action: 'approval', on: true, why: 'Lists of customers or employees need the data protection officer to approve the purpose first.' },
    { id: 'R-160', name: 'Legal drafts stay on Harbor', det: 'legal', depts: ['legal'], dests: ['harbor'], min: 1, action: 'allow', on: true, why: 'Legal may draft and review contracts on the internal model.' },
    { id: 'R-170', name: 'Many contacts to Lumen need approval', det: 'email', depts: [], dests: ['lumen'], min: 10, action: 'approval', on: true, why: 'Ten or more email addresses looks like a contact list. A manager must approve it.' },
    { id: 'R-180', name: 'Finance may use amounts on approved models', det: 'amount', depts: ['fin'], dests: ['harbor', 'lumen'], min: 1, action: 'allow', on: true, why: 'Finance works with real amounts on approved models.' }
  ]
};
// Policy v14 (before safe substitutes): history before 2 Dec was decided under this one.
const LEGACY_POLICY = (() => {
  const p = JSON.parse(JSON.stringify(DEFAULT_POLICY)); p.version = 14; p.published = '2026-11-27';
  p.matrix.Internal.public = 'redact'; p.matrix.Confidential.enterprise = 'redact'; p.matrix.Confidential.public = 'block';
  p.rules = p.rules.filter(r => !['R-110', 'R-122', 'R-180'].includes(r.id));
  const f = id => p.rules.find(r => r.id === id);
  f('R-111').id = 'R-110'; f('R-111') ; f('R-110').name = 'Secrets and credentials are always blocked';
  f('R-121').action = 'approval'; f('R-121').dests = ['lumen']; f('R-121').name = 'HR content outside HR needs approval';
  f('R-121').why = 'Salary and performance information belongs to HR. Your manager must approve sending it.';
  f('R-131').action = 'redact'; f('R-131').dests = ['harbor']; f('R-131').name = 'Mask national IDs for Claims and Service on Harbor';
  f('R-131').why = 'Claims and Service can use Harbor for customer cases, but ID numbers are masked first.';
  return p;
})();
const policyFor = t => (+t >= +new Date(SUBST_START + 'T00:00:00+02:00') ? DEFAULT_POLICY : LEGACY_POLICY);
const clone = o => JSON.parse(JSON.stringify(o));
const S = {
  policy: LS.get('policy', null) || clone(DEFAULT_POLICY),
  draft: null, data: null, loadErr: null, events: [], live: LS.get('live', []),
  persona: LS.get('persona', null), salt: (sessionStorage.getItem('sluice.salt') || (() => { const v = Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem('sluice.salt', v); } catch {} return v; })()), dest: LS.get('dest', 'lumen'),
  compose: { text: '', file: null, thread: LS.get('thread', []) }
};
if (S.policy.version < 16) { S.policy = clone(DEFAULT_POLICY); LS.del('policy'); LS.del('draft'); }
S.draft = LS.get('draft', null) || clone(S.policy);
/* ---------- detectors ---------- */
function ilIdOk(s) { if (!/^\d{9}$/.test(s) || /^(\d)\1{8}$/.test(s)) return false; let t = 0; for (let i = 0; i < 9; i++) { let v = +s[i] * (i % 2 ? 2 : 1); t += v > 9 ? v - 9 : v; } return t % 10 === 0; }
function luhn(s) { let t = 0, alt = false; for (let i = s.length - 1; i >= 0; i--) { let v = +s[i]; if (alt) { v *= 2; if (v > 9) v -= 9; } t += v; alt = !alt; } return t % 10 === 0; }
function ibanOk(s) { s = s.replace(/\s+/g, '').toUpperCase(); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false; if (s.startsWith('IL') && s.length !== 23) return false; const r = s.slice(4) + s.slice(0, 4); let m = 0; for (const ch of r) { const v = isNaN(ch) ? (ch.charCodeAt(0) - 55).toString() : ch; for (const d of v) m = (m * 10 + +d) % 97; } return m === 1; }
const WORDS = {
  hr: ['base salary', 'base_salary', 'salary', 'salaries', 'compensation', 'payroll', 'bonus', 'bonus_pct', 'performance review', 'performance rating', 'performance_rating', 'termination', 'disciplinary', 'severance', 'sick leave', 'maternity leave', 'pay grade', 'pay raise', 'dismissal hearing'],
  medical: ['diagnosis', 'diagnosed', 'diabetes', 'hypertension', 'prescription', 'medical history', 'chronic', 'oncology', 'chemotherapy', 'psychiatric', 'pregnancy', 'metformin', 'medical opinion', 'mri', 'blood test', 'disability'],
  legal: ['indemnify', 'indemnification', 'limitation of liability', 'governing law', 'attorney-client', 'term sheet', 'non-disclosure', 'nda', 'breach of contract', 'master services agreement', 'confidentiality agreement', 'litigation', 'settlement agreement']
};
const wordRe = {}; for (const k in WORDS) wordRe[k] = new RegExp('\\b(' + WORDS[k].map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+')).join('|') + ')\\b', 'gi');
const NAMES = {
  M: 'Omer Yossi Avi Eitan Lior Amit Itai Nadav Oren Ido Asaf Ariel Ran Guy Ziv Erez Yonatan Boaz Nir Shai Tomer Elad Doron Alon Yuval'.split(' '),
  F: 'Dana Noa Maya Shira Tamar Yael Roni Gal Hila Michal Rotem Tal Keren Liat Neta Dafna Efrat Inbal Sivan Moran Adi Orly Meital Revital Anat Galit Smadar Limor'.split(' '),
  L: 'Levi Katz Peretz Ben-David Shapiro Mizrahi Cohen Friedman Avraham Golan Barak Dahan Segal Harel Azulay Biton Rosen Kaplan Weiss Ohana Tzur Navon Shemesh Amar Hadad Malka Ezra Gabay Sasson Vaknin Yarkoni Elkayam Peled Sabag Zohar Nahmias Carmi Regev'.split(' ')
};
const nameRe = new RegExp('\\b(?:' + [...NAMES.M, ...NAMES.F].join('|') + ')\\s+(?:' + NAMES.L.join('|') + ')\\b', 'g');
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const PRIO = ['secret', 'card', 'iban', 'il_id', 'phone', 'email', 'username', 'host', 'date', 'amount', 'name', 'codename', 'label', 'medical', 'legal', 'hr', 'code'];
function csvFindings(text, add) {
  const lines = text.split('\n'); if (lines.length < 2) return; const hdr = lines[0].split(','); if (hdr.length < 3) return;
  const kind = hdr.map(h => { h = h.trim().toLowerCase(); return /(^|_)(full_)?name$|contact_name|employee_name/.test(h) ? 'name' : /salary|amount|premium|price|fee|compensation|_ils$|_usd$/.test(h) ? 'amount' : /date|birth/.test(h) ? 'date' : ''; });
  if (!kind.some(Boolean)) return; let pos = lines[0].length + 1;
  for (let i = 1; i < lines.length; i++) { const ln = lines[i]; let c = pos; ln.split(',').forEach((cell, j) => { const k = kind[j], v = cell.trim(); if (k && v && !(k === 'amount' && !/^\d[\d,]*(\.\d+)?$/.test(v))) { const off = c + cell.indexOf(v); add(k, off, off + v.length); } c += cell.length + 1; }); pos += ln.length + 1; }
}
function scan(text, pol = S.policy) {
  const f = [];
  const add = (det, s, e) => f.push({ det, s, e, v: text.slice(s, e) });
  const each = (re, fn) => { re.lastIndex = 0; let m; while ((m = re.exec(text))) { fn(m); if (m[0].length === 0) re.lastIndex++; } };
  each(/\bAKIA[0-9A-Z]{16}\b|\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b|\bgh[pousr]_[A-Za-z0-9]{30,}\b|-----BEGIN [A-Z ]*PRIVATE KEY-----|\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{8,}/g, m => add('secret', m.index, m.index + m[0].length));
  each(/\b(?:password|passwd|pwd|secret(?:_access)?(?:_key)?|api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*["']?([^\s"']{8,})/gi, m => { const st = m.index + m[0].length - m[1].length; add('secret', st, st + m[1].length); });
  each(/(?<![\d-])(?:\d[ -]?){12,18}\d(?![\d])/g, m => { const d = m[0].replace(/\D/g, ''); if (d.length >= 13 && d.length <= 19 && /^[3-6]/.test(d) && luhn(d)) add('card', m.index, m.index + m[0].length); });
  each(/\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,3})?\b/g, m => { if (ibanOk(m[0])) add('iban', m.index, m.index + m[0].length); });
  each(/(?<![\d-])\d{9}(?![\d-])/g, m => { if (ilIdOk(m[0])) add('il_id', m.index, m.index + 9); });
  each(/(?<![\d+])(?:\+972[- ]?|0)(?:5\d|[2-489]|7\d)[- ]?\d{3}[- ]?\d{4}(?!\d)/g, m => add('phone', m.index, m.index + m[0].length));
  each(/\b[A-Za-z][A-Za-z0-9+.-]*:\/\/[^\s\/:@'"]+:([^\s\/:@'"]{4,})@/g, m => { const st = m.index + m[0].length - 1 - m[1].length; add('secret', st, st + m[1].length); });
  each(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, m => add('email', m.index, m.index + m[0].length));
  each(/\b(?:login|log-in|username|user[ _-]?name|user[ _-]?id|userid|account name)\b\s*(?:[:=]|\bis\b)\s*["']?([A-Za-z][A-Za-z0-9._-]{2,31})/gi, m => { const st = m.index + m[0].length - m[1].length; add('username', st, st + m[1].length); });
  each(/\b(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:internal|local|corp|lan)\b/gi, m => add('host', m.index, m.index + m[0].length));
  each(/(?<![\d.])(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01])|198\.1[89])\.\d{1,3}\.\d{1,3}(?![\d.])/g, m => add('host', m.index, m.index + m[0].length));
  each(/\b(?:19|20)\d{2}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])\b|\b(?:0?[1-9]|[12]\d|3[01])[./](?:0?[1-9]|1[0-2])[./](?:19|20)\d{2}\b|\b(?:0?[1-9]|[12]\d|3[01])\s(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s(?:19|20)\d{2}\b/g, m => add('date', m.index, m.index + m[0].length));
  each(/(?:₪|\$|€|\b(?:NIS|ILS|USD|EUR))\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s?(?:₪|\$|€|\b(?:NIS|ILS|USD|EUR)\b)/g, m => add('amount', m.index, m.index + m[0].length));
  each(/\b(?:salary|salaries|bonus|compensation|payroll|premium|amount|price|fee|invoice|balance|income)\b[^\n\d]{0,24}?(\d[\d,]{2,}(?:\.\d+)?)/gi, m => { const st = m.index + m[0].length - m[1].length; add('amount', st, st + m[1].length); });
  each(nameRe, m => add('name', m.index, m.index + m[0].length));
  csvFindings(text, add);
  each(new RegExp('\\b(?:Project\\s+)?(?:' + CODENAMES.map(c => c.replace(/ /g, '\\s+')).join('|') + ')\\b', 'g'), m => add('codename', m.index, m.index + m[0].length));
  each(/\b(?:Privileged\s*(?:&|and)\s*Confidential|Strictly\s+Confidential|Confidential|Restricted|Internal\s+(?:distribution\s+)?only|Do\s+not\s+distribute)\b/g, m => add('label', m.index, m.index + m[0].length));
  each(wordRe.medical, m => add('medical', m.index, m.index + m[0].length));
  each(/\bICD-10\b|\b[A-TV-Z]\d{2}\.\d{1,2}\b|\(\s?[A-TV-Z]\d{2}\s?\)/g, m => add('medical', m.index, m.index + m[0].length));
  each(wordRe.legal, m => add('legal', m.index, m.index + m[0].length));
  each(wordRe.hr, m => add('hr', m.index, m.index + m[0].length));
  // source code: blocks of >=3 consecutive code-like lines
  const codeLine = /^\s*(?:def |elif |else:|with |async |await |print\(|console\.|\w+(?:\.\w+)*\s*=\s*[\w"'\[{(].*[.(]|\w+\.\w+\(.*\)\s*;?$|class |import |from \S+ import|function\b|const |let |var |return\b|if\s*\(|for\s*\(|for \w+ in |while\s*\(|public |private |#include|SELECT\b.*\bFROM\b|raise |try:|except\b|\}|\{|.*[;{]\s*$|.*=>|.*\):\s*$)/;
  let pos = 0, run = [], lines = text.split('\n');
  const flush = () => { if (run.length >= 3) add('code', run[0][0], run[run.length - 1][1]); run = []; };
  for (const ln of lines) { const st = pos, en = pos + ln.length; if (ln.trim() && (codeLine.test(ln) || (run.length && /^(?:\s{4,}|\t)\S/.test(ln)))) run.push([st, en]); else if (ln.trim()) flush(); pos = en + 1; }
  flush();
  // resolve overlaps: keep higher-priority (then longer) span
  f.sort((a, b) => a.s - b.s || PRIO.indexOf(a.det) - PRIO.indexOf(b.det) || (b.e - b.s) - (a.e - a.s));
  const out = [];
  for (const x of f) {
    const last = out[out.length - 1];
    if (x.det === 'code') { out.push(x); continue; }
    const clash = out.find(o => o.det !== 'code' && x.s < o.e && o.s < x.e);
    if (clash) { if (PRIO.indexOf(x.det) < PRIO.indexOf(clash.det)) out.splice(out.indexOf(clash), 1, x); continue; }
    out.push(x);
  }
  out.sort((a, b) => a.s - b.s);
  const pii = out.filter(x => ['email', 'phone', 'il_id'].includes(x.det)).length;
  if (pii >= 10) out.push({ det: 'bulk_pii', s: -1, e: -1, v: pii + ' personal identifiers' });
  return out.filter(x => pol.detectors[x.det]?.on !== false);
}
function counts(findings) { const c = {}; for (const x of findings) c[x.det] = (c[x.det] || 0) + 1; return c; }

/* ---------- policy engine ---------- */
function detLabel(pol, d) { return pol.detectors[d]?.label || DET[d].label; }
function evaluate(cnt, dept, destId, pol = S.policy, trace = false) {
  const tier = DEST[destId].tier, per = [];
  for (const d of DETECTORS.map(x => x.id)) {
    const n = cnt[d] || 0; if (!n) continue;
    const cfg = pol.detectors[d]; if (cfg && cfg.on === false) continue;
    const label = detLabel(pol, d);
    if (n < (cfg?.min || 1)) { per.push({ det: d, n, label, action: 'allow', rule: null, src: 'below threshold', why: `Below the detection threshold (${cfg.min}).`, below: true, checks: [] }); continue; }
    let hit = null; const checks = [];
    for (const r of pol.rules) {
      if (r.det !== d) continue;
      let miss = !r.on ? 'rule disabled' : r.depts.length && !r.depts.includes(dept) ? `department is not ${r.depts.map(x => DEPT[x]).join(' / ')}` : r.dests.length && !r.dests.includes(destId) ? `destination is not ${r.dests.map(x => DEST[x].name).join(' / ')}` : n < r.min ? `count ${n} is below ${r.min}` : '';
      if (trace) checks.push({ id: r.id, name: r.name, match: !miss, miss });
      if (!miss) { hit = r; break; }
    }
    let action = hit ? hit.action : pol.matrix[label][tier];
    let why = hit ? hit.why : defaultWhy(label, tier, action);
    if (action === 'substitute' && !DET[d].sub) { action = 'redact'; why += ' This can\'t be swapped for a fake safely, so it is removed instead.'; }
    per.push({ det: d, n, label, action, rule: hit ? hit.id : null, src: hit ? hit.id : `Default · ${label} × ${TIERS[tier]}`, why, checks });
  }
  const active = per.filter(p => !p.below);
  let action = 'allow', top = null;
  for (const p of active) if (SEV[p.action] > SEV[action] || (!top && SEV[p.action] === SEV[action] && p.action !== 'allow')) { action = p.action; top = p; }
  if (!top && active.length) top = active[0];
  const label = active.reduce((m, p) => LABELS.indexOf(p.label) > LABELS.indexOf(m) ? p.label : m, 'Public');
  const W = { Public: 0, Internal: 5, Confidential: 13, Restricted: 24 }, TM = { internal: .55, enterprise: 1, public: 1.6 };
  let score = 0; for (const p of active) score += W[p.label] * (1 + Math.log2(p.n)) * (p.det === 'bulk_pii' || p.det === 'secret' ? 1.6 : 1);
  score = Math.min(100, Math.round(score * TM[tier]));
  return { action, label, score, per, top, rule: top ? top.src : '', tier };
}
function defaultWhy(label, tier, action) {
  const where = { internal: 'the internal Harbor model', enterprise: 'approved enterprise AI tools', public: 'public AI tools' }[tier];
  if (action === 'allow') return `${label} information is allowed on ${where}.`;
  if (action === 'substitute') return `${label} details are swapped for realistic fake values before they go to ${where}.`;
  if (action === 'redact') return `${label} details are masked before they go to ${where}.`;
  if (action === 'approval') return `${label} information needs manager approval before it goes to ${where}.`;
  return `${label} information can't be sent to ${where}.`;
}
function summaryReason(ev, destId) {
  if (!ev.per.filter(p => !p.below).length) return 'Nothing sensitive was found. You can send this.';
  const t = ev.top; const name = DET[t.det].name.toLowerCase();
  const head = { allow: 'You can send this.', substitute: 'You can send this with safe substitutes. Real values are swapped for realistic fake ones, and the AI\'s answer can be switched back for you.', redact: 'You can send this once sensitive details are masked.', approval: 'This needs approval before it can be sent.', block: `This can't be sent to ${DEST[destId].name}.` }[ev.action];
  return `${head} It contains ${t.n > 1 ? t.n + ' items of ' : ''}${name}. ${t.why}`;
}
function redact(text, findings) {
  const seen = {}, parts = []; let pos = 0, html = '';
  const sp = findings.filter(x => x.s >= 0).sort((a, b) => a.s - b.s);
  for (const x of sp) {
    if (x.s < pos) continue;
    const tok = DET[x.det].tok, key = x.det + '|' + x.v; seen[tok] = seen[tok] || {}; if (!seen[tok][key]) seen[tok][key] = Object.keys(seen[tok]).length + 1;
    const t = x.det === 'code' ? `[CODE REMOVED: ${x.v.split('\n').length} lines]` : ['hr', 'medical', 'legal', 'label'].includes(x.det) ? `[${tok}]` : `[${tok}-${seen[tok][key]}]`;
    parts.push(text.slice(pos, x.s), t); html += esc(text.slice(pos, x.s)) + `<span class="tkn">${esc(t)}</span>`; pos = x.e;
  }
  parts.push(text.slice(pos)); html += esc(text.slice(pos));
  return { text: parts.join(''), html };
}
function highlight(text, findings) {
  let pos = 0, h = '';
  for (const x of findings.filter(x => x.s >= 0 && x.det !== 'code').sort((a, b) => a.s - b.s)) { if (x.s < pos) continue; h += esc(text.slice(pos, x.s)) + `<mark class="f L-${detLabel(S.policy, x.det)}">${esc(text.slice(x.s, x.e))}</mark>`; pos = x.e; }
  return h + esc(text.slice(pos)) + '\n';
}

/* ---------- client-side file text extraction (.txt .csv .md .docx .pdf) ---------- */
async function inflateRaw(u8, fmt = 'deflate-raw') { const ds = new DecompressionStream(fmt); const s = new Blob([u8]).stream().pipeThrough(ds); return new Uint8Array(await new Response(s).arrayBuffer()); }
async function docxText(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf); let i = 0;
  while (i < u8.length - 30 && dv.getUint32(i, true) === 0x04034b50) {
    const method = dv.getUint16(i + 8, true), csz = dv.getUint32(i + 18, true), nl = dv.getUint16(i + 26, true), xl = dv.getUint16(i + 28, true);
    const name = new TextDecoder().decode(u8.slice(i + 30, i + 30 + nl)), st = i + 30 + nl + xl;
    if (name === 'word/document.xml') { const raw = u8.slice(st, st + csz); const xml = new TextDecoder().decode(method === 8 ? await inflateRaw(raw) : raw); return xml.replace(/<\/w:p>/g, '\n').replace(/<w:tab\/>/g, '\t').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim(); }
    i = st + csz;
  }
  throw new Error('No document text found. Only simple .docx files are supported in this demo.');
}
async function pdfText(buf) {
  const u8 = new Uint8Array(buf), bin = new TextDecoder('latin1').decode(u8); let out = [];
  const re = /stream\r?\n/g; let m;
  while ((m = re.exec(bin))) {
    const st = m.index + m[0].length, en = bin.indexOf('endstream', st); if (en < 0) break;
    const dict = bin.slice(Math.max(0, m.index - 200), m.index);
    const lm = /\/Length (\d+)(?!\s+\d+\s+R)/.exec(dict); let data = u8.slice(st, lm ? st + +lm[1] : en); while (!lm && data.length && (data[data.length - 1] === 10 || data[data.length - 1] === 13)) data = data.slice(0, -1); let txt;
    try { txt = /FlateDecode/.test(dict) ? new TextDecoder('latin1').decode(await inflateRaw(data, 'deflate')) : new TextDecoder('latin1').decode(data); } catch { continue; }
    const lines = []; const tj = /\((?:\\.|[^\\)])*\)\s*Tj|\[(.*?)\]\s*TJ|T\*|Td|TD/g; let t, cur = '';
    while ((t = tj.exec(txt))) { if (t[0] === 'T*' || /T[dD]$/.test(t[0])) { if (cur) lines.push(cur); cur = ''; continue; } const body = t[1] != null ? (t[1].match(/\((?:\\.|[^\\)])*\)/g) || []).join('') : t[0]; cur += (body.match(/\((?:\\.|[^\\)])*\)/g) || []).map(s => s.slice(1, -1).replace(/\\([()\\])/g, '$1')).join(''); }
    if (cur) lines.push(cur); out.push(...lines);
    re.lastIndex = en;
  }
  if (!out.length) throw new Error('No extractable text. Scanned or complex PDFs need the server-side extractor.');
  return out.join('\n');
}
async function fileText(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (file.size > 2e6) throw new Error('Files over 2 MB are scanned by the server-side worker, which is not part of this demo.');
  if (['txt', 'csv', 'md', 'json', 'log', 'py', 'js', 'sql', 'yaml', 'yml'].includes(ext)) return await file.text();
  if (ext === 'docx') return await docxText(await file.arrayBuffer());
  if (ext === 'pdf') return await pdfText(await file.arrayBuffer());
  throw new Error(`.${ext} files aren't supported in this demo. Try .txt, .csv, .md, .docx or .pdf.`);
}
/* ---------- safe substitutes: format-preserving synthetic pseudonymization ---------- */
function hash32(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; }
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rngFor = key => mulberry32(hash32(S.salt + '|' + key));
const rint = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const SUB_DOMAIN = 'example.org', NATO = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'Juliet', 'Kilo', 'Lima', 'Mike'];
const QUASI = ['username', 'host', 'name', 'email', 'phone', 'il_id', 'date', 'amount', 'codename', 'iban'];
function mod97(s) { let m = 0; for (const ch of s) { const v = /\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55); for (const d of v) m = (m * 10 + +d) % 97; } return m; }
function refmt(orig, digits) { let i = 0; return orig.replace(/\d/g, () => digits[i++]); }
const sameShape = (v, r, keep = 4) => [...v].map((ch, i) => i < keep ? ch : /\d/.test(ch) ? rint(r, 0, 9) : /[A-Z]/.test(ch) ? String.fromCharCode(65 + rint(r, 0, 25)) : /[a-z]/.test(ch) ? String.fromCharCode(97 + rint(r, 0, 25)) : ch).join('');
const gens = {
  il_id(o, r) { for (;;) { const d = [rint(r, 1, 9)]; for (let i = 0; i < 7; i++) d.push(rint(r, 0, 9)); let t = 0; d.forEach((x, i) => { const v = x * (i % 2 ? 2 : 1); t += v > 9 ? v - 9 : v; }); const id = d.join('') + (10 - t % 10) % 10; if (ilIdOk(id) && id !== o) return id; } },
  card(o, r) { const n = o.replace(/\D/g, '').length; for (;;) { const d = [+o.replace(/\D/g, '')[0]]; for (let i = 1; i < n - 1; i++) d.push(rint(r, 0, 9)); for (let c = 0; c < 10; c++) { const s = d.join('') + c; if (luhn(s) && s !== o.replace(/\D/g, '')) return refmt(o, s); } } },
  iban(o, r) { const s = o.replace(/\s/g, '').toUpperCase(), cc = s.slice(0, 2); for (let t = 0; t < 20; t++) { const b = [...s.slice(4)].map(ch => /\d/.test(ch) ? rint(r, 0, 9) : String.fromCharCode(65 + rint(r, 0, 25))).join(''), ck = String(98 - mod97(b + cc + '00')).padStart(2, '0'), full = cc + ck + b; let i = 0; const out = [...o].map(ch => ch === ' ' ? ' ' : full[i++]).join(''); if (ibanOk(out) && out.replace(/\s/g, '') !== s) return out; } return o; },
  phone(o, r) { const ds = o.replace(/\D/g, ''), k = o.trim().startsWith('+') ? 5 : 3; let i = 0; return o.replace(/\d/g, () => { const x = i++; return x < k ? ds[x] : x < k + 3 ? '555' [x - k] : String(rint(r, 0, 9)); }); },
  secret(o, r) {
    if (/^AKIA/.test(o)) return 'AKIAFAKE' + sameShape(o.slice(8), r, 0).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
    if (/^(sk|rk)_(live|test)_/.test(o)) { const pre = o.match(/^(sk|rk)_(live|test)_/)[0]; return pre + 'FAKE' + sameShape(o.slice(pre.length + 4), r, 0); }
    if (/^gh[pousr]_/.test(o)) return o.slice(0, 4) + 'FAKE' + sameShape(o.slice(8), r, 0);
    if (/^eyJ/.test(o)) return o.split('.').map((p, i) => 'eyJ' + sameShape(p.slice(3), r, 0)).join('.');
    if (/^-----BEGIN/.test(o)) return '-----BEGIN FAKE PRIVATE KEY-----';
    if (!/^[A-Za-z0-9]+$/.test(o) && o.length >= 6) { const body = sameShape(o, r, 0); return ('FAKE' + body.slice(4)).slice(0, o.length); }
    return 'FAKE' + sameShape(o.slice(4), r, 0);
  },
  username(o, r) { const sep = (o.match(/[._-]/) || ['.'])[0]; for (let t = 0; t < 20; t++) { const u = pick(r, [...NAMES.M, ...NAMES.F]).toLowerCase() + sep + pick(r, NAMES.L).toLowerCase().replace(/[^a-z]/g, ''); if (u !== o.toLowerCase()) return u; } return 'user' + sep + 'fake'; },
  host(o, r) {
    if (/^\d+\.\d+\.\d+\.\d+$/.test(o)) { const p = o.split('.').map(Number); let ip; do { ip = '192.0.2.' + (1 + Math.floor(r() * 253)); } while (ip === o); void p; return ip; }
    const parts = o.split('.'), suffix = parts.slice(-1)[0], pre = ['db', 'app', 'svc', 'cache', 'api', 'batch'], nm = ['alpha', 'bravo', 'cedar', 'delta', 'ember', 'fjord', 'grove', 'harbor'];
    return pick(r, pre) + '-' + pick(r, nm) + '-' + String(1 + Math.floor(r() * 9)).padStart(2, '0') + '.' + suffix;
  },
  amount(o, r) {
    const m = o.match(/^(\D*?)(\d[\d,]*)(\.\d+)?(\D*)$/); if (!m) return o; const num = m[2].replace(/,/g, ''), v = +num, dec = m[3] || '';
    const zeros = Math.min(3, (num.match(/0+$/) || [''])[0].length, Math.max(0, num.length - 2)), unit = Math.pow(10, zeros);
    let f = .86 + r() * .28; if (Math.abs(f - 1) < .05) f += .07; let nv = Math.max(unit, Math.round(v * f / unit) * unit); if (nv === v) nv += unit;
    return m[1] + (m[2].includes(',') ? nv.toLocaleString('en-US') : String(nv)) + (dec ? '.' + String(Math.round(r() * 99)).padStart(2, '0') : '') + m[4];
  }
};
function parseDate(o) {
  let m;
  if ((m = o.match(/^(\d{4})-(\d\d)-(\d\d)$/))) return { y: +m[1], mo: +m[2], d: +m[3], f: 'iso' };
  if ((m = o.match(/^(\d{1,2})([./])(\d{1,2})\2(\d{4})$/))) return { y: +m[4], mo: +m[3], d: +m[1], f: 'dmy', sep: m[2], pad: m[1].length === 2 };
  if ((m = o.match(/^(\d{1,2})\s([A-Za-z]+)(\.?)\s(\d{4})$/))) { const mo = MONTHS.findIndex(x => x.toLowerCase().startsWith(m[2].toLowerCase().slice(0, 3))) + 1; if (mo) return { y: +m[4], mo, d: +m[1], f: 'txt', ab: m[2].length <= 3, dot: m[3] }; }
  return null;
}
function shiftDate(o, days) {
  const p = parseDate(o); if (!p) return null; const t = new Date(Date.UTC(p.y, p.mo - 1, p.d) + days * 864e5), y = t.getUTCFullYear(), mo = t.getUTCMonth() + 1, d = t.getUTCDate(), z = n => String(n).padStart(2, '0');
  return p.f === 'iso' ? `${y}-${z(mo)}-${z(d)}` : p.f === 'dmy' ? `${p.pad ? z(d) : d}${p.sep}${p.pad ? z(mo) : mo}${p.sep}${y}` : `${d} ${p.ab ? MONTHS[mo - 1].slice(0, 3) : MONTHS[mo - 1]}${p.dot} ${y}`;
}
function generalize(det, o) {
  const l = o.toLowerCase();
  if (det === 'label') return 'Draft';
  if (det === 'medical') return /mri|blood test/.test(l) ? 'a medical test' : /prescription|metformin/.test(l) ? 'a medication' : /icd|^[a-z]\d{2}/.test(l) ? 'a diagnosis code' : /disab/.test(l) ? 'a health status' : 'a medical condition';
  if (det === 'hr') return /perform/.test(l) ? 'evaluation' : /terminat|disciplin|dismiss/.test(l) ? 'an HR matter' : /leave/.test(l) ? 'leave' : 'pay';
  if (det === 'legal') return /indemn|liabil/.test(l) ? 'a contract clause' : /attorney|privileg/.test(l) ? 'a legal matter' : 'a contract term';
  return '[removed]';
}
const maskDisp = o => { const s = String(o).replace(/\s+/g, ' '); if (s.length <= 4) return '••••'; return s.slice(0, 2) + '•'.repeat(Math.min(s.length - 4, 7)) + s.slice(-2); };
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* Build the outbound version of a request. plan: det -> 'sub' | 'mask' | 'keep' */
function planFor(ev, maskAll) {
  const plan = {}; let any = false;
  for (const p of ev.per) { plan[p.det] = maskAll ? 'mask' : p.below ? 'keep' : p.action === 'substitute' ? 'sub' : p.action === 'redact' ? 'mask' : 'keep'; if (plan[p.det] === 'sub') any = true; }
  if (any) for (const d in plan) if (plan[d] === 'keep' && QUASI.includes(d)) plan[d] = 'sub';
  return plan;
}
function buildOutbound(text, findings, plan) {
  const sp = findings.filter(x => x.s >= 0 && x.det !== 'bulk_pii' && plan[x.det] && plan[x.det] !== 'keep').sort((a, b) => a.s - b.s);
  const origs = new Set(findings.filter(x => x.s >= 0).map(x => x.v)), words = new Set(); findings.forEach(x => { if (x.det === 'name' || x.det === 'codename') x.v.split(/\s+/).forEach(w => words.add(w)); });
  const ctx = { used: new Set(origs), names: {}, cn: 0 }, ent = new Map(), seenTok = {};
  const dts = sp.filter(x => x.det === 'date' && plan.date === 'sub'); let off = 9;
  for (let k = 0; k < 80; k++) { off = 9 + Math.floor(rngFor('date-offset' + (k ? k : ''))() * 80); if (dts.every(d => { const z = shiftDate(d.v, off); return z && !origs.has(z); })) break; }
  const mk = (x, mode) => {
    const k = x.det + '|' + x.v; if (ent.has(k)) return ent.get(k); const r = rngFor(k); let sub, rev = true;
    if (mode === 'mask') { const tok = DET[x.det].tok; seenTok[tok] = (seenTok[tok] || 0) + 1; sub = x.det === 'code' ? `[CODE REMOVED: ${x.v.split('\n').length} lines]` : ['hr', 'medical', 'legal', 'label'].includes(x.det) ? `[${tok}]` : `[${tok}-${seenTok[tok]}]`; rev = false; }
    else if (x.det === 'name') { const [f, ...rest] = x.v.split(/\s+/), l = rest.join(' '), g = NAMES.M.includes(f) ? 'M' : 'F'; let nf, nl, t = 0; do { nf = pick(r, NAMES[g].filter(n => n !== f)); nl = pick(r, NAMES.L.filter(n => n !== l)); t++; } while ((ctx.used.has(nf + ' ' + nl) || words.has(nf) || words.has(nl)) && t < 80); sub = nf + ' ' + nl; ctx.names[x.v] = { f, l, nf, nl }; }
    else if (x.det === 'email') { const [lp] = x.v.split('@'), parts = lp.split(/[._-]/); let local = null; for (const o in ctx.names) { const n = ctx.names[o]; if (parts.length >= 2 && parts[0].toLowerCase() === n.f.toLowerCase() && parts[1].toLowerCase() === n.l.toLowerCase().replace(/[^a-z]/g, '')) local = (nf => nf)(n.nf.toLowerCase() + (lp.match(/[._-]/) || ['.'])[0] + n.nl.toLowerCase().replace(/[^a-z]/g, '')); } if (!local) local = pick(r, [...NAMES.M, ...NAMES.F]).toLowerCase() + '.' + pick(r, NAMES.L).toLowerCase().replace(/[^a-z]/g, ''); sub = local + '@' + SUB_DOMAIN; for (let c = 2; ctx.used.has(sub); c++) sub = local + c + '@' + SUB_DOMAIN; }
    else if (x.det === 'codename') { let nm; do { nm = NATO[(hash32(S.salt + x.v) + ctx.cn++) % NATO.length]; } while (ctx.used.has(nm) || words.has(nm)); sub = (/^Project\s/.test(x.v) ? 'Project ' : '') + nm; ctx.used.add(nm); }
    else if (x.det === 'date') { sub = shiftDate(x.v, off); if (!sub) { sub = '[DATE]'; rev = false; } }
    else if (DET[x.det].sub === 1) { sub = gens[x.det](x.v, r); for (let t = 0; t < 40 && (origs.has(sub) || (x.det !== 'secret' && ctx.used.has(sub))); t++) sub = gens[x.det](x.v, r); }
    else { sub = generalize(x.det, x.v); rev = false; }
    ctx.used.add(sub); const e = { det: x.det, orig: x.v, sub, rev, mode, n: 0 }; ent.set(k, e); return e;
  };
  // names first so emails can follow them
  sp.filter(x => x.det === 'name' && plan[x.det] === 'sub').forEach(x => mk(x, 'sub'));
  const segs = []; let pos = 0;
  for (const x of sp) { if (x.s < pos) continue; if (x.s > pos) segs.push({ t: 'keep', v: text.slice(pos, x.s) }); const e = mk(x, plan[x.det]); e.n++; segs.push({ t: e.mode, v: e.sub, orig: x.v, det: x.det }); pos = x.e; }
  if (pos < text.length) segs.push({ t: 'keep', v: text.slice(pos) });
  // sweep: same value (or a name part) left over elsewhere in the text must be replaced too
  const sweeps = [];
  for (const e of ent.values()) { sweeps.push([e.orig, e]); if (e.det === 'name') { const n = ctx.names[e.orig]; if (n) { if (n.f.length > 2) sweeps.push([n.f, { ...e, orig: n.f, sub: n.nf, part: 1 }]); if (n.l.length > 2) sweeps.push([n.l, { ...e, orig: n.l, sub: n.nl, part: 1 }]); } } }
  sweeps.sort((a, b) => b[0].length - a[0].length); let swept = 0;
  for (const sg of segs) if (sg.t === 'keep') for (const [o, e] of sweeps) { if (o.length < 3) continue; const re = new RegExp('(?<![A-Za-z0-9])' + reEsc(o) + '(?![A-Za-z0-9])', e.det === 'name' ? 'gi' : 'g'); sg.v = sg.v.replace(re, () => { swept++; if (!e.part) e.n++; return e.sub; }); }
  const outText = segs.map(s => s.v).join('');
  const html = segs.map(s => s.t === 'keep' ? esc(s.v).replace(new RegExp([...ent.values()].filter(e => e.mode === 'sub').map(e => reEsc(esc(e.sub))).sort((a, b) => b.length - a.length).join('|') || '(?!)', 'g'), m => `<mark class="sb">${m}</mark>`) : s.t === 'sub' ? `<mark class="sb">${esc(s.v)}</mark>` : `<span class="tkn">${esc(s.v)}</span>`).join('');
  let oh = ''; pos = 0; for (const x of sp) { if (x.s < pos) continue; oh += esc(text.slice(pos, x.s)) + `<mark class="f L-${detLabel(S.policy, x.det)}">${esc(x.v)}</mark>`; pos = x.e; } oh += esc(text.slice(pos));
  const entries = [...ent.values()].filter(e => e.n > 0 || e.mode === 'mask');
  const leaks = entries.filter(e => e.orig.length >= 4 && outText.includes(e.orig)).map(e => e.orig);
  const revs = []; for (const e of entries) if (e.mode === 'sub' && e.rev) { revs.push({ sub: e.sub, orig: e.orig }); if (e.det === 'name') { const n = ctx.names[e.orig]; if (n) { revs.push({ sub: n.nf, orig: n.f }); revs.push({ sub: n.nl, orig: n.l }); } } }
  return { text: outText, html, origHtml: oh, entries, swept, leaks, revs, subCount: entries.filter(e => e.mode === 'sub').length, maskCount: entries.filter(e => e.mode === 'mask').length };
}

/* ---------- mapping vault (in-company, expires in 24 h) ---------- */
const VAULT_TTL = 24 * 3600e3;
function vaultSave(revs) { const id = 'vlt_' + hash32(S.salt + Date.now() + Math.random()).toString(16).padStart(8, '0'), v = { id, created: Date.now(), exp: Date.now() + VAULT_TTL, revs }; try { sessionStorage.setItem('sluice.vault.' + id, JSON.stringify(v)); } catch {} return v; }
function vaultGet(id) { try { const v = JSON.parse(sessionStorage.getItem('sluice.vault.' + id)); return v && v.exp > Date.now() ? v : null; } catch { return null; } }
function reidentify(text, revs) {
  const list = revs.slice().sort((a, b) => b.sub.length - a.sub.length), map = Object.fromEntries(list.map(r => [r.sub, r.orig]));
  if (!list.length) return { text, html: esc(text), n: 0 };
  const re = new RegExp('(?<![A-Za-z0-9])(' + list.map(r => reEsc(r.sub)).join('|') + ')(?![A-Za-z0-9])', 'g'); let n = 0, html = '', pos = 0, m;
  const out = text.replace(re, mm => { n++; return map[mm]; });
  while ((m = re.exec(text))) { html += esc(text.slice(pos, m.index)) + `<mark class="rid">${esc(map[m[0]])}</mark>`; pos = m.index + m[0].length; }
  return { text: out, html: html + esc(text.slice(pos)), n };
}
/* Simulated AI answer. It only ever sees (and so only ever repeats) the substitutes. */
function aiReply(out) {
  const g = d => out.entries.find(e => e.det === d && e.mode === 'sub')?.sub, name = g('name'), id = g('il_id'), cn = g('codename'), card = g('card'), iban = g('iban'), ph = g('phone'), em = g('email'), am = g('amount'), dt = g('date');
  if (![name, id, cn, card, iban, ph, em, am, dt].some(Boolean)) return 'Thanks for the details. Here is a short draft you can adapt:\n\nThe information has been reviewed and the next step is to confirm the request with the team and reply within two business days. Let me know if you would like a shorter or more formal version.';
  const L = [`Here is a draft reply you can adapt:`, '', name ? `Dear ${name.split(' ')[0]},` : 'Hello,', ''];
  L.push(`Thank you for getting in touch${cn ? ` about ${cn}` : ''}.${id ? ` We verified your details against ID ${id}.` : ''}${am ? ` We reviewed the figure of ${am} and will explain how it was calculated.` : ''}${dt ? ` You will hear from us by ${dt}.` : ''}`);
  if (card) L.push(`The charge on card ${card} has been flagged for review.`);
  if (iban) L.push(`If a refund is due, it will go to account ${iban}.`);
  if (ph || em) L.push(`We will contact you ${ph ? 'on ' + ph : ''}${ph && em ? ' or ' : ''}${em ? 'at ' + em : ''}.`);
  L.push('', 'Kind regards,', 'Customer Service');
  return L.join('\n');
}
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
/* ---------- policy admin ---------- */
function saveDraft() { LS.set('draft', S.draft); }
function diffCount() {
  const a = S.policy, b = S.draft; let n = 0;
  const ra = Object.fromEntries(a.rules.map(r => [r.id, JSON.stringify(r)])), rb = Object.fromEntries(b.rules.map(r => [r.id, JSON.stringify(r)]));
  for (const k of new Set([...Object.keys(ra), ...Object.keys(rb)])) if (ra[k] !== rb[k]) n++;
  if (a.rules.map(r => r.id).join() !== b.rules.map(r => r.id).join() && !n) n++;
  for (const l of LABELS) for (const t in TIERS) if (a.matrix[l][t] !== b.matrix[l][t]) n++;
  for (const d in a.detectors) if (JSON.stringify(a.detectors[d]) !== JSON.stringify(b.detectors[d])) n++;
  return n;
}
function draftBanner() {
  const n = diffCount();
  return n ? `<div class="alert warn" role="status">${ic('warn')}<div><b>${n} unpublished change${n > 1 ? 's' : ''}.</b> The draft is not enforced until you publish it as v${S.policy.version + 1}.</div><div class="r"><button class="btn sm" id="dImpact">Preview impact</button><button class="btn sm" id="dDiscard">Discard</button><button class="btn sm pri" id="dPub">Publish v${S.policy.version + 1}</button></div></div>`
    : `<div class="alert info" role="status">${ic('about')}<div>Enforcing <b>policy v${S.policy.version}</b>, published ${S.policy.published}. Edits are saved to a draft first, so you can preview their impact before anything changes for employees.</div></div>`;
}
function bindDraft(rer) {
  if ($('#dDiscard')) $('#dDiscard').onclick = () => { S.draft = clone(S.policy); saveDraft(); toast('Draft discarded'); rer(); };
  if ($('#dPub')) $('#dPub').onclick = () => { S.draft.version = S.policy.version + 1; S.draft.published = new Date().toISOString().slice(0, 10); S.policy = clone(S.draft); LS.set('policy', S.policy); saveDraft(); toast(`Policy v${S.policy.version} published. New requests use it now.`); rer(); };
  if ($('#dImpact')) $('#dImpact').onclick = () => { location.hash = '#/rules'; setTimeout(() => { const p = $('#impact'); if (p) { runImpact(); p.scrollIntoView({ block: 'start' }); $('#impH').focus(); } }, 60); };
}
const scopeTxt = (arr, map) => arr.length ? arr.map(x => map(x)).join(', ') : '<span class="muted">Any</span>';
function vRules(m) {
  const P = S.draft;
  m.innerHTML = page({
    crumbs: [['Sluice', '#/overview'], ['Policy'], ['Policy rules']], title: 'Policy rules',
    desc: 'Rules decide what happens to each finding, based on who is sending and where. Rules are checked top to bottom and the first match wins. If no rule matches, the label defaults from <a href="#/labels">Labels &amp; detectors</a> apply.',
    acts: `<button class="btn" id="rReset">Reset to defaults</button><button class="btn pri" id="rAdd">${ic('plus')}Add rule</button>`,
    body: `${draftBanner()}
    <section class="pn" aria-labelledby="hr1"><div class="pn-h"><h2 id="hr1">Rules</h2><span class="sub">${P.rules.length} rules · ${P.rules.filter(r => r.on).length} enabled</span></div>
      ${P.rules.length ? `<div class="tw" tabindex="0" role="region" aria-label="Policy rules table, scrollable"><table class="t"><caption class="sr">Policy rules in evaluation order</caption><thead><tr><th scope="col" class="num">#</th><th scope="col">Rule</th><th scope="col">Finding</th><th scope="col">Departments</th><th scope="col">Destinations</th><th scope="col" class="num">Min</th><th scope="col">Action</th><th scope="col">Status</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>
      ${P.rules.map((r, i) => `<tr><td class="num">${i + 1}</td><td class="wrap" style="min-width:220px"><span class="mono">${r.id}</span> ${esc(r.name)}</td><td class="nw">${DET[r.det].name}</td><td class="wrap">${scopeTxt(r.depts, x => DEPT[x])}</td><td class="wrap">${scopeTxt(r.dests, x => DEST[x].name)}</td><td class="num">${r.min}</td><td>${dBadge(r.action)}</td><td class="nw"><span class="st ${r.on ? 'ok' : 'mu'}"><i></i>${r.on ? 'Enabled' : 'Disabled'}</span></td>
        <td class="nw"><button class="btn sm" data-ed="${i}" aria-label="Edit ${r.id}">Edit</button> <button class="btn sm" data-up="${i}" aria-label="Move ${r.id} up" ${i ? '' : 'disabled'}>${ic('up')}</button> <button class="btn sm" data-dn="${i}" aria-label="Move ${r.id} down" ${i < P.rules.length - 1 ? '' : 'disabled'}><svg viewBox="0 0 20 20" aria-hidden="true" style="transform:rotate(180deg)">${ICON.up}</svg></button></td></tr>`).join('')}
      </tbody></table></div>` : `<div class="empty">${ic('rules')}<h3>No rules</h3><p>Every finding falls back to the label defaults.</p></div>`}</section>
    <section class="pn" id="impact" aria-labelledby="impH"><div class="pn-h"><h2 id="impH" tabindex="-1">Impact preview</h2><span class="sub">Replay the last 30 days of requests against the draft</span><div class="r"><button class="btn sm" id="runImp">Run replay</button></div></div><div class="pn-b" id="impB"><p class="muted" style="margin:0">Run a replay to see how many past requests would get a different decision under the draft policy. Nothing is enforced until you publish.</p></div></section>`
  });
  $('#rAdd').onclick = () => ruleDrawer(-1);
  $('#rReset').onclick = () => { if (!confirm('Reset the draft and the published policy to the original v16 defaults?')) return; S.policy = clone(DEFAULT_POLICY); S.draft = clone(DEFAULT_POLICY); LS.del('policy'); saveDraft(); toast('Policy reset to v15 defaults'); vRules(m); };
  $$('[data-ed]').forEach(b => b.onclick = () => ruleDrawer(+b.dataset.ed));
  const mv = (i, d) => { const r = P.rules.splice(i, 1)[0]; P.rules.splice(i + d, 0, r); saveDraft(); vRules(m); const btn = $(`[data-${d < 0 ? 'up' : 'dn'}="${i + d}"]:not([disabled])`) || $(`[data-ed="${i + d}"]`); btn.focus(); };
  $$('[data-up]').forEach(b => b.onclick = () => mv(+b.dataset.up, -1)); $$('[data-dn]').forEach(b => b.onclick = () => mv(+b.dataset.dn, 1));
  $('#runImp').onclick = runImpact;
  bindDraft(() => vRules(m)); focusMain();
}
function runImpact() {
  const b = $('#impB'); if (!b) return; b.innerHTML = '<div role="status" class="muted">Replaying events…</div>';
  setTimeout(() => {
    const cur = { allow: 0, substitute: 0, redact: 0, approval: 0, block: 0 }, nw = { ...cur }, changed = []; const evs = S.events.filter(e => e.i >= 0);
    for (const e of evs) { const a = evaluate(e.cnt, e.dept, e.dest, S.policy).action, z = evaluate(e.cnt, e.dept, e.dest, S.draft).action; cur[a]++; nw[z]++; if (a !== z) changed.push([e, a, z]); }
    const by = {}; changed.forEach(([e, a, z]) => { const k = `${DEPT[e.dept]}|${DEST[e.dest].name}|${a}|${z}`; by[k] = (by[k] || 0) + 1; });
    const top = Object.entries(by).sort((x, y) => y[1] - x[1]).slice(0, 8);
    b.innerHTML = `<p style="margin:0 0 12px"><b>${fmt(changed.length)}</b> of ${fmt(evs.length)} past requests (${pct(changed.length, evs.length).toFixed(1)}%) would get a different decision under the draft.</p>
    <div class="grid g2"><div class="tw" tabindex="0" role="region" aria-label="Decision totals, scrollable"><table class="t"><caption class="sr">Decision totals, published compared with draft</caption><thead><tr><th scope="col">Decision</th><th scope="col" class="num">Published v${S.policy.version}</th><th scope="col" class="num">Draft</th><th scope="col" class="num">Change</th></tr></thead><tbody>${ACTIONS.map(a => { const d = nw[a] - cur[a]; return `<tr><td>${dBadge(a)}</td><td class="num">${fmt(cur[a])}</td><td class="num">${fmt(nw[a])}</td><td class="num ${d > 0 && a !== 'allow' ? 'diff-add' : d < 0 && a !== 'allow' ? 'diff-dn' : ''}">${d > 0 ? '+' : ''}${fmt(d)}</td></tr>`; }).join('')}</tbody></table></div>
    ${top.length ? `<div class="tw" tabindex="0" role="region" aria-label="Largest changes, scrollable"><table class="t"><caption class="sr">Largest changes by department and destination</caption><thead><tr><th scope="col">Department</th><th scope="col">Destination</th><th scope="col">From → to</th><th scope="col" class="num">Requests</th></tr></thead><tbody>${top.map(([k, v]) => { const [dp, ds, a, z] = k.split('|'); return `<tr><td>${dp}</td><td class="nw">${ds}</td><td class="nw">${dBadge(a)} → ${dBadge(z)}</td><td class="num">${fmt(v)}</td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty"><h3>No change</h3><p>The draft decides every past request the same way.</p></div>'}</div>`;
  }, 30);
}
function ruleDrawer(i) {
  const P = S.draft, isNew = i < 0, r = isNew ? { id: 'R-' + (Math.max(...P.rules.map(x => +x.id.slice(2)), 100) + 1), name: '', det: 'email', depts: [], dests: [], min: 1, action: 'redact', on: true, why: '' } : clone(P.rules[i]);
  const prev = document.activeElement, w = document.createElement('div');
  w.innerHTML = `<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="dTitle"><div class="dh"><h2 id="dTitle">${isNew ? 'Add rule' : 'Edit rule ' + r.id}</h2><button class="xbtn" id="dX" aria-label="Close">${ic('x')}</button></div>
    <form class="db" id="rf" novalidate>
      <label class="fld"><span>Rule name</span><input class="inp" name="rname" required value="${esc(r.name)}" aria-describedby="nmH"><small id="nmH">Short and specific, for example "Sales may share contact lists with Lumen".</small></label>
      <label class="fld"><span>Finding</span><select class="inp" name="det">${DETECTORS.map(d => `<option value="${d.id}" ${d.id === r.det ? 'selected' : ''}>${d.name}</option>`).join('')}</select></label>
      <fieldset class="fld" style="border:0;padding:0"><legend style="font-size:12.5px;font-weight:600;margin-bottom:4px">Departments</legend><div class="ck">${DEPTS.map(([k, n]) => `<label><input type="checkbox" name="dp" value="${k}" ${r.depts.includes(k) ? 'checked' : ''}>${n}</label>`).join('')}</div><small>Leave all unchecked to apply to every department.</small></fieldset>
      <fieldset class="fld" style="border:0;padding:0"><legend style="font-size:12.5px;font-weight:600;margin-bottom:4px">Destinations</legend><div class="ck">${DESTS.map(d => `<label><input type="checkbox" name="ds" value="${d.id}" ${r.dests.includes(d.id) ? 'checked' : ''}>${d.name}</label>`).join('')}</div><small>Leave all unchecked to apply to every destination.</small></fieldset>
      <label class="fld"><span>Minimum count</span><input class="inp" type="number" min="1" max="999" name="min" value="${r.min}" style="width:120px"><small>The rule applies when the finding appears at least this many times.</small></label>
      <label class="fld"><span>Action</span><select class="inp" name="ract">${ACTIONS.map(a => `<option value="${a}" ${a === r.action ? 'selected' : ''}>${ANAME[a]}</option>`).join('')}</select></label>
      <label class="fld"><span>Reason shown to the employee</span><textarea class="inp" name="why" rows="3">${esc(r.why)}</textarea><small>Plain language. Explain the risk, not the rule.</small></label>
      <label class="ck" style="margin-bottom:8px"><label><input type="checkbox" name="on" ${r.on ? 'checked' : ''}>Enabled</label></label>
      <div id="fErr" role="alert"></div>
    </form>
    <div class="df">${isNew ? '' : '<button class="btn dan" id="dDel" style="margin-right:auto">Delete rule</button>'}<button class="btn" id="dCancel">Cancel</button><button class="btn pri" id="dSave">Save to draft</button></div></div>`;
  document.body.append(w); $('#main').inert = true; $('#side').inert = true; $('#top').inert = true;
  const close = () => { w.remove(); $('#main').inert = false; $('#side').inert = false; $('#top').inert = false; prev?.focus?.(); };
  const f = $('#rf'); f.rname.focus();
  w.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'Tab') { const fo = $$('button,input,select,textarea', w).filter(x => !x.disabled); if (e.shiftKey && document.activeElement === fo[0]) { e.preventDefault(); fo.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === fo.at(-1)) { e.preventDefault(); fo[0].focus(); } } });
  $('#dX').onclick = close; $('#dCancel').onclick = close;
  if ($('#dDel')) $('#dDel').onclick = () => { P.rules.splice(i, 1); saveDraft(); close(); vRules($('#main')); toast(`${r.id} removed from the draft`); $('#rAdd').focus(); };
  $('#dSave').onclick = () => {
    const nm = f.rname.value.trim(), why = f.why.value.trim(), min = +f.min.value;
    if (!nm || !why || !(min >= 1)) { $('#fErr').innerHTML = `<div class="alert err">${ic('warn')}<div>Fill in ${[!nm && 'a rule name', !why && 'a reason for the employee', !(min >= 1) && 'a minimum count of 1 or more'].filter(Boolean).join(', ')}.</div></div>`; (!nm ? f.rname : !why ? f.why : f.min).focus(); return; }
    Object.assign(r, { name: nm, why, min, det: f.det.value, action: f.ract.value, on: f.on.checked, depts: $$('input[name=dp]:checked', f).map(x => x.value), dests: $$('input[name=ds]:checked', f).map(x => x.value) });
    if (isNew) P.rules.unshift(r); else P.rules[i] = r; saveDraft(); close(); vRules($('#main')); toast(`${r.id} saved to draft${isNew ? ' at the top of the list' : ''}`); ($(`[data-ed="${isNew ? 0 : i}"]`) || $('#rAdd')).focus();
  };
}
function vLabels(m) {
  const P = S.draft;
  m.innerHTML = page({
    crumbs: [['Sluice', '#/overview'], ['Policy'], ['Labels & detectors']], title: 'Labels &amp; detectors',
    desc: 'The label taxonomy sets the default action for each sensitivity level and destination tier. Detectors find sensitive content and assign it a label. Changes go to the draft.',
    body: `${draftBanner()}
    <section class="pn" aria-labelledby="hl1"><div class="pn-h"><h2 id="hl1">Label taxonomy and default actions</h2><span class="sub">Used when no rule matches</span></div>
      <div class="tw" tabindex="0" role="region" aria-label="Label taxonomy, scrollable"><table class="t mx"><caption class="sr">Default action by label and destination tier</caption><thead><tr><th scope="col">Label</th><th scope="col" style="text-align:left">Meaning</th>${Object.entries(TIERS).map(([k, v]) => `<th scope="col">${v}<br><span class="muted" style="font-weight:400">${DESTS.find(d => d.tier === k).name}</span></th>`).join('')}</tr></thead>
      <tbody>${LABELS.map(l => `<tr><th scope="row">${lBadge(l)}</th><td class="wrap" style="text-align:left;min-width:220px">${LDESC[l]}</td>${Object.keys(TIERS).map(t => `<td class="ruleact"><label class="sr" for="mx-${l}-${t}">${l} to ${TIERS[t]}</label><select class="inp" id="mx-${l}-${t}" data-l="${l}" data-t="${t}" style="width:auto">${ACTIONS.map(a => `<option value="${a}" ${P.matrix[l][t] === a ? 'selected' : ''}>${ANAME[a]}</option>`).join('')}</select></td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
    <section class="pn" aria-labelledby="hl2"><div class="pn-h"><h2 id="hl2">Detector catalog</h2><span class="sub">${DETECTORS.length} detectors · runs in the classifier service</span></div>
      <div class="tw" tabindex="0" role="region" aria-label="Detector catalog, scrollable"><table class="t"><caption class="sr">Detectors with method, label, threshold and status</caption><thead><tr><th scope="col">Detector</th><th scope="col">Method</th><th scope="col">Example (synthetic)</th><th scope="col">Label</th><th scope="col">Threshold</th><th scope="col">Enabled</th></tr></thead>
      <tbody>${DETECTORS.map(d => { const c = P.detectors[d.id]; return `<tr><td class="nw"><b style="font-weight:500">${d.name}</b><br><span class="mono muted">${d.id}</span></td><td class="wrap" style="min-width:220px">${esc(d.method)}</td><td class="mono wrap">${esc(d.ex)}</td>
        <td class="ruleact"><label class="sr" for="dl-${d.id}">Label for ${d.name}</label><select class="inp" id="dl-${d.id}" data-dl="${d.id}" style="width:auto">${LABELS.map(l => `<option ${c.label === l ? 'selected' : ''}>${l}</option>`).join('')}</select></td>
        <td class="ruleact"><label class="sr" for="dm-${d.id}">Threshold for ${d.name}</label><input class="inp" type="number" min="1" max="99" id="dm-${d.id}" data-dm="${d.id}" value="${c.min}" style="width:72px;height:28px"></td>
        <td><label class="ck"><label><input type="checkbox" data-don="${d.id}" ${c.on ? 'checked' : ''}><span class="sr">Enable ${d.name}</span>${c.on ? 'On' : 'Off'}</label></label></td></tr>`; }).join('')}</tbody></table></div></section>`
  });
  const keep = fn => e => { const id = e.target.id; fn(e); saveDraft(); vLabels(m); const el = document.getElementById(id) || $(`[data-don="${e.target.dataset.don}"]`); el?.focus(); };
  $$('select[data-l]').forEach(s => s.onchange = keep(e => { P.matrix[s.dataset.l][s.dataset.t] = s.value; }));
  $$('select[data-dl]').forEach(s => s.onchange = keep(() => { P.detectors[s.dataset.dl].label = s.value; }));
  $$('input[data-dm]').forEach(s => s.onchange = keep(() => { P.detectors[s.dataset.dm].min = Math.max(1, +s.value || 1); }));
  $$('input[data-don]').forEach(s => s.onchange = keep(() => { P.detectors[s.dataset.don].on = s.checked; }));
  bindDraft(() => vLabels(m)); focusMain();
}
S.sb = { dept: 'cs', dest: 'lumen', text: TEXT_SAMPLES[0][2], draft: false };
function vSandbox(m) {
  const B = S.sb;
  m.innerHTML = page({
    crumbs: [['Sluice', '#/overview'], ['Policy'], ['Policy sandbox']], title: 'Policy sandbox',
    desc: 'Test a policy before employees meet it. Pick who is sending and where, paste content, and see exactly which rule decides each finding.',
    body: `<div class="grid g23"><section class="pn" aria-labelledby="hsb"><div class="pn-h"><h2 id="hsb">Test input</h2></div><div class="pn-b">
      <div class="grid g2" style="gap:12px"><label class="fld"><span>Department</span><select class="inp" id="sbD">${DEPTS.map(([k, n]) => `<option value="${k}" ${k === B.dept ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="fld"><span>Destination</span><select class="inp" id="sbT">${DESTS.map(d => `<option value="${d.id}" ${d.id === B.dest ? 'selected' : ''}>${d.name} (${TIERS[d.tier]})</option>`).join('')}</select></label></div>
      <label class="fld"><span>Policy</span><select class="inp" id="sbP"><option value="pub">Published v${S.policy.version}</option><option value="draft" ${B.draft ? 'selected' : ''}>Draft${diffCount() ? ` (${diffCount()} changes)` : ' (same as published)'}</option></select></label>
      <label class="fld"><span>Content</span><textarea class="inp mono" id="sbX" rows="9">${esc(B.text)}</textarea></label>
      <label class="fld"><span>Load a test case</span><select class="inp" id="sbS"><option value="">Choose…</option>${TEXT_SAMPLES.map(s => `<option value="${s[0]}">${esc(s[1])}</option>`).join('')}</select></label>
    </div></section><div id="sbOut" aria-live="polite"></div></div>`
  });
  const run = () => {
    const P = B.draft ? S.draft : S.policy, fs = scan(B.text, P), cnt = counts(fs), ev = evaluate(cnt, B.dept, B.dest, P, true), act = ev.per, ob = buildOutbound(B.text, fs, planFor(ev, ev.action === 'block'));
    $('#sbOut').innerHTML = `<section class="pn" aria-labelledby="hso"><div class="pn-h"><h2 id="hso">Result</h2><div class="r">${dBadge(ev.action)}${lBadge(ev.label)}<span class="tier">Risk ${ev.score}</span></div></div><div class="pn-b"><p style="margin:0">${esc(summaryReason(ev, B.dest))}</p></div>
      ${act.length ? `<div class="tw" tabindex="0" role="region" aria-label="Evaluation trace, scrollable"><table class="t"><caption class="sr">Evaluation trace per finding</caption><thead><tr><th scope="col">Finding</th><th scope="col">Rules checked, in order</th><th scope="col">Action</th></tr></thead><tbody>${act.map(p => `<tr><td class="nw" style="vertical-align:top">${DET[p.det].name} ×${p.n}<br>${lBadge(p.label)}</td><td class="wrap" style="font-size:12.5px">${p.below ? 'Below threshold, ignored.' : (p.checks.map(c => `<div>${c.match ? '<b style="color:var(--ok)">Match</b>' : '<span class="muted">Skip</span>'} <span class="mono">${c.id}</span>${c.match ? '' : ` <span class="muted">· ${esc(c.miss)}</span>`}</div>`).join('') || '<span class="muted">No rules for this finding.</span>') + (p.rule ? '' : `<div><b>Default</b> · ${esc(p.src.replace('Default · ', ''))}</div>`)}</td><td style="vertical-align:top">${dBadge(p.action)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><p>No findings. Allowed everywhere.</p></div>`}</section>
      ${ob.entries.length ? `<section class="pn" aria-labelledby="hsp"><div class="pn-h"><h2 id="hsp">${ev.action === 'block' ? 'Masked preview' : 'What the AI would see'}</h2><span class="sub">${ob.subCount} substituted${ob.maskCount ? ' · ' + ob.maskCount + ' masked' : ''}</span><div class="r"><span class="st ${ob.leaks.length ? 'bl' : 'ok'}"><i></i>${ob.leaks.length ? 'Leak check failed' : 'Leak check passed'}</span></div></div><div class="pn-b"><pre class="redpv" tabindex="0" aria-label="Outbound text">${ob.html}</pre></div></section>` : ''}
      <section class="pn" aria-labelledby="hmx"><div class="pn-h"><h2 id="hmx">Same content, every department and destination</h2></div><div class="tw" tabindex="0" role="region" aria-label="Decision matrix, scrollable"><table class="t mx"><caption class="sr">Decision for each department and destination</caption><thead><tr><th scope="col">Department</th>${DESTS.map(d => `<th scope="col">${d.name}</th>`).join('')}</tr></thead><tbody>${DEPTS.map(([k, n]) => `<tr${k === B.dept ? ' style="background:var(--ac-bg)"' : ''}><th scope="row" style="font-weight:${k === B.dept ? 600 : 500}">${n}</th>${DESTS.map(d => `<td>${dBadge(evaluate(cnt, k, d.id, P).action)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="pn-b muted" style="font-size:12px;padding-top:8px;padding-bottom:10px">The identity of the sender changes the outcome. This is the IAM part of the policy.</div></section>`;
  };
  $('#sbD').onchange = e => { B.dept = e.target.value; run(); }; $('#sbT').onchange = e => { B.dest = e.target.value; run(); }; $('#sbP').onchange = e => { B.draft = e.target.value === 'draft'; run(); };
  let t; $('#sbX').oninput = e => { B.text = e.target.value; clearTimeout(t); t = setTimeout(run, 150); };
  $('#sbS').onchange = e => { const s = TEXT_SAMPLES.find(x => x[0] === e.target.value); if (s) { B.text = s[2]; $('#sbX').value = s[2]; run(); } e.target.value = ''; };
  run(); focusMain();
}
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

/* ---------- Demo video player (modal) ---------- */
const DEMO = { secs: 87, mp4: 'video/sluice_demo.mp4', vtt: 'video/sluice_demo.vtt', poster: 'video/poster.jpg', tr: 'video/transcript.json' };
const demoT = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function openDemo(opener) {
  if (document.getElementById('demoDlg')) return;
  const d = document.createElement('dialog'); d.id = 'demoDlg'; d.setAttribute('aria-labelledby', 'dvTitle');
  d.innerHTML = `<div class="wl-h"><div><h2 id="dvTitle">Watch the demo</h2><p>${DEMO.secs} seconds, recorded from this app: the live split screen, with the employee on the left and the gate working behind the scenes on the right, for a code upload and for a text with ID, card and salary, ending on the outcome screen. All data is synthetic.</p></div><button class="xbtn" id="dvX" aria-label="Close">${ic('x')}</button></div>
  <div class="dv-b"><video id="demoV" controls preload="metadata" playsinline poster="${DEMO.poster}" aria-label="Sluice demo video, ${DEMO.secs} seconds"><source src="${DEMO.mp4}" type="video/mp4"><track kind="captions" src="${DEMO.vtt}" srclang="en" label="Step descriptions (English)">Your browser can't play this video. <a href="${DEMO.mp4}">Download the MP4</a>.</video>
  <details class="dv-tr"><summary>Transcript</summary><ol id="demoTr" aria-label="Transcript, press a line to jump to it"><li class="muted">Loading…</li></ol></details></div>
  <div class="wl-f"><a class="btn" href="${DEMO.mp4}" download>${ic('dl')}Download MP4</a><span style="flex:1"></span><button class="btn pri" id="dvClose">Close</button></div>`;
  document.body.append(d);
  const v = d.querySelector('#demoV'); let url = null;
  const close = () => { v.pause(); d.close(); };
  d.addEventListener('close', () => { if (url) URL.revokeObjectURL(url); d.remove(); (opener && opener.isConnected ? opener : document.querySelector('.tb-demo'))?.focus(); });
  d.querySelector('#dvX').onclick = close; d.querySelector('#dvClose').onclick = close;
  d.addEventListener('click', e => { if (e.target === d) close(); });
  d.showModal(); v.focus();
  // Cloudflare Pages answers Range requests with the whole file, so a streamed video can't seek.
  // Load it once into a blob URL, which is seekable, so the transcript and the scrubber can jump.
  fetch(DEMO.mp4).then(r => r.ok ? r.blob() : Promise.reject()).then(blob => {
    if (!d.isConnected || v.dataset.blob) return;
    const t = v.currentTime, playing = !v.paused; v.dataset.blob = '1'; url = URL.createObjectURL(blob); v.src = url; v.load();
    v.addEventListener('loadedmetadata', () => { if (t > 0) v.currentTime = t; if (playing) v.play().catch(() => { }); }, { once: true });
  }).catch(() => { });
  fetch(DEMO.tr).then(r => r.json()).then(j => {
    const ol = d.querySelector('#demoTr'); if (!ol) return;
    ol.innerHTML = j.cues.map(c => `<li><button type="button" class="dv-seek" data-t="${c.start}"><span class="dv-t">${demoT(c.start)}</span><span><b>${esc(c.step)}</b> ${esc(c.text)}</span></button></li>`).join('');
    ol.querySelectorAll('.dv-seek').forEach(b => b.onclick = () => { v.currentTime = +b.dataset.t + 0.05; v.play().catch(() => { }); v.focus(); });
  }).catch(() => { const ol = d.querySelector('#demoTr'); if (ol) ol.innerHTML = '<li>The transcript could not be loaded.</li>'; });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-demo]'); if (b) { e.preventDefault(); openDemo(b); } });
