{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = s => esc(s).replace(/\[\[(.+?)\]\]/g, (_, c) => '<code>' + c + '</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const block = s => s.startsWith('pic:') ? PIC.html(s.slice(4)) : s.startsWith('sql:') ? `<pre>${esc(s.slice(4))}</pre>` : s.startsWith('f:') ? `<p class="formula">${fmt(s.slice(2))}</p>` : `<p>${fmt(s)}</p>`;
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const nf = (n, d = 2) => !isFinite(n) ? 'No limit' : (+n.toFixed(Math.abs(n) >= 1000 ? 0 : d)).toLocaleString('en-IN', { maximumFractionDigits: d }).replace('-', '−');
const unit = (n, u) => !isFinite(n) ? 'No limit' : u === '₹' ? (n < 0 ? '−₹' : '₹') + nf(Math.abs(n)) : nf(n) + (u === '%' ? '%' : u ? ' ' + u : '');
const app = $('#app'), DAY = 864e5, GOAL = 60;
const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

/* lessons by id */
const L = {}, E = {};
COURSES.forEach(c => c.lessons.forEach((l, i) => { l.id = l.id || c.id + '-' + (i + 1); l.c = c; l.n = i + 1; L[l.id] = l; l.do.forEach((e, j) => { e.id = l.id + '.' + j; e.l = l; E[e.id] = e; }); l.min ||= 6 + Math.round(l.do.reduce((s, e) => s + ({ num: 1, mc: 1, order: 1, sheet: 3, pivot: 2, sql: 4, tap: 1 })[e.k], 0)); }));

/* ---------- types of SQL ----------
   A question that is written the same way everywhere is one question, whatever the type. Where the answer differs, each type has its own:
   SQLite keeps the plain id (sql-7.0) and the others add their tag (sql-7.0@pg), so progress is kept for each type and old progress stays valid. */
const TYPES = Object.keys(Engines.TYPES), TAG = { postgres: 'pg', mysql: 'my' }, tn = t => Engines.TYPES[t].name;
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
Object.values(L).forEach(l => { l.base = l.do; l.time = l.min; l.do.forEach((e, j) => e.j = j); });
const SQLL = Object.values(L).filter(l => /^p?sql$/.test(l.c.id));
SQLL.forEach(l => {
  const V = VARY[l.id] || {}, months = V.months || {}; l.alt = {};
  l.text = (part, i, t) => { const b = part === 'ex' ? l.ex.s[i] : l.learn[i]; return V[part]?.[i]?.[t] ?? (t !== 'sqlite' && months[part]?.includes(i) ? inMonth(b, t) : b); };
  l.base.forEach((e, j) => Object.keys(TAG).forEach(t => {
    const v = V.do?.[j]?.[t] || (months.do?.includes(j) && { sol: inMonth(e.sol, t) }); if (!v) return;
    const x = { ...e, ...v, id: `${e.id}@${TAG[t]}`, type: t }; (l.alt[j] ||= {})[t] = x; E[x.id] = x;
  }));
});
const version = (l, j, t) => l.alt[j]?.[t] || l.base[j];
/* no choice saved means SQLite, which is what everyone learned before there was a choice */
const typesOn = (bits = docs.types?.on & 7 || 1) => TYPES.filter((_, i) => bits >> i & 1);
const only = l => l.type && !typesOn().includes(l.type);
/* the questions of every SQL lesson, for the chosen types */
const setTypes = T => SQLL.forEach(l => {
  if (l.type) { l.do.forEach(e => e.types = [l.type]); return; }
  l.do = l.base.flatMap((_, j) => { const seen = []; T.forEach(t => { const e = version(l, j, t); if (!seen.includes(e)) { e.types = []; seen.push(e); } e.types.push(t); }); return seen; });
  l.min = l.time + 3 * (l.do.length - l.base.length);
});
const saveTypes = T => { put('types', { on: T.reduce((n, t) => n | 1 << TYPES.indexOf(t), 0) }); Object.keys(drafts).forEach(k => { if (/^ui\.p?sql-/.test(k)) delete drafts[k]; }); LS.set('il.drafts', drafts); };
const isSQL = id => TRACKS.some(t => /sql$/.test(t.id) && t.all.includes(id));
const sqlDone = () => Object.keys(docs).some(k => /^e\.p?sql-/.test(k) && docs[k].s);

/* ---------- saved work: one small record per question, always kept in this browser ---------- */
const LS = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
const docs = LS.get('il.docs', {}), dirty = new Set(LS.get('il.dirty', []));
let drafts = LS.get('il.drafts', {});
let syncText = '';
const sync = t => { syncText = t; document.querySelectorAll('.sync').forEach(x => x.textContent = t); };
const keep = () => { LS.set('il.docs', docs); LS.set('il.dirty', [...dirty]); };
const same = (a, b) => { const k = o => JSON.stringify(Object.keys(o || {}).sort().map(x => [x, o[x]])); return k(a) === k(b); };
function merge(id, a, b) {
  if (!a || !b) return a || b;
  const n = (a.t || 0) >= (b.t || 0) ? a : b;
  if (id.startsWith('e.')) { const m = { ...n }, s = Math.max(a.s || 0, b.s || 0), f = Math.min(a.f || Infinity, b.f || Infinity); if (s) m.s = s; if (isFinite(f)) m.f = f; return m; }
  if (id.startsWith('d.')) return { ...n, x: Math.max(a.x || 0, b.x || 0) };
  return n;
}
function put(id, v) { docs[id] = JSON.parse(JSON.stringify({ ...v, t: Date.now() })); dirty.add(id); keep(); flush(); }

/* ---------- optional login: the same records, kept in Supabase so that they follow you to other devices.
   The key below is the public one. Row-level security lets each person read and change only their own row. ---------- */
const API = 'https://vdlitohqbrwiwltleach.supabase.co', KEY = 'sb_publishable_Kn940czUrzDbNQEKZQfgSw_W2x8Uz48';
let me = LS.get('il.me', null), running = null, timer = 0, lastSync = 0;
const HERE = 'Saved in this browser', LATER = 'Saved in this browser. Will sync when the connection is back';
async function call(path, { method = 'POST', body, token, prefer } = {}) {
  const r = await fetch(API + path, { method, signal: AbortSignal.timeout(12000), headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }), ...(prefer && { Prefer: prefer }) }, body: body && JSON.stringify(body) });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { }
  if (!r.ok) throw Object.assign(new Error('http'), { status: r.status, code: j?.error_code || j?.error || '' });
  return j;
}
const keepMe = v => { me = v; if (v) LS.set('il.me', v); else localStorage.removeItem('il.me'); };
const session = (j, name) => ({ token: j.access_token, refresh: j.refresh_token, exp: Date.now() + j.expires_in * 1000, id: j.user.id, name });
async function token() {
  const now = LS.get('il.me', null); if (now?.id === me?.id) me = now;                      // another tab may have renewed it
  if (me && me.exp < Date.now() + 60000) {
    try { keepMe(session(await call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: me.refresh } }), me.name)); }
    catch (e) { if (e.status === 400 || e.status === 401 || e.status === 403) { keepMe(null); sync('Logged out. Log in again to sync'); } throw e; }
  }
  if (!me) throw new Error('session');
  return me.token;
}
/* copies from the server are data, so keep only the fields the site knows, each with the right type */
const N = v => Number.isFinite(+v) ? +v : 0;
function clean(id, d) {
  if (!d || typeof d !== 'object') return null;
  const o = {}, nums = k => k.forEach(x => { if (d[x] !== undefined) o[x] = N(d[x]); }); nums(['t']);
  if (/^e\./.test(id) && (Object.hasOwn(E, id.slice(2)) || /^e\.[a-z]+-[\w-]{1,20}\.\d{1,2}(@[a-z]{2})?$/.test(id))) { nums(['s', 'f', 'n', 'm', 'r', 'rt']); if (o.s) o.s = Math.min(1, Math.max(0, o.s)); return o; }
  if (/^d\.\d{4}-\d\d-\d\d$/.test(id)) { nums(['x']); return o; }
  if (/^skip\.(sql|sheet)$/.test(id)) { nums(['x']); return o; }
  if (id === 'types') { o.on = N(d.on) & 7; return o.on ? o : null; }
  if (id === 'settings') { if ([1, 2, 3, 4].includes(+d.pace)) o.pace = +d.pace; o.rest = N(d.rest) ? 1 : 0; return o; }
  return null;
}
/* read the account, join it with this browser, write back what is new. Returns true when both sides match */
function syncNow() { return running ||= (async () => {
  if (!me) return false;
  sync('Syncing…');
  try {
    const t = await token(), who = me.id, rows = await call('/rest/v1/progress?select=data&user_id=eq.' + who, { method: 'GET', token: t });
    if (me?.id !== who) return false;
    const far = rows[0]?.data || {}, all = {}; let changed = false;
    Object.keys(far).forEach(id => { const c = clean(id, far[id]); if (!c) return; const m = merge(id, docs[id], c); if (!same(m, docs[id])) { docs[id] = { ...m }; changed = true; } });
    Object.keys(docs).forEach(id => { const c = clean(id, docs[id]); if (c) all[id] = c; });
    const sent = Object.keys(all), news = sent.some(id => !same(all[id], far[id])); dirty.clear(); keep();
    if (news) try { await call('/rest/v1/progress?on_conflict=user_id', { token: t, prefer: 'resolution=merge-duplicates,return=minimal', body: { user_id: who, data: all, updated_at: new Date().toISOString() } }); } catch (e) { sent.forEach(id => dirty.add(id)); keep(); throw e; }
    lastSync = Date.now(); sync('Synced to your account');
    if (changed && !isFocus(route()) && route() !== 'account') render(true);
    return true;
  } catch { if (me) { sync(LATER); clearTimeout(timer); timer = setTimeout(flush, 60000); } return false; }
})().finally(() => { running = null; if (dirty.size && me && Date.now() - lastSync < 5000) flush(); }); }
function flush() { if (!me) { dirty.clear(); LS.set('il.dirty', []); return; } clearTimeout(timer); timer = setTimeout(syncNow, 1200); }
const wipe = () => { Object.keys(docs).forEach(k => delete docs[k]); dirty.clear(); keep(); drafts = {}; LS.set('il.drafts', drafts); };
async function login(name, password, fresh) {
  name = name.trim().toLowerCase();
  if (fresh) await call('/functions/v1/account', { body: { action: 'signup', username: name, password } });
  const j = await call('/auth/v1/token?grant_type=password', { body: { email: name + '@data-reps.invalid', password } }), owner = LS.get('il.owner', null);
  if (owner && owner !== j.user.id) wipe();                                                  // this browser held someone else's progress
  LS.set('il.owner', j.user.id); keepMe(session(j, name)); await syncNow();
}
async function logout() {
  if (running) await running; if (!await syncNow()) return false;
  call('/auth/v1/logout?scope=local', { token: me.token }).catch(() => { }); keepMe(null); localStorage.removeItem('il.owner'); wipe(); sync(HERE); return true;
}
async function removeAccount() { await call('/functions/v1/account', { token: await token(), body: { action: 'delete' } }); keepMe(null); localStorage.removeItem('il.owner'); sync(HERE); }
function connect() {
  let works = true; try { localStorage.setItem('il.test', '1'); localStorage.removeItem('il.test'); } catch { works = false; }
  sync(works ? HERE : 'This browser blocks saving, so progress will be lost when you close the page');
  addEventListener('storage', e => { if (e.key === 'il.me') me = LS.get('il.me', null); if (e.key !== 'il.docs') return; const other = LS.get('il.docs', {}); if (!Object.keys(other).length) { Object.keys(docs).forEach(k => delete docs[k]); } Object.keys(other).forEach(id => { docs[id] = { ...merge(id, docs[id], other[id]) }; }); if (!isFocus(route()) && route() !== 'account') render(true); });
  addEventListener('online', () => me && syncNow());
  document.addEventListener('visibilitychange', () => { if (!me) return; if (document.hidden ? dirty.size : Date.now() - lastSync > 60000) syncNow(); });
  if (me) syncNow();
}

