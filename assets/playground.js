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

  /* ---------- shared language choice (C# / Java / Python / C++) ---------- */
  const LANGS = {
    csharp: { label: 'C#', mode: 'text/x-csharp', icon: 'brand-c-sharp', runUrl: 'https://dotnetfiddle.net/', runName: '.NET Fiddle' },
    java: { label: 'Java', mode: 'text/x-java', icon: 'coffee', runUrl: 'https://onecompiler.com/java', runName: 'OneCompiler' },
    python: { label: 'Python', mode: 'python', icon: 'brand-python' },
    cpp: { label: 'C++', mode: 'text/x-c++src', icon: 'brand-cpp', runUrl: 'https://onecompiler.com/cpp', runName: 'OneCompiler' },
  };
  const Lang = {
    all: LANGS,
    get() { const l = store.get('codeLang'); return LANGS[l] ? l : 'csharp'; },
    set(l) { if (!LANGS[l] || l === Lang.get()) return; store.set('codeLang', l); window.dispatchEvent(new CustomEvent('codelang', { detail: l })); },
  };

  /* ---------- Python in the browser (Pyodide, loaded on first run) ---------- */
  const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  let pyPromise = null;
  function loadPy() {
    if (pyPromise) return pyPromise;
    pyPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script'); s.src = PYODIDE + 'pyodide.js';
      s.onload = () => window.loadPyodide({ indexURL: PYODIDE }).then(resolve, reject);
      s.onerror = () => { pyPromise = null; reject(new Error('Could not load Python. Check your internet connection.')); };
      document.head.appendChild(s);
    });
    return pyPromise;
  }
  // LeetCode pre-imports these and defines ListNode / TreeNode, so solutions run unchanged
  const PY_PRELUDE = `from typing import *
import collections, heapq, math, bisect, itertools, functools, string, random
from collections import *
from heapq import *
from functools import lru_cache, cache, reduce
class ListNode:
    def __init__(self, val=0, next=None): self.val = val; self.next = next
    def __repr__(self):
        out, n = [], self
        while n and len(out) < 50: out.append(str(n.val)); n = n.next
        return ' -> '.join(out)
class TreeNode:
    def __init__(self, val=0, left=None, right=None): self.val = val; self.left = left; self.right = right
def build_list(vals):
    head = None
    for v in reversed(vals): head = ListNode(v, head)
    return head
def to_list(head, limit=10000):   # linked list -> Python list of values
    out = []
    while head and len(out) < limit: out.append(head.val); head = head.next
    return out
def node_at(head, i):              # the i-th node (0-based)
    for _ in range(i): head = head.next
    return head
def build_cycle(vals, pos):        # the last node links back to index pos (-1 = no cycle)
    head = build_list(vals)
    if head and pos >= 0: node_at(head, len(vals) - 1).next = node_at(head, pos)
    return head
class Node:                        # LeetCode's Node: random-pointer lists (next, random) and graphs (neighbors)
    def __init__(self, val=0, next=None, random=None, neighbors=None):
        self.val = val; self.next = next; self.random = random
        self.neighbors = neighbors if neighbors is not None else []
def build_random(pairs):           # [[val, random_index or None], ...] -> head Node
    nodes = [Node(v) for v, _ in pairs]
    for i, (_, r) in enumerate(pairs):
        if i + 1 < len(nodes): nodes[i].next = nodes[i + 1]
        if r is not None: nodes[i].random = nodes[r]
    return nodes[0] if nodes else None
def dump_random(head):             # head Node -> [[val, random_index or None], ...]
    nodes, n = [], head
    while n: nodes.append(n); n = n.next
    idx = {id(x): k for k, x in enumerate(nodes)}
    return [[x.val, idx[id(x.random)] if x.random else None] for x in nodes]
def in_place(f, a):          # call f(a) that edits a, then return a
    f(a); return a
def first_k(f, a):          # call f(a) that returns k, then return a[:k]
    k = f(a); return a[:k]
def build_tree(vals):
    if not vals or vals[0] is None: return None
    root = TreeNode(vals[0]); q = deque([root]); i = 1
    while q and i < len(vals):
        n = q.popleft()
        if i < len(vals) and vals[i] is not None: n.left = TreeNode(vals[i]); q.append(n.left)
        i += 1
        if i < len(vals) and vals[i] is not None: n.right = TreeNode(vals[i]); q.append(n.right)
        i += 1
    return root
def tree_to_list(root):     # level order with None gaps, trailing Nones trimmed
    out, q = [], deque([root])
    while q:
        n = q.popleft()
        if n is None: out.append(None); continue
        out.append(n.val); q.append(n.left); q.append(n.right)
    while out and out[-1] is None: out.pop()
    return out
def find_node(root, val):   # first node (preorder) whose val == val
    if root is None or root.val == val: return root
    return find_node(root.left, val) or find_node(root.right, val)
`;
  async function runPython(code) {
    const py = await loadPy();
    const out = [];
    py.setStdout({ batched: (s) => out.push(s) }); py.setStderr({ batched: (s) => out.push(s) });
    try { await py.runPythonAsync(PY_PRELUDE + '\n' + code); return { ok: true, text: out.join('\n') }; } catch (e) { return { ok: false, text: (out.join('\n') + '\n' + String(e.message || e)).trim() }; }
  }

  // Runs the learner's Python, then each test (call => expected); compares with ==.
  async function runPyTests(code, tests) {
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(tests.map((t) => [t.call, t.expect])))));
    const harness = `

import json as __j, base64 as __b
__res = []
for __c, __e in __j.loads(__b.b64decode("${b64}").decode()):
    try:
        __got = eval(__c); __exp = eval(__e)
        __res.append([__got == __exp, repr(__got), None])
    except Exception as __x:
        __res.append([False, None, type(__x).__name__ + ": " + str(__x)])
print("__RESULTS__" + __j.dumps(__res))
`;
    const r = await runPython(code + harness);
    const k = r.text.lastIndexOf('__RESULTS__');
    if (!r.ok || k < 0) return { error: r.text || 'Your code did not run.' };
    return { printed: r.text.slice(0, k).trim(), results: JSON.parse(r.text.slice(k + 11).split('\n')[0]) };
  }

  /* ---------- multi-language editor for practice problems ----------
     opts: { id, title, starters: {csharp, java, python}, solutions: {…}, leetcodeUrl } */
  function code(host, opts) {
    let lang = Lang.get(); let cm = null;
    const avail = Object.keys(LANGS).filter((l) => opts.starters?.[l] || opts.solutions?.[l]);
    if (!avail.includes(lang)) lang = avail[0] || 'csharp';
    const key = (l) => `draft:${l}:${opts.id}`;
    host.innerHTML = `
      <div class="pg">
        <div class="pg-head">
          <div class="title"><i class="ti ti-code"></i>${esc(opts.title || 'Your solution')}</div>
          <div class="lang-tabs" data-r="tabs">${avail.map((l) => `<button data-l="${l}">${LANGS[l].label}</button>`).join('')}</div>
        </div>
        <div data-r="ed"></div>
        <div class="pg-head pg-actions">
          ${opts.leetcodeUrl ? '<button class="btn primary" data-a="lc" title="Copies your code and opens the problem on LeetCode to submit"><i class="ti ti-send"></i>Copy & submit on LeetCode</button>' : ''}
          ${opts.tests?.length ? '<button class="btn primary" data-a="test" title="Runs your Python against the examples (Ctrl+Enter)"><i class="ti ti-test-pipe"></i>Run tests</button>' : ''}
          <button class="btn" data-a="run"><i class="ti ti-player-play"></i><span data-r="runlbl">Run</span></button>
          <button class="btn ghost" data-a="copy"><i class="ti ti-copy"></i>Copy</button>
          <button class="btn ghost" data-a="reset" title="Back to the empty starter"><i class="ti ti-refresh"></i>Reset</button>
        </div>
        <div class="pg-out" data-r="out"></div>
      </div>`;
    const q = (s) => host.querySelector(s);
    const out = q('[data-r="out"]');
    const info = () => {
      const L = LANGS[lang];
      out.innerHTML = lang === 'python'
        ? `<div class="pg-msg info"><i class="ti ti-info-circle"></i>Python runs right here in your browser. Add a test line at the bottom, e.g. <code>print(Solution().method(...))</code>. <code>build_list([1,2])</code> and <code>build_tree([1,None,2])</code> are available.</div>`
        : `<div class="pg-msg info"><i class="ti ti-info-circle"></i>Browsers can't compile ${L.label}. <b>Submit on LeetCode</b> runs the real tests, or <b>Run</b> copies your code and opens ${L.runName} (add a <code>main</code> to call it). Your draft is saved in this browser.</div>`;
      q('[data-r="runlbl"]').textContent = lang === 'python' ? 'Run here' : `Run on ${L.runName}`;
      const tb = q('[data-a="test"]'); if (tb) tb.hidden = lang !== 'python';
      const lb = q('[data-a="lc"]'); if (lb) lb.classList.toggle('primary', !(tb && lang === 'python'));
      if (tb && lang === 'python') out.innerHTML = `<div class="pg-msg info"><i class="ti ti-info-circle"></i>Python runs right here in your browser. <b>Run tests</b> checks your code against the ${opts.tests.length} example cases; LeetCode has the full test set.</div>`;
    };
    const mount = () => {
      q('[data-r="ed"]').innerHTML = '';
      cm = editor(q('[data-r="ed"]'), LANGS[lang].mode, store.get(key(lang)) ?? opts.starters?.[lang] ?? '', () => q(lang === 'python' && opts.tests?.length ? '[data-a="test"]' : '[data-a="run"]').click());
      cm.on('change', () => store.set(key(lang), cm.getValue()));
      current = cm;
      host.querySelectorAll('[data-l]').forEach((b) => b.classList.toggle('on', b.dataset.l === lang));
      info();
    };
    const copy = async () => { try { await navigator.clipboard.writeText(cm.getValue()); window.toast?.('Code copied'); } catch { window.toast?.('Select the code and copy it manually'); } };
    q('[data-r="tabs"]').addEventListener('click', (e) => { const l = e.target.closest('[data-l]')?.dataset.l; if (l) Lang.set(l); if (l && l !== lang) { lang = l; mount(); } });
    const onLang = (e) => { if (!host.isConnected) { window.removeEventListener('codelang', onLang); return; } if (avail.includes(e.detail) && e.detail !== lang) { lang = e.detail; mount(); } };
    window.addEventListener('codelang', onLang);
    host.querySelector('.pg-actions').addEventListener('click', async (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'copy') copy();
      if (a === 'lc') { await copy(); window.open(opts.leetcodeUrl, '_blank', 'noopener'); }
      if (a === 'reset') { if (confirm('Clear your draft and go back to the starter code?')) { store.del(key(lang)); cm.setValue(opts.starters?.[lang] ?? ''); } }
      if (a === 'test') {
        out.innerHTML = '<div class="pg-msg info"><i class="ti ti-loader-2"></i>Running tests… (the first run downloads Python, about 10 MB)</div>';
        try {
          const r = await runPyTests(cm.getValue(), opts.tests);
          if (r.error) { out.innerHTML = `<div class="pg-msg err"><i class="ti ti-alert-triangle"></i>Your code raised an error</div><pre class="pg-console">${esc(r.error)}</pre>`; return; }
          const pass = r.results.filter((x) => x[0]).length; const all = pass === r.results.length;
          out.innerHTML = `<div class="pg-msg ${all ? 'ok' : 'err'}"><i class="ti ti-${all ? 'circle-check' : 'circle-x'}"></i>${pass} / ${r.results.length} tests passed${all ? ' — now submit on LeetCode for the full test set' : ''}</div>
            <div class="tests">${r.results.map(([ok, got, err], k) => `<div class="test ${ok ? 'ok' : 'bad'}"><i class="ti ti-${ok ? 'check' : 'x'}"></i><div><code>${esc(opts.tests[k].call)}</code>
              <div class="tiny">Expected <code>${esc(opts.tests[k].expect)}</code>${ok ? '' : err ? ` · <span class="err-t">${esc(err)}</span>` : ` · got <code>${esc(got)}</code>`}</div></div></div>`).join('')}</div>
            ${r.printed ? `<div class="tiny muted" style="margin:8px 0 4px">Printed output</div><pre class="pg-console">${esc(r.printed)}</pre>` : ''}`;
          if (all) window.dispatchEvent(new CustomEvent('teststatus', { detail: { id: opts.id, pass: true } }));
        } catch (err) { out.innerHTML = `<div class="pg-msg err"><i class="ti ti-alert-triangle"></i>${esc(err.message)}</div>`; }
      }
      if (a === 'run') {
        if (lang !== 'python') { await copy(); window.open(LANGS[lang].runUrl, '_blank', 'noopener'); return; }
        out.innerHTML = '<div class="pg-msg info"><i class="ti ti-loader-2"></i>Running… (the first run downloads Python, about 10 MB)</div>';
        try {
          const r = await runPython(cm.getValue());
          out.innerHTML = `<div class="pg-msg ${r.ok ? 'ok' : 'err'}"><i class="ti ti-${r.ok ? 'circle-check' : 'alert-triangle'}"></i>${r.ok ? (r.text ? 'Output' : 'Ran without errors. Add print(...) to see results.') : 'Error'}</div>${r.text ? `<pre class="pg-console">${esc(r.text)}</pre>` : ''}`;
        } catch (err) { out.innerHTML = `<div class="pg-msg err"><i class="ti ti-alert-triangle"></i>${esc(err.message)}</div>`; }
      }
    });
    mount();
  }

  window.Playground = { sql, csharp, code, Lang, load: (code) => current?.setValue(code) };
})();
