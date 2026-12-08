# road-to-dotnet — how to update this repo after a study session

This repo is a learner site (GitHub Pages, no build step) for a .NET developer roadmap.
The learner studies a topic with Claude, then everything covered is saved here and pushed so the site updates.

## Files
- `data/roadmap.json` — all tracks, topics, "learn" checklists, interview questions and LeetCode problems. Topic key = `track/topic`, e.g. `sql/joins`. Problems are `[number, title, E|M|H]`; the LeetCode slug comes from the title (add a 4th element to override).
- `data/progress.json` — what is done. Never hand-edit; use `tools/progress.mjs`.
- `content/<track>/<topic>.md` — the topic notes shown on the topic page.
- `solutions/<track>/<number>-<slug>.<sql|cs>` — one file per solved problem.
- `data/sql/practice.sql` — the practice database loaded in every SQL topic's playground (SQLite).
- `assets/visuals.js` — interactive visuals, attached to a topic with `"visual": "<name>"` in roadmap.json.

## After a session
1. Notes: write or extend `content/<track>/<topic>.md`. Style: one `##` section per concept → 1–3 sentence plain-English note → one example (```sql / ```csharp) → a "> Remember:" one-liner. Call out SQL Server vs SQLite differences. End with an "Interview answers" section answering the topic's `qa` questions briefly.
2. Each solved problem → its own file in `solutions/`:
   - SQL: header comments (`-- title:`, `-- note:` one-line key idea), then `-- @setup` (CREATE TABLE + INSERT so the browser playground can run it), `-- @solution`, optional `-- @explain` (comment lines, markdown).
   - C#: `// title:`, `// note:`, `// @starter` (method signature only), `// @solution`, optional `// @explain`.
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