/* ---------- scores ---------- */
const ex = id => docs['e.' + id], sc = id => ex(id)?.s || 0;
const set = () => ({ pace: 2, rest: 1, ...docs.settings });
const lessonScore = l => l.do.reduce((s, e) => s + sc(e.id), 0) / l.do.length;
const lessonDone = l => l.do.every(e => sc(e.id) >= .5);
const doneAt = l => Math.max(...l.do.map(e => ex(e.id)?.f || ex(e.id)?.t || 0));
/* an introduction can be skipped. Its unfinished lessons then leave the course, and come back when asked */
const skipped = t => !!docs['skip.' + t.id]?.x;
const path = () => { setTypes(typesOn()); TRACKS.forEach(t => t.ids = t.all.filter(i => !only(L[i]) && (!skipped(t) || !t.intro.includes(i) || lessonDone(L[i])))); ORDER.splice(0, ORDER.length, ...TRACKS.flatMap(t => t.ids)); };
const skip = (t, x) => { put('skip.' + t.id, { x }); render(true); };
/* percent of the whole course, by practice finished */
const percent = plus => ORDER.reduce((n, i) => n + (plus?.has(i) ? 1 : lessonScore(L[i])), 0) / ORDER.length * 100;
const today = () => docs['d.' + iso()] || {};
const xp = n => put('d.' + iso(), { ...today(), x: (today().x || 0) + n });
const totalXP = () => Object.keys(docs).filter(k => k.startsWith('d.')).reduce((s, k) => s + (docs[k].x || 0), 0);
const level = () => 1 + Math.floor(totalXP() / 200);
function streak() { let n = 0, d = new Date(); d.setHours(12, 0, 0, 0); if (!today().x) d = new Date(+d - DAY); while (docs['d.' + iso(d)]?.x) { n++; d = new Date(+d - DAY); } return n; }
const REV = ['tap', 'num', 'mc', 'sheet', 'sql', 'pivot'];
const dueAt = d => (d.rt || d.t) + [d.m ? 1 : 3, 7, 14, 30][Math.min(3, d.r || 0)] * DAY;
const live = e => e.l.do.includes(e) && !only(e.l);
const due = () => Object.values(E).filter(e => REV.includes(e.k) && live(e) && ex(e.id)?.s && dueAt(ex(e.id)) <= Date.now() + DAY / 3).sort((a, b) => dueAt(ex(a.id)) - dueAt(ex(b.id)));
function record(e, ok, o = {}) {
  const p = ex(e.id) || {}, d = { ...p, n: (p.n || 0) + 1 };
  if (ok) {
    const s = o.s ?? (o.shown ? .5 : 1); d.s = Math.max(p.s || 0, s);
    if (!p.s) d.f = Date.now();
    if (o.review) { d.r = o.shown ? 0 : (p.r || 0) + 1; d.rt = Date.now(); }
    put('e.' + e.id, d);
    xp(p.s ? (o.review ? 5 : d.s > p.s ? 4 : 1) : o.shown ? 4 : p.m ? 7 : 10);
  } else { d.m = (p.m || 0) + 1; if (o.review) { d.r = 0; d.rt = Date.now(); } if (o.s) { d.s = Math.max(p.s || 0, o.s); if (!p.s) { d.f = Date.now(); } } put('e.' + e.id, d); if (o.s && !p.s) xp(4); }
}
const draft = (id, v) => { if (v === undefined) return drafts[id]; if (v) drafts[id] = v; else delete drafts[id]; LS.set('il.drafts', drafts); };

