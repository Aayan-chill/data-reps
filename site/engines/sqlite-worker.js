/* SQLite with the real datasets, in its own worker, so that a heavy query can't freeze the page and can be stopped. */
importScripts('sqlite/sql-wasm.js');
const open = {};
const ops = {
  async add({ set, sql }) { const SQL = await (ops.lib ||= initSqlJs({ locateFile: f => 'sqlite/' + f })), db = new SQL.Database(); sql.forEach(s => db.run(s)); open[set] = db; },
  run({ set, q }) {
    const db = open[set]; db.run('SAVEPOINT before');
    try { const all = db.exec(q); if (all.length) return all[all.length - 1]; let columns = []; try { const p = db.prepare(q); columns = p.getColumnNames(); p.free(); } catch { } return { columns, values: [] }; }
    finally { try { db.run('ROLLBACK TO before; RELEASE before'); } catch { } }
  }
};
onmessage = async ({ data: { id, op, arg } }) => { try { postMessage({ id, out: await ops[op](arg) }); } catch (e) { postMessage({ id, err: e.message }); } };
