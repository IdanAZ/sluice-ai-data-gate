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
