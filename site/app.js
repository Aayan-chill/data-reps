{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = s => esc(s).replace(/\[\[(.+?)\]\]/g, (_, c) => '<code>' + c + '</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
/* SQL in the colours that most SQL tools use */
const WORD = /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^']|'')*'?)|\b(\d+(?:\.\d+)?)\b|\b(SELECT|DISTINCT|FROM|WHERE|AND|OR|NOT|IN|IS|NULL|LIKE|ILIKE|BETWEEN|LEFT|RIGHT|INNER|FULL|CROSS|OUTER|JOIN|ON|USING|GROUP|ORDER|BY|HAVING|LIMIT|OFFSET|AS|ASC|DESC|CASE|WHEN|THEN|ELSE|END|WITH|UNION|ALL|EXISTS|OVER|PARTITION|ROWS|INTERVAL|DATE)\b/gi;
const hl = q => { let o = '', i = 0; q.replace(WORD, (m, c, t, n, w, at) => { o += esc(q.slice(i, at)) + `<i class="${c ? 'hc' : t ? 'ht' : n ? 'hn' : 'hk'}">${esc(m)}</i>`; i = at + m.length; }); return o + esc(q.slice(i)); };
const block = s => s.startsWith('pic:') ? PIC.html(s.slice(4)) : s.startsWith('sql:') ? `<pre class="code">${hl(s.slice(4))}</pre>` : s.startsWith('f:') ? `<p class="formula">${fmt(s.slice(2))}</p>` : `<p>${fmt(s)}</p>`;
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const nf = (n, d = 2) => !isFinite(n) ? 'No limit' : (+n.toFixed(Math.abs(n) >= 1000 ? 0 : d)).toLocaleString('en-IN', { maximumFractionDigits: d }).replace('-', '−');
const unit = (n, u) => !isFinite(n) ? 'No limit' : u === '₹' ? (n < 0 ? '−₹' : '₹') + nf(Math.abs(n)) : nf(n) + (u === '%' ? '%' : u ? ' ' + u : '');
const app = $('#app'), DAY = 864e5;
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
/* ---------- visitor numbers: totals only. What is sent has no id, no name and no answers in it, see privacy.html.
   "il.seen" remembers in this browser what was already counted, so that a person counts once. ---------- */
const Count = (() => {
  const seen = LS.get('il.seen', null) || {}, off = () => location.hostname !== 'data-reps.pages.dev' || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || LS.get('il.nocount', false);
  let list = [], t = 0, busy = Date.now(), min = 0;
  const save = () => LS.set('il.seen', seen);
  const send = () => { clearTimeout(t); t = 0; if (min) { list.push(['minutes', '', min]); min = 0; } if (!list.length) return; const items = list.splice(0, 60); if (off()) return; fetch(API + '/rest/v1/rpc/track', { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ items }) }).catch(() => { }); };
  const add = (ev, val = '', n = 1) => { const x = list.find(x => x[0] === ev && x[1] === val); if (x) x[2] += n; else list.push([ev, val, n]); if (list.length > 40) return send(); t ||= setTimeout(send, 10000); };
  /* something that counts once for each person */
  const once = (ev, val = '') => { const k = ev + ':' + val; if ((seen.once ||= {})[k]) return false; seen.once[k] = 1; save(); add(ev, val); return true; };
  const where = () => {
    const q = new URLSearchParams(location.search), tag = (q.get('from') || q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').replace(/^[._-]+/, '').slice(0, 40);
    if (q.has('from') || q.has('utm_source')) history.replaceState(null, '', location.pathname + location.hash);
    if (tag) return tag; if (!document.referrer) return 'direct';
    try { const h = new URL(document.referrer).hostname.replace(/^(www|m|old|out|l|lm)\./, ''); return h === location.hostname ? 'direct' : /reddit/.test(h) ? 'reddit' : /linkedin|lnkd/.test(h) ? 'linkedin' : /(^|\.)google\./.test(h) ? 'google' : /github/.test(h) ? 'github' : /^t\.co$|twitter/.test(h) ? 'x' : /whatsapp/.test(h) ? 'whatsapp' : h.toLowerCase().slice(0, 40); } catch { return 'direct'; }
  };
  function start() {
    const from = where(), day = iso(), first = !seen.once?.['visitor:'];
    if (first) { seen.from = from; once('visitor'); add('source', from); add('device', /iPad|Tablet|Android(?!.*Mobile)/i.test(navigator.userAgent) ? 'tablet' : /Mobi|iPhone|Android/i.test(navigator.userAgent) ? 'phone' : 'computer'); }
    if (seen.day !== day) { if (!first) once('return'); seen.day = day; save(); add('active'); }
    ['pointerdown', 'keydown', 'scroll'].forEach(e => addEventListener(e, () => busy = Date.now(), { passive: true, capture: true }));
    setInterval(() => { if (!document.hidden && Date.now() - busy < 90000) min++; if (min >= 5) send(); }, 60000);
    document.addEventListener('visibilitychange', () => document.hidden && send()); addEventListener('pagehide', send);
    addEventListener('error', () => add('trouble', 'script')); addEventListener('trouble', e => add('trouble', e.detail));
  }
  return { start, add, once, get from() { return seen.from || 'direct'; } };
})();
let me = LS.get('il.me', null), running = null, timer = 0, lastSync = 0;
const HERE = 'Saved in this browser', LATER = 'Saved in this browser. Will sync when the connection is back';
async function call(path, { method = 'POST', body, token, prefer } = {}) {
  const r = await fetch(API + path, { method, signal: AbortSignal.timeout(12000), headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }), ...(prefer && { Prefer: prefer }) }, body: body && JSON.stringify(body) });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { }
  if (!r.ok) throw Object.assign(new Error('http'), { status: r.status, code: j?.error_code || j?.error || '' });
  return j;
}
const keepMe = v => { me = v; if (v) LS.set('il.me', v); else localStorage.removeItem('il.me'); };
const session = (j, name, via) => ({ token: j.access_token, refresh: j.refresh_token, exp: Date.now() + j.expires_in * 1000, id: j.user.id, name, ...(via && { via }) });
async function token() {
  const now = LS.get('il.me', null); if (now?.id === me?.id) me = now;                      // another tab may have renewed it
  if (me && me.exp < Date.now() + 60000) {
    try { keepMe(session(await call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: me.refresh } }), me.name, me.via)); }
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
/* carry: take the progress in this browser along, also when it came from another account */
async function welcome(j, name, via, carry) {
  const owner = LS.get('il.owner', null);
  if (owner && owner !== j.user.id && !carry) wipe();                                        // this browser held someone else's progress
  LS.set('il.owner', j.user.id); keepMe(session(j, name, via)); Count.add('login', via || 'name'); await syncNow();
}
async function login(name, password, fresh) {
  name = name.trim().toLowerCase();
  if (fresh) { await call('/functions/v1/account', { body: { action: 'signup', username: name, password } }); Count.add('login', 'new-name'); }
  await welcome(await call('/auth/v1/token?grant_type=password', { body: { email: name + '@data-reps.invalid', password } }), name);
}
/* Google: the page goes to Google and comes back with a code. The code is worth nothing without the secret that this browser made and kept (PKCE),
   and this site never sees the Google password. */
