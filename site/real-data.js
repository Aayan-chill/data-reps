/* The two real datasets. Each file in data/ loads only when a question needs it, and tools/make-data.py shows how they were cut down.
   "types" says what the columns are, "less" leaves some rows out: answers are checked on the full table and on that smaller one. */
const RealDB = (() => {
  const SETS = {
    ipl: {
      tables: {
        matches: { file: 'ipl-matches.csv', cols: { match_id: 'INTEGER', match_date: 'DATE', city: 'TEXT', venue: 'TEXT', team1: 'TEXT', team2: 'TEXT', toss_winner: 'TEXT', toss_decision: 'TEXT', result: 'TEXT', winner: 'TEXT' } },
        balls: { file: 'ipl-balls.csv', cols: { match_id: 'INTEGER', innings: 'INTEGER', over_no: 'INTEGER', ball_no: 'INTEGER', batting_team: 'TEXT', bat_runs: 'INTEGER', extra_runs: 'INTEGER', total_runs: 'INTEGER', extra_type: 'TEXT', is_wicket: 'INTEGER', wicket_kind: 'TEXT' } }
      }, less: r => r.match_id % 4 !== 1
    },
    shop: {
      tables: { sales: { file: 'shop-sales.csv', cols: { invoice: 'TEXT', stock_code: 'TEXT', description: 'TEXT', quantity: 'INTEGER', invoice_date: 'DATETIME', price: 'DECIMAL', customer_id: 'INTEGER', country: 'TEXT' } } },
      less: r => r.customer_id ? r.customer_id % 5 !== 2 : r.invoice.slice(-1) !== '2'
    }
  };
  const KIND = {
    sqlite: { DATE: 'TEXT', DATETIME: 'TEXT', DECIMAL: 'REAL' },
    postgres: { DATETIME: 'TIMESTAMP', DECIMAL: 'NUMERIC(10,3)' },
    mysql: { TEXT: 'VARCHAR(90)', DECIMAL: 'DECIMAL(10,3)' }
  };
  function parse(text) {
    const rows = []; let row = [], v = '', quoted = false, was = false;
    const cell = () => { row.push(v === '' && !was ? null : v); v = ''; was = false; };
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) { if (c !== '"') v += c; else if (text[i + 1] === '"') { v += c; i++; } else quoted = false; }
      else if (c === '"') quoted = was = true; else if (c === ',') cell(); else if (c === '\n') { cell(); rows.push(row); row = []; } else if (c !== '\r') v += c;
    }
    return rows;
  }
  const files = {}, file = f => files[f] ||= fetch('data/' + f).then(r => { if (!r.ok) throw new Error(f); return r.text(); }).then(t => parse(t).slice(1)).catch(e => { delete files[f]; throw e; });
  /* set is the name of a dataset, or that name with "-less" at the end */
  async function script(set, type) {
    const [name, less] = set.split('-'), S = SETS[name], out = [];
    for (const [t, { file: f, cols }] of Object.entries(S.tables)) {
      const names = Object.keys(cols), text = names.map(c => /TEXT|DATE/.test(cols[c])), lit = (v, i) => v == null ? 'NULL' : text[i] ? "'" + v.replace(/'/g, "''").replace(/\\/g, type === 'mysql' ? '\\\\' : '\\') + "'" : v;
      let rows = await file(f); if (less) rows = rows.filter(r => S.less(Object.fromEntries(names.map((c, i) => [c, r[i]]))));
      out.push(`CREATE TABLE ${t}(${names.map(c => `${c} ${KIND[type][cols[c]] || cols[c]}`).join(',')})`);
      for (let i = 0; i < rows.length; i += 2000) out.push(`INSERT INTO ${t} VALUES ${rows.slice(i, i + 2000).map(r => `(${r.map(lit).join(',')})`).join(',')}`);
    }
    return out;
  }
  return { SETS, script };
})();