/* ---------- database, tables and pivots ---------- */
const opening = t => `<p class="mute">${Engines.ready(t) ? 'Running your query.' : t === 'sqlite' ? 'Opening the practice database. The first time takes a few seconds.' : `Opening ${tn(t)}. The first time it downloads ${Engines.TYPES[t].size}, so it can take a while.`}</p>`;
/* what to say after a question's number: which type of SQL it is checked in */
const inType = e => e.k !== 'sql' || !e.types || (e.types.length === 1 && e.types[0] === 'sqlite' && typesOn().length === 1) ? '' : e.types.length > 1 ? `, the same in ${list(e.types.map(tn))}` : `, in ${tn(e.types[0])}`;
const resTable = r => !r.columns.length ? '<p class="mute">No rows came back.</p>' : `<div class="scroll"><table class="res"><thead><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.values.slice(0, 12).map(v => `<tr>${v.map(x => `<td>${x == null ? '<i>NULL</i>' : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mute">${r.values.length} row${r.values.length === 1 ? '' : 's'}${r.values.length > 12 ? ', showing the first 12' : ''}</p>`;
const schemaHTML = () => `<details><summary>Tables and columns</summary><p class="mute">Tap a name to add it to your query. Sample data, made up for practice.</p>${Object.entries(SampleDB.schema).map(([t, c]) => `<div class="keys"><button data-i="${t}"><b>${t}</b></button>${c.map(x => x.split(' ')[0]).map(x => `<button data-i="${x}">${x}</button>`).join('')}</div>`).join('')}</details>`;
const insertAt = (inp, t) => { const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? a; inp.value = inp.value.slice(0, a) + t + inp.value.slice(b); inp.focus(); inp.setSelectionRange(a + t.length, a + t.length); inp.dispatchEvent(new Event('input')); };
const dshow = n => { const d = new Date((n - 25569) * DAY); return `${d.getUTCDate()} ${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const gridHTML = (g, o = {}) => { const w = Math.max(...g.map(r => r.length)); return `<div class="scroll"><table class="sheet${o.pick ? ' pick' : ''}"><thead><tr><th></th>${[...Array(w)].map((_, i) => `<th>${Formula.colName(i)}</th>`).join('')}</tr></thead><tbody>${g.map((r, i) => `<tr><th>${i + 1}</th>${[...Array(w)].map((_, j) => { const v = r[j]?.d != null ? dshow(r[j].d) : r[j] ?? '', id = Formula.colName(j) + (i + 1); return `<td data-c="${id}" class="${typeof v === 'number' ? 'n' : ''}${i === 0 ? ' h' : ''}">${typeof v === 'number' ? nf(v) : esc(v)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`; };
const calcPivot = (g, w) => {
  const H = g[0], ri = H.indexOf(w.rows), ci = H.indexOf(w.cols), vi = H.indexOf(w.vals); if (ri < 0 || vi < 0) return null;
  const uniq = i => i < 0 ? [''] : [...new Set(g.slice(1).map(r => r[i]))].sort((a, b) => a > b ? 1 : -1), R = uniq(ri), C = uniq(ci);
  const agg = rows => { const v = rows.map(r => r[vi]), n = v.filter(x => typeof x === 'number'), s = n.reduce((a, b) => a + b, 0); return !v.length ? '' : w.by === 'COUNTA' ? v.length : w.by === 'SUM' ? s : n.length ? s / n.length : '#DIV/0!'; };
  return { C, rows: R.map(r => [r, ...C.map(c => agg(g.slice(1).filter(x => x[ri] === r && (ci < 0 || x[ci] === c))))]) };
};
const PRAISE = ['Correct', 'That\'s right', 'Yes', 'Good, that works'];
const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
const solText = e => e.k === 'num' ? `<p>Answer: <b>${unit(e.a, e.u)}</b></p>` : e.k === 'sql' ? `<pre>${esc(pretty(e.sol))}</pre>` : e.k === 'sheet' ? `<pre>${esc(e.sol)}</pre>` : e.k === 'pivot' ? `<p>Rows: ${e.want.rows}. Columns: ${e.want.cols || 'none'}. Values: ${e.want.vals}. Summarise by: ${e.want.by}.</p>` : e.k === 'tap' ? `<p>${esc(partName(e, e.a))}</p>` : '';
const partName = (e, h) => e.pic ? PIC.name(e.pic, h) || 'a cell' : e.by === 'col' ? `the ${h} column` : e.by === 'row' ? `the row of ${e.tbl[h][1]}` : h.startsWith('col:') ? 'column ' + h.slice(4) : h.startsWith('row:') ? 'row ' + h.slice(4) : 'cell ' + h;
const pretty = q => q.replace(/ (FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|LEFT JOIN|JOIN) /g, (m, k, i, s) => { const open = (s.slice(0, i).match(/\(/g) || []).length - (s.slice(0, i).match(/\)/g) || []).length; return open || (k === 'JOIN' && s.slice(i - 5, i) === ' LEFT') ? m : '\n' + k + ' '; }).replace(/\) SELECT/, ')\nSELECT');

/* ---------- small pieces ---------- */
const PATHS = {
  home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', plan: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>', practice: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/>', progress: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1-4 4-6 7.500-6s6.500 2 7.500 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M14.500 5.500L8 12l6.500 6.500"/>', go: '<path d="M9.500 5.500L16 12l-6.500 6.500"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  sql: '<ellipse cx="12" cy="6" rx="7.500" ry="3"/><path d="M4.500 6v12c0 1.700 3.300 3 7.500 3s7.500-1.300 7.500-3V6M4.500 12c0 1.700 3.300 3 7.500 3s7.500-1.300 7.500-3"/>', sheets: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9.500h16M4 15h16M10 4v16"/>',
  cloud: '<path d="M7 18.500a4.500 4.500 0 0 1-.6-8.960 6 6 0 0 1 11.500 1.500A3.800 3.800 0 0 1 17.500 18.500z"/>', chart: '<path d="M4 20h16M7.500 16v-5M12 16V6M16.500 16v-8"/>', funnel: '<path d="M4 5h16l-6 7.500V19l-4-2v-4.500z"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M2.500 19h19"/>',
  review: '<path d="M5 12a7 7 0 0 1 12.300-4.600L20 10M20 4.500V10h-5.500M19 12a7 7 0 0 1-12.300 4.600L4 14M4 19.500V14h5.500"/>'
};
const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
const flame = '<svg class="i full" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.500 2c.6 3.600-1 5-2.600 7C8.900 8.500 8.600 7.500 8.700 6.300 6.300 8.300 5 10.900 5 13.800 5 18.300 8.100 22 12 22s7-3.300 7-7.800C19 9 15.500 5.500 12.500 2z"/></svg>';
const bolt = '<svg class="i full" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 2L4.500 13.500H11L10 22l9.500-12H13z"/></svg>';
const ring = (p, size, from = p) => { const r = 44, c = 2 * Math.PI * r;
  return `<div class="ring" style="width:${size}px" role="img" aria-label="${Math.round(p)} percent of the course done"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${r}"/><circle class="arc" cx="50" cy="50" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - from / 100)}" data-to="${c * (1 - Math.min(100, p) / 100)}"${p < .1 ? ' style="opacity:0"' : ''}/></svg><b>${Math.round(p)}<small>%</small></b></div>`; };
const sweep = root => setTimeout(() => root.querySelectorAll('.arc').forEach(a => a.style.strokeDashoffset = a.dataset.to), 80);
const meter = p => `<span class="meter"><i style="width:${Math.min(100, p)}%"></i></span>`;
/* a quiet drawing for the card, one per track */
const art = t => `<svg class="art" viewBox="0 0 220 150" aria-hidden="true">${{
  sql: `<g class="a1"><rect x="10" y="14" width="200" height="122" rx="14"/></g><g class="a2"><rect x="26" y="32" width="38" height="8" rx="4"/><rect x="88" y="32" width="50" height="8" rx="4"/><rect x="162" y="32" width="30" height="8" rx="4"/></g><g class="a3"><rect x="18" y="74" width="184" height="26" rx="7"/></g><g class="a2"><rect x="26" y="57" width="46" height="7" rx="3.500"/><rect x="88" y="57" width="34" height="7" rx="3.500"/><rect x="162" y="57" width="22" height="7" rx="3.500"/><rect x="26" y="111" width="34" height="7" rx="3.500"/><rect x="88" y="111" width="44" height="7" rx="3.500"/><rect x="162" y="111" width="26" height="7" rx="3.500"/></g><g class="a4"><rect x="26" y="83" width="42" height="8" rx="4"/><rect x="88" y="83" width="56" height="8" rx="4"/><rect x="162" y="83" width="32" height="8" rx="4"/></g>`,
  sheets: `<g class="a1"><rect x="10" y="14" width="200" height="122" rx="14"/></g><path class="al" d="M10 44h200M10 74h200M10 104h200M60 14v122M110 14v122M160 14v122"/><g class="a2"><rect x="70" y="25" width="26" height="7" rx="3.500"/><rect x="120" y="25" width="26" height="7" rx="3.500"/><rect x="170" y="25" width="26" height="7" rx="3.500"/><rect x="20" y="55" width="28" height="7" rx="3.500"/><rect x="20" y="85" width="22" height="7" rx="3.500"/><rect x="20" y="115" width="28" height="7" rx="3.500"/><rect x="82" y="55" width="18" height="7" rx="3.500"/><rect x="82" y="85" width="18" height="7" rx="3.500"/><rect x="132" y="55" width="18" height="7" rx="3.500"/></g><g class="a3"><rect x="110" y="74" width="50" height="30" rx="3"/></g><path class="as" d="M110 74h50v30h-50z"/><g class="a4"><rect x="122" y="85" width="26" height="8" rx="4"/><rect x="156" y="100" width="8" height="8" rx="2"/></g>`
}[t]}</svg>`;
/* bottom bar of a lesson: feedback on top, one main button */
function foot(host, btns, o = {}) {
  host.className = 'foot ' + (o.tone || '');
  if (!host.firstChild) host.innerHTML = '<div><div class="msg" role="status"></div><div class="btns"></div></div>';
  $('.msg', host).innerHTML = o.head ? `<strong>${o.tone === 'ok' ? icon('check') : ''}${esc(o.head)}</strong>${o.body || ''}` : '';
  const b = $('.btns', host); b.innerHTML = '';
  btns.filter(Boolean).forEach(([t, f, c = 'go', aria]) => { const x = el(`<button class="${c}"${aria ? ` aria-label="${aria}"` : ''}>${t}</button>`); x.onclick = f; b.append(x); });
}
let from = 'home';
/* full-screen layout for lessons and reviews */
function focus(close = '#' + from) {
  document.body.classList.add('focus');
  app.innerHTML = `<div class="top"><a class="ico" href="${close}" aria-label="Close">${icon('x')}</a><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div><span class="clk"></span></div><div class="stage" tabindex="-1"></div><div class="foot"></div>`;
  const bar = $('.prog'), i = $('i', bar);
  return { stage: $('.stage'), foot: $('.foot'), clk: $('.clk'), set: p => { i.style.width = p * 100 + '%'; bar.setAttribute('aria-valuenow', Math.round(p * 100)); } };
}
const enter = s => { s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); scrollTo({ top: 0 }); s.focus({ preventScroll: true }); };

/* ---------- exercises ---------- */
const SAMPLE = '<p class="mute">Sample data, made up for practice.</p>';
function exercise(e, stage, host, o = {}) {
  /* o.review, o.next(right) after a finished answer, o.tag above the question, o.skip */
  let shown = false, over = false;
  stage.innerHTML = `${o.tag ? `<p class="tag">${o.tag}</p>` : ''}<h2 class="q">${fmt(e.q)}</h2><div class="work"></div><div class="after"></div><div class="links"></div>`;
  const work = $('.work', stage), links = $('.links', stage), after = $('.after', stage);
  const link = (t, f) => { const b = el(`<button class="plain">${t}</button>`); b.onclick = f; links.append(b); return b; };
  const end = ok => foot(host, [['Continue', () => o.next(ok)]], { tone: ok ? 'ok' : 'no', head: ok ? shown ? 'Right, for half marks' : praise() : 'Not this one', body: `<p>${fmt(e.why)}</p>` });
  const win = (extra, a) => { if (over) return; over = true; record(e, true, { shown, review: o.review, a }); links.remove(); after.innerHTML = extra || ''; end(true); };
  let main = [];
  const idle = () => foot(host, main);
  const lose = (head, msg) => { if (!over && !shown) record(e, false, { review: o.review }); foot(host, main, { tone: 'no', head, body: msg ? `<p>${fmt(msg)}</p>` : '' }); $('.fx,.pv,.big', work)?.scrollIntoView({ block: 'nearest' }); };
  const ask = head => foot(host, main, { tone: 'tip', head });
  const help = () => {
    if (e.hint) link('Hint', ev => { after.innerHTML = `<div class="note"><b>Hint</b><p>${fmt(e.hint)}</p></div>`; ev.target.remove(); });
    link('Show the answer', ev => { shown = true; after.innerHTML = `<div class="note"><b>Answer</b>${solText(e)}<p>Enter it yourself to finish. It comes back in your review tomorrow.</p></div>`; if (!ex(e.id)?.m) record(e, false, { review: o.review }); ev.target.remove(); });
  };
  ({
    mc() {
      const h = [...e.id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7 + (ex(e.id)?.n || 0));
      const seq = e.opts.map((_, i) => i).sort((a, b) => ((h >> (a * 4)) % 16) - ((h >> (b * 4)) % 16) || a - b);
      const w = el('<div class="opts" role="radiogroup" aria-label="Answers"></div>'); let mine = -1; work.append(w);
      seq.forEach(i => { const b = el(`<button role="radio" aria-checked="false" data-i="${i}"><span class="mark"></span><span>${esc(e.opts[i])}</span></button>`); b.onclick = () => { if (over) return; mine = i; [...w.children].forEach(x => x.setAttribute('aria-checked', x === b)); idle(); }; w.append(b); });
      main = [['Check', () => { if (over) return; if (mine < 0) return ask('Choose an answer first');
        [...w.children].forEach(x => { x.disabled = true; if (x.dataset.i === '0') { x.classList.add('right'); $('.mark', x).innerHTML = icon('check'); } else if (+x.dataset.i === mine) { x.classList.add('wrong'); $('.mark', x).innerHTML = icon('x'); } });
        if (!mine) win(); else { over = true; links.remove(); record(e, false, { review: o.review, s: .5 }); end(false); } }]];
    },
    tap() {
      work.innerHTML = e.pic ? PIC.ask(e.pic) : `<div class="pic ask">${e.tbl ? PIC.table(e.tbl, { by: e.by }) : gridHTML(e.g)}</div>` + SAMPLE;
      if (e.g) { work.querySelectorAll('td').forEach(x => x.dataset.h = x.dataset.c); work.querySelectorAll('thead th').forEach((x, i) => i && (x.dataset.h = 'col:' + x.textContent)); work.querySelectorAll('tbody th').forEach(x => x.dataset.h = 'row:' + x.textContent); }
      let mine = ''; const P = [...work.querySelectorAll('[data-h]')].filter(x => x.dataset.h), mark = c => P.forEach(x => { x.classList.remove('picked', 'right'); if (x.dataset.h === mine) x.classList.add(c); });
      const pick = x => { if (over || !x?.dataset.h) return; mine = x.dataset.h; mark('picked'); idle(); };
      P.forEach((x, i) => { if (P.findIndex(y => y.dataset.h === x.dataset.h) === i) { x.tabIndex = 0; x.setAttribute('role', 'button'); x.setAttribute('aria-label', partName(e, x.dataset.h)); } });
      /* parts of a screenshot can be thin on a phone, so a tap up to 16 px outside a part still counts */
      const gap = (x, ev) => { const r = x.getBoundingClientRect(); return Math.hypot(Math.max(r.left - ev.clientX, 0, ev.clientX - r.right), Math.max(r.top - ev.clientY, 0, ev.clientY - r.bottom)); };
      work.onclick = ev => { const at = ev.target.closest('[data-h]'), near = !at && ev.target.closest('.frame') && P.map(x => [gap(x, ev), x]).sort((a, b) => a[0] - b[0])[0]; pick(at || (near && near[0] <= 16 ? near[1] : null)); }; work.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(ev.target.closest('[data-h]')); } };
      main = [['Check', () => { if (over) return; if (!mine) return ask('Tap a part of the picture first'); if (mine === e.a) { mark('right'); win(); } else lose('Not yet', `You tapped ${/^(the|cell|col|row|a) ?/.test(partName(e, mine)) ? partName(e, mine) : '**' + partName(e, mine) + '**'}. Try another one.`); }]]; help();
    },
    num() {
      const f = el(`<label class="big">${e.u === '₹' ? '₹' : ''}<input id="ans" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="0">${e.u && e.u !== '₹' ? esc(e.u) : ''}</label>`), inp = $('input', f); work.append(f);
      const check = () => { if (over) return; const v = parseFloat(inp.value.replace(/[,₹%\s]/g, '').replace('−', '-')); if (isNaN(v)) return ask('Type a number first');
        if (Math.abs(v - e.a) <= (e.tol ?? Math.max(.005, Math.abs(e.a) * .001))) win(); else lose('Not yet', Math.abs(v / 100 - e.a) < .01 || Math.abs(v * 100 - e.a) < .5 ? 'Close. Check the decimal place.' : 'Say in words what you divide by, then try again.'); };
      inp.onkeydown = k => k.key === 'Enter' && check(); main = [['Check', check]]; help();
    },
    order() {
      const seq = el('<ol class="seq" aria-label="Your order"></ol>'), pool = el('<div class="opts"></div>'); work.append(seq, pool);
      let mine = []; const mix = e.steps.map((s, i) => i).sort((a, b) => (a * 7 + 3) % e.steps.length - (b * 7 + 3) % e.steps.length || b - a); if (mix.every((x, i) => x === i)) mix.reverse();
      const draw = () => { seq.innerHTML = ''; pool.innerHTML = '';
        mine.forEach((i, k) => { const b = el(`<li><button aria-label="Remove: ${esc(e.steps[i])}"><b>${k + 1}</b><span>${esc(e.steps[i])}</span></button></li>`); b.firstChild.onclick = () => { if (!over) { mine = mine.filter(x => x !== i); draw(); idle(); } }; seq.append(b); });
        mix.filter(i => !mine.includes(i)).forEach(i => { const b = el(`<button>${esc(e.steps[i])}</button>`); b.onclick = () => { mine.push(i); draw(); idle(); }; pool.append(b); }); };
      work.prepend(el('<p class="mute">Tap them in order. Tap again to take one out.</p>'));
      main = [['Check', () => { if (mine.length < e.steps.length) return ask('Place every step first'); const k = mine.findIndex((x, i) => x !== i); if (k < 0) win(); else lose('Not yet', `The first ${k ? k + (k > 1 ? ' are' : ' is') + ' right' : 'step is not right'}. Tap a step to take it out.`); }]]; draw();
    },
    pivot() {
      work.innerHTML = gridHTML(e.g) + SAMPLE;
      const H = e.g[0], op = (a, n) => (n ? '<option value="">None</option>' : '<option value="">Choose</option>') + a.map(x => `<option>${x}</option>`).join('');
      const f = el(`<div class="pv"><label>Rows<select id="pr">${op(H)}</select></label><label>Columns<select id="pc">${op(H, 1)}</select></label><label>Values<select id="pv">${op(H)}</select></label><label>Summarise by<select id="pb"><option>SUM</option><option>COUNTA</option><option>AVERAGE</option></select></label></div>`), out = el('<div></div>'); work.append(f, out);
      const cfg = () => ({ rows: $('#pr', f).value, cols: $('#pc', f).value, vals: $('#pv', f).value, by: $('#pb', f).value });
      const draw = () => { const p = calcPivot(e.g, cfg()); out.innerHTML = p ? `<div class="scroll"><table class="res"><thead><tr><th>${esc(cfg().rows)}</th>${p.C.map(c => `<th>${esc(c || cfg().by + ' of ' + cfg().vals)}</th>`).join('')}</tr></thead><tbody>${p.rows.map(r => `<tr>${r.map(x => `<td>${typeof x === 'number' ? nf(x) : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="mute">Choose Rows and Values to see your pivot.</p>'; };
      f.onchange = () => { draw(); if (!over) idle(); }; draw();
      main = [['Check', () => { const p = calcPivot(e.g, cfg()); if (!p) return ask('Choose Rows and Values first'); if (JSON.stringify(p) === JSON.stringify(calcPivot(e.g, e.want))) win(); else lose('Not yet', cfg().rows !== e.want.rows ? 'Look at Rows. What do you want one line for?' : cfg().cols !== e.want.cols ? 'Rows are right. Look at Columns.' : 'Rows are right. Look at Values and how they are summarised.'); }]]; help();
    },
    sheet() {
      const [tr, tc] = Formula.cell(e.cell), n = e.fill || 0, g = e.g.map(r => r.slice()); while (g.length < tr + n + 1) g.push([]); g.forEach(r => { while (r.length < tc + 1) r.push(''); });
      work.innerHTML = gridHTML(g, { pick: 1 }) + `<div class="fx"><b>${e.cell}</b><input id="fx" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="=" aria-label="Formula for ${e.cell}"></div><div class="keys">${['=', '(', ')', ':', ',', '"', '$', '&', '>', '<', '/', '*'].map(c => `<button data-i="${esc(c)}">${esc(c)}</button>`).join('')}</div><p class="mute">Tap a cell to add it to your formula. Sample data, made up for practice.</p>`;
      const inp = $('#fx', work), td = i => $(`[data-c="${Formula.colName(tc)}${tr + 1 + i}"]`, work);
      inp.value = draft(e.id) || '';
      const val = () => { const v = inp.value.replace(/[“”]/g, '"').trim(); return v && v[0] !== '=' ? '=' + v : v; };
      const show = r => r.err ? r.err : typeof r.v === 'number' ? nf(r.v, 4) : typeof r.v === 'boolean' ? String(r.v).toUpperCase() : r.v;
      const live = () => { for (let i = 0; i <= n; i++) { const c = td(i); c.className = i ? 'f' : 't'; c.textContent = val().length > 1 ? show(Formula.calc(val(), g, i, 0)) : ''; } };
      inp.oninput = () => { draft(e.id, inp.value); live(); if (!over) idle(); }; live();
      work.onclick = ev => { const b = ev.target.closest('[data-i]'), c = ev.target.closest('td[data-c]'); if (b) insertAt(inp, b.dataset.i); else if (c && !c.matches('.t,.f')) { if (!inp.value) inp.value = '='; insertAt(inp, c.dataset.c); } };
      const check = () => {
        if (over) return; const v = val(); if (v.length < 2) return ask('Write a formula first');
        const a = Formula.calc(v, g), b = Formula.calc(e.sol, g);
        if (a.err && !Formula.same(a, b)) return lose(a.err, a.msg || 'Check the formula.');
        if (!Formula.same(a, b)) return lose('Not yet', `Your formula gives ${show(a)}. Check which cells you point at, and the condition.`);
        for (let i = 1; i <= n; i++) if (!Formula.same(Formula.calc(v, g, i, 0), Formula.calc(e.sol, g, i, 0))) return lose('Right in the first row, wrong when copied', `Row ${tr + 1 + i} now looks at the wrong cells. Use $ on the row numbers that must not move.`);
        const gap = g[0].findIndex(x => x === ''), wide = gap < 0 || gap > tc ? tc : gap, len = e.g.length, flip = g.map((r, i) => r.map((x, j) => i && i < len && j < wide ? g[len - i][j] : x));
        for (let i = 0; i <= n; i++) if (!Formula.same(Formula.calc(v, flip, i, 0), Formula.calc(e.sol, flip, i, 0))) return lose(i ? 'Right here by luck, wrong when copied' : 'Right here, but not if the rows are sorted differently', i ? `Row ${tr + 1 + i} misses part of the data, and the number only happens to match. Use $ on the row numbers that must not move.` : 'Check that your range covers every row of data.');
        const h = g.map((r, i) => r.map((x, j) => typeof x === 'number' ? Math.round(x * 1.37 + 3 + (i * 7 + j * 5) % 11) : x));
        if (!/[A-Za-z]\$?\d|[A-Za-z]:\$?[A-Za-z]/.test(v.replace(/"[^"]*"/g, '')) || !Formula.same(Formula.calc(v, h), Formula.calc(e.sol, h))) return lose('Right number, but it will not update', 'If the data changes, this breaks. Point at the cells and don\'t type the values.');
        inp.blur(); draft(e.id, ''); win('', v);
      };
      inp.onkeydown = k => { if (k.key === 'Enter') check(); };
      main = [['Check', check]]; help();
    },
    sql() {
      work.innerHTML = `${e.timer ? '<p class="mute tick"></p>' : ''}${schemaHTML()}<textarea id="sql" class="code" rows="6" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Your SQL query" placeholder="SELECT ..."></textarea><div class="keys">${['SELECT ', 'FROM ', 'WHERE ', 'GROUP BY ', 'ORDER BY ', 'JOIN ', 'COUNT(*)', "'"].map(c => `<button data-i="${esc(c)}">${esc(c.trim())}</button>`).join('')}</div><div class="out" role="status"></div>`;
      const inp = $('#sql', work), out = $('.out', work); inp.value = draft(e.id) || (!o.review && e.start) || ''; inp.oninput = () => { draft(e.id, inp.value); if (!over) idle(); };
      work.onclick = ev => { const b = ev.target.closest('[data-i]'); if (b) insertAt(inp, b.dataset.i); };
      const type = e.types?.[0] || 'sqlite'; let busy = false;
      const go = async check => {
        if (busy) return; const q = inp.value.replace(/[‘’]/g, "'").trim(); if (!q) return ask('Write a query first');
        out.innerHTML = opening(type); busy = true;
        try {
          await new Promise(r => setTimeout(r, 0));
          if (!check || over) { const r = await Engines.run(type, 7, q); if (!inp.isConnected) return; out.innerHTML = resTable(r); if (!over) idle(); out.scrollIntoView({ block: 'nearest' }); return; }
          const r = await Engines.check(type, q, e.sol, e.ordered); if (!inp.isConnected || over) return; out.innerHTML = resTable(r.out);
          if (r.ok) { inp.blur(); draft(e.id, ''); win(shown ? '' : `<details><summary>Compare with another way to write it</summary><pre>${esc(pretty(e.sol))}</pre></details>`, q); } else lose('Not yet', type === 'mysql' && /\|\|/.test(q.replace(/'[^']*'/g, '')) ? 'In MySQL, two lines mean OR, so they don\'t join text. Use [[CONCAT]].' : r.why);
          out.scrollIntoView({ block: 'nearest' });
        } catch (err) { if (!inp.isConnected) return; out.innerHTML = ''; const [head, text] = sqlError(err, type); if (check && !over && !err.load) lose(head, text); else foot(host, over ? [['Continue', () => o.next(true)]] : main, { tone: 'no', head, body: `<p>${fmt(text)}</p>` }); }
        finally { busy = false; }
      };
      inp.onkeydown = k => { if (k.key === 'Enter' && (k.ctrlKey || k.metaKey)) { k.preventDefault(); go(true); } };
      if (e.timer) { const c = $('.tick', work), t0 = Date.now(), tick = () => { const s = Math.floor((Date.now() - t0) / 1000); c.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}, aim for under ${e.timer} minutes`; }; tick(); const iv = setInterval(() => { if (!c.isConnected || over) return clearInterval(iv); tick(); }, 1000); }
      main = [['Run', () => go(false), ''], ['Check', () => go(true)]]; help();
    }
  })[e.k]();
  if (o.skip) link('Skip for now', o.skip);
  idle();
}
/* an error from the database, with a plain next step */
const FOREIGN = [['postgres', /\b(to_char|date_trunc|split_part|ilike)\b/i], ['mysql', /\b(date_format|datediff|substring_index|weekday|curdate)\b/i], ['sqlite', /\b(julianday|strftime)\b/i]];
function sqlHelp(m, type) {
  m = m.replace(/\bs(7|99)\./g, '').replace(/^You have an error in your SQL syntax.*?near /s, 'There is a mistake near ').replace(/\.$/, '');
  const f = FOREIGN.find(([t, re]) => t !== type && re.test(m) && /function|near/i.test(m)), word = f && f[1].exec(m)[0].toUpperCase();
  if (f) return `${m}. ${word} belongs to ${tn(f[0])}, and this one runs in ${tn(type)}.`;
  if (/function (substr|julianday|strftime)?.*\(date/i.test(m)) return `${m}. Dates are real dates here, not text. Use [[to_char]] to write one your way, and a minus sign to count days.`;
  return m + (/syntax|mistake near/i.test(m) ? '. The mistake is usually just before that word: a missing comma, or parts in the wrong order.' : /no such column|column .* does not exist|unknown column/i.test(m) ? '. Check the spelling, or put text values in single quotes.' : /no such table|relation .* does not exist|table .* doesn't exist/i.test(m) ? '. The tables are users, products, orders, events and experiments.' : /group by/i.test(m) ? '. Every column you show must be in GROUP BY, or inside a function such as SUM or COUNT.' : '.');
}
const sqlError = (e, type) => { const m = String(e.message || e); return e.load ? [`${tn(type)} did not open`, m] : e.slow ? ['That took too long', m] : ['The database could not read this', sqlHelp(m, type)]; };

/* ---------- the path ---------- */
const next = () => L[ORDER.find(id => !lessonDone(L[id]))];
const trackOf = id => TRACKS.find(t => t.all.includes(id));
const doneIn = ids => ids.filter(i => lessonDone(L[i])).length;
const LOOK = { sql: ['sql', 'sql'], psql: ['funnel', 'sql'], sheet: ['sheets', 'sheets'], xl: ['chart', 'sheets'] };  // icon, drawing
const dmy = (d, o = { day: 'numeric', month: 'long' }) => d.toLocaleDateString('en-GB', o);
function schedule() {
  const s = set(), rem = ORDER.filter(i => !lessonDone(L[i])), d0 = new Date(); d0.setHours(12, 0, 0, 0);
  const doneToday = ORDER.filter(i => lessonDone(L[i]) && iso(new Date(doneAt(L[i]))) === iso()).length, days = [];
  let k = 0, last = d0, d = d0;
  for (let g = 0; k < rem.length && g < 250; g++) {
    const off = d.getDay() === 0 && !!s.rest, take = rem.slice(k, k + (off ? 0 : Math.max(0, s.pace - (g ? 0 : doneToday)))); k += take.length;
    days.push({ d, off, take }); last = d; d = new Date(+d + DAY);
  }
  return { days, last, rem };
}

/* ---------- pages ---------- */
const route = () => decodeURIComponent(location.hash.slice(1)) || 'home';
const isFocus = r => /^(lesson-|review|query)/.test(r);
const page = html => { app.innerHTML = `<div class="page">${html}</div>`; sweep(app); };
const state = l => lessonDone(l) ? 'done' : l === next() ? 'now' : lessonScore(l) ? 'half' : '';
const lessonRow = (l, o = {}) => { const s = state(l); return `<li class="${s}"><a href="#lesson-${l.id}"><span class="node">${s === 'done' ? icon('check') : ''}</span><span><strong>${esc(l.t)}</strong>${o.sub ? `<small>${o.sub}</small>` : ''}</span><small>${s === 'done' ? 'Done' : l.min + ' min'}</small></a></li>`; };
const SHORT = 'Mo Tu We Th Fr Sa Su'.split(' ');
const PAGES = {
  home() {
    const nx = next(), d = today(), st = streak(), rv = due().length, t = nx && trackOf(nx.id), S = schedule(), begun = totalXP() > 0, intro = nx && t.intro.includes(nx.id);
    const mon = new Date(); mon.setHours(12, 0, 0, 0); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
    page(`<header class="hello"><div>${begun ? `<h1>Today</h1><p>${dmy(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>` : '<h1>Learn SQL, Sheets and Excel by doing</h1><p>No experience needed. Short lessons, then real practice that checks your answer. Free, no sign-up.</p>'}</div>${begun ? `<div class="stats"><span class="${st ? 'on' : ''}" title="Days in a row">${flame}<b>${st}</b><span class="sr">days in a row</span></span><span class="on2" title="Points today">${bolt}<b>${d.x || 0}</b><span class="sr">points today</span></span></div>` : ''}</header>
    <div class="cols"><div>${nx ? `<a class="hero" href="#lesson-${nx.id}"><span class="where">${esc(t.name)} <i>${ORDER.indexOf(nx.id) + 1} of ${ORDER.length}</i></span>${art(LOOK[t.id][1])}<strong>${esc(nx.t)}</strong><span class="why">${fmt(nx.why)}</span><span class="cta">${begun ? 'Continue' : 'Start'}<small>${nx.min} min</small></span></a>` : `<a class="hero" href="#query"><span class="where">All lessons done</span>${art('sql')}<strong>Ask the practice database your own questions</strong><span class="cta">Open</span></a>`}${intro ? '<button class="plain skip" id="skip">I know the basics. Skip the introduction</button>' : ''}
    ${rv ? `<a class="line" href="#review">${icon('review')}<span><strong>Review ${rv} question${rv > 1 ? 's' : ''}</strong><small>Before you forget them</small></span>${icon('go')}</a>` : ''}</div>
    <div class="side2"><a class="ready" href="#progress">${ring(percent(), 92)}<span><strong>${doneIn(ORDER)} of ${ORDER.length} lessons</strong><small>${S.rem.length ? 'Finished around ' + dmy(S.last) + ' at your pace' : 'You finished the course'}</small></span></a>
    <div class="week" role="img" aria-label="Practice this week">${SHORT.map((n, i) => { const k = iso(new Date(+mon + i * DAY)), on = docs['d.' + k]?.x; return `<span class="${on ? 'on' : ''} ${k === iso() ? 'today' : ''}"><i>${on ? icon('check') : ''}</i>${n}</span>`; }).join('')}</div>
    <a class="line sign" href="#account">${icon('cloud')}<span><strong>${me ? 'Synced across your devices' : 'Sync across your devices'}</strong><small>${me ? 'Logged in as ' + esc(me.name) : 'Optional. Log in and your progress follows you'}</small></span>${icon('go')}</a></div></div>
    <section><h2>The course</h2><ul class="tracks">${TRACKS.map(t => { const n = doneIn(t.ids); return `<li><a href="#track-${t.id}"><span class="tile">${icon(LOOK[t.id][0])}</span><span><strong>${esc(t.name)}</strong>${meter(n / t.ids.length * 100)}</span><small>${n}/${t.ids.length}</small></a></li>`; }).join('')}</ul></section>`);
    if (intro) $('#skip').onclick = () => skip(t, 1);
  },
  track(id) {
    const t = TRACKS.find(x => x.id === id); if (!t) return PAGES.home(); const n = doneIn(t.ids);
    page(`<a class="up" href="#home">${icon('back')}Today</a><header><h1>${esc(t.name)}</h1><p>${esc(t.goal)}</p><div class="count">${meter(n / t.ids.length * 100)}<small>${n} of ${t.ids.length} done</small></div>${isSQL(t.all.at(-1)) && (docs.types || sqlDone()) ? `<p class="mute kind">You are learning ${list(typesOn().map(tn))}. <a class="ext" href="#types">Add or change a type</a></p>` : ''}</header>${t.intro.length ? `<div class="group"><h2>New to this? Start here</h2>${t.intro.every(i => lessonDone(L[i])) ? '' : `<button class="plain" id="skip">${skipped(t) ? 'Bring it back' : 'Skip these'}</button>`}</div>${skipped(t) && !t.ids.some(i => t.intro.includes(i)) ? '<p class="mute">You skipped the introduction.</p>' : `<ol class="rail">${t.ids.filter(i => t.intro.includes(i)).map(i => lessonRow(L[i])).join('')}</ol>`}<div class="group"><h2>Lessons</h2></div>` : ''}<ol class="rail">${t.ids.filter(i => !t.intro.includes(i)).map(i => lessonRow(L[i])).join('')}</ol>`);
    if ($('#skip')) $('#skip').onclick = () => skip(t, skipped(t) ? 0 : 1);
  },
  lesson(id) {
    const l = L[id]; if (!l) return PAGES.home();
    if (isSQL(id) && !docs.types && !sqlDone()) return PAGES.types(id);
    /* a short text and the formula or query after it share a screen */
    const pairs = a => a.reduce((p, b, i) => { const q = p.at(-1); if (q && /^(sql|f|pic):/.test(b) && q.length === 1) q.push(i); else p.push([i]); return p; }, []);
    /* someone who did this lesson in another type sees only what is different, and answers only that */
    const T0 = typesOn(), missing = new Set(l.do.filter(e => !sc(e.id)).flatMap(e => e.types || [])), other = e => l.alt?.[e.j] && TYPES.some(t => version(l, e.j, t) !== e && sc(version(l, e.j, t).id));
    const again = !l.type && missing.size && l.do.every(e => sc(e.id) || other(e)), had = again ? TYPES.filter(t => l.alt && Object.keys(l.alt).some(j => sc(version(l, j, t).id))) : [], show2 = l.alt ? TYPES.filter(t => T0.includes(t) || had.includes(t)) : [];
    const differs = (part, i) => l.alt && show2.some(t => l.text(part, i, t) !== l.text(part, i, show2[0]));
    const draw = (part, ids) => {
      const plain = i => block(part === 'ex' ? l.ex.s[i] : l.learn[i]); if (!l.alt) return ids.map(plain).join('');
      const k = ids.findIndex(i => differs(part, i)); if (k < 0) return ids.map(i => block(l.text(part, i, show2[0]))).join('');
      const groups = []; show2.forEach(t => { const h = ids.slice(k).map(i => block(l.text(part, i, t))).join(''), g = groups.find(x => x.h === h); if (g) g.t.push(t); else groups.push({ h, t: [t] }); });
      return ids.slice(0, k).map(i => block(l.text(part, i, show2[0]))).join('') + `<div class="vs">${groups.map(g => `<section><h3>${list(g.t.map(tn))}</h3>${g.h}</section>`).join('')}</div>`;
    };
    let steps = pairs(l.learn).map(b => ({ k: 'learn', part: 'learn', b })), ask = l.do;
    if (again) {
      steps = [...steps, ...(l.ex ? pairs(l.ex.s).map(b => ({ k: 'learn', part: 'ex', b })) : [])].filter(s => s.b.some(i => differs(s.part, i)));
      if (!steps.length) steps.push({ k: 'learn', part: 'learn', b: [] });
      ask = l.do.filter(e => l.alt[e.j] && e.types.some(t => missing.has(t)));
    } else if (l.ex) steps.push({ k: 'ex' });
    const Q = steps.length; ask.forEach((e, i) => steps.push({ k: 'do', e, i }));
    const u = focus(), before = percent(), was = lessonDone(l), N = steps.length;
    let at = Math.min(draft('ui.' + id) ?? 0, N); if (was) at = 0;
    const back = () => at > 0 && [icon('back'), () => show(at - 1), 'ico', 'Back'];
    const show = i => {
      at = i; draft('ui.' + id, i); u.set(i / N); const s = steps[i], T = u.stage;
      if (!s) return finish();
      if (s.k === 'learn') { T.innerHTML = `${i ? '' : `<p class="tag">${esc(trackOf(id).name)}</p><h1>${esc(l.t)}</h1><p class="lead">${again ? `You know this lesson from ${list(had.filter(t => !missing.has(t)).map(tn)) || 'another type'}. ${s.b.length ? `Here is what is different in ${list([...missing].map(tn))}` : `Everything in it works in ${list([...missing].map(tn))} too, but ${ask.length > 1 ? ask.length + ' answers are' : 'one answer is'} written differently`}.` : fmt(l.why)}</p>`}<div class="learn">${draw(s.part, s.b)}</div>`; PIC.wire(T); }
      if (s.k === 'ex') {
        const g = l.ex.g || (/^(sheet|xl)$/.test(l.c.id) && l.do.find(e => e.g)?.g); T.innerHTML = `<p class="tag">Example</p><h2 class="q">${fmt(l.ex.q)}</h2>${g ? gridHTML(g) + SAMPLE : ''}<ol class="steps"></ol>`;
        let k = 0; const more = () => { $('.steps', T).append(el(`<li><div>${draw('ex', [k++])}</div></li>`)); foot(u.foot, [back(), k < l.ex.s.length ? ['Next step', () => { more(); $('.steps', T).lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }] : ['Now you try', () => show(i + 1)]]); }; more(); enter(T); return;
      }
      if (s.k === 'do') exercise(s.e, T, u.foot, { tag: `Question ${s.i + 1} of ${ask.length}${inType(s.e)}`, next: () => { const n = steps.findIndex((x, j) => j > i && x.k === 'do' && (was || !sc(x.e.id))); show(n < 0 ? N : n); }, skip: () => show(i + 1) });
      else foot(u.foot, [back(), !i && ['Skip to questions', () => show(Q), 'plain'], [i ? 'Continue' : 'Start', () => show(i + 1)]]);
      enter(T);
    };
    const finish = () => {
      const left = steps.findIndex(s => s.k === 'do' && !sc(s.e.id)), r = percent(), nl = next(), T = u.stage; draft('ui.' + id, 0); u.set(1);
      if (left >= 0) { const n = l.do.filter(e => !sc(e.id)).length; T.innerHTML = `<div class="fin"><h1>${n} question${n > 1 ? 's' : ''} left</h1><p class="lead">Finish ${n > 1 ? 'them' : 'it'} to complete this lesson.</p></div>`; foot(u.foot, [['Later', () => location.hash = from, ''], ['Finish now', () => show(left)]]); return enter(T); }
      const half = l.do.filter(e => sc(e.id) < 1).length;
      T.innerHTML = `<div class="fin"><div class="pop">${ring(r, 176, was ? r : before)}${was ? '' : '<i></i>'.repeat(10)}</div><h1>${was ? 'Practised again' : 'Lesson complete'}</h1><p class="lead">${was ? 'Extra practice counts toward today.' : 'Good work. The next lesson builds on this one.'}</p><p class="mute">${doneIn(ORDER)} of ${ORDER.length} lessons. ${today().x || 0} points today.${half ? ` ${half} question${half > 1 ? 's' : ''} at half marks will come back in review.` : ''}</p></div>`;
      sweep(T); foot(u.foot, [['Done', () => location.hash = 'home', ''], nl ? ['Next lesson', () => location.hash = 'lesson-' + nl.id] : ['See your progress', () => location.hash = 'progress']]); enter(T);
    };
    show(at);
  },
  plan(all) {
    const s = set(), S = schedule(), fin = ORDER.filter(i => lessonDone(L[i])).sort((a, b) => doneAt(L[b]) - doneAt(L[a]));
    const short = { day: 'numeric', month: 'short' }, days = all === true ? S.days : S.days.slice(0, 7);
    page(`<header><h1>${S.rem.length ? `Finished around ${dmy(S.last)}` : 'Every lesson is done'}</h1><p>${S.rem.length ? `${S.rem.length} lessons left. Miss a day and the dates move with you.` : 'Keep it fresh with reviews and free queries.'}</p></header>
    <div class="set"><fieldset><legend>Lessons a day</legend><div class="seg">${[1, 2, 3, 4].map(n => `<label><input type="radio" name="pace" value="${n}" ${n === s.pace ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset><fieldset><legend>Sundays</legend><div class="seg">${[[1, 'Rest'], [0, 'Learn']].map(([v, n]) => `<label><input type="radio" name="rest" value="${v}" ${v === s.rest ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset></div>
    <ol class="days">${days.map((x, i) => `<li><time><b>${i ? dmy(x.d, { weekday: 'short' }) : 'Today'}</b>${dmy(x.d, short)}</time><div>${x.off ? '<p class="mute">Rest day.</p>' : x.take.length ? `<ul class="rail">${x.take.map(j => lessonRow(L[j], { sub: trackOf(j).name })).join('')}</ul>` : '<p class="mute">Today\'s lessons are done.</p>'}</div></li>`).join('')}</ol>
    ${days.length < S.days.length ? `<button id="all">Show all ${S.days.length} days</button>` : ''}
    ${fin.length ? `<section><details><summary>${fin.length} done so far</summary><ul class="rail">${fin.map(i => lessonRow(L[i], { sub: dmy(new Date(doneAt(L[i])), short) })).join('')}</ul></details></section>` : ''}`);
    if ($('#all')) $('#all').onclick = () => { const y = scrollY; PAGES.plan(true); end(); scrollTo({ top: y }); };
    app.querySelectorAll('[type=radio]').forEach(i => i.onchange = () => { put('settings', { ...set(), [i.name]: +i.value }); const y = scrollY; PAGES.plan(all); end(); scrollTo({ top: y }); $(`[name=${i.name}]:checked`).focus(); });
  },
  practice() {
    const n = due().length, card = (h, ic, t, p, b, on) => `<a class="big-row ${on ? 'on' : ''}" href="#${h}"><span class="tile">${icon(ic)}</span><span><strong>${t}</strong><small>${p}</small></span><span class="pill">${b}</span></a>`;
    page(`<header><h1>Practice</h1><p>Keep what you learned.</p></header>
    ${card('review', 'review', 'Review', n ? 'Questions you are about to forget' : 'Nothing due. Finished questions come back after 1, 3, 7, 14 and 30 days', n ? n + ' due' : '0 due', n)}
    ${card('query', 'sql', 'Free query', 'Ask the practice database anything. You can\'t break it', 'Open')}
    ${card('tools', 'laptop', 'On your own laptop', 'Get the real software, free, and the practice files', 'See how')}`);
  },
  tools() {
    const out = (u, t) => `<a class="ext" href="${u}" target="_blank" rel="noopener">${t}</a>`, file = (f, t) => `<a class="ext" href="files/${f}" download>${t}</a>`, steps = a => `<ol class="how">${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
    page(`<a class="up" href="#practice">${icon('back')}Practice</a><header><h1>Practise on your own laptop</h1><p>You don't have to. The whole course works on this site. But the real software is what you will use at work, and you can use all of it for free.</p></header>
    <section class="tool"><h2>SQL: DB Browser for SQLite</h2><p>A free app for Windows, Mac and Linux. It opens the same practice database you use here.</p>${PIC.html('shot:query:-')}${steps([`Go to ${out('https://sqlitebrowser.org/dl/', 'sqlitebrowser.org/dl')} and download it. On most Windows laptops, take the standard installer for 64-bit Windows. On a Mac, take the .dmg file.`, `Download the ${file('data-reps-practice.db', 'practice database')}.`, 'Open the app, click <b>Open Database</b>, and choose the file you downloaded.', 'Click the <b>Execute SQL</b> tab, type <code>SELECT * FROM users;</code> and click the blue arrow.'])}<p class="mute">On a Mac or Windows the window looks slightly different from the picture.</p></section>
    <section class="tool"><h2>PostgreSQL: pgAdmin</h2><p>Only if you are learning PostgreSQL. The free installer brings the database and pgAdmin, the app you use it with.</p>${steps([`Go to ${out('https://www.postgresql.org/download/', 'postgresql.org/download')}, choose Windows or Mac, and run the installer. Write down the password it asks you to make.`, `Download the ${file('data-reps-postgresql.sql', 'practice file for PostgreSQL')}.`, 'Open pgAdmin and connect with your password. Right-click <b>Databases</b>, choose <b>Create</b>, then <b>Database</b>, and name it <code>practice</code>.', 'Click your new database and open the <b>Query Tool</b>. Open the file you downloaded there and run it once. It makes the five tables.', 'Clear the text, type <code>SELECT * FROM users;</code> and run it.'])}</section>
    <section class="tool"><h2>MySQL: MySQL Workbench</h2><p>Only if you are learning MySQL. You need two free downloads: MySQL Community Server, which is the database, and MySQL Workbench, the app you use it with.</p>${steps([`Go to ${out('https://dev.mysql.com/downloads/', 'dev.mysql.com/downloads')} and install both. You don't need an Oracle account: choose the link that starts the download without one. Write down the password it asks you to make.`, `Download the ${file('data-reps-mysql.sql', 'practice file for MySQL')}.`, 'Open Workbench, click your connection, and type the password.', 'In the <b>File</b> menu, choose <b>Open SQL Script</b>, open the file you downloaded and run it once. It makes a database called <code>practice</code>.', 'Open a new query tab, type <code>SELECT * FROM practice.users;</code> and run it.'])}</section>
    <section class="tool"><h2>Google Sheets</h2><p>Runs in your browser. Free with a Google account, and nothing to install.</p>${PIC.html('shot:sheets:-')}${steps([`Open ${out('https://sheets.new', 'sheets.new')} on your computer. You get an empty sheet.`, `To practise with data from the lessons, download the ${file('data-reps-practice.xlsx', 'practice sheet')}.`, 'In your empty sheet, open <b>File</b>, then <b>Import</b>, then <b>Upload</b>, and choose that file.'])}</section>
    <section class="tool"><h2>Excel</h2><p>The program for your laptop is part of Microsoft 365, which costs money. Excel for the web is free with a Microsoft account, and enough for this course.</p>${PIC.html('shot:excel:-')}${steps([`Go to ${out('https://www.microsoft.com/en-us/microsoft-365/excel', 'Microsoft\'s Excel page')} and choose the free version. If your college or company gives you Microsoft 365, use that.`, 'Choose <b>Blank workbook</b>.', `Or download the ${file('data-reps-practice.xlsx', 'practice sheet')} and open it in Excel.`])}</section>`);
    PIC.wire(app);
  },
  review() {
    const list = due().slice(0, 10), u = focus(); let i = 0, right = 0;
    const step = () => {
      u.set(list.length ? i / list.length : 1); const e = list[i];
      if (!e) { u.stage.innerHTML = `<div class="fin"><h1>${list.length ? `${right} of ${list.length} remembered` : 'Nothing to review yet'}</h1><p class="lead">${list.length ? 'The ones you missed come back tomorrow.' : 'Finish a lesson first. Its questions return here so that you keep them.'}</p></div>`; foot(u.foot, [['Done', () => location.hash = 'home']]); return enter(u.stage); }
      exercise(e, u.stage, u.foot, { review: true, tag: `From <a href="#lesson-${e.l.id}">${esc(e.l.t)}</a>${inType(e)}`, next: ok => { if (ok) right++; i++; step(); }, skip: () => { i++; step(); } }); enter(u.stage);
    }; step();
  },
  query() {
    const u = focus(), T = u.stage; u.set(0); $('.prog').style.visibility = 'hidden'; let type = TYPES.includes(draft('fqt')) ? draft('fqt') : typesOn()[0], busy = false;
    T.innerHTML = `<h1>Free query</h1><p class="lead">Try: which city spends the most?</p><fieldset class="kinds"><legend>Type of SQL</legend><div class="seg">${TYPES.map(t => `<label><input type="radio" name="kind" value="${t}" ${t === type ? 'checked' : ''}><span>${tn(t)}</span></label>`).join('')}</div></fieldset>${schemaHTML()}<textarea id="fq" class="code" rows="7" autocapitalize="off" spellcheck="false" aria-label="SQL query"></textarea><div class="out" role="status"></div>`;
    const t = $('#fq'), out = $('.out', T); t.value = draft('fq') || 'SELECT *\nFROM orders\nLIMIT 10;'; t.oninput = () => draft('fq', t.value);
    T.onclick = ev => { const b = ev.target.closest('[data-i]'); if (b) insertAt(t, b.dataset.i); };
    const run = async () => { if (busy) return; busy = true; out.innerHTML = opening(type); try { const r = await Engines.run(type, 7, t.value.replace(/[‘’]/g, "'")); if (!t.isConnected) return; out.innerHTML = resTable(r); foot(u.foot, [['Run', run]]); out.scrollIntoView({ block: 'nearest' }); } catch (e) { if (!t.isConnected) return; out.innerHTML = ''; const [head, text] = sqlError(e, type); foot(u.foot, [['Run', run]], { tone: 'no', head, body: `<p>${fmt(text)}</p>` }); } finally { busy = false; } };
    T.querySelectorAll('[name=kind]').forEach(i => i.onchange = () => { type = i.value; draft('fqt', type); out.innerHTML = ''; foot(u.foot, [['Run', run]]); });
    foot(u.foot, [['Run', run]]); t.onkeydown = k => { if (k.key === 'Enter' && (k.ctrlKey || k.metaKey)) { k.preventDefault(); run(); } };
  },
  /* the choice of types. "then" is the lesson to go on to, when the question comes up on the way there */
  types(then) {
    const on = typesOn(), first = !docs.types && !sqlDone(), ABOUT = { sqlite: 'The simplest one to start with. It runs inside phones and apps, and there is nothing to set up.', postgres: 'Used by many startups. A little stricter than the others, which helps you notice mistakes.', mysql: 'Behind many websites, including the ones made with WordPress.' };
    const all = t => SQLL.filter(l => l.type ? l.type === t : TRACKS.some(k => k.all.includes(l.id))).flatMap(l => l.type ? l.do : l.base.map((_, j) => version(l, j, t)));
    const say = t => { if (first) return t === 'sqlite' ? '<b>Not sure? Start here.</b>' : ''; const q = all(t), n = q.filter(e => sc(e.id)).length; return n === q.length ? 'Every question done.' : !n ? '' : on.includes(t) ? `${n} of ${q.length} questions done.` : `You have already done ${n} of its ${q.length} questions, because they are written the same way.`; };
    page(`${first ? '' : `<a class="up" href="#track-sql">${icon('back')}SQL basics</a>`}<header><h1>Which SQL do you want to learn?</h1><p>SQL comes in a few types, made by different people. Most of it is written the same way in all of them. ${first ? 'You can add another one later.' : 'Your progress is kept for each type, also if you take one off.'}</p></header>
    <form class="pick"><fieldset><legend class="sr">Types of SQL</legend>${TYPES.map(t => `<label><input type="checkbox" name="type" value="${t}" ${on.includes(t) ? 'checked' : ''}><span><strong>${tn(t)}</strong><small>${ABOUT[t]}</small><small>${say(t)}</small></span></label>`).join('')}</fieldset>
    <p class="mute" id="how"></p><button class="go"></button></form>
    <section><h2>Two more you may meet at work</h2><p class="mute">BigQuery is Google's, and SQL Server is Microsoft's. They can't run inside a browser, so there is no practice for them here. What you learn still helps, because these are the parts that change:</p>
    <div class="scroll"><table class="res kinds-t"><thead><tr><th></th><th>First 5 rows</th><th>Month of a date</th><th>Days between</th><th>Join text</th></tr></thead><tbody>${[['SQLite', 'LIMIT 5', 'substr(d, 1, 7)', 'julianday(b) - julianday(a)', 'x || y'], ['PostgreSQL', 'LIMIT 5', "to_char(d, 'YYYY-MM')", 'b - a', 'x || y'], ['MySQL', 'LIMIT 5', "DATE_FORMAT(d, '%Y-%m')", 'DATEDIFF(b, a)', 'CONCAT(x, y)'], ['BigQuery', 'LIMIT 5', "FORMAT_DATE('%Y-%m', d)", 'DATE_DIFF(b, a, DAY)', 'x || y'], ['SQL Server', 'SELECT TOP 5', "FORMAT(d, 'yyyy-MM')", 'DATEDIFF(day, a, b)', 'x + y']].map(([n, ...c]) => `<tr><th scope="row">${n}</th>${c.map(x => `<td><code>${esc(x)}</code></td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
    <p class="mute small">The databases on this site are real ones: sql.js, <a href="https://github.com/electric-sql/pglite" target="_blank" rel="noopener">PGlite</a> (<a href="engines/postgres/LICENSE" target="_blank">Apache 2.0</a>) and <a href="https://github.com/benmerckx/mysql-wasm" target="_blank" rel="noopener">mysql-wasm</a> (<a href="engines/mysql/licenses/mysql-server.txt" target="_blank">GPL 2.0</a>).</p>`);
    const f = $('.pick'), picked = () => [...f.querySelectorAll(':checked')].map(x => x.value);
    const draw = () => { const p = picked(), size = p.filter(t => Engines.TYPES[t].size).map(t => `${tn(t)} is ${Engines.TYPES[t].size}`); $('.go', f).textContent = !p.length ? 'Choose at least one' : first ? 'Start with ' + list(p.map(tn)) : 'Save'; $('.go', f).disabled = !p.length; $('#how').textContent = [p.length > 1 && 'Where a query is written differently, you see the versions together and practise each one.', size.length && `The first time you run a query, the database has to download: ${list(size)}.`].filter(Boolean).join(' '); };
    f.onchange = draw; draw();
    f.onsubmit = ev => { ev.preventDefault(); const p = picked(); if (!p.length) return; saveTypes(p); if (then) render(); else location.hash = 'track-sql'; };
  },
  progress() {
    const r = percent(), all = Object.values(E), right = k => all.filter(e => e.k === k && sc(e.id)).length;
    const B = [['check', 'First lesson', ORDER.some(i => lessonDone(L[i]))], ['flame', '7 days in a row', streak() >= 7], ['sql', '25 queries right', right('sql') >= 25], ['sheets', '25 formulas right', right('sheet') >= 25], ...TRACKS.map(t => [LOOK[t.id][0], 'All of ' + t.name, t.ids.every(i => lessonDone(L[i]))])];
    const days = [...Array(14)].map((_, i) => { const d = new Date(Date.now() - (13 - i) * DAY); return [d, docs['d.' + iso(d)]?.x || 0]; }), top = Math.max(GOAL, ...days.map(d => d[1]));
    page(`<header class="you">${ring(r, 148)}<div><h1>${doneIn(ORDER)} of ${ORDER.length} lessons</h1><p>${right('sql')} queries and ${right('sheet')} formulas written and checked.</p></div></header>
    <section><h2>Last 14 days</h2><div class="chart" role="img" aria-label="Points on each of the last 14 days. Today: ${days[13][1]}.">${days.map(([d, x], i) => `<span class="${i === 13 ? 'today' : ''}" title="${dmy(d)}: ${x} points"><i style="height:${Math.max(3, x / top * 100)}%" class="${x ? 'on' : ''}"></i>${i % 2 ? d.getDate() : ''}</span>`).join('')}</div><p class="mute">${totalXP()} points in total. Level ${level()}, ${200 - totalXP() % 200} to the next.</p></section>
    <section><h2>Skills</h2><div class="skills">${TRACKS.map(t => { const p = t.ids.reduce((n, i) => n + lessonScore(L[i]), 0) / t.ids.length * 100; return `<div><span>${esc(t.name)}</span>${meter(p)}<b>${Math.round(p)}%</b></div>`; }).join('')}</div></section>
    <section><h2>Badges</h2><ul class="badges">${B.map(b => `<li class="${b[2] ? 'on' : ''}"><span>${b[0] === 'flame' ? flame : icon(b[0])}</span>${esc(b[1])}${b[2] ? '<span class="sr">, earned</span>' : ''}</li>`).join('')}</ul></section>
    <section><a class="line sign" href="#account">${icon('cloud')}<span><strong>${me ? 'Synced across your devices' : 'Sync across your devices'}</strong><small>${me ? 'Logged in as ' + esc(me.name) : 'Optional. Log in and your progress follows you'}</small></span>${icon('go')}</a></section>`);
  },
  account(fresh = true) {
    const up = `<a class="up" href="#home">${icon('back')}Today</a>`;
    if (me) {
      page(`${up}<header><h1>Synced across your devices</h1><p>Logged in as <b>${esc(me.name)}</b>. Log in with the same name on another phone or computer to see your progress there.</p></header><div class="acct"><button id="out">Log out</button><button class="plain" id="del">Delete my account</button><p class="note2" role="status"></p></div>`);
      const p = $('.note2'); let sure = false;
      $('#out').onclick = async e => { e.target.disabled = true; p.textContent = 'Syncing first…'; if (await logout()) location.hash = 'home'; else { e.target.disabled = false; p.textContent = 'Could not reach your account, so you are still logged in and nothing is lost. Try again later.'; } };
      $('#del').onclick = async e => { if (!sure) { sure = true; e.target.textContent = 'Yes, delete it'; p.textContent = 'This removes your account and the progress stored in it. The copy in this browser stays.'; return; } e.target.disabled = true; try { await removeAccount(); PAGES.account(); end(); } catch { e.target.disabled = false; p.textContent = 'That did not work. Try again in a minute.'; } };
      return;
    }
    page(`${up}<header><h1>Sync across your devices</h1><p>You don't need an account. Your progress is already saved in this browser. Log in only if you want it to follow you to other phones and computers.</p></header>
    <form class="acct"><div class="seg" role="group" aria-label="Choose">${[['1', 'New here'], ['0', 'Log in']].map(([v, n]) => `<label><input type="radio" name="mode" value="${v}" ${(v === '1') === fresh ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>
    <label class="field">Username<input name="username" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="20" required></label><label class="field">Password<input name="password" type="password" autocomplete="${fresh ? 'new-password' : 'current-password'}" maxlength="72" required></label>
    <button class="go">${fresh ? 'Create account' : 'Log in'}</button><p class="note2" role="status"></p><p class="mute">${fresh ? 'Use a password you don\'t use elsewhere, at least 8 characters, and save it. We don\'t ask for an email, so a lost password can\'t be reset. We keep only your progress and what login needs.' : 'Lost your password? Make a new account in a browser that has your progress, and it moves over.'}</p></form>`);
    const f = $('form'), p = $('.note2'), name = f.elements.username, pw = f.elements.password;
    f.querySelectorAll('[name=mode]').forEach(i => i.onchange = () => { const v = name.value; PAGES.account(i.value === '1'); end(); $('form').elements.username.value = v; $('[name=mode]:checked').focus(); });
    f.onsubmit = async ev => {
      ev.preventDefault(); const n = name.value.trim().toLowerCase(), b = $('.go', f);
      if (!/^[a-z0-9_]{3,20}$/.test(n)) { p.textContent = 'Use 3 to 20 letters, numbers or _ for the username.'; return name.focus(); }
      if (pw.value.length < 8) { p.textContent = 'The password needs at least 8 characters.'; return pw.focus(); }
      b.disabled = true; p.textContent = 'One moment…';
      try { await login(n, pw.value, fresh); location.hash = 'home'; }
      catch (e) { b.disabled = false; p.textContent = { taken: 'That username is taken. Try another one, or log in.', invalid_credentials: 'The username or password is not right.', limit: 'Too many new accounts right now. Try again in an hour.', password: 'Choose a stronger password, at least 8 characters.' }[e.code] || (e.status === 429 ? 'Too many tries. Wait a few minutes.' : 'Login is not available right now. Your progress is still saved in this browser.'); }
    };
  }
};
const end = () => app.append(el(`<footer class="end"><p class="sync" role="status">${esc(syncText)}</p><p>Made by Aayan Nadeem, built with AI tools. All data in the lessons is made up.</p></footer>`));
const NAV = [['home', 'Today'], ['plan', 'Plan'], ['practice', 'Practice'], ['progress', 'Progress']];
function render(stay) {
  path();
  const r = route(), m = /^(lesson|track)-(.+)$/.exec(r), y = scrollY, tab = m ? 'home' : r === 'tools' ? 'practice' : r;
  if (!isFocus(r)) { from = r; document.body.classList.remove('focus'); }
  $('#nav').innerHTML = NAV.map(([h, t]) => `<a href="#${h}" ${h === tab ? 'aria-current="page"' : ''}>${icon(h)}${t}</a>`).join('');
  if (m) PAGES[m[1]](m[2]); else (/^(plan|practice|progress|review|query|account|tools|types)$/.test(r) ? PAGES[r] : PAGES.home)();
  if (!isFocus(r)) end();
  scrollTo({ top: stay ? y : 0 });
}
addEventListener('hashchange', () => render()); connect(); render();
}