const b64 = a => btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function toGoogle(carry) {
  const secret = b64(crypto.getRandomValues(new Uint8Array(48))), hash = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))));
  LS.set('il.pkce', { secret, carry: !!carry, t: Date.now() });
  location.href = API + '/auth/v1/authorize?' + new URLSearchParams({ provider: 'google', redirect_to: location.origin + '/', code_challenge: hash, code_challenge_method: 's256' });
}
/* apps such as LinkedIn and Instagram open links in a small browser of their own, where Google refuses to log in */
const inApp = () => /; wv\)|LinkedInApp|Instagram|FBAN|FBAV|Snapchat|Twitter/i.test(navigator.userAgent);
let oops = '';
async function fromGoogle() {
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), code = q.get('code'), bad = q.get('error') || h.get('error'), p = LS.get('il.pkce', null);
  if (!code && !bad) return;
  localStorage.removeItem('il.pkce'); history.replaceState(null, '', location.pathname + '#account');
  if (!p) return;                                                                            // this browser didn't ask for it
  if (bad || Date.now() - p.t > 6e5) { oops = bad === 'access_denied' ? 'You closed the Google page, so you are not logged in.' : 'The Google login did not finish. Try again.'; if (bad !== 'access_denied') Count.add('trouble', 'google'); return; }
  try {
    const j = await call('/auth/v1/token?grant_type=pkce', { body: { auth_code: code, code_verifier: p.secret } }), u = j.user, m = u.user_metadata || {};
    if (Date.now() - new Date(u.created_at) < 3e5) Count.add('login', 'new-google');
    await welcome(j, String(m.full_name || m.name || 'your Google account').trim().split(/\s+/).slice(0, 2).join(' ').slice(0, 40), 'google', p.carry); history.replaceState(null, '', '#home');
  } catch { oops = 'The Google login did not finish. Try again.'; Count.add('trouble', 'google'); }
}
/* the Google button shows as soon as it is switched on in Supabase */
const googleOn = () => call('/auth/v1/settings', { method: 'GET' }).then(x => { LS.set('il.google', !!x.external.google); return !!x.external.google; }).catch(() => LS.get('il.google', false));
async function logout(all) {
  if (running) await running; if (!await syncNow()) return false;
  const bye = call('/auth/v1/logout?scope=' + (all ? 'global' : 'local'), { token: me.token }); if (all) try { await bye; } catch { return false; } else bye.catch(() => { });
  keepMe(null); localStorage.removeItem('il.owner'); wipe(); sync(HERE); return true;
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
  Count.add(ok ? 'right' : 'wrong', e.k); if (!ok) Count.add('miss', e.id); else if (e.data) Count.add('real', e.id.slice(5).replace(/@.*/, ''));
  if (e.k === 'sql' && ok) (e.types || ['sqlite']).forEach(t => Count.once('type', t));
  const p = ex(e.id) || {}, d = { ...p, n: (p.n || 0) + 1 };
  if (ok) {
    const s = o.s ?? (o.shown ? .5 : 1); d.s = Math.max(p.s || 0, s);
    if (!p.s) d.f = Date.now();
    if (o.review) { d.r = o.shown ? 0 : (p.r || 0) + 1; d.rt = Date.now(); }
    put('e.' + e.id, d);
    xp(p.s ? (o.review ? 5 : d.s > p.s ? 4 : 1) : o.shown ? 4 : p.m ? 7 : 10);
  } else { d.m = (p.m || 0) + 1; if (o.review) { d.r = 0; d.rt = Date.now(); } if (o.s) { d.s = Math.max(p.s || 0, o.s); if (!p.s) { d.f = Date.now(); } } put('e.' + e.id, d); if (o.s && !p.s) xp(4); }
  marks();
}
/* how far someone got, each step counted once */
function marks() {
  const done = Object.values(L).filter(lessonDone).length, days = Object.keys(docs).filter(k => /^d\./.test(k) && docs[k].x).length, M = x => Count.once('milestone', x);
  if (Object.keys(docs).some(k => k.startsWith('e.')) && M('answered')) Count.add('learner-from', Count.from);
  if (Object.keys(docs).some(k => /^e\.(p?sql-|real-)/.test(k) && docs[k].s)) M('query'); if (Object.keys(docs).some(k => k.startsWith('e.real-') && docs[k].s)) M('real');
  [[1, 'lesson'], [5, 'lessons5'], [10, 'lessons10']].forEach(([n, x]) => done >= n && M(x)); [2, 3, 7, 14, 30].forEach(n => days >= n && M('days' + n));
  TRACKS.forEach(t => t.ids.length && t.ids.every(i => lessonDone(L[i])) && M('book-' + t.id));
}
const draft = (id, v) => { if (v === undefined) return drafts[id]; if (v) drafts[id] = v; else delete drafts[id]; LS.set('il.drafts', drafts); };

/* ---------- database, tables and pivots ---------- */
const opening = (t, data) => `<p class="st">${Engines.ready(t, data) ? 'Running your query.' : data && (t === 'sqlite' || Engines.ready(t)) ? 'Opening the real data. The first time takes a few seconds.' : t === 'sqlite' ? 'Opening the practice database. The first time takes a few seconds.' : `Opening ${tn(t)}. The first time it downloads ${Engines.TYPES[t].size}, so it can take a while.`}</p>`;
/* what to say after a question's number: which type of SQL it is checked in */
const inType = e => e.k !== 'sql' || !e.types || (e.types.length === 1 && e.types[0] === 'sqlite' && typesOn().length === 1) ? '' : e.types.length > 1 ? `, the same in ${list(e.types.map(tn))}` : `, in ${tn(e.types[0])}`;
const resTable = (r, goal) => !r.columns.length ? '<p class="st">No rows came back.</p>' : `<div class="scroll"><table class="res"><thead><tr><th class="rn"></th>${r.columns.map((c, i) => `<th${typeof r.values.find(v => v[i] != null)?.[i] === 'number' ? ' class="n"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.values.slice(0, 12).map((v, i) => `<tr><th class="rn">${i + 1}</th>${v.map(x => `<td${typeof x === 'number' ? ' class="n"' : ''}>${x == null ? '<i>NULL</i>' : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="st">${r.values.length} row${r.values.length === 1 ? '' : 's'}${goal ? '' : ' returned'}${r.values.length > 12 ? ', the first 12 are shown' : ''}</p>`;
const tablesOf = data => data ? Object.entries(RealDB.SETS[data].tables).map(([t, x]) => [t, Object.keys(x.cols)]) : Object.entries(SampleDB.schema);
const schemaHTML = data => `<details><summary>Tables and columns</summary><p class="mute">Tap a name to add it to your query.${data ? '' : ' Sample data, made up for practice.'}</p>${data ? `<ul class="facts">${REAL[data].notes.map(n => `<li>${fmt(n)}</li>`).join('')}</ul>` : ''}${tablesOf(data).map(([t, c]) => `<div class="keys"><button data-i="${t}"><b>${t}</b></button>${c.map(x => x.split(' ')[0]).map(x => `<button data-i="${x}">${x}</button>`).join('')}</div>`).join('')}</details>`;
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
const solText = e => e.k === 'num' ? `<p>Answer: <b>${unit(e.a, e.u)}</b></p>` : e.k === 'sql' ? `<pre class="code">${hl(pretty(e.sol))}</pre>` : e.k === 'sheet' ? `<pre>${esc(e.sol)}</pre>` : e.k === 'pivot' ? `<p>Rows: ${e.want.rows}. Columns: ${e.want.cols || 'none'}. Values: ${e.want.vals}. Summarise by: ${e.want.by}.</p>` : e.k === 'tap' ? `<p>${esc(partName(e, e.a))}</p>` : '';
const partName = (e, h) => e.pic ? PIC.name(e.pic, h) || 'a cell' : e.by === 'col' ? `the ${h} column` : e.by === 'row' ? `the row of ${e.tbl[h][1]}` : h.startsWith('col:') ? 'column ' + h.slice(4) : h.startsWith('row:') ? 'row ' + h.slice(4) : 'cell ' + h;
const pretty = q => q.replace(/ (FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|LEFT JOIN|JOIN) /g, (m, k, i, s) => { const open = (s.slice(0, i).match(/\(/g) || []).length - (s.slice(0, i).match(/\)/g) || []).length; return open || (k === 'JOIN' && s.slice(i - 5, i) === ' LEFT') ? m : '\n' + k + ' '; }).replace(/\) SELECT/, ')\nSELECT');

/* ---------- small pieces ---------- */
const PATHS = { x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M14.500 5.500L8 12l6.500 6.500"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', tick: '<path d="M3 13c3 2.500 5 5 7 8C13 13 17 6 22 2"/>' };
const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
/* bottom bar of a lesson: feedback on top, one main button */
function foot(host, btns, o = {}) {
  host.className = 'foot ' + (o.tone || '');
  if (!host.firstChild) host.innerHTML = '<div><div class="msg" role="status"></div><div class="btns"></div></div>';
  $('.msg', host).innerHTML = o.head ? `<strong>${o.tone === 'ok' ? icon('tick') : ''}${esc(o.head)}</strong>${o.body || ''}` : '';
  const b = $('.btns', host); b.innerHTML = '';
  btns.filter(Boolean).forEach(([t, f, c = 'go', aria]) => { const x = el(`<button class="${c}"${aria ? ` aria-label="${aria}"` : ''}>${t}</button>`); x.onclick = f; b.append(x); });
}
let from = 'home';
/* full-screen layout for lessons and reviews */
function focus(title, book, close = '#' + from) {
  document.body.classList.add('focus'); const c = book && CLOTH[book.id][0];
  app.innerHTML = `<div class="top${c === 'mustard' ? ' pale' : ''}" style="--cloth:var(--${c || 'green'})"><div><a class="ico" href="${close}" aria-label="Close">${icon('x')}</a><b>${esc(title)}</b><span class="clk"></span></div><div class="prog" role="progressbar" aria-label="How far you are" aria-valuemin="0" aria-valuemax="100"><i></i></div></div><div class="stage" tabindex="-1"></div><div class="foot"></div>`;
  const bar = $('.prog'), i = $('i', bar);
  return { stage: $('.stage'), foot: $('.foot'), clk: $('.clk'), set: p => { i.style.transform = `scaleX(${p})`; bar.setAttribute('aria-valuenow', Math.round(p * 100)); } };
}
const enter = s => { s.classList.toggle('duo', !!$('.work', s)); s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); scrollTo({ top: 0 }); s.focus({ preventScroll: true }); };

