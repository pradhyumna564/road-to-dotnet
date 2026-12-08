## init, add, commit, log, diff
```bash
git init                 # start a repo
git add .                # stage changes
git commit -m "Add login API"
git log --oneline        # history
git diff                 # unstaged changes
```

> **In real projects:** Small, well-described commits let you find which change broke checkout last Tuesday with `git log` and `git diff`.

## Branches, merge, rebase
A **branch** is a movable pointer to a commit. **Merge** joins two branches with a merge commit. **Rebase** replays your commits on top of another branch for a straight history.

```bash
git switch -c feature/cart
git merge main           # or: git rebase main
```

> **In real projects:** Every feature or bug fix lives on its own branch so `main` always stays deployable.

## Resolving conflicts
When both branches change the same lines, Git marks them:
```
<<<<<<< HEAD
price = 100;
=======
price = 120;
>>>>>>> feature/cart
```
Edit to the right version, delete the markers, `git add`, then `git commit` (or `git rebase --continue`).

> **In real projects:** Two developers edit the same `appsettings.json` line; resolving the conflict correctly keeps both changes working.

## Pull requests and code review
Push a branch, open a **PR**, teammates review, CI runs tests, then it's merged into `main`.

> **In real projects:** Teams require one approval and green CI before merging — the main way bugs and security issues are caught before production.

## git stash, reset, revert, cherry-pick
- `git stash` — park uncommitted work; `git stash pop` brings it back.
- `git reset --soft HEAD~1` — undo the last commit, keep the changes.
- `git revert <sha>` — new commit that undoes an old one (safe on shared branches).
- `git cherry-pick <sha>` — copy one commit onto the current branch.

> **In real projects:** A bad commit reached production: `git revert` undoes it safely, and `cherry-pick` moves a hotfix onto the release branch.

## Branching strategies: GitFlow, trunk-based
- **GitFlow**: long-lived `develop` and `main`, plus feature/release/hotfix branches.
- **Trunk-based**: short-lived branches merged into `main` daily, often behind feature flags. Most modern teams use this.

> **In real projects:** Product teams that deploy daily use trunk-based development with feature flags; teams with scheduled releases often use GitFlow.

## Interview answers
- **merge vs rebase?** Merge keeps history as it happened (with merge commits). Rebase rewrites your commits onto the new base for a linear history. Never rebase commits others already pulled.
- **reset vs revert?** Reset moves the branch pointer back (rewrites history). Revert adds a new commit that undoes changes (keeps history) — use it on shared branches.
