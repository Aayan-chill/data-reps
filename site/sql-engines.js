/* The three real databases. Each one loads only when a query needs it, and every answer is checked by the type of SQL being learned.
   Every run starts from the same data: SQLite opens a fresh copy, PostgreSQL and MySQL undo what a query changed. */
const Engines = (() => {
  const TYPES = {
    sqlite: { name: 'SQLite', size: '' },
    postgres: { name: 'PostgreSQL', size: 'about 6 MB' },
    mysql: { name: 'MySQL', size: 'about 9 MB' }
  };
  const SEEDS = [7, 99], LIMIT = 12000, slow = 'That query ran for too long, so it was stopped. Check that every JOIN has the right ON condition.';
  const lost = t => Object.assign(new Error(t === 'mysql' && !(window.crossOriginIsolated && Promise.withResolvers) ? 'This browser is too old for MySQL. Update it, or use Chrome, Edge or Firefox on a computer.' : 'It did not load. Check your connection and try again.'), { load: 1 });
  const timed = (p, ms, stop, m) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => { stop(); no(Object.assign(new Error(m), { slow: 1 })); }, ms); })]).finally(() => clearTimeout(t)); };
  /* text, once quoted parts and comments are out of the way */
  const bare = q => q.replace(/'(?:[^']|'')*'|"[^"]*"|`[^`]*`|--[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\//g, ' ');
  /* these can outlive a rollback, so the database is opened again afterwards */
  const LASTING = /\b(commit|begin|start|create|drop|alter|truncate|rename|set|use|grant|revoke|lock|analyze|vacuum|reset|discard|load|install|do|call|prepare|listen|copy)\b/i;
  const open = {}, make = {
    async sqlite() {
      await new Promise((yes, no) => { if (window.initSqlJs) return yes(); const s = document.createElement('script'); s.src = 'sql-asm.js'; s.onload = yes; s.onerror = no; document.head.append(s); });
      const SQL = await initSqlJs();
      return { run(seed, q) { const db = new SQL.Database(); try { db.run(SampleDB.script(seed, 'sqlite')); const st = db.exec(q); if (st.length) return st[st.length - 1]; let columns = []; try { const p = db.prepare(q); columns = p.getColumnNames(); p.free(); } catch { } return { columns, values: [] }; } finally { db.close(); } }, stop() { } };
    },
    async postgres() {
      const w = new Worker('engines/postgres-worker.mjs', { type: 'module' }), wait = new Map(); let n = 0;
      const drop = m => { wait.forEach(([, no]) => no(new Error(m))); wait.clear(); w.terminate(); };
      w.onerror = () => drop('worker'); w.onmessage = ({ data: d }) => { const x = wait.get(d.id); wait.delete(d.id); if (x) d.err ? x[1](Object.assign(new Error(d.err), { hint: d.hint })) : x[0](d.out); };
      const call = (op, arg) => new Promise((yes, no) => { wait.set(++n, [yes, no]); w.postMessage({ id: n, op, arg }); });
      const version = await timed(call('open', SEEDS.map(s => `CREATE SCHEMA s${s}; SET search_path TO s${s};` + SampleDB.script(s, 'postgres')).join('\n')), 90000, () => drop('slow'), 'slow');
      return { version, run: (seed, q) => call('run', { schema: 's' + seed, q }), stop: () => drop('stopped') };
    },
    async mysql() {
      if (!window.crossOriginIsolated) throw new Error('isolated');
      const m = await import('./engines/mysql-client.mjs'), db = await timed(m.open(SEEDS.map(s => `CREATE DATABASE s${s}; USE s${s};` + SampleDB.script(s, 'mysql')).join('\n')), 120000, () => { }, 'slow');
      return { version: db.version, run: (seed, q) => db.run('s' + seed, q), stop: db.stop };
    }
  };
  const get = t => open[t] ||= make[t]().catch(e => { delete open[t]; console.warn(TYPES[t].name, e); throw lost(t); });
  async function run(t, seed, q) {
    const db = await get(t), stop = () => { db.stop(); delete open[t]; };
    try { return await timed(Promise.resolve().then(() => db.run(seed, q)), LIMIT, stop, slow); }
    finally { if (t !== 'sqlite' && open[t] && LASTING.test(bare(q))) stop(); }
  }
  const right = {}, answer = (t, seed, sol) => right[t + seed + sol] ||= run(t, seed, sol).catch(e => { delete right[t + seed + sol]; throw e; });
  async function check(t, mine, sol, ordered) {
    let first;
    for (const seed of SEEDS) {
      const a = await run(t, seed, mine), b = await answer(t, seed, sol); first ||= a;
      const why = SampleDB.judge(a, b, sol, ordered);
      if (why) return { ok: false, out: first, why: seed === SEEDS[0] || /not rounded/.test(why) ? why : 'This matches here, but fails when the data changes. Avoid typing in values you read off the table, and check your conditions.' };
    }
    return { ok: true, out: first };
  }
  return { TYPES, get, run, check, ready: t => !!open[t] };
})();
