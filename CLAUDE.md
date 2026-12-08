# road-to-dotnet — how to update this repo after a study session

This repo is a learner site (GitHub Pages, no build step) for a .NET developer roadmap.
The learner studies a topic with Claude, then everything covered is saved here and pushed so the site updates.

## Files
- `data/roadmap.json` — all tracks, topics, "learn" checklists, interview questions and LeetCode problems. Topic key = `track/topic`, e.g. `sql/joins`. Problems are `[number, title, E|M|H]`; the LeetCode slug comes from the title (add a 4th element to override).
- `data/progress.json` — what is done. Never hand-edit; use `tools/progress.mjs`.
- `content/<track>/<topic>.md` — the topic notes shown on the topic page.
- `solutions/<track>/<number>-<slug>.<sql|cs>` — one file per solved problem.
- `solutions/dsa/<number>-<slug>.md` — every DSA problem page (all 152 exist): problem summary, 3 hints revealed one at a time, starter + solution in C#, Java and Python, explanation. The page shows an editor with C#/Java/Python tabs (Python runs in the browser via Pyodide; C#/Java copy the code and open LeetCode / an online compiler).
- Code languages: the site supports **C#, Java and Python only — no C++**. The topbar switch (stored in localStorage `codeLang`) picks the language everywhere. In notes, put consecutive ```csharp / ```java / ```python blocks for the same snippet back to back and they become one tabbed block. DSA and System Design notes do this; the C#/.NET/ASP.NET tracks stay C#-only.
- `data/sql/practice.sql` — the practice database loaded in every SQL topic's playground (SQLite).
- `assets/visuals.js` — interactive visuals, attached to a topic with `"visual": "<name>"` in roadmap.json.
- `assets/anim/` — step-by-step animations (play/pause/step/scrub, editable input, highlighted code line). `engine.js` is the player; `dsa.js`, `sql.js`, `misc.js` register one or more per topic with `Anim.register('track/topic', { title, code, lang, input, parse, options, run })`. `run()` executes the real algorithm and returns frames; items keep their `id` between frames so they glide. A topic shows a "Watch it step by step" card automatically when it has one.
- When you change anything in `assets/`, bump the `?v=N` query on the asset tags in `index.html` so browsers fetch the new files.

## After a session
1. Notes: write or extend `content/<track>/<topic>.md`. Style: one `##` section per concept → 1–3 sentence plain-English note → one example (```sql / ```csharp) → a "> Remember:" one-liner → a "> **In real projects:** …" line saying where this is used in real apps (shown as a green callout). Call out SQL Server vs SQLite differences. End with an "Interview answers" section answering the topic's `qa` questions briefly.
2. Each solved problem → its own file in `solutions/`:
   - SQL: header comments (`-- title:`, `-- note:` one-line key idea), then `-- @setup` (CREATE TABLE + INSERT so the browser playground can run it), `-- @solution`, optional `-- @explain` (comment lines, markdown).
   - C#: `// title:`, `// note:`, `// @starter` (method signature only), `// @solution`, optional `// @explain`.
   - DSA (`.md`): `# <num>. <title>`, `note: <key idea>`, then `## Problem`, `## Hint 1`, `## Hint 2`, `## Hint 3`, `## Starter` and `## Solution` (each with ```csharp, ```java and ```python blocks, LeetCode-style `class Solution`), `## Explain` (time/space + why). Hints go from a nudge to nearly the approach; never paste the answer into a hint.
   - Write the problem summary in your own words; don't copy LeetCode statement text.
3. Progress (run from repo root):
   - `node tools/progress.mjs start sql/joins` when a topic starts
   - `node tools/progress.mjs learned sql/joins "INNER JOIN"` for partial progress
   - `node tools/progress.mjs done sql/joins` when the topic is finished (starts the 1/3/7/14/30/60-day revision schedule)
   - `node tools/progress.mjs solve 175 solutions/sql/175-combine-two-tables.sql --note "..."` (add `--revisit` if it was hard)
   - `node tools/progress.mjs revise sql/joins` / `resolve 175` for revision sessions
   - `node tools/progress.mjs log "Studied X, solved Y"` for anything else
4. Preview: `node tools/serve.js` → http://localhost:5173
5. Regenerate the README: `node tools/readme.mjs`.
6. Commit with a message like `SQL: joins notes + 3 problems`, then push to `main`. Pages redeploys in about a minute.
