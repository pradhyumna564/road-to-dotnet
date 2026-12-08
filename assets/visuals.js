/* Interactive visuals, keyed by the "visual" field of a topic in roadmap.json. */
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function joinVenn(host) {
    const emp = [
      { id: 1, name: 'Asha', dept_id: 1, manager_id: null },
      { id: 2, name: 'Vikram', dept_id: 1, manager_id: 1 },
      { id: 3, name: 'Priya', dept_id: 2, manager_id: 1 },
      { id: 4, name: 'Ravi', dept_id: null, manager_id: 2 },
    ];
    const dept = [
      { id: 1, name: 'Engineering' },
      { id: 2, name: 'Sales' },
      { id: 3, name: 'HR' },
    ];
    const N = null;
    const types = {
      INNER: {
        regions: [0, 1, 0],
        sql: 'SELECT e.name, d.name AS dept\nFROM Employees e\nINNER JOIN Departments d ON e.dept_id = d.id;',
        note: 'Only rows that match on both sides. Ravi (no department) and HR (no employees) disappear.',
        rows: () => emp.flatMap((e) => dept.filter((d) => d.id === e.dept_id).map((d) => [e.name, d.name])),
      },
      LEFT: {
        regions: [1, 1, 0],
        sql: 'SELECT e.name, d.name AS dept\nFROM Employees e\nLEFT JOIN Departments d ON e.dept_id = d.id;',
        note: 'Every employee is kept. Where there is no matching department, the department columns are NULL (Ravi).',
        rows: () => emp.flatMap((e) => { const m = dept.filter((d) => d.id === e.dept_id); return m.length ? m.map((d) => [e.name, d.name]) : [[e.name, N]]; }),
      },
      RIGHT: {
        regions: [0, 1, 1],
        sql: 'SELECT e.name, d.name AS dept\nFROM Employees e\nRIGHT JOIN Departments d ON e.dept_id = d.id;',
        note: 'Every department is kept. HR has no employees, so name is NULL. Most teams write this as a LEFT JOIN with the tables swapped.',
        rows: () => dept.flatMap((d) => { const m = emp.filter((e) => e.dept_id === d.id); return m.length ? m.map((e) => [e.name, d.name]) : [[N, d.name]]; }),
      },
      FULL: {
        regions: [1, 1, 1],
        sql: 'SELECT e.name, d.name AS dept\nFROM Employees e\nFULL OUTER JOIN Departments d ON e.dept_id = d.id;',
        note: 'Everything from both sides: matches, plus unmatched employees (Ravi) and unmatched departments (HR).',
        rows: () => [...types.LEFT.rows(), ...dept.filter((d) => !emp.some((e) => e.dept_id === d.id)).map((d) => [N, d.name])],
      },
      'LEFT ANTI': {
        regions: [1, 0, 0],
        sql: 'SELECT e.name\nFROM Employees e\nLEFT JOIN Departments d ON e.dept_id = d.id\nWHERE d.id IS NULL;',
        note: 'Find rows with no match: LEFT JOIN, then keep only the NULLs. Classic interview question ("customers who never ordered").',
        cols: ['name'],
        rows: () => emp.filter((e) => !dept.some((d) => d.id === e.dept_id)).map((e) => [e.name]),
      },
      CROSS: {
        regions: [2, 2, 2],
        sql: 'SELECT e.name, d.name AS dept\nFROM Employees e\nCROSS JOIN Departments d;',
        note: 'No ON clause: every employee paired with every department. 4 × 3 = 12 rows. Useful for generating combinations (LeetCode 1280).',
        rows: () => emp.flatMap((e) => dept.map((d) => [e.name, d.name])),
      },
      SELF: {
        regions: [3, 3, 3],
        sql: 'SELECT e.name, m.name AS manager\nFROM Employees e\nLEFT JOIN Employees m ON e.manager_id = m.id;',
        note: 'A table joined to itself with two aliases. Here each employee is matched to their manager. Asha has no manager, so it is NULL.',
        cols: ['name', 'manager'],
        rows: () => emp.map((e) => [e.name, emp.find((m) => m.id === e.manager_id)?.name ?? N]),
      },
    };
    let cur = 'INNER';

    const matchSet = () => {
      const t = types[cur];
      const hitE = new Set(); const hitD = new Set();
      if (cur === 'CROSS') { emp.forEach((e) => hitE.add(e.id)); dept.forEach((d) => hitD.add(d.id)); }
      else if (cur === 'SELF') emp.forEach((e) => hitE.add(e.id));
      else {
        const [l, b, r] = t.regions;
        emp.forEach((e) => { const has = dept.some((d) => d.id === e.dept_id); if ((has && b) || (!has && l)) hitE.add(e.id); });
        dept.forEach((d) => { const has = emp.some((e) => e.dept_id === d.id); if ((has && b) || (!has && r)) hitD.add(d.id); });
      }
      return { hitE, hitD };
    };

    function venn() {
      const [l, b, r] = types[cur].regions;
      const on = 'var(--accent)';
      const fill = (v) => (v === 1 || v === 2 ? on : 'transparent');
      const op = (v) => (v === 2 ? 0.35 : 0.55);
      if (cur === 'SELF') {
        return `<svg viewBox="0 0 240 150" width="100%" role="img" aria-label="Self join: one table joined to itself">
          <circle cx="120" cy="72" r="52" fill="${on}" fill-opacity=".45" stroke="${on}"/>
          <path d="M150 30 C 205 10, 215 95, 168 100" fill="none" stroke="${on}" stroke-width="1.5" marker-end="url(#vh)"/>
          <defs><marker id="vh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="${on}" stroke-width="1.5"/></marker></defs>
          <text x="120" y="76" text-anchor="middle" font-size="12" fill="currentColor">Employees</text>
          <text x="120" y="140" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">joined to itself</text></svg>`;
      }
      return `<svg viewBox="0 0 240 150" width="100%" role="img" aria-label="${cur} join Venn diagram">
        <defs>
          <clipPath id="cA"><circle cx="92" cy="72" r="56"/></clipPath>
          <mask id="mA"><rect width="240" height="150" fill="white"/><circle cx="148" cy="72" r="56" fill="black"/></mask>
          <mask id="mB"><rect width="240" height="150" fill="white"/><circle cx="92" cy="72" r="56" fill="black"/></mask>
        </defs>
        <circle cx="92" cy="72" r="56" fill="${fill(l)}" fill-opacity="${op(l)}" mask="url(#mA)"/>
        <circle cx="148" cy="72" r="56" fill="${fill(r)}" fill-opacity="${op(r)}" mask="url(#mB)"/>
        <circle cx="148" cy="72" r="56" fill="${fill(b)}" fill-opacity="${op(b)}" clip-path="url(#cA)"/>
        <circle cx="92" cy="72" r="56" fill="none" stroke="currentColor" stroke-opacity=".5"/>
        <circle cx="148" cy="72" r="56" fill="none" stroke="currentColor" stroke-opacity=".5"/>
        <text x="66" y="76" text-anchor="middle" font-size="11" fill="currentColor">Employees</text>
        <text x="176" y="76" text-anchor="middle" font-size="11" fill="currentColor">Departments</text>
        ${cur === 'CROSS' ? '<text x="120" y="142" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">every row × every row</text>' : ''}
      </svg>`;
    }

    function render() {
      const t = types[cur];
      const { hitE, hitD } = matchSet();
      const cols = t.cols || ['name', 'dept'];
      const rows = t.rows();
      host.innerHTML = `
        <div class="filters" style="margin-bottom:14px">${Object.keys(types).map((k) => `<button class="chip ${k === cur ? 'on' : ''}" data-j="${k}">${k}</button>`).join('')}</div>
        <div class="venn-wrap">
          <div style="color:var(--text)">${venn()}</div>
          <div>
            <pre style="margin:0;background:var(--code-bg);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:12.5px;overflow-x:auto"><code>${esc(t.sql)}</code></pre>
            <div class="venn-explain">${esc(t.note)}</div>
          </div>
        </div>
        <div class="venn-tables mt-s">
          <table class="mini-table"><caption>Employees</caption><tr><th>id</th><th>name</th><th>dept_id</th>${cur === 'SELF' ? '<th>manager_id</th>' : ''}</tr>
            ${emp.map((e) => `<tr class="${hitE.has(e.id) ? 'hit' : ''}"><td>${e.id}</td><td>${e.name}</td>${e.dept_id == null ? '<td class="null">NULL</td>' : `<td>${e.dept_id}</td>`}${cur === 'SELF' ? (e.manager_id == null ? '<td class="null">NULL</td>' : `<td>${e.manager_id}</td>`) : ''}</tr>`).join('')}</table>
          <table class="mini-table" style="${cur === 'SELF' ? 'opacity:.35' : ''}"><caption>Departments</caption><tr><th>id</th><th>name</th></tr>
            ${dept.map((d) => `<tr class="${hitD.has(d.id) ? 'hit' : ''}"><td>${d.id}</td><td>${d.name}</td></tr>`).join('')}</table>
          <table class="mini-table"><caption>Result · ${rows.length} rows</caption><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr>
            ${rows.map((r) => `<tr>${r.map((v) => (v == null ? '<td class="null">NULL</td>' : `<td>${esc(v)}</td>`)).join('')}</tr>`).join('')}</table>
        </div>`;
      host.querySelectorAll('[data-j]').forEach((b) => (b.onclick = () => { cur = b.dataset.j; render(); }));
    }
    render();
  }

  window.Visuals = { 'join-venn': joinVenn };
})();
