## What this lesson is about
Arrays and hash tables are the two structures behind most interview problems. An **array** gives you any element by index in O(1) time, but finding a *value* means scanning every element. A **hash table** (`HashSet` / `Dictionary` in C#, `HashSet` / `HashMap` in Java, `set` / `dict` in Python) answers "is this value here?" and "what's stored for this key?" in O(1) on average.

Most problems in this lesson follow one recipe. The brute force compares every pair, which is O(n²). The fix is to **remember what you've already seen** in a hash table, so each new element needs only one lookup. That turns O(n²) into O(n), at the cost of O(n) memory.

```text
nums = [3, 8, 1, 3]   "any value twice?"

brute force: compare (3,8) (3,1) (3,3)✓ …     → n²/2 pairs
hash set:    3 → add {3}
             8 → add {3,8}
             1 → add {3,8,1}
             3 → already in the set ✓          → n lookups
```

> Remember: whenever you write a nested loop that searches for a value, ask "could a hash table remember that for me?"

> **In real projects:** Caches, de-duplicating events by ID, counting page views per URL, and the indexes inside databases are all hash tables. Dictionary lookups are among the most common operations in back-end code.

## Arrays: what's fast and what isn't
An array is one block of memory, so element `i` sits at a known address. Reading or writing `a[i]` is O(1). Inserting or deleting in the middle shifts everything after it, so it's O(n). A dynamic array (`List<T>`, `ArrayList`, Python `list`) doubles its capacity when it fills up, which makes appending O(1) on average.

| Operation | Array / List | Hash set / map |
|---|---|---|
| Read by index | O(1) | — |
| Search for a value | O(n) | O(1) average |
| Append at the end | O(1) amortised | O(1) average |
| Insert / delete in the middle | O(n) | O(1) average (by key) |
| Keeps order | yes | no (insertion order in Python `dict`, `LinkedHashMap`) |

```csharp
var list = new List<int> { 4, 1, 7 };
list.Add(9);            // O(1) amortised
list.Insert(0, 2);      // O(n): shifts 4 elements
bool has = list.Contains(7);   // O(n) scan
```

```java
List<Integer> list = new ArrayList<>(List.of(4, 1, 7));
list.add(9);            // O(1) amortised
list.add(0, 2);         // O(n): shifts 4 elements
boolean has = list.contains(7);   // O(n) scan
```

```python
nums = [4, 1, 7]
nums.append(9)          # O(1) amortised
nums.insert(0, 2)       # O(n): shifts 4 elements
has = 7 in nums         # O(n) scan
```

```cpp
vector<int> list{4, 1, 7};
list.push_back(9);                  // O(1) amortised
list.insert(list.begin(), 2);       // O(n): shifts 4 elements
bool has = find(list.begin(), list.end(), 7) != list.end();   // O(n) scan
```

> Remember: `Contains` / `in` on a **list** is a hidden loop. Inside another loop it makes your code O(n²).

> **In real projects:** That hidden O(n) is a classic performance bug. `if (!processedIds.Contains(id))` on a `List` slows down as data grows; switching to a `HashSet` fixes it.

## Pattern 1 — Seen-before with a hash set
Walk the array once. For each element, check whether it's already in the set, then add it. This finds duplicates, checks membership, and tests "does every item in A appear in B".

```csharp
var seen = new HashSet<int>();
foreach (int x in nums)
{
    if (!seen.Add(x)) return true;    // Add returns false if x was already there
}
return false;
```

```java
Set<Integer> seen = new HashSet<>();
for (int x : nums) {
    if (!seen.add(x)) return true;    // add returns false if x was already there
}
return false;
```

```python
seen = set()
for x in nums:
    if x in seen:
        return True
    seen.add(x)
return False
```

```cpp
unordered_set<int> seen;
for (int x : nums) {
    if (!seen.insert(x).second) return true;   // .second is false if x was already there
}
return false;
```

> Remember: `HashSet.Add` returns a bool in C# and Java, so you check and insert in one call.

> **In real projects:** Making message handlers idempotent: keep a set of processed message IDs and skip any ID you've already handled (in production that set usually lives in Redis or a database table).

## Pattern 2 — Complement lookup with a hash map
For "find two items that combine into X", store each element as you pass it. For a new element `x`, the partner you need is `target - x`. If the map already has it, you're done. Store **value → index** when the answer needs positions.

```csharp
var indexOf = new Dictionary<int, int>();
for (int i = 0; i < nums.Length; i++)
{
    if (indexOf.TryGetValue(target - nums[i], out int j)) return new[] { j, i };
    indexOf[nums[i]] = i;
}
```

```java
Map<Integer, Integer> indexOf = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
    Integer j = indexOf.get(target - nums[i]);
    if (j != null) return new int[] { j, i };
    indexOf.put(nums[i], i);
}
```

```python
index_of = {}
for i, x in enumerate(nums):
    if target - x in index_of:
        return [index_of[target - x], i]
    index_of[x] = i
```

```cpp
unordered_map<int, int> indexOf;
for (int i = 0; i < (int)nums.size(); i++) {
    auto it = indexOf.find(target - nums[i]);
    if (it != indexOf.end()) return {it->second, i};
    indexOf[nums[i]] = i;
}
```

Check **before** inserting, so an element can't pair with itself.

> Remember: unsorted input + pair condition → hash map of complements. Sorted input → two pointers, with O(1) space.

> **In real projects:** Matching payments to invoices by amount, or finding the request that pairs with each response in a log by correlation ID.

## Pattern 3 — Counting with a hash map
Build a frequency table: value → how many times it appears. Anagrams, "most common", "first unique" and "can A be built from B" all reduce to comparing or scanning counts. When the keys are lowercase letters, an `int[26]` array is faster and simpler than a dictionary.

```csharp
var count = new Dictionary<char, int>();
foreach (char c in s) count[c] = count.GetValueOrDefault(c) + 1;

int[] letters = new int[26];           // when only 'a'..'z' can appear
foreach (char c in s) letters[c - 'a']++;
```

```java
Map<Character, Integer> count = new HashMap<>();
for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);

int[] letters = new int[26];           // when only 'a'..'z' can appear
for (char c : s.toCharArray()) letters[c - 'a']++;
```

```python
from collections import Counter
count = Counter(s)                     # Counter("banana") → {'a': 3, 'n': 2, 'b': 1}

letters = [0] * 26                     # when only 'a'..'z' can appear
for c in s:
    letters[ord(c) - ord('a')] += 1
```

```cpp
unordered_map<char, int> count;
for (char c : s) count[c]++;           // a missing key starts at 0

int letters[26] = {};                  // when only 'a'..'z' can appear
for (char c : s) letters[c - 'a']++;
```

> Remember: increment for one string and decrement for the other. If every count ends at zero, they hold the same multiset of characters.

> **In real projects:** Counting errors per endpoint in logs, tallying votes, rate limiting (requests per user per minute), and word counts for search ranking.

## Pattern 4 — Grouping by a canonical key
To group items that are "the same" in some sense, compute a **key** that's identical for every member of a group. Then use a map from key to list of items. For anagrams, the key is the sorted letters (`"eat"` → `"aet"`) or the 26 letter counts.

```csharp
var groups = new Dictionary<string, List<string>>();
foreach (string w in words)
{
    char[] k = w.ToCharArray(); Array.Sort(k);
    string key = new string(k);
    if (!groups.TryGetValue(key, out var list)) groups[key] = list = new List<string>();
    list.Add(w);
}
```

```java
Map<String, List<String>> groups = new HashMap<>();
for (String w : words) {
    char[] k = w.toCharArray(); Arrays.sort(k);
    groups.computeIfAbsent(new String(k), x -> new ArrayList<>()).add(w);
}
```

```python
from collections import defaultdict
groups = defaultdict(list)
for w in words:
    groups["".join(sorted(w))].append(w)
```

```cpp
unordered_map<string, vector<string>> groups;
for (const string& w : words) {
    string k = w; sort(k.begin(), k.end());
    groups[k].push_back(w);
}
```

> Remember: choose the key so that two items share it **if and only if** they belong in the same group. That one decision is the whole problem.

> **In real projects:** `GROUP BY` in SQL and LINQ's `GroupBy` work exactly like this, for example grouping orders by customer or log lines by error signature.

## Pattern 5 — Bucket by frequency (top K without sorting)
After counting, you often need the k most frequent items. Sorting by count costs O(n log n). Counts can't be larger than n, though, so you can drop each item into `bucket[count]` and read the buckets from the highest down. That's O(n).

```csharp
var buckets = new List<int>[nums.Length + 1];
foreach (var (value, c) in count) (buckets[c] ??= new List<int>()).Add(value);
var res = new List<int>();
for (int c = buckets.Length - 1; c > 0 && res.Count < k; c--)
    if (buckets[c] != null) res.AddRange(buckets[c]);
```

```java
List<Integer>[] buckets = new List[nums.length + 1];
for (var e : count.entrySet()) {
    if (buckets[e.getValue()] == null) buckets[e.getValue()] = new ArrayList<>();
    buckets[e.getValue()].add(e.getKey());
}
List<Integer> res = new ArrayList<>();
for (int c = buckets.length - 1; c > 0 && res.size() < k; c--)
    if (buckets[c] != null) res.addAll(buckets[c]);
```

```python
buckets = [[] for _ in range(len(nums) + 1)]
for value, c in count.items():
    buckets[c].append(value)
res = []
for c in range(len(buckets) - 1, 0, -1):
    res.extend(buckets[c])
    if len(res) >= k:
        break
```

```cpp
vector<vector<int>> buckets(nums.size() + 1);
for (auto& [value, freq] : count) buckets[freq].push_back(value);
vector<int> res;
for (int c = (int)buckets.size() - 1; c > 0 && (int)res.size() < k; c--)
    res.insert(res.end(), buckets[c].begin(), buckets[c].end());
```

> Remember: when the keys you'd sort by are small integers (at most n), bucket them instead of sorting.

> **In real projects:** "Top 10 searched products today" and trending hashtags. At scale this becomes a heap or a streaming approximate counter (Count-Min Sketch).

## Pattern 6 — Precompute from both sides
Some answers depend on everything to the left **and** everything to the right of an index. Rather than rescanning for each index (O(n²)), do one pass from the left that stores a running result, then one pass from the right. *Product of Array Except Self* is the classic example: `answer[i] = (product of everything left of i) × (product of everything right of i)`.

```csharp
int n = nums.Length; var res = new int[n];
res[0] = 1;
for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1];     // left products
int right = 1;
for (int i = n - 1; i >= 0; i--) { res[i] *= right; right *= nums[i]; }  // times right products
```

```java
int n = nums.length; int[] res = new int[n];
res[0] = 1;
for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1];     // left products
int right = 1;
for (int i = n - 1; i >= 0; i--) { res[i] *= right; right *= nums[i]; }  // times right products
```

```python
n = len(nums)
res = [1] * n
for i in range(1, n):
    res[i] = res[i - 1] * nums[i - 1]        # left products
right = 1
for i in range(n - 1, -1, -1):
    res[i] *= right                          # times right products
    right *= nums[i]
```

```cpp
int n = nums.size(); vector<int> res(n);
res[0] = 1;
for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1];     // left products
int right = 1;
for (int i = n - 1; i >= 0; i--) { res[i] *= right; right *= nums[i]; }  // times right products
```

The next lesson, **Prefix sum**, is this same idea applied to sums.

> Remember: "for each i, something about everything except i" → a left pass plus a right pass.

> **In real projects:** Running totals on a statement, and "best price before this day / after this day" in analytics queries (window functions in SQL).

## Pattern 7 — The array as its own hash table
When the values are in the range `1..n`, value `v` can be "stored" at index `v - 1`. You can then mark things in place: flip a sign, or swap each value into its home slot (cyclic placement). That gives a hash table with O(1) extra space. *First Missing Positive* needs exactly this.

```python
# put every value v in 1..n at index v - 1
for i in range(n):
    while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
        j = nums[i] - 1
        nums[i], nums[j] = nums[j], nums[i]
# now the first index i with nums[i] != i + 1 tells you i + 1 is missing
```

```cpp
// put every value v in 1..n at index v - 1
for (int i = 0; i < n; i++)
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i])
        swap(nums[i], nums[nums[i] - 1]);
// now the first index i with nums[i] != i + 1 tells you i + 1 is missing
```

```csharp
for (int i = 0; i < n; i++)
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i])
    {
        int j = nums[i] - 1;
        (nums[i], nums[j]) = (nums[j], nums[i]);
    }
```

```java
for (int i = 0; i < n; i++)
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
        int j = nums[i] - 1;
        int t = nums[i]; nums[i] = nums[j]; nums[j] = t;
    }
```

Each swap puts one value in its final place, so the total number of swaps is at most n and the whole thing is O(n), even with the inner `while`.

> Remember: values in `1..n` + "O(1) extra space" → use the indexes as the hash table.

> **In real projects:** Rare in business code, but it's the same idea as bitmaps and slot tables in memory allocators and database page maps, where a position stands for an ID.

## How hashing works (and why "O(1)" has a footnote)
A hash table computes `hash(key)`, maps it to one of many buckets, and stores the entry there. Lookups jump straight to the right bucket. When two keys land in the same bucket (a **collision**), the table compares the keys inside that bucket one by one. With a good hash function and resizing (the table grows as it fills), buckets stay tiny, so operations are O(1) **on average**. If every key collided, a lookup would degrade to O(n).

For your own types used as keys, `Equals` and `GetHashCode` (Java: `equals` and `hashCode`) must agree: equal objects must have equal hashes. C# `record`s and tuples, Java `record`s, and Python tuples get this right automatically.

```csharp
public record Point(int X, int Y);          // value equality + GetHashCode generated
var seen = new HashSet<Point> { new Point(1, 2) };
bool hit = seen.Contains(new Point(1, 2));  // true
```

```java
record Point(int x, int y) {}               // equals + hashCode generated
Set<Point> seen = new HashSet<>(Set.of(new Point(1, 2)));
boolean hit = seen.contains(new Point(1, 2));  // true
```

```python
seen = {(1, 2)}                             # tuples are hashable; lists are not
hit = (1, 2) in seen                        # True
```

```cpp
struct Point {
    int x, y;
    bool operator==(const Point& o) const { return x == o.x && y == o.y; }
};
struct PointHash {                          // C++ makes you supply the hash yourself
    size_t operator()(const Point& p) const { return hash<long long>()(((long long)p.x << 32) ^ (unsigned)p.y); }
};
unordered_set<Point, PointHash> seen{{1, 2}};
bool hit = seen.count({1, 2}) > 0;          // true
```

> Remember: mutable keys are a bug waiting to happen. If a key changes after you insert it, the table looks in the wrong bucket.

> **In real projects:** A class used as a dictionary key without `GetHashCode` falls back to reference equality, so two "equal" objects become two separate entries. That's a common source of cache misses.

## Complexity at a glance
| Technique | Time | Extra space |
|---|---|---|
| Hash set / map, one pass | O(n) | O(n) |
| Counting with `int[26]` | O(n) | O(1) |
| Grouping by sorted key (words of length k) | O(n · k log k) | O(n · k) |
| Bucket by frequency | O(n) | O(n) |
| Left pass + right pass | O(n) | O(1) besides the output |
| Index-as-hash (cyclic placement) | O(n) | O(1) |

## Common mistakes
- **Inserting before checking** in Two Sum, so an element pairs with itself (`[3]` with target 6).
- **Using a list where a set belongs**: `List.Contains` inside a loop is O(n²).
- **Forgetting that `Dictionary[key]` throws** in C# when the key is missing. Use `TryGetValue` or `GetValueOrDefault`. Java's `map.get` returns `null`, and unboxing that `null` to `int` throws.
- **Sorting when you don't need to**: that's O(n log n) where a hash table gives O(n), unless you're short on memory.
- **Assuming hash order**: `HashSet` and `HashMap` iteration order isn't guaranteed. If the output order matters, sort it or use an ordered structure.
- **Integer overflow** in products and sums: products of many values overflow 32-bit ints quickly.

> Remember: say the trade-off out loud in interviews. "A hash set gives O(n) time with O(n) space; sorting would give O(n log n) time with O(1) extra space."

## How to practise this lesson
Work through the sheet in order. 217 → 242 → 383 drill sets and counting. 1 is the complement map. 205 and 169 test whether you choose the right thing to store. 49, 347 and 238 are the grouping, bucket and two-pass patterns. 36 and 128 combine several sets cleverly, and 41 is the index-as-hash finale. For each one: try it for 15–20 minutes, open one hint at a time, and read the editorial even when you solve it, because the brute force → optimal path is what interviewers want you to talk through.

## Interview answers
**HashSet vs Dictionary?** A `HashSet<T>` stores keys only and answers "is it there?". A `Dictionary<TKey, TValue>` (`HashMap` in Java, `dict` in Python) also stores a value per key: an index, a count or a list.

**Why is a hash lookup O(1), and when isn't it?** The hash function jumps straight to a bucket that holds very few entries, because the table resizes to keep buckets small. With many collisions (a bad hash function, or deliberately crafted keys) a lookup degrades toward O(n).

**When would you sort instead of using a hash table?** When memory is tight (sorting can be in place), when you also need order (ranges, k-th smallest, neighbouring values), or when the input is already sorted and two pointers do the job in O(1) space.

**What is a bucket sort and when does it beat sorting?** If the sort keys are integers in a small range (such as frequencies, which are at most n), put each item into the bucket for its key and read the buckets in order. That's O(n + range) instead of O(n log n).
