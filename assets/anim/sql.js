/* SQL animations: tables are drawn cell by cell, so rows can filter, move, group and fly into results. */
(() => {
  const { rec, h } = Anim;
  const R = Anim.register;
  const RH = 30;

  // rows: [{ id, v: [..], c: rowClass, cc: {colIndex: class}, from: {x, y} }]; a null column name hides that column
  function table(name, cols, ws, rows, x, y, o = {}) {
    const items = [];
    if (o.title) items.push({ id: `${name}_title`, x, y: y - 24, w: 320, h: 20, t: o.title, s: 'text' });
    let xx = x;
    cols.forEach((c, k) => { if (c != null) items.push({ id: `${name}_h${k}`, x: xx, y, w: ws[k] - 3, h: RH - 3, t: c, c: 'th' }); if (c != null) xx += ws[k]; });
    rows.forEach((r, ri) => {
      let x2 = x; const yy = y + (ri + 1) * RH + (o.gap ? o.gap(r, ri) : 0);
      cols.forEach((c, k) => {
        if (c == null) return;
        const v = r.v[k];
        items.push({ id: `${name}_${r.id}_${k}`, x: x2, y: yy, w: ws[k] - 3, h: RH - 3, t: v === null ? 'NULL' : v, c: `tc ${v === null ? 'nul' : ''} ${(r.cc && r.cc[k]) || r.c || ''}`, from: r.from ? { x: r.from.x + (x2 - x), y: r.from.y } : undefined });
        x2 += ws[k];
      });
    });
    return items;
  }
  const rowY = (y, i) => y + (i + 1) * RH;

  const EMP = [
    { id: 1, name: 'Asha', dept: 'Eng', dept_id: 1, salary: 90000, mgr: null },
    { id: 2, name: 'Ben', dept: 'Eng', dept_id: 1, salary: 65000, mgr: 1 },
    { id: 3, name: 'Chen', dept: 'Sales', dept_id: 2, salary: 72000, mgr: 1 },
    { id: 4, name: 'Dia', dept: 'Sales', dept_id: 2, salary: 58000, mgr: 3 },
    { id: 5, name: 'Eli', dept: 'HR', dept_id: 3, salary: 50000, mgr: 1 },
    { id: 6, name: 'Farah', dept: 'Eng', dept_id: null, salary: 61000, mgr: 2 },
  ];

  /* ---------------- rdbms basics: keys ---------------- */
  R('sql/rdbms-basics', {
    title: 'Primary and foreign keys', lang: 'sql',
    about: "How a primary key identifies each row and a foreign key points at a row in another table.",
    code: `CREATE TABLE Customers (
  id   INT PRIMARY KEY,           -- unique + not null
  name NVARCHAR(50) NOT NULL,
  city NVARCHAR(50)
);
CREATE TABLE Orders (
  id          INT PRIMARY KEY,
  total       DECIMAL(10,2),
  customer_id INT NOT NULL REFERENCES Customers(id)
);
INSERT INTO Orders VALUES (104, 120, 2);        -- ok
INSERT INTO Orders VALUES (105, 75, 9);         -- no customer 9
INSERT INTO Customers VALUES (1, 'Dev', 'Goa'); -- id 1 taken`,
    run() {
      const cust = [{ id: 1, v: [1, 'Asha', 'Pune'] }, { id: 2, v: [2, 'Ben', 'Delhi'] }, { id: 3, v: [3, 'Chen', 'Mumbai'] }];
      const ord = [{ id: 101, v: [101, 250, 1] }, { id: 102, v: [102, 90, 3] }, { id: 103, v: [103, 40, 1] }];
      let pk = false, fk = false, extraC = null;
      const OX = 20, CX = 340, Y = 40;
      const f = rec(() => ({ w: 620, h: 250, items: [
        ...table('o', ['id', 'total', 'customer_id'], [60, 70, 100], ord.map((r) => ({ ...r, cc: { 0: pk ? 'hl' : '', 2: fk ? (r.c || 'i0') : r.c } })), OX, Y, { title: 'Orders' }),
        ...table('c', ['id', 'name', 'city'], [50, 80, 90], cust.concat(extraC ? [extraC] : []).map((r) => ({ ...r, cc: { 0: r.c || (pk ? 'hl' : '') } })), CX, Y, { title: 'Customers' }),
      ], edges: fk ? ord.filter((r) => cust.some((c) => c.id === r.v[2])).map((r) => ({ a: `o_${r.id}_2`, b: `c_${r.v[2]}_0`, c: r.c === 'ok' ? 'ok' : 'hl' })) : [] }));
      f('Two **tables**: each row is one thing (an order, a customer), each column one fact about it.', [1, 6]);
      pk = true; f('**Primary key** (id): every row has a unique, non-null id. It is how the database finds one exact row.', [2, 7]);
      pk = false; fk = true; f('**Foreign key**: Orders.customer_id must point at a real Customers.id. The arrows are the relationships.', 9);
      ord.push({ id: 104, v: [104, 120, 2], c: 'ok', from: { x: OX, y: 200 } }); f('Insert order 104 for customer 2 → customer 2 exists → **accepted**.', 11);
      ord[3].c = ''; ord.push({ id: 105, v: [105, 75, 9], c: 'bad', from: { x: OX, y: 220 } }); f('Insert order 105 for customer 9 → **rejected**: FK violation. No orphan orders can sneak in.', 12);
      ord.pop(); f('The bad row never lands. This is **referential integrity**.', 12);
      extraC = { id: 'x', v: [1, 'Dev', 'Goa'], c: 'bad', from: { x: CX, y: 200 } }; f('Insert another customer with id 1 → **rejected**: PK violation (duplicate key).', 13);
      extraC = null; f('Constraints keep bad data out at the source, no matter which app writes to the database.');
      return f.frames;
    },
  });

  /* ---------------- select basics: logical order ---------------- */
  R('sql/select-basics', {
    title: 'How SELECT really runs', lang: 'sql',
    about: "The order SQL actually evaluates a query: FROM, WHERE, SELECT, ORDER BY, and so on.",
    code: `SELECT TOP (3) name, salary   -- ⑤ pick columns  ⑥ keep 3
FROM Employees                -- ① get the rows
WHERE salary > 55000          -- ② filter rows
ORDER BY salary DESC;         -- ④ sort
-- (③ GROUP BY / HAVING would run between ② and ⑤)`,
    run() {
      let rows = EMP.map((e) => ({ id: e.id, v: [e.id, e.name, e.dept, e.salary] }));
      let cols = ['id', 'name', 'dept', 'salary']; const ws = [50, 80, 70, 80];
      const f = rec(() => ({ w: 420, h: 260, items: table('t', cols, ws, rows, 20, 36, { title: 'Employees' }) }));
      f('We write SELECT first, but SQL **runs it in a different order**. Step ① FROM: load every row.', 2);
      for (const r of rows) { const ok = r.v[3] > 55000; r.c = ok ? 'ok' : 'bad'; f(`② WHERE: ${r.v[1]} earns ${r.v[3]} → ${ok ? 'keep' : '**drop**'}`, 3); }
      rows = rows.filter((r) => r.c === 'ok'); rows.forEach((r) => (r.c = '')); f('Rows that failed WHERE are gone before anything else happens.', 3);
      cols = [null, 'name', null, 'salary']; f('⑤ SELECT: keep only the columns we asked for. (This is why a SELECT alias cannot be used in WHERE — it does not exist yet.)', 1);
      rows.sort((a, b) => b.v[3] - a.v[3]); f('④ ORDER BY salary DESC: rows move into order. (ORDER BY runs after SELECT, so it *can* use aliases.)', 4);
      rows.forEach((r, i) => (r.c = i < 3 ? 'ok' : 'dim')); f('⑥ TOP (3): keep the first three rows.', 1);
      rows = rows.slice(0, 3); rows.forEach((r) => (r.c = '')); f('Final result. Order: **FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → TOP/OFFSET**.');
      return f.frames;
    },
  });

  /* ---------------- joins: row by row ---------------- */
  const JOIN_SQL = (t) => `SELECT e.name, e.dept_id, d.name AS dept
FROM Employees e
${t} JOIN Departments d
    ON e.dept_id = d.id;`;
  R('sql/joins', {
    title: 'Join row by row', lang: 'sql',
    about: "Matches rows of two tables one pair at a time to show what INNER, LEFT and other joins return.",
    options: { label: 'Join type', values: ['INNER', 'LEFT', 'RIGHT', 'FULL'] },
    code: (o) => JOIN_SQL(o),
    run(_, type) {
      const L = [['Asha', 1], ['Ben', 1], ['Chen', 2], ['Eli', 3], ['Farah', null]].map((v, i) => ({ id: `l${i}`, v }));
      const D = [[1, 'Eng'], [2, 'Sales'], [3, 'HR'], [4, 'Research']].map((v, i) => ({ id: `r${i}`, v }));
      const LX = 20, DX = 210, OX = 400, Y = 40; const out = []; const used = new Set(); let li = -1, ri = -1, hit = null;
      const keepL = type === 'LEFT' || type === 'FULL', keepR = type === 'RIGHT' || type === 'FULL';
      const f = rec(() => ({ w: 680, h: 330, items: [
        ...table('L', ['name', 'dept_id'], [70, 70], L.map((r, i) => ({ ...r, c: i === li ? 'cur' : '' })), LX, Y, { title: 'Employees e' }),
        ...table('D', ['id', 'name'], [50, 90], D.map((r, i) => ({ ...r, c: i === ri ? (hit ? 'ok' : 'bad') : used.has(i) ? 'vis' : '' })), DX, Y, { title: 'Departments d' }),
        ...table('O', ['e.name', 'e.dept_id', 'dept'], [70, 80, 90], out, OX, Y, { title: `Result (${type} JOIN)` }),
      ], edges: li >= 0 && ri >= 0 ? [{ a: `L_l${li}_1`, b: `D_r${ri}_0`, c: hit ? 'ok' : 'bad', head: false, label: hit ? '=' : '≠' }] : [] }));
      f(`**${type} JOIN**: for every employee, look for departments where e.dept_id = d.id.${type === 'INNER' ? ' Only matches survive.' : type === 'LEFT' ? ' Every employee survives, matched or not.' : type === 'RIGHT' ? ' Every department survives, matched or not.' : ' Everyone on both sides survives.'}`, [2, 3, 4]);
      for (li = 0; li < L.length; li++) {
        let matched = false;
        for (ri = 0; ri < D.length; ri++) {
          hit = L[li].v[1] !== null && L[li].v[1] === D[ri].v[0];
          f(`${L[li].v[0]}.dept_id = ${L[li].v[1] ?? 'NULL'} vs d.id = ${D[ri].v[0]} → ${hit ? '**match**' : L[li].v[1] === null ? 'NULL never equals anything' : 'no'}`, 4);
          if (hit) { matched = true; used.add(ri); out.push({ id: `o${out.length}`, v: [L[li].v[0], L[li].v[1], D[ri].v[1]], c: 'ok', from: { x: LX, y: rowY(Y, li) } }); f(`Add **${L[li].v[0]} + ${D[ri].v[1]}** to the result.`, 1); out[out.length - 1].c = ''; }
        }
        ri = -1;
        if (!matched) {
          if (keepL) { out.push({ id: `o${out.length}`, v: [L[li].v[0], L[li].v[1], null], cc: { 2: 'bad' }, from: { x: LX, y: rowY(Y, li) } }); f(`No department for ${L[li].v[0]}, but ${type} JOIN keeps them anyway — right side filled with **NULL**.`, 3); }
          else f(`No match for ${L[li].v[0]} → **dropped** (INNER JOIN keeps only matches).`, 3);
        }
      }
      li = -1;
      if (keepR) D.forEach((d, i) => { if (!used.has(i)) { ri = i; hit = false; out.push({ id: `o${out.length}`, v: [null, null, d.v[1]], cc: { 0: 'bad', 1: 'bad' }, from: { x: DX, y: rowY(Y, i) } }); f(`${d.v[1]} has no employees, but ${type} JOIN keeps unmatched departments → left side **NULL**.`, 3); } });
      ri = -1; hit = null;
      f(`${out.length} rows. ${type === 'INNER' ? 'Farah (NULL dept) and Research (no staff) are gone.' : type === 'LEFT' ? 'Tip: add `WHERE d.id IS NULL` to find employees without a department (anti-join).' : type === 'RIGHT' ? 'Most people rewrite RIGHT as LEFT by swapping the table order.' : 'FULL = LEFT ∪ RIGHT. Handy for comparing two lists.'}`);
      return f.frames;
    },
  });

  /* ---------------- aggregates: GROUP BY ---------------- */
  R('sql/aggregates', {
    title: 'GROUP BY and HAVING', lang: 'sql',
    about: "Groups rows, computes an aggregate per group, then filters the groups with HAVING.",
    code: `SELECT dept, COUNT(*) AS cnt, AVG(salary) AS avg_sal
FROM Employees
GROUP BY dept               -- one bucket per dept
HAVING COUNT(*) > 1         -- filter buckets (WHERE filters rows)
ORDER BY avg_sal DESC;`,
    run() {
      const grp = { Eng: 'i0', Sales: 'i1', HR: 'i2' };
      let rows = EMP.map((e) => ({ id: e.id, v: [e.name, e.dept, e.salary], d: e.dept }));
      let grouped = false, sums = null;
      const order = ['Eng', 'Sales', 'HR'];
      const f = rec(() => ({ w: 640, h: 330, items: [
        ...table('t', ['name', 'dept', 'salary'], [70, 70, 80], rows, 20, 40, { title: 'Employees', gap: grouped ? (r) => order.indexOf(r.d) * 14 : null }),
        ...(sums ? table('g', ['dept', 'cnt', 'avg_sal'], [70, 50, 90], sums, 330, 40, { title: 'Result' }) : []),
      ] }));
      f('Start with one row per employee.', 2);
      rows.forEach((r) => (r.c = grp[r.d])); f('GROUP BY dept: give every row a **bucket** by its dept value.', 3);
      rows.sort((a, b) => order.indexOf(a.d) - order.indexOf(b.d)); grouped = true; f('Rows with the same dept gather together.', 3);
      sums = order.map((d) => { const g = rows.filter((r) => r.d === d); const k = rows.indexOf(g[0]); return { id: d, d, v: [d, g.length, Math.round(g.reduce((s, r) => s + r.v[2], 0) / g.length)], c: grp[d], from: { x: 20, y: rowY(40, k) + order.indexOf(d) * 14 } }; });
      f('Each bucket **collapses to one row**. Aggregates (COUNT, AVG, SUM…) summarise the rows inside.', 1);
      sums.forEach((s) => { if (s.v[1] <= 1) s.c = 'bad'; }); f('HAVING COUNT(*) > 1 filters **groups** — HR has only 1 person.', 4);
      sums = sums.filter((s) => s.v[1] > 1); sums.forEach((s) => (s.c = '')); sums.sort((a, b) => b.v[2] - a.v[2]); f('ORDER BY avg_sal DESC. Rule of thumb: **WHERE filters rows before grouping, HAVING filters groups after.**', 5);
      return f.frames;
    },
  });

  /* ---------------- subqueries: correlated ---------------- */
  R('sql/subqueries', {
    title: 'Correlated subquery', lang: 'sql',
    about: "Re-runs the inner query once for every row of the outer query.",
    code: `-- employees who earn more than their department's average
SELECT e.name, e.dept, e.salary
FROM Employees e
WHERE e.salary > (
    SELECT AVG(i.salary)
    FROM Employees i
    WHERE i.dept = e.dept     -- uses the OUTER row → runs per row
);`,
    run() {
      const rows = EMP.map((e) => ({ id: e.id, v: [e.name, e.dept, e.salary], d: e.dept, s: e.salary }));
      let cur = -1, inner = null, avg = null; const out = [];
      const f = rec(() => ({ w: 640, h: 290, items: [
        ...table('t', ['name', 'dept', 'salary'], [70, 70, 80], rows.map((r, i) => ({ ...r, c: i === cur ? 'cur' : inner && inner.includes(r.d) && r.d === rows[cur]?.d ? 'hl' : '' })), 20, 40, { title: 'Employees' }),
        ...(avg !== null ? [h.box('avg', 250, rowY(40, cur), 130, 27, `dept avg ${avg}`, 'i0', 'pill')] : []),
        ...table('o', ['name', 'salary'], [70, 80], out, 420, 40, { title: 'Result' }),
      ] }));
      f('A **correlated** subquery refers to the outer row, so it runs again for every row.', [2, 3]);
      rows.forEach((r, i) => {
        cur = i; inner = null; avg = null; f(`Outer row: **${r.v[0]}** (${r.d}, ${r.s}).`, 3);
        inner = [r.d]; const g = rows.filter((x) => x.d === r.d); avg = Math.round(g.reduce((s, x) => s + x.s, 0) / g.length);
        f(`Inner query: average salary where dept = '${r.d}' → **${avg}**`, [5, 6, 7]);
        if (r.s > avg) { out.push({ id: r.id, v: [r.v[0], r.s], c: 'ok', from: { x: 20, y: rowY(40, i) } }); f(`${r.s} > ${avg} → **keep** ${r.v[0]}.`, 4); out[out.length - 1].c = ''; } else f(`${r.s} ≤ ${avg} → skip.`, 4);
      });
      cur = -1; inner = null; avg = null;
      f('Simple to write but can be slow on big tables (one inner query per row). The same answer with a window function: `AVG(salary) OVER (PARTITION BY dept)` — one pass.');
      return f.frames;
    },
  });

  /* ---------------- CTEs: recursive ---------------- */
  R('sql/ctes', {
    title: 'Recursive CTE (org chart)', lang: 'sql',
    about: "Builds a reporting chain level by level with a recursive CTE.",
    code: `WITH Chain AS (
    SELECT id, name, 0 AS lvl            -- anchor: the boss
    FROM Employees WHERE manager_id IS NULL
    UNION ALL
    SELECT e.id, e.name, c.lvl + 1       -- recursive step
    FROM Employees e
    JOIN Chain c ON e.manager_id = c.id  -- reports of last level
)
SELECT * FROM Chain ORDER BY lvl;`,
    run() {
      const src = EMP.map((e) => ({ id: e.id, v: [e.id, e.name, e.mgr], m: e.mgr }));
      const chain = []; let lastLvl = [], hl = [], it = 0;
      const f = rec(() => ({ w: 600, h: 290, vars: { iteration: it }, items: [
        ...table('s', ['id', 'name', 'manager_id'], [40, 70, 90], src.map((r) => ({ ...r, c: hl.includes(r.id) ? 'ok' : '' })), 20, 40, { title: 'Employees' }),
        ...table('c', ['id', 'name', 'lvl'], [40, 70, 50], chain.map((r) => ({ ...r, c: lastLvl.includes(r.id) ? `i${r.v[2] % 6}` : '' })), 360, 40, { title: 'Chain (the CTE result)' }),
      ] }));
      f('A recursive CTE has an **anchor** query and a **recursive** query that keeps joining to its own last result.', 1);
      const boss = src.find((r) => r.m === null); hl = [boss.id];
      chain.push({ id: boss.id, v: [boss.id, boss.v[1], 0], from: { x: 20, y: rowY(40, src.indexOf(boss)) } }); lastLvl = [boss.id]; f(`Anchor: manager_id IS NULL → **${boss.v[1]}** at level 0.`, [2, 3]);
      for (let lvl = 1; ; lvl++) {
        it = lvl; const next = src.filter((r) => lastLvl.includes(r.m));
        hl = next.map((r) => r.id);
        if (!next.length) { f(`Iteration ${lvl}: nobody reports to level ${lvl - 1} → **no new rows, recursion stops**.`, 7); break; }
        f(`Iteration ${lvl}: find employees whose manager is in the last level → ${next.map((r) => r.v[1]).join(', ')}.`, [5, 6, 7]);
        next.forEach((r) => chain.push({ id: r.id, v: [r.id, r.v[1], lvl], from: { x: 20, y: rowY(40, src.indexOf(r)) } }));
        lastLvl = next.map((r) => r.id); f(`Append them with lvl = ${lvl}.`, 4);
      }
      hl = []; lastLvl = []; f('Used for org charts, category trees, bill of materials, folder paths. SQL Server caps recursion at 100 levels by default (`OPTION (MAXRECURSION n)`).', 9);
      return f.frames;
    },
  });

  /* ---------------- window functions ---------------- */
  const WF = {
    ROW_NUMBER: 'ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn',
    RANK: 'RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk',
    DENSE_RANK: 'DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS drnk',
    'Running SUM': `SUM(salary) OVER (PARTITION BY dept ORDER BY salary DESC
                          ROWS UNBOUNDED PRECEDING) AS running`,
  };
  R('sql/window-functions', {
    title: 'Window functions', lang: 'sql',
    about: "Computes a value for every row over its partition without collapsing the rows the way GROUP BY does.",
    options: { label: 'Function', values: Object.keys(WF) },
    code: (o) => `SELECT name, dept, salary,\n       ${WF[o]}\nFROM Employees;`,
    run(_, fn) {
      const data = [['Asha', 'Eng', 90], ['Ben', 'Eng', 65], ['Chen', 'Sales', 72], ['Gia', 'Eng', 65], ['Dia', 'Sales', 58], ['Hal', 'Eng', 50], ['Ivy', 'Sales', 58]];
      let rows = data.map((v, i) => ({ id: i, v: [...v, ''], d: v[1], s: v[2] }));
      let parted = false; const grp = { Eng: 'i0', Sales: 'i1' }; const order = ['Eng', 'Sales'];
      const col = { ROW_NUMBER: 'rn', RANK: 'rnk', DENSE_RANK: 'drnk', 'Running SUM': 'running' }[fn];
      const f = rec(() => ({ w: 480, h: 310, items: table('t', ['name', 'dept', 'salary (k)', col], [70, 70, 80, 80], rows, 20, 40, { title: 'Employees', gap: parted ? (r) => order.indexOf(r.d) * 14 : null }) }));
      f('Window functions add a column **without collapsing rows** (unlike GROUP BY).', [1, 2]);
      rows.forEach((r) => (r.c = grp[r.d])); rows.sort((a, b) => order.indexOf(a.d) - order.indexOf(b.d)); parted = true; f('PARTITION BY dept: split rows into windows. Each window is computed separately.', 2);
      rows.sort((a, b) => order.indexOf(a.d) - order.indexOf(b.d) || b.s - a.s); f('ORDER BY salary DESC inside each window. Note the ties: Ben & Gia (65), Dia & Ivy (58).', 2);
      for (const d of order) {
        const g = rows.filter((r) => r.d === d); let rn = 0, rank = 0, dense = 0, prev = null, run = 0;
        g.forEach((r) => {
          rn++; if (r.s !== prev) { rank = rn; dense++; } prev = r.s; run += r.s;
          const v = { ROW_NUMBER: rn, RANK: rank, DENSE_RANK: dense, 'Running SUM': run }[fn]; r.v[3] = v; r.cc = { 3: 'ok' };
          const tie = g.filter((x) => x.s === r.s).length > 1;
          const why = { ROW_NUMBER: tie ? 'ties still get different numbers (order between them is not guaranteed)' : 'just counts 1, 2, 3…', RANK: tie ? 'ties share a rank, and the next rank **skips**' : 'position, with gaps after ties', DENSE_RANK: tie ? 'ties share a rank, **no gap** after' : 'position, no gaps', 'Running SUM': `sum of this row and all before it in ${d}` }[fn];
          f(`${r.v[0]} (${r.s}) → **${v}** — ${why}.`, 2); r.cc = {};
        });
      }
      f({ ROW_NUMBER: 'Use ROW_NUMBER for "latest row per customer" (filter rn = 1) and paging.', RANK: 'RANK: 1, 2, 2, 4 — like sports positions.', DENSE_RANK: 'DENSE_RANK: 1, 2, 2, 3 — use it for "Nth highest salary".', 'Running SUM': 'Running totals: cumulative sales, account balances over time.' }[fn]);
      return f.frames;
    },
  });

  /* ---------------- normalization ---------------- */
  R('sql/normalization', {
    title: 'Split a messy table', lang: 'sql',
    about: "Normalizes a table with repeated data into separate Customers, Products and Orders tables.",
    code: `-- before: one wide table, customer facts repeated
-- OrderLines(order_id, customer, city, product, price)

CREATE TABLE Customers (customer_id INT PRIMARY KEY, name NVARCHAR(50), city NVARCHAR(50));
CREATE TABLE Products  (product_id INT PRIMARY KEY, name NVARCHAR(50), price DECIMAL(10,2));
CREATE TABLE Orders    (order_id INT PRIMARY KEY,
                        customer_id INT REFERENCES Customers,
                        product_id  INT REFERENCES Products);`,
    run() {
      const wide = [[1, 'Asha', 'Pune', 'Laptop', 900], [2, 'Asha', 'Pune', 'Mouse', 20], [3, 'Ben', 'Delhi', 'Laptop', 900], [4, 'Asha', 'Pune', 'Desk', 150]].map((v, i) => ({ id: i, v }));
      let stage = 0;
      const f = rec(() => {
        const items = [];
        if (stage < 3) items.push(...table('w', ['order', 'customer', 'city', 'product', 'price'], [55, 80, 70, 75, 60], wide, 20, 40, { title: 'OrderLines (not normalized)' }));
        if (stage >= 2) {
          items.push(...table('c', ['id', 'name', 'city'], [40, 70, 70], [{ id: 'a', v: [1, 'Asha', 'Pune'], from: { x: 75, y: 70 } }, { id: 'b', v: [2, 'Ben', 'Delhi'], from: { x: 75, y: 130 } }], 20, stage >= 3 ? 40 : 230, { title: 'Customers' }));
          items.push(...table('p', ['id', 'name', 'price'], [40, 70, 60], [{ id: 'l', v: [1, 'Laptop', 900], from: { x: 305, y: 70 } }, { id: 'm', v: [2, 'Mouse', 20], from: { x: 305, y: 100 } }, { id: 'd', v: [3, 'Desk', 150], from: { x: 305, y: 160 } }], 220, stage >= 3 ? 40 : 230, { title: 'Products' }));
        }
        if (stage >= 3) items.push(...table('o', ['order', 'cust_id', 'prod_id'], [55, 65, 65], [[1, 1, 1], [2, 1, 2], [3, 2, 1], [4, 1, 3]].map((v, i) => ({ id: i, v })), 420, 40, { title: 'Orders' }));
        return { w: 640, h: 340, items };
      });
      f('One wide table looks simple, but the same facts are stored many times.', 2);
      wide.forEach((r) => { if (r.v[1] === 'Asha') r.cc = { 1: 'bad', 2: 'bad' }; if (r.v[3] === 'Laptop') r.cc = { ...(r.cc || {}), 3: 'cur', 4: 'cur' }; });
      f("Asha's city is stored 3 times, the Laptop's price twice. If Asha moves, we must update 3 rows — miss one and the data **contradicts itself** (update anomaly).", 2);
      stage = 2; f('Normalize: facts about a customer go in **Customers**, facts about a product in **Products** — each stored once.', [4, 5]);
      stage = 3; f('Orders keeps only **keys** that point to them. Change a city once, every order sees it. JOINs put the wide view back together when needed.', [6, 7, 8]);
      f('Rule of thumb (3NF): every column depends on **the key, the whole key, and nothing but the key**. Reporting tables are sometimes denormalized on purpose for speed.');
      return f.frames;
    },
  });

  /* ---------------- indexes: scan vs seek ---------------- */
  R('sql/indexes', {
    title: 'Table scan vs index seek', lang: 'sql',
    about: "Compares reading every row (a scan) with jumping straight to the row through an index (a seek).",
    options: { label: 'Access path', values: ['Index seek', 'Table scan (no index)'] },
    code: (o) => o === 'Index seek' ? `CREATE INDEX IX_Customers_Id ON Customers(id);

SELECT name FROM Customers WHERE id = 50;
-- B-tree: root → branch → leaf → row  (≈ log n reads)` : `-- no index on id
SELECT name FROM Customers WHERE id = 50;
-- the engine must read EVERY row: it can't know
-- whether another id = 50 is further down`,
    run(_, mode) {
      const ids = [70, 20, 90, 50, 10, 80, 40, 60, 30];
      const rows = ids.map((id) => ({ id, v: [id, ['Ola', 'Kai', 'Zed', 'Mia', 'Ana', 'Raj', 'Lee', 'Sam', 'Ivy'][ids.indexOf(id)]] }));
      const seek = mode === 'Index seek'; let read = 0; const cls = {}; const rc = {};
      const TN = { root: [180, 30, '30 | 60'], b1: [40, 120, '10 20'], b2: [180, 120, '40 50'], b3: [320, 120, '70 80 90'] };
      const f = rec(() => ({ w: 680, h: 360, vars: { 'reads': read }, items: [
        ...(seek ? Object.entries(TN).map(([k, [x, y, t]]) => ({ id: k, x, y, w: 110, h: 36, t, c: cls[k] || '' })) : []),
        ...(seek ? [h.text('ti', 40, 0, 'index (B-tree, sorted)', 240)] : []),
        ...table('t', ['id', 'name'], [50, 70], rows.map((r) => ({ ...r, c: rc[r.id] || '' })), 520, 40, { title: 'Customers (heap, unsorted)' }),
      ], edges: seek ? [['root', 'b1'], ['root', 'b2'], ['root', 'b3']].map(([a, b]) => ({ a, b, c: cls[b] ? 'hl' : '' })).concat(cls.b2 === 'ok' ? [{ a: 'b2', b: 't_50_0', c: 'ok', label: 'row locator' }] : []) : [] }));
      f(`Find the customer with **id = 50** among ${rows.length} rows (imagine 10 million).`, seek ? 3 : 2);
      if (!seek) {
        rows.forEach((r) => { read++; rc[r.id] = r.v[0] === 50 ? 'ok' : 'cur'; f(`Read row ${read}: id ${r.v[0]} ${r.v[0] === 50 ? '→ **match**, but keep going — there could be another 50' : '≠ 50'}`, 2); if (r.v[0] !== 50) rc[r.id] = 'dim'; });
        f(`**${read} reads** for one row. Cost grows with the table: O(n). On 10M rows that is 10M reads.`, [3, 4]);
      } else {
        read++; cls.root = 'cur'; f('Start at the root: 50 is between 30 and 60 → go to the **middle** branch.', 4);
        cls.root = 'hl'; read++; cls.b2 = 'cur'; f('Leaf page holds 40 and 50 → **found 50**.', 4);
        cls.b2 = 'ok'; read++; rc[50] = 'ok'; f('Follow the row locator to read the name (a "key lookup").', 4);
        f(`**${read} reads** instead of ${rows.length}. A B-tree with millions of rows is only 3–4 levels deep: O(log n). Trade-off: every INSERT/UPDATE must also update the index.`);
      }
      return f.frames;
    },
  });

  /* ---------------- transactions ---------------- */
  R('sql/transactions', {
    title: 'Commit and rollback', lang: 'sql',
    about: "How a transaction's changes stay private until COMMIT, and disappear on ROLLBACK.",
    options: { label: 'Scenario', values: ['Success → COMMIT', 'Error → ROLLBACK'] },
    code: `BEGIN TRANSACTION;
UPDATE Accounts SET balance = balance - 500 WHERE id = 'A';
UPDATE Accounts SET balance = balance + 500 WHERE id = 'B';
COMMIT;      -- both changes become permanent together

-- if anything fails in between:
ROLLBACK;    -- undo everything since BEGIN`,
    run(_, sc) {
      const ok = sc.startsWith('Success'); let A = 1000, B = 200, cA = 1000, cB = 200; let money = null, state = 'idle', crash = false; const log = [];
      const f = rec(() => ({ w: 620, h: 300, items: [
        ...table('t', ['id', 'balance'], [50, 90], [{ id: 'A', v: ['A', A], c: A !== cA ? 'cur' : '' }, { id: 'B', v: ['B', B], c: B !== cB ? 'cur' : '' }], 20, 40, { title: 'Your session' }),
        ...table('o', ['id', 'balance'], [50, 90], [{ id: 'A', v: ['A', cA] }, { id: 'B', v: ['B', cB] }], 20, 190, { title: 'What other users see (committed)' }),
        h.panel('lg', 240, 16, 360, 150, 'transaction log'),
        ...log.map((l, i) => ({ id: `l${i}`, x: 254, y: 44 + i * 28, w: 330, h: 24, t: l[0], s: 'pill', c: l[1] })),
        h.box('st', 240, 190, 200, 34, { idle: 'no transaction', open: 'transaction OPEN', commit: 'COMMITTED ✓', rollback: 'ROLLED BACK ↺' }[state], { idle: 'ghost', open: 'cur', commit: 'ok', rollback: 'bad' }[state], 'pill'),
        ...(crash ? [h.box('cr', 460, 190, 130, 34, '💥 error!', 'bad', 'pill')] : []),
        ...(money ? [{ id: 'm', ...money, w: 60, h: 26, t: '500', s: 'packet', c: 'i3' }] : []),
      ] }));
      f('Move 500 from account A to B. Both updates must happen, or neither — money must never vanish.');
      state = 'open'; log.push(['BEGIN', 'i0']); f('BEGIN TRANSACTION: changes from now on are provisional.', 1);
      A -= 500; money = { x: 150, y: 72 }; log.push(['UPDATE A: 1000 → 500', 'i3']); f('A loses 500. Other users still see 1000 — the change is **not committed** (isolation).', 2);
      if (ok) {
        money = { x: 150, y: 102 }; B += 500; log.push(['UPDATE B: 200 → 700', 'i3']); f('B gains 500.', 3);
        money = null; state = 'commit'; cA = A; cB = B; log.push(['COMMIT', 'ok']); f('**COMMIT**: both changes become permanent and visible at once (atomicity + durability).', 4);
      } else {
        crash = true; f('The server crashes / a constraint fails **before** B is credited. Half a transfer!', 3);
        A += 500; money = null; state = 'rollback'; log.push(['ROLLBACK', 'bad']); f('**ROLLBACK**: undo everything since BEGIN. A is back to 1000. No money lost.', 7);
      }
      f('**ACID**: Atomic (all or nothing), Consistent (rules hold), Isolated (others don\'t see half-work), Durable (committed = survives a crash). In C#, EF Core\'s SaveChanges() wraps its changes in one transaction.');
      return f.frames;
    },
  });
})();
