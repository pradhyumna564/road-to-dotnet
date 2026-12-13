/* road-to-dotnet — learner site. Data: data/roadmap.json (what to learn) + data/progress.json (what is done). */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 86400000;
  const REVISION_GAPS = [1, 3, 7, 14, 30, 60, 120];
  const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
  const STATUS = {
    todo: { label: 'Not started', cls: 's-todo', icon: 'circle' },
    doing: { label: 'In progress', cls: 's-doing', icon: 'progress' },
    done: { label: 'Completed', cls: 's-done', icon: 'circle-check' },
  };
  const PSTATUS = {
    todo: { label: 'To do', cls: 's-todo', icon: 'circle' },
    solved: { label: 'Solved', cls: 's-done', icon: 'circle-check' },
    revisit: { label: 'Revisit', cls: 's-revisit', icon: 'repeat' },
  };

  let RM, PR, SITE_PR;
  const topics = []; // flat list
  const topicByKey = {};
  const problems = []; // flat list
  const problemById = {};

  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDate = (s) => s ? parseDate(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const relDays = (d) => { const n = Math.round((d - today()) / DAY); if (n === 0) return 'today'; if (n === 1) return 'tomorrow'; if (n === -1) return 'yesterday'; return n < 0 ? `${-n} days ago` : `in ${n} days`; };
  const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9 -]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
  const hue = (t) => `var(--hue-${t.hue})`;

  /* ---------- data ---------- */
  async function load() {
    const bust = `?v=${Date.now()}`;
    const [rm, pr] = await Promise.all([
      fetch('data/roadmap.json' + bust).then((r) => r.json()),
      fetch('data/progress.json' + bust).then((r) => r.json()),
    ]);
    RM = rm; SITE_PR = pr; PR = pr;
    normalisePR();
    RM.tracks.forEach((track, ti) => {
      track.index = ti;
      track.topics.forEach((t, i) => {
        t.track = track; t.key = `${track.id}/${t.id}`; t.index = i;
        t.problems = (t.problems || []).map(([id, title, d, slug]) => {
          const p = { id: `lc-${id}`, num: id, title, diff: d, slug: slug || slugify(title), topic: t, track };
          problems.push(p); problemById[p.id] = p; return p;
        });
        topics.push(t); topicByKey[t.key] = t;
      });
    });
  }

  function normalisePR() { PR.topics ||= {}; PR.problems ||= {}; PR.log ||= []; PR.started ||= isoDate(today()); PR.updated ||= PR.started; }

  /* ---------- accounts: whose progress is shown ----------
     Signed out: the progress in data/progress.json (read-only sample).
     Signed in (Supabase): the user's own progress, editable with the buttons on topic and problem pages. */
  const A = () => window.Auth;
  const signedIn = () => !!(A()?.enabled && A().user);
  const freshProgress = () => { const d = isoDate(today()); return { started: d, updated: d, topics: {}, problems: {}, log: [{ date: d, text: 'Account created. Journey starts.' }] }; };

  async function applyAccount() {
    if (!signedIn()) { PR = SITE_PR; normalisePR(); return; }
    try {
      PR = (await A().loadProgress()) || freshProgress();
    } catch (e) {
      PR = freshProgress();
      toast(`Couldn't load your progress: ${e.message}`);
    }
    normalisePR();
  }

  let saveTimer = null;
  function saveProgress() {
    if (!signedIn()) return;
    PR.updated = isoDate(today());
    $('#updated').textContent = `Updated ${fmtDate(PR.updated)}`;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try { await A().saveProgress(PR); } catch (e) { toast(`Not saved: ${e.message}`); }
    }, 400);
  }

  // Same rules as tools/progress.mjs, applied in the browser
  function applyAction(act, key, extra) {
    const d = isoDate(today());
    const addLog = (text, links) => PR.log.push({ date: d, text, ...(links ? { links } : {}) });
    const t = topicByKey[key]; const p = problemById[key];
    switch (act) {
      case 'start': { const s = (PR.topics[key] ||= {}); if (s.status !== 'done') s.status = 'doing'; s.started ||= d; addLog(`Started ${t.track.title}: ${t.title}`, [key]); break; }
      case 'done': { const s = (PR.topics[key] ||= {}); s.status = 'done'; s.started ||= d; s.completed = d; s.revisions ||= []; delete s.learned; addLog(`Completed ${t.track.title}: ${t.title}`, [key]); break; }
      case 'revise': { const s = PR.topics[key]; if (!s || s.status !== 'done') return; (s.revisions ||= []).push(d); addLog(`Revised ${t.title} (revision #${s.revisions.length})`, [key]); break; }
      case 'reset': { if (!confirm(`Reset "${t.title}" to Not started?`)) return; delete PR.topics[key]; break; }
      case 'learned': {
        const s = (PR.topics[key] ||= { status: 'doing', started: d });
        if (s.status === 'done') return;
        if (!s.status || s.status === 'todo') s.status = 'doing';
        s.started ||= d;
        const set = new Set(s.learned || []); set.has(extra) ? set.delete(extra) : set.add(extra); s.learned = [...set];
        break;
      }
      case 'solved': case 'revisit': {
        const prev = PR.problems[key];
        if (prev) { if (act === 'solved' && prev.status === 'revisit') (prev.revisions ||= []).push(d); prev.status = act; }
        else { PR.problems[key] = { status: act, date: d }; addLog(`Solved ${p.num}. ${p.title}`, [key]); }
        break;
      }
      case 'resolve': { const s = PR.problems[key]; if (!s) return; (s.revisions ||= []).push(d); s.status = 'solved'; addLog(`Re-solved ${p.num}. ${p.title}`, [key]); break; }
      case 'unsolve': { if (!confirm(`Mark "${p.title}" as not solved?`)) return; delete PR.problems[key]; break; }
      default: return;
    }
    saveProgress();
    route({ keepScroll: true });
  }

  // Buttons shown on topic / problem pages when signed in (or a sign-in prompt when accounts are on)
  function topicActions(t) {
    if (!A()?.enabled) return '';
    if (!signedIn()) return `<a class="btn" href="#/login"><i class="ti ti-login-2"></i>Sign in to track this</a>`;
    const st = tStatus(t); const k = esc(t.key);
    const b = (act, icon, label, cls = '') => `<button class="btn ${cls}" data-act="${act}" data-key="${k}"><i class="ti ti-${icon}"></i>${label}</button>`;
    return `<div class="row wrap act-row">${st === 'todo' ? b('start', 'player-play', 'Start topic') : ''}
      ${st !== 'done' ? b('done', 'circle-check', 'Mark complete', 'primary') : b('revise', 'repeat', 'I revised it today', 'primary')}
      ${st !== 'todo' ? b('reset', 'rotate', 'Reset', 'ghost') : ''}</div>`;
  }
  function problemActions(p) {
    if (!A()?.enabled) return '';
    if (!signedIn()) return `<a class="btn" href="#/login"><i class="ti ti-login-2"></i>Sign in to track</a>`;
    const ps = pStatus(p); const k = esc(p.id);
    const b = (act, icon, label, cls = '') => `<button class="btn ${cls}" data-act="${act}" data-key="${k}"><i class="ti ti-${icon}"></i>${label}</button>`;
    if (ps === 'todo') return `<span class="row act-row" style="gap:6px">${b('solved', 'circle-check', 'Mark solved', 'primary')}${b('revisit', 'repeat', 'Solved, revisit later')}</span>`;
    return `<span class="row act-row" style="gap:6px">${ps === 'revisit' ? b('resolve', 'circle-check', 'Re-solved it', 'primary') : b('revisit', 'repeat', 'Flag to revisit')}${b('unsolve', 'x', 'Not solved', 'ghost')}</span>`;
  }

  const tStatus = (t) => PR.topics[t.key]?.status || 'todo';
  const pStatus = (p) => PR.problems[p.id]?.status || 'todo';
  const lcUrl = (p) => `https://leetcode.com/problems/${p.slug}/`;

  function trackStats(track) {
    const ts = track.topics;
    const done = ts.filter((t) => tStatus(t) === 'done').length;
    const doing = ts.filter((t) => tStatus(t) === 'doing').length;
    const ps = ts.flatMap((t) => t.problems);
    const solved = ps.filter((p) => pStatus(p) !== 'todo').length;
    return { total: ts.length, done, doing, pTotal: ps.length, solved, pct: ts.length ? Math.round((done / ts.length) * 100) : 0 };
  }
  function overall() {
    const done = topics.filter((t) => tStatus(t) === 'done').length;
    const doing = topics.filter((t) => tStatus(t) === 'doing').length;
    const solved = problems.filter((p) => pStatus(p) !== 'todo').length;
    return { total: topics.length, done, doing, solved, pTotal: problems.length, pct: Math.round((done / topics.length) * 100) };
  }

  // Spaced repetition: next revision = last touch + gap[number of revisions so far]
  function nextRevision(t) {
    const s = PR.topics[t.key];
    if (!s || s.status !== 'done' || !s.completed) return null;
    const revs = s.revisions || [];
    const last = revs.length ? revs[revs.length - 1] : s.completed;
    const gap = REVISION_GAPS[Math.min(revs.length, REVISION_GAPS.length - 1)];
    return new Date(parseDate(last).getTime() + gap * DAY);
  }
  const dueTopics = () => topics.map((t) => ({ t, due: nextRevision(t) })).filter((x) => x.due && x.due <= today()).sort((a, b) => a.due - b.due);
  const upcomingTopics = (days) => topics.map((t) => ({ t, due: nextRevision(t) })).filter((x) => x.due && x.due > today() && x.due - today() <= days * DAY).sort((a, b) => a.due - b.due);

  function activityDates() {
    const m = {};
    const add = (d) => { if (d) m[d] = (m[d] || 0) + 1; };
    PR.log.forEach((l) => add(l.date));
    Object.values(PR.topics).forEach((s) => { add(s.started); add(s.completed); (s.revisions || []).forEach(add); });
    Object.values(PR.problems).forEach((s) => { add(s.date); (s.revisions || []).forEach(add); });
    return m;
  }
  function streak(act) {
    let n = 0; let d = today();
    if (!act[isoDate(d)]) d = new Date(d.getTime() - DAY);
    while (act[isoDate(d)]) { n++; d = new Date(d.getTime() - DAY); }
    return n;
  }
  function nextUp() {
    const doing = topics.filter((t) => tStatus(t) === 'doing');
    if (doing.length) return doing.slice(0, 4);
    const out = [];
    for (const track of RM.tracks) {
      if (track.optional) continue;
      const t = track.topics.find((x) => tStatus(x) === 'todo');
      if (t) out.push(t);
      if (out.length >= 4) break;
    }
    return out;
  }

  /* ---------- small renderers ---------- */
  const pill = (s, map = STATUS) => `<span class="pill ${map[s].cls}"><i class="ti ti-${map[s].icon}"></i>${map[s].label}</span>`;
  const diffPill = (d) => `<span class="pill d-${d}">${DIFF[d]}</span>`;
  const trackIcon = (track, size) => `<span class="track-icon" style="background:${hue(track)}${size ? `;width:${size}px;height:${size}px` : ''}"><i class="ti ti-${track.icon}"></i></span>`;
  const bar = (s) => `<div class="bar"><span class="d" style="width:${(s.done / s.total) * 100}%"></span><span class="p" style="width:${(s.doing / s.total) * 100}%"></span></div>`;
  const topicStatusIcon = (s) => s === 'done' ? `<i class="ti ti-circle-check-filled ic" style="color:var(--done)"></i>` : s === 'doing' ? `<i class="ti ti-progress ic" style="color:var(--doing)"></i>` : `<i class="ti ti-circle ic" style="color:var(--text-3)"></i>`;

  function topicRow(t, right = '') {
    return `<a class="list-item" href="#/topic/${t.key}">${topicStatusIcon(tStatus(t))}<div class="grow"><div class="title">${esc(t.title)}</div><div class="tiny muted">${esc(t.track.title)}</div></div>${right || pill(tStatus(t))}</a>`;
  }

  /* ---------- sidebar ---------- */
  // "All tracks" in course mode only swaps the sidebar to the full list; the open page stays until you pick something.
  let sideBrowseAll = false;
  function renderSide(route) {
    const due = dueTopics().length + problems.filter((p) => pStatus(p) === 'revisit').length;
    const nav = [
      ['', 'layout-dashboard', 'Dashboard'],
      ['roadmap', 'route', 'Roadmap'],
      ['problems', 'code', 'Problems'],
      ['revise', 'repeat', 'Revision', due],
      ['journal', 'notebook', 'Journal'],
    ];
    const cur = route[0] || '';
    // Course mode: inside a track, the sidebar becomes that track's lesson list
    const courseTrack = (cur === 'track' || cur === 'topic') && RM.tracks.find((x) => x.id === route[1]);
    if (courseTrack && !sideBrowseAll) {
      const tr = courseTrack; const s = trackStats(tr);
      const activeKey = cur === 'topic' ? `${route[1]}/${route[2]}` : null;
      $('#side').innerHTML = `
        <a class="brand" href="#/"><span class="logo">.N</span>${esc(RM.title)}</a>
        <div class="course-back"><a href="javascript:void 0" id="sideAll" title="Show all tracks (this page stays open)"><i class="ti ti-arrow-left"></i>All tracks</a><a href="#/" title="Dashboard"><i class="ti ti-layout-dashboard"></i></a></div>
        <a class="course-head ${cur === 'track' ? 'active' : ''}" href="#/track/${tr.id}">
          ${trackIcon(tr, 36)}<div class="grow"><div class="course-title">${esc(tr.title)}</div><div class="tiny muted">${s.done}/${s.total} lessons · ${s.pct}%</div></div>
        </a>
        <div class="mini-bar" style="margin:0 10px 10px"><span style="width:${s.pct}%;background:${hue(tr)}"></span></div>
        <ol class="lessons">${tr.topics.map((t, i) => { const st = tStatus(t); return `
          <li><a href="#/topic/${t.key}" class="lesson ${st} ${t.key === activeKey ? 'active' : ''}">
            <span class="num">${st === 'done' ? '<i class="ti ti-check"></i>' : i + 1}</span><span class="grow">${esc(t.title)}</span>
          </a></li>`; }).join('')}</ol>
        <div class="side-foot">${tr.optional ? 'Optional track · ' : ''}${esc(tr.weeks)}</div>`;
      setTimeout(() => $('#side .lesson.active')?.scrollIntoView({ block: 'nearest' }));
      $('#sideAll').onclick = () => { sideBrowseAll = true; renderSide(route); $('#side').scrollTop = 0; };
      return;
    }
    $('#side').innerHTML = `
      <a class="brand" href="#/"><span class="logo">.N</span>${esc(RM.title)}</a>
      ${courseTrack ? `<div class="course-back"><a href="javascript:void 0" id="sideBack" title="Back to this track's lessons"><i class="ti ti-arrow-left"></i>${esc(courseTrack.title)} lessons</a></div>` : ''}
      <nav class="nav">${nav.map(([r, ic, label, n]) => `<a href="#/${r}" class="${cur === r ? 'active' : ''}"><i class="ti ti-${ic}"></i>${label}${n ? `<span class="count">${n}</span>` : ''}</a>`).join('')}</nav>
      <div class="side-label">Tracks</div>
      ${RM.tracks.map((tr) => { const s = trackStats(tr); const active = (cur === 'track' && route[1] === tr.id) || (cur === 'topic' && route[1] === tr.id); return `
        <a class="side-track ${active ? 'active' : ''}" href="#/track/${tr.id}">
          <div class="row"><i class="ti ti-${tr.icon}" style="color:${hue(tr)}"></i>${esc(tr.title)}<span class="pct">${s.done}/${s.total}</span></div>
          <div class="mini-bar"><span style="width:${s.pct}%;background:${hue(tr)}"></span></div>
        </a>`; }).join('')}
      <div class="side-foot">Started ${fmtDate(PR.started)}<br>${signedIn() ? 'Showing your own progress.' : A()?.enabled ? '<a href="#/login">Sign in</a> to track your own progress.' : 'Progress is updated from <code>data/progress.json</code>.'}</div>`;
    if (courseTrack) $('#sideBack').onclick = () => { sideBrowseAll = false; renderSide(route); };
  }

  /* ---------- pages ---------- */
  function pageDashboard() {
    const o = overall();
    const act = activityDates();
    const due = dueTopics();
    const revisitProblems = problems.filter((p) => pStatus(p) === 'revisit');
    const up = nextUp();
    const recent = [...PR.log].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    const days = Math.max(1, Math.round((today() - parseDate(PR.started)) / DAY) + 1);
    const week = Math.min(RM.weeks, Math.ceil(days / 7));
    return `
    <div class="card hero">
      <div class="ring" style="--p:${o.pct}"><div><b>${o.pct}%</b><span>complete</span></div></div>
      <div>
        <h1>Your road to .NET developer</h1>
        <p class="muted" style="margin:0 0 12px">Week ${week} of ${RM.weeks} · ${o.done} of ${o.total} topics done · ${o.solved} of ${o.pTotal} problems solved</p>
        <div class="row wrap">
          ${up[0] ? `<a class="btn primary" href="#/topic/${up[0].key}"><i class="ti ti-player-play"></i>${tStatus(up[0]) === 'doing' ? 'Continue' : 'Start'}: ${esc(up[0].title)}</a>` : ''}
          <a class="btn" href="#/roadmap"><i class="ti ti-route"></i>View roadmap</a>
          ${due.length ? `<a class="btn" href="#/revise"><i class="ti ti-repeat"></i>${due.length} due for revision</a>` : ''}
        </div>
      </div>
    </div>

    <div class="grid g4 mt">
      <div class="stat"><div class="label"><i class="ti ti-circle-check"></i>Topics completed</div><div class="value">${o.done}<span class="muted small"> / ${o.total}</span></div><div class="sub">${o.doing} in progress</div></div>
      <div class="stat"><div class="label"><i class="ti ti-code"></i>Problems solved</div><div class="value">${o.solved}<span class="muted small"> / ${o.pTotal}</span></div><div class="sub">LeetCode + SQL</div></div>
      <div class="stat"><div class="label"><i class="ti ti-flame"></i>Day streak</div><div class="value">${streak(act)}</div><div class="sub">${Object.keys(act).length} active days total</div></div>
      <div class="stat"><div class="label"><i class="ti ti-repeat"></i>Due for revision</div><div class="value">${due.length + revisitProblems.length}</div><div class="sub">${upcomingTopics(7).length} more this week</div></div>
    </div>

    <div class="grid g2 mt">
      <div class="card"><h3><i class="ti ti-player-play"></i>Up next</h3><div class="list">${up.map((t) => topicRow(t)).join('') || '<div class="empty">Everything is done. Time for mock interviews.</div>'}</div></div>
      <div class="card"><h3><i class="ti ti-repeat"></i>Revise today</h3><div class="list">${due.slice(0, 5).map(({ t, due: d }) => topicRow(t, `<span class="pill s-revisit">due ${relDays(d)}</span>`)).join('') || '<div class="empty"><i class="ti ti-mood-smile"></i>Nothing due. Completed topics come back here on a 1, 3, 7, 14, 30 day schedule.</div>'}</div></div>
    </div>

    <div class="card mt"><h3><i class="ti ti-calendar-stats"></i>Activity</h3>${heatmap(act)}</div>

    <h2 class="mt">Tracks</h2>
    <div class="grid g3">${RM.tracks.map((tr) => { const s = trackStats(tr); return `
      <a class="track-card" href="#/track/${tr.id}">
        <div class="row">${trackIcon(tr)}<div><div style="font-weight:600">${esc(tr.title)}</div><div class="tiny muted">${esc(tr.weeks)}</div></div></div>
        <div style="margin-top:14px">${bar(s)}</div>
        <div class="bar-label"><span>${s.done}/${s.total} topics</span><span>${s.pTotal ? `${s.solved}/${s.pTotal} problems` : `${s.pct}%`}</span></div>
      </a>`; }).join('')}</div>

    <div class="card mt"><h3><i class="ti ti-notebook"></i>Recent activity</h3><div class="list">${recent.map((l) => `<div class="list-item"><i class="ti ti-point-filled" style="color:var(--accent)"></i><div class="grow">${esc(l.text)}</div><span class="tiny muted">${fmtDate(l.date)}</span></div>`).join('')}</div><div class="mt-s"><a href="#/journal" class="small">Open journal</a></div></div>`;
  }

  function heatmap(act) {
    const weeks = 26; const end = today();
    const start = new Date(end.getTime() - (weeks * 7 - 1) * DAY - end.getDay() * DAY);
    let cells = '';
    for (let d = new Date(start); d <= end; d = new Date(d.getTime() + DAY)) {
      const n = act[isoDate(d)] || 0;
      const l = n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : 3;
      cells += `<span data-l="${l}" title="${isoDate(d)}: ${n} activit${n === 1 ? 'y' : 'ies'}"></span>`;
    }
    return `<div class="heat">${cells}</div><div class="tiny muted mt-s">Last 6 months · each square is a day</div>`;
  }

  function pageRoadmap(q) {
    const f = q.get('status') || 'all';
    const chips = [['all', 'All'], ['todo', 'Not started'], ['doing', 'In progress'], ['done', 'Completed']];
    return `
    <div class="row wrap" style="justify-content:space-between;margin-bottom:22px">
      <div><h1>Roadmap</h1><p class="muted" style="margin:0">${RM.tracks.length} tracks · ${topics.length} topics · ${problems.length} practice problems · about ${RM.weeks} weeks</p></div>
      <div class="filters">${chips.map(([k, l]) => `<a class="chip ${f === k ? 'on' : ''}" href="#/roadmap?status=${k}">${l}</a>`).join('')}</div>
    </div>
    ${RM.tracks.map((tr) => { const s = trackStats(tr); const ts = tr.topics.filter((t) => f === 'all' || tStatus(t) === f); if (!ts.length) return ''; return `
      <section class="rm-track">
        <div class="rm-head">${trackIcon(tr)}<div><h2><a href="#/track/${tr.id}" style="color:inherit">${esc(tr.title)}</a>${tr.optional ? ' <span class="pill s-todo">optional</span>' : ''}</h2><div class="small muted">${esc(tr.weeks)} · ${s.done}/${s.total} done · ${esc(tr.why)}</div></div></div>
        <div class="rm-topics">${ts.map((t) => { const st = tStatus(t); return `
          <a class="rm-topic ${st}" href="#/topic/${t.key}">${topicStatusIcon(st)}<div><div>${esc(t.title)}</div><div class="meta">${t.problems.length ? `${t.problems.filter((p) => pStatus(p) !== 'todo').length}/${t.problems.length} problems` : esc(STATUS[st].label)}</div></div></a>`; }).join('')}</div>
      </section>`; }).join('')}`;
  }

  function pageTrack(id) {
    const tr = RM.tracks.find((x) => x.id === id);
    if (!tr) return notFound();
    const s = trackStats(tr);
    return `
    <div class="crumbs"><a href="#/roadmap">Roadmap</a><i class="ti ti-chevron-right"></i>${esc(tr.title)}</div>
    <div class="card hero">
      ${trackIcon(tr, 64)}
      <div style="flex:1">
        <h1>${esc(tr.title)}</h1>
        <p class="muted" style="margin:0 0 12px">${esc(tr.why)} · ${esc(tr.weeks)}</p>
        ${bar(s)}<div class="bar-label"><span>${s.done} completed · ${s.doing} in progress · ${s.total - s.done - s.doing} not started</span><span>${s.pTotal ? `${s.solved}/${s.pTotal} problems` : ''}</span></div>
      </div>
    </div>
    ${(() => { const nx = tr.topics.find((t) => tStatus(t) === 'doing') || tr.topics.find((t) => tStatus(t) === 'todo'); return nx ? `<div class="row wrap mt"><a class="btn primary" href="#/topic/${nx.key}"><i class="ti ti-player-play"></i>${tStatus(nx) === 'doing' ? 'Continue' : (s.done ? 'Next lesson' : 'Start course')}: ${esc(nx.title)}</a></div>` : ''; })()}
    <h2 class="mt">Lessons</h2>
    <div class="syllabus">${tr.topics.map((t, i) => { const st = tStatus(t); const nr = nextRevision(t); const sp = t.problems.filter((p) => pStatus(p) !== 'todo').length; return `
      <a class="lesson-card ${st}" href="#/topic/${t.key}">
        <div class="lc-num">${st === 'done' ? '<i class="ti ti-check"></i>' : i + 1}</div>
        <div class="grow" style="min-width:0">
          <div class="row wrap" style="gap:8px"><span class="lc-title">${esc(t.title)}</span>${pill(st)}${window.Anim?.has(t.key) ? '<span class="pill s-anim"><i class="ti ti-player-play"></i>Animated</span>' : ''}</div>
          <div class="small muted" style="margin-top:4px">${esc(t.summary)}</div>
          <div class="lc-chips">${t.learn.slice(0, 5).map((l) => `<span>${esc(l)}</span>`).join('')}${t.learn.length > 5 ? `<span>+${t.learn.length - 5}</span>` : ''}</div>
          <div class="tiny muted" style="margin-top:6px">${t.problems.length ? `<i class="ti ti-code"></i> ${sp}/${t.problems.length} problems` : ''}${nr ? ` · <i class="ti ti-repeat"></i> revise ${relDays(nr)}` : ''}</div>
        </div>
        <i class="ti ti-chevron-right lc-go"></i>
      </a>`; }).join('')}</div>`;
  }

  // Prev/next stay inside the track; at the edges they hop to the neighbouring track.
  function neighbours(t) {
    const tr = t.track; const i = t.index;
    const prevTrack = RM.tracks[tr.index - 1]; const nextTrack = RM.tracks[tr.index + 1];
    const prev = i > 0 ? { t: tr.topics[i - 1] } : prevTrack ? { t: prevTrack.topics[prevTrack.topics.length - 1], cross: prevTrack } : null;
    const next = i < tr.topics.length - 1 ? { t: tr.topics[i + 1] } : nextTrack ? { t: nextTrack.topics[0], cross: nextTrack } : null;
    return { prev, next };
  }
  function pagerCards(t) {
    const { prev, next } = neighbours(t);
    const card = (n, dir) => n ? `<a class="pager-card ${dir}" href="#/topic/${n.t.key}">
      <span class="tiny muted">${dir === 'prev' ? '<i class="ti ti-arrow-left"></i> Previous' : 'Next'}${n.cross ? ` · ${esc(n.cross.title)}` : ''}${dir === 'next' ? ' <i class="ti ti-arrow-right"></i>' : ''}</span>
      <span class="pager-title">${esc(n.t.title)}</span></a>` : '<span></span>';
    return `<div class="pager">${card(prev, 'prev')}${card(next, 'next')}</div>`;
  }

  // "On this page": links to every ## heading in the notes (+ the problem sheet), with scroll-spy
  function buildToc() {
    const list = $('#toc'); if (!list) return;
    const hs = [...document.querySelectorAll('#notes > h2')];
    if (hs.length < 3) return;
    const items = hs.map((h, k) => { h.id = h.id || `sec-${k}`; return { el: h, text: h.textContent }; });
    if ($('#sheet')) items.push({ el: $('#sheet'), text: 'Problem sheet' });
    list.innerHTML = items.map((it, k) => `<li><a href="javascript:void 0" data-k="${k}">${esc(it.text)}</a></li>`).join('');
    list.onclick = (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (k != null) items[k].el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    $('#tocCard').hidden = false;
    const links = [...list.querySelectorAll('a')];
    const spy = () => {
      if (!list.isConnected) { window.removeEventListener('scroll', spy); return; }
      let on = 0; items.forEach((it, k) => { if (it.el.getBoundingClientRect().top < 140) on = k; });
      links.forEach((a, k) => a.classList.toggle('on', k === on));
    };
    window.addEventListener('scroll', spy, { passive: true }); spy();
  }

  async function pageTopic(trackId, topicId) {
    const t = topicByKey[`${trackId}/${topicId}`];
    if (!t) return notFound();
    const tr = t.track; const st = tStatus(t); const s = PR.topics[t.key] || {};
    const learned = new Set(s.learned || []);
    const all = st === 'done';
    const nr = nextRevision(t);
    const { prev, next } = neighbours(t);
    const hasAnim = window.Anim?.has(t.key);
    const notes = await fetchText(`content/${t.key}.md`);
    const solvedCount = t.problems.filter((p) => pStatus(p) !== 'todo').length;
    const kind = tr.id === 'sql' ? 'sql' : (tr.id === 'csharp' || tr.id === 'dsa') ? 'csharp' : tr.id === 'java' ? 'java' : null;

    setTimeout(() => {
      if (hasAnim) {
        // Show the animation after the lesson's first section, once the idea has been explained
        const secondH2 = document.querySelectorAll('#notes > h2')[1];
        if (secondH2) secondH2.before($('#animCard'));
        window.Anim.mount($('#anim'), t.key);
      }
      buildToc();
      if (t.visual && window.Visuals?.[t.visual]) window.Visuals[t.visual]($('#visual'));
      if (kind === 'sql') window.Playground.sql($('#pg'), { title: 'Practice database', hint: 'Try the examples from the notes here. Tables: Employees, Departments, Projects, EmployeeProjects, Customers, Orders.' });
      if (kind === 'csharp' && tr.id === 'dsa') window.Playground.code($('#pg'), { id: `scratch:${t.key}`, title: 'Scratchpad', starters: {
        csharp: `// Practise ${t.title} here.\nusing System;\nusing System.Collections.Generic;\nusing System.Linq;\n\nConsole.WriteLine("Hello, ${t.title.replace(/"/g, '')}!");\n`,
        java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, ${t.title.replace(/"/g, '')}!");\n    }\n}\n`,
        python: `# Practise ${t.title} here. Press "Run here".\nnums = [3, 1, 2]\nprint(sorted(nums))\n`,
        cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    cout << "Hello, ${t.title.replace(/"/g, '')}!" << endl;\n}\n`,
      } });
      else if (tr.id === 'java') window.Playground.code($('#pg'), { id: `scratch:${t.key}`, title: 'Java scratchpad', starters: {
        java: `// Practise ${t.title.replace(/`/g, '')} here: paste any program from the notes, then press Run.\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}\n`,
      } });
      else if (kind === 'csharp') window.Playground.csharp($('#pg'), { title: 'C# scratchpad', code: `// Practise ${t.title} here.\nusing System;\nusing System.Collections.Generic;\nusing System.Linq;\n\nConsole.WriteLine("Hello, ${t.title.replace(/"/g, '')}!");\n` });
    });

    return `
    <div class="crumbs"><a href="#/roadmap">Roadmap</a><i class="ti ti-chevron-right"></i><a href="#/track/${tr.id}">${esc(tr.title)}</a><i class="ti ti-chevron-right"></i>${esc(t.title)}</div>
    <div class="topic-nav">
      <span class="tiny muted">Lesson ${t.index + 1} of ${tr.topics.length}</span>
      <div class="row" style="gap:6px">
        ${prev ? `<a class="btn" href="#/topic/${prev.t.key}" title="Previous: ${esc(prev.t.title)} (←)"><i class="ti ti-arrow-left"></i>Prev</a>` : ''}
        ${next ? `<a class="btn primary" href="#/topic/${next.t.key}" title="Next: ${esc(next.t.title)} (→)">${next.cross ? 'Next track' : 'Next'}<i class="ti ti-arrow-right"></i></a>` : ''}
      </div>
    </div>
    <div class="topic-head">${trackIcon(tr, 48)}<div style="flex:1"><h1>${esc(t.title)}</h1><div class="row wrap">${pill(st)}
      ${s.started ? `<span class="tiny muted">Started ${fmtDate(s.started)}</span>` : ''}
      ${s.completed ? `<span class="tiny muted">· Completed ${fmtDate(s.completed)}</span>` : ''}
      ${s.revisions?.length ? `<span class="tiny muted">· Revised ${s.revisions.length}×</span>` : ''}
      ${nr ? `<span class="pill ${nr <= today() ? 's-revisit' : 's-todo'}"><i class="ti ti-repeat"></i>Revise ${relDays(nr)}</span>` : ''}
    </div>${topicActions(t)}</div></div>
    <p class="muted" style="font-size:16px">${esc(t.summary)}</p>
    <div class="layout-2 mt">
      <div class="stack" style="min-width:0">
        ${hasAnim ? `<div class="card anim-card" id="animCard"><h3><i class="ti ti-player-play"></i>See it in action</h3><div id="anim"></div>
          <p class="tiny muted anim-help">Press <i class="ti ti-player-play-filled"></i> to play, or step with ← →. Change the input and press Run to try your own example.</p></div>` : ''}
        ${t.visual ? `<div class="card"><h3><i class="ti ti-eye"></i>See it</h3><div id="visual"></div></div>` : ''}
        <div class="card"><h3><i class="ti ti-notes"></i>Notes ${st === 'done' ? '' : '<span class="tiny muted" style="font-weight:400;margin-left:auto">Starter notes, refined as you study</span>'}</h3>
          ${notes ? `<div class="prose" id="notes">${renderMd(notes)}</div>` : `<div class="empty"><i class="ti ti-pencil"></i>Notes appear here once you study this topic. Each session adds a short explanation and a worked example for every concept.</div>`}
        </div>
        ${kind ? `<div id="pg"></div>` : ''}
        ${t.problems.length ? `<div class="card" id="sheet"><h3><i class="ti ti-list-numbers"></i>Problem sheet <span class="tiny muted" style="font-weight:400;margin-left:auto">${solvedCount} / ${t.problems.length} solved · ${['E', 'M', 'H'].map((k) => { const c = t.problems.filter((p) => p.diff === k).length; return c ? `${c} ${DIFF[k]}` : ''; }).filter(Boolean).join(' · ')}</span></h3>
          <div class="sheet-progress"><span style="width:${t.problems.length ? Math.round(100 * solvedCount / t.problems.length) : 0}%"></span></div>
          ${tr.id === 'dsa' ? '<p class="tiny muted" style="margin:0 0 10px">Solve in order — each problem builds on the one before. Open a problem for hints, an in-browser editor and the editorial.</p>' : ''}${problemTable(t.problems, false)}</div>` : ''}
        ${pagerCards(t)}
      </div>
      <aside class="aside-sticky">
        ${notes ? '<div class="card" id="tocCard" hidden><h3><i class="ti ti-list"></i>On this page</h3><ul class="toc" id="toc"></ul></div>' : ''}
        <div class="card"><h3><i class="ti ti-list-check"></i>What you'll learn</h3>
          <ul class="learn">${t.learn.map((l) => { const ok = all || learned.has(l); return `<li class="${ok ? 'ok' : ''}" data-key="${esc(t.key)}" data-item="${esc(l)}"><i class="ti ti-${ok ? 'circle-check-filled' : 'circle'}"></i>${esc(l)}</li>`; }).join('')}</ul></div>
        ${t.qa?.length ? `<div class="card"><h3><i class="ti ti-message-question"></i>Interview questions</h3><ul class="qa">${t.qa.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></div>` : ''}
      </aside>
    </div>`;
  }

  function problemTable(list, showTopic) {
    return `<div class="table-wrap"><table class="table">
      <thead><tr><th style="width:64px">#</th><th>Problem</th>${showTopic ? '<th>Topic</th>' : ''}<th>Level</th><th>Status</th><th></th></tr></thead>
      <tbody>${list.map((p) => { const ps = pStatus(p); const s = PR.problems[p.id]; return `
        <tr><td class="muted">${esc(p.num)}</td>
        <td><a href="#/problem/${p.id}" style="font-weight:500">${esc(p.title)}</a>${s?.note ? `<div class="tiny muted">${esc(s.note)}</div>` : ''}</td>
        ${showTopic ? `<td class="small"><a href="#/topic/${p.topic.key}" class="muted">${esc(p.topic.title)}</a></td>` : ''}
        <td>${diffPill(p.diff)}</td><td>${pill(ps, PSTATUS)}</td>
        <td style="text-align:right;white-space:nowrap">${p.track.id === 'dsa' ? `<a class="btn" href="#/problem/${p.id}"><i class="ti ti-code"></i>Solve</a> ` : ''}<a class="btn ghost" href="${lcUrl(p)}" target="_blank" rel="noopener" title="Open on LeetCode"><i class="ti ti-external-link"></i>LeetCode</a></td></tr>`; }).join('')}</tbody></table></div>`;
  }

  function pageProblems(q) {
    const tr = q.get('track') || 'all'; const d = q.get('diff') || 'all'; const s = q.get('status') || 'all';
    const list = problems.filter((p) => (tr === 'all' || p.track.id === tr) && (d === 'all' || p.diff === d) && (s === 'all' || pStatus(p) === s));
    const set = (k, v) => { const n = new URLSearchParams(q); n.set(k, v); return `#/problems?${n}`; };
    const tracksWith = RM.tracks.filter((x) => x.topics.some((t) => t.problems.length));
    return `
    <h1>Problems</h1>
    <p class="muted">${problems.filter((p) => pStatus(p) !== 'todo').length} of ${problems.length} solved. Each solved problem links to your saved solution with a short note.</p>
    <div class="card"><div class="row wrap" style="gap:16px;margin-bottom:12px">
      <div class="filters"><a class="chip ${tr === 'all' ? 'on' : ''}" href="${set('track', 'all')}">All tracks</a>${tracksWith.map((x) => `<a class="chip ${tr === x.id ? 'on' : ''}" href="${set('track', x.id)}">${esc(x.title.split(' ')[0])}</a>`).join('')}</div>
      <div class="filters">${['all', 'E', 'M', 'H'].map((k) => `<a class="chip ${d === k ? 'on' : ''}" href="${set('diff', k)}">${k === 'all' ? 'Any level' : DIFF[k]}</a>`).join('')}</div>
      <div class="filters">${['all', 'todo', 'solved', 'revisit'].map((k) => `<a class="chip ${s === k ? 'on' : ''}" href="${set('status', k)}">${k === 'all' ? 'Any status' : PSTATUS[k].label}</a>`).join('')}</div>
    </div>${list.length ? problemTable(list, true) : '<div class="empty">No problems match these filters.</div>'}</div>`;
  }

  /* DSA problems: solutions/dsa/<num>-<slug>.md holds the problem in own words, 3 hints,
     starter code and the solution in C#, Java and Python. */
  function parseProblemMd(txt) {
    const out = { note: '', tags: [], sections: {}, hints: [], approaches: [], tests: [] };
    out.note = (txt.match(/^note:\s*(.+)$/m) || [])[1] || '';
    out.tags = ((txt.match(/^tags:\s*(.+)$/m) || [])[1] || '').split(',').map((x) => x.trim()).filter(Boolean);
    const parts = txt.split(/^## /m).slice(1);
    for (const part of parts) {
      const nl = part.indexOf('\n'); const title = part.slice(0, nl).trim(); const name = title.toLowerCase(); const body = part.slice(nl + 1).trim();
      if (/^hint/.test(name)) out.hints.push(body);
      else if (/^approach/.test(name)) out.approaches.push({ title, body });
      else out.sections[name] = body;
    }
    const blocks = (s) => { const o = {}; for (const m of (s || '').matchAll(/```(\w+)\n([\s\S]*?)```/g)) o[m[1]] = m[2].replace(/\s+$/, ''); return o; };
    out.starter = blocks(out.sections.starter);
    out.solution = out.sections.solution ? blocks(out.sections.solution) : blocks(out.approaches.at(-1)?.body);
    // "## Tests": one per line, `python call => expected` (run against your Python code in the browser)
    out.tests = (out.sections.tests || '').split('\n').map((l) => l.trim().replace(/^[-*]\s+/, '')).filter((l) => l.includes('=>'))
      .map((l) => { const k = l.lastIndexOf('=>'); return { call: l.slice(0, k).trim().replace(/^`|`$/g, ''), expect: l.slice(k + 2).trim().replace(/^`|`$/g, '') }; });
    return out;
  }

  async function pageDsaProblem(p) {
    const s = PR.problems[p.id] || {}; const ps = pStatus(p);
    const file = `solutions/dsa/${p.num}-${p.slug}.md`;
    const txt = await fetchText(file);
    const d = txt ? parseProblemMd(txt) : null;
    const nb = p.topic.problems; const i = nb.indexOf(p);
    const hk = `hints:${p.id}`; let shown = 0; try { shown = +(localStorage.getItem(hk) || 0); } catch {}
    const solKey = `sol:${p.id}`; let solOpen = false; try { solOpen = localStorage.getItem(solKey) === '1'; } catch {}
    setTimeout(() => {
      if (!d) return;
      window.Playground.code($('#pg'), { id: p.id, title: 'Code', starters: d.starter, solutions: d.solution, leetcodeUrl: lcUrl(p), tests: d.tests });
      // left-side tabs: Description / Hints / Editorial
      const tab = (name) => {
        document.querySelectorAll('.ptab').forEach((b) => b.classList.toggle('on', b.dataset.t === name));
        document.querySelectorAll('.ppanel').forEach((el) => { el.hidden = el.dataset.t !== name; });
      };
      document.querySelectorAll('.ptab').forEach((b) => { b.onclick = () => tab(b.dataset.t); });
      document.querySelectorAll('[data-goto]').forEach((b) => { b.onclick = () => tab(b.dataset.goto); });
      // `shown` = hints unlocked so far (kept in order, remembered); `open` = which ones are expanded right now (click toggles)
      const open = new Set();
      const paint = () => {
        document.querySelectorAll('.hint').forEach((el, k) => {
          el.classList.toggle('open', open.has(k));
          const b = el.querySelector('button'); b.disabled = k > shown;
          b.querySelector('.chev').className = `chev ti ti-chevron-${open.has(k) ? 'up' : 'down'}`;
          b.title = k > shown ? 'Open the previous hint first' : open.has(k) ? 'Hide this hint' : 'Show this hint';
        });
        try { localStorage.setItem(hk, shown); } catch {}
      };
      document.querySelectorAll('.hint button').forEach((b, k) => { b.onclick = () => {
        if (open.has(k)) open.delete(k); else { open.add(k); shown = Math.max(shown, k + 1); }
        paint();
      }; });
      paint();
      const reveal = () => { $('#solBody').hidden = false; $('#solGate').hidden = true; try { localStorage.setItem(solKey, '1'); } catch {} };
      if (solOpen) reveal();
      $('#revealSol').onclick = () => {
        if (shown < d.hints.length && !confirm(`You've used ${shown} of ${d.hints.length} hints. Read the editorial anyway?`)) return;
        reveal();
      };
    });
    const solMd = Object.entries(d?.solution || {}).map(([l, c]) => '```' + l + '\n' + c + '\n```').join('\n\n');
    const sec = d?.sections || {};
    const md = (x) => x ? `<div class="prose">${renderMd(x)}</div>` : '';
    const editorial = !d ? '' : d.approaches.length
      ? `${sec.understanding ? `<h2 class="ed-h">Understanding the problem</h2>${md(sec.understanding)}` : ''}
         ${d.approaches.map((ap, k) => `<section class="approach"><h2 class="ed-h"><span class="ap-num">${k + 1}</span>${esc(ap.title.replace(/^approach\s*\d*\s*[:.-]?\s*/i, ''))}${k === d.approaches.length - 1 ? ' <span class="pill s-done">Optimal</span>' : ''}</h2>${md(ap.body)}</section>`).join('')}
         ${sec.explain ? `<h2 class="ed-h">Summary</h2>${md(sec.explain)}` : ''}`
      : `${md(solMd)}${md(sec.explain)}`;
    return `
    <div class="crumbs"><a href="#/track/${p.track.id}">${esc(p.track.title)}</a><i class="ti ti-chevron-right"></i><a href="#/topic/${p.topic.key}">${esc(p.topic.title)}</a><i class="ti ti-chevron-right"></i>${esc(p.num)}</div>
    <div class="prob-split">
      <div class="prob-left">
        <div class="ptabs">
          <button class="ptab on" data-t="desc"><i class="ti ti-file-description"></i>Description</button>
          ${d?.hints.length ? `<button class="ptab" data-t="hints"><i class="ti ti-bulb"></i>Hints <span class="tiny muted">${d.hints.length}</span></button>` : ''}
          ${d ? '<button class="ptab" data-t="ed"><i class="ti ti-book"></i>Editorial</button>' : ''}
          <a class="ptab-link" href="${lcUrl(p)}" target="_blank" rel="noopener" title="Open on LeetCode"><i class="ti ti-external-link"></i>LeetCode</a>
        </div>
        <div class="ppanel" data-t="desc">
          <h1 class="prob-title">${esc(p.num)}. ${esc(p.title)}</h1>
          <div class="row wrap" style="gap:6px">${diffPill(p.diff)}${pill(ps, PSTATUS)}${s.date ? `<span class="tiny muted">Solved ${fmtDate(s.date)}</span>` : ''}
            <a class="tag" href="#/topic/${p.topic.key}"><i class="ti ti-route"></i>${esc(p.topic.title)}</a>${(d?.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          ${problemActions(p) ? `<div class="mt-s">${problemActions(p)}</div>` : ''}
          ${d ? `
            ${md(sec.problem)}
            ${sec.examples ? `<div class="prose examples">${renderMd(sec.examples)}</div>` : ''}
            ${sec.constraints ? `<h3 class="sub-h">Constraints</h3><div class="prose constraints">${renderMd(sec.constraints)}</div>` : ''}
            ${sec['follow-up'] ? `<h3 class="sub-h">Follow-up</h3>${md(sec['follow-up'])}` : ''}
            ${!sec.examples ? `<p class="tiny muted">Full examples and constraints for this one are on LeetCode — this page is being upgraded.</p>` : ''}
            <div class="row wrap mt" style="gap:8px">${d.hints.length ? '<button class="btn" data-goto="hints"><i class="ti ti-bulb"></i>Stuck? Open a hint</button>' : ''}<button class="btn ghost" data-goto="ed"><i class="ti ti-book"></i>Editorial</button></div>`
          : `<div class="empty mt"><i class="ti ti-pencil"></i>The full write-up for this problem hasn't been added yet.</div>`}
        </div>
        ${d ? `<div class="ppanel" data-t="hints" hidden>
          <p class="muted small">Open one hint, then go back to the code and try again. Each hint gives away a little more.</p>
          <div class="hints">${d.hints.map((hnt, k) => `<div class="hint"><button class="btn"><i class="ti ti-bulb"></i>Hint ${k + 1}<i class="chev ti ti-chevron-down"></i></button><div class="hint-body prose">${renderMd(hnt)}</div></div>`).join('')}</div>
        </div>
        <div class="ppanel" data-t="ed" hidden>
          <div id="solGate" class="empty"><i class="ti ti-lock"></i><div>The editorial walks from the brute force to the best solution, with code in C#, Java, Python and C++.<br>Give the problem a real try first.</div>
            <button class="btn primary" id="revealSol" style="margin-top:12px"><i class="ti ti-eye"></i>Show the editorial</button></div>
          <div id="solBody" hidden>
            ${d.note ? `<div class="prose"><blockquote class="bq-remember"><p><strong>Key idea:</strong> ${renderMd(d.note).replace(/^<p>|<\/p>\s*$/g, '')}</p></blockquote></div>` : ''}
            ${editorial}
          </div>
        </div>` : ''}
        <div class="row mt prob-nav">
          ${nb[i - 1] ? `<a href="#/problem/${nb[i - 1].id}"><i class="ti ti-arrow-left"></i> ${esc(nb[i - 1].title)}</a>` : '<span></span>'}
          ${nb[i + 1] ? `<a href="#/problem/${nb[i + 1].id}">${esc(nb[i + 1].title)} <i class="ti ti-arrow-right"></i></a>` : ''}
        </div>
      </div>
      <div class="prob-right">${d ? '<div id="pg"></div>' : ''}</div>
    </div>`;
  }

  async function pageProblem(id) {
    const p = problemById[id];
    if (!p) return notFound();
    if (p.track.id === 'dsa') return pageDsaProblem(p);
    const s = PR.problems[p.id] || {};
    const ps = pStatus(p);
    const kind = p.track.id === 'sql' ? 'sql' : 'csharp';
    const file = s.file ? await fetchText(s.file) : null;
    const parsed = file ? parseSolution(file) : null;
    setTimeout(() => {
      if (!parsed) return;
      if (kind === 'sql') window.Playground.sql($('#pg'), { title: 'Solve it again', setup: parsed.setup, solution: parsed.solution, hint: 'Write your query, run it, then check it against the saved solution.', blank: true });
      else window.Playground.csharp($('#pg'), { title: 'Solve it again', code: parsed.starter || '// Write your solution here\n', solution: parsed.solution });
    });
    const nb = p.topic.problems; const i = nb.indexOf(p);
    return `
    <div class="crumbs"><a href="#/problems">Problems</a><i class="ti ti-chevron-right"></i><a href="#/topic/${p.topic.key}">${esc(p.topic.title)}</a><i class="ti ti-chevron-right"></i>${esc(p.num)}</div>
    <h1>${esc(p.num)}. ${esc(p.title)}</h1>
    <div class="row wrap">${diffPill(p.diff)}${pill(ps, PSTATUS)}${s.date ? `<span class="tiny muted">Solved ${fmtDate(s.date)}</span>` : ''}
      ${problemActions(p)}<a class="btn" href="${lcUrl(p)}" target="_blank" rel="noopener" style="margin-left:auto"><i class="ti ti-external-link"></i>Open on LeetCode</a></div>
    <div class="stack mt">
      ${parsed ? `
        ${parsed.note || s.note ? `<div class="card"><h3><i class="ti ti-bulb"></i>Key idea</h3><div class="prose">${renderMd(parsed.note || s.note)}</div></div>` : ''}
        <div id="pg"></div>
        ${parsed.explain ? `<div class="card"><h3><i class="ti ti-notes"></i>Explanation</h3><div class="prose">${renderMd(parsed.explain)}</div></div>` : ''}
        <div class="small muted">Saved at <code>${esc(s.file)}</code></div>`
      : `<div class="card"><div class="empty"><i class="ti ti-lock-open"></i>Not solved yet. Solve it on LeetCode or in a study session — the solution, a short note and a replay editor will show up here.</div></div>`}
      <div class="row" style="justify-content:space-between">
        ${nb[i - 1] ? `<a href="#/problem/${nb[i - 1].id}"><i class="ti ti-arrow-left"></i> ${esc(nb[i - 1].title)}</a>` : '<span></span>'}
        ${nb[i + 1] ? `<a href="#/problem/${nb[i + 1].id}">${esc(nb[i + 1].title)} <i class="ti ti-arrow-right"></i></a>` : ''}
      </div>
    </div>`;
  }

  // Solution files use markers: "-- @setup", "-- @solution", "// @starter", "// @solution"; header lines "-- note:" / "// note:"
  function parseSolution(txt) {
    const out = { note: '', explain: '', setup: '', starter: '', solution: '' };
    let cur = 'head';
    const buf = { head: [], setup: [], starter: [], solution: [], explain: [] };
    for (const line of txt.split(/\r?\n/)) {
      const m = line.match(/^\s*(?:--|\/\/)\s*@(setup|starter|solution|explain)\s*$/);
      if (m) { cur = m[1]; continue; }
      buf[cur].push(line);
    }
    const notes = buf.head.map((l) => l.replace(/^\s*(--|\/\/)\s?/, '')).filter((l) => !/^title:/i.test(l));
    out.note = notes.map((l) => l.replace(/^note:\s*/i, '')).join('\n').trim();
    out.explain = buf.explain.map((l) => l.replace(/^\s*(--|\/\/)\s?/, '')).join('\n').trim();
    out.setup = buf.setup.join('\n').trim();
    out.starter = buf.starter.join('\n').trim();
    out.solution = buf.solution.join('\n').trim();
    if (!out.solution && !out.setup && !out.starter) out.solution = txt.trim();
    return out;
  }

  function pageRevise() {
    const due = dueTopics();
    const up = upcomingTopics(14);
    const rp = problems.filter((p) => pStatus(p) === 'revisit');
    const solved = problems.filter((p) => pStatus(p) === 'solved');
    return `
    <h1>Revision</h1>
    <p class="muted">Completed topics come back on a 1 → 3 → 7 → 14 → 30 → 60 day schedule. Tell Claude "I revised X" and the next date moves out.</p>
    <div class="grid g2">
      <div class="card"><h3><i class="ti ti-alarm"></i>Due now</h3><div class="list">${due.map(({ t, due: d }) => topicRow(t, `<span class="pill s-revisit">due ${relDays(d)}</span>`)).join('') || '<div class="empty"><i class="ti ti-mood-smile"></i>Nothing due right now.</div>'}</div></div>
      <div class="card"><h3><i class="ti ti-calendar"></i>Coming up (14 days)</h3><div class="list">${up.map(({ t, due: d }) => topicRow(t, `<span class="tiny muted">${relDays(d)}</span>`)).join('') || '<div class="empty">Nothing scheduled yet.</div>'}</div></div>
    </div>
    <div class="card mt"><h3><i class="ti ti-repeat"></i>Problems marked to revisit</h3>${rp.length ? problemTable(rp, true) : '<div class="empty">No problems flagged. Problems you found tricky get flagged here.</div>'}</div>
    <div class="card mt"><h3><i class="ti ti-dice-5"></i>Random re-solve</h3>
      ${solved.length + rp.length ? `<p class="muted small">Pick a random problem you already solved and try it again from scratch.</p><button class="btn primary" id="randomBtn"><i class="ti ti-dice-5"></i>Give me one</button>` : '<div class="empty">Solve a few problems first, then this picks one at random for you to redo.</div>'}
    </div>`;
  }

  function pageJournal() {
    const log = [...PR.log].sort((a, b) => b.date.localeCompare(a.date));
    const byDate = {};
    log.forEach((l) => (byDate[l.date] ||= []).push(l));
    return `<h1>Journal</h1><p class="muted">Every study session, in order.</p>
    ${Object.entries(byDate).map(([d, items]) => `<div class="card mt-s"><div class="tiny muted" style="margin-bottom:6px">${fmtDate(d)}</div>${items.map((l) => `<div class="row" style="align-items:flex-start;padding:3px 0"><i class="ti ti-point-filled" style="color:var(--accent);margin-top:4px"></i><div>${esc(l.text)}${l.links ? `<div class="tiny">${l.links.map((k) => topicByKey[k] ? `<a href="#/topic/${k}">${esc(topicByKey[k].title)}</a>` : problemById[k] ? `<a href="#/problem/${k}">${esc(problemById[k].title)}</a>` : '').join(' · ')}</div>` : ''}</div></div>`).join('')}</div>`).join('')}`;
  }

  const notFound = () => `<div class="card"><h2>Page not found</h2><p><a href="#/">Back to dashboard</a></p></div>`;

  /* ---------- helpers ---------- */
  const textCache = {};
  async function fetchText(path) {
    if (path in textCache) return textCache[path];
    try { const r = await fetch(path + `?v=${Date.now()}`); textCache[path] = r.ok ? await r.text() : null; } catch { textCache[path] = null; }
    return textCache[path];
  }
  function renderMd(md) {
    const html = window.marked ? window.marked.parse(md, { mangle: false, headerIds: true }) : `<pre>${esc(md)}</pre>`;
    return html;
  }
  // "### Run it: ..." sections (complete runnable programs) fold into a closed <details> panel
  function foldRunIt(root) {
    root.querySelectorAll('.prose h3').forEach((h) => {
      if (!/^Run it/i.test(h.textContent.trim()) || h.closest('details')) return;
      const d = document.createElement('details'); d.className = 'run-it';
      d.innerHTML = `<summary><i class="ti ti-player-play"></i>${esc(h.textContent.trim())}<span class="tiny muted">classes + a main() that calls them, with the output</span></summary>`;
      const body = document.createElement('div'); body.className = 'run-it-body'; d.appendChild(body);
      // take everything up to and including the "**Output**" text block (or up to the next heading)
      let n = h.nextElementSibling; let sawOutput = false;
      while (n && !/^H[1-3]$/.test(n.tagName)) {
        const next = n.nextElementSibling; body.appendChild(n);
        if (n.tagName === 'P' && n.textContent.trim() === 'Output') sawOutput = true;
        else if (sawOutput && n.tagName === 'PRE') break;
        n = next;
      }
      h.replaceWith(d);
    });
  }
  function enhanceProse(root) {
    try { window.hljs?.registerAliases(['tsql', 'kusto', 'bicep'], { languageName: 'sql' }); } catch {}
    foldRunIt(root);
    root.querySelectorAll('.prose blockquote').forEach((bq) => {
      const txt = bq.textContent.trim();
      if (/^In real projects:/i.test(txt)) bq.classList.add('bq-real');
      else if (/^Remember:/i.test(txt)) bq.classList.add('bq-remember');
      else if (/^Real life:/i.test(txt)) bq.classList.add('bq-life');
      else if (/^Watch out:/i.test(txt)) bq.classList.add('bq-warn');
    });
    groupCodeByLanguage(root);
    root.querySelectorAll('.prose pre code').forEach((el) => {
      if (window.hljs) { try { window.hljs.highlightElement(el); } catch {} }
      const pre = el.parentElement;
      if (pre.querySelector('.copy-btn')) return;
      const b = document.createElement('button'); b.className = 'copy-btn'; b.textContent = 'Copy';
      b.onclick = () => { navigator.clipboard?.writeText(el.innerText); b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1200); };
      pre.appendChild(b);
      // SQL snippets get a "Try it" button that sends them to the playground
      if (el.className.includes('language-sql') && $('#pg')) {
        const tb = document.createElement('button'); tb.className = 'copy-btn'; tb.style.right = '64px'; tb.textContent = 'Try it';
        tb.onclick = () => { window.Playground.load?.(el.innerText); $('#pg').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
        pre.appendChild(tb);
      }
    });
  }
  // Adjacent code blocks in C# / Java / Python become one block with language tabs,
  // showing the language picked in the top bar.
  const langOf = (pre) => { const m = pre.querySelector('code')?.className.match(/language-(csharp|java|python|cpp)\b/); return m ? m[1] : null; };
  function groupCodeByLanguage(root) {
    const L = window.Playground.Lang;
    root.querySelectorAll('.prose pre').forEach((pre) => {
      if (pre.closest('.code-tabs') || !langOf(pre)) return;
      const run = [pre]; let n = pre.nextElementSibling;
      while (n && n.tagName === 'PRE' && langOf(n) && !run.some((x) => langOf(x) === langOf(n))) { run.push(n); n = n.nextElementSibling; }
      if (run.length < 2) return;
      const box = document.createElement('div'); box.className = 'code-tabs';
      box.innerHTML = `<div class="lang-tabs">${run.map((x) => `<button data-l="${langOf(x)}">${L.all[langOf(x)].label}</button>`).join('')}</div>`;
      pre.before(box); run.forEach((x) => box.appendChild(x));
      box.querySelector('.lang-tabs').onclick = (e) => { const l = e.target.closest('[data-l]')?.dataset.l; if (l) { L.set(l); showLang(box, l); } };
      showLang(box, L.get());
    });
  }
  function showLang(box, l) {
    const pres = [...box.querySelectorAll(':scope > pre')]; const has = pres.some((p) => langOf(p) === l); const pick = has ? l : langOf(pres[0]);
    pres.forEach((p) => { p.hidden = langOf(p) !== pick; });
    box.querySelectorAll('.lang-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.l === pick));
  }
  function setupLangSwitch() {
    const L = window.Playground.Lang; const el = $('#langSwitch');
    const paint = () => { el.innerHTML = Object.entries(L.all).map(([k, v]) => `<button data-l="${k}" class="${L.get() === k ? 'on' : ''}" title="Show code in ${v.label}">${v.label}</button>`).join(''); };
    el.onclick = (e) => { const l = e.target.closest('[data-l]')?.dataset.l; if (l) L.set(l); };
    window.addEventListener('codelang', (e) => { paint(); document.querySelectorAll('.code-tabs').forEach((b) => showLang(b, e.detail)); });
    paint();
  }

  window.toast = (msg) => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 1800); };

  /* ---------- search ---------- */
  function setupSearch() {
    const input = $('#search'); const box = $('#searchResults');
    let sel = 0; let items = [];
    const run = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { box.classList.remove('open'); return; }
      const ts = topics.filter((t) => (t.title + ' ' + t.summary + ' ' + t.learn.join(' ')).toLowerCase().includes(q)).slice(0, 8).map((t) => ({ href: `#/topic/${t.key}`, html: `${topicStatusIcon(tStatus(t))}${esc(t.title)}<span class="kind">${esc(t.track.title)}</span>` }));
      const ps = problems.filter((p) => (p.num + ' ' + p.title).toLowerCase().includes(q)).slice(0, 8).map((p) => ({ href: `#/problem/${p.id}`, html: `<i class="ti ti-code"></i>${esc(p.num)}. ${esc(p.title)}<span class="kind">${DIFF[p.diff]}</span>` }));
      items = [...ts, ...ps]; sel = 0;
      box.innerHTML = items.length ? items.map((it, i) => `<a href="${it.href}" class="${i === sel ? 'sel' : ''}">${it.html}</a>`).join('') : '<div class="empty">No matches</div>';
      box.classList.add('open');
    };
    input.addEventListener('input', run);
    input.addEventListener('keydown', (e) => {
      if (!items.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; box.querySelectorAll('a').forEach((a, i) => a.classList.toggle('sel', i === sel)); }
      if (e.key === 'Enter') { location.hash = items[sel].href; input.value = ''; box.classList.remove('open'); input.blur(); }
      if (e.key === 'Escape') { box.classList.remove('open'); input.blur(); }
    });
    box.addEventListener('click', () => { input.value = ''; box.classList.remove('open'); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.search')) box.classList.remove('open'); });
    document.addEventListener('keydown', (e) => { if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && !document.activeElement.closest('.CodeMirror')) { e.preventDefault(); input.focus(); } });
  }

  /* ---------- router ---------- */
  async function route(opts) {
    const keepY = opts?.keepScroll ? window.scrollY : null;
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    const q = new URLSearchParams(qs || '');
    sideBrowseAll = false;                 // picking anything goes back to normal sidebar behaviour
    renderSide(parts);
    $('#side').classList.remove('open');
    let html;
    switch (parts[0]) {
      case undefined: html = pageDashboard(); break;
      case 'roadmap': html = pageRoadmap(q); break;
      case 'track': html = pageTrack(parts[1]); break;
      case 'topic': html = await pageTopic(parts[1], parts[2]); break;
      case 'problems': html = pageProblems(q); break;
      case 'problem': html = await pageProblem(parts[1]); break;
      case 'revise': html = pageRevise(); break;
      case 'journal': html = pageJournal(); break;
      case 'login': html = pageLogin(q); break;
      case 'account': html = pageAccount(); break;
      default: html = notFound();
    }
    const view = $('#view');
    if (keepY == null) { view.style.animation = 'none'; void view.offsetWidth; view.style.animation = ''; }
    view.innerHTML = html;
    view.classList.toggle('wide', !!view.querySelector('.prob-split'));
    enhanceProse(view);
    const rb = $('#randomBtn');
    if (rb) rb.onclick = () => { const pool = problems.filter((p) => pStatus(p) !== 'todo'); location.hash = `#/problem/${pool[Math.floor(Math.random() * pool.length)].id}`; };
    const titleBit = view.querySelector('h1')?.textContent;
    document.title = titleBit && parts[0] ? `${titleBit} · ${RM.title}` : RM.title;
    view.querySelectorAll('[data-act]').forEach((b) => { b.onclick = () => applyAction(b.dataset.act, b.dataset.key); });
    // Signed in: ticking a "What you'll learn" item records it
    if (signedIn()) view.querySelectorAll('.learn li[data-item]').forEach((li) => { li.classList.add('tickable'); li.onclick = () => applyAction('learned', li.dataset.key, li.dataset.item); });
    if (parts[0] === 'login') bindLogin(q);
    if (parts[0] === 'account') bindAccount();
    paintAccount();
    if (keepY != null) setTimeout(() => window.scrollTo(0, keepY)); else window.scrollTo(0, 0);
  }

  /* ---------- login / registration pages ---------- */
  function pageLogin(q) {
    if (!A()?.enabled) return `<div class="card auth-card"><h1>Accounts are not set up yet</h1><p class="muted">The site owner needs to add a Supabase project in <code>assets/config.js</code>. Until then the site shows the sample progress from <code>data/progress.json</code>.</p></div>`;
    if (A().recovery) return `<div class="card auth-card"><h1>Set a new password</h1>
      <form id="pwForm" class="auth-form"><label>New password<input type="password" name="password" minlength="8" required autocomplete="new-password"></label>
      <button class="btn primary" type="submit"><i class="ti ti-key"></i>Save password</button><p class="auth-msg" id="authMsg"></p></form></div>`;
    if (signedIn()) return `<div class="card auth-card"><h1>You're signed in</h1><p class="muted">As ${esc(A().user.email)}.</p><a class="btn primary" href="#/">Go to dashboard</a></div>`;
    const mode = q.get('mode') || 'signin';
    const tabs = [['signin', 'Sign in'], ['signup', 'Create account'], ['reset', 'Forgot password']];
    return `<div class="card auth-card">
      <div class="auth-tabs">${tabs.map(([k, l]) => `<a href="#/login?mode=${k}" class="${mode === k ? 'on' : ''}">${l}</a>`).join('')}</div>
      <h1>${mode === 'signup' ? 'Create your account' : mode === 'reset' ? 'Reset your password' : 'Welcome back'}</h1>
      <p class="muted small">${mode === 'signup' ? 'Your own progress, revision schedule and journal, saved to your account and synced across devices.' : mode === 'reset' ? "We'll email you a link to set a new password." : 'Sign in to see and update your own progress.'}</p>
      <form id="authForm" class="auth-form" data-mode="${mode}">
        ${mode === 'signup' ? '<label>Name<input name="name" autocomplete="name" maxlength="60"></label>' : ''}
        <label>Email<input type="email" name="email" required autocomplete="email"></label>
        ${mode !== 'reset' ? `<label>Password<input type="password" name="password" required minlength="${mode === 'signup' ? 8 : 1}" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}"></label>` : ''}
        <button class="btn primary" type="submit"><i class="ti ti-${mode === 'signup' ? 'user-plus' : mode === 'reset' ? 'mail' : 'login-2'}"></i>${mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}</button>
        <p class="auth-msg" id="authMsg"></p>
      </form></div>`;
  }
  function bindLogin() {
    const msg = (t, ok) => { const m = $('#authMsg'); m.textContent = t; m.className = `auth-msg ${ok ? 'ok' : 'err'}`; };
    const busy = (form, on) => form.querySelectorAll('button, input').forEach((x) => { x.disabled = on; });
    const pw = $('#pwForm');
    if (pw) pw.onsubmit = async (e) => {
      e.preventDefault(); busy(pw, true);
      try { await A().updatePassword(pw.password.value); A().clearRecovery(); toast('Password updated'); location.hash = '#/'; }
      catch (err) { msg(err.message); busy(pw, false); }
    };
    const f = $('#authForm'); if (!f) return;
    f.onsubmit = async (e) => {
      e.preventDefault(); busy(f, true);
      const mode = f.dataset.mode; const email = f.email.value.trim();
      try {
        if (mode === 'signup') {
          const r = await A().signUp(email, f.password.value, f.name.value.trim());
          if (r.session) { toast('Account created'); location.hash = '#/'; return; }
          msg('Almost done: check your email and click the confirmation link, then sign in.', true);
        } else if (mode === 'reset') {
          await A().resetPassword(email);
          msg('If that email has an account, a reset link is on its way.', true);
        } else {
          await A().signIn(email, f.password.value);
          location.hash = '#/';
          return;
        }
      } catch (err) { msg(err.message); }
      busy(f, false);
    };
  }
  function pageAccount() {
    if (!signedIn()) return pageLogin(new URLSearchParams());
    const o = overall();
    return `<div class="card auth-card"><h1>Your account</h1>
      <p class="muted">${esc(A().displayName())} · ${esc(A().user.email)}</p>
      <p class="small">${o.done} of ${o.total} topics completed · ${o.solved} problems solved · tracking since ${fmtDate(PR.started)}</p>
      <div class="row wrap" style="gap:8px">
        <button class="btn" id="exportBtn"><i class="ti ti-download"></i>Download my progress (JSON)</button>
        <button class="btn" id="signOutBtn"><i class="ti ti-logout"></i>Sign out</button>
      </div></div>`;
  }
  function bindAccount() {
    const so = $('#signOutBtn'); if (so) so.onclick = async () => { try { await A().signOut(); } catch (e) { toast(e.message); } location.hash = '#/'; };
    const ex = $('#exportBtn'); if (ex) ex.onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(PR, null, 2)], { type: 'application/json' }));
      a.download = 'my-progress.json'; a.click(); URL.revokeObjectURL(a.href);
    };
  }
  function paintAccount() {
    const el = $('#accountBtn'); if (!el) return;
    if (!A()?.enabled) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = signedIn()
      ? `<a class="btn ghost" href="#/account" title="${esc(A().user.email)}"><i class="ti ti-user-circle"></i><span class="acct-name">${esc(A().displayName())}</span></a>`
      : `<a class="btn primary" href="#/login"><i class="ti ti-login-2"></i>Sign in</a>`;
  }

  function setupTheme() {
    const btn = $('#themeBtn');
    const isDark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const paint = () => { btn.innerHTML = `<i class="ti ti-${isDark() ? 'sun' : 'moon'}"></i>`; };
    btn.onclick = () => { const t = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} paint(); };
    paint();
  }

  async function start() {
    setupTheme();
    $('#menuBtn').onclick = () => $('#side').classList.toggle('open');
    try { await load(); } catch (e) {
      $('#view').innerHTML = `<div class="card"><h2>Could not load data</h2><p class="muted">Open this site through a web server (GitHub Pages, or <code>node tools/serve.js</code> locally), not as a file.</p><pre>${esc(e.message)}</pre></div>`;
      return;
    }
    if (A()?.enabled) {
      try { await A().init(); } catch (e) { console.warn('auth init', e); }
      await applyAccount();
      A().onChange(async (event) => {
        await applyAccount();
        $('#updated').textContent = `Updated ${fmtDate(PR.updated)}`;
        if (event === 'PASSWORD_RECOVERY') location.hash = '#/login';
        else route();
      });
      if (A().recovery) location.hash = '#/login';
    }
    $('#updated').textContent = `Updated ${fmtDate(PR.updated)}`;
    setupSearch();
    setupLangSwitch();
    // ← / → move between lessons on a topic page
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.closest('.CodeMirror, .anim')) return;
      const m = location.hash.match(/^#\/topic\/([^/]+)\/([^/?]+)/);
      const t = m && topicByKey[`${m[1]}/${m[2]}`]; if (!t) return;
      const n = neighbours(t)[e.key === 'ArrowLeft' ? 'prev' : 'next'];
      if (n) location.hash = `#/topic/${n.t.key}`;
    });
    window.addEventListener('hashchange', route);
    route();
  }
  start();
})();
