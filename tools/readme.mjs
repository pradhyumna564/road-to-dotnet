#!/usr/bin/env node
// Regenerates README.md from data/roadmap.json + data/progress.json so the GitHub page shows live progress.
// Run after every progress update:  node tools/readme.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rm = JSON.parse(readFileSync(join(root, 'data/roadmap.json'), 'utf8'));
const pr = JSON.parse(readFileSync(join(root, 'data/progress.json'), 'utf8'));
const SITE = 'https://pradhyumna564.github.io/road-to-dotnet/';
const icon = { done: '✅', doing: '🟡', todo: '⬜' };
const st = (k) => pr.topics?.[k]?.status || 'todo';
const solved = (id) => !!pr.problems?.[`lc-${id}`];
const bar = (pct) => { const n = Math.round(pct / 5); return '█'.repeat(n) + '░'.repeat(20 - n) + ` ${pct}%`; };

let allT = 0, doneT = 0, allP = 0, doneP = 0;
for (const tr of rm.tracks) for (const t of tr.topics) {
  allT++; if (st(`${tr.id}/${t.id}`) === 'done') doneT++;
  for (const p of t.problems || []) { allP++; if (solved(p[0])) doneP++; }
}
const pct = Math.round((doneT / allT) * 100);

let md = `# road-to-dotnet

My roadmap to becoming a **.NET developer** — notes, solved problems, progress tracking and spaced revision in one place.

**🌐 Live site: [${SITE.replace('https://', '').replace(/\/$/, '')}](${SITE})**

\`\`\`
Overall   ${bar(pct)}
Topics    ${doneT} / ${allT} completed
Problems  ${doneP} / ${allP} solved
Updated   ${pr.updated}
\`\`\`

## The roadmap

| # | Track | When | Topics | Progress |
|---|---|---|---|---|
${rm.tracks.map((tr, i) => {
  const d = tr.topics.filter((t) => st(`${tr.id}/${t.id}`) === 'done').length;
  return `| ${i + 1} | [${tr.title}](#${tr.title.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-')})${tr.optional ? ' *(optional)*' : ''} | ${tr.weeks} | ${tr.topics.length} | ${d}/${tr.topics.length} |`;
}).join('\n')}

Legend: ✅ completed · 🟡 in progress · ⬜ not started. Click a topic to read its notes.

`;

for (const tr of rm.tracks) {
  md += `### ${tr.title}\n\n_${tr.why}_\n\n`;
  for (const t of tr.topics) {
    const k = `${tr.id}/${t.id}`;
    const notes = existsSync(join(root, 'content', `${k}.md`));
    const probs = t.problems || [];
    const ps = probs.length ? ` — ${probs.filter((p) => solved(p[0])).length}/${probs.length} problems` : '';
    md += `- ${icon[st(k)]} ${notes ? `[${t.title}](content/${k}.md)` : t.title}${ps}\n`;
  }
  md += '\n';
}

md += `## What the site does

- **Dashboard** — overall progress, day streak, activity heatmap, what to study next.
- **Roadmap** — every topic listed from day one as *Not started*, *In progress* or *Completed*.
- **Topic pages** — concepts with examples, a "what you'll learn" checklist, interview questions, interactive visuals and the key LeetCode problems.
- **SQL playground** — runs in the browser (SQLite) on a practice company database; every SQL example has a *Try it* button.
- **C# editor** — write code with a saved draft; run it on .NET Fiddle or locally.
- **Solved problems** — each keeps its solution, a one-line key idea and a replay editor with a *Check* button.
- **Revision** — completed topics come back after 1, 3, 7, 14, 30 and 60 days.

## Repo layout

\`\`\`
content/<track>/<topic>.md     notes for each topic (concepts + examples)
solutions/<track>/<n>-<slug>   one file per solved problem
data/roadmap.json              tracks, topics, checklists, problems
data/progress.json             what's done (updated with tools/progress.mjs)
data/sql/practice.sql          practice database for the SQL playground
tools/                         local server, progress and README scripts
\`\`\`

## Run locally

\`\`\`
node tools/serve.js
\`\`\`

Then open http://localhost:5173.

## Updating progress

\`\`\`
node tools/progress.mjs start sql/joins
node tools/progress.mjs done sql/joins
node tools/progress.mjs solve 175 solutions/sql/175-combine-two-tables.sql --note "LEFT JOIN keeps every person"
node tools/readme.mjs
\`\`\`

See [CLAUDE.md](CLAUDE.md) for the full workflow.
`;

writeFileSync(join(root, 'README.md'), md);
console.log(`README.md written (${doneT}/${allT} topics, ${doneP}/${allP} problems)`);