/* ---------- exercises ---------- */
/* the SQL editor: a real text box, with the coloured text and the line numbers drawn behind it */
const editor = (id, label, type, keys = '') => `<div class="app"><div class="bar2"><button class="run">Run</button><span class="db-name">${tn(type)}</span></div><div class="ed"><div class="ln" aria-hidden="true"></div><div class="tx"><pre class="back" aria-hidden="true"></pre><textarea id="${id}" rows="6" wrap="off" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="${label}" placeholder="SELECT ..."></textarea></div></div>${keys}<div class="out" role="status"></div></div>`;
function colour(t) {
  const back = t.previousElementSibling, ln = t.closest('.ed').firstChild, move = () => back.style.transform = `translateX(${-t.scrollLeft}px)`;
  const paint = () => { const n = Math.max(6, t.value.split('\n').length); t.rows = n; back.innerHTML = hl(t.value); ln.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); move(); };
  t.onscroll = move; paint(); return paint;
}
const SAMPLE = '<p class="mute">Sample data, made up for practice.</p>';
function exercise(e, stage, host, o = {}) {
  /* o.review, o.next(right) after a finished answer, o.tag above the question, o.skip */
  let shown = false, over = false; const first = /^(start-|sql-1$|sheet-1$)/.test(e.l.id);
  stage.innerHTML = `<div class="qq">${o.tag ? `<p class="tag">${o.tag}</p>` : ''}<h2 class="q">${fmt(e.data ? e.t : e.q)}</h2>${e.data ? `<p>${fmt(e.q)}</p>` : ''}</div>${e.out ? `<section class="goal"><h3>The result to reach</h3>${resTable(e.out, 1)}</section>` : ''}<div class="work"></div><div class="after"></div><div class="links"></div>`;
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
      work.innerHTML = `<div class="app"><div class="fx"><b>${e.cell}</b><i aria-hidden="true">fx</i><input id="fx" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="=" aria-label="Formula for ${e.cell}"></div>${gridHTML(g, { pick: 1 })}</div><div class="keys">${['=', '(', ')', ':', ',', '"', '$', '&', '>', '<', '/', '*'].map(c => `<button data-i="${esc(c)}">${esc(c)}</button>`).join('')}</div><p class="mute">Tap a cell to add it to your formula. ${first ? 'The letters, row numbers and formula bar are the same in Google Sheets and Excel.' : 'Sample data, made up for practice.'}</p>`; work.querySelectorAll('thead th')[tc + 1].classList.add('hot'); work.querySelectorAll('tbody th')[tr].classList.add('hot');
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
      const type = e.types?.[0] || 'sqlite', data = e.data;
      work.innerHTML = `${e.timer ? '<p class="mute tick"></p>' : ''}${schemaHTML(data)}${editor('sql', 'Your SQL query', type, `<div class="keys">${['SELECT ', 'FROM ', 'WHERE ', 'GROUP BY ', 'ORDER BY ', 'JOIN ', 'COUNT(*)', "'"].map(c => `<button data-i="${esc(c)}">${esc(c.trim())}</button>`).join('')}</div>`)}${first ? '<p class="mute">Real SQL tools look this plain too, so you will feel at home in them.</p>' : ''}`;
      const inp = $('#sql', work), out = $('.out', work); inp.value = draft(e.id) || (!o.review && e.start) || ''; const paint = colour(inp); inp.addEventListener('input', () => { draft(e.id, inp.value); paint(); if (!over) idle(); });
      work.onclick = ev => { const b = ev.target.closest('[data-i]'); if (b) insertAt(inp, b.dataset.i); };
      let busy = false;
      const go = async check => {
        if (busy) return; const q = inp.value.replace(/[‘’]/g, "'").trim(); if (!q) return ask('Write a query first');
        out.innerHTML = opening(type, data); busy = true;
        try {
          await new Promise(r => setTimeout(r, 0));
          if (!check || over) { const r = await Engines.run(type, data || 7, q); if (!inp.isConnected) return; out.innerHTML = resTable(r); if (!over) idle(); out.scrollIntoView({ block: 'nearest' }); return; }
          const r = await Engines.check(type, q, e.sol, e.ordered, data); if (!inp.isConnected || over) return; out.innerHTML = resTable(r.out);
          if (r.ok) { inp.blur(); draft(e.id, ''); win(shown ? '' : `<details><summary>Compare with another way to write it</summary><pre class="code">${hl(pretty(e.sol))}</pre></details>`, q); } else lose('Not yet', type === 'mysql' && /\|\|/.test(q.replace(/'[^']*'/g, '')) ? 'In MySQL, two lines mean OR, so they don\'t join text. Use [[CONCAT]].' : r.why);
          out.scrollIntoView({ block: 'nearest' });
        } catch (err) { if (!inp.isConnected) return; out.innerHTML = ''; const [head, text] = sqlError(err, type, data); if (check && !over && !err.load) lose(head, text); else foot(host, over ? [['Continue', () => o.next(true)]] : main, { tone: 'no', head, body: `<p>${fmt(text)}</p>` }); }
        finally { busy = false; }
      };
      inp.onkeydown = k => { if (k.key === 'Enter' && (k.ctrlKey || k.metaKey)) { k.preventDefault(); go(true); } };
      if (e.timer) { const c = $('.tick', work), t0 = Date.now(), tick = () => { const s = Math.floor((Date.now() - t0) / 1000); c.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}, aim for under ${e.timer} minutes`; }; tick(); const iv = setInterval(() => { if (!c.isConnected || over) return clearInterval(iv); tick(); }, 1000); }
      $('.run', work).onclick = () => go(false); main = [['Check', () => go(true)]]; help();
    }
  })[e.k]();
  if (o.skip) link('Skip for now', o.skip);
  idle();
}
/* an error from the database, with a plain next step */
const FOREIGN = [['postgres', /\b(to_char|date_trunc|split_part|ilike)\b/i], ['mysql', /\b(date_format|datediff|substring_index|weekday|curdate)\b/i], ['sqlite', /\b(julianday|strftime)\b/i]];
function sqlHelp(m, type, data) {
  m = m.replace(/\b(s7|s99|ipl|shop)(_less)?\./g, '').replace(/^You have an error in your SQL syntax.*?near /s, 'There is a mistake near ').replace(/\.$/, '');
  const f = FOREIGN.find(([t, re]) => t !== type && re.test(m) && /function|near/i.test(m)), word = f && f[1].exec(m)[0].toUpperCase();
  if (f) return `${m}. ${word} belongs to ${tn(f[0])}, and this one runs in ${tn(type)}.`;
  if (/function (substr|julianday|strftime)?.*\(date/i.test(m)) return `${m}. Dates are real dates here, not text. Use [[to_char]] to write one your way, and a minus sign to count days.`;
  return m + (/syntax|mistake near/i.test(m) ? '. The mistake is usually just before that word: a missing comma, or parts in the wrong order.' : /no such column|column .* does not exist|unknown column/i.test(m) ? '. Check the spelling, or put text values in single quotes.' : /no such table|relation .* does not exist|table .* doesn't exist/i.test(m) ? `. ${data === 'shop' ? 'The only table here is sales' : `The tables are ${list(tablesOf(data).map(x => x[0]))}`}.` : /group by/i.test(m) ? '. Every column you show must be in GROUP BY, or inside a function such as SUM or COUNT.' : '.');
}
const sqlError = (e, type, data) => { const m = String(e.message || e); return e.load ? [`${tn(type)} did not open`, m] : e.slow ? ['That took too long', m] : ['The database could not read this', sqlHelp(m, type, data)]; };

/* ---------- the path ---------- */
const next = () => L[ORDER.find(id => !lessonDone(L[id]))];
const trackOf = id => TRACKS.find(t => t.all.includes(id));
const doneIn = ids => ids.filter(i => lessonDone(L[i])).length;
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
const isFocus = r => /^(lesson-|review|query|real-[a-z]+\.\d)/.test(r);
const page = html => { app.innerHTML = `<div class="page">${html}</div>`; };
const state = l => lessonDone(l) ? 'done' : l === next() ? 'now' : lessonScore(l) ? 'half' : '';
const lessonRow = (l, o = {}) => { const s = state(l); return `<li class="${s}"><a href="#lesson-${l.id}">${o.n ? `<i class="num">${s === 'done' ? icon('tick') : o.n}</i>` : ''}<span><strong>${esc(l.t)}</strong>${o.sub ? `<small>${o.sub}</small>` : ''}</span><small>${s === 'done' ? 'Read' : s === 'now' && o.n ? 'You are here' : l.min + ' min'}</small></a></li>`; };
const CLOTH = { sql: ['green', 194], psql: ['ox', 186], sheet: ['mustard', 204], xl: ['slate', 192] };   // colour and height of each book
const PAGES = {
  home() {
    const nx = next(), st = streak(), rv = due().length, now = nx ? trackOf(nx.id) : TRACKS[0], S = schedule(), begun = totalXP() > 0, intro = nx && now.intro.includes(nx.id);
    const stamps = Object.keys(docs).filter(k => /^d\./.test(k) && docs[k].x).sort().slice(-6), tilt = [-4, 3, -2, 4, -3, 2];
    const book = (t, i) => { const n = doneIn(t.ids), all = t.ids.length, [c, h] = CLOTH[t.id], cls = c === 'mustard' ? ' pale' : '', say = `${n} of ${all} lessons done`;
      return t === now ? `<a class="book cover${cls}" href="#track-${t.id}" style="--cloth:var(--${c});--p:${(n / all).toFixed(2)}"><i class="ribbon" aria-hidden="true"></i><strong>${esc(t.name)}</strong><small>${all} lessons<br>${n === all ? 'All read' : n ? `You are on ${t.ids.indexOf(nx.id) + 1}` : 'Not opened yet'}</small></a>`
        : `<a class="book spine${cls}" href="#track-${t.id}" style="--cloth:var(--${c});--h:${h}px" aria-label="${esc(t.name)}, ${say}"><i>${n === all ? icon('check') : i + 1}</i><span>${esc(t.name)}</span></a>`; };
    page(`<div class="bar"><b>Data Reps</b><a href="#account">${me ? esc(me.name) : 'Log in'}</a></div>
    <div class="front"><header class="say">${begun ? `<h1>${nx ? 'Pick up where you left off' : 'You have read all four books'}</h1><p>${nx ? `${doneIn(ORDER)} of ${ORDER.length} lessons read. At your pace you finish around ${dmy(S.last)}. <a class="u" href="#plan">Change the pace</a>` : 'Keep it fresh with a review, or ask the practice database something of your own.'}</p>` : '<h1>Four small books about working with data</h1><p>Learn SQL, Google Sheets and Excel from zero, a few pages at a time. It\'s free, and you don\'t need an account.</p>'}</header>
    <nav class="shelf" aria-label="The four books">${TRACKS.map(book).join('')}</nav>
    <section class="next">${nx ? `<h2>${esc(nx.t)}</h2><p>${fmt(nx.why)} ${nx.min}&nbsp;minutes.</p><a class="main" href="#lesson-${nx.id}">${begun ? 'Carry on reading' : 'Open the first page'}</a>` : '<h2>Ask your own question</h2><p>Write any query you like. You can\'t break anything.</p><a class="main" href="#query">Open the database</a>'}${intro ? '<button class="plain skip" id="skip">I know the basics, skip ahead</button>' : ''}${rv ? `<a class="due" href="#review"><b>Review ${rv} question${rv > 1 ? 's' : ''}</b> before you forget ${rv > 1 ? 'them' : 'it'}</a>` : ''}</section></div>
    <div class="desk"><section class="toc"><h2>What is in them</h2><ul>${TRACKS.map(t => `<li><a href="#track-${t.id}"><strong>${esc(t.name)}</strong><small>${esc(t.goal)}</small><span>${doneIn(t.ids)} of ${t.ids.length}</span></a></li>`).join('')}<li><a href="#real"><strong>After the books: real data</strong><small>Harder questions on IPL cricket and an online shop's orders</small><span>${sum(REALS.map(realDone))} of ${sum(REALS.map(k => REAL[k].qs.length))}</span></a></li></ul></section>
    <section class="slip"><h2>Your date slip</h2><p>${stamps.length ? `<b>${st} day${st === 1 ? '' : 's'} in a row</b>, and ${today().x || 0} points today.` : 'Practise today, and the date gets stamped here.'}</p><ul class="dates" aria-label="Days you practised">${[...Array(6)].map((_, i) => `<li>${stamps[i] ? `<span style="--a:${tilt[i]}deg">${dmy(new Date(stamps[i].slice(2) + 'T12:00'), { day: 'numeric', month: 'short' })}</span>` : ''}</li>`).join('')}</ul></section></div>
    <p class="keepit">${me ? `Your place is kept on every device where you log in as ${esc(me.name)}.` : 'Your place is kept in this browser. <a class="u" href="#account">Log in</a> if you also want it on another phone or laptop.'}</p>`);
    if (intro) $('#skip').onclick = () => skip(now, 1);
  },
  track(id) {
    const t = TRACKS.find(x => x.id === id); if (!t) return PAGES.home(); const n = doneIn(t.ids), c = CLOTH[id][0], gone = skipped(t) && !t.ids.some(i => t.intro.includes(i));
    const rows = f => t.ids.map((i, k) => f(i) ? lessonRow(L[i], { n: k + 1 }) : '').join(''), open = t.ids.find(i => !lessonDone(L[i]));
    page(`<a class="up" href="#home">${icon('back')}The shelf</a><article class="opened"><header class="${c === 'mustard' ? 'pale' : ''}" style="--cloth:var(--${c});--p:${(n / t.ids.length).toFixed(2)}"><i class="ribbon" aria-hidden="true"></i><h1>${esc(t.name)}</h1><p>${esc(t.goal)}</p><p>${n === t.ids.length ? `All ${n} lessons read.` : `${n} of ${t.ids.length} lessons read.`}</p>${open ? `<a class="main" href="#lesson-${open}">${n ? 'Carry on' : 'Start'} with ${esc(L[open].t)}</a>` : ''}</header>
    <div class="contents"><h2>Contents</h2>${isSQL(t.all.at(-1)) && (docs.types || sqlDone()) ? `<p class="mute kind">You are learning ${list(typesOn().map(tn))}. <a class="u" href="#types">Add or change a type</a></p>` : ''}
    ${t.intro.length ? `<div class="group"><h3>If you are new to this</h3>${t.intro.every(i => lessonDone(L[i])) ? '' : `<button class="plain" id="skip">${skipped(t) ? 'Bring it back' : 'Skip these'}</button>`}</div>${gone ? '<p class="mute">You skipped the introduction.</p>' : `<ol class="rows">${rows(i => t.intro.includes(i))}</ol>`}<div class="group"><h3>Lessons</h3></div>` : ''}<ol class="rows">${rows(i => !t.intro.includes(i))}</ol></div></article>`);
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
    const book = trackOf(id), u = focus(book.name, book), was = lessonDone(l), N = steps.length; Count.once('start', id);
    let at = Math.min(draft('ui.' + id) ?? 0, N); if (was) at = 0;
    const back = () => at > 0 && [icon('back'), () => show(at - 1), 'ico', 'Back'];
    const show = i => {
      at = i; draft('ui.' + id, i); u.set(i / N); u.clk.textContent = i < N ? `Page ${i + 1} of ${N}` : ''; const s = steps[i], T = u.stage;
      if (!s) return finish();
      if (s.k === 'learn') { T.innerHTML = `${i ? '' : `<h1>${esc(l.t)}</h1><p class="lead">${again ? `You know this lesson from ${list(had.filter(t => !missing.has(t)).map(tn)) || 'another type'}. ${s.b.length ? `Here is what is different in ${list([...missing].map(tn))}` : `Everything in it works in ${list([...missing].map(tn))} too, but ${ask.length > 1 ? ask.length + ' answers are' : 'one answer is'} written differently`}.` : fmt(l.why)}</p>`}<div class="learn">${draw(s.part, s.b)}</div>`; PIC.wire(T); }
      if (s.k === 'ex') {
        const g = l.ex.g || (/^(sheet|xl)$/.test(l.c.id) && l.do.find(e => e.g)?.g); T.innerHTML = `<p class="eg">Example</p><h2 class="q">${fmt(l.ex.q)}</h2>${g ? `<div class="app">${gridHTML(g)}</div>` + SAMPLE : ''}<ol class="steps"></ol>`;
        let k = 0; const more = () => { $('.steps', T).append(el(`<li><div>${draw('ex', [k++])}</div></li>`)); foot(u.foot, [back(), k < l.ex.s.length ? ['Next step', () => { more(); $('.steps', T).lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }] : ['Now you try', () => show(i + 1)]]); }; more(); enter(T); return;
      }
      if (s.k === 'do') exercise(s.e, T, u.foot, { tag: `Question ${s.i + 1} of ${ask.length}${inType(s.e)}`, next: () => { const n = steps.findIndex((x, j) => j > i && x.k === 'do' && (was || !sc(x.e.id))); show(n < 0 ? N : n); }, skip: () => show(i + 1) });
      else foot(u.foot, [back(), !i && ['Skip to questions', () => show(Q), 'plain'], [i ? 'Continue' : 'Start', () => show(i + 1)]]);
      enter(T);
    };
    const finish = () => {
      const left = steps.findIndex(s => s.k === 'do' && !sc(s.e.id)), nl = next(), T = u.stage; draft('ui.' + id, 0); u.set(1);
      if (left >= 0) { const n = l.do.filter(e => !sc(e.id)).length; T.innerHTML = `<div class="fin"><h1>${n} question${n > 1 ? 's' : ''} left</h1><p class="lead">Finish ${n > 1 ? 'them' : 'it'} to complete this lesson.</p></div>`; foot(u.foot, [['Later', () => location.hash = from, ''], ['Finish now', () => show(left)]]); return enter(T); }
      const half = l.do.filter(e => sc(e.id) < 1).length; Count.once('finish', id);
      T.innerHTML = `<div class="fin"><p class="stamp${was ? '' : ' new'}"><span>${was ? 'Read again' : 'Read'}</span>${dmy(new Date(), { day: 'numeric', month: 'short', year: 'numeric' })}</p><h1>${esc(l.t)}</h1><p class="lead">${was ? 'Practising again is how it sticks.' : 'Good work. The next lesson builds on this one.'}</p><p class="mute">${doneIn(book.ids)} of ${book.ids.length} lessons read in ${esc(book.name)}. ${today().x || 0} points today.${half ? ` ${half} question${half > 1 ? 's' : ''} at half marks will come back in review.` : ''}</p></div>`;
      foot(u.foot, [['Done', () => location.hash = 'home', ''], nl ? ['Next lesson', () => location.hash = 'lesson-' + nl.id] : ['See your progress', () => location.hash = 'progress']]); enter(T);
    };
    show(at);
  },
  plan(all) {
    const s = set(), S = schedule(), fin = ORDER.filter(i => lessonDone(L[i])).sort((a, b) => doneAt(L[b]) - doneAt(L[a]));
    const short = { day: 'numeric', month: 'short' }, days = all === true ? S.days : S.days.slice(0, 7);
    page(`<header><h1>${S.rem.length ? `You finish around ${dmy(S.last)}` : 'Every lesson is done'}</h1><p>${S.rem.length ? `${S.rem.length} lessons left. Miss a day and the dates move with you.` : 'Keep it fresh with reviews and free queries.'}</p></header>
    <div class="set"><fieldset><legend>Lessons a day</legend><div class="seg">${[1, 2, 3, 4].map(n => `<label><input type="radio" name="pace" value="${n}" ${n === s.pace ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset><fieldset><legend>Sundays</legend><div class="seg">${[[1, 'Rest'], [0, 'Learn']].map(([v, n]) => `<label><input type="radio" name="rest" value="${v}" ${v === s.rest ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset></div>
    <ol class="days">${days.map((x, i) => `<li${x.off ? ' class="off"' : ''}><time><b>${x.d.getDate()}</b>${i ? dmy(x.d, { weekday: 'short' }) + (x.d.getDate() === 1 ? ', ' + dmy(x.d, { month: 'short' }) : '') : 'Today'}</time><div>${x.off ? '<p class="mute">Rest day.</p>' : x.take.length ? `<ul class="rows">${x.take.map(j => lessonRow(L[j], { sub: trackOf(j).name })).join('')}</ul>` : '<p class="mute">Today\'s lessons are done.</p>'}</div></li>`).join('')}</ol>
    ${days.length < S.days.length ? `<button id="all">Show all ${S.days.length} days</button>` : ''}
    ${fin.length ? `<section><details><summary>${fin.length} done so far</summary><ul class="rows">${fin.map(i => lessonRow(L[i], { sub: dmy(new Date(doneAt(L[i])), short) })).join('')}</ul></details></section>` : ''}`);
    if ($('#all')) $('#all').onclick = () => { const y = scrollY; PAGES.plan(true); end(); scrollTo({ top: y }); };
    app.querySelectorAll('[type=radio]').forEach(i => i.onchange = () => { put('settings', { ...set(), [i.name]: +i.value }); const y = scrollY; PAGES.plan(all); end(); scrollTo({ top: y }); $(`[name=${i.name}]:checked`).focus(); });
  },
  practice() {
    const n = due().length, t = typesOn()[0];
    page(`<header><h1>Practise what you have read</h1></header>
    <div class="prac"><section class="slip again"><h2>${n ? `${n} question${n > 1 ? 's' : ''} to look at again` : 'Nothing to review today'}</h2><p>${n ? 'You answered these a while ago. See if they are still there.' : 'Questions you have answered come back here after 1, 3, 7, 14 and 30 days, just before you would forget them.'}</p>${n ? '<a class="main" href="#review">Start the review</a>' : ''}</section>
    <section class="try"><a class="app" href="#query" aria-label="Open the database and write your own query"><span class="bar2"><span class="run">Run</span><span class="db-name">${tn(t)}</span></span><pre>${hl("SELECT city, COUNT(*) AS users\nFROM users\nGROUP BY city;")}</pre></a><h2>Ask your own question</h2><p>The shop database is yours to try things on. You can't break it.</p><a class="u" href="#query">Open the database</a></section></div>
    <section class="toc"><h2>Harder questions on real data</h2><p class="mute">Real tables with real mistakes in them. Best after the two SQL books.</p><ul>${realRows()}</ul></section>
    <p class="keepit">Want to use the real software? <a class="u" href="#tools">Here is how to get it for free</a>, with the same practice data.</p>`);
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
  /* the two real datasets, one of them, and one question on it */
  real(id) {
    const [k, n] = (id || '').split('.'), D = REAL[k];
    if (!D) return page(`<a class="up" href="#practice">${icon('back')}Practice</a><header><h1>Now try it on real data</h1><p>The lessons use small, tidy tables that we made up. These two are real: they are bigger, and some values are missing, doubled or spelled two ways. You see the result to reach, and you work out how to get there.</p><p>You can find both on <a class="ext" href="https://www.kaggle.com/datasets" target="_blank" rel="noopener">Kaggle</a>, and each page below names the people who made the data.</p></header>
    <section class="toc"><ul>${realRows()}</ul></section>
    <section class="note plainnote"><p>New to SQL? Read <a class="u" href="#track-sql">SQL basics</a> and <a class="u" href="#track-psql">${esc(TRACKS[1].name)}</a> first. These questions use nearly everything in them.</p></section>
    <p class="keepit">Done with these? <a class="u" href="#next">See what to do next</a>, with two free certificates you can earn on Kaggle.</p>`);
    if (n !== undefined && D.qs[n]) return realQuestion(k, +n);
    const at = D.qs.findIndex((_, i) => !realDid(k, i)), done = realDone(k);
    page(`<a class="up" href="#real">${icon('back')}Real data</a><article class="opened"><header style="--cloth:var(--${D.cloth});--p:${(done / D.qs.length).toFixed(2)}"><i class="ribbon" aria-hidden="true"></i><h1>${esc(D.name)}</h1><p>${esc(D.about)} ${esc(D.size)}.</p><p>${done} of ${D.qs.length} questions done.</p>${at < 0 ? '' : `<a class="main" href="#real-${k}.${at}">${done ? 'Carry on' : 'Start'} with question ${at + 1}</a>`}</header>
    <div class="contents"><h2>Questions</h2><p class="mute kind">Checked in ${list(typesOn().map(tn))}. <a class="u" href="#types">Add or change a type</a></p>
    <ol class="rows">${D.qs.map((q, i) => { const d = realDid(k, i), T = typesOn().filter(t => sc(realId(k, i, t))); return `<li class="${d ? 'done' : i === at ? 'now' : ''}"><a href="#real-${k}.${i}"><i class="num">${d ? icon('tick') : i + 1}</i><span><strong>${esc(q.t)}</strong>${d && typesOn().length > 1 ? `<small>Done in ${list(T.map(tn))}</small>` : ''}</span><small>${q.level}</small></a></li>`; }).join('')}</ol></div></article>
    <section><h2>Ask it something yourself</h2><p>The same tables, with an empty editor. <a class="u" href="#query-${k}">Open the ${k === 'ipl' ? 'cricket' : 'shop'} data</a></p></section>
    <section class="facts-box"><h2>Good to know about this data</h2><ul class="facts">${D.notes.map(x => `<li>${fmt(x)}</li>`).join('')}</ul></section>
    <section class="facts-box"><h2>Where it comes from</h2><p>${D.credit}</p><p>The same data is popular on Kaggle, a site where people share datasets and practise on them: <a class="ext" href="${D.kaggle[1]}" target="_blank" rel="noopener">${D.kaggle[0]}</a>. Data Reps is not part of Kaggle, and Kaggle, Cricsheet and the authors have not checked these questions.</p></section>`);
  },
  /* where to go after this site */
  next() {
    const out = (u, t) => `<a class="ext" href="${u}" target="_blank" rel="noopener">${t}</a>`;
    page(`<a class="up" href="#practice">${icon('back')}Practice</a><header><h1>What next?</h1><p>If you want a certificate to show, Kaggle gives one for each of its short SQL courses. They are free. You take the courses on Kaggle's own site, and the certificates come from Kaggle, not from us.</p></header>
    <section class="tool"><h2>First: Intro to SQL</h2><p>About 3 hours. You will know most of it already: SELECT, WHERE, GROUP BY, HAVING, ORDER BY, WITH and JOIN. That makes it a good way to get used to Kaggle.</p><p>${out('https://www.kaggle.com/learn/intro-to-sql', 'Open Intro to SQL on Kaggle')}</p></section>
    <section class="tool"><h2>Then: Advanced SQL</h2><p>About 4 hours. More on joins and UNION, window functions, columns that hold a list, and how to write queries that read less data.</p><p>${out('https://www.kaggle.com/learn/advanced-sql', 'Open Advanced SQL on Kaggle')}</p></section>
    <section class="tool"><h2>What will look different there</h2><ol class="how"><li>You need a free Kaggle account.</li><li>The exercises use BigQuery, Google's type of SQL. Table names are long and stand between backticks, like <code>\`project.dataset.table\`</code>.</li><li>You work in a notebook, which is a page with boxes of Python code. Your query goes between the quotes in a box, and you press Run on it. You don't need to know Python: change only the part they ask for.</li><li>Do every exercise in a course. Kaggle gives you the certificate when they are all done.</li></ol></section>
    <section class="tool"><h2>Then pick a dataset of your own</h2><p>Kaggle has many free datasets. Choose one about something you like, write down three questions, and answer them with SQL. Check the license on the dataset's page before you share it.</p><p>${out('https://www.kaggle.com/datasets', 'Look at the datasets on Kaggle')}</p></section>
    <p class="keepit">Data Reps is not part of Kaggle. We last checked these courses in December 2026, so times and lessons may have changed.</p>`);
  },
  review() {
    const list = due().slice(0, 10), u = focus('Review'); let i = 0, right = 0;
    const step = () => {
      u.set(list.length ? i / list.length : 1); u.clk.textContent = i < list.length ? `${i + 1} of ${list.length}` : ''; const e = list[i];
      if (!e) { u.stage.innerHTML = `<div class="fin"><h1>${list.length ? `${right} of ${list.length} remembered` : 'Nothing to review yet'}</h1><p class="lead">${list.length ? 'The ones you missed come back tomorrow.' : 'Finish a lesson first. Its questions return here so that you keep them.'}</p></div>`; foot(u.foot, [['Done', () => location.hash = 'home']]); return enter(u.stage); }
      exercise(e, u.stage, u.foot, { review: true, tag: `From <a href="#lesson-${e.l.id}">${esc(e.l.t)}</a>${inType(e)}`, next: ok => { if (ok) right++; i++; step(); }, skip: () => { i++; step(); } }); enter(u.stage);
    }; step();
  },
  query(data) {
    if (!REAL[data]) data = '';
    const own = data ? 'fq.' + data : 'fq', u = focus(data ? REAL[data].short : 'Free query', 0, data ? '#real-' + data : undefined), T = u.stage; $('.prog').hidden = true; let type = TYPES.includes(draft('fqt')) ? draft('fqt') : typesOn()[0], busy = false;
    T.innerHTML = `<div class="qq"><h2 class="q">Ask the ${data === 'ipl' ? 'cricket data' : data ? 'shop\'s orders' : 'shop database'} anything</h2><p>You can't break it. Try this one: ${data === 'ipl' ? 'which city had the most matches?' : data ? 'which product sold the most pieces?' : 'which city spends the most?'}</p></div><div class="work"><fieldset class="kinds"><legend>Type of SQL</legend><div class="seg">${TYPES.map(t => `<label><input type="radio" name="kind" value="${t}" ${t === type ? 'checked' : ''}><span>${tn(t)}</span></label>`).join('')}</div></fieldset>${schemaHTML(data)}${editor('fq', 'SQL query', type)}</div>`; T.classList.add('duo');
    const t = $('#fq'), out = $('.out', T); t.value = draft(own) || `SELECT *\nFROM ${data ? tablesOf(data)[0][0] : 'orders'}\nLIMIT 10;`; const paint = colour(t); t.addEventListener('input', () => { draft(own, t.value); paint(); });
    T.onclick = ev => { const b = ev.target.closest('[data-i]'); if (b) insertAt(t, b.dataset.i); };
    const run = async () => { if (busy) return; busy = true; out.innerHTML = opening(type, data); try { const r = await Engines.run(type, data || 7, t.value.replace(/[‘’]/g, "'")); if (!t.isConnected) return; out.innerHTML = resTable(r); foot(u.foot, [['Run', run]]); out.scrollIntoView({ block: 'nearest' }); } catch (e) { if (!t.isConnected) return; out.innerHTML = ''; const [head, text] = sqlError(e, type, data); foot(u.foot, [['Run', run]], { tone: 'no', head, body: `<p>${fmt(text)}</p>` }); } finally { busy = false; } };
    T.querySelectorAll('[name=kind]').forEach(i => i.onchange = () => { type = i.value; draft('fqt', type); $('.db-name', T).textContent = tn(type); out.innerHTML = ''; foot(u.foot, [['Run', run]]); });
    $('.run', T).onclick = run; foot(u.foot, [['Run', run]]); t.onkeydown = k => { if (k.key === 'Enter' && (k.ctrlKey || k.metaKey)) { k.preventDefault(); run(); } };
  },
  /* the choice of types. "then" is the lesson to go on to, when the question comes up on the way there */
  types(then) {
    const on = typesOn(), first = !docs.types && !sqlDone(), ABOUT = { sqlite: 'The simplest one to start with. It runs inside phones and apps, and there is nothing to set up.', postgres: 'Used by many startups. A little stricter than the others, which helps you notice mistakes.', mysql: 'Behind many websites, including the ones made with WordPress.' };
    const all = t => SQLL.filter(l => l.type ? l.type === t : TRACKS.some(k => k.all.includes(l.id))).flatMap(l => l.type ? l.do : l.base.map((_, j) => version(l, j, t)));
    const say = t => { if (first) return t === 'sqlite' ? '<b>Not sure? Start here.</b>' : ''; const q = all(t), n = q.filter(e => sc(e.id)).length; return n === q.length ? 'Every question done.' : !n ? '' : on.includes(t) ? `${n} of ${q.length} questions done.` : `You have already done ${n} of its ${q.length} questions, because they are written the same way.`; };
    page(`${first ? '' : `<a class="up" href="#track-sql">${icon('back')}SQL basics</a>`}<header><h1>Which SQL do you want to learn?</h1><p>SQL comes in a few types, made by different people. Most of it is written the same way in all of them. ${first ? 'You can add another one later.' : 'Your progress is kept for each type, also if you take one off.'}</p></header>
    <form class="choose"><fieldset><legend class="sr">Types of SQL</legend>${TYPES.map(t => `<label><input type="checkbox" name="type" value="${t}" ${on.includes(t) ? 'checked' : ''}><span><strong>${tn(t)}</strong><small>${ABOUT[t]}</small><small>${say(t)}</small></span></label>`).join('')}</fieldset>
    <p class="mute" id="how"></p><button class="go"></button></form>
    <section><h2>Two more you may meet at work</h2><p class="mute">BigQuery is Google's, and SQL Server is Microsoft's. They can't run inside a browser, so there is no practice for them here. What you learn still helps, because these are the parts that change:</p>
    <div class="scroll"><table class="res"><thead><tr><th></th><th>First 5 rows</th><th>Month of a date</th><th>Days between</th><th>Join text</th></tr></thead><tbody>${[['SQLite', 'LIMIT 5', 'substr(d, 1, 7)', 'julianday(b) - julianday(a)', 'x || y'], ['PostgreSQL', 'LIMIT 5', "to_char(d, 'YYYY-MM')", 'b - a', 'x || y'], ['MySQL', 'LIMIT 5', "DATE_FORMAT(d, '%Y-%m')", 'DATEDIFF(b, a)', 'CONCAT(x, y)'], ['BigQuery', 'LIMIT 5', "FORMAT_DATE('%Y-%m', d)", 'DATE_DIFF(b, a, DAY)', 'x || y'], ['SQL Server', 'SELECT TOP 5', "FORMAT(d, 'yyyy-MM')", 'DATEDIFF(day, a, b)', 'x + y']].map(([n, ...c]) => `<tr><th scope="row">${n}</th>${c.map(x => `<td><code>${esc(x)}</code></td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
    <p class="mute small">The databases on this site are real ones: sql.js, <a href="https://github.com/electric-sql/pglite" target="_blank" rel="noopener">PGlite</a> (<a href="engines/postgres/LICENSE" target="_blank">Apache 2.0</a>) and <a href="https://github.com/benmerckx/mysql-wasm" target="_blank" rel="noopener">mysql-wasm</a> (<a href="engines/mysql/licenses/mysql-server.txt" target="_blank">GPL 2.0</a>).</p>`);
    const f = $('.choose'), picked = () => [...f.querySelectorAll(':checked')].map(x => x.value);
    const draw = () => { const p = picked(), size = p.filter(t => Engines.TYPES[t].size).map(t => `${tn(t)} is ${Engines.TYPES[t].size}`); $('.go', f).textContent = !p.length ? 'Choose at least one' : first ? 'Start with ' + list(p.map(tn)) : 'Save'; $('.go', f).disabled = !p.length; $('#how').textContent = [p.length > 1 && 'Where a query is written differently, you see the versions together and practise each one.', size.length && `The first time you run a query, the database has to download: ${list(size)}.`].filter(Boolean).join(' '); };
    f.onchange = draw; draw();
    f.onsubmit = ev => { ev.preventDefault(); const p = picked(); if (!p.length) return; saveTypes(p); if (then) render(); else location.hash = 'track-sql'; };
  },
  progress() {
    const all = Object.values(E), right = k => all.filter(e => e.k === k && sc(e.id)).length, n = doneIn(ORDER), nx = next(), st = streak(), q = right('sql') + Object.keys(docs).filter(k => k.startsWith('e.real-') && docs[k].s).length, f = right('sheet'), some = (x, w) => `${x} ${w}${x === 1 ? '' : 's'}`;
    const marks = [['Finish your first lesson', n > 0], ['Practise 7 days in a row', st >= 7], ['Get 25 queries right', q >= 25], ['Get 25 formulas right', f >= 25], ...TRACKS.map(t => ['Read all of ' + t.name, t.ids.every(i => lessonDone(L[i]))])];
    const days = [...Array(14)].map((_, i) => { const d = new Date(Date.now() - (13 - i) * DAY); return [d, docs['d.' + iso(d)]?.x || 0]; }), tilt = [-4, 3, -2, 4, -3];
    page(`<header><h1>${n ? `${n} of ${ORDER.length} lessons read` : 'Nothing read yet'}</h1><p>${n || totalXP() ? `You have written ${list([[q, 'quer'], [f, 'formula']].filter(x => x[0]).map(([x, w]) => w === 'quer' ? `${x} right quer${x === 1 ? 'y' : 'ies'}` : some(x, 'right formula'))) || 'no queries or formulas yet'}. ${some(totalXP(), 'point')} so far, which is level ${level()}.` : 'What you read, the days you practise and the queries you get right will be kept here.'}</p>${n || !nx ? '' : `<a class="main" href="#lesson-${nx.id}">${totalXP() ? 'Carry on with' : 'Start with'} ${esc(nx.t)}</a>`}</header>
    <div class="desk"><section class="slip"><h2>The last 14 days</h2><p>${st ? `<b>${some(st, 'day')} in a row</b>, and ${some(today().x || 0, 'point')} today.` : 'Each day you practise gets a stamp.'}</p><ul class="dates fort" aria-label="The last 14 days">${days.map(([d, x], i) => `<li>${x ? `<span style="--a:${tilt[i % 5]}deg">${d.getDate()}</span><span class="sr">, ${some(x, 'point')}</span>` : `<small>${d.getDate()}</small>`}</li>`).join('')}</ul></section>
    <section class="toc"><h2>Your books</h2><ul>${TRACKS.map(t => { const k = doneIn(t.ids), p = t.ids.reduce((a, i) => a + lessonScore(L[i]), 0) / t.ids.length; return `<li><a href="#track-${t.id}"><strong>${esc(t.name)}</strong><span>${k} of ${t.ids.length}</span><i class="edge" style="--cloth:var(--${CLOTH[t.id][0]});--p:${p.toFixed(3)}" aria-hidden="true"></i></a></li>`; }).join('')}</ul></section></div>
    <section><h2>Things to tick off</h2><ul class="marks">${marks.map(m => `<li class="${m[1] ? 'on' : ''}"><i>${m[1] ? icon('tick') : ''}</i>${esc(m[0])}${m[1] ? '<span class="sr">, done</span>' : ''}</li>`).join('')}</ul></section>
    <p class="keepit">${me ? `Kept on every device where you log in as ${esc(me.name)}. <a class="u" href="#account">Your account</a>` : 'Kept in this browser. <a class="u" href="#account">Log in</a> if you also want it on another phone or laptop.'}</p>`);
  },
  account(fresh = true) {
    const up = `<a class="up" href="#home">${icon('back')}The shelf</a>`, G = '<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"/></svg>';
    const gbox = (text, carry) => { const d = $('#google'); if (!d) return; d.innerHTML = inApp() ? '<p class="mute">To log in with Google, open this page in Chrome or Safari. Google doesn\'t allow it inside other apps.</p>' : `<button type="button" class="google">${G}<span>${text}</span></button>`; const b = $('.google', d); if (b) b.onclick = () => { b.disabled = true; toGoogle(carry).catch(() => { b.disabled = false; $('.note2').textContent = 'That did not work. Try again.'; }); }; d.hidden = false; };
    const offer = (text, carry, more = () => { }) => { if (LS.get('il.google', false)) { gbox(text, carry); more(); } googleOn().then(on => { const d = $('#google'); if (!d) return; if (on && d.hidden) { gbox(text, carry); more(); } else if (!on) d.hidden = true; }); };
    if (me) {
      page(`${up}<header><h1>Your place is kept</h1><p>Logged in as <b>${esc(me.name)}</b>${me.via ? ' with Google' : ''}. Log in the same way on another phone or computer to see your progress there.</p></header><div class="acct card">${me.via ? '' : '<div id="google" hidden></div>'}<button id="out">Log out</button><button class="plain" id="all">Log out on every device</button><button class="plain" id="del">Delete my account</button><p class="note2" role="status"></p></div>${me.via ? '<p class="keepit" id="own" hidden><a class="u" href="#stats">See the visitor numbers</a></p>' : ''}<p class="keepit"><a class="u" href="privacy.html">What we keep, and what we don't</a></p>`);
      const p = $('.note2'); let sure = false;
      const out = all => async e => { e.target.disabled = true; p.textContent = 'Syncing first…'; if (await logout(all)) location.hash = 'home'; else { e.target.disabled = false; p.textContent = 'Could not reach your account, so you are still logged in and nothing is lost. Try again later.'; } };
      $('#out').onclick = out(false); $('#all').onclick = out(true);
      $('#del').onclick = async e => { if (!sure) { sure = true; e.target.textContent = 'Yes, delete it'; p.textContent = 'This removes your account and the progress stored in it. The copy in this browser stays.'; return; } e.target.disabled = true; try { await removeAccount(); PAGES.account(); end(); } catch { e.target.disabled = false; p.textContent = 'That did not work. Try again in a minute.'; } };
      if (!me.via) offer('Move to Google', true, () => $('#google').append(el('<p class="mute">Your progress moves along, and there is no password to lose. Your username account stays until you delete it.</p>')));
      else token().then(t => call('/rest/v1/rpc/stats', { token: t, body: {} })).then(x => { if (x && $('#own')) $('#own').hidden = false; }).catch(() => { });
      return;
    }
    page(`${up}<header><h1>Keep your place on every device</h1><p>You don't need an account. Your progress is already saved in this browser. Log in only if you want it to follow you to other phones and computers.</p></header>
    <form class="acct card"><div id="google" hidden></div><div class="seg" role="group" aria-label="Choose">${[['1', 'New here'], ['0', 'Log in']].map(([v, n]) => `<label><input type="radio" name="mode" value="${v}" ${(v === '1') === fresh ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>
    <label class="field">Username<input name="username" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="20" required></label><label class="field">Password<input name="password" type="password" autocomplete="${fresh ? 'new-password' : 'current-password'}" maxlength="72" required></label>
    <button class="go">${fresh ? 'Create account' : 'Log in'}</button><p class="note2" role="status"></p><p class="mute">${fresh ? 'Use a password you don\'t use elsewhere, at least 8 characters, and save it. We don\'t ask for an email here, so a lost password can\'t be reset.' : 'Lost your password? Make a new account in a browser that has your progress, and it moves over.'}</p></form><p class="keepit"><a class="u" href="privacy.html">What we keep, and what we don't</a></p>`);
    const f = $('form'), p = $('.note2'), name = f.elements.username, pw = f.elements.password; p.textContent = oops; oops = '';
    offer('Continue with Google', false, () => $('#google').append(el('<p class="or"><span>or use a username</span></p>')));
    f.querySelectorAll('[name=mode]').forEach(i => i.onchange = () => { const v = name.value; PAGES.account(i.value === '1'); end(); $('form').elements.username.value = v; $('[name=mode]:checked').focus(); });
    f.onsubmit = async ev => {
      ev.preventDefault(); const n = name.value.trim().toLowerCase(), b = $('.go', f);
      if (!/^[a-z0-9_]{3,20}$/.test(n)) { p.textContent = 'Use 3 to 20 letters, numbers or _ for the username.'; return name.focus(); }
      if (pw.value.length < 8) { p.textContent = 'The password needs at least 8 characters.'; return pw.focus(); }
      b.disabled = true; p.textContent = 'One moment…';
      try { await login(n, pw.value, fresh); location.hash = 'home'; }
      catch (e) { b.disabled = false; p.textContent = { taken: 'That username is taken. Try another one, or log in.', invalid_credentials: 'The username or password is not right.', limit: 'Too many new accounts right now. Try again in an hour.', password: 'Choose a stronger password, at least 8 characters.', leaked: 'That password is easy to guess, or it was in a data leak on another site. Choose a different one.' }[e.code] || (e.status === 429 ? 'Too many tries. Wait a few minutes.' : 'Login is not available right now. Your progress is still saved in this browser.'); }
    };
  },
  /* the numbers, for the owner of the site only: the server gives them to no one else */
  async stats(span = 'all') {
    const up = `<a class="up" href="#account">${icon('back')}Your account</a>`, day = iso(new Date(Date.now() - ({ week: 6, month: 29 }[span] || 0) * DAY)); let S = null, fail = false;
    page(`${up}<header><h1>Visitor numbers</h1><p class="mute">Loading…</p></header>`);
    try { if (me?.via) S = await call('/rest/v1/rpc/stats', { token: await token(), body: span === 'all' ? {} : { since: day } }); } catch { fail = true; }
    if (route() !== 'stats') return;
    if (!S) { page(`${up}<header><h1>Nothing to see here</h1><p>${fail ? 'The numbers could not be loaded. Try again in a minute.' : 'This page is only for the owner of the site.'}</p></header>`); return end(); }
    LS.set('il.nocount', true);                                                               // the owner's own visits would spoil the numbers
    const n = (e, v) => S.totals.filter(x => x[0] === e && (v === undefined || x[1] === v)).reduce((a, x) => a + x[2], 0), top = (e, k = 8) => S.totals.filter(x => x[0] === e).slice(0, k), share = (a, b) => b ? ` (${Math.round(100 * a / b)}%)` : '';
    const people = n('visitor'), right = n('right'), hours = n('minutes') / 60, acc = Object.values(S.accounts).reduce((a, b) => a + b, 0), land = c => { try { return new Intl.DisplayNames('en', { type: 'region' }).of(c); } catch { return c; } };
    const table = (head, rows) => rows.length ? `<div class="scroll"><table class="res"><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ' class="n"' : ''}>${typeof x === 'number' ? nf(x) : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="mute">Nothing yet.</p>';
    const by = {}; S.days.forEach(([d, e, k]) => (by[d] ||= {})[e] = k);
    const says = i => i.startsWith('real-') ? REAL[i.slice(5).split('.')[0]]?.qs[parseInt(i.split('.')[1])]?.t || i : E[i] ? `${E[i].l.t}, question ${+i.split('.')[1].split('@')[0] + 1}` : i;
    page(`${up}<header class="nums"><h1>Visitor numbers</h1><p>${S.first ? `Counted since ${dmy(new Date(S.first + 'T12:00'), { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'Nothing counted yet.'} Your own visits in this browser are left out from now on. Someone who uses a phone and a computer counts as two, and people whose browser asks not to be counted are missing.</p></header>
    <div class="seg" role="group" aria-label="Period">${[['all', 'All time'], ['month', '30 days'], ['week', '7 days']].map(([v, t]) => `<label><input type="radio" name="span" value="${v}" ${v === span ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>
    <section><h2>In one sentence</h2><p>${nf(people)} ${people === 1 ? 'visitor' : 'visitors'} from ${top('country', 300).length} ${top('country', 300).length === 1 ? 'country' : 'countries'} opened the site, ${nf(n('milestone', 'answered'))} started learning, and together they got ${nf(right)} answers right in ${nf(hours, 1)} hours.</p></section>
    <section><h2>How far people get</h2>${table(['Step', 'People'], [['Opened the site', people], ['Came back on another day', n('return')], ['Answered a question', n('milestone', 'answered')], ['Wrote a working SQL query', n('milestone', 'query')], ['Finished a lesson', n('milestone', 'lesson')], ['Finished 5 lessons', n('milestone', 'lessons5')], ['Finished 10 lessons', n('milestone', 'lessons10')], ['Practised on 3 days', n('milestone', 'days3')], ['Practised on 7 days', n('milestone', 'days7')], ['Solved a question on real data', n('milestone', 'real')], ...TRACKS.map(t => ['Finished ' + t.name, n('milestone', 'book-' + t.id)])].map(([a, b], i) => [a, i ? `${nf(b)}${share(b, people)}` : b]))}</section>
    <section><h2>Work done</h2>${table(['What', 'Number'], [['Right answers', right], ['Wrong tries', n('wrong')], ['SQL queries right', n('right', 'sql')], ['Formulas right', n('right', 'sheet')], ['Lessons finished', n('finish')], ['Hours on the site', +hours.toFixed(1)], ['Accounts made', acc], ['Of those, with Google', S.accounts.google || 0]])}</section>
    <section><h2>Day by day</h2>${table(['Day', 'People', 'New', 'Right answers', 'Hours'], Object.keys(by).sort().reverse().slice(0, 30).map(d => [dmy(new Date(d + 'T12:00'), { day: 'numeric', month: 'short' }), by[d].active || 0, by[d].visitor || 0, by[d].right || 0, +((by[d].minutes || 0) / 60).toFixed(1)]))}</section>
    <section><h2>Where they come from</h2>${table(['Link', 'People', 'Started learning'], top('source', 20).map(x => [x[1], x[2], n('learner-from', x[1])]))}<p class="mute">Add <code>?from=</code> and a name to a link to follow it, such as <code>data-reps.pages.dev/?from=reddit-learnsql</code>.</p></section>
    <section><h2>Countries</h2>${table(['Country', 'People'], top('country', 15).map(x => [land(x[1]), x[2]]))}</section>
    <section><h2>Devices and types of SQL</h2>${table(['Device', 'People'], top('device').map(x => [x[1], x[2]]))}${table(['Type of SQL', 'People'], top('type').map(x => [Engines.TYPES[x[1]]?.name || x[1], x[2]]))}</section>
    <section><h2>Lessons</h2>${table(['Lesson', 'Started', 'Finished'], top('start', 60).map(x => [L[x[1]]?.t || x[1], x[2], n('finish', x[1])]))}</section>
    <section><h2>Questions people get wrong most</h2>${table(['Question', 'Wrong tries'], top('miss', 15).map(x => [says(x[1]), x[2]]))}</section>
    <section><h2>Problems</h2>${table(['Where', 'Times'], top('trouble').map(x => [x[1], x[2]]))}</section>`);
    app.querySelectorAll('[name=span]').forEach(i => i.onchange = () => PAGES.stats(i.value)); end();
  }
};
const end = () => app.append(el(`<footer class="end"><p class="sync" role="status">${esc(syncText)}</p><p>Made by Aayan Nadeem, built with AI tools. All data in the lessons is made up. The <a class="u" href="#real">real datasets</a> name their sources. <a class="u" href="privacy.html">Privacy</a></p></footer>`));
/* real data: progress is kept for each type of SQL, like in the lessons */
const REALS = Object.keys(REAL), sum = a => a.reduce((x, y) => x + y, 0), realId = (k, i, t) => `real-${k}.${i}${TAG[t] ? '@' + TAG[t] : ''}`;
const realDid = (k, i) => typesOn().some(t => sc(realId(k, i, t))), realDone = k => REAL[k].qs.filter((_, i) => realDid(k, i)).length;
const realRows = () => REALS.map(k => `<li><a href="#real-${k}"><strong>${esc(REAL[k].name)}</strong><small>${esc(REAL[k].about)}</small><span>${realDone(k)} of ${REAL[k].qs.length}</span></a></li>`).join('');
function realQuestion(k, i) {
  const D = REAL[k], q = D.qs[i], T = typesOn(), u = focus(D.short, 0, '#real-' + k), of = (x, t) => typeof x === 'object' ? x[t] : x;
  const go = j => location.hash = j < D.qs.length ? `real-${k}.${j}` : 'real-' + k;
  u.set(i / D.qs.length); u.clk.textContent = `Question ${i + 1} of ${D.qs.length}`;
  const draw = t => {
    draft('realt', t);
    exercise({ ...q, k: 'sql', id: realId(k, i, t), l: { id: 'real-' + k }, data: k, types: [t], hint: of(q.hint, t), sol: of(q.sol, t), out: REAL_OUT[k][i] }, u.stage, u.foot, { tag: `${q.level}${T.length > 1 ? '' : `, in ${tn(t)}`}`, next: () => go(i + 1), skip: () => go(i + 1) });
    if (T.length > 1) {
      const f = el(`<fieldset class="kinds"><legend>Type of SQL</legend><div class="seg">${T.map(x => `<label><input type="radio" name="kind" value="${x}" ${x === t ? 'checked' : ''}><span>${tn(x)}</span></label>`).join('')}</div></fieldset>`);
      f.onchange = ev => { draw(ev.target.value); $('.kinds :checked', u.stage).focus(); }; $('.work', u.stage).prepend(f);
    }
  };
  draw(T.includes(draft('realt')) ? draft('realt') : T[0]); enter(u.stage);
}
const NAV = [['home', 'Today'], ['plan', 'Plan'], ['practice', 'Practice'], ['progress', 'Progress']];
function render(stay) {
  path();
  const r = route(), m = /^(lesson|track|real|query)-(.+)$/.exec(r), y = scrollY, tab = /^(real|next|tools|query)/.test(r) ? 'practice' : m ? 'home' : r;
  if (!isFocus(r)) { from = r; document.body.classList.remove('focus'); }
  $('#nav').innerHTML = NAV.map(([h, t]) => `<a href="#${h}" ${h === tab ? 'aria-current="page"' : ''}>${t}</a>`).join(''); $('.in-link').textContent = me ? me.name : 'Log in';
  if (m) PAGES[m[1]](m[2]); else (/^(plan|practice|progress|review|query|account|tools|types|real|next|stats)$/.test(r) ? PAGES[r] : PAGES.home)();
  if (!isFocus(r) && r !== 'stats') end();
  scrollTo({ top: stay ? y : 0 });
  if (!stay) Count.add('page', (m ? m[1] : r).replace(/[^a-z]/g, '').slice(0, 10) || 'home');
}
addEventListener('hashchange', () => render());
addEventListener('pageshow', e => e.persisted && route() === 'account' && render(true));       // back from Google with the back button
(async () => { await fromGoogle(); Count.start(); connect(); render(); marks(); })();
}
