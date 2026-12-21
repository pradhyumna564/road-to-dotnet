## What is backtracking?
**Backtracking** builds a solution one decision at a time. At each step you try a choice, recurse to make the remaining decisions, and then **undo** the choice so you can try the next one. It's a depth-first walk over a **decision tree**, where each path from the root to a leaf is one candidate answer.

It's the tool for "generate **all** …" or "find **any** valid …" problems: all subsets, all permutations, all ways to split a string, a placement that satisfies some rules. The output itself is usually exponential in size, so the goal is not a polynomial algorithm but **no wasted work**: never build the same answer twice, and abandon a partial answer as soon as it can't succeed (**pruning**).

```text
subsets of [1,2,3] as a decision tree (include? / skip?)
                    []
           +1 /          \ skip
          [1]              []
       /      \          /    \
   [1,2]      [1]     [2]      []
   /  \      /  \     / \     /  \
[1,2,3][1,2][1,3][1][2,3][2] [3]  []
```

> Remember: **choose → explore → unchoose**. If you add to a path before recursing, remove it right after.

> **In real projects:** Sudoku and puzzle solvers, constraint solvers for timetables and seating plans, regex engines (trying alternatives), route and test-case generators, and permission-combination checks all backtrack.

## The template
Almost every backtracking solution fits this shape:

```csharp
void Backtrack(State path, Choices remaining)
{
    if (IsComplete(path)) { results.Add(Copy(path)); return; }
    foreach (var choice in remaining)
    {
        if (!IsValid(path, choice)) continue;     // prune
        Apply(path, choice);                       // choose
        Backtrack(path, Next(remaining, choice));  // explore
        Undo(path, choice);                        // unchoose
    }
}
```

```java
void backtrack(State path, Choices remaining) {
    if (isComplete(path)) { results.add(copy(path)); return; }
    for (Choice choice : remaining) {
        if (!isValid(path, choice)) continue;      // prune
        apply(path, choice);                       // choose
        backtrack(path, next(remaining, choice));  // explore
        undo(path, choice);                        // unchoose
    }
}
```

```python
def backtrack(path, remaining):
    if is_complete(path):
        results.append(list(path))             # store a COPY
        return
    for choice in remaining:
        if not is_valid(path, choice):         # prune
            continue
        path.append(choice)                    # choose
        backtrack(path, next_choices(remaining, choice))   # explore
        path.pop()                             # unchoose
```

```cpp
void backtrack(State& path, Choices& remaining) {
    if (isComplete(path)) { results.push_back(path); return; }   // push_back copies
    for (auto& choice : remaining) {
        if (!isValid(path, choice)) continue;      // prune
        apply(path, choice);                       // choose
        backtrack(path, next(remaining, choice));  // explore
        undo(path, choice);                        // unchoose
    }
}
```

Three decisions define each problem: **what a choice is**, **when the path is complete**, and **what makes a choice invalid**.

> Remember: when you save a result, save a **copy** (`new List<int>(path)`, `list(path)`). The path keeps changing after you save it.

## When is it backtracking?
| Signal | Variant |
|---|---|
| "All subsets / power set" | Include-or-skip, or a start index |
| "All combinations of size k / summing to target" | Start index (reuse allowed → stay on `i`, not `i + 1`) |
| "All permutations / orderings" | `used[]` array |
| Input has duplicates, but no duplicate answers | Sort + skip equal siblings |
| "All ways to split / partition a string" | Choose the next cut position |
| "Place items so no two conflict" (queens, Sudoku) | Row by row with conflict sets |
| "Does a path spell this word in the grid?" | DFS on cells, marking visited |
| Only a **count** or a **best** value is asked | Often DP instead (DP lessons) |

## Pattern 1 — Subsets and combinations (start index)
To avoid producing `[1,2]` and `[2,1]` as different answers, only pick elements **after** the last one you picked: pass a `start` index. Every node of the recursion is a valid subset; for combinations you only record paths of the right size or sum.

```csharp
void Subsets(int[] nums, int start, List<int> path, List<IList<int>> res)
{
    res.Add(new List<int>(path));                  // every path is a subset
    for (int i = start; i < nums.Length; i++)
    {
        path.Add(nums[i]);
        Subsets(nums, i + 1, path, res);           // i + 1: each element once
        path.RemoveAt(path.Count - 1);
    }
}
```

```java
void subsets(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));                // every path is a subset
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);
        subsets(nums, i + 1, path, res);           // i + 1: each element once
        path.remove(path.size() - 1);
    }
}
```

```python
def subsets(nums, start, path, res):
    res.append(list(path))                         # every path is a subset
    for i in range(start, len(nums)):
        path.append(nums[i])
        subsets(nums, i + 1, path, res)            # i + 1: each element once
        path.pop()
```

