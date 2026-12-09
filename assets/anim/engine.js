/* Step-by-step animation player (VisuAlgo-style).
 *
 * Register an animation for a topic:
 *   Anim.register('dsa/two-pointers', {
 *     title: 'Two Sum II',                 // tab name
 *     code: 'line 1\nline 2' | (opt) => '…', lang: 'csharp' | 'sql',
 *     input: { label: 'nums', value: '1,3,4,6', hint: 'comma-separated' },  // optional editable input
 *     parse: (str) => value,                // throw Error('…') for a friendly message
 *     options: { label: 'Mode', values: ['A', 'B'] },                     // optional dropdown
 *     run(input, opt) { … return frames }   // frames: [{ w, h, items, edges, msg, line, vars }]
 *   });
 *
 * Items: { id, x, y, w, h, t: text, s: 'cell'|'circle'|'tag'|'text'|'panel'|'pill'|'packet',
 *          c: 'hl ok bad cur vis dim ghost i0..i5 win', sub, top, from: {x, y}, o: opacity, z }
 * Edges: { a: itemId, b: itemId, c: class, label, bend, dash, head: false, id }
 * Items keep their id between frames, so moves, colour changes, enters and exits animate.
 */
(() => {
  const REG = {};
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uid = 0;

  /* ---------- recorder: draw() is called on every snapshot ---------- */
  function rec(draw) {
    const frames = [];
    const f = (msg, line, extra) => { const sc = draw(); frames.push({ ...sc, msg, line, ...(extra || {}) }); };
    f.frames = frames;
    return f;
  }

  /* ---------- layout helpers ---------- */
  const h = {
    // a row of cells: values[], at (x, y); opts.cls(i, v) → classes; opts.idx shows indices under cells
    arr(name, values, x, y, o = {}) {
      const cw = o.cw || 46, ch = o.ch || 42, gap = o.gap ?? 4;
      return values.map((v, i) => ({
        id: o.id ? o.id(i, v) : `${name}${i}`, x: x + i * (cw + gap), y, w: cw, h: ch, t: v, s: o.s || 'cell',
        c: o.cls ? o.cls(i, v) || '' : '', sub: o.idx === false ? '' : (o.sub ? o.sub(i, v) : i), top: o.top ? o.top(i, v) : '',
      }));
    },
    cellX: (x, i, cw = 46, gap = 4) => x + i * (cw + gap),
    // a pointer label under (or above) cell i
    ptr(id, label, x, i, y, c = 'hl', o = {}) {
      const cw = o.cw || 46, gap = o.gap ?? 4, w = o.w || Math.max(cw, 10 + label.length * 8);
      return { id, x: x + i * (cw + gap) + cw / 2 - w / 2, y, w, h: 22, t: label, s: 'tag', c };
    },
    box: (id, x, y, w, hh, t, c = '', s = 'cell', extra = {}) => ({ id, x, y, w, h: hh, t, c, s, ...extra }),
    text: (id, x, y, t, w = 200, c = '', extra = {}) => ({ id, x, y, w, h: 22, t, s: 'text', c, ...extra }),
    panel: (id, x, y, w, hh, t, c = '') => ({ id, x, y, w, h: hh, t, s: 'panel', c, z: 0 }),
    // tree layout: nodes {id, kids:[]} → positions by in-order x and depth y
    tree(root, x0, y0, dx = 46, dy = 64) {
      const pos = {}; let col = 0;
      const walk = (n, d) => { if (!n) return; const k = n.kids || []; const mid = Math.ceil(k.length / 2);
        k.slice(0, mid).forEach((c) => walk(c, d + 1)); pos[n.id] = { x: x0 + col++ * dx, y: y0 + d * dy }; k.slice(mid).forEach((c) => walk(c, d + 1)); };
      walk(root, 0); return pos;
    },
  };

  /* ---------- stage ---------- */
  class Stage {
    constructor(el) {
      this.el = el; this.nodes = new Map(); this.paths = new Map(); this.w = 600; this.h = 300; this.mk = `m${++uid}`;
      el.innerHTML = `<div class="sc-inner"><svg class="sc-edges" xmlns="http://www.w3.org/2000/svg"><defs>${['', 'hl', 'ok', 'bad', 'cur', 'dim'].map((c) =>
        `<marker id="${this.mk}${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 z" class="mk ${c}"/></marker>`).join('')}</defs><g></g></svg></div>`;
      this.inner = el.firstElementChild; this.svg = this.inner.firstElementChild; this.g = this.svg.lastElementChild;
      this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(el);
    }
    size(w, h) { this.w = w; this.h = h; Object.assign(this.inner.style, { width: w + 'px', height: h + 'px' }); this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`); this.svg.setAttribute('width', w); this.svg.setAttribute('height', h); this.fit(); }
    fit() { const s = Math.min(1.25, (this.el.clientWidth || this.w) / this.w); this.inner.style.transform = `scale(${s})`; this.el.style.height = Math.ceil(this.h * s) + 'px'; }
    render(sc, instant) {
      const inner = this.inner;
      if (instant) inner.classList.add('instant');
      const seen = new Set(); const byId = {};
      for (const it of sc.items || []) {
        byId[it.id] = it; seen.add(it.id);
        let n = this.nodes.get(it.id);
        if (!n) {
          n = document.createElement('div'); inner.appendChild(n); this.nodes.set(it.id, n);
          const f = it.from || { x: it.x, y: it.y };
          n.style.transform = `translate(${f.x}px,${f.y}px)`; n.style.opacity = 0; n.style.width = it.w + 'px'; n.style.height = it.h + 'px';
          void n.offsetWidth;
        }
        n.className = `sc-item sc-${it.s || 'cell'} ${it.c || ''}`;
        n.style.width = it.w + 'px'; n.style.height = it.h + 'px';
        n.style.transform = `translate(${it.x}px,${it.y}px)`; n.style.opacity = it.o ?? 1; n.style.zIndex = it.z ?? (it.s === 'panel' ? 0 : 2);
        const html = `<span class="sc-t">${esc(it.t)}</span>${it.sub !== undefined && it.sub !== '' ? `<span class="sc-sub">${esc(it.sub)}</span>` : ''}${it.top ? `<span class="sc-top">${esc(it.top)}</span>` : ''}`;
        if (n._h !== html) { n.innerHTML = html; n._h = html; }
      }
      for (const [id, n] of this.nodes) if (!seen.has(id)) { n.style.opacity = 0; this.nodes.delete(id); setTimeout(() => n.remove(), instant ? 0 : 500); }
      // edges
      const eseen = new Set();
      for (const e of sc.edges || []) {
        const A = byId[e.a], B = byId[e.b]; if (!A || !B) continue;
        const id = e.id || `${e.a}>${e.b}`; eseen.add(id);
        const d = this.path(A, B, e.bend || 0);
        let g = this.paths.get(id);
        if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = '<path/><text/>'; this.g.appendChild(g); this.paths.set(id, g); g.style.opacity = 0; void g.getBoundingClientRect(); }
        const p = g.firstChild, tx = g.lastChild;
        g.setAttribute('class', `sc-edge ${e.c || ''} ${e.dash ? 'dash' : ''}`); g.style.opacity = 1;
        p.setAttribute('d', d.d); p.style.d = `path('${d.d}')`;
        p.setAttribute('marker-end', e.head === false ? '' : `url(#${this.mk}${(e.c || '').split(' ').find((c) => ['hl', 'ok', 'bad', 'cur', 'dim'].includes(c)) || ''})`);
        tx.textContent = e.label || ''; tx.setAttribute('x', d.mx); tx.setAttribute('y', d.my - 5);
      }
      for (const [id, g] of this.paths) if (!eseen.has(id)) { g.style.opacity = 0; this.paths.delete(id); setTimeout(() => g.remove(), instant ? 0 : 400); }
      if (instant) { void inner.offsetWidth; requestAnimationFrame(() => inner.classList.remove('instant')); }
    }
    path(A, B, bend) {
      const ca = { x: A.x + A.w / 2, y: A.y + A.h / 2 }, cb = { x: B.x + B.w / 2, y: B.y + B.h / 2 };
      let dx = cb.x - ca.x, dy = cb.y - ca.y; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      const trim = (it) => it.s === 'circle' ? it.w / 2 + 2 : Math.min(Math.abs((it.w / 2 + 2) / (dx || 1e-9)), Math.abs((it.h / 2 + 2) / (dy || 1e-9)));
      const s = { x: ca.x + dx * trim(A), y: ca.y + dy * trim(A) }, t = { x: cb.x - dx * trim(B), y: cb.y - dy * trim(B) };
      const r = (n) => Math.round(n * 10) / 10;
      if (!bend) return { d: `M ${r(s.x)} ${r(s.y)} Q ${r((s.x + t.x) / 2)} ${r((s.y + t.y) / 2)} ${r(t.x)} ${r(t.y)}`, mx: (s.x + t.x) / 2, my: (s.y + t.y) / 2 };
      const mx = (s.x + t.x) / 2 - dy * bend, my = (s.y + t.y) / 2 + dx * bend;
      return { d: `M ${r(s.x)} ${r(s.y)} Q ${r(mx)} ${r(my)} ${r(t.x)} ${r(t.y)}`, mx: (s.x + t.x) / 2 - dy * bend / 2, my: (s.y + t.y) / 2 + dx * bend / 2 };
    }
  }

  /* ---------- code panel ---------- */
  function codeHtml(code, lang) {
    return code.split('\n').map((ln, i) => {
      let html = esc(ln);
      if (window.hljs && ln.trim()) { try { html = window.hljs.highlight(ln, { language: lang === 'sql' ? 'sql' : 'csharp', ignoreIllegals: true }).value; } catch {} }
      return `<div class="cl" data-n="${i + 1}"><span class="ln">${i + 1}</span><span class="cx">${html || ' '}</span></div>`;
    }).join('');
  }

  /* ---------- player ---------- */
  function player(host, spec) {
    let opt = spec.options ? spec.options.values[0] : null;
    let inputStr = spec.input?.value ?? '';
    let frames = [], i = 0, playing = false, timer = null, speed = +(localStorage.getItem('anim:speed') || 1);
    host.innerHTML = `
      ${spec.about ? `<p class="anim-about"><b>${esc(spec.title)}.</b> ${esc(spec.about)}</p>` : ''}
      ${spec.input || spec.options ? `<div class="anim-in">
        ${spec.input ? `<label>${esc(spec.input.label)}<input class="anim-input" spellcheck="false" value="${esc(inputStr)}" placeholder="${esc(spec.input.hint || '')}"></label><button class="btn anim-go"><i class="ti ti-player-play"></i>Run</button>` : ''}
        ${spec.options ? `<label>${esc(spec.options.label)}<select class="anim-opt">${spec.options.values.map((v) => `<option>${esc(v)}</option>`).join('')}</select></label>` : ''}
        <span class="anim-err"></span></div>` : ''}
      <div class="anim-msg"></div>
      <div class="anim-body">
        <div class="anim-stage-wrap"><div class="anim-stage"></div><div class="anim-vars"></div></div>
        ${spec.code ? `<pre class="anim-code"></pre>` : ''}
      </div>
      <div class="anim-ctl">
        <button class="icon-btn" data-a="first" title="Restart"><i class="ti ti-player-skip-back"></i></button>
        <button class="icon-btn" data-a="prev" title="Step back (←)"><i class="ti ti-chevron-left"></i></button>
        <button class="icon-btn play" data-a="play" title="Play / pause (space)"><i class="ti ti-player-play-filled"></i></button>
        <button class="icon-btn" data-a="next" title="Step forward (→)"><i class="ti ti-chevron-right"></i></button>
        <input type="range" class="anim-scrub" min="0" max="0" value="0" aria-label="Step">
        <span class="anim-count tiny muted"></span>
        <select class="anim-speed" title="Speed">${[0.5, 1, 1.5, 2, 4].map((s) => `<option value="${s}" ${s === speed ? 'selected' : ''}>${s}×</option>`).join('')}</select>
      </div>`;
    const q = (s) => host.querySelector(s);
    const stage = new Stage(q('.anim-stage'));
    const codeEl = q('.anim-code');
    const setCode = () => { if (codeEl) codeEl.innerHTML = codeHtml(typeof spec.code === 'function' ? spec.code(opt) : spec.code, spec.lang); };

    const show = (instant) => {
      const f = frames[i]; if (!f) return;
      host.style.setProperty('--dur', `${Math.round(Math.min(650, 800 / speed))}ms`);
      stage.render(f, instant);
      q('.anim-msg').innerHTML = f.msg ? (window.marked ? window.marked.parseInline(String(f.msg)) : esc(f.msg)) : '';
      q('.anim-vars').innerHTML = f.vars ? Object.entries(f.vars).map(([k, v]) => `<span><b>${esc(k)}</b> ${esc(v)}</span>`).join('') : '';
      q('.anim-scrub').value = i; q('.anim-count').textContent = `${i + 1} / ${frames.length}`;
      if (codeEl) {
        const ls = [].concat(f.line ?? []);
        codeEl.querySelectorAll('.cl').forEach((el) => el.classList.toggle('on', ls.includes(+el.dataset.n)));
        const on = codeEl.querySelector('.cl.on');
        if (on && (on.offsetTop < codeEl.scrollTop || on.offsetTop + on.offsetHeight > codeEl.scrollTop + codeEl.clientHeight)) codeEl.scrollTop = on.offsetTop - codeEl.clientHeight / 3;
      }
    };
    const setPlaying = (p) => { playing = p; q('.play').innerHTML = `<i class="ti ti-player-${p ? 'pause' : 'play'}-filled"></i>`; clearTimeout(timer); if (p) tick(); };
    const tick = () => {
      if (!host.isConnected) return;
      timer = setTimeout(() => {
        if (!host.isConnected || !playing) return;
        if (i < frames.length - 1) { i++; show(false); tick(); } else setPlaying(false);
      }, Math.round(1100 / speed));
    };
    const go = (n, instant) => { i = Math.max(0, Math.min(frames.length - 1, n)); show(instant); };

    const build = () => {
      const err = q('.anim-err'); if (err) err.textContent = '';
      let val = inputStr;
      try { if (spec.parse) val = spec.parse(inputStr); } catch (e) { if (err) err.textContent = e.message; return; }
      try { frames = spec.run(val, opt) || []; } catch (e) { if (err) err.textContent = e.message; console.error(e); return; }
      if (!frames.length) return;
      const w = Math.max(...frames.map((f) => f.w || 600)), hh = Math.max(...frames.map((f) => f.h || 300));
      stage.size(w, hh); setCode();
      q('.anim-scrub').max = frames.length - 1;
      setPlaying(false); go(0, true);
    };

    host.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'play') { if (i >= frames.length - 1) go(0, true); setPlaying(!playing); }
      if (a === 'next') { setPlaying(false); go(i + 1); }
      if (a === 'prev') { setPlaying(false); go(i - 1, true); }
      if (a === 'first') { setPlaying(false); go(0, true); }
    });
    q('.anim-scrub').addEventListener('input', (e) => { setPlaying(false); go(+e.target.value, true); });
    q('.anim-speed').addEventListener('change', (e) => { speed = +e.target.value; try { localStorage.setItem('anim:speed', speed); } catch {} });
    q('.anim-go')?.addEventListener('click', () => { inputStr = q('.anim-input').value; build(); setPlaying(true); });
    q('.anim-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { inputStr = e.target.value; build(); setPlaying(true); } });
    q('.anim-opt')?.addEventListener('change', (e) => { opt = e.target.value; build(); });
    host.addEventListener('keydown', (e) => {
      if (/INPUT|SELECT/.test(e.target.tagName)) return;
      if (e.key === ' ') { e.preventDefault(); q('.play').click(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); setPlaying(false); go(i + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); setPlaying(false); go(i - 1, true); }
    });
    build();
  }

  function mount(host, key) {
    const specs = REG[key]; if (!host || !specs) return;
    host.innerHTML = `<div class="anim" tabindex="0">${specs.length > 1 ? `<div class="anim-tabs">${specs.map((s, k) => `<button data-k="${k}" class="${k ? '' : 'on'}">${esc(s.title)}</button>`).join('')}</div>` : ''}<div class="anim-p"></div></div>`;
    const p = host.querySelector('.anim-p');
    host.querySelectorAll('.anim-tabs button').forEach((b) => b.onclick = () => {
      host.querySelectorAll('.anim-tabs button').forEach((x) => x.classList.toggle('on', x === b));
      player(p, specs[+b.dataset.k]);
    });
    player(p, specs[0]);
  }

  // common input parsers
  const parse = {
    nums(s, { min = 1, max = 14, lo = -99, hi = 999 } = {}) {
      const a = String(s).split(/[\s,]+/).filter(Boolean).map(Number);
      if (a.some((n) => !Number.isFinite(n) || !Number.isInteger(n))) throw new Error('Use whole numbers separated by commas.');
      if (a.length < min) throw new Error(`Give at least ${min} number${min > 1 ? 's' : ''}.`);
      if (a.length > max) throw new Error(`Keep it to ${max} numbers so it fits on screen.`);
      if (a.some((n) => n < lo || n > hi)) throw new Error(`Keep numbers between ${lo} and ${hi}.`);
      return a;
    },
    // "1,2,3 | 9" → { a: [1,2,3], k: 9 }
    numsAnd(s, o) { const [l, r] = String(s).split('|'); const k = Number(r); if (r === undefined || !Number.isFinite(k)) throw new Error('Write the numbers, then | and the target, e.g. 2,7,11,15 | 9'); return { a: parse.nums(l, o), k }; },
    word(s, max = 12) { const w = String(s).trim(); if (!w) throw new Error('Type something first.'); if (w.length > max) throw new Error(`Keep it to ${max} characters.`); return w; },
  };

  window.Anim = { register(key, spec) { (REG[key] ||= []).push(spec); }, has: (key) => !!REG[key], keys: () => Object.keys(REG), specs: (key) => REG[key] || [], mount, rec, h, parse };
})();
