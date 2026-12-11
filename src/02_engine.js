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
