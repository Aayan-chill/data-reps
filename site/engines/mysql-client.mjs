/* Talks to the real MySQL server in engines/mysql, which runs in its own worker. */
import { Connection } from './mysql/src/connection.mjs';
import { types } from './mysql/src/types.mjs';
const NUM = new Set([types.decimal, types.newdecimal, types.tiny, types.short, types.long, types.longlong, types.int24, types.float, types.double, types.year]);
export async function open(sql) {
  const worker = new Worker(new URL('./mysql/src/browser-worker.mjs', import.meta.url), { type: 'module' }), wait = new Map(); let n = 0, dead = null;
  const fail = m => { dead = new Error(m); wait.forEach(([, no]) => no(dead)); wait.clear(); worker.terminate(); };
  worker.onerror = e => fail(e.message || 'MySQL did not start');
  worker.onmessage = ({ data: d }) => { const w = wait.get(d.id); wait.delete(d.id); if (w) d.error ? w[1](new Error(d.error)) : w[0](d.results); };
  const call = (op, value) => new Promise((yes, no) => { if (dead) return no(dead); wait.set(++n, [yes, no]); worker.postMessage({ id: n, op, value }); });
  await call('create', { dataDir: 'memory://' });
  const link = new Connection({ send: f => call('query', f) });
  await link.exec(sql);
  return {
    version: (await link.query('SELECT VERSION() AS v')).rows[0].v,
    async run(schema, q) {
      await link.exec(`ROLLBACK; USE ${schema}; START TRANSACTION`);
      /* columns can share a name, so rows are read by position */
      try {
        const all = await link.exec(q), last = all.filter(r => r.fields.length).pop(); if (!last) return { columns: [], values: [] };
        const names = last.fields.map(f => f.name), twin = new Set(names).size < names.length, r = twin ? await link.query(q.replace(/;\s*$/, ''), undefined, { rowMode: 'array' }) : last;
        return { columns: names, values: r.rows.map(x => (Array.isArray(x) ? x : names.map(k => x[k])).map((v, i) => v == null ? null : NUM.has(last.fields[i].type) ? Number(v) : typeof v === 'object' ? JSON.stringify(v) : v)) };
      } finally { await link.exec('ROLLBACK').catch(() => { }); }
    },
    async add(all) { await link.exec('ROLLBACK'); for (const s of all) await link.exec(s); await link.exec('COMMIT'); },
    stop: () => fail('stopped')
  };
}