```cpp
void subsets(const vector<int>& nums, int start, vector<int>& path, vector<vector<int>>& res) {
    res.push_back(path);                           // every path is a subset (copied)
    for (int i = start; i < (int)nums.size(); i++) {
        path.push_back(nums[i]);
        subsets(nums, i + 1, path, res);           // i + 1: each element once
        path.pop_back();
    }
}
```

Variants: recurse with `i` instead of `i + 1` when an element may be **reused** (*Combination Sum*); stop early when the remaining sum goes negative (pruning, which works best on sorted input).

> Remember: **start index** = order doesn't matter (combinations). **used[]** = order matters (permutations).

> **In real projects:** Generating every combination of feature flags or test parameters (combinatorial testing), and choosing bundles of products that hit a price target.

Practise with: *Subsets*, *Combinations*, *Combination Sum*.

## Pattern 2 — Permutations (used array)
In a permutation every element appears once, and order matters. At each position, try every element not used yet.

```csharp
void Permute(int[] nums, bool[] used, List<int> path, List<IList<int>> res)
{
    if (path.Count == nums.Length) { res.Add(new List<int>(path)); return; }
    for (int i = 0; i < nums.Length; i++)
    {
        if (used[i]) continue;
        used[i] = true; path.Add(nums[i]);
        Permute(nums, used, path, res);
        used[i] = false; path.RemoveAt(path.Count - 1);
    }
}
```

```java
void permute(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
    if (path.size() == nums.length) { res.add(new ArrayList<>(path)); return; }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true; path.add(nums[i]);
        permute(nums, used, path, res);
        used[i] = false; path.remove(path.size() - 1);
    }
}
```

```python
def permute(nums, used, path, res):
    if len(path) == len(nums):
        res.append(list(path))
        return
    for i in range(len(nums)):
        if used[i]:
            continue
        used[i] = True; path.append(nums[i])
        permute(nums, used, path, res)
        used[i] = False; path.pop()
```

```cpp
void permute(const vector<int>& nums, vector<bool>& used, vector<int>& path, vector<vector<int>>& res) {
    if (path.size() == nums.size()) { res.push_back(path); return; }
    for (int i = 0; i < (int)nums.size(); i++) {
        if (used[i]) continue;
        used[i] = true; path.push_back(nums[i]);
        permute(nums, used, path, res);
        used[i] = false; path.pop_back();
    }
}
```

> Remember: n elements have n! permutations. n = 10 is already 3.6 million, so these problems keep n small.

Practise with: *Permutations*, *Letter Combinations of a Phone Number* (one choice per digit).

## Pattern 3 — Duplicates: sort, then skip equal siblings
If the input contains duplicates (`[1,2,2]`), the plain template produces duplicate answers. **Sort** the input, and in the loop skip an element equal to the previous one **at the same level**: `if (i > start && nums[i] == nums[i-1]) continue;`. The first copy at each level is still explored, so answers that use both copies are still generated (through different levels), but the same answer is never started twice.

> Remember: `i > start` (not `i > 0`) is the key. It skips duplicates among **siblings**, not along a path.

Practise with: *Subsets II*, *Combination Sum II*.

## Pattern 4 — Constraint search: strings, grids and boards
Here a choice must satisfy rules, and good pruning is the whole game:
- **Generate Parentheses:** add `(` only while fewer than n are open, and add `)` only while it closes something.
- **Palindrome Partitioning:** choose the next cut only if the piece is a palindrome.
- **Word Search:** move to a neighbouring cell only if it matches the next letter and isn't already on the path. Mark it, recurse, then unmark it.
- **N-Queens:** place one queen per row; skip columns and diagonals already attacked (keep them in sets, with `r − c` and `r + c` identifying diagonals).

```csharp
// N-Queens core: one queen per row, O(1) conflict checks
void Place(int r)
{
    if (r == n) { Record(); return; }
    for (int c = 0; c < n; c++)
    {
        if (cols.Contains(c) || diag.Contains(r - c) || anti.Contains(r + c)) continue;
        cols.Add(c); diag.Add(r - c); anti.Add(r + c); queenAt[r] = c;
        Place(r + 1);
        cols.Remove(c); diag.Remove(r - c); anti.Remove(r + c);
    }
}
```

```java
// N-Queens core: one queen per row, O(1) conflict checks
void place(int r) {
    if (r == n) { record(); return; }
    for (int c = 0; c < n; c++) {
        if (cols.contains(c) || diag.contains(r - c) || anti.contains(r + c)) continue;
        cols.add(c); diag.add(r - c); anti.add(r + c); queenAt[r] = c;
        place(r + 1);
        cols.remove(c); diag.remove(r - c); anti.remove(r + c);
    }
}
```

