/* PostgreSQL (PGlite) in its own worker, so that a slow query can't freeze the page and can be stopped. */
import { PGlite } from './postgres/index.js';
const asText = v => v, NUM = new Set([20, 21, 23, 700, 701, 1700]);
const parsers = Object.fromEntries([20, 21, 23, 700, 701, 1700, 1082, 1083, 1114, 1184, 1186, 114, 3802].map(t => [t, asText]));
let db;
const table = r => ({ columns: r.fields.map(f => f.name), values: r.rows.map(row => row.map((v, i) => v !== null && NUM.has(r.fields[i].dataTypeID) ? Number(v) : v !== null && typeof v === 'object' ? JSON.stringify(v) : v)) });
const ops = {
  async open(sql) { db = await PGlite.create({ parsers }); await db.exec(sql); return (await db.query('SHOW server_version')).rows[0].server_version; },
  async add(sql) { await db.exec(sql); },
  async run({ schema, q }) {
    await db.exec('BEGIN; SET LOCAL search_path TO ' + schema);
    try { const all = await db.exec(q, { rowMode: 'array' }), last = all.filter(r => r.fields.length).pop(); return last ? table(last) : { columns: [], values: [] }; }
    finally { await db.exec('ROLLBACK').catch(() => { }); }
  }
};
onmessage = async ({ data: { id, op, arg } }) => { try { postMessage({ id, out: await ops[op](arg) }); } catch (e) { postMessage({ id, err: e.message, hint: e.hint }); } };
