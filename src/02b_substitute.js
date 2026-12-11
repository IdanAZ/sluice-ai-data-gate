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
