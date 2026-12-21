# road-to-dotnet — how to update this repo after a study session

This repo is a learner site (GitHub Pages, no build step) for a .NET developer roadmap.
The learner studies a topic with Claude, then everything covered is saved here and pushed so the site updates.

## Files
- `data/roadmap.json` — all tracks, topics, "learn" checklists, interview questions and LeetCode problems. Topic key = `track/topic`, e.g. `sql/joins`. Problems are `[number, title, E|M|H]`; the LeetCode slug comes from the title (add a 4th element to override).
- `data/progress.json` — what is done. Never hand-edit; use `tools/progress.mjs`.
- `content/<track>/<topic>.md` — the topic notes shown on the topic page.
- `solutions/<track>/<number>-<slug>.<sql|cs>` — one file per solved problem.
- `solutions/dsa/<number>-<slug>.md` — every DSA problem page (all 152 exist): problem summary, 3 hints revealed one at a time, starter + solution in C#, Java, Python and C++, explanation. The page shows an editor with C#/Java/Python/C++ tabs (Python runs in the browser via Pyodide; the others copy the code and open LeetCode / an online compiler).
- Code languages: the site supports **C#, Java, Python and C++** (C++ was added back on request, Dec 2026). The topbar switch (stored in localStorage `codeLang`) picks the language everywhere. In notes, put consecutive ```csharp / ```java / ```python / ```cpp blocks for the same snippet back to back and they become one tabbed block. DSA notes and DSA problem pages do this (C#, Java, Python, C++); the C#/.NET/ASP.NET tracks stay C#-only.
- Core Java track (`content/java/`, added Dec 2026 for B.Tech-level learners): Java-only code. Every example is a complete runnable program (`public class Main`) followed by `**Output**` and a ```text block with its exact output, so learners can copy-run it. Before committing, compile and run each program and compare the output; programs needing a newer JDK start with a `// Requires Java 21` comment.
- Design / System Design lessons (Dec 2026): each pattern or mechanism section has ONE code example, `### The code: classes + a `Main` that calls them`: a complete program in C#, Java and C++ (no Python, no separate snippets) with a `Main` that plays the caller, then `**Output**` and its exact output. Short one-language illustrations (a DI line, an anti-pattern, SQL/Lua/JSON) are fine. Compile and run all three before committing (g++ is installed via winget: WinLibs).
- `data/sql/practice.sql` — the practice database loaded in every SQL topic's playground (SQLite).
- `assets/visuals.js` — interactive visuals, attached to a topic with `"visual": "<name>"` in roadmap.json.
- `assets/anim/` — step-by-step animations (play/pause/step/scrub, editable input, highlighted code line). `engine.js` is the player; `dsa.js`, `sql.js`, `misc.js` register one or more per topic with `Anim.register('track/topic', { title, about, code, lang, input, parse, options, run })` (`about` = one sentence saying what problem or idea it shows; it is displayed above the animation). `run()` executes the real algorithm and returns frames; items keep their `id` between frames so they glide. A topic shows a "See it in action" card automatically when it has one, placed after the first section of the notes.
- When you change anything in `assets/`, bump the `?v=N` query on the asset tags in `index.html` so browsers fetch the new files.

## After a session
1. Notes: write or extend `content/<track>/<topic>.md`. Style: one `##` section per concept → 1–3 sentence plain-English note → one example (```sql / ```csharp) → a "> Remember:" one-liner → a "> **In real projects:** …" line saying where this is used in real apps (shown as a green callout). Call out SQL Server vs SQLite differences. End with an "Interview answers" section answering the topic's `qa` questions briefly.
2. Each solved problem → its own file in `solutions/`:
   - SQL: header comments (`-- title:`, `-- note:` one-line key idea), then `-- @setup` (CREATE TABLE + INSERT so the browser playground can run it), `-- @solution`, optional `-- @explain` (comment lines, markdown).
   - C#: `// title:`, `// note:`, `// @starter` (method signature only), `// @solution`, optional `// @explain`.
   - DSA (`.md`), full format (see `solutions/dsa/15-3sum.md`; Two Pointers is the reference lesson):
     `# <num>. <title>`, `note: <key idea>`, `tags: A, B`, then `## Problem` (full statement in your own words), `## Examples` (**Example N** + ```text Input/Output block + one-line explanation), `## Constraints` (bullets), optional `## Follow-up`,
     `## Hint 1..3` (nudge → nearly the approach; never the answer), `## Starter` (csharp/java/python, empty `class Solution`),
     `## Tests` (lines like ``- `Solution().f(args)` => `expected` `` — Python, compared with `==`; helpers `in_place(f, a)`, `first_k(f, a)`, `build_list`, `build_tree`, `to_list(head)`, `node_at(head, i)`, `build_cycle(vals, pos)`, `Node` (val/next/random/neighbors), `build_random([[val, randIdx]...])`, `dump_random(head)`, `tree_to_list(root)` (level order, trailing Nones trimmed), `find_node(root, val)`; wrap with `sorted(...)` when order doesn't matter),
     `## Understanding` (what the problem is really asking, traps), `## Approach 1: <name>` … `## Approach N: <name>` (brute force → optimal; each with `### Intuition`, `### Algorithm`, code in csharp/java/python, `### Dry run` table on the optimal one, `### Complexity`), `## Explain` (summary: which approach to give, follow-ups).
     The last approach's code is treated as the solution. Old short files (`## Problem` + `## Solution` + `## Explain`) still render, with a note that examples are on LeetCode.
     Check before committing: compile every approach (C# + Java) and run every approach's Python against `## Tests` in the browser (Pyodide).
   - Lessons (`content/dsa/<topic>.md`): ~1,500–2,500 words. What it is + intuition, when to use it (signals table), one `##` per variant with a template in all 3 languages, why it works, complexity table, common mistakes, comparison with neighbouring patterns, how to practise the sheet, interview answers. Each `##` becomes an "On this page" link. 10–15 problems per lesson in roadmap.json, ordered easy → hard, each problem in only one lesson.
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
