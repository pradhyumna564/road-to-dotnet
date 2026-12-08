/* In-browser editors: SQL runs for real (SQLite via sql.js). C# is edited here and run on .NET Fiddle or locally. */
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SQLJS = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/';
  let sqlPromise = null;
  let current = null; // active editor, so notes can push snippets into it

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };

  function loadSqlJs() {
    if (sqlPromise) return sqlPromise;
    sqlPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SQLJS + 'sql-wasm.js';
      s.onload = () => window.initSqlJs({ locateFile: (f) => SQLJS + f }).then(resolve, reject);
      s.onerror = () => reject(new Error('Could not load the SQL engine. Check your internet connection.'));
      document.head.appendChild(s);
    });
    return sqlPromise;
  }

  let practiceSql = null;
  async function practiceSetup() {
    if (practiceSql == null) practiceSql = await fetch('data/sql/practice.sql').then((r) => r.text()).catch(() => '');
    return practiceSql;
  }

  function editor(el, mode, value, onRun) {
    const cm = window.CodeMirror(el, {
      value, mode, lineNumbers: true, matchBrackets: true, indentUnit: 4, tabSize: 4, viewportMargin: Infinity,
      extraKeys: { 'Ctrl-Enter': () => onRun?.(), 'Cmd-Enter': () => onRun?.(), Tab: (c) => c.replaceSelection('    ') },
    });
    return cm;
  }

  function tableHtml(res) {
    if (!res) return '';
    return `<table><thead><tr>${res.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${res.values.map((row) => `<tr>${row.map((v) => v === null ? '<td class="null">NULL</td>' : `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table><div class="tiny muted" style="margin-top:6px">${res.values.length} row${res.values.length === 1 ? '' : 's'}</div>`;
  }

  function sameResult(a, b, ordered) {
    if (!a || !b) return false;
    if (a.columns.length !== b.columns.length) return false;
    const norm = (r) => r.values.map((row) => JSON.stringify(row.map((v) => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v))));
    const x = norm(a); const y = norm(b);
    if (!ordered) { x.sort(); y.sort(); }
    return x.length === y.length && x.every((v, i) => v === y[i]);
  }

  async function sql(host, opts) {
    const key = 'draft:sql:' + location.hash;
    const initial = store.get(key) ?? (opts.blank ? '-- Write your query here, then press Run (Ctrl+Enter)\n' : '-- Try a query, then press Run (Ctrl+Enter)\nSELECT * FROM Employees;\n');
    host.innerHTML = `
      <div class="pg">
        <div class="pg-head"><div class="title"><i class="ti ti-database"></i>${esc(opts.title || 'SQL playground')}</div>
          <button class="btn primary" data-a="run"><i class="ti ti-player-play"></i>Run</button>
          ${opts.solution ? '<button class="btn" data-a="check"><i class="ti ti-checks"></i>Check</button><button class="btn" data-a="sol"><i class="ti ti-eye"></i>Show solution</button>' : ''}
          <button class="btn ghost" data-a="reset" title="Reset database and editor"><i class="ti ti-refresh"></i>Reset</button>
        </div>
        <div class="schema" data-r="schema"><span class="muted">Loading database…</span></div>
        <div data-r="ed"></div>
        <div class="pg-out" data-r="out"><div class="pg-msg info"><i class="ti ti-info-circle"></i>${esc(opts.hint || 'Press Run or Ctrl+Enter.')} Runs on SQLite in your browser — a few SQL Server features (TOP, GETDATE) differ; notes call these out.</div></div>
      </div>`;
    const q = (s) => host.querySelector(s);
    const out = q('[data-r="out"]');
    let db = null;
    const cm = editor(q('[data-r="ed"]'), 'text/x-sql', initial, () => run());
    cm.on('change', () => store.set(key, cm.getValue()));
    current = cm;

    async function fresh() {
      const SQL = await loadSqlJs();
      db?.close();
      db = new SQL.Database();
      db.run(opts.setup || (await practiceSetup()));
      const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")[0]?.values.map((r) => r[0]) || [];
      q('[data-r="schema"]').innerHTML = '<span class="muted" style="align-self:center">Tables:</span>' + tables.map((t) => {
        const cols = db.exec(`PRAGMA table_info("${t}")`)[0]?.values.map((r) => `${r[1]} ${r[2]}${r[5] ? ' PK' : ''}`) || [];
        return `<details><summary>${esc(t)}</summary><div class="cols">${cols.map(esc).join('<br>')}</div></details>`;
      }).join('');
    }
    function exec(text) { const r = db.exec(text); return r[r.length - 1]; }
    function run() {
      if (!db) return;
      const t0 = performance.now();
      try {
        const res = db.exec(cm.getValue());
        const ms = Math.round(performance.now() - t0);
        out.innerHTML = res.length ? res.map(tableHtml).join('<div style="height:12px"></div>') + `<div class="tiny muted">${ms} ms</div>` : `<div class="pg-msg ok"><i class="ti ti-check"></i>Done — ${db.getRowsModified()} row(s) changed. No rows to show.</div>`;
      } catch (e) {
        out.innerHTML = `<div class="pg-msg err"><i class="ti ti-alert-triangle"></i>${esc(e.message)}</div>`;
      }
    }
    async function check() {
      let mine; let theirs;
      await fresh();
      try { mine = exec(cm.getValue()); } catch (e) { out.innerHTML = `<div class="pg-msg err"><i class="ti ti-alert-triangle"></i>${esc(e.message)}</div>`; return; }
      await fresh();
      theirs = exec(opts.solution);
      await fresh();
      const ordered = /order\s+by/i.test(opts.solution);
      const ok = sameResult(mine, theirs, ordered);
      out.innerHTML = `<div class="pg-msg ${ok ? 'ok' : 'err'}"><i class="ti ti-${ok ? 'circle-check' : 'x'}"></i>${ok ? 'Correct — your result matches the solution.' : 'Not quite — compare your result with the expected one below.'}</div>
        <div class="grid g2"><div style="overflow-x:auto"><div class="tiny muted">Your result</div>${tableHtml(mine) || '<span class="muted">No rows</span>'}</div><div style="overflow-x:auto"><div class="tiny muted">Expected</div>${tableHtml(theirs)}</div></div>`;
    }
    host.querySelector('.pg-head').addEventListener('click', async (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'run') run();
      if (a === 'check') check();
      if (a === 'sol') { cm.setValue(opts.solution); run(); }
      if (a === 'reset') { store.del(key); cm.setValue(opts.blank ? '-- Write your query here\n' : 'SELECT * FROM Employees;\n'); await fresh(); out.innerHTML = '<div class="pg-msg info"><i class="ti ti-refresh"></i>Database reset to its starting data.</div>'; }
    });
    try { await fresh(); } catch (e) { q('[data-r="schema"]').innerHTML = `<span class="pg-msg err">${esc(e.message)}</span>`; }
  }

  function csharp(host, opts) {
    const key = 'draft:cs:' + location.hash;
    const initial = store.get(key) ?? opts.code;
    host.innerHTML = `
      <div class="pg">
        <div class="pg-head"><div class="title"><i class="ti ti-brand-c-sharp"></i>${esc(opts.title || 'C# editor')}</div>
          <button class="btn primary" data-a="fiddle" title="Copies your code and opens .NET Fiddle — paste with Ctrl+V and press Run"><i class="ti ti-player-play"></i>Run on .NET Fiddle</button>
          ${opts.solution ? '<button class="btn" data-a="sol"><i class="ti ti-eye"></i>Show solution</button>' : ''}
          <button class="btn ghost" data-a="copy"><i class="ti ti-copy"></i>Copy</button>
          <button class="btn ghost" data-a="reset"><i class="ti ti-refresh"></i>Reset</button>
        </div>
        <div data-r="ed"></div>
        <div class="pg-out" data-r="out"><div class="pg-msg info"><i class="ti ti-info-circle"></i>Your draft is saved in this browser. Browsers can't compile C#, so Run copies your code and opens .NET Fiddle — paste it there. Or run it locally with <code>dotnet run</code>.</div></div>
      </div>`;
    const cm = editor(host.querySelector('[data-r="ed"]'), 'text/x-csharp', initial);
    cm.on('change', () => store.set(key, cm.getValue()));
    current = cm;
    const copy = async () => { try { await navigator.clipboard.writeText(cm.getValue()); window.toast?.('Code copied'); } catch { window.toast?.('Select the code and copy it manually'); } };
    host.querySelector('.pg-head').addEventListener('click', async (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'copy') copy();
      if (a === 'fiddle') { await copy(); window.open('https://dotnetfiddle.net/', '_blank', 'noopener'); }
      if (a === 'sol') {
        if (!confirm('Show the saved solution? Try it yourself first!')) return;
        cm.setValue(opts.solution);
      }
      if (a === 'reset') { store.del(key); cm.setValue(opts.code); }
    });
  }

  window.Playground = { sql, csharp, load: (code) => current?.setValue(code) };
})();
