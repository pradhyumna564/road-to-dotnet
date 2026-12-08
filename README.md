# dotnet-path

My roadmap to becoming a .NET developer — and a site to learn, track progress and revise.

**Tracks:** Developer foundations · C# · DSA in C# · SQL Server · .NET & ASP.NET Core · Frontend (optional) · System design · Azure · Interview readiness

## What the site does
- **Dashboard** — overall progress, streak, activity heatmap, what to do next.
- **Roadmap** — every topic is listed from day one as *Not started*, *In progress* or *Completed*.
- **Topic pages** — short notes with examples, a "what you'll learn" checklist, interview questions, interactive visuals and the key LeetCode problems.
- **Playgrounds** — SQL runs right in the browser (SQLite) with a practice database; C# opens in an editor you can send to .NET Fiddle.
- **Problems** — every solved problem keeps its solution, a one-line key idea and a replay editor with a Check button.
- **Revision** — completed topics come back on a 1 → 3 → 7 → 14 → 30 → 60 day schedule.

## Run locally
```
node tools/serve.js
```
Then open http://localhost:5173.

## Updating progress
See [CLAUDE.md](CLAUDE.md). Short version:
```
node tools/progress.mjs done sql/joins
node tools/progress.mjs solve 175 solutions/sql/175-combine-two-tables.sql --note "LEFT JOIN keeps every person"
```
