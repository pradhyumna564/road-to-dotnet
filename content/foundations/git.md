## init, add, commit, log, diff
```bash
git init                 # start a repo
git add .                # stage changes
git commit -m "Add login API"
git log --oneline        # history
git diff                 # unstaged changes
```

## Branches, merge, rebase
A **branch** is a movable pointer to a commit. **Merge** joins two branches with a merge commit. **Rebase** replays your commits on top of another branch for a straight history.

```bash
git switch -c feature/cart
git merge main           # or: git rebase main
```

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

## Pull requests and code review
Push a branch, open a **PR**, teammates review, CI runs tests, then it's merged into `main`.

## git stash, reset, revert, cherry-pick
- `git stash` — park uncommitted work; `git stash pop` brings it back.
- `git reset --soft HEAD~1` — undo the last commit, keep the changes.
- `git revert <sha>` — new commit that undoes an old one (safe on shared branches).
- `git cherry-pick <sha>` — copy one commit onto the current branch.

## Branching strategies: GitFlow, trunk-based
- **GitFlow**: long-lived `develop` and `main`, plus feature/release/hotfix branches.
- **Trunk-based**: short-lived branches merged into `main` daily, often behind feature flags. Most modern teams use this.

## Interview answers
- **merge vs rebase?** Merge keeps history as it happened (with merge commits). Rebase rewrites your commits onto the new base for a linear history. Never rebase commits others already pulled.
- **reset vs revert?** Reset moves the branch pointer back (rewrites history). Revert adds a new commit that undoes changes (keeps history) — use it on shared branches.