```python
# N-Queens core: one queen per row, O(1) conflict checks
def place(r):
    if r == n:
        record()
        return
    for c in range(n):
        if c in cols or r - c in diag or r + c in anti:
            continue
        cols.add(c); diag.add(r - c); anti.add(r + c); queen_at[r] = c
        place(r + 1)
        cols.remove(c); diag.remove(r - c); anti.remove(r + c)
```

```cpp
// N-Queens core: one queen per row, O(1) conflict checks
void place(int r) {
    if (r == n) { record(); return; }
    for (int c = 0; c < n; c++) {
        if (cols.count(c) || diag.count(r - c) || anti.count(r + c)) continue;
        cols.insert(c); diag.insert(r - c); anti.insert(r + c); queenAt[r] = c;
        place(r + 1);
        cols.erase(c); diag.erase(r - c); anti.erase(r + c);
    }
}
```

> Remember: prune **before** recursing. A check at the leaf still explores the whole exponential tree.

> **In real projects:** Timetabling (no teacher in two rooms at once), Sudoku solvers, and package-version resolvers (finding versions that satisfy every constraint) are constraint searches with backtracking.

Practise with: *Generate Parentheses*, *Word Search*, *Palindrome Partitioning*, *N-Queens*.

## Complexity at a glance
| Problem shape | Number of answers | Typical time |
|---|---|---|
| Subsets of n | 2ⁿ | O(n · 2ⁿ) |
| Combinations C(n, k) | n! / (k!(n−k)!) | O(k · C(n, k)) |
| Permutations of n | n! | O(n · n!) |
| Grid word search (L letters) | — | O(cells · 3^L) |
| N-Queens | — | below n!, thanks to pruning |

The extra factor (n, k, …) is the cost of copying each answer. Space is O(depth) for the recursion, plus the output.

## Common mistakes
- **Saving the path itself instead of a copy**, so every saved answer ends up empty or identical.
- **Forgetting to undo** a choice (path, `used[]`, grid mark), which corrupts sibling branches.
- **`i + 1` vs `i`:** using the wrong one when reuse is or isn't allowed.
- **Duplicate skipping with `i > 0`** instead of `i > start`, which loses valid answers like `[2,2]`.
- **Pruning too late**, at the leaf instead of before the recursive call.
- **Building strings with `+=` in a loop** in C#/Java; use a `StringBuilder` or `char[]` and undo by length.

## Backtracking vs neighbouring techniques
| | Backtracking | Dynamic programming | Greedy |
|---|---|---|---|
| Asked for | All answers, or any valid one | A count or an optimum | An optimum, when local choices are safe |
| Explores | Every branch (minus pruned) | Each subproblem once | One path |
| Cost | Exponential | Polynomial (usually) | Usually O(n log n) |

If a backtracking problem asks only "how many ways" and the same sub-states repeat, add memoization and it becomes DP.

## How to practise this lesson
For each problem, write down the three decisions (choice, completion, pruning) before coding, and draw the first two levels of the decision tree. Do *Subsets*, *Combinations* and *Permutations* until the template is automatic; then the duplicate-skipping pair; then the constraint searches. Check every solution on the smallest inputs (an empty set, a single element) and on inputs with duplicates.

## Interview answers
**What is backtracking, and how does it differ from plain recursion or DFS?**
Backtracking is DFS over a tree of partial solutions: make a choice, recurse, then undo it and try the next. It differs from plain recursion in that it explores alternatives and **restores state** between them, and from graph DFS in that the "graph" is implicit, generated by the choices. Pruning invalid partial solutions early is what makes it practical.

**How do you avoid duplicate results when the input has duplicates?**
Sort the input, and in the loop over choices skip an element equal to the previous one at the same recursion level (`i > start && nums[i] == nums[i−1]`). Equal values then lead the branch only once per level, so the same combination can't be started twice. For permutations, skip a duplicate unless its previous copy is already used.

**How many subsets, combinations and permutations are there — what's the complexity?**
A set of n elements has 2ⁿ subsets, C(n, k) combinations of size k, and n! permutations. Generating them takes at least the output size times the cost of copying each answer: O(n · 2ⁿ) for subsets and O(n · n!) for permutations. That's why these problems have small constraints (n ≤ 10–20).

**How does pruning help, and give an example?**
Pruning abandons a partial solution as soon as it can't lead to a valid answer, cutting off its entire subtree. In *Combination Sum*, sort the candidates and stop the loop once a candidate exceeds the remaining target; in N-Queens, skip any column or diagonal that's already attacked instead of checking the board at the end. The worst case is still exponential, but in practice it's much faster.
