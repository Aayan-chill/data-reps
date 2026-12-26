/* A small spreadsheet formula engine and the practice SQL data. No outside code. */
const Formula = (() => {
  class Err { constructor(c, m) { this.err = c; this.msg = m || ''; } }
  const isErr = v => v instanceof Err;
  const col = s => [...s.toUpperCase()].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
  const colName = i => i < 26 ? String.fromCharCode(65 + i) : colName(Math.floor(i / 26) - 1) + colName(i % 26);

  function lex(src) {
    const out = [], re = /\s*(?:("(?:[^"]|"")*")|(\d+\.?\d*|\.\d+)|(\$?[A-Za-z]{1,2}\$?\d+(?![\w(])|\$?[A-Za-z]{1,2}(?=:\$?[A-Za-z]{1,2}(?!\w))|(?<=:)\$?[A-Za-z]{1,2}(?![\w(]))|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*\/^&=<>%(),:;]))/y;
    let i = 0;
    while (i < src.length) {
      if (/^\s*$/.test(src.slice(i))) break;
      re.lastIndex = i; const m = re.exec(src);
      if (!m) {
        const bad = src.slice(i).trim()[0];
        throw new Err('#ERROR!', bad === '"' ? 'A text value is missing its closing quote.' : /[“”‘’']/.test(bad) ? 'Use straight double quotes, like "Jeans".' : 'I could not read "' + bad + '".');
      }
      i = re.lastIndex;
      if (m[1] != null) out.push({ t: 's', v: m[1].slice(1, -1).replace(/""/g, '"') });
      else if (m[2] != null) out.push({ t: 'n', v: +m[2] });
      else if (m[3] != null) out.push({ t: 'r', v: m[3] });
      else if (m[4] != null) out.push({ t: 'f', v: m[4].toUpperCase() });
      else out.push({ t: 'o', v: m[5] === ';' ? ',' : m[5] });
    }
    return out;
  }
  function parse(text) {
    let src = String(text).trim();
    if (src[0] !== '=') throw new Err('#ERROR!', 'Every formula starts with =.');
    const k = lex(src.slice(1)); let p = 0;
    const is = v => k[p] && k[p].t === 'o' && k[p].v === v;
    const need = v => { if (!is(v)) throw new Err('#ERROR!', v === ')' ? 'A closing bracket ) is missing, or two arguments need a comma between them.' : 'Expected ' + v + '.'); p++; };
    const bin = (next, ops) => () => { let a = next(); while (k[p] && k[p].t === 'o' && ops.includes(k[p].v)) { const o = k[p++].v; a = { k: 'b', o, a, b: next() }; } return a; };
    const ref = s => { const m = /^(\$?)([A-Za-z]+)(\$?)(\d+)?$/.exec(s); return { ac: !!m[1], c: col(m[2]), ar: !!m[3], r: m[4] ? +m[4] - 1 : null }; };
    function atom() {
      const t = k[p++];
      if (!t) throw new Err('#ERROR!', 'The formula stops too early.');
      if (t.t === 'n' || t.t === 's') return { k: 'v', v: t.v };
      if (t.t === 'r') {
        const a = ref(t.v);
        if (is(':')) { p++; const u = k[p++]; if (!u || u.t !== 'r') throw new Err('#ERROR!', 'A range needs two ends, like B2:B9.'); return { k: 'g', a, b: ref(u.v) }; }
        if (a.r == null) throw new Err('#NAME?', 'Cell references need a row number, like B2.');
        return { k: 'c', a };
      }
      if (t.t === 'f') {
        if (t.v === 'TRUE' || t.v === 'FALSE') { if (is('(')) { p++; need(')'); } return { k: 'v', v: t.v === 'TRUE' }; }
        if (!is('(')) throw new Err('#NAME?', 'I do not know "' + t.v + '". Text needs double quotes.');
        p++; const args = [];
        if (!is(')')) { do { if (is(',') || is(')')) args.push(null); else args.push(cmp()); } while (is(',') && ++p); }
        need(')');
        return { k: 'f', n: t.v, args };
      }
      if (t.v === '(') { const e = cmp(); need(')'); return e; }
      if (t.v === '-' || t.v === '+') return { k: 'u', o: t.v, a: pow() };
      throw new Err('#ERROR!', 'Unexpected "' + t.v + '".');
    }
    const post = () => { let a = atom(); while (is('%')) { p++; a = { k: 'b', o: '/', a, b: { k: 'v', v: 100 } }; } return a; };
    const pow = bin(post, ['^']), mul = bin(pow, ['*', '/']), add = bin(mul, ['+', '-']), cat = bin(add, ['&']), cmp = bin(cat, ['=', '<>', '<', '>', '<=', '>=']);
    const e = cmp();
    if (p < k.length) throw new Err('#ERROR!', 'There is something extra after the formula: "' + k[p].v + '".');
    return e;
  }
  const num = v => {
    if (isErr(v)) throw v;
    if (Array.isArray(v)) { if (v.length === 1 && v[0].length === 1) return num(v[0][0]); throw new Err('#VALUE!', 'A range was used where one value is needed.'); }
    if (v === '' || v == null) return 0;
    if (v === true) return 1; if (v === false) return 0;
    if (typeof v === 'number') return v;
    if (String(v).trim() !== '' && !isNaN(v)) return +v;
    throw new Err('#VALUE!', '"' + v + '" is text, so it cannot be used in maths.');
  };
  const one = v => { if (Array.isArray(v)) { if (v.length === 1 && v[0].length === 1) v = v[0][0]; else throw new Err('#VALUE!', 'A range was used where one value is needed.'); } if (isErr(v)) throw v; return v; };
  const flat = v => Array.isArray(v) ? v.flat() : [v];
  const eq = (a, b) => typeof a === 'string' || typeof b === 'string' ? String(a).toLowerCase() === String(b).toLowerCase() : (a === '' ? 0 : a) == (b === '' ? 0 : b);
  const test = crit => {
    crit = one(crit);
    let m = typeof crit === 'string' && /^(<>|<=|>=|=|<|>)(.*)$/s.exec(crit), o = m ? m[1] : '=', v = m ? m[2] : crit;
    const n = v !== '' && !isNaN(v) && typeof v !== 'boolean' ? +v : null;
    let rx = null;
    if (typeof v === 'string' && /[*?]/.test(v)) rx = new RegExp('^' + v.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
    return x => {
      if (isErr(x)) return false;
      if (o === '=' || o === '<>') { const s = rx ? rx.test(String(x)) : n !== null ? x !== '' && +x === n : String(x).toLowerCase() === String(v).toLowerCase(); return o === '=' ? s : !s; }
      if (n !== null) { if (typeof x !== 'number') return false; return o === '<' ? x < n : o === '>' ? x > n : o === '<=' ? x <= n : x >= n; }
      if (typeof x !== 'string' || x === '') return false;
      const c = x.localeCompare(v); return o === '<' ? c < 0 : o === '>' ? c > 0 : o === '<=' ? c <= 0 : c >= 0;
    };
  };
  const date = x => new Date((x - 25569) * 864e5);
  const truth = v => { v = one(v); if (typeof v === 'string') { if (/^true$/i.test(v)) return true; if (/^false$/i.test(v)) return false; throw new Err('#VALUE!', 'The condition is not TRUE or FALSE.'); } return !!v; };
  function call(node, ev) {
    const A = node.args, n = node.n, arg = i => { if (A[i] == null) throw new Err('#N/A', n + ' needs more arguments.'); return ev(A[i]); };
    const nums = () => { if (!A.length) throw new Err('#N/A', n + ' needs a range.'); return A.flatMap(a => { const v = ev(a); if (isErr(v)) throw v; if (Array.isArray(v)) return v.flat().map(x => { if (isErr(x)) throw x; return x; }).filter(x => typeof x === 'number'); return [num(v)]; }); };
    const rng = i => { const v = arg(i); if (isErr(v)) throw v; if (!Array.isArray(v)) return [[v]]; return v; };
    const mask = start => {
      let m = null;
      if ((A.length - start) % 2 || A.length <= start) throw new Err('#N/A', n + ' needs ranges and conditions in pairs.');
      for (let i = start; i < A.length; i += 2) { const r = rng(i).flat(), t = test(arg(i + 1)); if (m && m.length !== r.length) throw new Err('#VALUE!', 'The ranges are different lengths.'); m = r.map((x, j) => (!m || m[j]) && t(x)); }
      return m;
    };
    const pick = (vals, m) => { if (vals.length !== m.length) throw new Err('#VALUE!', 'The ranges are different lengths.'); return vals.filter((x, i) => m[i] && typeof x === 'number'); };
    const sum = a => a.reduce((x, y) => x + y, 0), avg = a => { if (!a.length) throw new Err('#DIV/0!', 'There is nothing to average.'); return sum(a) / a.length; };
    const single = () => { const r = rng(0).flat(), t = test(arg(1)), v = A[2] == null ? r : rng(2).flat(); return pick(v, r.map(t)); };
    switch (n) {
      case 'SUM': return sum(nums());
      case 'AVERAGE': return avg(nums());
      case 'MIN': return Math.min(...nums().concat([]), ...(nums().length ? [] : [0]));
      case 'MAX': return Math.max(...nums(), ...(nums().length ? [] : [0]));
      case 'MEDIAN': { const a = nums().sort((x, y) => x - y), h = a.length >> 1; if (!a.length) throw new Err('#NUM!'); return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2; }
      case 'COUNT': return nums().length;
      case 'COUNTA': return A.flatMap(a => flat(ev(a))).filter(x => x !== '' && x != null).length;
      case 'COUNTBLANK': return rng(0).flat().filter(x => x === '').length;
      case 'COUNTUNIQUE': return new Set(A.flatMap(a => flat(ev(a))).filter(x => x !== '').map(String)).size;
      case 'COUNTIF': { if (A.length !== 2) throw new Err('#N/A', 'COUNTIF takes a range and one condition.'); const t = test(arg(1)); return rng(0).flat().filter(t).length; }
      case 'COUNTIFS': return mask(0).filter(Boolean).length;
      case 'SUMIF': if (A.length < 2 || A.length > 3) throw new Err('#N/A', 'SUMIF takes (range to check, condition, range to add).'); return sum(single());
      case 'AVERAGEIF': return avg(single());
      case 'SUMIFS': return sum(pick(rng(0).flat(), mask(1)));
      case 'AVERAGEIFS': return avg(pick(rng(0).flat(), mask(1)));
      case 'MAXIFS': { const a = pick(rng(0).flat(), mask(1)); return a.length ? Math.max(...a) : 0; }
      case 'MINIFS': { const a = pick(rng(0).flat(), mask(1)); return a.length ? Math.min(...a) : 0; }
      case 'SUMPRODUCT': { const r = A.map((_, i) => rng(i).flat()); return r[0].reduce((s, _, i) => s + r.reduce((q, x) => q * (typeof x[i] === 'number' ? x[i] : 0), 1), 0); }
      case 'IF': return truth(arg(0)) ? one(arg(1)) : A[2] == null ? false : one(arg(2));
      case 'IFS': for (let i = 0; i < A.length; i += 2) if (truth(arg(i))) return one(arg(i + 1)); throw new Err('#N/A', 'No condition was true.');
      case 'AND': return A.every((_, i) => flat(arg(i)).every(truth));
      case 'OR': return A.some((_, i) => flat(arg(i)).some(truth));
      case 'NOT': return !truth(arg(0));
      case 'IFERROR': case 'IFNA': try { return one(arg(0)); } catch (e) { if (!isErr(e)) throw e; return A[1] == null ? '' : one(arg(1)); }
      case 'ROUND': case 'ROUNDUP': case 'ROUNDDOWN': { const x = num(arg(0)), q = 10 ** (A[1] == null ? 0 : num(arg(1))), f = n === 'ROUND' ? Math.round : n === 'ROUNDUP' ? Math.ceil : Math.floor; return Math.sign(x) * f(+(Math.abs(x) * q).toFixed(8)) / q; }
      case 'ABS': return Math.abs(num(arg(0)));
      case 'INT': return Math.floor(num(arg(0)));
      case 'DIVIDE': { const d = num(arg(1)); if (!d) throw new Err('#DIV/0!'); return num(arg(0)) / d; }
      case 'LEN': return String(one(arg(0))).length;
      case 'TRIM': return String(one(arg(0))).trim().replace(/ +/g, ' ');
      case 'UPPER': return String(one(arg(0))).toUpperCase();
      case 'LOWER': return String(one(arg(0))).toLowerCase();
      case 'PROPER': return String(one(arg(0))).toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
      case 'LEFT': return String(one(arg(0))).slice(0, A[1] == null ? 1 : num(arg(1)));
      case 'RIGHT': { const s = String(one(arg(0))), c = A[1] == null ? 1 : num(arg(1)); return c ? s.slice(-c) : ''; }
      case 'CONCATENATE': case 'CONCAT': return A.map((_, i) => String(one(arg(i)))).join('');
      case 'MATCH': { const x = one(arg(0)), r = rng(1).flat(); if (A[2] == null || num(arg(2)) !== 0) throw new Err('#N/A', 'Use 0 as the last argument of MATCH to get an exact match.'); const i = r.findIndex(y => eq(y, x)); if (i < 0) throw new Err('#N/A', 'No match was found.'); return i + 1; }
      case 'INDEX': { const r = rng(0); let a = num(arg(1)), b = A[2] == null ? 1 : num(arg(2)); if (r.length === 1 && A[2] == null) { b = a; a = 1; } if (!r[a - 1] || r[a - 1][b - 1] === undefined) throw new Err('#REF!', 'That position is outside the range.'); return r[a - 1][b - 1]; }
      case 'XLOOKUP': { const x = one(arg(0)), l = rng(1).flat(), v = rng(2).flat(); if (l.length !== v.length) throw new Err('#VALUE!', 'The lookup range and the result range are different lengths.'); const i = l.findIndex(y => eq(y, x)); if (i < 0) { if (A[3] != null) return one(arg(3)); throw new Err('#N/A', 'No match was found.'); } return v[i]; }
      case 'VLOOKUP': { const x = one(arg(0)), r = rng(1), c = num(arg(2)); if (A[3] == null || truth(arg(3))) throw new Err('#N/A', 'Add FALSE as the last argument, or VLOOKUP returns the nearest match, which is usually wrong.'); const w = r.find(q => eq(q[0], x)); if (!w) throw new Err('#N/A', 'No match was found in the first column of the range.'); if (c > w.length) throw new Err('#REF!', 'That column number is outside the range.'); return w[c - 1]; }
      case 'UNIQUE': return [...new Map(rng(0).flat().map(x => [String(x).toLowerCase(), x])).values()].map(x => [x]);
      case 'FILTER': { const v = rng(0), m = A.slice(1).map((_, i) => rng(i + 1).flat()); if (!m.length) throw new Err('#N/A', 'FILTER needs a range and a condition.'); if (m.some(x => x.length !== v.length)) throw new Err('#VALUE!', 'The ranges are different lengths.'); const out = v.filter((_, i) => m.every(x => truth(x[i]))); if (!out.length) throw new Err('#N/A', 'No rows match.'); return out; }
      case 'FIND': case 'SEARCH': { const a = String(one(arg(0))), b = String(one(arg(1))), i = n === 'FIND' ? b.indexOf(a) : b.toLowerCase().indexOf(a.toLowerCase()); if (i < 0) throw new Err('#VALUE!', '"' + a + '" is not in the text.'); return i + 1; }
      case 'MID': return String(one(arg(0))).substr(num(arg(1)) - 1, num(arg(2)));
      case 'TEXTJOIN': { const d = String(one(arg(0))), skip = truth(arg(1)); return A.slice(2).flatMap((_, i) => flat(arg(i + 2))).filter(x => !skip || x !== '').join(d); }
      case 'SUBSTITUTE': return String(one(arg(0))).split(String(one(arg(1)))).join(String(one(arg(2))));
      case 'VALUE': { const s = String(one(arg(0))).replace(/,/g, '').trim(); if (s === '' || isNaN(s)) throw new Err('#VALUE!', '"' + s + '" cannot be turned into a number. Remove the text first.'); return +s; }
      case 'DATE': return Math.round(Date.UTC(num(arg(0)), num(arg(1)) - 1, num(arg(2))) / 864e5) + 25569;
      case 'YEAR': case 'MONTH': case 'DAY': { const d = date(num(arg(0))); return n === 'YEAR' ? d.getUTCFullYear() : n === 'MONTH' ? d.getUTCMonth() + 1 : d.getUTCDate(); }
      case 'EOMONTH': { const d = date(num(arg(0))); return Math.round(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1 + num(arg(1)), 0) / 864e5) + 25569; }
      case 'TEXT': { const x = num(arg(0)), f = String(one(arg(1))), d = date(x), M = d.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' }); if (!/[ymd]/i.test(f)) { const p = /%$/.test(f), k = (f.split('.')[1] || '').replace(/[^0]/g, '').length; return (p ? x * 100 : x).toFixed(k) + (p ? '%' : ''); } return f.toLowerCase().replace(/yyyy|yy|mmmm|mmm|mm|m|dd|d/g, t => ({ yyyy: d.getUTCFullYear(), yy: String(d.getUTCFullYear()).slice(2), mmmm: M, mmm: M.slice(0, 3), mm: String(d.getUTCMonth() + 1).padStart(2, '0'), m: d.getUTCMonth() + 1, dd: String(d.getUTCDate()).padStart(2, '0'), d: d.getUTCDate() })[t]); }
      default: throw new Err('#NAME?', 'This practice sheet does not know ' + n + '.');
    }
  }
  function run(ast, grid, dr = 0, dc = 0) {
    const at = (r, c) => { if (r < 0 || c < 0) throw new Err('#REF!'); const v = grid[r] && grid[r][c]; if (isErr(v)) throw v; return v == null ? '' : v.d != null ? v.d : v; };
    const R = a => a.r + (a.ar ? 0 : dr), C = a => a.c + (a.ac ? 0 : dc);
    const ev = n => {
      switch (n.k) {
        case 'v': return n.v;
        case 'c': return at(R(n.a), C(n.a));
        case 'g': {
          let r1 = n.a.r == null ? 0 : R(n.a), r2 = n.b.r == null ? grid.length - 1 : R(n.b), c1 = C(n.a), c2 = C(n.b);
          if (r1 > r2) [r1, r2] = [r2, r1]; if (c1 > c2) [c1, c2] = [c2, c1];
          if (r2 > 2000) throw new Err('#REF!', 'That range is too long.');
          const out = []; for (let r = r1; r <= r2; r++) { const w = []; for (let c = c1; c <= c2; c++) w.push(at(r, c)); out.push(w); } return out;
        }
        case 'u': { const v = num(ev(n.a)); return n.o === '-' ? -v : v; }
        case 'b': {
          const wide = v => Array.isArray(v) && v.flat().length > 1, X = ev(n.a), Y = ev(n.b);
          if (wide(X) || wide(Y)) {
            const s = wide(X) ? X : Y; if (wide(X) && wide(Y) && X.flat().length !== Y.flat().length) throw new Err('#VALUE!', 'The ranges are different lengths.');
            return s.map((r, i) => r.map((_, j) => ev({ k: 'b', o: n.o, a: { k: 'v', v: wide(X) ? X[i][j] : one(X) }, b: { k: 'v', v: wide(Y) ? Y[i][j] : one(Y) } })));
          }
          const a = one(X), b = one(Y);
          switch (n.o) {
            case '+': return num(a) + num(b); case '-': return num(a) - num(b); case '*': return num(a) * num(b); case '^': return num(a) ** num(b);
            case '/': { const d = num(b), x = num(a); if (d === 0) throw new Err('#DIV/0!', 'You divided by zero or by an empty cell.'); return x / d; }
            case '&': return String(a) + String(b);
            case '=': return eq(a, b); case '<>': return !eq(a, b);
            default: { const s = typeof a === 'string' && typeof b === 'string', x = s ? a.toLowerCase() : a === '' ? 0 : a, y = s ? b.toLowerCase() : b === '' ? 0 : b; return n.o === '<' ? x < y : n.o === '>' ? x > y : n.o === '<=' ? x <= y : x >= y; }
          }
        }
        case 'f': return call(n, ev);
      }
    };
    return one(ev(ast));
  }
  /* returns {v} or {err,msg} */
  function calc(text, grid, dr, dc) {
    try { let v = run(typeof text === 'string' ? parse(text) : text, grid, dr, dc); if (typeof v === 'number' && !isFinite(v)) throw new Err('#NUM!'); return { v }; }
    catch (e) { if (isErr(e)) return { err: e.err, msg: e.msg }; throw e; }
  }
  const same = (a, b) => a.err || b.err ? a.err === b.err && !!a.err : typeof a.v === 'number' && typeof b.v === 'number' ? Math.abs(a.v - b.v) <= 1e-6 * Math.max(1, Math.abs(b.v)) : String(a.v).toLowerCase() === String(b.v).toLowerCase();
  const cell = s => { const m = /^([A-Z]+)(\d+)$/.exec(s); return [+m[2] - 1, col(m[1])]; };
  return { calc, parse, same, col, colName, cell };
})();

/* Practice database: an invented second-hand clothing app. Deterministic, so answers never move.
   240 users, their orders, app events and one A/B test, with the habits real data has: unrated orders, repeat views, uneven sources. */
const SampleDB = (() => {
  const rnd = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const first = 'Aditi,Rohan,Meera,Kabir,Sana,Vikram,Neha,Arjun,Priya,Imran,Tara,Dev,Zoya,Nikhil,Ishita,Farhan,Riya,Manav,Leena,Yash,Anika,Omar,Kavya,Samar,Diya,Varun,Naina,Rehan,Pooja,Ayaan,Simran,Karan,Mira,Tarun,Alia,Sahil,Ira,Hamza,Gauri,Neel'.split(',');
  const last = ['Sharma', 'Khan', 'Das', 'Reddy', 'Gill', 'Bose', 'Nair'];
  const cities = ['Delhi', 'Mumbai', 'Bengaluru', 'Pune', 'Kolkata'], src = ['reels', 'search', 'referral', 'ads'];
  const prods = [['Levi 501 jeans', 'Jeans', 1400], ['Black denim jeans', 'Jeans', 1100], ['Corduroy trousers', 'Trousers', 900], ['Varsity jacket', 'Jackets', 2200], ['Leather jacket', 'Jackets', 2800], ['Windbreaker', 'Jackets', 1500], ['Band T-shirt', 'T-shirts', 700], ['Plain white T-shirt', 'T-shirts', 400], ['Football jersey', 'T-shirts', 950], ['Flannel shirt', 'Shirts', 800], ['Bowling shirt', 'Shirts', 1000], ['Silk scarf', 'Accessories', 350], ['Wool cap', 'Accessories', 300]];
  const popular = [9, 7, 3, 5, 3, 5, 8, 4, 5, 5, 3, 2, 0];
  const day = n => new Date(Date.UTC(2026, 8, 1) + n * 864e5).toISOString().slice(0, 10);
  const pick = (r, a, w) => { let x = r() * w.reduce((p, q) => p + q, 0); return a.find((_, i) => (x -= w[i]) < 0) ?? a[a.length - 1]; };
  function rows(seed) {
    const r = rnd(seed), users = [], orders = [], events = [], experiments = [], END = 95;
    for (let i = 0; i < 240; i++) {
      const id = i + 1, s = Math.floor(r() * 72), source = pick(r, src, [5, 3, 2, 3]), variant = r() < .5 ? 'A' : 'B';
      users.push([id, first[(i * 7) % 40] + ' ' + last[(i + Math.floor(i / 40)) % 7], pick(r, cities, [6, 5, 3, 2, 1]), day(s), source]);
      const ev = (e, d) => d <= END && events.push([0, id, e, day(d)]);
      ev('signup', s); if (r() < .92) experiments.push([id, variant, day(s)]);
      if (r() > .84) continue;
      let d = s + Math.floor(r() * 4); ev('view_item', d); while (r() < .45) { d += 1 + Math.floor(r() * 6); ev('view_item', d); }
      if (r() > .64) continue;
      ev('add_to_cart', d); const buy = { reels: .52, search: .6, referral: .74, ads: .36 }[source] + (variant === 'B' ? .12 : 0); if (r() > buy) continue;
      const loyal = { reels: .45, search: .4, referral: .55, ads: .25 }[source]; let n = 0;
      do {
        if (n) { d += 4 + Math.floor(r() * 24); if (d > END) break; ev('view_item', d); if (r() < .7) ev('add_to_cart', d); }
        d += Math.floor(r() * 2); if (d > END) break;
        const p = pick(r, prods.map((_, k) => k), popular), jacket = prods[p][1] === 'Jackets', status = pick(r, ['delivered', 'returned', 'cancelled'], [jacket ? 7 : 8.6, jacket ? 2.4 : 1, .7]);
        orders.push([0, id, p + 1, day(d), prods[p][2] + (r() < .25 ? 100 : 0), status, status === 'delivered' && r() < .45 ? pick(r, [5, 4, 3, 2, 1], [5, 4, 2, 1, 1]) : null]); ev('purchase', d); n++;
      } while (r() < loyal && n < 7);
    }
    const byDate = (a, k) => a.map((x, i) => [x, i]).sort((a, b) => a[0][k] < b[0][k] ? -1 : a[0][k] > b[0][k] ? 1 : a[1] - b[1]).map(x => x[0]);
    const O = byDate(orders, 3), V = byDate(events, 3); O.forEach((o, i) => o[0] = 1001 + i); V.forEach((o, i) => o[0] = 1 + i);
    return { users, products: prods.map((p, i) => [i + 1, ...p]), orders: O, events: V, experiments };
  }
  const schema = { users: ['user_id INTEGER PRIMARY KEY', 'name TEXT', 'city TEXT', 'signup_date TEXT', 'source TEXT'], products: ['product_id INTEGER PRIMARY KEY', 'title TEXT', 'category TEXT', 'price INTEGER'], orders: ['order_id INTEGER PRIMARY KEY', 'user_id INTEGER', 'product_id INTEGER', 'order_date TEXT', 'amount INTEGER', 'status TEXT', 'rating INTEGER'], events: ['event_id INTEGER PRIMARY KEY', 'user_id INTEGER', 'event_name TEXT', 'event_date TEXT'], experiments: ['user_id INTEGER PRIMARY KEY', 'variant TEXT', 'exposed_date TEXT'] };
  const lit = v => v == null ? 'NULL' : typeof v === 'number' ? v : "'" + String(v).replace(/'/g, "''") + "'";
  const scripts = {}, script = seed => scripts[seed] ||= (d => Object.keys(schema).map(t => `CREATE TABLE ${t}(${schema[t].join(',')});INSERT INTO ${t} VALUES ${d[t].map(x => '(' + x.map(lit).join(',') + ')').join(',')};`).join('\n'))(rows(seed));
  /* a few PostgreSQL and MySQL habits, so that a right answer in those dialects still runs */
  const parts = s => /^(\d{4})-(\d\d)-(\d\d)/.exec(s || '');
  const extend = db => {
    db.create_function('date_trunc', (u, s) => { const m = parts(s); if (!m) return null; if (/^year/i.test(u)) return m[1] + '-01-01'; if (/^month/i.test(u)) return `${m[1]}-${m[2]}-01`; if (/^week/i.test(u)) { const t = Date.parse(m[0]), g = (new Date(t).getUTCDay() + 6) % 7; return new Date(t - g * 864e5).toISOString().slice(0, 10); } return m[0]; });
    db.create_function('to_char', (s, f) => { const m = parts(s); return m ? String(f).replace(/YYYY/gi, m[1]).replace(/MM/g, m[2]).replace(/DD/gi, m[3]) : null; });
    db.create_function('datediff', (a, b) => parts(a) && parts(b) ? Math.round((Date.parse(parts(a)[0]) - Date.parse(parts(b)[0])) / 864e5) : null);
  };
  const bal = '\\([^()]*(?:\\([^()]*(?:\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)', castRe = new RegExp(`((?:\\w+\\s*${bal}\\s*FILTER\\s*|\\w+)?${bal}|[\\w.]+)\\s*::\\s*(numeric|float|decimal|real|int|integer)\\b`, 'gi');
  const adapt = q => { const text = []; return q.replace(/'(?:[^']|'')*'/g, x => `'${text.push(x) - 1}'`).replace(/\bILIKE\b/gi, 'LIKE').replace(/::\s*(date|text)\b/gi, '').replace(castRe, (_, x, t) => `CAST(${x} AS ${/^int/i.test(t) ? 'INTEGER' : 'REAL'})`).replace(/'(\d+)'/g, (_, i) => text[i]); };
  const open = (SQL, seed) => { const db = new SQL.Database(); db.run(script(seed)); extend(db); return db; };
  const run = (SQL, seed, q) => { const db = open(SQL, seed); try { const st = db.exec(adapt(q)); if (st.length) return st[st.length - 1]; let columns = []; try { const p = db.prepare(adapt(q)); columns = p.getColumnNames(); p.free(); } catch { } return { columns, values: [] }; } finally { db.close(); } };
  const norm = v => v == null ? '∅' : typeof v === 'number' ? String(+v.toFixed(2)) : String(v);
  const perms = n => n === 1 ? [[0]] : perms(n - 1).flatMap(p => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
  function compare(SQL, mine, sol, ordered) {
    let first;
    for (const seed of [7, 99]) {
      const a = run(SQL, seed, mine), b = run(SQL, seed, sol);
      if (seed === 7) first = a;
      const key = (v, p) => v.map(r => (p ? p.map(i => r[i]) : r).map(norm).join('|')), B = key(b.values), sb = [...B].sort().join('\n'), n = b.columns.length;
      let why = '', A = key(a.values);
      if (a.columns.length !== n) why = `Your result has ${a.columns.length} column${a.columns.length === 1 ? '' : 's'}. The question needs ${n}.`;
      else if (A.length !== B.length) why = `Your result has ${A.length} row${A.length === 1 ? '' : 's'}. The right answer has ${B.length}.`;
      else {
        /* the same columns in another order are still right */
        const p = [...A].sort().join('\n') === sb ? null : n > 1 && n < 6 ? perms(n).find(p => key(a.values, p).sort().join('\n') === sb) : undefined;
        if (p) A = key(a.values, p);
        if (p === undefined) {
          const near = a.values.length <= 60 && [...a.values].sort((x, y) => norm(x[0]) < norm(y[0]) ? -1 : 1).every((r, i) => { const q = [...b.values].sort((x, y) => norm(x[0]) < norm(y[0]) ? -1 : 1)[i]; return r.every((v, k) => norm(v) === norm(q[k]) || typeof v === 'number' && typeof q[k] === 'number' && Math.abs(v - q[k]) < (Number.isInteger(q[k]) && /ROUND\([^;]*\)\)? *(FROM|,|$)/i.test(sol) ? .51 : .051)); });
          why = near ? 'The numbers are right but not rounded as the question asks. Use ROUND(value, 1), or ROUND(value) for whole numbers.' : 'The shape is right, but some values are different. Check the filter and what you are counting.';
        } else if (ordered && A.join('\n') !== B.join('\n')) why = 'The rows are right, but the order is not.';
      }
      if (why) return { ok: false, why: seed === 7 || /not rounded/.test(why) ? why : 'This matches here, but fails when the data changes. Avoid typing in values you read off the table, and check your conditions.', out: first };
    }
    return { ok: true, out: first };
  }
  return { rows, schema, run, compare };
})();
if (typeof module !== 'undefined') module.exports = { Formula, SampleDB };
