#!/usr/bin/env node
// Updates data/progress.json so the site shows what's done. Run from the repo root.
//
//   node tools/progress.mjs start   sql/joins                  -> In progress
//   node tools/progress.mjs learned sql/joins "INNER JOIN"     -> tick one "What you'll learn" item
//   node tools/progress.mjs done    sql/joins                  -> Completed (starts the revision schedule)
//   node tools/progress.mjs revise  sql/joins                  -> record a revision today
//   node tools/progress.mjs reset   sql/joins                  -> back to Not started
//   node tools/progress.mjs solve   175 solutions/sql/175-combine-two-tables.sql --note "LEFT JOIN keeps every person"
//   node tools/progress.mjs solve   175 <file> --revisit       -> solved but flag for revision
//   node tools/progress.mjs resolve 175                        -> record a re-solve; clears the revisit flag
//   node tools/progress.mjs log     "Studied joins" --links sql/joins,lc-175
//   node tools/progress.mjs status                             -> print a summary
//   Add --date 2026-12-08 to any command to back-date it.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rmPath = join(root, 'data/roadmap.json');
const prPath = join(root, 'data/progress.json');
const rm = JSON.parse(readFileSync(rmPath, 'utf8'));
const pr = JSON.parse(readFileSync(prPath, 'utf8'));
pr.topics ||= {}; pr.problems ||= {}; pr.log ||= [];

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(`--${name}`); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, v && !v.startsWith('--') ? 2 : 1); return v && !v.startsWith('--') ? v : true; };
const pad = (n) => String(n).padStart(2, '0');
const now = new Date();
const date = flag('date') || `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const note = flag('note');
const revisit = flag('revisit');
const links = flag('links');
const [cmd, a, b] = args;

const topics = {}; const problems = {};
for (const tr of rm.tracks) for (const t of tr.topics) {
  topics[`${tr.id}/${t.id}`] = { ...t, track: tr };
  for (const [id, title] of t.problems || []) problems[id] = { title, topic: `${tr.id}/${t.id}` };
}
const die = (m) => { console.error(m); process.exit(1); };
const needTopic = (k) => { if (!topics[k]) die(`Unknown topic "${k}". Use track/topic, e.g. sql/joins. Known: ${Object.keys(topics).filter((x) => x.startsWith((k || '').split('/')[0])).join(', ')}`); return topics[k]; };
const needProblem = (n) => { const id = String(n).replace(/^lc-/, ''); if (!problems[id]) die(`Problem ${id} isn't in roadmap.json — add it to a topic first.`); return id; };
const addLog = (text, l) => pr.log.push({ date, text, ...(l ? { links: l } : {}) });

switch (cmd) {
  case 'start': {
    const t = needTopic(a);
    const s = (pr.topics[a] ||= {});
    if (s.status !== 'done') s.status = 'doing';
    s.started ||= date;
    addLog(`Started ${t.track.title}: ${t.title}`, [a]);
    break;
  }
  case 'learned': {
    const t = needTopic(a);
    if (!b) die('Say which item, e.g. learned sql/joins "INNER JOIN"');
    if (!t.learn.includes(b)) die(`"${b}" isn't in the learn list. Options:\n  ${t.learn.join('\n  ')}`);
    const s = (pr.topics[a] ||= { status: 'doing', started: date });
    if (s.status === 'todo' || !s.status) s.status = 'doing';
    s.started ||= date;
    s.learned = [...new Set([...(s.learned || []), b])];
    break;
  }
  case 'done': {
    const t = needTopic(a);
    const s = (pr.topics[a] ||= {});
    s.status = 'done'; s.started ||= date; s.completed = date; s.revisions ||= [];
    delete s.learned;
    addLog(`Completed ${t.track.title}: ${t.title}`, [a]);
    break;
  }
  case 'revise': {
    const t = needTopic(a);
    const s = pr.topics[a];
    if (!s || s.status !== 'done') die(`${a} isn't completed yet — mark it done first.`);
    (s.revisions ||= []).push(date);
    addLog(`Revised ${t.title} (revision #${s.revisions.length})`, [a]);
    break;
  }
  case 'reset': { needTopic(a); delete pr.topics[a]; break; }
  case 'solve': {
    const id = needProblem(a);
    if (b && !existsSync(join(root, b))) die(`File not found: ${b}`);
    const k = `lc-${id}`;
    const prev = pr.problems[k] || {};
    pr.problems[k] = { ...prev, status: revisit ? 'revisit' : 'solved', date: prev.date || date, ...(b ? { file: b } : {}), ...(note ? { note } : {}) };
    addLog(`Solved ${id}. ${problems[id].title}`, [k]);
    break;
  }
  case 'resolve': {
    const id = needProblem(a); const k = `lc-${id}`;
    if (!pr.problems[k]) die(`${id} isn't solved yet.`);
    (pr.problems[k].revisions ||= []).push(date);
    pr.problems[k].status = revisit ? 'revisit' : 'solved';
    addLog(`Re-solved ${id}. ${problems[id].title}`, [k]);
    break;
  }
  case 'revisit': { const id = needProblem(a); const k = `lc-${id}`; if (!pr.problems[k]) die(`${id} isn't solved yet.`); pr.problems[k].status = 'revisit'; break; }
  case 'log': { if (!a) die('log needs text'); addLog(a, typeof links === 'string' ? links.split(',') : undefined); break; }
  case 'status': {
    const all = Object.keys(topics);
    const done = all.filter((k) => pr.topics[k]?.status === 'done');
    const doing = all.filter((k) => pr.topics[k]?.status === 'doing');
    console.log(`Topics: ${done.length}/${all.length} done, ${doing.length} in progress`);
    console.log(`Problems: ${Object.keys(pr.problems).length}/${Object.keys(problems).length} solved`);
    if (doing.length) console.log('In progress:', doing.join(', '));
    process.exit(0);
  }
  default:
    console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
    process.exit(cmd ? 1 : 0);
}
pr.updated = date;
writeFileSync(prPath, JSON.stringify(pr, null, 2) + '\n');
console.log(`progress.json updated (${cmd} ${a ?? ''})`);
