/* DSA animations. Each run() executes the real algorithm on the user's input and snapshots a frame at every step. */
(() => {
  const { rec, h, parse } = Anim;
  const R = Anim.register;
  const cx = h.cellX;

  /* ---------------- complexity ---------------- */
  R('dsa/complexity', {
    title: 'How work grows with n', lang: 'csharp',
    about: "How many steps O(1), O(log n), O(n), O(n log n) and O(n²) code take as the input grows.",
    code: `// O(1): same work for any n
int first = arr[0];

// O(log n): halve the problem each step
while (n > 1) n /= 2;

// O(n): touch every item once
foreach (var x in arr) sum += x;

// O(n log n): efficient sorting
Array.Sort(arr);

// O(n²): compare every pair
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) Compare(arr[i], arr[j]);`,
    run() {
      const F = [['O(1)', () => 1, 'i2', 2], ['O(log n)', (n) => Math.max(1, Math.ceil(Math.log2(n))), 'i0', 5], ['O(n)', (n) => n, 'i5', 8], ['O(n log n)', (n) => n * Math.max(1, Math.ceil(Math.log2(n))), 'i3', 11], ['O(n²)', (n) => n * n, 'i1', [14, 15]]];
      let n = 1, focus = -1;
      const f = rec(() => ({ w: 640, h: 290, vars: { n }, items: F.map(([lbl, fn, c], k) => {
        const ops = fn(n); const hh = Math.max(26, 220 * Math.sqrt(ops / 4096));
        return { id: `b${k}`, x: 30 + k * 122, y: 250 - hh, w: 84, h: hh, t: ops.toLocaleString(), sub: lbl, c: `${c} ${focus === k ? 'cur' : ''}` };
      }) }));
      f('Each bar shows **how many steps** the code takes for an input of size **n**. At n = 1 everything is cheap.');
      const notes = { 2: 'n = 2. Still tiny — every approach looks fine on small inputs. This is why "it works on my test" proves nothing.', 4: 'n = 4. O(n²) is already 16 steps while O(n) is 4.', 8: 'n = 8. The quadratic bar starts to run away.', 16: 'n = 16. O(n²) = 256 steps, O(n log n) = 64, O(log n) = 4.', 32: 'n = 32. Doubling n doubles O(n) but **quadruples** O(n²).', 64: 'n = 64. O(n²) needs 4,096 steps; O(log n) needs just 6. With a million rows the gap is seconds vs. hours.' };
      for (n of [2, 4, 8, 16, 32, 64]) f(notes[n]);
      const ex = ['**O(1)** — reading `arr[0]` or a dictionary lookup costs the same for any size.', '**O(log n)** — binary search: each step throws away half. 1 billion items → about 30 steps.', '**O(n)** — one pass over the data, e.g. summing or finding the max.', '**O(n log n)** — the best general-purpose sorts (`Array.Sort`, merge sort).', '**O(n²)** — nested loops over the same data. Fine for 100 items, painful for 100,000.'];
      F.forEach((x, k) => { focus = k; f(ex[k], x[3]); });
      return f.frames;
    },
  });

  /* ---------------- arrays & hashing: Two Sum ---------------- */
  R('dsa/arrays-hashing', {
    title: 'Two Sum with a hash map', lang: 'csharp',
    about: "Solves Two Sum: find two numbers that add up to the target, remembering each number you have seen in a hash map so one pass is enough.",
    code: `var seen = new Dictionary<int, int>(); // value → index
for (int i = 0; i < nums.Length; i++) {
    int need = target - nums[i];
    if (seen.TryGetValue(need, out int j))
        return new[] { j, i };
    seen[nums[i]] = i;
}
return Array.Empty<int>();`,
    input: { label: 'nums | target', value: '3,8,4,11,6 | 10', hint: 'e.g. 2,7,11,15 | 9' },
    parse: (s) => parse.numsAnd(s, { max: 10 }),
    run({ a, k }) {
      const X = 30; let i = -1, need = null, hit = null, found = null; const seen = new Map();
      const f = rec(() => ({ w: 600, h: 270, vars: { i: i < 0 ? '–' : i, need: need ?? '–', 'map size': seen.size }, items: [
        h.text('tg', X, 4, `target = ${k}`, 160),
        ...(need !== null ? [h.text('need', 300, 4, `need = ${k} − ${a[i]} = ${need}`, 280)] : []),
        ...h.arr('n', a, X, 36, { cls: (j) => found?.includes(j) ? 'ok' : j === i ? 'cur' : j < i ? 'vis' : '' }),
        ...(i >= 0 ? [h.ptr('pi', 'i', X, i, 100)] : []),
        h.panel('mp', 20, 140, 560, 110, 'seen  (value → index)'),
        ...[...seen].map(([v, j], q) => ({ id: `m${v}`, x: 34 + q * 90, y: 180, w: 80, h: 42, t: `${v} → ${j}`, c: hit === v ? 'ok' : 'i0', from: { x: cx(X, j), y: 36 } })),
      ] }));
      f(`Find two numbers that add up to **${k}**. Brute force checks every pair (O(n²)). Instead we walk once and remember what we've seen.`, 1);
      for (i = 0; i < a.length; i++) {
        need = null; f(`i = ${i}: look at **${a[i]}**.`, 2);
        need = k - a[i]; f(`To reach ${k} we need **${need}**. Is ${need} already in the map? (O(1) lookup)`, [3, 4]);
        if (seen.has(need)) { hit = need; found = [seen.get(need), i]; f(`**Yes!** ${need} was at index ${seen.get(need)}. Answer: **[${found}]**. One pass, O(n) time, O(n) extra space.`, 5); return f.frames; }
        seen.set(a[i], i); f(`No ${need} yet. Store **${a[i]} → ${i}** so a later number can find it.`, 6);
      }
      i = a.length; need = null; f('Walked the whole array: no pair adds up to the target.', 8);
      return f.frames;
    },
  });

  /* ---------------- prefix sum ---------------- */
  R('dsa/prefix-sum', {
    title: 'Prefix sums and range queries', lang: 'csharp',
    about: "Builds a prefix-sum array, then answers \"sum of nums[l..r]\" with one subtraction instead of a loop.",
    code: `int[] p = new int[nums.Length + 1];
for (int i = 0; i < nums.Length; i++)
    p[i + 1] = p[i] + nums[i];

// sum of nums[l..r] in O(1)
int Sum(int l, int r) => p[r + 1] - p[l];`,
    input: { label: 'nums | l,r', value: '3,1,4,1,5,9,2 | 2,5', hint: 'e.g. 3,1,4,1,5 | 1,3' },
    parse(s) {
      const [l, r] = s.split('|'); const a = parse.nums(l, { max: 10 });
      const q = (r || '').split(',').map(Number);
      if (q.length !== 2 || q.some((x) => !Number.isInteger(x)) || q[0] < 0 || q[1] >= a.length || q[0] > q[1]) throw new Error(`After | give a range l,r with 0 ≤ l ≤ r ≤ ${a.length - 1}`);
      return { a, l: q[0], r: q[1] };
    },
    run({ a, l, r }) {
      const X = 60, p = [0]; let i = -1, q = false;
      const f = rec(() => ({ w: X + (a.length + 1) * 50 + 20, h: 210, vars: { i: i < 0 ? '–' : i }, items: [
        h.text('ln', 0, 45, 'nums', 50), h.text('lp', 0, 135, 'p', 50),
        ...h.arr('n', a, X + 50, 36, { cls: (j) => q && j >= l && j <= r ? 'win' : j === i ? 'cur' : '' }),
        ...h.arr('p', a.concat(0).map((_, j) => j < p.length ? p[j] : ''), X, 126, { cls: (j) => j >= p.length ? 'ghost' : q ? (j === r + 1 ? 'ok' : j === l ? 'bad' : 'dim') : (j === i + 1 ? 'hl' : '') }),
      ], edges: i >= 0 && !q ? [{ a: `p${i}`, b: `p${i + 1}`, c: 'hl' }, { a: `n${i}`, b: `p${i + 1}`, c: 'hl' }] : q ? [{ a: `p${r + 1}`, b: `p${l}`, c: 'bad', bend: 40, label: 'minus' }] : [] }));
      f('**p[i]** will hold the sum of the first i numbers. p[0] = 0 (sum of nothing).', 1);
      for (i = 0; i < a.length; i++) { p.push(p[i] + a[i]); f(`p[${i + 1}] = p[${i}] + nums[${i}] = ${p[i]} + ${a[i]} = **${p[i + 1]}**`, [2, 3]); }
      i = -1; q = true;
      f(`Now any range sum is one subtraction. Sum of nums[${l}..${r}] = p[${r + 1}] − p[${l}] = ${p[r + 1]} − ${p[l]} = **${p[r + 1] - p[l]}**`, 6);
      return f.frames;
    },
  });

  /* ---------------- two pointers ---------------- */
  R('dsa/two-pointers', {
    title: 'Two Sum II (sorted array)', lang: 'csharp',
    about: "Solves Two Sum II: in a sorted array, move a left and a right pointer towards each other until the pair hits the target.",
    code: `int l = 0, r = nums.Length - 1;
while (l < r) {
    int sum = nums[l] + nums[r];
    if (sum == target) return new[] { l, r };
    if (sum < target) l++;   // need bigger → move left up
    else r--;                // need smaller → move right down
}
return Array.Empty<int>();`,
    input: { label: 'sorted nums | target', value: '1,3,4,6,8,11,14 | 14', hint: 'e.g. 2,7,11,15 | 9' },
    parse: (s) => parse.numsAnd(s, { min: 2, max: 12 }),
    run({ a: raw, k }) {
      const a = [...raw].sort((x, y) => x - y); const X = 30; let l = 0, r = a.length - 1, done = false, sum = null;
      const f = rec(() => ({ w: Math.max(420, X + a.length * 50 + 20), h: 190, vars: { l, r, sum: sum ?? '–', target: k }, items: [
        ...h.arr('n', a, X, 30, { cls: (j) => done && (j === l || j === r) ? 'ok' : j === l || j === r ? 'cur' : (j < l || j > r) ? 'dim' : '' }),
        h.ptr('pl', 'L', X, l, 96, 'hl'), h.ptr('pr', 'R', X, r, 122, 'cur'),
        ...(sum !== null ? [h.text('s', X, 160, `${a[l]} + ${a[r]} = ${sum} ${sum === k ? '= target ✓' : sum < k ? '< target' : '> target'}`, 360)] : []),
      ] }));
      f(`${raw.join() !== a.join() ? 'Sorted the input first. ' : ''}Because the array is sorted, start one pointer at each end.`, 1);
      while (l < r) {
        sum = a[l] + a[r]; f(`sum = ${a[l]} + ${a[r]} = **${sum}**`, 3);
        if (sum === k) { done = true; f(`Found it: indexes **[${l}, ${r}]**. O(n) time, O(1) space — no hash map needed.`, 4); return f.frames; }
        if (sum < k) { l++; f(`${sum} is too small. Anything paired with ${a[l - 1]} would be smaller still, so drop it: **L++**`, 5); } else { r--; f(`${sum} is too big. ${a[r + 1]} can't be in the answer, so **R--**`, 6); }
        sum = null;
      }
      f('Pointers met: no pair adds up to the target.', 8);
      return f.frames;
    },
  });

  /* ---------------- sliding window ---------------- */
  R('dsa/sliding-window', {
    title: 'Longest substring without repeats', lang: 'csharp',
    about: "Solves Longest Substring Without Repeating Characters: the window grows to the right and its left edge jumps past a repeated letter.",
    code: `var seen = new HashSet<char>();
int left = 0, best = 0;
for (int right = 0; right < s.Length; right++) {
    while (seen.Contains(s[right]))
        seen.Remove(s[left++]);     // shrink from the left
    seen.Add(s[right]);             // grow on the right
    best = Math.Max(best, right - left + 1);
}
return best;`,
    input: { label: 's', value: 'abcabcbb', hint: 'up to 12 characters' },
    parse: (s) => parse.word(s, 12),
    run(s) {
      const X = 30, ch = [...s]; let L = 0, Rr = -1, best = 0, bestAt = [0, -1]; const set = new Set();
      const f = rec(() => ({ w: Math.max(480, X + ch.length * 50 + 20), h: 250, vars: { left: L, right: Rr < 0 ? '–' : Rr, best }, items: [
        ...h.arr('c', ch, X, 30, { cls: (j) => j === Rr && set.has(ch[j]) === false ? 'cur' : j >= L && j <= Rr ? 'win' : (j >= bestAt[0] && j <= bestAt[1]) ? 'vis' : '' }),
        h.ptr('pl', 'left', X, L, 96, 'hl'), ...(Rr >= 0 ? [h.ptr('pr', 'right', X, Rr, 122, 'cur')] : []),
        h.panel('sp', 20, 160, Math.max(440, X + ch.length * 50), 72, 'window set'),
        ...[...set].map((c, q) => ({ id: `s${c}`, x: 34 + q * 48, y: 188, w: 40, h: 36, t: c, c: 'i0', from: { x: cx(X, ch.lastIndexOf(c, Math.max(Rr, 0))), y: 30 } })),
      ] }));
      f('Keep a **window** [left..right] with no repeated characters. Grow it on the right; when a repeat appears, shrink from the left.', [1, 2]);
      for (Rr = 0; Rr < ch.length; Rr++) {
        f(`right = ${Rr}: try to add **'${ch[Rr]}'**`, 3);
        while (set.has(ch[Rr])) { set.delete(ch[L]); L++; f(`'${ch[Rr]}' is already in the window → remove '${ch[L - 1]}' and move left to ${L}`, [4, 5]); }
        set.add(ch[Rr]);
        if (Rr - L + 1 > best) { best = Rr - L + 1; bestAt = [L, Rr]; }
        f(`Window "${ch.slice(L, Rr + 1).join('')}" has length ${Rr - L + 1}. best = **${best}**`, [6, 7]);
      }
      Rr = ch.length - 1;
      f(`Done. Longest run without repeats is **${best}** ("${ch.slice(bestAt[0], bestAt[1] + 1).join('')}"). Each character enters and leaves the window once → O(n).`, 9);
      return f.frames;
    },
  });

  /* ---------------- stack: valid parentheses ---------------- */
  R('dsa/stack', {
    title: 'Valid parentheses', lang: 'csharp',
    about: "Solves Valid Parentheses: openers go on a stack, and each closer must match the bracket on top.",
    code: `var stack = new Stack<char>();
foreach (char c in s) {
    if (c is '(' or '[' or '{') { stack.Push(c); continue; }
    if (stack.Count == 0) return false;     // closer with no opener
    char open = stack.Pop();
    if (!Matches(open, c)) return false;    // wrong kind
}
return stack.Count == 0;                    // leftovers = unclosed`,
    input: { label: 's', value: '{[()()]}', hint: 'only ()[]{} , up to 10' },
    parse(s) { const w = s.trim(); if (!/^[()[\]{}]{1,10}$/.test(w)) throw new Error('Use only ( ) [ ] { } — up to 10 characters.'); return w; },
    run(s) {
      const ch = [...s], X = 30, pair = { ')': '(', ']': '[', '}': '{' };
      let depth = 0, mx = 0; for (const c of ch) { depth += pair[c] ? -1 : 1; mx = Math.max(mx, depth); }
      const H = 130 + Math.max(3, mx) * 40 + 20, base = H - 56;
      let i = -1, st = [], pop = null, res = null;
      const f = rec(() => ({ w: Math.max(460, X + ch.length * 50 + 20), h: H, vars: { i: i < 0 ? '–' : i, 'stack size': st.length }, items: [
        ...h.arr('c', ch, X, 26, { cls: (j) => j === i ? (res === false ? 'bad' : 'cur') : j < i ? 'vis' : '' }),
        h.panel('sp', 150, 110, 120, H - 120, 'stack'),
        ...st.map((it, q) => ({ id: `s${it.k}`, x: 175, y: base - q * 40, w: 70, h: 36, t: it.c, c: 'i0', from: { x: cx(X, it.k), y: 26 } })),
        ...(pop ? [{ id: `s${pop.k}`, x: cx(X, i) + 60 > 300 ? 300 : 300, y: 120, w: 70, h: 36, t: `${pop.c} ${pop.ok ? '✓' : '✗'}`, c: pop.ok ? 'ok' : 'bad' }] : []),
      ] }));
      f('Openers go on a **stack**. Every closer must match the **most recent** unmatched opener — last in, first out.', 1);
      for (i = 0; i < ch.length; i++) {
        const c = ch[i]; pop = null;
        if (!pair[c]) { st.push({ c, k: i }); f(`'${c}' is an opener → **push** it.`, 3); continue; }
        if (!st.length) { res = false; f(`'${c}' closes something, but the stack is empty → **invalid**.`, 4); return f.frames; }
        const top = st.pop(); pop = { ...top, ok: top.c === pair[c] };
        f(`'${c}' is a closer → **pop** '${top.c}'. ${pop.ok ? 'They match ✓' : `Expected '${pair[c]}' → invalid ✗`}`, [5, 6]);
        if (!pop.ok) { res = false; return f.frames; }
      }
      pop = null; i = ch.length;
      f(st.length ? `Finished but ${st.length} opener(s) never closed → **invalid**.` : 'Finished with an empty stack → **valid** ✓. O(n) time.', 8);
      return f.frames;
    },
  });

  /* ---------------- binary search ---------------- */
  R('dsa/binary-search', {
    title: 'Binary search', lang: 'csharp',
    about: "Finds a target in a sorted array by checking the middle and throwing away the half that cannot contain it.",
    code: `int lo = 0, hi = nums.Length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;          // avoids overflow
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) lo = mid + 1;  // answer is to the right
    else hi = mid - 1;                     // answer is to the left
}
return -1;`,
    input: { label: 'sorted nums | target', value: '2,5,8,12,16,23,38,56,72,91 | 23', hint: 'e.g. 1,3,5,7 | 7' },
    parse: (s) => parse.numsAnd(s, { max: 12 }),
    run({ a: raw, k }) {
      const a = [...raw].sort((x, y) => x - y), X = 30; let lo = 0, hi = a.length - 1, mid = null, found = -1;
      const f = rec(() => ({ w: Math.max(420, X + a.length * 50 + 20), h: 200, vars: { lo, hi, mid: mid ?? '–', target: k }, items: [
        ...h.arr('n', a, X, 30, { cls: (j) => j === found ? 'ok' : j === mid ? 'cur' : (j < lo || j > hi) ? 'dim' : 'win' }),
        h.ptr('lo', 'lo', X, Math.min(lo, a.length - 1), 96, 'hl'), h.ptr('hi', 'hi', X, Math.max(hi, 0), 122, 'hl'),
        ...(mid !== null ? [h.ptr('mid', 'mid', X, mid, 148, 'cur')] : []),
      ] }));
      f(`Search for **${k}**. The whole array is the search space.`, 1);
      while (lo <= hi) {
        mid = lo + ((hi - lo) >> 1); f(`mid = ${lo} + (${hi} − ${lo}) / 2 = **${mid}** → nums[mid] = ${a[mid]}`, 3);
        if (a[mid] === k) { found = mid; f(`${a[mid]} == ${k}: **found at index ${mid}**. Each step halved the range → O(log n).`, 4); return f.frames; }
        if (a[mid] < k) { lo = mid + 1; f(`${a[mid]} < ${k}, so everything left of mid is too small. Throw that half away: **lo = ${lo}**`, 5); } else { hi = mid - 1; f(`${a[mid]} > ${k}, so the answer can only be left of mid: **hi = ${hi}**`, 6); }
        mid = null;
      }
      f(`lo passed hi → **${k} is not in the array**. Return -1.`, 8);
      return f.frames;
    },
  });

  /* ---------------- linked list: reverse ---------------- */
  R('dsa/linked-list', {
    title: 'Reverse a linked list', lang: 'csharp',
    about: "Reverses a linked list in place by turning each next pointer around with prev / curr / next.",
    code: `ListNode prev = null, curr = head;
while (curr != null) {
    ListNode next = curr.next;  // save the rest of the list
    curr.next = prev;           // flip the arrow
    prev = curr;                // step forward
    curr = next;
}
return prev;                    // new head`,
    input: { label: 'values', value: '1,2,3,4,5', hint: 'up to 6 values' },
    parse: (s) => parse.nums(s, { max: 6 }),
    run(a) {
      const n = a.length, nx = a.map((_, k) => k + 1); let prev = -1, curr = 0, next = null;
      const NX = (k) => 90 + k * 100;
      const node = (k) => k < 0 ? 'nl' : k >= n ? 'nr' : `n${k}`;
      const tagX = (k) => k < 0 ? 10 : k >= n ? NX(n) : NX(k);
      const tag = (id, label, k, y, c) => ({ id, x: tagX(k) + 27 - 26, y, w: 52, h: 22, t: label, s: 'tag', c });
      const f = rec(() => ({ w: NX(n) + 70, h: 220, items: [
        h.box('nl', 10, 76, 54, 30, 'null', 'ghost'), h.box('nr', NX(n), 76, 54, 30, 'null', 'ghost'),
        ...a.map((v, k) => h.box(`n${k}`, NX(k), 70, 54, 42, v, k === curr ? 'cur' : k <= prev && prev >= 0 && k <= prev ? 'ok' : '')),
        tag('tp', 'prev', prev, 130, 'hl'), tag('tc', 'curr', curr, 156, 'cur'), ...(next !== null ? [tag('tn', 'next', next, 182, 'muted')] : []),
      ], edges: a.map((_, k) => ({ id: `e${k}`, a: `n${k}`, b: node(nx[k]), c: nx[k] < k ? 'ok' : '', bend: nx[k] < k ? 26 : 0 })) }));
      f('Every node points to the next. Goal: make every arrow point **backwards**, using three pointers and O(1) extra space.', 1);
      while (curr < n) {
        next = curr + 1; f(`Save **next** = ${next < n ? a[next] : 'null'} before we break the link.`, 3);
        nx[curr] = prev; f(`Flip: ${a[curr]}.next now points to **${prev < 0 ? 'null' : a[prev]}**.`, 4);
        prev = curr; curr = next; next = null; f(`Move both pointers one step: prev = ${a[prev]}, curr = ${curr < n ? a[curr] : 'null'}.`, [5, 6]);
      }
      f(`curr is null → done. **prev** (${a[n - 1]}) is the new head. O(n) time, O(1) space.`, 8);
      return f.frames;
    },
  });

  /* ---------------- recursion: fibonacci call tree ---------------- */
  R('dsa/recursion', {
    title: 'Fibonacci call tree', lang: 'csharp',
    about: "Shows the recursive calls fib(n) makes, and how memoization stops it from repeating the same calls.",
    options: { label: 'Version', values: ['Plain recursion', 'With memo'] },
    code: (o) => o === 'With memo' ? `int Fib(int n) {
    if (n <= 1) return n;                          // base case
    if (memo.TryGetValue(n, out int v)) return v;  // cached!
    int r = Fib(n - 1) + Fib(n - 2);
    memo[n] = r;
    return r;
}` : `int Fib(int n) {
    if (n <= 1) return n;            // base case
    return Fib(n - 1) + Fib(n - 2);  // two recursive calls
}`,
    input: { label: 'n', value: '5', hint: '1 to 6' },
    parse(s) { const n = Number(s); if (!Number.isInteger(n) || n < 1 || n > 6) throw new Error('Pick n from 1 to 6 (the plain tree doubles each time).'); return n; },
    run(N, opt) {
      const memo = opt === 'With memo'; const nodes = []; const ev = []; const cache = {};
      const call = (n, parent) => {
        const nd = { id: `c${nodes.length}`, n, kids: [], val: null, hit: false }; nodes.push(nd); parent?.kids.push(nd);
        ev.push(['enter', nd]);
        if (n <= 1) { nd.val = n; ev.push(['base', nd]); return n; }
        if (memo && cache[n] !== undefined) { nd.val = cache[n]; nd.hit = true; ev.push(['hit', nd]); return nd.val; }
        const r = call(n - 1, nd) + call(n - 2, nd); nd.val = r; if (memo) cache[n] = r; ev.push(['ret', nd]); return r;
      };
      call(N, null);
      const pos = h.tree(nodes[0], 20, 20, 46, 62);
      const W = Math.max(...Object.values(pos).map((p) => p.x)) + 70, H = Math.max(...Object.values(pos).map((p) => p.y)) + 70;
      const st = {}; let calls = 0;
      const f = rec(() => ({ w: Math.max(W, 300), h: H, vars: { calls }, items: nodes.filter((d) => st[d.id]).map((d) => ({ id: d.id, x: pos[d.id].x, y: pos[d.id].y, w: 42, h: 42, s: 'circle', t: `f(${d.n})`, sub: st[d.id] === 'active' ? '' : `= ${d.val}`, c: { active: 'cur', base: 'vis', ret: 'ok', hit: 'hl' }[st[d.id]] })),
        edges: nodes.flatMap((d) => d.kids.filter((k) => st[k.id]).map((k) => ({ a: d.id, b: k.id, c: st[k.id] === 'active' ? 'cur' : '' }))) }));
      for (const [t, d] of ev) {
        if (t === 'enter') { calls++; st[d.id] = 'active'; f(`Call **Fib(${d.n})**${d.n > 1 ? ' — not a base case, so it must call itself.' : '.'}`, memo ? [1, 4] : [1, 3]); }
        if (t === 'base') { st[d.id] = 'base'; f(`Fib(${d.n}) is a **base case** → returns ${d.val} immediately.`, 2); }
        if (t === 'hit') { st[d.id] = 'hit'; f(`Fib(${d.n}) is **already in the memo** → return ${d.val} without recursing.`, 3); }
        if (t === 'ret') { st[d.id] = 'ret'; f(`Both children returned → Fib(${d.n}) = ${d.kids.map((k) => k.val).join(' + ')} = **${d.val}**`, memo ? [5, 6] : 3); }
      }
      f(memo ? `Fib(${N}) = **${nodes[0].val}** with only ${calls} calls. Memoization turns O(2ⁿ) into O(n).` : `Fib(${N}) = **${nodes[0].val}** but took ${calls} calls — the same values are computed again and again. Switch to **With memo** to compare.`);
      return f.frames;
    },
  });

  /* ---------------- sorting ---------------- */
  const SORT_CODE = {
    'Bubble sort': `for (int i = 0; i < n - 1; i++)
    for (int j = 0; j < n - 1 - i; j++)
        if (a[j] > a[j + 1])
            (a[j], a[j + 1]) = (a[j + 1], a[j]);   // swap
// after pass i, the largest i+1 items are in place`,
    'Selection sort': `for (int i = 0; i < n - 1; i++) {
    int min = i;
    for (int j = i + 1; j < n; j++)
        if (a[j] < a[min]) min = j;
    (a[i], a[min]) = (a[min], a[i]);   // put the min at i
}`,
    'Insertion sort': `for (int i = 1; i < n; i++) {
    int key = a[i], j = i - 1;
    while (j >= 0 && a[j] > key) {
        a[j + 1] = a[j];   // shift bigger items right
        j--;
    }
    a[j + 1] = key;        // drop key into the gap
}`,
    'Quick sort': `void QuickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++)
        if (a[j] < pivot) { (a[i], a[j]) = (a[j], a[i]); i++; }
    (a[i], a[hi]) = (a[hi], a[i]);   // pivot lands in its final spot
    QuickSort(a, lo, i - 1);
    QuickSort(a, i + 1, hi);
}`,
    'Merge sort': `void MergeSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    MergeSort(a, lo, mid);       // sort left half
    MergeSort(a, mid + 1, hi);   // sort right half
    Merge(a, lo, mid, hi);       // take the smaller front item each time
}`,
  };
  R('dsa/sorting', {
    title: 'Sorting algorithms', lang: 'csharp',
    about: "Runs a sorting algorithm on your numbers step by step, comparing and swapping elements. Pick the algorithm from the menu.",
    options: { label: 'Algorithm', values: Object.keys(SORT_CODE) },
    code: (o) => SORT_CODE[o],
    input: { label: 'values', value: '38,27,43,3,9,82,10', hint: 'up to 10 numbers, 1–99' },
    parse: (s) => parse.nums(s, { min: 2, max: 10, lo: 1, hi: 99 }),
    run(vals, algo) {
      const a = vals.map((v, k) => ({ v, id: `b${k}` })), n = a.length, mx = Math.max(...vals), BX = 30, BW = 40, G = 8;
      const merge = algo === 'Merge sort';
      const st = { cmp: [], sorted: new Set(), pivot: null, range: null, key: null, tmp: new Map(), tags: [], grp: {} };
      let swaps = 0, cmps = 0;
      const bar = (e, x, base, c) => { const hh = 18 + (e.v / mx) * 150; return { id: e.id, x, y: base - hh, w: BW, h: hh, t: e.v, c }; };
      const f = rec(() => ({ w: Math.max(460, BX + n * (BW + G) + 20), h: merge ? 420 : 260, vars: { comparisons: cmps, [merge ? 'writes' : 'swaps']: swaps }, items: [
        ...a.map((e, p) => {
          if (st.tmp.has(e.id)) return bar(e, BX + st.tmp.get(e.id) * (BW + G), 390, 'hl');
          const c = st.sorted.has(e.id) ? 'ok' : e.id === st.pivot ? 'cur' : st.cmp.includes(p) ? 'hl' : st.grp[e.id] || (st.range && (p < st.range[0] || p > st.range[1]) ? 'dim' : '');
          return bar(e, BX + p * (BW + G), e.id === st.key ? 230 : 200, c);
        }),
        ...st.tags.map(([id, label, p, c]) => ({ id, x: BX + p * (BW + G) - 4, y: merge ? 206 : 236, w: BW + 8, h: 20, t: label, s: 'tag', c })),
        ...(merge ? [h.panel('tp', 20, 222, BX + n * (BW + G), 180, 'merge buffer')] : []),
      ] }));
      const sw = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; swaps++; };
      f(`Sort ${n} numbers with **${algo}**. Watch which bars get compared (purple) and which are final (green).`);
      if (algo === 'Bubble sort') {
        for (let i = 0; i < n - 1; i++) {
          let any = false;
          for (let j = 0; j < n - 1 - i; j++) {
            st.cmp = [j, j + 1]; cmps++; f(`Compare ${a[j].v} and ${a[j + 1].v}`, 3);
            if (a[j].v > a[j + 1].v) { sw(j, j + 1); any = true; f(`${a[j + 1].v} > ${a[j].v} → **swap** so the bigger one bubbles right`, 4); }
          }
          st.sorted.add(a[n - 1 - i].id); st.cmp = []; f(`Pass ${i + 1} done: **${a[n - 1 - i].v}** has bubbled to its final place.`, 5);
          if (!any) { a.forEach((e) => st.sorted.add(e.id)); f('No swaps in this pass → already sorted, stop early.'); break; }
        }
        a.forEach((e) => st.sorted.add(e.id));
      } else if (algo === 'Selection sort') {
        for (let i = 0; i < n - 1; i++) {
          let m = i; st.tags = [['ti', 'i', i, 'hl'], ['tm', 'min', m, 'cur']]; st.cmp = []; f(`Find the smallest item from index ${i} on. Start with min = ${a[m].v}.`, 2);
          for (let j = i + 1; j < n; j++) {
            st.cmp = [j]; cmps++;
            if (a[j].v < a[m].v) { m = j; st.tags[1] = ['tm', 'min', m, 'cur']; f(`${a[j].v} is smaller → new **min**`, 4); } else f(`${a[j].v} is not smaller than ${a[m].v}`, 4);
          }
          st.cmp = []; if (m !== i) { sw(i, m); f(`**Swap** the min (${a[i].v}) into position ${i}.`, 5); }
          st.sorted.add(a[i].id); f(`Position ${i} is final.`, 5);
        }
        a.forEach((e) => st.sorted.add(e.id)); st.tags = [];
      } else if (algo === 'Insertion sort') {
        st.sorted.add(a[0].id);
        for (let i = 1; i < n; i++) {
          let j = i; st.key = a[i].id; f(`Pick up **${a[i].v}** (the key). Everything left of it is already sorted.`, 2);
          while (j > 0 && a[j - 1].v > a[j].v) { cmps++; st.cmp = [j - 1]; sw(j - 1, j); j--; f(`${a[j + 1].v} > ${a[j].v} → shift it right`, [3, 4]); }
          if (j > 0) cmps++;
          st.cmp = []; st.key = null; for (let q = 0; q <= i; q++) st.sorted.add(a[q].id); f(`Drop ${a[j].v} into the gap at index ${j}.`, 7);
        }
      } else if (algo === 'Quick sort') {
        const qs = (lo, hi) => {
          if (lo > hi) return;
          if (lo === hi) { st.sorted.add(a[lo].id); return; }
          st.range = [lo, hi]; st.pivot = a[hi].id; let i = lo; st.tags = [['ti', 'i', i, 'hl']]; f(`Partition [${lo}..${hi}] around pivot **${a[hi].v}** (last item). Smaller items go left of i.`, 3);
          for (let j = lo; j < hi; j++) {
            st.cmp = [j]; st.tags = [['ti', 'i', i, 'hl'], ['tj', 'j', j, 'muted']]; cmps++;
            if (a[j].v < a[hi].v) { sw(i, j); i++; st.tags[0] = ['ti', 'i', i, 'hl']; f(`${a[i - 1].v} < pivot → swap it to the left side, i++`, 5); } else f(`${a[j].v} ≥ pivot → leave it`, 5);
          }
          st.cmp = []; sw(i, hi); st.sorted.add(a[i].id); st.pivot = null; st.tags = []; f(`Put the pivot at index ${i}. It is now in its **final** place.`, 6);
          qs(lo, i - 1); qs(i + 1, hi);
        };
        qs(0, n - 1); st.range = null; a.forEach((e) => st.sorted.add(e.id));
      } else {
        const ms = (lo, hi) => {
          if (lo >= hi) return;
          const mid = (lo + hi) >> 1; ms(lo, mid); ms(mid + 1, hi);
          st.range = [lo, hi]; st.grp = {}; for (let p = lo; p <= hi; p++) st.grp[a[p].id] = p <= mid ? 'i0' : 'i1';
          f(`Merge the sorted halves [${a.slice(lo, mid + 1).map((e) => e.v)}] and [${a.slice(mid + 1, hi + 1).map((e) => e.v)}].`, 6);
          let i = lo, j = mid + 1; const out = [];
          while (i <= mid || j <= hi) {
            let take; if (j > hi || (i <= mid && a[i].v <= a[j].v)) take = a[i++]; else take = a[j++];
            if (i <= mid + 1 && j <= hi + 1) cmps++;
            st.tmp.set(take.id, lo + out.length); out.push(take); swaps++; f(`Take **${take.v}** — the smaller front item.`, 6);
          }
          for (let k = 0; k < out.length; k++) a[lo + k] = out[k];
          st.tmp.clear(); st.grp = {}; f(`Copy back: [${out.map((e) => e.v)}] is sorted.`, 6);
          if (lo === 0 && hi === n - 1) a.forEach((e) => st.sorted.add(e.id));
        };
        f('Split until each piece has one item (already sorted), then merge pieces back together.', [3, 4, 5]); ms(0, n - 1); st.range = null;
      }
      st.tags = []; st.cmp = [];
      const note = { 'Bubble sort': 'O(n²) — simple but slow. Stable.', 'Selection sort': 'O(n²) comparisons but at most n swaps. Not stable.', 'Insertion sort': 'O(n²) worst case, but O(n) on nearly-sorted data. Stable. .NET uses it for tiny arrays.', 'Quick sort': 'O(n log n) on average, O(n²) with bad pivots. In-place. .NET\'s Array.Sort is an introsort built on it.', 'Merge sort': 'Always O(n log n), stable, but needs O(n) extra memory. LINQ OrderBy is stable like this.' }[algo];
      f(`Sorted: **[${a.map((e) => e.v).join(', ')}]** — ${cmps} comparisons. ${note}`);
      return f.frames;
    },
  });

  /* ---------------- trees: BST ---------------- */
  const BST_CODE = {
    'Insert': `TreeNode Insert(TreeNode node, int v) {
    if (node == null) return new TreeNode(v);    // empty spot found
    if (v < node.val) node.left = Insert(node.left, v);
    else node.right = Insert(node.right, v);
    return node;
}`,
    'In-order (L, N, R)': `void InOrder(TreeNode n) {
    if (n == null) return;
    InOrder(n.left);
    Visit(n);              // between the children → sorted order
    InOrder(n.right);
}`,
    'Pre-order (N, L, R)': `void PreOrder(TreeNode n) {
    if (n == null) return;
    Visit(n);              // before the children → copy a tree
    PreOrder(n.left);
    PreOrder(n.right);
}`,
    'Post-order (L, R, N)': `void PostOrder(TreeNode n) {
    if (n == null) return;
    PostOrder(n.left);
    PostOrder(n.right);
    Visit(n);              // after the children → delete / sizes
}`,
    'Level-order (BFS)': `var q = new Queue<TreeNode>();
q.Enqueue(root);
while (q.Count > 0) {
    var n = q.Dequeue();
    Visit(n);
    if (n.left != null) q.Enqueue(n.left);
    if (n.right != null) q.Enqueue(n.right);
}`,
  };
  R('dsa/trees', {
    title: 'Binary search tree', lang: 'csharp',
    about: "Inserts values into a binary search tree and searches it: go left when smaller, right when bigger.",
    options: { label: 'Show', values: Object.keys(BST_CODE) },
    code: (o) => BST_CODE[o],
    input: { label: 'insert order', value: '50,30,70,20,40,60,80,35', hint: 'up to 12 distinct numbers' },
    parse(s) { const a = parse.nums(s, { max: 12 }); return [...new Set(a)]; },
    run(vals, mode) {
      let root = null; const all = [];
      const ins = (v) => { const nd = { v, id: `t${v}`, l: null, r: null, d: 0 }; all.push(nd); if (!root) { root = nd; return [nd]; } let c = root; const path = []; for (;;) { path.push(c); nd.d++; if (v < c.v) { if (!c.l) { c.l = nd; break; } c = c.l; } else { if (!c.r) { c.r = nd; break; } c = c.r; } } nd.parent = c; return path; };
      const paths = vals.map(ins);
      let k = 0; const ord = {}; const io = (n) => { if (!n) return; io(n.l); ord[n.id] = k++; io(n.r); }; io(root);
      const P = (n) => ({ x: 20 + ord[n.id] * 54, y: 40 + n.d * 66 });
      const maxD = Math.max(...all.map((n) => n.d));
      const W = Math.max(420, 20 + all.length * 54 + 30), outY = 40 + (maxD + 1) * 66 + 10, H = outY + (mode === 'Insert' ? 0 : 70);
      const shown = new Set(mode === 'Insert' ? [] : all.map((n) => n.id)); const cls = {}; const out = []; let probe = null, qline = null;
      const f = rec(() => ({ w: W, h: H, items: [
        ...all.filter((n) => shown.has(n.id)).map((n) => ({ id: n.id, ...P(n), w: 44, h: 44, s: 'circle', t: n.v, c: cls[n.id] || '', from: probe ? { x: probe.x, y: probe.y } : undefined })),
        ...(probe ? [{ id: 'probe', x: probe.x, y: probe.y, w: 44, h: 26, t: probe.v, s: 'tag', c: 'cur' }] : []),
        ...(mode === 'Insert' ? [] : [h.text('ol', 20, outY + 6, mode === 'Level-order (BFS)' ? 'visit order (queue drains left to right):' : 'output:', 360), ...out.map((n, q) => ({ id: `o${n.id}`, x: 20 + q * 50, y: outY + 32, w: 44, h: 32, t: n.v, c: 'ok', from: P(n) }))]),
        ...(qline ? qline.map((n, q) => ({ id: `q${n.id}`, x: W - 30 - (qline.length - q) * 40, y: 4, w: 36, h: 26, t: n.v, s: 'pill', c: 'i0', from: P(n) })) : []),
      ], edges: all.filter((n) => n.parent && shown.has(n.id)).map((n) => ({ a: n.parent.id, b: n.id, head: false, c: cls[n.id] === 'cur' ? 'cur' : '' })) }));
      if (mode === 'Insert') {
        f('Rule of a BST: **smaller values go left, bigger go right** — at every node. Insert the values one by one.', 1);
        vals.forEach((v, q) => {
          const nd = all[q]; const path = paths[q];
          if (path.length === 1 && path[0] === nd) { shown.add(nd.id); f(`Tree is empty → **${v}** becomes the root.`, 2); return; }
          for (const c of path) { probe = { v, x: P(c).x + 48, y: P(c).y - 14 }; cls[c.id] = 'hl'; f(`${v} ${v < c.v ? '<' : '>'} ${c.v} → go **${v < c.v ? 'left' : 'right'}**`, v < c.v ? 3 : 4); cls[c.id] = ''; }
          probe = { v, x: P(nd).x, y: P(nd).y }; shown.add(nd.id); cls[nd.id] = 'ok'; f(`Empty spot → place **${v}** here (depth ${nd.d}).`, 2); cls[nd.id] = ''; probe = null;
        });
        f(`Done. Lookups take O(height): ${maxD + 1} levels here. A balanced tree keeps height ≈ log n; inserting sorted data makes a "linked list" tree with O(n) height.`);
      } else if (mode === 'Level-order (BFS)') {
        const q = [root]; qline = [...q]; f('Use a **queue**: start with the root.', [1, 2]);
        while (q.length) { const n = q.shift(); cls[n.id] = 'cur'; qline = [...q]; f(`Dequeue **${n.v}**.`, 4); out.push(n); cls[n.id] = 'ok'; if (n.l) q.push(n.l); if (n.r) q.push(n.r); qline = [...q]; f(`Visit ${n.v}, enqueue its children${n.l || n.r ? ` (${[n.l, n.r].filter(Boolean).map((x) => x.v).join(', ')})` : ' (none)'}.`, [5, 6, 7]); }
        qline = null; f(`Level by level: **${out.map((n) => n.v).join(', ')}**. Used for "shortest path in a tree", level averages, right-side view.`);
      } else {
        const order = mode.startsWith('In') ? 'LNR' : mode.startsWith('Pre') ? 'NLR' : 'LRN';
        const ln = { N: order === 'LNR' ? 4 : order === 'NLR' ? 3 : 5 };
        const walk = (n) => {
          if (!n) return; cls[n.id] = 'hl'; f(`Enter **${n.v}**.`, 1);
          for (const s of order) {
            if (s === 'N') { cls[n.id] = 'cur'; out.push(n); f(`Visit **${n.v}**`, ln.N); cls[n.id] = 'ok'; } else { const c = s === 'L' ? n.l : n.r; if (c) walk(c); }
          }
        };
        walk(root);
        f(`Result: **${out.map((n) => n.v).join(', ')}**${order === 'LNR' ? ' — in-order on a BST is always sorted.' : order === 'NLR' ? ' — root first; used to serialize/copy a tree.' : ' — children before parent; used to delete a tree or compute heights.'}`);
      }
      return f.frames;
    },
  });

  /* ---------------- heap ---------------- */
  R('dsa/heap', {
    title: 'Min-heap: push and pop', lang: 'csharp',
    about: "Pushes values into a min-heap (bubble up) and pops the smallest (sift down), keeping the heap order.",
    code: `// array layout: children of i are 2i+1 and 2i+2
void Push(int v) {
    a.Add(v); int i = a.Count - 1;
    while (i > 0 && a[(i - 1) / 2] > a[i]) {     // sift up
        Swap(i, (i - 1) / 2); i = (i - 1) / 2;
    }
}
int Pop() {
    int min = a[0]; a[0] = a[^1]; a.RemoveAt(a.Count - 1);
    int i = 0;                                   // sift down
    while (smallest child of i < a[i]) { Swap(i, child); i = child; }
    return min;
}`,
    input: { label: 'push order', value: '7,3,9,1,8,2,6', hint: 'up to 10 numbers' },
    parse: (s) => parse.nums(s, { max: 10 }),
    run(vals) {
      const a = []; let uid2 = 0; const cls = {}; const outs = []; const W = 620;
      const tp = (i) => { const lv = Math.floor(Math.log2(i + 1)); const p = i - (2 ** lv - 1); return { x: W * (p + 0.5) / 2 ** lv - 21, y: 20 + lv * 64 }; };
      const f = rec(() => ({ w: W, h: 370, vars: { size: a.length }, items: [
        ...a.map((e, i) => ({ id: e.id, ...tp(i), w: 42, h: 42, s: 'circle', t: e.v, c: cls[e.id] || '' })),
        h.text('al', 20, 262, 'array:', 80),
        ...a.map((e, i) => ({ id: `a${e.id}`, x: 80 + i * 48, y: 256, w: 42, h: 36, t: e.v, sub: i, c: cls[e.id] || '' })),
        h.text('ol', 20, 322, 'popped:', 80),
        ...outs.map((e, q) => ({ id: `o${e.id}`, x: 80 + q * 48, y: 316, w: 42, h: 36, t: e.v, c: 'ok' })),
      ], edges: a.map((e, i) => i ? { a: a[(i - 1) >> 1].id, b: e.id, head: false } : null).filter(Boolean) }));
      const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
      f('A **min-heap** keeps the smallest item at the top. Every parent ≤ its children. It is stored in a plain array.', 1);
      for (const v of vals) {
        const e = { v, id: `h${uid2++}` }; a.push(e); let i = a.length - 1; cls[e.id] = 'cur'; f(`Push **${v}**: add it at the end (next free slot).`, 3);
        while (i > 0 && a[(i - 1) >> 1].v > a[i].v) { const p = (i - 1) >> 1; f(`Parent ${a[p].v} > ${v} → **swap up**`, 4); swap(i, p); i = p; f(`${v} moved up to index ${i}.`, 5); }
        cls[e.id] = ''; f(`${v} is settled. Push costs O(log n).`, 4);
      }
      for (let k = 0; k < Math.min(3, vals.length); k++) {
        const top = a[0]; cls[top.id] = 'ok'; f(`Pop: the minimum is always at the root → **${top.v}**.`, 9);
        outs.push(top); const last = a.pop(); if (a.length) { a[0] = last; } cls[last.id] = 'cur'; f(a.length ? `Move the last item (${last.v}) to the root.` : 'Heap is now empty.', 9);
        let i = 0;
        for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && a[l].v < a[m].v) m = l; if (r < a.length && a[r].v < a[m].v) m = r; if (m === i) break; f(`Smaller child ${a[m].v} < ${a[i].v} → **swap down**`, 11); swap(i, m); i = m; }
        cls[last.id] = ''; f('Heap order restored. Pop is O(log n).', 12);
      }
      f(`Use a heap (C#: **PriorityQueue<TElement, TPriority>**) for "k smallest/largest", merging sorted lists, schedulers and Dijkstra.`);
      return f.frames;
    },
  });

  /* ---------------- backtracking: subsets ---------------- */
  R('dsa/backtracking', {
    title: 'Subsets (choose / explore / un-choose)', lang: 'csharp',
    about: "Generates every subset with backtracking: choose an element, explore, then undo the choice.",
    code: `void Backtrack(int start, List<int> path) {
    result.Add(new List<int>(path));             // every path is a subset
    for (int i = start; i < nums.Length; i++) {
        path.Add(nums[i]);                       // choose
        Backtrack(i + 1, path);                  // explore
        path.RemoveAt(path.Count - 1);           // un-choose
    }
}`,
    input: { label: 'nums', value: '1,2,3', hint: 'up to 4 numbers' },
    parse: (s) => parse.nums(s, { max: 4 }),
    run(nums) {
      const nodes = []; const ev = [];
      const bt = (start, path, parent) => {
        const nd = { id: `n${nodes.length}`, path: [...path], kids: [] }; nodes.push(nd); parent?.kids.push(nd);
        ev.push(['enter', nd]); ev.push(['add', nd]);
        for (let i = start; i < nums.length; i++) { path.push(nums[i]); bt(i + 1, path, nd); path.pop(); ev.push(['back', nd, nums[i]]); }
        ev.push(['done', nd]);
      };
      bt(0, [], null);
      const pos = h.tree(nodes[0], 16, 20, 66, 66);
      const W = Math.max(...Object.values(pos).map((p) => p.x)) + 80, depth = Math.max(...nodes.map((n) => n.path.length));
      const RY = 20 + (depth + 1) * 66 + 10;
      const st = {}; const res = []; let path = [];
      const lab = (p) => `[${p.join(',')}]`;
      const f = rec(() => ({ w: Math.max(W, 520), h: RY + 80, vars: { path: lab(path), results: res.length }, items: [
        ...nodes.filter((n) => st[n.id]).map((n) => ({ id: n.id, x: pos[n.id].x, y: pos[n.id].y, w: 60, h: 34, t: lab(n.path), c: st[n.id] })),
        h.text('rl', 16, RY, 'result:', 80),
        ...res.map((n, q) => ({ id: `r${n.id}`, x: 16 + (q % 8) * 66, y: RY + 26 + Math.floor(q / 8) * 40, w: 60, h: 32, t: lab(n.path), c: 'ok', from: pos[n.id] })),
      ], edges: nodes.flatMap((n) => n.kids.filter((k) => st[k.id]).map((k) => ({ a: n.id, b: k.id, c: st[k.id] === 'cur' ? 'cur' : '', label: `+${k.path[k.path.length - 1]}` }))) }));
      for (const [t, nd, v] of ev) {
        if (t === 'enter') { Object.keys(st).forEach((id) => { if (st[id] === 'cur') st[id] = 'hl'; }); st[nd.id] = 'cur'; path = nd.path; f(nd.path.length ? `**Choose** ${nd.path[nd.path.length - 1]} → path ${lab(nd.path)}` : 'Start with an empty path.', nd.path.length ? [4, 5] : 1); }
        if (t === 'add') { res.push(nd); f(`Record ${lab(nd.path)} as a subset.`, 2); }
        if (t === 'back') { st[nd.id] = 'cur'; path = nd.path; f(`**Un-choose** ${v} → back to ${lab(nd.path)} and try the next option.`, 6); }
        if (t === 'done') { st[nd.id] = 'vis'; }
      }
      f(`All **${res.length}** subsets (2^${nums.length}). Same template solves permutations, combination sum, N-Queens — only the choices and the "record" rule change.`);
      return f.frames;
    },
  });

  /* ---------------- tries ---------------- */
  R('dsa/tries', {
    title: 'Trie insert and prefix search', lang: 'csharp',
    about: "Inserts words into a trie letter by letter, then checks whether a prefix exists.",
    code: `class Node { public Dictionary<char, Node> Kids = new(); public bool End; }

void Insert(string w) {
    var n = root;
    foreach (char c in w)
        n = n.Kids.TryGetValue(c, out var k) ? k : (n.Kids[c] = new Node());
    n.End = true;                   // a word stops here
}
bool StartsWith(string p) {
    var n = root;
    foreach (char c in p)
        if (!n.Kids.TryGetValue(c, out n)) return false;
    return true;
}`,
    input: { label: 'words | prefix', value: 'car,cat,cart,dog,do | ca', hint: 'up to 6 short words' },
    parse(s) {
      const [l, r = ''] = s.split('|'); const ws = l.split(/[\s,]+/).map((w) => w.trim().toLowerCase()).filter(Boolean);
      if (!ws.length || ws.length > 6 || ws.some((w) => !/^[a-z]{1,6}$/.test(w))) throw new Error('Give up to 6 words of letters a–z (max 6 letters each), then | and a prefix.');
      return { ws, p: r.trim().toLowerCase() };
    },
    run({ ws, p }) {
      const root = { id: 'r', c: '•', kids: [], map: {} };
      const all = [root];
      for (const w of ws) { let n = root; for (const c of w) { if (!n.map[c]) { const k = { id: `${n.id}${c}`, c, kids: [], map: {}, parent: n }; n.map[c] = k; n.kids.push(k); all.push(k); } n = n.map[c]; } }
      all.forEach((n) => n.kids.sort((x, y) => x.c.localeCompare(y.c)));
      // simple layered layout: leaves get columns
      let col = 0; const pos = {}; const lay = (n, d) => { if (!n.kids.length) pos[n.id] = { x: 20 + col++ * 52, y: 20 + d * 60 }; else { n.kids.forEach((k) => lay(k, d + 1)); pos[n.id] = { x: (pos[n.kids[0].id].x + pos[n.kids[n.kids.length - 1].id].x) / 2, y: 20 + d * 60 }; } }; lay(root, 0);
      const W = Math.max(420, 20 + col * 52 + 40), H = Math.max(...Object.values(pos).map((q) => q.y)) + 70;
      const shown = new Set(['r']); const end = new Set(); const cls = {}; let word = '';
      const f = rec(() => ({ w: W, h: H, vars: { word: word || '–' }, items: all.filter((n) => shown.has(n.id)).map((n) => ({ id: n.id, ...pos[n.id], w: 40, h: 40, s: 'circle', t: n.c, c: `${cls[n.id] || ''} ${end.has(n.id) && !cls[n.id] ? 'i2' : ''}`, sub: end.has(n.id) ? 'end' : '', from: n.parent ? pos[n.parent.id] : undefined })),
        edges: all.filter((n) => n.parent && shown.has(n.id)).map((n) => ({ a: n.parent.id, b: n.id, head: false, c: cls[n.id] === 'cur' || cls[n.id] === 'hl' ? 'hl' : '' })) }));
      f('A **trie** stores words letter by letter. Words that share a prefix share the path.', 1);
      for (const w of ws) {
        word = w; let n = root; cls.r = 'hl';
        for (const c of w) {
          const k = n.map[c]; const isNew = !shown.has(k.id); shown.add(k.id); cls[k.id] = 'cur';
          f(isNew ? `'${c}' not there → **create** a node` : `'${c}' already exists → **reuse** it (shared prefix)`, 6);
          cls[k.id] = 'hl'; n = k;
        }
        end.add(n.id); f(`Mark the last node as **end of word** "${w}".`, 7);
        Object.keys(cls).forEach((id) => delete cls[id]);
      }
      if (p) {
        word = p; let n = root; let ok = true; cls.r = 'hl'; f(`Search for prefix **"${p}"**.`, 9);
        for (const c of p) { const k = n.map[c]; if (!k) { ok = false; f(`No '${c}' child → no word starts with "${p}".`, 12); break; } cls[k.id] = 'ok'; f(`Follow '${c}'.`, [11, 12]); n = k; }
        if (ok) { const words = ws.filter((w) => w.startsWith(p)); f(`Prefix found in O(length of prefix) = ${p.length} steps. Words below it: **${words.join(', ')}**. This is how autocomplete works.`, 13); }
      }
      return f.frames;
    },
  });

  /* ---------------- graphs: islands + BFS ---------------- */
  R('dsa/graphs', {
    title: 'Number of islands (DFS)', lang: 'csharp',
    about: "Solves Number of Islands: scan the grid, and each time you find unvisited land, flood-fill the whole island with DFS.",
    code: `int count = 0;
for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++)
        if (grid[r][c] == '1') { count++; Sink(r, c); }

void Sink(int r, int c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] != '1') return;
    grid[r][c] = '0';             // mark visited
    Sink(r + 1, c); Sink(r - 1, c); Sink(r, c + 1); Sink(r, c - 1);
}`,
    input: { label: 'rows (1 = land)', value: '11000,11010,00100,00011', hint: 'rows of 0/1 separated by commas' },
    parse(s) { const rows = s.split(/[\s,]+/).filter(Boolean); if (!rows.length || rows.length > 6 || rows.some((r) => !/^[01]{1,8}$/.test(r) || r.length !== rows[0].length)) throw new Error('Up to 6 rows of equal length (max 8), only 0 and 1.'); return rows.map((r) => [...r].map(Number)); },
    run(g) {
      const R0 = g.length, C0 = g[0].length, S = 44; const col = g.map((r) => r.map(() => -1)); let cur = null, scan = null, count = 0, depth = 0;
      const f = rec(() => ({ w: Math.max(380, 20 + C0 * S + 20), h: 20 + R0 * S + 20, vars: { islands: count, 'call depth': depth }, items: g.flatMap((row, r) => row.map((v, c) => ({
        id: `g${r}_${c}`, x: 20 + c * S, y: 20 + r * S, w: S - 4, h: S - 4, t: col[r][c] >= 0 ? '' : v ? '1' : '0',
        c: cur && cur[0] === r && cur[1] === c ? 'cur' : col[r][c] >= 0 ? `i${col[r][c] % 6}` : scan && scan[0] === r && scan[1] === c ? 'hl' : v ? 'solid' : 'ghost',
      }))) }));
      f('Each **1** is land. Connected land (up/down/left/right) forms one island. Scan the grid; when we hit unvisited land, flood it.', 1);
      const sink = (r, c, id, d) => {
        if (r < 0 || c < 0 || r >= R0 || c >= C0 || !g[r][c] || col[r][c] >= 0) return;
        col[r][c] = id; cur = [r, c]; depth = d; f(`Visit (${r},${c}) → mark it as island ${id + 1}, then try its 4 neighbours.`, [8, 9]);
        sink(r + 1, c, id, d + 1); sink(r - 1, c, id, d + 1); sink(r, c + 1, id, d + 1); sink(r, c - 1, id, d + 1);
      };
      for (let r = 0; r < R0; r++) for (let c = 0; c < C0; c++) {
        if (g[r][c] && col[r][c] < 0) { scan = [r, c]; count++; f(`New land at (${r},${c}) → **island ${count}**. Start DFS.`, 4); sink(r, c, count - 1, 1); cur = null; depth = 0; }
      }
      scan = null; f(`**${count} island${count === 1 ? '' : 's'}**. Every cell is visited once → O(rows × cols).`);
      return f.frames;
    },
  });
  const GN = { A: [60, 40], B: [200, 30], C: [60, 170], D: [200, 150], E: [340, 90], F: [340, 210], G: [470, 150] };
  const GE = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['B', 'E'], ['D', 'F'], ['E', 'G'], ['F', 'G']];
  R('dsa/graphs', {
    title: 'Breadth-first search', lang: 'csharp',
    about: "Explores a graph level by level from a start node using a queue, which gives the shortest path in unweighted graphs.",
    code: `var dist = new Dictionary<char, int> { [start] = 0 };
var q = new Queue<char>();
q.Enqueue(start);
while (q.Count > 0) {
    char u = q.Dequeue();
    foreach (char v in adj[u])
        if (!dist.ContainsKey(v)) {        // first time seen = shortest
            dist[v] = dist[u] + 1;
            q.Enqueue(v);
        }
}`,
    input: { label: 'start node', value: 'A', hint: 'A–G' },
    parse(s) { const c = s.trim().toUpperCase(); if (!GN[c]) throw new Error('Pick a node from A to G.'); return c; },
    run(start) {
      const adj = {}; GE.forEach(([a, b]) => { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); }); Object.values(adj).forEach((l) => l.sort());
      const dist = { [start]: 0 }, q = [start], par = {}; let u = null, look = null, done = new Set();
      const f = rec(() => ({ w: 560, h: 330, vars: { queue: `[${q.join(', ')}]` }, items: [
        ...Object.entries(GN).map(([k, [x, y]]) => ({ id: k, x, y, w: 46, h: 46, s: 'circle', t: k, sub: dist[k] !== undefined ? `d=${dist[k]}` : '', c: k === u ? 'cur' : k === look ? 'hl' : done.has(k) ? 'ok' : dist[k] !== undefined ? 'i0' : '' })),
        h.text('ql', 20, 280, 'queue:', 60),
        ...q.map((k, i) => ({ id: `q${k}`, x: 80 + i * 44, y: 276, w: 38, h: 30, t: k, s: 'pill', c: 'i0', from: { x: GN[k][0], y: GN[k][1] } })),
      ], edges: GE.map(([a, b]) => ({ a, b, head: false, c: (par[b] === a || par[a] === b) ? 'ok' : (u && look && ((a === u && b === look) || (b === u && a === look))) ? 'hl' : '' })) }));
      f(`BFS explores in **rings**: all nodes 1 step from ${start}, then 2 steps, … A queue keeps that order.`, [1, 2, 3]);
      while (q.length) {
        u = q.shift(); f(`Dequeue **${u}** (distance ${dist[u]}).`, 5);
        for (const v of adj[u]) {
          look = v;
          if (dist[v] === undefined) { dist[v] = dist[u] + 1; par[v] = u; q.push(v); f(`${v} is new → distance ${dist[v]}, enqueue it.`, [7, 8, 9]); } else f(`${v} already seen — skip.`, 7);
        }
        look = null; done.add(u);
      }
      u = null; f('Green edges form the **shortest-path tree** for an unweighted graph. O(V + E).');
      return f.frames;
    },
  });

  /* ---------------- advanced graphs: Dijkstra ---------------- */
  const DN = { A: [40, 140], B: [180, 40], C: [180, 240], D: [340, 40], E: [340, 240], F: [480, 140] };
  const DE = [['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5], ['C', 'E', 10], ['C', 'D', 8], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3]];
  R('dsa/advanced-graphs', {
    title: "Dijkstra's shortest paths", lang: 'csharp',
    about: "Finds the shortest distance from a start node to every node in a weighted graph, always expanding the closest node next.",
    code: `var dist = nodes.ToDictionary(n => n, n => int.MaxValue);
dist[src] = 0;
var pq = new PriorityQueue<char, int>();
pq.Enqueue(src, 0);
while (pq.TryDequeue(out var u, out var d)) {
    if (d > dist[u]) continue;               // stale entry
    foreach (var (v, w) in adj[u])
        if (dist[u] + w < dist[v]) {         // relax the edge
            dist[v] = dist[u] + w;
            pq.Enqueue(v, dist[v]);
        }
}`,
    run() {
      const adj = {}; DE.forEach(([a, b, w]) => { (adj[a] ||= []).push([b, w]); (adj[b] ||= []).push([a, w]); });
      const dist = Object.fromEntries(Object.keys(DN).map((k) => [k, Infinity])); dist.A = 0;
      let pq = [['A', 0]]; const done = new Set(); const par = {}; let u = null, e = null, ok = null;
      const f = rec(() => ({ w: 580, h: 370, items: [
        ...Object.entries(DN).map(([k, [x, y]]) => ({ id: k, x, y, w: 48, h: 48, s: 'circle', t: k, sub: dist[k] === Infinity ? '∞' : dist[k], c: k === u ? 'cur' : done.has(k) ? 'ok' : dist[k] < Infinity ? 'i0' : '' })),
        h.text('pl', 20, 322, 'priority queue (smallest first):', 220),
        ...pq.slice().sort((a, b) => a[1] - b[1]).map(([k, d], i) => ({ id: `q${k}${d}`, x: 240 + i * 56, y: 318, w: 50, h: 28, t: `${k}:${d}`, s: 'pill', c: 'i0' })),
      ], edges: DE.map(([a, b, w]) => ({ a, b, head: false, label: w, c: e && ((e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)) ? (ok ? 'ok' : 'bad') : (par[b] === a || par[a] === b) ? 'ok' : '' })) }));
      f('Find the cheapest route from **A** to every node. Edge numbers are costs (e.g. travel minutes).', [1, 2, 3, 4]);
      while (pq.length) {
        pq.sort((a, b) => a[1] - b[1]); const [x, d] = pq.shift(); if (d > dist[x] || done.has(x)) continue;
        u = x; f(`Take the closest unfinished node: **${x}** (cost ${d}). Its distance is now final.`, [5, 6]);
        for (const [v, w] of adj[x]) {
          if (done.has(v)) continue;
          e = [x, v]; ok = dist[x] + w < dist[v];
          f(`${x} → ${v}: ${dist[x]} + ${w} = ${dist[x] + w} ${ok ? `< ${dist[v] === Infinity ? '∞' : dist[v]} → **update**` : `≥ ${dist[v]} → no improvement`}`, [7, 8]);
          if (ok) { dist[v] = dist[x] + w; par[v] = x; pq.push([v, dist[v]]); f(`dist[${v}] = ${dist[v]}, push it.`, [9, 10]); }
        }
        e = null; done.add(x); u = null;
      }
      f(`Done. Green edges are the shortest-path tree. O((V + E) log V). Works only with **non-negative** weights — maps, network routing, cheapest flights.`);
      return f.frames;
    },
  });

  /* ---------------- dp 1d: house robber ---------------- */
  R('dsa/dp-1d', {
    title: 'House robber', lang: 'csharp',
    about: "Solves House Robber with 1D dynamic programming: at each house, take it plus the best two back, or skip it.",
    code: `// dp[i] = best loot using houses 0..i
dp[0] = nums[0];
dp[1] = Math.Max(nums[0], nums[1]);
for (int i = 2; i < n; i++)
    dp[i] = Math.Max(dp[i - 1],             // skip house i
                     dp[i - 2] + nums[i]);  // rob house i
return dp[n - 1];`,
    input: { label: 'money per house', value: '2,7,9,3,1,5', hint: 'up to 10 numbers' },
    parse: (s) => parse.nums(s, { min: 2, max: 10, lo: 0 }),
    run(a) {
      const n = a.length, X = 70, dp = []; let i = -1, pick = null, take = new Set();
      const f = rec(() => ({ w: Math.max(420, X + n * 50 + 20), h: 200, vars: { i: i < 0 ? '–' : i }, items: [
        h.text('l1', 0, 40, 'houses', 66), h.text('l2', 0, 130, 'dp', 66),
        ...h.arr('n', a, X, 30, { cls: (j) => take.has(j) ? 'ok' : j === i ? 'cur' : '' }),
        ...h.arr('d', a.map((_, j) => dp[j] ?? ''), X, 120, { cls: (j) => dp[j] === undefined ? 'ghost' : j === i ? 'hl' : '' }),
      ], edges: pick ? pick.map(([x, y, c]) => ({ a: x, b: y, c, bend: x.startsWith('d') && x !== `d${i - 1}` ? 30 : 0 })) : [] }));
      f("You can't rob two neighbours. **dp[i]** = the most money from houses 0..i.", 1);
      dp[0] = a[0]; i = 0; f(`dp[0] = ${a[0]} (only one house).`, 2);
      dp[1] = Math.max(a[0], a[1]); i = 1; f(`dp[1] = max(${a[0]}, ${a[1]}) = ${dp[1]}`, 3);
      for (i = 2; i < n; i++) {
        const skip = dp[i - 1], rob = dp[i - 2] + a[i];
        pick = [[`d${i - 1}`, `d${i}`, skip >= rob ? 'ok' : 'dim'], [`d${i - 2}`, `d${i}`, rob > skip ? 'ok' : 'dim'], [`n${i}`, `d${i}`, rob > skip ? 'ok' : 'dim']];
        dp[i] = Math.max(skip, rob); f(`Skip house ${i}: ${skip}. Rob it: dp[${i - 2}] + ${a[i]} = ${rob}. → dp[${i}] = **${dp[i]}**`, [4, 5, 6]);
      }
      pick = null; let j = n - 1; while (j >= 0) { if (j === 0 || dp[j] !== dp[j - 1]) { take.add(j); j -= 2; } else j--; }
      i = -1; f(`Best total: **${dp[n - 1]}** by robbing houses ${[...take].sort((x, y) => x - y).join(', ')}. Each dp cell only needs the previous two → O(n) time, O(1) space possible.`, 7);
      return f.frames;
    },
  });

  /* ---------------- dp 2d: LCS ---------------- */
  R('dsa/dp-2d', {
    title: 'Longest common subsequence', lang: 'csharp',
    about: "Fills the 2D DP table for Longest Common Subsequence cell by cell, then reads the answer from the corner.",
    code: `int[,] dp = new int[m + 1, n + 1];
for (int i = 1; i <= m; i++)
    for (int j = 1; j <= n; j++)
        dp[i, j] = a[i - 1] == b[j - 1]
            ? dp[i - 1, j - 1] + 1                 // match: diagonal + 1
            : Math.Max(dp[i - 1, j], dp[i, j - 1]); // else best of up / left
return dp[m, n];`,
    input: { label: 'a | b', value: 'abcde | ace', hint: 'two words, up to 7 letters' },
    parse(s) { const [a, b] = s.split('|').map((x) => (x || '').trim()); if (!a || !b || a.length > 7 || b.length > 7) throw new Error('Write two words up to 7 letters, e.g. abcde | ace'); return { a, b }; },
    run({ a, b }) {
      const m = a.length, n = b.length, S = 42, X = 70, Y = 60; const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null));
      for (let j = 0; j <= n; j++) dp[0][j] = 0; for (let i = 0; i <= m; i++) dp[i][0] = 0;
      let ci = -1, cj = -1, from = []; const path = new Set();
      const f = rec(() => ({ w: X + (n + 1) * S + 30, h: Y + (m + 1) * S + 20, items: [
        ...[...b].map((c, j) => h.box(`hb${j}`, X + (j + 1) * S, Y - 36, S - 4, 28, c, cj === j + 1 ? 'hl' : 'ghost')),
        ...[...a].map((c, i) => h.box(`ha${i}`, X - 40, Y + (i + 1) * S, 32, S - 4, c, ci === i + 1 ? 'hl' : 'ghost')),
        ...dp.flatMap((row, i) => row.map((v, j) => ({ id: `c${i}_${j}`, x: X + j * S, y: Y + i * S, w: S - 4, h: S - 4, t: v ?? '', c: path.has(`${i}_${j}`) ? 'ok' : i === ci && j === cj ? 'cur' : from.includes(`${i}_${j}`) ? 'hl' : v === null ? 'ghost' : '' }))),
      ] }));
      f(`**dp[i][j]** = LCS length of the first i letters of "${a}" and the first j letters of "${b}". Row/column 0 are empty strings → 0.`, 1);
      for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
        ci = i; cj = j;
        if (a[i - 1] === b[j - 1]) { dp[i][j] = dp[i - 1][j - 1] + 1; from = [`${i - 1}_${j - 1}`]; f(`'${a[i - 1]}' = '${b[j - 1]}' → **match**: diagonal + 1 = ${dp[i][j]}`, [4, 5]); } else { dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); from = [`${i - 1}_${j}`, `${i}_${j - 1}`]; f(`'${a[i - 1]}' ≠ '${b[j - 1]}' → max(up ${dp[i - 1][j]}, left ${dp[i][j - 1]}) = ${dp[i][j]}`, 6); }
      }
      ci = cj = -1; from = [];
      let i = m, j = n; const out = [];
      while (i > 0 && j > 0) { path.add(`${i}_${j}`); if (a[i - 1] === b[j - 1]) { out.unshift(a[i - 1]); i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; }
      f(`LCS length = **${dp[m][n]}** ("${out.join('')}"). Walk back from the corner to rebuild it. O(m × n). Same idea powers diff tools and edit distance.`, 7);
      return f.frames;
    },
  });

  /* ---------------- greedy: Kadane ---------------- */
  R('dsa/greedy', {
    title: "Maximum subarray (Kadane)", lang: 'csharp',
    about: "Solves Maximum Subarray with Kadane's algorithm: extend the current run or restart it, whichever is bigger.",
    code: `int cur = nums[0], best = nums[0];
for (int i = 1; i < nums.Length; i++) {
    // greedy choice: extend the run, or start fresh here?
    cur = Math.Max(nums[i], cur + nums[i]);
    best = Math.Max(best, cur);
}
return best;`,
    input: { label: 'nums', value: '-2,1,-3,4,-1,2,1,-5,4', hint: 'up to 12 numbers' },
    parse: (s) => parse.nums(s, { max: 12 }),
    run(a) {
      const X = 30; let i = 0, cur = a[0], best = a[0], s = 0, bs = 0, be = 0;
      const f = rec(() => ({ w: Math.max(420, X + a.length * 50 + 20), h: 170, vars: { cur, best }, items: [
        ...h.arr('n', a, X, 30, { cls: (j) => j >= s && j <= i ? (j === i ? 'cur' : 'win') : j >= bs && j <= be ? 'ok' : j < i ? 'dim' : '' }),
        h.ptr('pi', 'i', X, i, 96, 'cur'),
        { id: 'bb', x: cx(X, bs) - 2, y: 128, w: (be - bs + 1) * 50 - 2, h: 22, t: `best = ${best}`, s: 'tag', c: 'ok' },
      ] }));
      f(`Start: cur = best = ${a[0]}. **cur** is the best sum of a run ending here.`, 1);
      for (i = 1; i < a.length; i++) {
        const ext = cur + a[i], prev = cur;
        if (a[i] > ext) { cur = a[i]; s = i; f(`${prev} + ${a[i]} = ${ext} is worse than ${a[i]} alone → **start a new run** at ${i}`, 4); } else { cur = ext; f(`Extend the run: cur = ${ext}`, 4); }
        if (cur > best) { best = cur; bs = s; be = i; f(`New **best = ${best}**`, 5); }
      }
      i = a.length - 1; f(`Answer: **${best}**. One pass, O(n). The greedy insight: a negative running sum can never help what comes next, so drop it.`, 7);
      return f.frames;
    },
  });

  /* ---------------- intervals: merge ---------------- */
  R('dsa/intervals', {
    title: 'Merge intervals', lang: 'csharp',
    about: "Sorts intervals by start, then merges each one into the last if they overlap.",
    code: `intervals.Sort((a, b) => a[0].CompareTo(b[0]));   // by start
var res = new List<int[]> { intervals[0] };
foreach (var cur in intervals.Skip(1)) {
    var last = res[^1];
    if (cur[0] <= last[1])                  // overlap
        last[1] = Math.Max(last[1], cur[1]); // extend
    else res.Add(cur);                      // gap → new block
}`,
    input: { label: 'intervals', value: '8-10, 1-3, 15-18, 2-6, 9-12', hint: 'start-end, start-end …' },
    parse(s) {
      const iv = s.split(',').map((x) => x.trim()).filter(Boolean).map((x) => x.split('-').map(Number));
      if (!iv.length || iv.length > 8 || iv.some((p) => p.length !== 2 || p.some((v) => !Number.isInteger(v) || v < 0 || v > 40) || p[0] > p[1])) throw new Error('Write up to 8 intervals like 1-3, 2-6 (numbers 0–40, start ≤ end).');
      return iv;
    },
    run(raw) {
      const iv = raw.map((p, k) => ({ s: p[0], e: p[1], id: `i${k}` })); const mx = Math.max(...iv.map((p) => p.e)) + 1; const U = Math.min(28, 520 / mx); const X = 30;
      let order = iv.slice(); let sorted = false; const res = []; let cur = null;
      const f = rec(() => ({ w: X + mx * U + 40, h: 80 + iv.length * 34 + 60 + 40, items: [
        ...Array.from({ length: mx + 1 }, (_, t) => t).filter((t) => t % (mx > 20 ? 5 : 2) === 0).map((t) => ({ id: `t${t}`, x: X + t * U - 10, y: 8, w: 20, h: 18, t, s: 'text', c: '' })),
        ...order.map((p, r) => ({ id: p.id, x: X + p.s * U, y: 36 + r * 34, w: Math.max(14, (p.e - p.s) * U), h: 26, t: `${p.s}-${p.e}`, s: 'pill', c: p === cur ? 'cur' : sorted ? 'i0' : '' })),
        h.text('rl', X, 48 + iv.length * 34, 'merged:', 120),
        ...res.map((p, q) => ({ id: `r${q}`, x: X + p.s * U, y: 76 + iv.length * 34, w: Math.max(14, (p.e - p.s) * U), h: 30, t: `${p.s}-${p.e}`, s: 'pill', c: 'ok', from: p.from })),
      ] }));
      f('Each bar is a time range (meetings, bookings…). Overlapping ranges should become one.');
      order = iv.slice().sort((a, b) => a.s - b.s); sorted = true; f('**Sort by start time.** Now any overlap can only be with the block just before.', 1);
      order.forEach((p, r) => {
        cur = p; const last = res[res.length - 1];
        if (!last) { res.push({ s: p.s, e: p.e, from: { x: X + p.s * U, y: 36 + r * 34 } }); f(`Start the first block with ${p.s}-${p.e}.`, 2); return; }
        if (p.s <= last.e) { const old = last.e; last.e = Math.max(last.e, p.e); f(`${p.s} ≤ ${old} → **overlap**. Extend the block to end at ${last.e}.`, [5, 6]); } else { res.push({ s: p.s, e: p.e, from: { x: X + p.s * U, y: 36 + r * 34 } }); f(`${p.s} > ${last.e} → gap. **New block** ${p.s}-${p.e}.`, 7); }
      });
      cur = null; f(`Merged into **${res.length}** block${res.length === 1 ? '' : 's'}: ${res.map((p) => `[${p.s},${p.e}]`).join(' ')}. O(n log n) for the sort.`);
      return f.frames;
    },
  });

  /* ---------------- math & matrix: rotate ---------------- */
  R('dsa/math-matrix', {
    title: 'Rotate a matrix 90°', lang: 'csharp',
    about: "Rotates a square matrix 90° clockwise in place: transpose it, then reverse each row.",
    options: { label: 'Size', values: ['3 × 3', '4 × 4'] },
    code: `// 1. transpose: swap across the main diagonal
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        (m[i][j], m[j][i]) = (m[j][i], m[i][j]);
// 2. reverse each row
foreach (var row in m) Array.Reverse(row);
// clockwise rotation, in place, O(n²)`,
    run(_, opt) {
      const n = opt === '4 × 4' ? 4 : 3, S = 54, X = 40, Y = 30; const m = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ({ v: i * n + j + 1, id: `m${i * n + j}` })));
      let hl = [], diag = false;
      const f = rec(() => ({ w: X + n * S + 60, h: Y + n * S + 30, items: m.flatMap((row, i) => row.map((e, j) => ({ id: e.id, x: X + j * S, y: Y + i * S, w: S - 6, h: S - 6, t: e.v, c: hl.includes(e.id) ? 'cur' : diag && i === j ? 'hl' : `i${Math.floor((e.v - 1) / n) % 6}` }))) }));
      f('Rotate clockwise **in place**. Trick: transpose, then reverse every row. (Colours show the original rows.)');
      diag = true; f('Step 1: **transpose** — mirror across the diagonal (highlighted).', [2, 3, 4]);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { hl = [m[i][j].id, m[j][i].id]; [m[i][j], m[j][i]] = [m[j][i], m[i][j]]; f(`Swap (${i},${j}) ↔ (${j},${i})`, 4); }
      hl = []; diag = false; f('Transposed: the original rows are now columns.', 4);
      for (let i = 0; i < n; i++) { m[i].reverse(); hl = m[i].map((e) => e.id); f(`Step 2: reverse row ${i}.`, 6); }
      hl = []; f('Done — rotated 90° clockwise. For counter-clockwise, reverse rows first and then transpose.', 7);
      return f.frames;
    },
  });

  /* ---------------- bit manipulation: XOR ---------------- */
  R('dsa/bit-manipulation', {
    title: 'Single number with XOR', lang: 'csharp',
    about: "Finds the number that appears once by XOR-ing everything: pairs cancel to 0.",
    code: `int x = 0;
foreach (int n in nums)
    x ^= n;          // a ^ a = 0, a ^ 0 = a
return x;            // pairs cancel, the single one remains`,
    input: { label: 'nums', value: '4,1,2,1,2', hint: 'every number twice except one (0–31)' },
    parse: (s) => parse.nums(s, { max: 9, lo: 0, hi: 31 }),
    run(a) {
      const B = 5, S = 40, X = 140; let acc = 0, i = -1, cur = null, flip = [];
      const bits = (v) => Array.from({ length: B }, (_, k) => (v >> (B - 1 - k)) & 1);
      const f = rec(() => ({ w: X + B * S + 160, h: 200, vars: { x: acc }, items: [
        h.text('l0', 10, 6, 'nums: ' + a.map((v, k) => (k === i ? `[${v}]` : v)).join(' '), 400),
        ...Array.from({ length: B }, (_, k) => h.text(`p${k}`, X + k * S + 8, 36, String(2 ** (B - 1 - k)), 30)),
        h.text('l1', 10, 70, cur === null ? '' : `n = ${cur}`, 120),
        ...(cur === null ? [] : bits(cur).map((b, k) => h.box(`b${k}`, X + k * S, 62, S - 6, 34, b, b ? 'i0' : 'ghost'))),
        h.text('l2', 10, 122, `x = ${acc}`, 120),
        ...bits(acc).map((b, k) => h.box(`x${k}`, X + k * S, 114, S - 6, 34, b, flip.includes(k) ? 'cur' : b ? 'hl' : 'ghost')),
      ] }));
      f('**XOR** (^) compares bits: same → 0, different → 1. So any number XOR itself is 0.', 1);
      for (i = 0; i < a.length; i++) {
        cur = a[i]; flip = []; f(`Next number: **${cur}** = ${bits(cur).join('')}₂`, 2);
        const nx = acc ^ cur; flip = bits(acc).map((b, k) => (b !== bits(nx)[k] ? k : -1)).filter((k) => k >= 0); acc = nx; f(`x ^= ${cur} → bits that are 1 in ${cur} flip. x = **${acc}**`, 3);
      }
      cur = null; flip = []; i = -1; f(`Every pair cancelled out, leaving **${acc}**. O(n) time, O(1) space — no hash set needed.`, 4);
      return f.frames;
    },
  });
})();
